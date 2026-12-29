"""Create a reviewable patch without writing to the plugin or calling GitHub."""

from difflib import unified_diff
from html import escape
import re
from textwrap import shorten

from team_examples import content
from team_state import fingerprint


REFERENCES = "skills/implement-android-code/references"


def plain(value):
    text = escape(" ".join(value.split()), quote=False)
    return re.sub(r"([\\`*_\[\]|~])", r"\\\1", text)


def prepare_patch(request, index):
    example = content(request)
    title = plain(example["title"])
    body = f"# {title}\n\n## Approach\n\n{plain(example['approach'])}\n"
    if example["snippet"]:
        longest = max((len(s) for s in re.findall("`+", example["snippet"])), default=0)
        fence = "`" * max(3, longest + 1)
        body += f"\n{fence}\n{example['snippet']}\n{fence}\n"
    body += f"\n## How to verify\n\n{plain(example['check'])}\n"

    name = "example-" + fingerprint(example)[:12]
    relative = f"examples/{name}.md"
    path = f"{REFERENCES}/{relative}"
    table = f"{REFERENCES}/examples.md"
    summary = plain(shorten(example["check"], width=120, placeholder="…"))
    updated = index.rstrip() + f"\n| [{title}]({relative}) | {summary} |\n"
    patch = f"diff --git a/{table} b/{table}\n"
    patch += "".join(unified_diff(index.splitlines(True), updated.splitlines(True), f"a/{table}", f"b/{table}"))
    patch += f"diff --git a/{path} b/{path}\nnew file mode 100644\n"
    patch += "".join(unified_diff([], body.splitlines(True), "/dev/null", f"b/{path}"))
    return {"name": name + ".patch", "patch": patch}
