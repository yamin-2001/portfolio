#!/usr/bin/env python3
"""Rebuild and optimise the diagram poster PNGs.

Each poster is the first frame of the matching animated GIF, quantised to an
8-bit indexed PNG. The posters are flat-colour renders, so the indexed PNG is
visually identical to the 24-bit original but roughly a third of the size.
This cuts the total diagram weight on the page from ~185 KB to ~70 KB.

Run from the portfolio root:  python3 scripts/optimize_posters.py
"""
import os
from PIL import Image

DIR = "public/diagrams"
COLORS = 64


def rebuild_posters():
    """Regenerate every poster from frame 0 of its GIF."""
    for name in sorted(os.listdir(DIR)):
        if not name.endswith(".gif"):
            continue
        slug = name[: -len(".gif")]
        gif = Image.open(os.path.join(DIR, name))
        gif.seek(0)
        gif.convert("RGB").save(os.path.join(DIR, slug + "-poster.png"))
        print(f"  rebuilt {slug}-poster.png")


def main():
    rebuild_posters()

    total_before = total_after = 0
    for name in sorted(os.listdir(DIR)):
        if not name.endswith("-poster.png"):
            continue
        path = os.path.join(DIR, name)
        before = os.path.getsize(path)

        im = Image.open(path).convert("RGB")
        q = im.quantize(colors=COLORS, method=Image.MEDIANCUT, dither=Image.NONE)
        q.save(path, "PNG", optimize=True)

        after = os.path.getsize(path)
        total_before += before
        total_after += after
        print(f"  {name:44} {before/1024:6.1f} KB -> {after/1024:6.1f} KB")

    print(f"\n  {'TOTAL':44} {total_before/1024:6.1f} KB -> {total_after/1024:6.1f} KB")


if __name__ == "__main__":
    main()
