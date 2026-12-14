from __future__ import annotations

import hashlib
import json
import mimetypes
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSET_DIRS = [ROOT / "assets" / "img", ROOT / "assets" / "video"]
OUTPUT = ROOT / "supabase" / "storage" / "morzea-public-manifest.json"

TEXT_SOURCES = [
    ROOT / "index.html",
    ROOT / "app.js",
    ROOT / "styles.css",
    ROOT / "morzea-config.js",
]

REFERENCE_RE = re.compile(r"""assets/(?:img|video)/[A-Za-z0-9._-]+""")

MIME_OVERRIDES = {
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".mp4": "video/mp4",
}

def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()

def referenced_paths() -> set[str]:
    refs: set[str] = set()
    for source in TEXT_SOURCES:
        if not source.exists():
            continue
        text = source.read_text(encoding="utf-8-sig")
        refs.update(REFERENCE_RE.findall(text))
    return refs

def dimensions(path: Path) -> tuple[int | None, int | None]:
    if path.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"}:
        return None, None
    try:
        with Image.open(path) as image:
            return image.width, image.height
    except Exception:
        return None, None

def main() -> None:
    refs = referenced_paths()
    records = []

    for directory in ASSET_DIRS:
        if not directory.exists():
            continue

        for path in sorted(p for p in directory.iterdir() if p.is_file()):
            relative = path.relative_to(ROOT).as_posix()
            suffix = path.suffix.lower()
            mime = MIME_OVERRIDES.get(
                suffix,
                mimetypes.guess_type(path.name)[0] or "application/octet-stream",
            )
            width, height = dimensions(path)
            size = path.stat().st_size

            records.append(
                {
                    "source_path": relative,
                    "bucket": "morzea-public",
                    "object_path": relative,
                    "sha256": sha256(path),
                    "bytes": size,
                    "mime_type": mime,
                    "width": width,
                    "height": height,
                    "referenced_by_current_site": relative in refs,
                    "upload": size > 16,
                    "status": "ready" if size > 16 else "invalid_tiny_file",
                }
            )

    manifest = {
        "schema_version": 1,
        "project_ref": "uqvmmthvnllgllkyqguy",
        "bucket": "morzea-public",
        "strategy": (
            "Upload identical bytes first; verify SHA-256; only then switch site URLs. "
            "Do not delete local/GitHub assets until production visual QA passes."
        ),
        "totals": {
            "files": len(records),
            "ready_files": sum(item["upload"] for item in records),
            "invalid_tiny_files": sum(not item["upload"] for item in records),
            "ready_bytes": sum(item["bytes"] for item in records if item["upload"]),
            "current_site_referenced_files": sum(
                item["referenced_by_current_site"] for item in records
            ),
        },
        "assets": records,
    }

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    print(f"Wrote {OUTPUT.relative_to(ROOT)}")
    print(json.dumps(manifest["totals"], indent=2))

if __name__ == "__main__":
    main()
