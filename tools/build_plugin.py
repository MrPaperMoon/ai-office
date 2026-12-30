"""Build the plugin from HEAD with a native, offline AI Office for this platform."""

from importlib.metadata import distribution
from pathlib import Path
import json
import os
import shutil
import subprocess
import sys
import sysconfig
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from pygit2 import LIBGIT2_VERSION


ROOT = Path(__file__).resolve().parents[1]
SKILL = Path("skills/implement-android-code")
SCRIPTS = SKILL / "scripts"


def add_licenses(plugin):
    licenses = SCRIPTS / "licenses"
    python_version = f"python{sys.version_info.major}.{sys.version_info.minor}"
    for path in (Path(sys.base_prefix) / "LICENSE.txt",
                 Path(sysconfig.get_path("stdlib")) / "LICENSE.txt",
                 Path("/usr/share/doc") / python_version / "copyright"):
        if path.is_file():
            plugin.write(path, licenses / "Python.txt")
            break
    else:
        raise FileNotFoundError("Cannot locate the Python runtime license")

    plugin.write(ROOT / "tools/licenses" / f"libgit2-{LIBGIT2_VERSION}.COPYING",
                 licenses / "libgit2" / "COPYING")
    for package in ("pyinstaller", "pygit2", "cffi", "pycparser"):
        for path in distribution(package).files:
            if "licenses" in path.parts:
                plugin.write(path.locate(), licenses / package / path.name)


def build(work, revision):
    archive = work / "plugin.zip"
    subprocess.run(["git", "archive", "--format=zip", "-o", archive, revision,
                    "plugin.json", "skills"], cwd=ROOT, check=True)
    source = work / "source"
    with ZipFile(archive) as plugin:
        plugin.extractall(source)

    # A directory build avoids unpacking a runtime on each --answers call.
    subprocess.run([
        sys.executable, "-m", "PyInstaller", "--onedir", "--name", "ai-office",
        "--noupx", "--log-level", "WARN", "--collect-binaries", "pygit2",
        "--hidden-import", "_cffi_backend", source / SCRIPTS / "team_dashboard.py",
    ], cwd=work, env={**os.environ, "PYINSTALLER_CONFIG_DIR": str(work / "cache")}, check=True)
    runtime = work / "dist/ai-office"
    executable = runtime / ("ai-office.exe" if os.name == "nt" else "ai-office")

    # Reading an empty, pre-existing history exercises both Peewee and SQLite.
    project = work / "sample"
    project.mkdir()
    (project / ".gitignore").write_text("/.codex-agents/\n", "utf-8")
    chat = "33333333-3333-4333-8333-333333333333"
    command = [executable, "--project", project, "--chat-id", chat,
               "--chat-link", f"codex://threads/{chat}?hostId=durable"]
    subprocess.run([*command, "--init-chat"], cwd=work, check=True)
    private = project / ".codex-agents/chats" / chat
    shutil.copyfile(source / SKILL / "references/team-dashboard.md", private / "team.md")
    (private / "team-answers.sqlite3").touch()
    result = json.loads(subprocess.check_output([*command, "--check"], cwd=work))
    if result["chatId"] != chat or result["mode"] != "project" or not result["questions"]:
        raise RuntimeError("The bundled dashboard did not load its chat snapshot")

    with ZipFile(archive, "a", compression=ZIP_DEFLATED) as plugin:
        for path in sorted(runtime.rglob("*")):
            if path.is_file():
                plugin.write(path, SCRIPTS / path.relative_to(runtime))
        add_licenses(plugin)
    return archive


if __name__ == "__main__":
    revision = subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, text=True).strip()
    target = ROOT / "dist" / f"modern-android-patterns-{sysconfig.get_platform()}-{revision}.zip"
    target.parent.mkdir(exist_ok=True)
    with TemporaryDirectory() as folder:
        shutil.copyfile(build(Path(folder), revision), target)
    print(target)
