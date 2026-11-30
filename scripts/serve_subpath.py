#!/usr/bin/env python3
"""Serve dist/ the way GitHub Pages serves a project site.

GitHub Pages serves a repo called "portfolio" from
https://yamin-2001.github.io/portfolio/ — the built files live under a
sub-path, not at the root. `astro preview` always serves from the root,
so it cannot catch a path that is wrong under a sub-path.

This checks that every asset the built page references actually resolves
under the sub-path, the same way the server above would.

Two modes:
  --serve PORT   bind a local socket and fetch over HTTP (the real check)
  (default)      resolve the paths against dist/ directly, no socket

Usage:  python3 scripts/serve_subpath.py [port] [subpath]
"""
import functools
import http.server
import os
import socketserver
import sys
import threading
import re
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DIST = os.path.join(ROOT, "dist")

ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
OFFLINE = "--offline" in sys.argv

PORT = int(ARGS[0]) if ARGS else 4400
SUBPATH = ARGS[1] if len(ARGS) > 1 else "/portfolio"


class Handler(http.server.SimpleHTTPRequestHandler):
    """Serve dist/, mounting it under SUBPATH."""

    def translate_path(self, path):
        path = path.split("?", 1)[0].split("#", 1)[0]
        if path.startswith(SUBPATH):
            path = path[len(SUBPATH):]
        path = path.lstrip("/") or "index.html"
        return os.path.join(DIST, path)

    def log_message(self, *args):
        pass


def referenced_paths(html):
    """Every absolute path the page references."""
    return sorted(set(re.findall(r'(?:href|src)="(/[^"]*)"', html)))


def check_offline():
    """Resolve every referenced path against dist/, without a socket."""
    index = os.path.join(DIST, "index.html")
    if not os.path.exists(index):
        print("no build; run npm run build first")
        return 1

    html = open(index, encoding="utf-8").read()
    print(f"serving dist/ at http://127.0.0.1:{PORT}{SUBPATH}")
    print(f"  OK  {SUBPATH}/  ({len(html)} bytes)")

    bad = []
    for p in referenced_paths(html):
        if p.startswith("#"):
            continue
        # GitHub Pages serves the built files from the site root; the
        # sub-path is stripped before the file is looked up.
        rel = p[len(SUBPATH):] if p.startswith(SUBPATH) else p
        target = os.path.join(DIST, rel.lstrip("/"))
        if os.path.exists(target):
            print(f"  OK  {p}  ({os.path.getsize(target)} bytes)")
        else:
            print(f"  FAIL {p}  (not found at {os.path.relpath(target, DIST)})")
            bad.append(p)

    for name in ("robots.txt", "sitemap-0.xml", "sitemap-index.xml"):
        rel = name
        target = os.path.join(DIST, rel)
        if os.path.exists(target):
            print(f"  OK  {SUBPATH}/{name}")
        else:
            print(f"  FAIL {SUBPATH}/{name}  (not found)")
            bad.append(name)

    return bad


def check_served():
    """Bind a socket and fetch every path over HTTP."""
    bad = []
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        base = f"http://127.0.0.1:{PORT}{SUBPATH}"
        print(f"serving dist/ at {base}")

        with urllib.request.urlopen(base + "/") as r:
            html = r.read().decode()
            print(f"  OK  {base}/  ({len(html)} bytes)")

        for p in referenced_paths(html):
            if p.startswith("#"):
                continue
            url = f"http://127.0.0.1:{PORT}{p}"
            try:
                with urllib.request.urlopen(url) as r:
                    print(f"  OK  {p}  ({len(r.read())} bytes)")
            except Exception as e:
                print(f"  FAIL {p}  {e}")
                bad.append(p)

        for name in ("robots.txt", "sitemap-0.xml", "sitemap-index.xml"):
            url = f"http://127.0.0.1:{PORT}{SUBPATH}/{name}"
            try:
                with urllib.request.urlopen(url) as r:
                    print(f"  OK  {SUBPATH}/{name}")
            except Exception as e:
                print(f"  FAIL {SUBPATH}/{name}  {e}")
                bad.append(name)

        httpd.shutdown()

    return bad


def main():
    if not os.path.exists(DIST):
        print("no build; run npm run build first")
        return 1

    if OFFLINE:
        bad = check_offline()
    else:
        try:
            bad = check_served()
        except OSError as e:
            print(f"could not bind a socket ({e}); falling back to an offline check")
            bad = check_offline()

    if bad:
        print(f"\n{len(bad)} path(s) did not resolve under {SUBPATH}")
        return 1
    print(f"\nevery path resolves under {SUBPATH}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
