"""Check the chat boundary on registered documents, downloads and live updates."""

from contextlib import closing
from http.client import HTTPConnection
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

PRIMARY = "11111111-1111-4111-8111-111111111111"
OTHER = "22222222-2222-4222-8222-222222222222"
SKILL = Path(__file__).resolve().parents[1] / "skills" / "implement-android-code"
sys.path.insert(0, str(SKILL / "scripts"))

from team_dashboard import make_server
from team_state import Invalid, Team


class ArtifactTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        (self.root / ".gitignore").write_text("/.codex-agents/\n", "utf-8")
        self.team = Team(self.root, PRIMARY)
        self.chat = self.team.initialize()
        self.file = self.chat / "po/bdd.md"
        self.file.write_text("# Поведение", "utf-8")
        self.data = {
            "project": "Один проект",
            "artifacts": [{"id": "bdd", "owner": "po", "path": "bdd.md", "title": "Примеры", "version": "v2"}],
            "tasks": [{"id": "X", "title": "Поиск", "state": "work", "artifactIds": ["bdd"]},
                      {"id": "Y", "title": "Фильтры", "state": "work", "artifactIds": ["bdd"]}],
        }
        self.publish()
        self.server = make_server(self.team)
        self.server.timeout = 5
        self.addCleanup(self.server.server_close)

    def publish(self):
        (self.chat / "team.md").write_text("```team-dashboard\n" + json.dumps(self.data) + "\n```", "utf-8")

    def get(self, path="/api/state", *, etag=None, server=None, headers=True):
        server = server or self.server
        with closing(HTTPConnection(*server.server_address, timeout=5)) as client:
            request = {"X-Team-Dashboard": "1"} if headers else {}
            if etag:
                request["If-None-Match"] = etag
            client.request("GET", path, headers=request)
            server.handle_request()
            with client.getresponse() as response:
                return response.status, response.headers, response.read()

    def test_shared_document_and_refresh_on_edit_delete_and_restore(self):
        status, headers, body = self.get()
        self.assertEqual(200, status)
        data = json.loads(body)
        self.assertEqual([["bdd"], ["bdd"]], [t["artifactIds"] for t in data["tasks"]])
        doc, = data["artifacts"]
        self.assertEqual(("po", "v2", "text/plain"), (doc["owner"], doc["version"], doc["kind"]))
        self.assertNotIn("path", doc)
        url = "/api/artifact/" + doc["token"]
        self.assertEqual(self.file.read_bytes(), self.get(url)[2])
        self.assertEqual(304, self.get(etag=headers["ETag"])[0])
        self.file.write_text("# Другой сценарий", "utf-8")
        status, headers, body = self.get(etag=headers["ETag"])
        self.assertEqual(200, status)
        current = json.loads(body)["artifacts"][0]
        self.assertNotEqual(doc["token"], current["token"])
        self.assertEqual(404, self.get(url)[0])
        self.assertEqual(self.file.read_bytes(), self.get("/api/artifact/" + current["token"])[2])
        self.file.unlink()
        status, headers, body = self.get(etag=headers["ETag"])
        self.assertEqual(200, status)
        self.assertFalse(json.loads(body)["artifacts"][0]["available"])
        self.assertEqual(404, self.get("/api/artifact/" + current["token"])[0])
        self.file.write_text("Вернулся", "utf-8")
        status, _, body = self.get(etag=headers["ETag"])
        self.assertEqual(200, status)
        self.assertTrue(json.loads(body)["artifacts"][0]["available"])

    def test_same_names_in_another_chat_never_resolve_each_others_files(self):
        another = Team(self.root, OTHER)
        path = another.initialize()
        shutil.copyfile(self.chat / "team.md", path / "team.md")
        (path / "po/bdd.md").write_text("Второй", "utf-8")
        with make_server(another) as server:
            first = json.loads(self.get()[2])["artifacts"][0]
            second = json.loads(self.get(server=server)[2])["artifacts"][0]
            self.assertNotEqual(first["token"], second["token"])
            self.assertEqual(404, self.get("/api/artifact/" + first["token"], server=server)[0])
            self.assertEqual(404, self.get("/api/artifact/" + second["token"])[0])
            self.assertEqual("Второй".encode(), self.get("/api/artifact/" + second["token"], server=server)[2])
            self.file.unlink()
            self.assertFalse(json.loads(self.get()[2])["artifacts"][0]["available"])

    def test_download_only_while_registered_and_never_by_filename(self):
        file = self.chat / "po/result.apk"
        file.write_bytes(b"binary\x00content")
        self.data["artifacts"][0]["path"] = "result.apk"
        self.publish()
        doc = json.loads(self.get()[2])["artifacts"][0]
        url = "/api/artifact/" + doc["token"]
        self.assertEqual(403, self.get(url, headers=False)[0])
        status, headers, body = self.get(url)
        self.assertEqual(200, status)
        self.assertEqual("application/octet-stream", headers["Content-Type"])
        self.assertEqual("attachment", headers["Content-Disposition"])
        self.assertEqual(file.read_bytes(), body)
        for value in ("po/result.apk", "../other/po/bdd.md", "team.md", "a" * 64, "%2e%2e"):
            self.assertEqual(404, self.get("/api/artifact/" + value)[0])
        self.data.update(tasks=[], artifacts=[])
        self.publish()
        self.assertEqual(404, self.get(url)[0])

    def test_invalid_or_absolute_paths_cannot_read_other_chats_or_unregistered_files(self):
        for owner, path in (("..", "po/bdd.md"), ("po", "../team.md"), ("po", "../../secondary/po/bdd.md"),
                            ("po", str(self.file)), ("po", "C:\\folder\\file.txt"), ("po", "team.md:stream"),
                            ("po", ".hidden"), ("po", "missing.md"), ("po", "a/../bdd.md")):
            with self.subTest(path=path):
                self.data["artifacts"][0].update(owner=owner, path=path, token="fake", available=True)
                self.publish()
                doc = json.loads(self.get()[2])["artifacts"][0]
                self.assertFalse(doc["available"])
                self.assertNotIn("token", doc)

    def test_links_cannot_alias_a_file_from_another_chat(self):
        other = Team(self.root, OTHER).initialize() / "po/bdd.md"
        other.write_text("Другой документ", "utf-8")
        self.file.unlink()
        try:
            self.file.symlink_to(other)
        except OSError:
            self.skipTest("Symlinks unavailable")
        self.assertFalse(json.loads(self.get()[2])["artifacts"][0]["available"])
        self.file.unlink()
        self.file.hardlink_to(other)
        self.assertFalse(json.loads(self.get()[2])["artifacts"][0]["available"])

    def test_bad_references_are_rejected_and_existing_snapshots_still_work(self):
        for links in ("bdd", ["bad"], ["bdd", "bdd"], [42]):
            self.data["tasks"][0]["artifactIds"] = links
            self.publish()
            with self.assertRaises(Invalid):
                self.team.read()
        self.data["tasks"][0]["artifactIds"] = ["bdd"]
        self.data["artifacts"].append(dict(self.data["artifacts"][0]))
        self.publish()
        with self.assertRaises(Invalid):
            self.team.read()
        del self.data["artifacts"]
        for task in self.data["tasks"]:
            del task["artifactIds"]
        self.publish()
        self.assertEqual([], self.team.read()["artifacts"])
