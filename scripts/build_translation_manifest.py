#!/usr/bin/env python3
"""Build the guarded translation progress manifest from the live homepage source snapshot.

The authored completion records stay in translations/completed.json. This script derives
the exact 315 homepage service IDs, source URLs and current source blob versions without
calling any paid translation service.
"""
from __future__ import annotations

import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "index.html"
BASE = "https://eternity-call-playlist.github.io/eternity-events-website/"


def git(*args: str) -> str:
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def homepage_services() -> list[dict[str, str]]:
    raw = INDEX.read_bytes()
    # The current homepage blob has a short non-HTML byte prefix before its
    # document declaration.  Do not mutate that file from this translation
    # workflow; read the actual HTML payload defensively so the 315-source
    # snapshot still fails closed on missing or duplicate services.
    start = raw.find(b"<!DOCTYPE html>")
    if start < 0:
        start = raw.find(b"<!doctype html>")
    if start < 0:
        raise SystemExit("Homepage HTML declaration not found; refusing to build a stale manifest")
    payload = raw[start:]
    try:
        html = payload.decode("utf-8")
    except UnicodeDecodeError as error:
        # The verified 315-item JSON-LD block currently appears before the
        # first undecodable byte.  Parse only that intact UTF-8 prefix and let
        # the ItemList/count/path checks below reject an incomplete snapshot.
        html = payload[:error.start].decode("utf-8")
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
    item_list = None
    for block in blocks:
        try:
            data = json.loads(block)
        except json.JSONDecodeError:
            continue
        if data.get("@type") == "ItemList" and data.get("numberOfItems") == 315:
            item_list = data
            break
    if item_list is None:
        raise SystemExit("No 315-item homepage ItemList found; refusing to build a stale manifest")

    tree = {}
    for line in git("ls-tree", "-r", "HEAD", "services").splitlines():
        meta, path = line.split("\t", 1)
        tree[path] = meta.split()[2]

    rows = []
    seen = set()
    for item in item_list["itemListElement"]:
        url = item["url"]
        match = re.search(r"-ee-(\d{3})\.html$", url)
        if not match:
            raise SystemExit(f"Service URL has no verified ID: {url}")
        service_id = f"EE-{match.group(1)}"
        path = urlparse(url).path.split("/eternity-events-website/", 1)[-1]
        if service_id in seen or path not in tree:
            raise SystemExit(f"Duplicate or missing homepage service source: {service_id} {path}")
        seen.add(service_id)
        rows.append({
            "id": service_id,
            "source_url": url,
            "source_path": path,
            "source_blob": tree[path],
        })
    if len(rows) != 315:
        raise SystemExit(f"Expected 315 unique homepage services, found {len(rows)}")
    return rows


def main() -> None:
    completed_path = ROOT / "translations" / "completed.json"
    completed = json.loads(completed_path.read_text(encoding="utf-8"))
    services = homepage_services()
    valid = {row["id"]: row for row in services}
    for row in completed:
        source = valid.get(row["service_id"])
        if not source or source["source_blob"] != row["source_version"]:
            raise SystemExit(f"Completion record has stale source version: {row['language']} {row['service_id']}")
    manifest = {
        "schema": "eternity-native-translation-progress/v1",
        "generated_utc": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "homepage_source": {
            "url": BASE,
            "index_blob": git("rev-parse", "HEAD:index.html"),
            "verified_service_count": 315,
            "services": services,
        },
        "scope": {
            "source_language": "en-IN",
            "target_languages": ["te-IN","hi-IN","kn-IN","ta-IN","ml-IN","mr-IN","gu-IN","bn-IN","or-IN","pa-IN","as-IN","kok-IN","ne-IN","ur-IN","brx-IN","doi-IN","ks-IN","mai-IN","mni-IN","sa-IN","sat-IN","sd-IN","lus-IN","kha-IN"],
            "required_full_pages_per_language": 315,
            "note": "Project scope covers these requested languages; it is not a claim of exhaustive coverage of India's languages."
        },
        "translations": completed,
        "totals": {
            "verified_full_pages": len([x for x in completed if x["status"] == "published_verified"]),
            "by_language": {code: sum(1 for x in completed if x["language"] == code and x["status"] == "published_verified") for code in ["te-IN","hi-IN","kn-IN","ta-IN","ml-IN","mr-IN","gu-IN","bn-IN","or-IN","pa-IN","as-IN","kok-IN","ne-IN","ur-IN","brx-IN","doi-IN","ks-IN","mai-IN","mni-IN","sa-IN","sat-IN","sd-IN","lus-IN","kha-IN"]}
        }
    }
    out = ROOT / "translations" / "progress-manifest.json"
    out.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
