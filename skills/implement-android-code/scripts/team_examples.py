"""User-approved examples shared across projects on this machine."""

from collections import Counter
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
import re
from uuid import uuid4

from team_state import Conflict, Invalid, fields, fingerprint, local_path, require
from vendor import peewee as pw


STOP_WORDS = set("без во для до за из или как на не об от по при со что это of for how in on the to".split())


class Example(pw.Model):
    source = pw.TextField(primary_key=True)
    id = pw.TextField()
    agent = pw.TextField()
    role = pw.TextField()
    saved = pw.TextField()
    title = pw.TextField()
    approach = pw.TextField()
    check = pw.TextField()
    snippet = pw.TextField()
    note = pw.TextField()

    class Meta:
        table_name = "examples"


def contributions(team, data):
    """Match the assignment, never its position in the roster."""
    if data["mode"] != "project":
        return data
    tasks = {task["id"]: task for task in data["tasks"]}
    for agent in data["agents"]:
        # A partial draft must not prevent the PO from collecting decisions.
        if "example" in agent:
            try:
                fields(agent["example"], "title approach check", "snippet")
            except Invalid:
                del agent["example"]
        identity = [agent.get("id"), agent.get("path"), agent["name"], agent["role"]]
        source = fingerprint([str(team.root), data["project"], agent["task"], identity])
        agent["source"] = source
        agent["contribution"] = fingerprint([source, agent.get("activity"), agent.get("example"),
                                             tasks[agent["task"]]["title"]])
    counts = Counter(a["source"] for a in data["agents"])
    for agent in data["agents"]:
        if counts[agent["source"]] != 1:
            agent["contribution"] = None
    return data


def current_agent(team, version):
    require(isinstance(version, str) and version, "Select an agent’s assignment.")
    data = contributions(team, team.snapshot())
    if data["mode"] == "project":
        for agent in data["agents"]:
            if agent["contribution"] == version:
                return agent
    raise Conflict("The assignment has changed. Reopen the agent’s card.")


def clean_text(data, key, label, limit, required=True):
    value = data.get(key, "")
    require(isinstance(value, str), f"Check the “{label}” field.")
    value = value.strip().replace("\r\n", "\n").replace("\r", "\n")
    require(not required or value, f"Fill in the “{label}” field.")
    require(len(value) <= limit and "\x00" not in value, f"The “{label}” field accepts up to {limit} characters.")
    return value


def content(data):
    """Whitelist the fields that can leave the personal library."""
    require(isinstance(data, dict), "Check the example text.")
    title = clean_text(data, "title", "Task", 140)
    require("\n" not in title, "Enter the task on a single line.")
    result = {
        "title": title,
        "approach": clean_text(data, "approach", "Approach", 1800),
        "check": clean_text(data, "check", "How to verify", 1000),
        "snippet": clean_text(data, "snippet", "Snippet", 4000, False),
    }
    for value in result.values():
        require(not re.search(r"(?i)(?:https?://|file:/{2}|[a-z]:[\\/]|/(?:home|Users)/|\b[\w.+-]+@[\w.-]+\.\w+)", value),
                "Remove links, email addresses, and local paths from the example.")
    return result


def terms(text):
    return set(re.findall(r"\w{2,}", text.casefold().replace("ё", "е"))) - STOP_WORDS


class Library:
    def __init__(self, home=None):
        self.home = Path(home or Path.home()).resolve()

    @property
    def path(self):
        directory = local_path(self.home, ".ai-office")
        path = local_path(directory, "examples.sqlite3")
        if path.exists():
            require(path.is_file() and path.stat().st_nlink == 1, "Check the database file for your personal examples.")
        return path

    def revision(self):
        try:
            info = self.path.stat()
        except FileNotFoundError:
            return "empty"
        return fingerprint([info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns])

    @contextmanager
    def connect(self, write=False):
        if write:
            # Resolve the database only after its parent exists. Concurrent first
            # saves on Windows can otherwise change the path during resolution.
            local_path(self.home, ".ai-office").mkdir(mode=0o700, exist_ok=True)
        path = self.path
        mode = "rwc" if write else "ro"
        db = pw.SqliteDatabase(f"{path.as_uri()}?mode={mode}", uri=True)
        try:
            with db.connection_context():
                if write:
                    pw.SchemaManager(Example, database=db).create_table()
                with db.atomic("IMMEDIATE" if write else "DEFERRED"):
                    yield db
        except pw.PeeweeException as error:
            raise OSError("Couldn’t open your AI Office library.") from error

    def entries(self, *columns):
        if not self.path.exists():
            return []
        with self.connect() as db:
            if not db.table_exists(Example):
                return []
            return list(Example.select(*columns).order_by(Example.saved.desc()).dicts().execute(db))

    def awards(self):
        return self.entries(Example.source, Example.id)

    def praise(self, team, request):
        fields(request, "contribution")
        version = request["contribution"]
        current_agent(team, version)
        values = content(request)
        note = clean_text(request, "note", "Private note", 500, False)
        with self.connect(write=True) as db:
            agent = current_agent(team, version)
            saved = Example.select().where(Example.source == agent["source"]).dicts().first(db)
            if saved:
                if all(saved[k] == v for k, v in values.items()) and saved["note"] == note:
                    return saved
                raise Conflict("This work is already in My examples. Open the saved version.")
            row = dict(values, source=agent["source"], id=uuid4().hex, agent=agent["name"],
                       role=agent["role"], saved=datetime.now(timezone.utc).isoformat(), note=note)
            Example.insert(**row).execute(db)
            return row

    def remove(self, request):
        fields(request, "id")
        if self.path.exists():
            with self.connect(write=True) as db:
                Example.delete().where(Example.id == request["id"]).execute(db)

    def search(self, query):
        """Return just the reusable material, without attribution or personal notes."""
        keywords = terms(query)
        if not keywords:
            return []
        matches = []
        for row in self.entries(Example.title, Example.approach, Example.check, Example.snippet):
            title = terms(row["title"])
            words = terms(" ".join(row.values()))
            # Prefer exact matches and titles, allow common inflected endings.
            score = 2 * len(keywords & words) + len(keywords & title)
            for key in keywords - words:
                if len(key) >= 5 and any(w.startswith(key[:5]) for w in words):
                    score += 1
            if score:
                matches.append((score, row))
        matches.sort(key=lambda pair: pair[0], reverse=True)
        return [entry for _, entry in matches[:3]]
