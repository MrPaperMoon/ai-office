"""Run with python -m unittest discover -s tests from the repository root."""

from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from copy import deepcopy
from http.client import HTTPConnection
from importlib.util import find_spec
import json
import os
import shutil
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

PRIMARY = "11111111-1111-4111-8111-111111111111"
OTHER = "22222222-2222-4222-8222-222222222222"
SKILL = Path(__file__).resolve().parents[1] / "skills" / "implement-android-code"
sys.path.insert(0, str(SKILL / "scripts"))

from team_dashboard import make_server, replies
from team_state import Conflict, Invalid, Team, fingerprint, parse, validate


def sample():
    return json.loads((Path(__file__).parent / "fixtures" / "team.json").read_text("utf-8"))


class DashboardTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.ignore = self.root / ".gitignore"
        self.ignore.write_text("/.codex-agents/\n")
        environment = patch.dict(os.environ, CODEX_THREAD_ID=PRIMARY)
        environment.start()
        self.addCleanup(environment.stop)
        self.team = Team(self.root)
        self.team.directory.mkdir(parents=True)
        self.path = self.team.directory / "team.md"
        self.data = sample()

    def publish(self):
        block = "```"
        log = "# Прежние записи\n\n" + block + "team-dashboard\n"
        self.path.write_text(log + json.dumps(self.data, ensure_ascii=False) + "\n" + block, "utf-8")

    def selection(self, index=0, choice=0):
        q = self.team.read()["questions"][index]
        return {"version": q["version"], "choice": choice,
                "previous": (q.get("answer") or {}).get("revision", 0)}

    def request(self, method, path, payload=None, *, team=None):
        # A fresh server per request prevents in-memory state from masking a lost decision.
        with make_server(team or Team(self.root)) as server, closing(HTTPConnection(*server.server_address, timeout=5)) as client:
            server.timeout = 5
            headers = {"X-Team-Dashboard": "1", "Origin": f"http://127.0.0.1:{server.server_port}"}
            if payload is not None:
                headers["Content-Type"] = "application/json"
                payload = json.dumps(payload)
            client.request(method, path, payload, headers)
            server.handle_request()
            with client.getresponse() as response:
                return response.status, response.read()

    def cli(self, *flags, ok=True):
        result = subprocess.run(
            [sys.executable, "-B", str(SKILL / "scripts/team_dashboard.py"), "--project", str(self.root), *flags],
            encoding="utf-8", capture_output=True)
        if not ok:
            self.assertNotEqual(0, result.returncode)
            return result.stderr
        self.assertEqual(0, result.returncode, result.stderr)
        return json.loads(result.stdout)

    def test_same_project_same_question_isolated_in_two_chats_even_after_database_copy(self):
        self.publish()
        other = Team(self.root, OTHER)
        other.initialize()
        shutil.copyfile(self.path, other.directory / "team.md")
        self.assertNotEqual(self.team.database, other.database)
        first = self.selection()
        second = dict(first, version=other.read()["questions"][0]["version"], choice=1)
        self.assertNotEqual(first["version"], second["version"])
        self.assertEqual((204, b""), self.request("POST", "/api/answer", first))
        self.assertEqual(409, self.request("POST", "/api/answer", first, team=other)[0])
        self.assertEqual(409, self.request("POST", "/api/answer", dict(second, chatId=PRIMARY), team=other)[0])
        self.assertFalse(other.database.exists())
        shutil.copyfile(self.team.database, other.database)
        self.assertEqual([], list(replies(other.read())))
        self.assertEqual((204, b""), self.request("POST", "/api/answer", second, team=other))
        for choice, chat in enumerate((PRIMARY, OTHER)):
            status, body = self.request("GET", "/api/state", team=Team(self.root, chat))
            self.assertEqual(200, status)
            data = json.loads(body)
            self.assertEqual(chat, data["chatId"])
            self.assertEqual(choice, data["questions"][0]["answer"]["choice"])

    def test_thread_id_bound_once_cli_override_wait_and_resume(self):
        self.publish()
        self.team.decide(self.selection())
        chat = "018f1abb-840a-7048-8d01-a15b9f7cf4e1"
        with patch.dict(os.environ, CODEX_THREAD_ID=chat):
            init = self.cli("--init-chat")
            directory = self.root.resolve() / ".codex-agents/chats" / chat
            self.assertEqual({"chatId": chat, "directory": str(directory)}, init)
            self.assertTrue((directory / "po").is_dir())
            marker = directory / "po" / "bdd.md"
            marker.write_text("BDD")
            self.assertEqual(init, self.cli("--init-chat"))
            self.assertEqual("BDD", marker.read_text())
            self.assertEqual("empty", self.cli("--check")["mode"])
            shutil.copyfile(self.path, directory / "team.md")
            self.assertEqual([], self.cli("--answers"))
            self.assertEqual([], self.cli("--wait", "0"))
            self.assertEqual(PRIMARY, self.team.read()["chatId"])
            saved, = self.cli("--chat-id", PRIMARY, "--wait", "0")
            self.assertEqual(PRIMARY, saved["chatId"])
            self.assertEqual(saved, self.cli("--chat-id", PRIMARY, "--answers")[0])
            self.assertEqual([], self.cli("--chat-id", PRIMARY, "--wait", "0", "--after", "1"))

    def test_no_fallback_to_another_chat_and_explicit_read_only_old_history(self):
        self.publish()
        old = Team(self.root, legacy=True)
        shutil.copyfile(self.path, old.directory / "team.md")
        question = self.data["questions"][0]
        version = fingerprint([self.data["project"], question])
        with closing(sqlite3.connect(old.database)) as db:
            db.execute("""CREATE TABLE replies (
                revision INTEGER PRIMARY KEY, version TEXT, choice INTEGER, saved TEXT, question TEXT)""")
            db.execute("INSERT INTO replies VALUES (1, ?, 0, ?, ?)",
                       (version, "2026-01-15T10:12:00+00:00", json.dumps(question)))
            db.commit()
        before = old.database.read_bytes()
        self.assertEqual([], self.cli("--answers"))
        self.assertFalse(self.team.database.exists())
        with patch.dict(os.environ, CODEX_SESSION_ID="other-run"):
            del os.environ["CODEX_THREAD_ID"]
            with self.assertRaisesRegex(Invalid, "chat-id"):
                Team(self.root)
            self.assertIn("chat-id", self.cli("--answers", ok=False))
            answer, = self.cli("--legacy", "--answers")
            self.assertIsNone(answer["chatId"])
            self.assertEqual(question["options"][0]["label"], answer["answer"])
            self.assertEqual("empty", self.cli("--chat-id", OTHER, "--check")["mode"])
        self.assertFalse(Team(self.root, OTHER).directory.exists())
        with self.assertRaisesRegex(Invalid, "только для чтения"):
            old.decide(dict(choice=1, previous=1, version=version))
        self.assertEqual(before, old.database.read_bytes())

    def test_chat_id_must_match_if_snapshot_declares_it(self):
        self.data["chatId"] = self.team.chat_id
        self.publish()
        decision = self.selection()
        self.data["chatId"] = OTHER
        self.publish()
        with self.assertRaisesRegex(Invalid, "ID чата"):
            self.team.decide(decision)
        self.assertEqual(422, self.request("GET", "/api/state")[0])
        with self.assertRaisesRegex(Invalid, "ID чата"):
            self.team.initialize()
        self.assertFalse((self.team.directory / "po").exists())
        self.assertFalse(self.team.database.exists())

    def test_deeplink_and_copied_markdown_identify_the_same_thread(self):
        chat = "abcdef01-2abc-8fff-9876-1462cabdeabc"
        url = f"codex://threads/{chat}?hostId=durable"
        with patch.dict(os.environ, CODEX_THREAD_ID=chat):
            selected = Team(self.root)
            self.assertEqual(chat, self.cli("--chat-link", url, "--check")["chatId"])
            self.assertEqual(selected.directory, Team(self.root, chat_link=f"[Название]({url})").directory)
            self.assertEqual(selected.directory, Team(self.root, chat.upper()).directory)
            self.assertFalse(selected.directory.exists())
            del os.environ["CODEX_THREAD_ID"]
            copied = f"[Новое имя (версия 2)](codex://threads/{chat}?hostId=another)"
            self.assertEqual(chat, self.cli("--chat-link", copied, "--check")["chatId"])
            self.assertEqual(selected.directory, Team(self.root, chat_link=url).directory)
            self.assertEqual(chat, Team(self.root, chat_link=f"codex://threads/{chat}").chat_id)

    def test_conflict_between_selected_thread_and_link_fails_before_writing(self):
        link = f"codex://threads/{OTHER}?hostId=durable"
        self.assertIn("различаются", self.cli("--chat-link", link, "--init-chat", ok=False))
        self.assertFalse(Team(self.root, OTHER).directory.exists())
        self.assertFalse(self.team.database.exists())
        self.assertEqual(OTHER, self.cli("--chat-id", OTHER, "--chat-link", link, "--check")["chatId"])
        self.assertIn("различаются", self.cli("--chat-id", PRIMARY, "--chat-link", link, "--check", ok=False))

    def test_no_inference_from_titles_session_ids_or_malformed_uris(self):
        for value in ("Название чата", "alpha", "00000000-0000-0000-0000-000000000000",
                      PRIMARY.replace("-", ""), "no-thread"):
            with self.subTest(value=value), patch.dict(os.environ, CODEX_THREAD_ID=value), self.assertRaises(Invalid):
                Team(self.root)
        for value in (f"https://threads/{PRIMARY}", f"codex://projects/{PRIMARY}",
                      f"codex://threads/{PRIMARY}/other", "codex://threads/../?hostId=durable",
                      f"codex://threads/{PRIMARY}#other", f"[{PRIMARY}](https://example.com)"):
            with self.subTest(value=value), self.assertRaises(Invalid):
                Team(self.root, chat_link=value)

    def test_chat_directory_requires_protected_root_and_safe_id(self):
        for key in ("", ".", "..", "../sibling", "/tmp", "a/b", "a\\b", "D:foo", "COM1", "nul",
                    "con", "a ", "a\n", "a" * 129, 123):
            with self.subTest(key=key), self.assertRaises(Invalid):
                Team(self.root, key)
        self.ignore.write_text("")
        fresh = Team(self.root, OTHER)
        with self.assertRaises(Invalid):
            fresh.initialize()
        self.assertFalse(fresh.directory.exists())
        self.assertNotEqual(self.team.revision(), fresh.revision())

    def test_link_to_another_chat_is_rejected(self):
        other = Team(self.root, OTHER)
        try:
            other.directory.symlink_to(self.team.directory, target_is_directory=True)
        except OSError:
            self.skipTest("Symlinks unavailable")
        for access in (other.read, other.revision, other.initialize):
            with self.assertRaises(Invalid):
                access()

    def test_preview_is_bound_to_chat_and_question_version(self):
        self.data["questions"][0]["options"][0]["image"] = "choice.png"
        self.publish()
        other = Team(self.root, OTHER)
        other.initialize()
        shutil.copyfile(self.path, other.directory / "team.md")
        for team in (self.team, other):
            (team.directory / "previews").mkdir()
            png = b"\x89PNG\r\n\x1a\n" + team.chat_id.encode()
            (team.directory / "previews/choice.png").write_bytes(png)
            url = f'/api/preview/{team.snapshot()["questions"][0]["version"]}/0'
            self.assertEqual((200, png), self.request("GET", url, team=team))
        self.assertEqual(404, self.request("GET", url, team=self.team)[0])

    def test_confirmed_answer_survives_restart_and_reaches_the_po(self):
        self.publish()
        source = self.path.read_bytes()
        status, body = self.request("GET", "/api/state")
        self.assertEqual(200, status)
        question = json.loads(body)["questions"][0]
        decision = {"version": question["version"], "previous": 0, "choice": 1}
        self.assertEqual((204, b""), self.request("POST", "/api/answer", decision))

        status, body = self.request("GET", "/api/state")
        self.assertEqual(200, status)
        saved = json.loads(body)["questions"][0]["answer"]
        self.assertEqual(1, saved["choice"])
        revision = saved["revision"]
        self.assertEqual(409, self.request("POST", "/api/answer", dict(decision, choice=0))[0])
        update = dict(decision, choice=0, previous=revision)
        self.assertEqual((204, b""), self.request("POST", "/api/answer", update))

        result = subprocess.check_output([sys.executable, "-B", str(SKILL / "scripts" / "team_dashboard.py"),
                                          "--project", str(self.root), "--answers"])
        answer, = json.loads(result)
        self.assertEqual(question["id"], answer["question"])
        self.assertEqual(question["options"][0]["label"], answer["answer"])
        self.assertGreater(answer["revision"], revision)
        self.assertEqual(source, self.path.read_bytes())

    def test_only_the_selected_answer_changes_and_the_po_owns_status(self):
        self.publish()
        source = self.path.read_bytes()
        before = self.team.revision()
        self.team.decide(self.selection(choice=1))
        self.assertNotEqual(before, self.team.revision())
        data = Team(self.root).read()
        self.assertEqual(source, self.path.read_bytes())
        self.assertEqual("ask", data["tasks"][0]["state"])
        self.assertIsNone(data["questions"][1]["answer"])
        self.assertEqual("Всегда «Все»", list(replies(data))[0]["answer"])
        self.team.decide(self.selection(choice=0))
        revised = list(replies(self.team.read()))
        self.assertEqual(1, len(revised))
        self.assertEqual("Последний фильтр", revised[0]["answer"])
        self.assertGreater(revised[0]["revision"], 1)
        self.team.decide(self.selection(choice=0))
        self.assertEqual(revised, list(replies(self.team.read())))

    def test_outdated_choice_cannot_decide_a_reworded_question(self):
        self.publish()
        stale = self.selection()
        self.team.decide(self.selection(index=1))
        self.data["questions"][0]["options"].reverse()
        self.publish()
        with self.assertRaises(Conflict):
            self.team.decide(stale)
        self.assertEqual(["SLP-4"], [r["task"] for r in replies(self.team.read())])
        self.data["questions"].pop(1)
        self.data["tasks"][1].update(state="work", history=[])
        self.publish()
        self.assertEqual([], list(replies(self.team.read())))

    def test_question_changes_during_first_save_and_user_can_retry(self):
        self.publish()
        stale = self.selection()
        before = self.team.snapshot()
        self.data["questions"][0]["options"].reverse()
        self.publish()
        after = self.team.snapshot()
        with patch.object(self.team, "snapshot", side_effect=[before, after]):
            with self.assertRaises(Conflict):
                self.team.decide(stale)
        with closing(sqlite3.connect(self.team.database.as_uri() + "?mode=ro", uri=True)) as db:
            self.assertEqual([], db.execute("SELECT * FROM replies").fetchall())
        fresh = Team(self.root)
        self.assertEqual(after["questions"][0]["version"], fresh.read()["questions"][0]["version"])
        fresh.decide(self.selection())
        answer, = replies(fresh.read())
        self.assertEqual(("Всегда «Все»", 1), (answer["answer"], answer["revision"]))

    def test_empty_file_from_an_earlier_rollback_recovers_on_next_save(self):
        self.publish()
        self.team.database.touch()
        before = self.team.revision()
        self.assertEqual([], list(replies(self.team.read())))
        self.assertEqual(before, self.team.revision())
        self.team.decide(self.selection())
        self.assertEqual(1, len(list(replies(self.team.read()))))

    def test_pre_orm_history_remains_readable_and_revisions_continue(self):
        self.publish()
        question = self.team.snapshot()["questions"][0]
        with closing(sqlite3.connect(self.team.database)) as db:
            db.execute("""CREATE TABLE replies (
                revision INTEGER PRIMARY KEY, version TEXT, choice INTEGER, saved TEXT, question TEXT)""")
            db.execute("INSERT INTO replies VALUES (7, ?, 0, ?, ?)",
                       (question["version"], "2026-01-15T10:12:00+00:00", json.dumps(question)))
            db.commit()
        before = self.team.database.read_bytes()
        self.assertEqual(7, self.selection()["previous"])
        self.assertEqual(before, self.team.database.read_bytes())
        self.team.decide(self.selection(choice=1))
        with closing(sqlite3.connect(self.team.database)) as db:
            rows = db.execute("SELECT revision, choice FROM replies ORDER BY revision").fetchall()
        self.assertEqual([(7, 0), (8, 1)], rows)

    def test_corrupt_storage_is_not_mistaken_for_empty_history(self):
        self.publish()
        request = self.selection()
        self.team.database.write_bytes(b"invalid database contents")
        with self.assertRaises(OSError):
            self.team.read()
        with self.assertRaises(OSError):
            self.team.decide(request)
        self.assertEqual(b"invalid database contents", self.team.database.read_bytes())

    def test_many_questions_return_only_their_own_latest_answers(self):
        question = self.data["questions"][0]
        self.data["questions"].extend(dict(question, id=f"extra-{i}") for i in range(510))
        self.publish()
        self.team.decide(self.selection())
        self.team.decide(self.selection(index=-1))
        self.team.decide(self.selection(choice=1))
        current = list(replies(self.team.read()))
        self.assertEqual([(question["id"], 3), ("extra-509", 2)],
                         [(row["question"], row["revision"]) for row in current])

    def test_simultaneous_projects_keep_separate_answers_for_the_same_question(self):
        self.publish()
        project = self.root / "Проект #2"
        project.mkdir()
        other = Team(project)
        (project / ".gitignore").write_bytes(self.ignore.read_bytes())
        other.directory.mkdir(parents=True)
        (other.directory / "team.md").write_bytes(self.path.read_bytes())
        choices = [self.selection(choice=i) for i in (0, 1)]
        with ThreadPoolExecutor(2) as pool:
            one = pool.submit(self.team.decide, choices[0])
            two = pool.submit(other.decide, choices[1])
            one.result()
            two.result()
        for expected, team in enumerate((self.team, other)):
            self.assertEqual(expected, team.read()["questions"][0]["answer"]["choice"])

    def test_one_concurrent_vote_wins_and_the_other_tab_must_refresh(self):
        self.publish()
        requests = [self.selection(choice=i) for i in (0, 1)]

        def save(request):
            try:
                Team(self.root).decide(request)
            except Conflict:
                return False
            return True

        with ThreadPoolExecutor(2) as pool:
            self.assertCountEqual([True, False], list(pool.map(save, requests)))
        self.assertEqual(1, len(list(replies(self.team.read()))))

    def test_missing_or_unrecognized_log_never_invents_live_work(self):
        self.assertEqual("empty", self.team.read()["mode"])
        self.path.write_text("Нужна проверка статуса.", "utf-8")
        self.assertEqual([], self.team.read()["agents"])
        self.assertFalse(self.team.database.exists())

    def test_legacy_task_links_and_agent_tables_are_read_only(self):
        data = parse("""NAV-7 · Фича · возврат в список · Проверка
NAV-8 · Багфикс · фильтр · Разработка
NAV-8 → блокирует → NAV-7 · дождаться APK
NAV-8 · po/lead/android · Android · app/ · вернуть фильтр

| Путь и ID | Ответственность и граница | Проверка | Состояние |
| --- | --- | --- | --- |
| po/ux · /root/ux | Дизайн | Макет | Завершено |""", "Пример")
        self.assertEqual("legacy", data["mode"])
        self.assertEqual("NAV-8", data["agents"][0]["task"])
        self.assertEqual("/root/ux", data["agents"][1]["path"])
        self.assertEqual("NAV-7", data["links"][0]["to"])
        self.assertTrue(all(t["state"] == "unknown" for t in data["tasks"]))
        self.assertEqual([], data["questions"])

    def test_invalid_snapshots_cannot_silently_hide_a_blocker(self):
        validate(self.data)
        for modify in (
            lambda d: d["tasks"].append(d["tasks"][0]),
            lambda d: d["questions"].clear(),
            lambda d: d["links"].append({"from":"QA-21", "to":"BLD-18", "type":"блокирует", "reason":"Цикл"}),
            lambda d: d["links"][0].update(to="MISSING"),
            lambda d: d["tasks"][0]["history"].reverse(),
            lambda d: d["questions"][0]["options"][0].update(image="../private.png"),
        ):
            data = deepcopy(self.data)
            modify(data)
            with self.assertRaises(Invalid):
                validate(data)

    def test_completed_task_can_clear_next_step_but_blocker_still_requires_a_reason(self):
        complete = next(task for task in self.data["tasks"] if task["state"] == "done")
        complete["next"] = ""
        self.publish()
        self.assertEqual(len(self.data["tasks"]), len(self.team.read()["tasks"]))
        blocked = next(task for task in self.data["tasks"] if task["state"] == "block")
        blocked["note"] = " "
        self.publish()
        with self.assertRaisesRegex(Invalid, "note"):
            self.team.read()

    def test_invalid_choice_and_incomplete_document_cannot_create_storage(self):
        self.publish()
        with self.assertRaises(Invalid):
            self.team.decide(self.selection(choice=5))
        self.path.write_text("```team-dashboard\n{", "utf-8")
        with self.assertRaises(Invalid):
            self.team.read()
        self.assertFalse(self.team.database.exists())

    def test_unprotected_project_cannot_receive_private_replies(self):
        self.ignore.write_text("")
        self.publish()
        with self.assertRaises(Invalid):
            self.team.decide(self.selection())
        self.assertFalse(self.team.database.exists())

    def test_documented_example_supports_po_handoff(self):
        source = SKILL / "references" / "team-dashboard.md"
        self.path.write_bytes(source.read_bytes())
        self.team.decide(self.selection(choice=1))
        answer, = replies(self.team.read())
        self.assertEqual(("NOTE-1", "В конец"), (answer["task"], answer["answer"]))

    def test_tracked_folder_rejected_even_with_ignore_rule(self):
        self.publish()
        subprocess.run(["git", "init", "-q"], cwd=self.root, check=True)
        subprocess.run(["git", "add", "-f", self.path.relative_to(self.root)], cwd=self.root, check=True)
        with self.assertRaises(Invalid):
            self.team.decide(self.selection())
        self.assertFalse(self.team.database.exists())

    @unittest.skipUnless(find_spec("pygit2"), "Run in the offline plugin build environment")
    def test_bundled_git_checks_an_ignored_subproject_without_git_on_path(self):
        project = self.root / "mobile"
        project.mkdir()
        nested = Team(project)
        nested.directory.mkdir(parents=True)
        self.publish()
        (nested.directory / "team.md").write_bytes(self.path.read_bytes())
        subprocess.run(["git", "init", "-q"], cwd=self.root, check=True)
        with patch("team_state.shutil.which", return_value=None):
            with self.assertRaises(Invalid):
                nested.decide(self.selection())
            self.ignore.write_text("/mobile/.codex-agents/\n")
            nested.decide(self.selection())
            self.assertEqual(1, len(list(replies(nested.read()))))
        subprocess.run(["git", "add", "-f", (nested.directory / "team.md").relative_to(self.root)], cwd=self.root, check=True)
        with patch("team_state.shutil.which", return_value=None):
            with self.assertRaises(Invalid):
                nested.decide(self.selection(index=1))
        self.assertEqual(1, len(list(replies(nested.read()))))


if __name__ == "__main__":
    unittest.main()
