"""Read the PO's team.md snapshot. Only the local replies database is writable."""

from datetime import datetime
from graphlib import CycleError, TopologicalSorter
from hashlib import sha256
import json
from pathlib import Path
import re
import shutil
import subprocess


class Invalid(ValueError):
    """The snapshot or submitted choice cannot be used."""


class Conflict(Invalid):
    """The displayed question or its answer has changed."""


STATES = {"work", "queue", "block", "done", "ask"}
LINKS = {"blocks", "fixes", "investigates", "relates to"}
# Accept existing project snapshots and team logs without rewriting them.
LEGACY_LINKS = {"блокирует": "blocks", "исправляет": "fixes",
                "исследует": "investigates", "связана с": "relates to"}
TASK_TYPES = {"feature", "research", "bug fix", "bugfix", "фича", "исследование", "багфикс"}
IDENTIFIER = re.compile(r"[\w.-]{1,80}")
IMAGE = re.compile(r"[\w-][\w.-]{0,100}\.png", re.I)
MAX_DOCUMENT = 2 * 1024 * 1024
MAX_IMAGE = 5 * 1024 * 1024
DB = "team-answers.sqlite3"


def link_type(value):
    """Use one vocabulary for the dashboard, duplicate checks, and cycle detection."""
    return LEGACY_LINKS.get(value, value)


def fingerprint(value):
    canonical = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return sha256(canonical.encode()).hexdigest()


def require(ok, message):
    if not ok:
        raise Invalid(message)


def fields(row, required, optional=""):
    require(isinstance(row, dict), "Expected a JSON object.")
    for key in required.split():
        require(isinstance(row.get(key), str) and row[key].strip(), f"Field '{key}' must be a nonempty string.")
    for key in optional.split():
        if key in row:
            require(isinstance(row[key], str), f"'{key}' must contain text.")


def records(obj, key):
    rows = obj.get(key, [])
    require(isinstance(rows, list) and all(isinstance(row, dict) for row in rows),
            f"'{key}' must be an array of objects.")
    return rows


def unique_id(row, ids):
    key = row["id"]
    require(IDENTIFIER.fullmatch(key) and key not in ids, f"Invalid or duplicate ID '{key}'.")
    ids.add(key)


def validate(snapshot):
    """Check links, history and question identity before offering an actionable choice."""
    fields(snapshot, "project", "lang")
    if "lang" in snapshot:
        require(re.fullmatch(r"[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{1,8})*", snapshot["lang"]),
                "Use a language tag such as 'en', 'ru' or 'en-GB' for the team log.")
    tasks, questions, waiting = set(), set(), set()
    for task in records(snapshot, "tasks"):
        fields(task, "id title state", "note stage next")
        unique_id(task, tasks)
        key = task["id"]
        require(task["state"] in STATES, f"Unknown state for {key}.")
        if task["state"] == "ask":
            waiting.add(key)
        if task["state"] == "block":
            fields(task, "note")
        last = None
        history = records(task, "history")
        for change in history:
            fields(change, "at state", "text")
            require(change["state"] in STATES, f"Unknown state in the history of {key}.")
            try:
                instant = datetime.fromisoformat(change["at"].replace("Z", "+00:00"))
            except ValueError:
                raise Invalid(f"Invalid timestamp in the history of {key}.") from None
            require(instant.tzinfo and (last is None or instant >= last),
                    f"Use timestamps with time zones and list events in chronological order for {key}.")
            last = instant
        require(not history or history[-1]["state"] == task["state"],
                f"The last transition for {key} does not match its current state.")

    for agent in records(snapshot, "agents"):
        fields(agent, "name role task", "path activity state")
        require(agent["task"] in tasks, f"No matching task for {agent['name']}.")
        require(agent.get("state", "work") in STATES, "Unknown assignment state.")
        require(agent.get("state") != "ask" or agent["task"] in waiting,
                f"No open question for {agent['name']}.")

    dependencies = TopologicalSorter()
    seen = set()
    for link in records(snapshot, "links"):
        fields(link, "from to type reason")
        a, b, kind = link["from"], link["to"], link_type(link["type"])
        require(a in tasks and b in tasks and a != b and kind in LINKS,
                f"Invalid link {a} → {b}. Check the link type and use two distinct, existing task IDs.")
        pair = tuple(sorted((a, b))) if kind == "relates to" else (a, b)
        require((pair, kind) not in seen, f"Duplicate link {a} → {b}.")
        seen.add((pair, kind))
        if kind == "blocks":
            dependencies.add(b, a)
    try:
        dependencies.prepare()
    except CycleError:
        raise Invalid("Blocking dependencies form a cycle.") from None

    asked = set()
    for question in records(snapshot, "questions"):
        fields(question, "id task title context", "tab advice")
        unique_id(question, questions)
        key = question["task"]
        require(key in waiting,
                f"Set the state of {key} to 'ask' while it has an open question.")
        asked.add(key)
        options = records(question, "options")
        require(len(options) >= 2, f"Provide at least two options for {key}.")
        labels = set()
        for option in options:
            fields(option, "label effect", "image")
            require(option["label"] not in labels, f"Use distinct option labels for {key}.")
            labels.add(option["label"])
            if option.get("image"):
                require(IMAGE.fullmatch(option["image"]), f"Enter a PNG filename without a path for {key}.")
    require(waiting == asked, f"Add a question for {', '.join(sorted(waiting - asked))}.")


