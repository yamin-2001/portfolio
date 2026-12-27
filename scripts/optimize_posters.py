#!/usr/bin/env python3
"""Rebuild and optimise the reference diagram posters.

Each poster is the first frame of the matching animated GIF, quantised to an
8-bit indexed PNG. The posters are flat-colour renders, so the indexed PNG is
visually identical to the 24-bit original but roughly a third of the size.

Only `docs/diagrams` is processed: it holds the reference diagrams for the
projects that are listed as index entries rather than featured. The reference
ones are not published — they are kept so the architecture of every project is
still documented somewhere.

The posters the site ships, in `public/diagrams`, are deliberately not touched
here. They are rendered from the live SVG, at 2x, and a 64-colour quantisation
would undo the one thing they are for: being sharp. Rebuild those with
`render_posters.mjs` instead.

Run from the portfolio root:  python3 scripts/optimize_posters.py
"""
import os
from PIL import Image

DIRS = ["docs/diagrams"]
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
