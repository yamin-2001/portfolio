#!/usr/bin/env python3
"""Check every external link in the built site actually resolves.

Reads dist/index.html, extracts absolute http(s) URLs, and HEADs each one.
"""
import re
import sys
import urllib.error
import urllib.request
from html.parser import HTMLParser

HTML = "dist/index.html"
TIMEOUT = 20
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"

SKIP_HOSTS = {"yamin-2001.github.io"}

# These sit behind a bot challenge, so a plain HTTP client gets 403 even
# though the page loads fine in a browser. Verified separately with
# scripts/check_links_browser.mjs and the Codeforces public API.
CLOUDFLARE_HOSTS = {"codeforces.com", "leetcode.com"}

# LinkedIn answers every request from a non-browser client with 999 — to HEAD
# and GET alike — and even a real browser is redirected to a login wall, so
# there is nothing here that can confirm the profile exists. The URL is
# checked by hand instead; a 999 is reported as a skip rather than a failure.
LINKEDIN_STATUS = 999


class LinkFinder(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = set()
        self.refs = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "a" and "href" in a:
            self.links.append(a["href"])
        if tag in ("img", "script") and "src" in a:
            self.refs.append(a["src"])
        if tag == "link" and "href" in a and a.get("rel") in ("stylesheet", "icon", "alternate icon"):
            self.refs.append(a["href"])


def fetch(url, method="HEAD"):
    req = urllib.request.Request(url, method=method, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            return r.status, r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, url
    except Exception as e:  # noqa: BLE001
        return f"ERR {type(e).__name__}: {e}", url


def check(url):
    """HEAD the URL, falling back to GET where the host refuses HEAD."""
    status, final = fetch(url)
    if status == 405:
        status, final = fetch(url, method="GET")
    return status, final


def main():
    with open(HTML, encoding="utf-8") as f:
        html = f.read()

    p = LinkFinder()
    p.feed(html)

    print("=== anchors ===")
    bad = 0
    for href in p.links:
        if href.startswith("#"):
            if href[1:] not in p.ids:
                print(f"  MISSING ANCHOR {href}")
                bad += 1
            continue
        print(f"  {href}")
    print(f"  ({bad} broken in-page anchors)")

    externals = sorted({
        h for h in p.links
        if h.startswith("http") and not any(s in h for s in SKIP_HOSTS)
    })

    print("\n=== external ===")
    failures = []
    for url in externals:
        status, final = check(url)
        guarded = any(h in url for h in CLOUDFLARE_HOSTS)
        ok = isinstance(status, int) and status < 400
        if guarded and status == 403:
            mark, ok = "SKIP", True  # bot challenge, verified separately
        elif status == LINKEDIN_STATUS:
            mark, ok = "SKIP", True  # 999 to every client, verified by hand
        else:
            mark = "OK " if ok else "FAIL"
        print(f"  {mark} {status} {url}")
        if not ok:
            failures.append((url, status))

    print("\n=== local assets ===")
    for ref in sorted(set(p.refs)):
        if ref.startswith(("http", "#", "data:")) or not ref:
            continue
        path = "dist" + ref if ref.startswith("/") else ref
        try:
            with open(path, "rb") as f:
                size = len(f.read())
            print(f"  OK   {ref} ({size:,} bytes)")
        except OSError:
            print(f"  FAIL {ref} (missing)")
            failures.append((ref, "missing"))

    print()
    if failures:
        print(f"{len(failures)} FAILURES")
        for u, s in failures:
            print(f"  {s} {u}")
        sys.exit(1)
    print("All links OK.")


if __name__ == "__main__":
    main()
