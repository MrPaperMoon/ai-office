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
        self.home = self.root / "My profile – #1"
        self.home.mkdir()
        self.library = Library(self.home)
        self.team = Team(self.root)
        self.team.directory.mkdir()
        self.file = self.team.directory / "team.md"
        self.example = {"title": "Keep the filter on return", "approach": "Refresh only the data.",
                        "check": "Return to the list. The filter stays selected.", "snippet": "state.copy(items = newItems)"}
        self.data = {"project": "Private project", "tasks": [{"id": "T-1", "title": "List", "state": "done"}],
                     "agents": [{"name": "Alpha", "role": "Android", "task": "T-1", "path": "/root/a"},
                                {"name": "Beta", "role": "Android", "task": "T-1", "path": "/root/b",
                                 "example": self.example}]}
        self.publish()
        self.request = dict(self.example, contribution=self.agents()[1]["contribution"], note="Just for me")

    def publish(self):
        self.file.write_text("```team-dashboard\n" + json.dumps(self.data) + "\n```", "utf-8")

    def agents(self):
        return contributions(self.team, self.team.read())["agents"]

    def find(self, keywords, home=None):
        home = home or self.home
        result = subprocess.run(
            [sys.executable, "-B", str(SKILL / "scripts" / "team_dashboard.py"), "--examples", keywords],
            env=dict(os.environ, HOME=str(home), USERPROFILE=str(home)), check=True,
            cwd=home, encoding="utf-8", capture_output=True)
        return json.loads(result.stdout)

    def test_only_explicit_praise_writes_and_never_touches_po_files(self):
        before = self.file.read_bytes()
        self.assertEqual([], self.library.entries())
        self.assertEqual([], self.find("filter"))
        self.library.remove({"id": "absent"})
        self.assertFalse(self.library.path.parent.exists())
        row = self.library.praise(self.team, dict(self.request, agent="Impostor", source="T-1"))
        self.assertEqual(("Beta", "Android"), (row["agent"], row["role"]))
        self.assertEqual([{"source": row["source"], "id": row["id"]}], self.library.awards())
        self.assertEqual([row], Library(self.home).entries())
        self.assertEqual([self.example], self.find("FILTERS returning"))
        self.assertEqual([], self.find("Beta Private Android me"))
        self.assertEqual(before, self.file.read_bytes())
        self.assertFalse(self.team.database.exists())

    def test_search_uses_inflected_terms_in_both_languages(self):
        russian = {"title": "Сохранить фильтр при возврате", "approach": "Обновить только данные.",
                   "check": "Вернуться к списку. Выбор сохраняется.", "snippet": self.example["snippet"]}
        for profile, entry, keyword in (
            ("My profile #1", self.example, "FILTERS"),
            ("Мой профиль #1", russian, "ФИЛЬТРА"),
        ):
            with self.subTest(profile=profile):
                home = self.root / profile
                home.mkdir()
                Library(home).praise(self.team, dict(self.request, **entry))
                self.assertEqual([entry], self.find(keyword, home))

    def test_same_task_in_another_project_can_reuse_example_without_inheriting_medal(self):
        row = self.library.praise(self.team, self.request)
        other = self.root / "Project 2"
        other.mkdir()
        team = Team(other)
        team.directory.mkdir()
        shutil.copyfile(self.file, team.directory / "team.md")
        agent = contributions(team, team.read())["agents"][1]
        self.assertNotEqual(row["source"], agent["source"])
        self.assertEqual([self.example], self.library.search("newItems"))
        with self.assertRaises(Conflict):
            self.library.praise(team, self.request)
        self.library.praise(team, dict(self.request, contribution=agent["contribution"]))
        self.assertEqual(2, len(self.library.entries()))

    def test_assignment_survives_reordering_but_not_replacement_or_ambiguity(self):
        self.data["agents"].reverse()
        self.publish()
        saved = self.library.praise(self.team, self.request)
        self.assertEqual(self.agents()[0]["source"], saved["source"])
        self.data["agents"][0]["name"] = "Gamma"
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
        self.example["approach"] = "New approach."
        self.publish()
        with patch.object(self.team, "snapshot", side_effect=[before, self.team.snapshot()]):
            with self.assertRaises(Conflict):
                self.library.praise(self.team, self.request)
        self.assertEqual([], self.library.entries())
        self.file.write_text("T-1 · List · Verification\n/root/a · Done", "utf-8")
        with self.assertRaises(Conflict):
            self.library.praise(self.team, self.request)

    def test_unprepared_assignment_requires_a_reviewed_example(self):
        self.data["agents"][0]["example"] = {"check": "Draft"}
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
        self.assertEqual("Alpha", saved["agent"])

    def test_simultaneous_praise_is_idempotent_and_stale_removal_is_safe(self):
        with ThreadPoolExecutor(2) as pool:
            rows = list(pool.map(lambda _: Library(self.home).praise(self.team, self.request), range(2)))
        self.assertEqual(rows[0], rows[1])
        self.assertEqual([rows[0]], self.library.entries())
        with self.assertRaises(Conflict):
            self.library.praise(self.team, dict(self.request, note="Another note"))
        delete = {"id": rows[0]["id"]}
        self.library.remove(delete)
        self.assertEqual([], self.library.search("filter"))
        new = self.library.praise(self.team, self.request)
        self.library.remove(delete)
        self.assertEqual([new], self.library.entries())

    def test_search_ranks_matching_titles_and_limits_context(self):
        self.library.praise(self.team, self.request)
        for i in range(4):
            self.data["agents"][0]["path"] = f"/root/extra-{i}"
            self.publish()
            request = dict(self.example, title=f"List {i}", approach="Apply the filter.",
                           contribution=self.agents()[0]["contribution"])
            self.library.praise(self.team, request)
        results = self.library.search("filter return")
        self.assertEqual(3, len(results))
        self.assertEqual(self.example, results[0])
        self.assertEqual([], self.library.search("timer"))
        self.assertEqual([], self.library.search("how to"))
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
        copy = dict(original, title="Check [a|b] <b>", check="0 | 1", snippet="```\nx\n```")
        file = prepare_patch(copy, index)
        self.assertRegex(file["name"], r"^example-[0-9a-f]{12}\.patch$")
        for private in ["Beta", "Android", "Just for me", "Private project", "T-1",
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