def legacy(text, project):
    """Read known log/table conventions without inferring live execution from prose."""
    tasks, agents, links = {}, {}, []
    current = None
    table = False
    for raw in text.splitlines():
        line = raw.strip().removeprefix("- ").replace("`", "")
        if line.startswith("#"):
            current = None
        if line.startswith("|"):
            cells = [x.strip() for x in line.strip("|").split("|")]
            if cells and cells[0].casefold() in {"path and id", "путь и id"}:
                table = True
            elif table and len(cells) >= 4 and "/root" in cells[0]:
                path = cells[0].split(" · ")[-1]
                agents[path] = {"name": path.split("/")[-1], "role": cells[0].split(" · ")[0],
                                "path": path, "activity": cells[1], "note": " · ".join(cells[2:])}
            continue
        table = False
        parts = line.split(" · ")
        if len(parts) < 2:
            continue
        rel = parts[0].split(" → ")
        if len(rel) == 3 and link_type(rel[1]) in LINKS:
            links.append({"from": rel[0], "type": link_type(rel[1]), "to": rel[2], "reason": " · ".join(parts[1:])})
            continue
        key = parts[0].lstrip("# ")
        if re.fullmatch(r"[A-ZА-ЯЁ][\w-]*-\d+\w*", key):
            current = key
            if len(parts) >= 3 and "/" in parts[1] and " " not in parts[1]:
                path = parts[1]
                agents[path] = {"name": path.split("/")[-1], "role": parts[2], "path": path,
                                "task": key, "activity": " · ".join(parts[3:])}
            else:
                typed = len(parts) >= 3 and parts[1].casefold() in TASK_TYPES
                title = parts[2] if typed else parts[1]
                entry = tasks.setdefault(key, {"id": key, "state": "unknown", "title": title})
                if typed or line.startswith("#"):
                    entry["title"] = title
                entry["note"] = " · ".join(parts[1:])
                if typed and len(parts) > 3:
                    entry["stage"] = parts[-1]
        elif re.fullmatch(r"/root(?:/[\w-]+)*", parts[0]):
            path = parts[0]
            agents[path] = {"name": path.split("/")[-1], "role": "Log entry", "path": path,
                            "task": current, "activity": " · ".join(parts[1:])}

    for index, agent in enumerate(agents.values()):
        if agent.get("task") not in tasks:
            # Assignment-only legacy entries are not real issue IDs.
            key = f"@{index + 1}"
            agent["task"] = key
            tasks[key] = {"id": key, "title": agent["activity"], "note": agent.get("note", ""),
                          "state": "unknown", "assignment": True}
    return {"project": project, "tasks": list(tasks.values()), "agents": list(agents.values()),
            "links": [link for link in links if link["from"] in tasks and link["to"] in tasks],
            "questions": [], "mode": "legacy"}


def parse(text, project):
    fence = "```"
    starts = list(re.finditer(r"(?m)^[ \t]*" + fence + r"team-dashboard[ \t]*\r?$", text))
    if not starts:
        return legacy(text, project)
    require(len(starts) == 1, "Keep exactly one team-dashboard block in team.md.")
    block = text[starts[0].end():]
    end = re.search(r"(?m)^[ \t]*" + fence + r"[ \t]*\r?$", block)
    require(end, "Close the team-dashboard block in team.md.")
    try:
        snapshot = json.loads(block[:end.start()])
    except json.JSONDecodeError as error:
        line = text[:starts[0].end()].count("\n") + error.lineno
        raise Invalid(f"Check the JSON in team.md at line {line}, column {error.colno}.") from None
    validate(snapshot)
    for link in snapshot.get("links", []):
        link["type"] = link_type(link["type"])
    return {**{k: snapshot.get(k, []) for k in ("tasks", "agents", "links", "questions")},
            "project": snapshot["project"], "lang": snapshot.get("lang"), "mode": "project"}


def local_path(parent, name):
    path = parent / name
    require(not path.is_symlink() and not getattr(path, "is_junction", lambda: False)()
            and path.resolve() == path, f"Invalid path for {name}. Use a direct path without symbolic links or junctions.")
    return path


