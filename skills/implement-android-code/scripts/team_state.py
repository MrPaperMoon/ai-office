"""Keep the PO snapshot, previews and replies in the root conversation's directory."""

from datetime import datetime
from graphlib import CycleError, TopologicalSorter
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
import subprocess


class Invalid(ValueError):
    """The snapshot or submitted choice cannot be used."""


class Conflict(Invalid):
    """The displayed question or its answer has changed."""


STATES = {"work", "queue", "block", "done", "ask"}
LINKS = {"блокирует", "исправляет", "исследует", "связана с"}
IDENTIFIER = re.compile(r"[\w.-]{1,80}")
IMAGE = re.compile(r"[\w-][\w.-]{0,100}\.png", re.I)
MAX_DOCUMENT = 2 * 1024 * 1024
MAX_IMAGE = 5 * 1024 * 1024
DB = "team-answers.sqlite3"
CHAT_ID = re.compile(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}", re.I | re.ASCII)
THREAD_LINK = re.compile(r"codex://threads/([^/?#\s]+)/?(?:\?[^#()\s]*)?", re.I | re.ASCII)
DEVICE = re.compile(r"(?:con|prn|aux|nul|com[1-9]|lpt[1-9])", re.I)


def fingerprint(value):
    canonical = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return sha256(canonical.encode()).hexdigest()


def require(ok, message):
    if not ok:
        raise Invalid(message)


def fields(row, required, optional=""):
    require(isinstance(row, dict), "Ожидается объект JSON.")
    for key in required.split():
        require(isinstance(row.get(key), str) and row[key].strip(), f"Заполните поле «{key}».")
    for key in optional.split():
        if key in row:
            require(isinstance(row[key], str), f"Поле «{key}» должно содержать текст.")


def records(obj, key):
    rows = obj.get(key, [])
    require(isinstance(rows, list) and all(isinstance(row, dict) for row in rows),
            f"«{key}» должен быть массивом объектов.")
    return rows


def unique_id(row, ids):
    key = row["id"]
    require(IDENTIFIER.fullmatch(key) and key not in ids, f"Неверный или повторный ID «{key}».")
    ids.add(key)


def validate(snapshot):
    """Check links, history and question identity before offering an actionable choice."""
    fields(snapshot, "project")
    tasks, questions, waiting = set(), set(), set()
    for task in records(snapshot, "tasks"):
        fields(task, "id title state", "note stage next")
        unique_id(task, tasks)
        key = task["id"]
        require(task["state"] in STATES, f"{key} — неизвестное состояние.")
        if task["state"] == "ask":
            waiting.add(key)
        if task["state"] == "block":
            fields(task, "note")
        last = None
        history = records(task, "history")
        for change in history:
            fields(change, "at state", "text")
            require(change["state"] in STATES, f"{key} — неизвестное состояние в истории.")
            try:
                instant = datetime.fromisoformat(change["at"].replace("Z", "+00:00"))
            except ValueError:
                raise Invalid(f"{key} — неверное время в истории.") from None
            require(instant.tzinfo and (last is None or instant >= last),
                    f"{key} — проверьте часовой пояс и порядок событий.")
            last = instant
        require(not history or history[-1]["state"] == task["state"],
                f"{key} — последний переход расходится с текущим состоянием.")

    artifacts = set()
    for item in records(snapshot, "artifacts"):
        fields(item, "id title owner path", "version")
        unique_id(item, artifacts)
    for task in records(snapshot, "tasks"):
        refs = task.get("artifactIds", [])
        require(isinstance(refs, list) and all(isinstance(ref, str) and ref in artifacts for ref in refs)
                and len(refs) == len(set(refs)), f"{task['id']} — проверьте ссылки на артефакты.")

    for agent in records(snapshot, "agents"):
        fields(agent, "name role task", "path activity state")
        require(agent["task"] in tasks, f"{agent['name']} — задача не найдена.")
        require(agent.get("state", "work") in STATES, "Неизвестный статус поручения.")
        require(agent.get("state") != "ask" or agent["task"] in waiting,
                f"{agent['name']} — нет открытого вопроса.")

    dependencies = TopologicalSorter()
    seen = set()
    for link in records(snapshot, "links"):
        fields(link, "from to type reason")
        a, b, kind = link["from"], link["to"], link["type"]
        require(a in tasks and b in tasks and a != b and kind in LINKS,
                f"Проверьте связь {a} → {b}.")
        pair = tuple(sorted((a, b))) if kind == "связана с" else (a, b)
        require((pair, kind) not in seen, f"Повтор связи {a} → {b}.")
        seen.add((pair, kind))
        if kind == "блокирует":
            dependencies.add(b, a)
    try:
        dependencies.prepare()
    except CycleError:
        raise Invalid("В зависимостях есть цикл блокировок.") from None

    asked = set()
    for question in records(snapshot, "questions"):
        fields(question, "id task title context", "tab advice")
        unique_id(question, questions)
        key = question["task"]
        require(key in waiting,
                f"{key} — у задачи с вопросом должен быть статус ask.")
        asked.add(key)
        options = records(question, "options")
        require(len(options) >= 2, f"{key} — покажите хотя бы два варианта.")
        labels = set()
        for option in options:
            fields(option, "label effect", "image")
            require(option["label"] not in labels, f"{key} — варианты должны отличаться.")
            labels.add(option["label"])
            if option.get("image"):
                require(IMAGE.fullmatch(option["image"]), f"{key} — укажите имя PNG без пути.")
    require(waiting == asked, f"Добавьте вопрос для {', '.join(sorted(waiting - asked))}.")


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
            if cells and cells[0] == "Путь и ID":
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
        if len(rel) == 3 and rel[1] in LINKS:
            links.append({"from": rel[0], "type": rel[1], "to": rel[2], "reason": " · ".join(parts[1:])})
            continue
        key = parts[0].lstrip("# ")
        if re.fullmatch(r"[A-ZА-Я][\w-]*-\d+\w*", key):
            current = key
            if len(parts) >= 3 and "/" in parts[1] and " " not in parts[1]:
                path = parts[1]
                agents[path] = {"name": path.split("/")[-1], "role": parts[2], "path": path,
                                "task": key, "activity": " · ".join(parts[3:])}
            else:
                typed = len(parts) >= 3 and parts[1] in {"Фича", "Исследование", "Багфикс"}
                title = parts[2] if typed else parts[1]
                entry = tasks.setdefault(key, {"id": key, "state": "unknown", "title": title})
                if typed or line.startswith("#"):
                    entry["title"] = title
                entry["note"] = " · ".join(parts[1:])
                if typed and len(parts) > 3:
                    entry["stage"] = parts[-1]
        elif re.fullmatch(r"/root(?:/[\w-]+)*", parts[0]):
            path = parts[0]
            agents[path] = {"name": path.split("/")[-1], "role": "Запись", "path": path,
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
            "questions": [], "artifacts": [], "mode": "legacy"}


