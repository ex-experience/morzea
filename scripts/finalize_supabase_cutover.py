from __future__ import annotations

import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "morzea-config.js"
INDEX = ROOT / "index.html"

PROJECT_REF = "uqvmmthvnllgllkyqguy"
PROJECT_URL = f"https://{PROJECT_REF}.supabase.co"
LEGACY_ENDPOINT = f"{PROJECT_URL}/functions/v1/chat"
PRODUCTION_ENDPOINT = f"{PROJECT_URL}/functions/v1/morzea-concierge"

PLACEHOLDER = "PASTE_SUPABASE_PUBLISHABLE_KEY"
KEY_ENV = "MORZEA_SUPABASE_PUBLISHABLE_KEY"


def replace_once(text: str, old: str, new: str, label: str) -> str:
    count = text.count(old)
    if count == 0 and new in text:
        return text
    if count != 1:
        raise RuntimeError(
            f"{label}: expected one replacement target, found {count}"
        )
    return text.replace(old, new, 1)


def configured_publishable_key(config: str) -> str:
    match = re.search(
        r'publishableKey:\s*\n?\s*"([^"]+)"',
        config,
    )
    return match.group(1).strip() if match else ""


def main() -> None:
    config = CONFIG.read_text(encoding="utf-8-sig")
    index = INDEX.read_text(encoding="utf-8-sig")

    if PROJECT_URL not in config:
        raise RuntimeError("Unexpected Supabase project URL in morzea-config.js")

    env_key = os.environ.get(KEY_ENV, "").strip()
    file_key = configured_publishable_key(config)
    publishable_key = env_key or file_key

    if not publishable_key.startswith("sb_publishable_"):
        raise SystemExit(
            "A browser-safe Supabase publishable key must already be "
            "configured in morzea-config.js or supplied through "
            f"{KEY_ENV}."
        )

    if env_key and file_key not in {PLACEHOLDER, env_key}:
        raise RuntimeError(
            "Environment publishable key does not match morzea-config.js"
        )

    if PLACEHOLDER in config:
        config = replace_once(
            config,
            f'"{PLACEHOLDER}"',
            f'"{publishable_key}"',
            "publishable key",
        )

    config = replace_once(
        config,
        f'"{LEGACY_ENDPOINT}"',
        f'"{PRODUCTION_ENDPOINT}"',
        "concierge endpoint",
    )

    index = replace_once(
        index,
        '<script src="morzea-config.js?v=2"></script>',
        '<script src="morzea-config.js?v=3"></script>',
        "config cache version",
    )

    index = replace_once(
        index,
        '<script type="module" src="morzea-firebase.js"></script>',
        '<script type="module" src="morzea-supabase.js"></script>',
        "telemetry runtime",
    )

    index = replace_once(
        index,
        '<script type="module" src="morzea-agent.js?v=2"></script>',
        '<script type="module" src="morzea-agent.js?v=3"></script>',
        "agent cache version",
    )

    if PLACEHOLDER in config:
        raise RuntimeError("Publishable-key placeholder remains after cutover")

    if f'endpoint:\n      "{LEGACY_ENDPOINT}"' in config:
        raise RuntimeError("Legacy chat endpoint remains active after cutover")

    if 'src="morzea-firebase.js"' in index:
        raise RuntimeError("Firebase runtime remains loaded after cutover")

    if 'src="morzea-supabase.js"' not in index:
        raise RuntimeError("Supabase runtime is not loaded after cutover")

    CONFIG.write_text(config, encoding="utf-8", newline="\n")
    INDEX.write_text(index, encoding="utf-8", newline="\n")

    print("MORZÉA Supabase runtime cutover prepared successfully.")
    print("The publishable key was not printed.")
    print("Next: run public preflight and browser E2E before merge.")


if __name__ == "__main__":
    main()
