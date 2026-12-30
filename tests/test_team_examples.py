"""AI Office's personal library. All tests run with a temporary home."""

from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

PRIMARY = "11111111-1111-4111-8111-111111111111"
OTHER = "22222222-2222-4222-8222-222222222222"
SKILL = Path(__file__).resolve().parents[1] / "skills" / "implement-android-code"
sys.path.insert(0, str(SKILL / "scripts"))

from example_patch import prepare_patch
from team_examples import Library, contributions
from team_state import Conflict, Invalid, Team


class ExampleTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.home = self.root / "Мой профиль #1"
        self.home.mkdir()
        self.library = Library(self.home)
        self.team = Team(self.root, PRIMARY)
        self.team.directory.mkdir(parents=True)
        self.file = self.team.directory / "team.md"
        self.example = {"title": "Сохранить фильтр при возврате", "approach": "Обновить только данные.",
                        "check": "Вернуться к списку. Выбор сохраняется.", "snippet": "state.copy(items = newItems)"}
        self.data = {"project": "Закрытый проект", "tasks": [{"id": "T-1", "title": "Список", "state": "done"}],
                     "agents": [{"name": "Альфа", "role": "Android", "task": "T-1", "path": "/root/a"},
                                {"name": "Бета", "role": "Android", "task": "T-1", "path": "/root/b",
                                 "example": self.example}]}
        self.publish()
        self.request = dict(self.example, contribution=self.agents()[1]["contribution"], note="Только для меня")

    def publish(self):
        self.file.write_text("```team-dashboard\n" + json.dumps(self.data) + "\n```", "utf-8")

    def agents(self):
        return contributions(self.team, self.team.read())["agents"]

    def find(self, keywords):
        result = subprocess.run(
            [sys.executable, "-B", str(SKILL / "scripts" / "team_dashboard.py"), "--examples", keywords],
            env=dict(os.environ, HOME=str(self.home), USERPROFILE=str(self.home)), check=True,
            cwd=self.home, encoding="utf-8", capture_output=True)
        return json.loads(result.stdout)

    def test_only_explicit_praise_writes_and_never_touches_po_files(self):
        before = self.file.read_bytes()
        self.assertEqual([], self.library.entries())
        self.assertEqual([], self.find("фильтр"))
        self.library.remove({"id": "absent"})
        self.assertFalse(self.library.path.parent.exists())
        row = self.library.praise(self.team, dict(self.request, agent="Подмена", source="T-1"))
        self.assertEqual(("Бета", "Android"), (row["agent"], row["role"]))
        self.assertEqual([{"source": row["source"], "id": row["id"]}], self.library.awards())
        self.assertEqual([row], Library(self.home).entries())
        self.assertEqual([self.example], self.find("ФИЛЬТРА возврат"))
        self.assertEqual([], self.find("Бета Закрытый Android меня"))
        self.assertEqual(before, self.file.read_bytes())
        self.assertFalse(self.team.database.exists())

    def test_same_task_in_another_project_can_reuse_example_without_inheriting_medal(self):
        row = self.library.praise(self.team, self.request)
        other = self.root / "Проект 2"
        other.mkdir()
        team = Team(other, PRIMARY)
        team.directory.mkdir(parents=True)
        shutil.copyfile(self.file, team.directory / "team.md")
        agent = contributions(team, team.read())["agents"][1]
        self.assertNotEqual(row["source"], agent["source"])
        self.assertEqual([self.example], self.library.search("newItems"))
        with self.assertRaises(Conflict):
            self.library.praise(team, self.request)
        self.library.praise(team, dict(self.request, contribution=agent["contribution"]))
        self.assertEqual(2, len(self.library.entries()))

    def test_same_project_and_assignment_in_another_chat_have_separate_credit(self):
        row = self.library.praise(self.team, self.request)
        other = Team(self.root, OTHER)
        other.directory.mkdir(parents=True)
        shutil.copyfile(self.file, other.directory / "team.md")
        agent = contributions(other, other.read())["agents"][1]
        self.assertNotEqual(row["source"], agent["source"])
        with self.assertRaises(Conflict):
            self.library.praise(other, self.request)
        self.assertEqual([self.example], self.library.search("newItems"))

    def test_assignment_survives_reordering_but_not_replacement_or_ambiguity(self):
        self.data["agents"].reverse()
        self.publish()
        saved = self.library.praise(self.team, self.request)
        self.assertEqual(self.agents()[0]["source"], saved["source"])
        self.data["agents"][0]["name"] = "Гамма"
        self.publish()
        self.assertNotEqual(self.agents()[0]["source"], saved["source"])
        with self.assertRaises(Conflict):
            self.library.praise(self.team, self.request)
        self.data["agents"].append(deepcopy(self.data["agents"][1]))
        self.publish()
        self.assertIsNone(self.agents()[1]["contribution"])
        with self.assertRaises(Invalid):
            self.library.praise(self.team, dict(self.request, contribution=None))

    def test_stale_draft_is_rejected_even_during_save(self):
        before = self.team.snapshot()
        self.example["approach"] = "Новое решение."
        self.publish()
        with patch.object(self.team, "snapshot", side_effect=[before, self.team.snapshot()]):
            with self.assertRaises(Conflict):
                self.library.praise(self.team, self.request)
        self.assertEqual([], self.library.entries())
        self.file.write_text("T-1 · Список · Проверка\n/root/a · Сделано", "utf-8")
        with self.assertRaises(Conflict):
            self.library.praise(self.team, self.request)

    def test_unprepared_assignment_requires_a_reviewed_example(self):
        self.data["agents"][0]["example"] = {"check": "Черновик"}
        self.publish()
        self.assertNotIn("example", self.agents()[0])
        version = self.agents()[0]["contribution"]
        for invalid in [{}, {"check": " "}, {"check": 2}, {"approach": "x" * 1801}, {"note": []},
                        {"title": "a\nb"}, {"snippet": "https://internal.invalid/"},
                        {"approach": r"C:\projects\my-app"}, {"check": "a@b.test"}]:
            with self.subTest(invalid=invalid):
                request = dict(self.example, **invalid) if invalid else {}
                with self.assertRaises(Invalid):
                    self.library.praise(self.team, dict(request, contribution=version))
        self.assertFalse(self.library.path.exists())
        saved = self.library.praise(self.team, dict(self.example, contribution=version))
        self.assertEqual("Альфа", saved["agent"])

    def test_simultaneous_praise_is_idempotent_and_stale_removal_is_safe(self):
        with ThreadPoolExecutor(2) as pool:
            rows = list(pool.map(lambda _: Library(self.home).praise(self.team, self.request), range(2)))
        self.assertEqual(rows[0], rows[1])
        self.assertEqual([rows[0]], self.library.entries())
        with self.assertRaises(Conflict):
            self.library.praise(self.team, dict(self.request, note="Другая заметка"))
        delete = {"id": rows[0]["id"]}
        self.library.remove(delete)
        self.assertEqual([], self.library.search("фильтр"))
        new = self.library.praise(self.team, self.request)
        self.library.remove(delete)
        self.assertEqual([new], self.library.entries())

    def test_search_ranks_matching_titles_and_limits_context(self):
        self.library.praise(self.team, self.request)
        for i in range(4):
            self.data["agents"][0]["path"] = f"/root/extra-{i}"
            self.publish()
            request = dict(self.example, title=f"Список {i}", approach="Применить фильтр.",
                           contribution=self.agents()[0]["contribution"])
            self.library.praise(self.team, request)
        results = self.library.search("фильтр возврат")
        self.assertEqual(3, len(results))
        self.assertEqual(self.example, results[0])
        self.assertEqual([], self.library.search("таймер"))
        self.assertEqual([], self.library.search("как при этом"))
        self.assertEqual([], self.library.search(" "))

    def test_library_never_follows_a_hard_link_to_a_project_file(self):
        before = self.file.read_bytes()
        self.library.path.parent.mkdir()
        try:
            os.link(self.file, self.library.path)
        except OSError as error:
            self.skipTest(str(error))
        with self.assertRaises(Invalid):
            self.library.praise(self.team, self.request)
        self.assertEqual(before, self.file.read_bytes())

    def test_broken_library_cannot_corrupt_the_project(self):
        self.library.path.parent.mkdir()
        self.library.path.write_bytes(b"corrupt")
        with self.assertRaises(OSError):
            self.library.entries()
        with self.assertRaises(OSError):
            self.library.praise(self.team, self.request)
        self.assertEqual(b"corrupt", self.library.path.read_bytes())
        self.assertEqual("project", self.team.read()["mode"])

    @unittest.skipUnless(shutil.which("git"), "Needs git apply")
    def test_public_copy_adds_only_markdown_and_catalog_entry(self):
        original = self.library.praise(self.team, self.request)
        refs = Path("skills/implement-android-code/references")
        (self.root / refs).mkdir(parents=True)
        index = (SKILL / "references" / "examples.md").read_text("utf-8")
        (self.root / refs / "examples.md").write_bytes(index.encode())
        copy = dict(original, title="Проверка [a|b] <b>", check="0 | 1", snippet="```\nx\n```")
        file = prepare_patch(copy, index)
        self.assertRegex(file["name"], r"^example-[0-9a-f]{12}\.patch$")
        for private in ["Бета", "Android", "Только для меня", "Закрытый проект", "T-1",
                        original["source"], original["id"], original["title"]]:
            self.assertNotIn(private, file["patch"])
        for flags in [["--check"], []]:
            subprocess.run(["git", "apply", *flags, "-"], cwd=self.root, check=True, input=file["patch"].encode())
        name = "examples/" + Path(file["name"]).stem + ".md"
        self.assertEqual({"examples.md", name},
                         {p.relative_to(self.root / refs).as_posix() for p in (self.root / refs).rglob("*.md")})
        catalog = (self.root / refs / "examples.md").read_text("utf-8")
        self.assertTrue(catalog.startswith(index))
        self.assertIn(f"]({name}) | 0 \\| 1 |", catalog)
        body = (self.root / refs / name).read_text("utf-8")
        self.assertIn(r"\[a\|b\] &lt;b&gt;", body)
        self.assertIn("````\n```\nx\n```\n````", body)
        self.assertEqual([original], self.library.entries())
        with self.assertRaises(Invalid):
            prepare_patch(dict(copy, snippet="file:///private.txt"), index)


if __name__ == "__main__":
    unittest.main()