def parse(text, project, *, chat_id=None):
    fence = "```"
    starts = list(re.finditer(r"(?m)^[ \t]*" + fence + r"team-dashboard[ \t]*\r?$", text))
    if not starts:
        return legacy(text, project)
    require(len(starts) == 1, "Оставьте один блок team-dashboard в team.md.")
    block = text[starts[0].end():]
    end = re.search(r"(?m)^[ \t]*" + fence + r"[ \t]*\r?$", block)
    require(end, "Закройте блок team-dashboard в team.md.")
    try:
        snapshot = json.loads(block[:end.start()])
    except json.JSONDecodeError as error:
        line = text[:starts[0].end()].count("\n") + error.lineno
        raise Invalid(f"Проверьте JSON в team.md, строка {line}, столбец {error.colno}.") from None
    validate(snapshot)
    if "chatId" in snapshot and chat_id is not None:
        require(snapshot["chatId"] == chat_id, "ID чата в team.md не совпадает с каталогом.")
    return {**{k: snapshot.get(k, []) for k in ("tasks", "agents", "links", "questions", "artifacts")},
            "project": snapshot["project"], "mode": "project"}


def local_path(parent, name):
    path = parent / name
    require(not path.is_symlink() and not getattr(path, "is_junction", lambda: False)()
            and path.resolve() == path, f"Недопустимая ссылка на {name}.")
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
        raise Invalid("Для проверки .gitignore запустите автономную сборку AI Office или установите Git.") from None
    folder = (root.relative_to(worktree) / ".codex-agents").as_posix() + "/"
    repo = None
    try:
        repo = pygit2.Repository(worktree)
        if not repo.workdir or Path(repo.workdir).resolve() != worktree or not repo.path_is_ignored(folder):
            return False
        prefix = folder.casefold()
        return not any(entry.path.casefold().startswith(prefix) for entry in repo.index)
    except (pygit2.GitError, KeyError, ValueError):
        raise Invalid("Не удалось проверить Git. Ответ не записан.") from None
    finally:
        if repo is not None:
            repo.free()


def require_ignored(root):
    """Refuse to create a private reply log in a tracked or unprotected directory."""
    worktree = next((p for p in (root, *root.parents) if (p / ".git").exists()), None)
    if worktree:
        require(git_protects_replies(root, worktree),
                "Сначала исключите /.codex-agents/ из Git и проверьте отслеживаемые файлы.")
    else:
        rules = root / ".gitignore"
        require(rules.is_file() and "/.codex-agents/" in rules.read_text("utf-8-sig").splitlines(),
                "Сначала добавьте /.codex-agents/ в корневой .gitignore.")


def thread_uuid(value):
    require(isinstance(value, str) and CHAT_ID.fullmatch(value)
            and value != "00000000-0000-0000-0000-000000000000", "Укажите полный UUID чата Codex.")
    return value.lower()