def git_protects_replies(root, worktree):
    git = shutil.which("git")
    if git:
        command = [git, "-C", str(root)]
        tracked = subprocess.run([*command, "ls-files", "--", ".codex-agents/"],
                                 capture_output=True, timeout=5)
        ignored = subprocess.run([*command, "check-ignore", "-q", "--", ".codex-agents/"],
                                 capture_output=True, timeout=5)
        return not tracked.stdout and tracked.returncode == ignored.returncode == 0

    # The offline distribution includes libgit2 for hosts without the Git CLI.
    try:
        import pygit2
    except ImportError:
        raise Invalid("Use the standalone build of AI Office or install Git to check .gitignore.") from None
    folder = (root.relative_to(worktree) / ".codex-agents").as_posix() + "/"
    repo = None
    try:
        repo = pygit2.Repository(worktree)
        if not repo.workdir or Path(repo.workdir).resolve() != worktree or not repo.path_is_ignored(folder):
            return False
        prefix = folder.casefold()
        return not any(entry.path.casefold().startswith(prefix) for entry in repo.index)
    except (pygit2.GitError, KeyError, ValueError):
        raise Invalid("The Git check failed. Your reply was not saved.") from None
    finally:
        if repo is not None:
            repo.free()


def require_ignored(root):
    """Refuse to create a private reply log in a tracked or unprotected directory."""
    worktree = next((p for p in (root, *root.parents) if (p / ".git").exists()), None)
    if worktree:
        require(git_protects_replies(root, worktree),
                "Make sure Git ignores /.codex-agents/ and tracks no files in that directory.")
    else:
        rules = root / ".gitignore"
        require(rules.is_file() and "/.codex-agents/" in rules.read_text("utf-8-sig").splitlines(),
                "First add /.codex-agents/ to the root .gitignore file.")


class Team:
    def __init__(self, root):
        self.root = Path(root).resolve(strict=True)
        require(self.root.is_dir(), "Specify the project root directory.")

    @property
    def directory(self):
        return local_path(self.root, ".codex-agents")

    @property
    def database(self):
        path = local_path(self.directory, DB)
        if path.exists():
            require(path.is_file() and path.stat().st_nlink == 1, "The replies database must be a regular file with no additional hard links.")
        return path

    def revision(self):
        """A conditional refresh only checks file metadata, even on a large team log."""
        stamps = []
        for path in (local_path(self.directory, "team.md"), self.database):
            try:
                info = path.stat()
            except FileNotFoundError:
                stamps.append(None)
            else:
                stamps.append((info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns))
        return fingerprint(stamps)

    def snapshot(self):
        path = local_path(self.directory, "team.md")
        if not path.exists():
            return {"mode": "empty", "project": self.root.name, "tasks": [], "agents": [],
                    "links": [], "questions": [], "updated": None}
        require(path.is_file() and path.stat().st_size <= MAX_DOCUMENT,
                "team.md must be a regular file no larger than 2 MB.")
        data = parse(path.read_text(encoding="utf-8-sig"), self.root.name)
        data["updated"] = int(path.stat().st_mtime * 1000)
        for q in data["questions"]:
            q.pop("answer", None)
            q.pop("version", None)
            q["version"] = fingerprint([data["project"], q])
        return data

    def read(self):
        data = self.snapshot()
        if data["questions"] and self.database.exists():
            from team_replies import ReplyRepository

            with ReplyRepository.open(self.database) as replies:
                answers = replies.latest(q["version"] for q in data["questions"])
            for q in data["questions"]:
                q["answer"] = answers.get(q["version"])
        return data

    def decide(self, request):
        from team_replies import ReplyRepository

        require(isinstance(request, dict) and type(request.get("choice")) is int
                and type(request.get("previous")) is int and isinstance(request.get("version"), str),
                "Check the question and the selected option.")
        version = request["version"]
        snapshot = self.snapshot()
        question = next((q for q in snapshot["questions"] if q["version"] == version), None)
        if not question:
            raise Conflict("The question has changed. Review the options again.")
        choice = request["choice"]
        require(0 <= choice < len(question["options"]), "That option does not exist.")
        require_ignored(self.root)
        with ReplyRepository.open(self.database, write=True) as replies:
            previous = replies.latest([version]).get(version)
            if (previous["revision"] if previous else 0) != request["previous"]:
                raise Conflict("The reply changed in another tab. Review the current selection.")
            if previous and previous["choice"] == choice:
                return
            if not any(q["version"] == version for q in self.snapshot()["questions"]):
                raise Conflict("The question has changed. Review the options again.")
            replies.append(question, choice)

    def preview(self, name):
        require(IMAGE.fullmatch(name), "Enter a PNG filename.")
        path = local_path(local_path(self.directory, "previews"), name)
        require(path.is_file() and path.stat().st_size <= MAX_IMAGE, "Use a PNG file no larger than 5 MB.")
        image = path.read_bytes()
        require(image.startswith(b"\x89PNG\r\n\x1a\n"), "Expected a PNG file.")
        return image
