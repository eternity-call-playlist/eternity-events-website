#!/usr/bin/env python3
"""Read-only service SEO audit. Run: python3 scripts/audit_services_seo.py"""
from __future__ import annotations
import json, re, sys
from difflib import SequenceMatcher
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://eternity-call-playlist.github.io/eternity-events-website/"
SERVICES = ROOT / "services"
REPORT = ROOT / "seo-audit-report.json"
NAME_RE = re.compile(r"-ee-(\d+)\.html$")
GENERIC = re.compile(r"Explore [^<]{2,100} with Eternity Events\.", re.I)

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = []
        self.h1 = []
        self.meta = defaultdict(list)
        self.canonical = []
        self.links = []
        self.assets = []
        self.schema = []
        self._capture = None
        self._text = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title": self._capture = "title"
        elif tag == "h1": self._capture = "h1"
        elif tag == "script" and a.get("type") == "application/ld+json": self._capture = "schema"
        if tag == "meta":
            key = (a.get("name") or a.get("property") or "").lower()
            if key: self.meta[key].append(a.get("content", ""))
        if tag == "link" and a.get("rel") == "canonical": self.canonical.append(a.get("href", ""))
        if tag == "a" and a.get("href"): self.links.append(a["href"])
        if tag in ("img", "script") and a.get("src"): self.assets.append(a["src"])

    def handle_endtag(self, tag):
        if tag == self._capture or (tag == "script" and self._capture == "schema"):
            self._capture = None

    def handle_data(self, data):
        if self._capture == "title": self.title.append(data)
        if self._capture == "h1": self.h1.append(data)
        if self._capture == "schema": self.schema.append(data)
        self._text.append(data)

def local_file(href, current):
    u = urlsplit(href)
    if u.scheme or u.netloc or href.startswith(("#", "mailto:", "tel:", "javascript:")): return None
    p = unquote(u.path)
    if not p: return None
    if p.startswith("/"):
        # GitHub Pages project URL
        prefix = "/eternity-events-website/"
        if not p.startswith(prefix): return None
        p = p[len(prefix):]
        return ROOT / p
    return current.parent / p

def check_booth_routes(issues):
    """Check the public navigation independently of the service catalogue count."""
    from urllib.parse import urljoin, urldefrag

    def locations(path):
        return [el.text.strip() for el in ElementTree.parse(ROOT / path).findall(
            "{*}url/{*}loc") if el.text]

    site_pages = locations("sitemap.xml")
    services = locations("services-sitemap.xml")
    primary = set(site_pages) | set(services)
    if len(site_pages) + len(services) != len(primary):
        issues.append("Duplicate URLs within or across production sitemaps")
    index = [el.text.strip() for el in ElementTree.parse(ROOT / "eternity-events-sitemap.xml").findall("{*}sitemap/{*}loc") if el.text]
    if set(index) != {BASE + "sitemap.xml", BASE + "services-sitemap.xml"} or len(index) != 2:
        issues.append("Sitemap index must reference both production sitemaps exactly once")

    def read_links(path):
        f = ROOT / (path + "index.html" if path.endswith("/") else path)
        text = f.read_text(encoding="utf-8")
        doc = Page()
        doc.feed(text)
        url = BASE + path
        if url not in primary or doc.canonical != [url]:
            issues.append(f"{path}: missing from sitemap or incorrect canonical")
        if not doc.title or not doc.h1 or not doc.meta["description"]:
            issues.append(f"{path}: missing title, H1 or description")
        if "noindex" in ",".join(doc.meta["robots"]).lower():
            issues.append(f"{path}: noindex on a published booth page")
        return {urldefrag(urljoin(url, a))[0] for a in doc.links}

    directory = read_links("photo-booth-locations.html")
    areas = ("hyderabad", "bengaluru", "chennai", "goa", "pune", "mumbai", "thane",
             "navi-mumbai", "vijayawada", "visakhapatnam", "kerala")
    regional = ("instant-photo-booth", "magnet-photo-booth", "strip-photo-booth", "360-video-booth")
    hyd = ("instant-photo-booth-ee-142", "photo-magnet-stall-ee-211",
           "strip-photo-booth-ee-274", "360-video-booth-ee-001")
    checked = 0
    for area in areas:
        hub = area + ".html" if area in ("hyderabad", "mumbai") else f"photo-booths/{area}/"
        if BASE + hub not in directory:
            issues.append(f"{area}: no direct comparison link in location finder")
        links = read_links(hub)
        for slug in hyd if area == "hyderabad" else regional:
            item = ("services/" if area == "hyderabad" else f"photo-booths/{area}/") + slug + ".html"
            if BASE + item not in links or BASE + item not in directory:
                issues.append(f"{item}: missing location or comparison link")
            if BASE + hub not in read_links(item):
                issues.append(f"{item}: missing link to its local guide")
            checked += 1
    guides = sorted((ROOT / "photo-booths").glob("*.html"))
    hub_links = read_links("hyderabad.html")
    for p in guides:
        path = p.relative_to(ROOT).as_posix()
        if BASE + path not in hub_links:
            issues.append(f"{path}: guide not linked from Hyderabad")
        read_links(path)
    return {"locations": len(areas), "packages": checked, "guides": len(guides),
            "sitemap_urls": len(primary), "service_sitemap_urls": len(services)}


