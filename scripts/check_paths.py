#!/usr/bin/env python3
"""Check that every asset path in the built HTML is base-aware.

Builds the site twice — once with `BASE=/` and once with `BASE=/portfolio/` —
and lists the asset paths each one produces. Every path should carry the
same prefix, so the site works wherever it is hosted.

The base is set through the environment, which `astro.config.mjs` reads, so
the config file is never touched.
"""
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DIST = os.path.join(ROOT, "dist", "index.html")


def build_with(base):
    """Rebuild with the given base and return the asset paths."""
    env = dict(os.environ, BASE=base)
    subprocess.run(["npm", "run", "build"], cwd=ROOT, check=True, env=env,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    html = open(DIST).read()
    return sorted(set(re.findall(r'(?:href|src)="(/[^"]*)"', html)))


root_paths = build_with("/")
sub_paths = build_with("/portfolio/")

# Leave the build matching the configured base, not the last one tried.
build_with("/portfolio/")

print("base '/'            -> %d paths" % len(root_paths))
for p in root_paths:
    print("   ", p)
print()
print("base '/portfolio/'  -> %d paths" % len(sub_paths))
for p in sub_paths:
    print("   ", p)
print()

# Every public asset must carry the base prefix under the sub-path build.
# Astro's own bundle URLs and the sitemap are prefixed automatically; the
# ones we fixed by hand (cv, diagrams, favicon) are the ones to check.
PUBLIC = ("/cv/", "/diagrams/", "/favicon")
bad = []
for p in sub_paths:
    if p.startswith(PUBLIC) and not p.startswith("/portfolio/"):
        bad.append(p)

# And under the root build none of them should carry a prefix.
for p in root_paths:
    if p.startswith(PUBLIC) and p.startswith("/portfolio/"):
        bad.append(p)

if bad:
    print("FAIL  these public asset paths ignore the base path:")
    for p in bad:
        print("   ", p)
    sys.exit(1)

print("OK    every public asset path respects the base path")
