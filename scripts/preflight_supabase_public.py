from __future__ import annotations

import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = (ROOT / "morzea-config.js").read_text(encoding="utf-8-sig")

EXPECTED_TABLES = [
    "morzea_site_config",
    "morzea_brand_content",
    "morzea_products",
    "morzea_product_media",
    "morzea_brand_assets",
    "morzea_knowledge_versions",
    "morzea_sources",
    "morzea_claims",
    "morzea_visitors",
    "morzea_events",
    "morzea_leads",
    "morzea_ai_sessions",
    "morzea_ai_messages",
    "morzea_errors",
    "morzea_customer_carts",
    "morzea_customer_preferences",
    "morzea_customer_waitlist",
    "morzea_customer_requests",
    "morzea_loyalty_ledger",
]


def extract(pattern: str, label: str) -> str:
    match = re.search(pattern, CONFIG, flags=re.MULTILINE)
    if not match:
        raise SystemExit(f"Could not read {label} from morzea-config.js")
    return match.group(1).strip()


BASE_URL = extract(
    r'supabase:\s*\{[\s\S]*?url:\s*\n?\s*"([^"]+)"',
    "Supabase URL",
)
PUBLISHABLE_KEY = extract(
    r'publishableKey:\s*\n?\s*"([^"]+)"',
    "Supabase publishable key",
)

if not PUBLISHABLE_KEY.startswith("sb_publishable_"):
    raise SystemExit("Supabase publishable key is not configured")


def request_json(url: str, headers: dict[str, str]) -> tuple[int, object]:
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as response:
            raw = response.read().decode("utf-8", errors="replace")
            return response.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", errors="replace")
        try:
            payload: object = json.loads(raw) if raw else {}
        except json.JSONDecodeError:
            payload = {"raw": raw[:500]}
        return exc.code, payload


headers = {
    "apikey": PUBLISHABLE_KEY,
}

failures: list[str] = []

print("MORZÉA public Supabase preflight")
print(f"Project: {BASE_URL}")

status, auth_settings = request_json(
    f"{BASE_URL}/auth/v1/settings",
    {"apikey": PUBLISHABLE_KEY},
)
anonymous_enabled = bool(
    isinstance(auth_settings, dict)
    and isinstance(auth_settings.get("external"), dict)
    and auth_settings["external"].get("anonymous_users")
)
print(f"Auth settings: HTTP {status}")
print(f"Anonymous sign-ins enabled: {anonymous_enabled}")
if status != 200:
    failures.append("Auth settings endpoint is unavailable")
elif not anonymous_enabled:
    failures.append("Anonymous sign-ins are disabled")

missing: list[str] = []
present_or_restricted: list[str] = []

for table in EXPECTED_TABLES:
    status, payload = request_json(
        f"{BASE_URL}/rest/v1/{table}?select=*&limit=0",
        headers,
    )
    code = payload.get("code") if isinstance(payload, dict) else None

    if status == 404 and code == "PGRST205":
        missing.append(table)
    else:
        present_or_restricted.append(table)

print(f"MORZÉA tables present/restricted: {len(present_or_restricted)}/{len(EXPECTED_TABLES)}")
if missing:
    print("Missing tables: " + ", ".join(missing))
    failures.append(f"{len(missing)} MORZÉA tables are missing")

status, products = request_json(
    f"{BASE_URL}/rest/v1/morzea_products"
    "?select=code,name_en,price_sar&status=eq.active&order=sort_order",
    headers,
)
if status == 200 and isinstance(products, list):
    print(f"Active public products: {len(products)}")
    if len(products) != 1:
        failures.append("Expected exactly 1 active MORZÉA products")
else:
    print(f"Product public-read probe: HTTP {status}")
    failures.append("Public MORZÉA product read is not ready")

for function_name in ("morzea-concierge",):
    status, payload = request_json(
        f"{BASE_URL}/functions/v1/{function_name}",
        headers,
    )
    print(f"Edge Function {function_name}: HTTP {status}")
    if status != 404:
        failures.append(f"Paused Edge Function {function_name} unexpectedly returns HTTP {status}")

if failures:
    print("\nNOT READY:")
    for failure in failures:
        print(f"- {failure}")
    sys.exit(1)

print("\nPUBLIC PREFLIGHT PASSED")
