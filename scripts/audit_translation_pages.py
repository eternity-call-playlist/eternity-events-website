#!/usr/bin/env python3
"""Fail closed when a claimed localized service page loses required source values."""
from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
EXPECTED = {
    "EE-001": ("₹8,900", "https://res.cloudinary.com/km5wahqu/image/upload/360_Video_booth.jpg"),
    "EE-142": ("₹13,350", "https://res.cloudinary.com/km5wahqu/image/upload/Instant_Photo_booth.jpg"),
    "EE-211": ("₹22,250", "https://res.cloudinary.com/km5wahqu/image/upload/Photo_Magnet_Stall.webp"),
    "EE-274": ("₹16,020", "https://res.cloudinary.com/km5wahqu/image/upload/Strip_Photo_Booth.webp"),
}


class Signals(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.lang = ""
        self.canonical = ""
        self.hrefs: list[str] = []
        self.images: list[str] = []
        self.text: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        data = dict(attrs)
        if tag == "html": self.lang = data.get("lang") or ""
        if tag == "link" and data.get("rel") == "canonical": self.canonical = data.get("href") or ""
        if tag == "a" and data.get("href"): self.hrefs.append(data["href"])
        if tag == "img" and data.get("src"): self.images.append(data["src"])

    def handle_data(self, data: str) -> None:
        self.text.append(data)


def fail(message: str) -> None:
    print(f"FAIL: {message}", file=sys.stderr)
    raise SystemExit(1)


def main() -> None:
    manifest = json.loads((ROOT / "translations/progress-manifest.json").read_text(encoding="utf-8"))
    if manifest["homepage_source"]["verified_service_count"] != 315 or len(manifest["homepage_source"]["services"]) != 315:
        fail("homepage service snapshot is not exactly 315")
    ids = [x["id"] for x in manifest["homepage_source"]["services"]]
    if len(ids) != len(set(ids)):
        fail("homepage service IDs are not unique")

    expected_languages = {
        "te-IN": r"[\u0c00-\u0c7f]",
        "hi-IN": r"[\u0900-\u097f]",
        "kn-IN": r"[\u0c80-\u0cff]",
        "ta-IN": r"[\u0b80-\u0bff]",
        "ml-IN": r"[\u0d00-\u0d7f]",
        "mr-IN": r"[\u0900-\u097f]",
    }
    expected_counts = {
        language: manifest["totals"]["by_language"].get(language, 0)
        for language in expected_languages
    }
    checked = {language: 0 for language in expected_languages}
    for row in manifest["translations"]:
        if row["language"] not in checked:
            continue
        path = urlparse(row["target_url"]).path.split("/eternity-events-website/", 1)[-1]
        page = ROOT / path
        if not page.is_file(): fail(f"missing target {path}")
        html = page.read_text(encoding="utf-8")
        parser = Signals(); parser.feed(html)
        if parser.lang != row["language"]: fail(f"wrong lang on {path}")
        if parser.canonical != row["target_url"]: fail(f"wrong canonical on {path}")
        price, image = EXPECTED[row["service_id"]]
        for value, label in [(row["service_id"], "service ID"), (price, "price"), (image, "image"), ("tel:+919666744397", "call link"), ("wa.me/919666744397", "WhatsApp"), ("hsforms.com", "HubSpot")]:
            if value not in html: fail(f"missing {label} on {path}")
        if image not in parser.images: fail(f"source image is not rendered on {path}")
        visible = " ".join(parser.text)
        native_pattern = expected_languages[row["language"]]
        native_chars = len(re.findall(native_pattern, visible))
        if native_chars < 900: fail(f"insufficient full native content on {path}: {native_chars} chars")
        if len(parser.hrefs) < 8: fail(f"too few functional links on {path}")
        checked[row["language"]] += 1
    if checked != expected_counts:
        fail(f"verified manifest counts do not match audited pages: expected {expected_counts}, checked {checked}")
    total = sum(checked.values())
    print(f"PASS: {total} full localized pages across {sum(value > 0 for value in checked.values())} languages; 315 unique homepage sources; required values and links retained")


if __name__ == "__main__":
    main()
