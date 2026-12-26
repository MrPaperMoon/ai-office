"""Run with python -m unittest discover -s tests from the repository root."""

from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SKILL = Path(__file__).resolve().parents[1] / "skills" / "implement-android-code"
sys.path.insert(0, str(SKILL / "scripts"))

from team_dashboard import replies
from team_state import Conflict, Invalid, Team, parse, validate


def sample():
    return json.loads((SKILL / "assets" / "team-dashboard" / "demo.json").read_text("utf-8"))


class DashboardTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.ignore = self.root / ".gitignore"
        self.ignore.write_text("/.codex-agents/\n")
        self.team = Team(self.root)
        self.team.directory.mkdir()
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
        subprocess.run(["git", "add", "-f", ".codex-agents/team.md"], cwd=self.root, check=True)
        with self.assertRaises(Invalid):
            self.team.decide(self.selection())
        self.assertFalse(self.team.database.exists())


if __name__ == "__main__":
    unittest.main()
