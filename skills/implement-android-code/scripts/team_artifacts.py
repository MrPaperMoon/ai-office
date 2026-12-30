"""Serve only registered files belonging to an author in the selected chat."""

import os
import re

from team_state import (DEVICE, Invalid, MAX_DOCUMENT, MAX_IMAGE, fingerprint,
                        local_path, require)


TEXT = {".md", ".txt", ".feature", ".mmd", ".puml", ".json", ".csv", ".yaml", ".yml",
        ".xml", ".kt", ".kts", ".swift", ".java", ".cpp", ".h", ".css", ".js", ".py"}
IMAGES = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp"}
COMPONENT = re.compile(r"[\w][\w .@()-]{0,127}")


def file_in_chat(team, entry):
    require(team.chat_id is not None, "У старого журнала нет папки артефактов.")
    owner = entry["owner"]
    parts = entry["path"].split("/")
    require(owner.casefold() != "previews" and len(parts) <= 8, "Проверьте каталог автора.")
    path = team.directory
    for part in [owner, *parts]:
        require(COMPONENT.fullmatch(part) and not part.endswith((".", " "))
                and not DEVICE.fullmatch(part.split(".")[0]), "Проверьте путь артефакта.")
        path = local_path(path, part)
    return path


def token(team, entry, info):
    return fingerprint([str(team.directory), entry, info.st_dev, info.st_ino, info.st_size,
                        info.st_mtime_ns, info.st_ctime_ns])


def describe(team, entry):
    """Do not use status, file keys or absolute paths supplied by the snapshot."""
    result = {key: entry[key] for key in ("id", "title", "owner", "version") if key in entry}
    result["available"] = False
    try:
        path = file_in_chat(team, entry)
        info = path.stat()
        if not path.is_file() or info.st_nlink != 1:
            return result
        kind = "application/octet-stream"
        suffix = path.suffix.casefold()
        if suffix in TEXT and info.st_size <= MAX_DOCUMENT:
            kind = "text/plain"
        if suffix in IMAGES and info.st_size <= MAX_IMAGE:
            kind = IMAGES[suffix]
        result.update(available=True, name=path.name, size=info.st_size, kind=kind,
                      updated=info.st_mtime_ns // 1_000_000, token=token(team, entry, info))
    except (Invalid, OSError, RuntimeError):
        pass  # A missing or unsafe file must not hide the other tasks or decisions.
    return result


def open_registered(team, requested):
    """Recheck registration and the open descriptor before serving a single byte."""
    if team.chat_id is None or not re.fullmatch(r"[0-9a-f]{64}", requested):
        return None
    for entry in team.snapshot()["artifacts"]:
        item = describe(team, entry)
        if item.get("token") != requested:
            continue
        path = file_in_chat(team, entry)
        stream = path.open("rb")
        try:
            info = os.fstat(stream.fileno())
            if info.st_nlink == 1 and token(team, entry, info) == requested:
                return stream, item
        except OSError:
            stream.close()
            raise
        stream.close()
        break
    return None
