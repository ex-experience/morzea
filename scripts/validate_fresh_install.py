from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SQL = ROOT / "supabase" / "sql" / "MORZEA-FRESH-INSTALL-V5.sql"

text = SQL.read_text(encoding="utf-8")
lower = text.lower()
errors: list[str] = []

create_tables = re.findall(
    r"^\s*create\s+table\s+if\s+not\s+exists\s+public\.([a-zA-Z_][a-zA-Z0-9_]*)",
    text,
    flags=re.IGNORECASE | re.MULTILINE,
)

if len(create_tables) != 14:
    errors.append(f"Expected 14 MORZEA tables, found {len(create_tables)}")

public_objects = set(
    re.findall(
        r"\bpublic\.([a-zA-Z_][a-zA-Z0-9_]*)",
        text,
        flags=re.IGNORECASE,
    )
)

unsafe_public = sorted(
    name for name in public_objects
    if not name.lower().startswith("morzea_")
)

if unsafe_public:
    errors.append(
        "Fresh install references non-MORZEA public objects: "
        + ", ".join(unsafe_public)
    )

if re.search(r"security\s+definer", text, flags=re.IGNORECASE):
    errors.append("SECURITY DEFINER is not allowed in the fresh install")

for pattern, label in (
    (r"\bdrop\s+schema\b", "DROP SCHEMA"),
    (r"\btruncate\b", "TRUNCATE"),
    (r"\b(?:insert\s+into|update|delete\s+from|alter\s+table|drop\s+table)\s+auth\.",
     "direct auth schema mutation"),
):
    if re.search(pattern, text, flags=re.IGNORECASE):
        errors.append(f"Fresh install contains prohibited operation: {label}")

required_storage_tokens = (
    "'morzea-public'",
    "'morzea-brand-private'",
    "'morzea-evidence'",
)

for token in required_storage_tokens:
    if token not in text:
        errors.append(f"Required MORZEA storage bucket missing: {token}")

old_project_ref = "lcv" + "ogrhjvsayeztofspp"
if old_project_ref in text:
    errors.append("Old Supabase project ref remains in fresh install")

if errors:
    print("\n".join(errors))
    sys.exit(1)

print(
    "Fresh-install isolation passed: "
    f"{len(create_tables)} MORZEA tables, "
    f"{len(public_objects)} MORZEA public objects."
)
