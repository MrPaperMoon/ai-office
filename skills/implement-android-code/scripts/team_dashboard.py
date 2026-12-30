"""Local team dashboard for implement-android-code."""

import argparse
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
from urllib.parse import urlsplit
import webbrowser

from team_artifacts import describe, open_registered
from team_state import Conflict, Invalid, Team, chat_directory, fingerprint, require

ENTRY = Path(sys.executable if getattr(sys, "frozen", False) else __file__)
ASSETS = ENTRY.resolve().parents[1] / "assets" / "team-dashboard"
FILES = {"/": ("index.html", "text/html"), "/dashboard.css": ("dashboard.css", "text/css"),
         "/app.js": ("app.js", "text/javascript"), "/art.js": ("art.js", "text/javascript"),
         "/artifacts.js": ("artifacts.js", "text/javascript"),
         "/examples.js": ("examples.js", "text/javascript"),
         "/task-map.js": ("task-map.js", "text/javascript"),
         "/views.js": ("views.js", "text/javascript")}
IO_ERRORS = (OSError, subprocess.TimeoutExpired, UnicodeError, RecursionError)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # Keep project data and browser requests out of logs.

    def send(self, code, body=b"", kind="application/json", tag=None, *, stream=None, size=None):
        self.send_response(code)
        self.send_header("Content-Type", kind + ("; charset=utf-8" if kind.startswith("text/") or
                                                kind == "application/json" else ""))
        self.send_header("Content-Length", str(len(body) if stream is None else size))
        if stream is not None:
            self.send_header("Content-Disposition", "attachment")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("Content-Security-Policy", "default-src 'self'; img-src 'self' blob:; style-src 'self' 'unsafe-inline'; "
                         "object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
        if tag:
            self.send_header("ETag", tag)
        self.end_headers()
        if stream is not None:
            shutil.copyfileobj(stream, self.wfile)
        elif body:
            self.wfile.write(body)

    def json(self, code, value, tag=None):
        self.send(code, json.dumps(value, ensure_ascii=False).encode(), tag=tag)

    def do_GET(self):
        try:
            self.route()
        except (ConnectionResetError, BrokenPipeError):
            return
        except Invalid as error:
            self.json(409 if isinstance(error, Conflict) else 422, {"error": str(error)})
        except IO_ERRORS:
            error = ("Не удалось открыть личную библиотеку. Проверьте доступ к папке .ai-office."
                     if self.path.startswith("/api/examples") else "Проверьте доступ к team.md, файлу ответов и Git.")
            self.json(503, {"error": error})

    do_POST = do_GET

    def route(self):
        host = f"127.0.0.1:{self.server.server_port}"
        origin = "http://" + host
        if self.headers.get("Host") != host or self.headers.get("Origin", origin) != origin:
            return self.send(403)
        if self.command == "GET" and self.path in FILES:
            name, kind = FILES[self.path]
            return self.send(200, (ASSETS / name).read_bytes(), kind)
        if self.headers.get("X-Team-Dashboard") != "1":
            return self.send(403)
        team = self.server.team
        if self.command == "GET" and self.path == "/api/state":
            revision = team.revision()
            data = self.server.snapshot(revision)
            items = [describe(team, entry) for entry in data["artifacts"]]
            tag = '"' + fingerprint([revision, items]) + '"'
            if self.headers.get("If-None-Match") == tag:
                return self.send(304, tag=tag)
            return self.json(200, dict(data, artifacts=items), tag)
        if self.command == "GET" and self.path.startswith("/api/artifact/"):
            result = open_registered(team, self.path.removeprefix("/api/artifact/"))
            if result is None:
                return self.send(404)
            stream, item = result
            with stream:
                return self.send(200, kind=item["kind"], stream=stream, size=item["size"])
        if self.command == "GET" and self.path in ("/api/examples", "/api/examples/awards"):
            library = self.server.library
            tag = f'"{self.path}:{library.revision()}"'
            if self.headers.get("If-None-Match") == tag:
                return self.send(304, tag=tag)
            rows = library.entries() if self.path == "/api/examples" else library.awards()
            return self.json(200, rows, tag)
        if self.command == "GET" and self.path.startswith("/api/preview/"):
            parts = urlsplit(self.path).path.split("/")
            require(len(parts) == 5 and parts[4].isdecimal() and len(parts[4]) < 6,
                    "Проверьте ссылку предпросмотра.")
            choice = int(parts[4])
            for q in team.snapshot()["questions"]:
                if q["version"] == parts[3] and choice < len(q["options"]):
                    name = q["options"][choice].get("image")
                    if name:
                        return self.send(200, team.preview(name), "image/png")
            return self.send(404)
        if self.command == "POST" and self.path in (
                "/api/answer", "/api/examples", "/api/examples/remove", "/api/examples/patch"):
            if self.headers.get("Origin") != origin or self.headers.get_content_type() != "application/json":
                return self.send(403)
            length = self.headers.get("Content-Length", "")
            limit = 2048 if self.path == "/api/answer" else 32768
            require(length.isdecimal() and len(length) <= 5 and 0 < int(length) <= limit,
                    "Неверный размер запроса.")
            try:
                request = json.loads(self.rfile.read(int(length)))
            except (ValueError, RecursionError):
                return self.json(400, {"error": "Неверный формат ответа."})
            if self.path == "/api/examples/patch":
                from example_patch import prepare_patch
                index = ENTRY.resolve().parents[1] / "references" / "examples.md"
                return self.json(200, prepare_patch(request, index.read_text("utf-8")))
            if self.path == "/api/examples":
                return self.json(200, self.server.library.praise(team, request))
            if self.path == "/api/examples/remove":
                self.server.library.remove(request)
            else:
                team.decide(request)
            return self.send(204)
        self.send(404)


def make_server(team, port=0, library=None):
    from team_examples import Library, contributions

    @lru_cache(maxsize=1)
    def snapshot(revision):
        # Cache the parsed journal for this server only. Document metadata can change independently.
        return contributions(team, team.read())

    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    server.team = team
    server.snapshot = snapshot
    server.library = library or Library()
    return server


def replies(data):
    for q in data["questions"]:
        if answer := q.get("answer"):
            option = q["options"][answer["choice"]]
            yield {"chatId": data["chatId"], "task": q["task"], "question": q["id"], "title": q["title"],
                   "answer": option["label"], "effect": option["effect"],
                   "revision": answer["revision"], "at": answer["at"]}


def needs_chat(args):
    return not args.legacy and args.chat_id is None and args.chat_link is None and not os.environ.get("CODEX_THREAD_ID")


def choose_team(args):
    from tkinter import Tk, filedialog
    dialog = Tk()
    dialog.withdraw()
    try:
        if args.choose:
            selected = filedialog.askdirectory(title="Выберите корневую папку проекта", mustexist=True)
            if not selected:
                return None
            args.project = Path(selected)
        if needs_chat(args):
            chats = chat_directory(args.project.resolve(strict=True))
            require(chats.is_dir(), "Нет папок чатов. Откройте панель из нужного чата Codex или укажите --chat-id.")
            selected = filedialog.askdirectory(title="Выберите папку нужного чата по ID",
                                               initialdir=str(chats), mustexist=True)
            if not selected:
                return None
            folder = Path(selected)
            require(folder.parent == chats, "Выберите папку непосредственно внутри .codex-agents/chats.")
            args.chat_id = folder.name
        return Team(args.project, args.chat_id, chat_link=args.chat_link, legacy=args.legacy)
    finally:
        dialog.destroy()


def main():
    parser = argparse.ArgumentParser(description="AI Office · локальная панель команды Modern Android Patterns")
    parser.add_argument("--project", type=Path, default=Path.cwd(), help="корень проекта")
    parser.add_argument("--port", type=int, default=0, help="порт на 127.0.0.1 (по умолчанию свободный)")
    parser.add_argument("--open", action="store_true", help="открыть страницу в браузере")
    parser.add_argument("--choose", action="store_true", help="выбрать папку проекта в диалоге")
    scope = parser.add_mutually_exclusive_group()
    scope.add_argument("--chat-id", help="UUID исходного чата (по умолчанию CODEX_THREAD_ID)")
    parser.add_argument("--chat-link", help="ссылка Codex или Markdown для выбора или сверки UUID чата")
    scope.add_argument("--legacy", action="store_true", help="открыть старый журнал проекта только для чтения")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--init-chat", action="store_true", help="подготовить закрытый от Git каталог чата и PO")
    mode.add_argument("--check", action="store_true", help="проверить снимок без запуска сервера")
    mode.add_argument("--answers", action="store_true", help="показать ответы на текущие вопросы")
    mode.add_argument("--examples", metavar="QUERY", help="найти до трёх личных примеров по ключевым словам")
    mode.add_argument("--wait", type=int, metavar="SEC", help="ждать нового ответа до SEC секунд")
    parser.add_argument("--after", type=int, default=0, help="показать ответы после номера ревизии")
    args = parser.parse_args()
    if args.examples is not None:
        from team_examples import Library
        print(json.dumps(Library().search(args.examples), ensure_ascii=False, indent=2))
        return
    if args.choose or (args.open and needs_chat(args)):
        team = choose_team(args)
        if team is None:
            return
    else:
        team = Team(args.project, args.chat_id, chat_link=args.chat_link, legacy=args.legacy)
    if args.init_chat:
        print(json.dumps({"chatId": team.chat_id, "directory": str(team.initialize())}, ensure_ascii=False))
        return
    if args.check:
        data = team.read()
        for question in data["questions"]:
            for option in question["options"]:
                if option.get("image"):
                    team.preview(option["image"])
        unavailable = [item["id"] for item in data["artifacts"] if not describe(team, item)["available"]]
        print(json.dumps({"project": data["project"], "chatId": team.chat_id, "mode": data["mode"],
                          "artifacts": len(data["artifacts"]), "unavailableArtifacts": unavailable,
                          **{k: len(data[k]) for k in ("tasks", "agents", "links", "questions")}},
                         ensure_ascii=False))
        return
    if args.answers or args.wait is not None:
        until = time.monotonic() + (args.wait or 0)
        seen = None
        while True:
            revision = team.revision()
            if seen != revision:
                answers = [a for a in replies(team.read()) if a["revision"] > args.after]
                seen = revision
            if answers or time.monotonic() >= until:
                print(json.dumps(answers, ensure_ascii=False, indent=2))
                return
            time.sleep(min(1, max(0, until - time.monotonic())))
    require(0 <= args.port <= 65535, "Порт должен быть от 0 до 65535.")
    with make_server(team, args.port) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(url, flush=True)
        if args.open:
            webbrowser.open(url)
        try:
            server.serve_forever(poll_interval=2)
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    # Keep the CLI's JSON readable through pipes on Windows.
    sys.stdout.reconfigure(encoding="utf-8")
    try:
        main()
    except (Invalid, *IO_ERRORS) as error:
        sys.exit(str(error))
