#!/usr/bin/env python3
"""Print the absolute URLs and asset paths from the built HTML.

Astro emits the page as one long line, so grep is awkward. This pulls out
the tags that carry absolute URLs, which are the ones that have to be
right for a deployed site: the canonical link, the Open Graph image, and
every path that starts with a slash.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
HTML = os.path.join(ROOT, "dist", "index.html")

if not os.path.exists(HTML):
    print("no build found; run npm run build first")
    sys.exit(1)

html = open(HTML, encoding="utf-8").read()

print("=== absolute URLs ===")
for pat, label in [
    (r'<link rel="canonical" href="([^"]+)"', "canonical"),
    (r'property="og:url" content="([^"]+)"', "og:url"),
    (r'property="og:image" content="([^"]+)"', "og:image"),
    (r'property="og:title" content="([^"]+)"', "og:title"),
    (r'name="twitter:image" content="([^"]+)"', "twitter:image"),
]:
    m = re.search(pat, html)
    print("  %-14s %s" % (label + ":", m.group(1) if m else "(not set)"))

print()
print("=== asset paths ===")
paths = sorted(set(re.findall(r'(?:href|src)="(/[^"]*)"', html)))
for p in paths:
    print("  ", p)

print()
print("=== sitemap ===")
sitemap = os.path.join(ROOT, "dist", "sitemap-0.xml")
if os.path.exists(sitemap):
    for loc in re.findall(r"<loc>([^<]+)</loc>", open(sitemap).read()):
        print("  ", loc)

print()
robots = os.path.join(ROOT, "dist", "robots.txt")
if os.path.exists(robots):
    print("=== robots.txt ===")
    for line in open(robots).read().splitlines():
        if line.strip():
            print("  ", line)
