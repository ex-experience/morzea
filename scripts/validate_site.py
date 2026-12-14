from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import json
import re
import sys

root = Path(__file__).resolve().parents[1]
errors = []

class AssetParser(HTMLParser):
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        attribute = "href" if tag in {"a", "link"} else "src"

        if attribute not in values:
            return

        reference = values[attribute].strip()
        parsed = urlparse(reference)

        if (
            not reference
            or reference.startswith(("#", "mailto:", "tel:", "data:"))
            or parsed.scheme
            or reference.startswith("//")
        ):
            return

        path = reference.split("#")[0].split("?")[0].lstrip("/")
        if path.startswith("morzea/"):
            path = path[len("morzea/"):]

        if path and not (root / path).exists():
            errors.append(f"{tag}: missing local resource: {reference}")

for html_file in root.glob("*.html"):
    html = html_file.read_text(encoding="utf-8")
    parser = AssetParser()
    parser.feed(html)

    json_ld_blocks = re.findall(
        r'<script\s+type=["\']application/ld\+json["\']\s*>(.*?)</script>',
        html,
        flags=re.IGNORECASE | re.DOTALL,
    )

    for index, block in enumerate(json_ld_blocks, start=1):
        try:
            json.loads(block)
        except json.JSONDecodeError as exc:
            errors.append(
                f"{html_file.name}: invalid JSON-LD block {index}: {exc}"
            )

required = ["index.html", "robots.txt", "sitemap.xml"]
for filename in required:
    if not (root / filename).exists():
        errors.append(f"Required file missing: {filename}")

index_path = root / "index.html"
if index_path.exists():
    index_html = index_path.read_text(encoding="utf-8")

    for dead_reference in (
        "morzea-agent.js",
        "chat-widget.js",
        "chat-widget.css",
        "chat-config.js",
    ):
        if dead_reference in index_html:
            errors.append(
                f"index.html: dead legacy chat reference remains: {dead_reference}"
            )

    modal_match = re.search(
        r'<div\s+class=["\']modal["\']\s+id=["\']productModal["\']'
        r'(?P<attrs>[^>]*)>',
        index_html,
        flags=re.IGNORECASE | re.DOTALL,
    )

    if not modal_match:
        errors.append("index.html: productModal element is missing")
    elif 'aria-hidden="true"' not in modal_match.group("attrs"):
        errors.append(
            'index.html: productModal must default to aria-hidden="true"'
        )

app_path = root / "app.js"
if app_path.exists():
    app_js = app_path.read_text(encoding="utf-8")

    required_modal_guards = (
        "m.setAttribute('role','dialog')",
        "m.setAttribute('aria-modal','true')",
        "m.setAttribute('aria-labelledby','productModalTitle')",
        "e.key!=='Tab'",
    )

    for guard in required_modal_guards:
        if guard not in app_js:
            errors.append(
                f"app.js: product modal accessibility guard missing: {guard}"
            )

if errors:
    print("\n".join(errors))
    sys.exit(1)

print("Static website validation passed.")
