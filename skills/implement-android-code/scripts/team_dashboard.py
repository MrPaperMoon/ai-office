"""Local team dashboard for implement-android-code."""

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import sys
import time
from urllib.parse import urlsplit
import webbrowser

from team_state import Conflict, Invalid, Team, require

ENTRY = Path(sys.executable if getattr(sys, "frozen", False) else __file__)
ASSETS = ENTRY.resolve().parents[1] / "assets" / "team-dashboard"
FILES = {"/": ("index.html", "text/html"), "/dashboard.css": ("dashboard.css", "text/css"),
         "/app.js": ("app.js", "text/javascript"), "/art.js": ("art.js", "text/javascript"),
         "/task-map.js": ("task-map.js", "text/javascript"),
         "/views.js": ("views.js", "text/javascript"), "/demo.json": ("demo.json", "application/json")}
IO_ERRORS = (OSError, subprocess.TimeoutExpired, UnicodeError, RecursionError)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # Keep project data and browser requests out of logs.

    def send(self, code, body=b"", kind="application/json", tag=None):
        self.send_response(code)
        self.send_header("Content-Type", kind + ("" if kind == "image/png" else "; charset=utf-8"))
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("Content-Security-Policy", "default-src 'self'; img-src 'self' blob:; style-src 'self' 'unsafe-inline'; "
                         "object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
        if tag:
            self.send_header("ETag", tag)
        self.end_headers()
        if body:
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
            self.json(503, {"error": "Check access to team.md, the replies database, and Git."})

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
            tag = '"' + team.revision() + '"'
            if self.headers.get("If-None-Match") == tag:
                return self.send(304, tag=tag)
            return self.json(200, team.read(), tag)
        if self.command == "GET" and self.path.startswith("/api/preview/"):
            parts = urlsplit(self.path).path.split("/")
            require(len(parts) == 5 and parts[4].isdecimal() and len(parts[4]) < 6,
                    "Check the preview link.")
            choice = int(parts[4])
            for q in team.snapshot()["questions"]:
                if q["version"] == parts[3] and choice < len(q["options"]):
                    name = q["options"][choice].get("image")
                    if name:
                        return self.send(200, team.preview(name), "image/png")
            return self.send(404)
        if self.command == "POST" and self.path == "/api/answer":
            if self.headers.get("Origin") != origin or self.headers.get_content_type() != "application/json":
                return self.send(403)
            length = self.headers.get("Content-Length", "")
            require(length.isdecimal() and len(length) <= 4 and 0 < int(length) <= 2048,
                    "Expected a reply body of 1 to 2048 bytes.")
            try:
                request = json.loads(self.rfile.read(int(length)))
            except (ValueError, RecursionError):
                return self.json(400, {"error": "The reply body must be valid JSON."})
            team.decide(request)
            return self.send(204)
        self.send(404)


def make_server(team, port=0):
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    server.team = team
    return server


def replies(data):
    for q in data["questions"]:
        if answer := q.get("answer"):
            option = q["options"][answer["choice"]]
            yield {"task": q["task"], "question": q["id"], "title": q["title"],
                   "answer": option["label"], "effect": option["effect"],
                   "revision": answer["revision"], "at": answer["at"]}


def main():
    parser = argparse.ArgumentParser(description="AI Office · Local team dashboard for Modern Android Patterns")
    parser.add_argument("--project", type=Path, default=Path.cwd(), help="project root directory")
    parser.add_argument("--port", type=int, default=0, help="listen on this port at 127.0.0.1 (default: choose an available port)")
    parser.add_argument("--open", action="store_true", help="open the dashboard in your browser")
    parser.add_argument("--demo", action="store_true", help="start with the demo project")
    parser.add_argument("--choose", action="store_true", help="open a dialog to choose the project folder")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="validate the project snapshot and previews without starting the server")
    mode.add_argument("--answers", action="store_true", help="print the latest reply to each current question as JSON")
    mode.add_argument("--wait", type=int, metavar="SEC", help="wait up to SEC seconds for a new reply")
    parser.add_argument("--after", type=int, default=0, help="return only replies with a revision greater than this number")
    args = parser.parse_args()
    if args.choose:
        from tkinter import Tk, filedialog
        dialog = Tk()
        dialog.withdraw()
        selected = filedialog.askdirectory(title="Choose the project root folder", mustexist=True)
        dialog.destroy()
        if not selected:
            return
        args.project = Path(selected)
    team = Team(args.project)
    if args.check:
        data = team.read()
        for question in data["questions"]:
            for option in question["options"]:
                if option.get("image"):
                    team.preview(option["image"])
        print(json.dumps({"project": data["project"], "mode": data["mode"],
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
    require(0 <= args.port <= 65535, "The port must be between 0 and 65535.")
    with make_server(team, args.port) as server:
        url = f"http://127.0.0.1:{server.server_port}/" + ("#demo" if args.demo else "")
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
