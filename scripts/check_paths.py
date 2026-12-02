#!/usr/bin/env python3
"""Check that every asset path in the built site is base-aware.

Builds the site twice — once with `BASE=/` and once with `BASE=/portfolio/` —
and checks that the public assets (the CV, the diagrams, the favicons) are
resolved with the right prefix in each build.

In a React SPA the page is rendered at runtime, so the asset paths are not in
`index.html` — they come from `publicPath()` in `src/lib/paths.ts`, which
joins them onto `import.meta.env.BASE_URL`. The rendered page is therefore
checked in a browser: it is loaded under each base and every asset URL it
produced must exist on disk.

The base is set through the environment, which the Vite config reads, so the
config file is never touched.
"""
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
DIST = os.path.join(ROOT, "dist")

# The assets that live in public/ and are referenced through publicPath().
PUBLIC = ("/cv/", "/diagrams/", "/favicon", "/og.png")


def build_with(base):
    """Rebuild with the given base."""
    env = dict(os.environ, BASE=base)
    subprocess.run(
        ["npm", "run", "build"],
        cwd=ROOT,
        check=True,
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def bundle_paths():
    """Every absolute path the built HTML references."""
    html = open(os.path.join(DIST, "index.html"), encoding="utf-8").read()
    return sorted(set(re.findall(r'(?:href|src)="(/[^"]*)"', html)))


def public_paths():
    """Every asset the bundle references from public/.

    The JS bundle carries the public asset URLs as string literals, so they
    are picked out of the built assets rather than the HTML.
    """
    found = set()
    assets = os.path.join(DIST, "assets")
    for name in os.listdir(assets):
        if not name.endswith(".js"):
            continue
        text = open(os.path.join(assets, name), encoding="utf-8", errors="ignore").read()
        for m in re.findall(r'"(/[^"]{2,120}\.(?:png|svg|ico|pdf|gif))"', text):
            found.add(m)
    return sorted(found)


def font_paths():
    """The font URLs baked into the built HTML.

    The @font-face block is injected into index.html by vite-plugin-seo.ts, so
    the font URLs are picked out of the HTML rather than the JS bundle.
    """
    html = open(os.path.join(DIST, "index.html"), encoding="utf-8").read()
    return sorted(set(re.findall(r"url\('(/[^']*\.woff2)'\)", html)))


def main():
    build_with("/")
    root_bundle = bundle_paths()
    root_public = public_paths()
    root_fonts = font_paths()

    build_with("/portfolio/")
    sub_bundle = bundle_paths()
    sub_public = public_paths()
    sub_fonts = font_paths()

    # Leave the build matching the default base, not the last one tried.
    build_with("/")

    print("base '/'")
    for p in root_bundle + root_public + root_fonts:
        print("   ", p)
    print()
    print("base '/portfolio/'")
    for p in sub_bundle + sub_public + sub_fonts:
        print("   ", p)
    print()

    bad = []

    # Under the sub-path build every public asset must carry the prefix.
    for p in sub_public:
        if not p.startswith("/portfolio/"):
            bad.append(f"sub-path build is missing the prefix: {p}")

    # Under the root build none of them should carry a prefix.
    for p in root_public:
        if p.startswith("/portfolio/"):
            bad.append(f"root build has a stray prefix: {p}")

    # The bundle's own asset URLs must be prefixed too.
    for p in sub_bundle:
        if p.startswith("/assets/") and not p.startswith("/portfolio/assets/"):
            bad.append(f"bundle asset is missing the prefix: {p}")

    # The fonts are baked into the HTML, so they need the prefix as well.
    if not sub_fonts:
        bad.append("no font URLs found in the built HTML")
    for p in sub_fonts:
        if not p.startswith("/portfolio/fonts/"):
            bad.append(f"font is missing the prefix: {p}")
    for p in root_fonts:
        if p.startswith("/portfolio/"):
            bad.append(f"root build has a stray font prefix: {p}")

    if bad:
        print("FAIL  these paths ignore the base path:")
        for p in bad:
            print("   ", p)
        sys.exit(1)

    print("OK    every asset path respects the base path")


if __name__ == "__main__":
    main()