def report():
    # EE-118 is a preserved noindex redirect to EE-119, not a catalogue service.
    legacy = SERVICES / "golf-game-ee-118.html"
    if legacy.is_file():
        redirect_html = legacy.read_text(encoding="utf-8")
        if not (
            'content="noindex,follow"' in redirect_html
            and "golf-game-ee-119.html" in redirect_html
            and 'http-equiv="refresh"' in redirect_html
        ):
            raise RuntimeError("EE-118 legacy redirect changed; review before excluding it")
    retired = {118, 130, 177, 219, 220, 221, 222, 223, 224}
    files = sorted((f for f in SERVICES.glob("*.html") if NAME_RE.search(f.name) and int(NAME_RE.search(f.name).group(1)) not in retired), key=lambda f: int(NAME_RE.search(f.name).group(1)))
    issues, warnings, ids, descriptions, titles = [], [], [], [], []
    introductions = []
    service_summaries = []
    checks = 0
    expected_count = 315  # Active service catalogue; retired IDs remain archived.
    directory = Page()
    directory.feed((SERVICES / "index.html").read_text(encoding="utf-8"))
    for href in directory.links:
        match = NAME_RE.search(href)
        if match and int(match.group(1)) in retired:
            issues.append("Retired service linked from directory: " + href)
    for archived in SERVICES.glob("*.html"):
        match = NAME_RE.search(archived.name)
        if not match or int(match.group(1)) not in retired:
            continue
        doc = Page()
        doc.feed(archived.read_text(encoding="utf-8"))
        if "noindex" not in ",".join(doc.meta["robots"]).lower():
            issues.append("Retired service is indexable: " + archived.name)
    if len(files) != expected_count: issues.append(f"Expected {expected_count} service files; found {len(files)}")
    for f in files:
        ident = int(NAME_RE.search(f.name).group(1)); ids.append(ident)
        html = f.read_text(encoding="utf-8")
        p = Page()
        try: p.feed(html)
        except Exception as e: issues.append(f"{f.name}: HTML parsing failed: {e}"); continue
        checks += 1
        title = "".join(p.title).strip()
        h1 = "".join(p.h1).strip()
        expected = BASE + "services/" + f.name
        if not title: issues.append(f"{f.name}: missing title")
        if not h1: issues.append(f"{f.name}: missing H1")
        if len(p.canonical) != 1 or p.canonical[0] != expected: issues.append(f"{f.name}: canonical mismatch")
        if len(p.meta["description"]) != 1 or not p.meta["description"][0]: issues.append(f"{f.name}: missing or duplicate meta description")
        if len(p.meta["og:description"]) != 1 or not p.meta["og:description"][0]: issues.append(f"{f.name}: missing or duplicate OG description")
        if len(p.meta["description"]) == 1 and len(p.meta["description"][0]) > 175:
            warnings.append(f"{f.name}: long meta description ({len(p.meta['description'][0])} characters)")
        if len(p.meta["description"]) == 1: descriptions.append((p.meta["description"][0].casefold(), f.name))
        if title: titles.append((title.casefold(), f.name))
        intro_match = re.search(r"<main\b[\s\S]*?</h1>[\s\S]*?<p>([\s\S]*?)</p>", html, re.I)
        if intro_match:
            intro = re.sub(r"<[^>]+>", " ", intro_match.group(1))
            intro = " ".join(intro.split()).casefold()
            if intro: introductions.append((intro, f.name))
            if re.search(r"separate catalogue option|different catalogue photo|shown with its own product photo", intro, re.I):
                warnings.append(f"{f.name}: catalogue-focused introduction — editorial review")
        if not p.schema: issues.append(f"{f.name}: missing JSON-LD")
        else:
            try:
                block = json.loads("".join(p.schema))
                if block.get("@type") != "Service": issues.append(f"{f.name}: JSON-LD type not Service")
                if block.get("url") != expected: issues.append(f"{f.name}: JSON-LD URL mismatch")
                if not block.get("description"): issues.append(f"{f.name}: missing JSON-LD Service description")
                else: service_summaries.append((" ".join(block["description"].casefold().split()), f.name))
                provider = block.get("provider")
                if not isinstance(provider, dict) or provider.get("name") != "Eternity Events":
                    issues.append(f"{f.name}: missing or incorrect JSON-LD provider")
            except (ValueError, TypeError) as e: issues.append(f"{f.name}: invalid JSON-LD: {e}")
        if GENERIC.search(html) and "<p>Explore " in html:
            warnings.append(f"{f.name}: generic visible description — editorial review needed")
        if "Bridal Makeup Artist" in h1 and ("performance duration" in html or "continuous performance" in html):
            issues.append(f"{f.name}: irrelevant performer language")
        if "<h2>FAQs</h2>" not in html: warnings.append(f"{f.name}: missing FAQs heading")
        for href in p.links + p.assets:
            dest = local_file(href, f)
            if dest is None: continue
            try: dest = dest.resolve()
            except OSError: continue
            if not dest.is_relative_to(ROOT): continue
            if dest.is_file() or (dest.is_dir() and (dest / "index.html").is_file()): continue
            issues.append(f"{f.name}: broken internal link or asset => {href}")
    if len(ids) != len(set(ids)): issues.append("Duplicate numeric EE IDs")
    sitemap = ROOT / "services-sitemap.xml"
    if not sitemap.is_file(): issues.append("Missing services-sitemap.xml")
    else:
        try:
            xml = ElementTree.parse(sitemap)
            urls = [x.text.strip() for x in xml.iter() if x.tag.endswith("loc") and x.text]
            if len(urls) != len(set(urls)): issues.append("Exact duplicate sitemap URLs")
            # Only the canonical English source directory belongs to this 315-file
            # audit. Localized equivalents such as /telugu/services/ are validated
            # by audit_translation_pages.py instead.
            page_urls = [x for x in urls if re.search(r"/eternity-events-website/services/[^/]+-ee-\d+\.html$", x)]
            expected_urls = {BASE + "services/" + f.name for f in files}
            for url in sorted(expected_urls - set(page_urls)): issues.append("Not in sitemap: " + url)
            for url in sorted(set(page_urls) - expected_urls): issues.append("Sitemap URL without service file: " + url)
        except (ElementTree.ParseError, OSError) as e: issues.append(f"Cannot parse sitemap: {e}")
    for kind, items in (("meta description", descriptions), ("title", titles), ("visible introduction", introductions), ("structured description", service_summaries)):
        grouped = defaultdict(list)
        for value, fname in items: grouped[value].append(fname)
        for group in grouped.values():
            if len(group) > 1: warnings.append(f"Duplicate {kind}: {', '.join(group)}")
    # Flag near-duplicate editorial copy, without treating legitimate shared booking terms as errors.
    near_duplicates = []
    for kind, items in (("visible introduction", introductions), ("structured description", service_summaries)):
        tokens = [(set(re.findall(r"[a-z0-9]{3,}", value)), value, fname) for value, fname in items if len(value) >= 100]
        for i, (words_a, text_a, name_a) in enumerate(tokens):
            for words_b, text_b, name_b in tokens[i + 1:]:
                if not words_a or not words_b or min(len(words_a), len(words_b)) < 12:
                    continue
                overlap = len(words_a & words_b) / len(words_a | words_b)
                if overlap >= 0.84 and SequenceMatcher(None, text_a, text_b, autojunk=False).ratio() >= 0.88:
                    near_duplicates.append(f"Near-duplicate {kind}: {name_a} / {name_b}")
    warnings.extend(near_duplicates)
    editorial_flags = sorted(set(w for w in warnings if any(term in w for term in (
        "Duplicate", "Near-duplicate", "generic visible", "catalogue-focused", "irrelevant"))))
    try:
        routes = check_booth_routes(issues)
        print("Photo booth coverage:", routes)
    except (OSError, ElementTree.ParseError, ValueError) as exc:
        issues.append(f"Cannot check location pages: {exc}")
        routes = {}
    result = {
        "booth_routes": routes,
        "scope": f"technical and automated editorial checks of the current {expected_count} service HTML files",
        "editorial_flags": editorial_flags,
        "editorial_flag_count": len(editorial_flags),
        "automated_uniqueness_pass": checks == expected_count and not editorial_flags,
        "files_checked": checks, "files_expected": expected_count,
        "issues": sorted(set(issues)), "warnings": sorted(set(warnings)),
        "issue_count": len(set(issues)), "warning_count": len(set(warnings)),
        "technical_pass": checks == expected_count and not issues,
        "note": "Automated uniqueness checks flag possible repetition; human review is still required for factual accuracy, originality, search usefulness and Google's indexing or rankings."
    }
    REPORT.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({k: result[k] for k in ("files_checked","issue_count","warning_count","technical_pass","editorial_flag_count","automated_uniqueness_pass")}, indent=2))
    for item in result["issues"][:50]: print("ERROR:", item)
    for item in result["warnings"][:20]: print("REVIEW:", item)
    return 1 if issues else 0

if __name__ == "__main__":
    sys.exit(report())