def uuid_from_link(link):
    """Accept either Copy deeplink or Copy as Markdown without using the title or host."""
    require(isinstance(link, str), "Укажите ссылку на чат Codex.")
    markdown = re.fullmatch(r"\[[^\r\n]*\]\((codex://threads/[^()\s]+)\)", link.strip())
    match = THREAD_LINK.fullmatch(markdown[1] if markdown else link.strip())
    require(match, "Ожидается ссылка codex://threads/<UUID> на исходный чат.")
    return thread_uuid(match[1])


def chat_directory(root):
    return local_path(local_path(root, ".codex-agents"), "chats")


class Team:
    def __init__(self, root, chat_id=None, *, chat_link=None, legacy=False):
        self.root = Path(root).resolve(strict=True)
        require(self.root.is_dir(), "Укажите корневой каталог проекта.")

        if legacy:
            require(chat_id is None and chat_link is None, "Выберите конкретный чат или старый журнал проекта.")
            self.chat_id = None
        else:
            # Bind once, before reading any file. Child agents receive the parent ID explicitly.
            selected = (os.environ.get("CODEX_THREAD_ID") or None) if chat_id is None else chat_id
            if chat_link is not None:
                linked = uuid_from_link(chat_link)
                require(selected is None or thread_uuid(selected) == linked,
                        "UUID ссылки и выбранного чата различаются. Проверьте ID исходного чата.")
                selected = linked
            require(selected, "Укажите --chat-link, --chat-id или CODEX_THREAD_ID исходного чата.")
            self.chat_id = thread_uuid(selected)

    @property
    def directory(self):
        if self.chat_id is None:
            return local_path(self.root, ".codex-agents")
        directory = local_path(chat_directory(self.root), self.chat_id)
        if directory.exists():
            require(directory.is_dir() and directory.resolve().name == self.chat_id,
                    "Проверьте каталог и регистр ID чата.")
        return directory

    def initialize(self):
        require(self.chat_id is not None, "Старый журнал проекта доступен только для чтения.")
        require_ignored(self.root)
        if self.directory.exists():
            self.snapshot()  # Reject a misplaced team.md before creating the PO folder.
        self.directory.mkdir(parents=True, exist_ok=True)
        local_path(self.directory, "po").mkdir(exist_ok=True)
        return self.directory

    @property
    def database(self):
        path = local_path(self.directory, DB)
        if path.exists():
            require(path.is_file() and path.stat().st_nlink == 1, "Проверьте файл ответов.")
        return path

    def revision(self):
        """A conditional refresh only checks file metadata, even on a large team log."""
        stamps = [self.chat_id]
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
            return {"mode": "empty", "project": self.root.name, "chatId": self.chat_id,
                    "tasks": [], "agents": [],
                    "links": [], "questions": [], "artifacts": [], "updated": None}
        require(path.is_file() and path.stat().st_nlink == 1 and path.stat().st_size <= MAX_DOCUMENT,
                "Проверьте файл team.md. Максимальный размер 2 МБ.")
        data = parse(path.read_text(encoding="utf-8-sig"), self.root.name, chat_id=self.chat_id)
        data["chatId"] = self.chat_id
        if self.chat_id is None:
            data["artifacts"] = []
        data["updated"] = int(path.stat().st_mtime * 1000)
        for q in data["questions"]:
            q.pop("answer", None)
            q.pop("version", None)
            key = [data["project"], q]
            if self.chat_id is not None:
                key.insert(0, self.chat_id)
            q["version"] = fingerprint(key)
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

        require(self.chat_id is not None, "Старый журнал проекта доступен только для чтения.")
        require(isinstance(request, dict) and type(request.get("choice")) is int
                and type(request.get("previous")) is int and isinstance(request.get("version"), str),
                "Проверьте вопрос и вариант ответа.")
        if request.get("chatId", self.chat_id) != self.chat_id:
            raise Conflict("Ответ относится к другому чату.")
        version = request["version"]
        snapshot = self.snapshot()
        question = next((q for q in snapshot["questions"] if q["version"] == version), None)
        if not question:
            raise Conflict("Вопрос изменился. Проверьте варианты ещё раз.")
        choice = request["choice"]
        require(0 <= choice < len(question["options"]), "Такого варианта ответа нет.")
        require_ignored(self.root)
        with ReplyRepository.open(self.database, write=True) as replies:
            previous = replies.latest([version]).get(version)
            if (previous["revision"] if previous else 0) != request["previous"]:
                raise Conflict("Ответ уже изменился в другой вкладке. Проверьте актуальный выбор.")
            if previous and previous["choice"] == choice:
                return
            if not any(q["version"] == version for q in self.snapshot()["questions"]):
                raise Conflict("Вопрос уже изменился. Проверьте варианты ещё раз.")
            replies.append(question, choice)

    def preview(self, name):
        require(IMAGE.fullmatch(name), "Укажите имя PNG.")
        path = local_path(local_path(self.directory, "previews"), name)
        require(path.is_file() and path.stat().st_nlink == 1 and path.stat().st_size <= MAX_IMAGE, "Проверьте PNG до 5 МБ.")
        image = path.read_bytes()
        require(image.startswith(b"\x89PNG\r\n\x1a\n"), "Ожидается PNG.")
        return image
