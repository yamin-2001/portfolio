#!/usr/bin/env python3
"""Rebuild and optimise the diagram poster PNGs.

Each poster is the first frame of the matching animated GIF, quantised to an
8-bit indexed PNG. The posters are flat-colour renders, so the indexed PNG is
visually identical to the 24-bit original but roughly a third of the size.

Two directories are processed: `public/diagrams` holds the diagrams the site
ships, and `docs/diagrams` holds the reference diagrams for the projects that
are listed as index entries rather than featured. The reference ones are not
published — they are kept so the architecture of every project is still
documented somewhere.

Run from the portfolio root:  python3 scripts/optimize_posters.py
"""
import os
from PIL import Image

DIRS = ["public/diagrams", "docs/diagrams"]
COLORS = 64


def rebuild_posters():
    """Regenerate every poster from frame 0 of its GIF."""
    for directory in DIRS:
        if not os.path.isdir(directory):
            continue
        for name in sorted(os.listdir(directory)):
            if not name.endswith(".gif"):
                continue
            slug = name[: -len(".gif")]
            gif = Image.open(os.path.join(directory, name))
            gif.seek(0)
            gif.convert("RGB").save(os.path.join(directory, slug + "-poster.png"))
            print(f"  rebuilt {directory}/{slug}-poster.png")


def main():
    rebuild_posters()

    total_before = total_after = 0
    for directory in DIRS:
        if not os.path.isdir(directory):
            continue
        for name in sorted(os.listdir(directory)):
            if not name.endswith("-poster.png"):
                continue
            path = os.path.join(directory, name)
            before = os.path.getsize(path)

            im = Image.open(path).convert("RGB")
            q = im.quantize(colors=COLORS, method=Image.MEDIANCUT, dither=Image.NONE)
            q.save(path, "PNG", optimize=True)

            after = os.path.getsize(path)
            total_before += before
            total_after += after
            print(f"  {directory}/{name:38} {before/1024:6.1f} KB -> {after/1024:6.1f} KB")

    print(f"\n  {'TOTAL':50} {total_before/1024:6.1f} KB -> {total_after/1024:6.1f} KB")


if __name__ == "__main__":
    main()
