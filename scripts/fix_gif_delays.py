#!/usr/bin/env python3
"""Repair the architecture GIFs so they animate correctly in a browser.

Two problems had to be fixed at the same time.

1. Frame delay. The diagrams were written with a 6 ms frame delay. Chromium
   and Firefox clamp any delay below 10 ms to zero, so the animation never
   advanced: the browser rendered the first frame and left it there. The GIFs
   looked like static posters even though they contain 200 distinct frames.

2. Partial frames. Frame 0 covers the whole canvas, but frames 1..n only
   redraw a sub-rectangle (the region holding the moving element) and carry
   their own local colour table. Chromium composites a frame against the
   canvas using that frame's own palette, so the sub-rectangle is drawn as a
   black block over the diagram. Every disposal method (1, 2 and 3) shows the
   block, because the problem is the palette, not the disposal.

The fix for both is the same: re-encode every frame as a full-canvas frame
with a real delay (60 ms by default, giving a 12-second loop). Each frame
then carries the whole picture, so the browser has nothing to composite and
nothing to mis-colour.

    python3 scripts/fix_gif_delays.py            # repair every diagram
    python3 scripts/fix_gif_delays.py --delay 80 # use a different delay

Pillow composites the stored partial frames onto the canvas as it decodes
them, so re-saving the decoded frames is enough to flatten them. The frames
are quantised to 64 colours first, which is visually identical for these
flat-colour diagrams and keeps the files small.

Pillow's GIF writer takes `duration` in milliseconds and divides by ten itself
before writing the 16-bit centisecond field. Passing `delay_ms * 10` — as this
script used to — wrote ten times the delay, so a 60 ms diagram took two
minutes to loop instead of twelve seconds.
"""

import argparse
import glob
import os
import sys
from io import BytesIO

try:
    from PIL import Image, ImageSequence
except ImportError:  # pragma: no cover - depends on the environment
    print("Pillow is required: pip install pillow", file=sys.stderr)
    sys.exit(1)

# The diagrams live next to this script's repository root. `public/diagrams`
# holds the ones the site ships; `docs/diagrams` holds the reference diagrams
# for the projects that are listed as index entries rather than featured.
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_GLOBS = [
    os.path.join(ROOT, "public", "diagrams", "*.gif"),
    os.path.join(ROOT, "docs", "diagrams", "*.gif"),
]


def decode(path):
    """Return the frames of a GIF as full-canvas RGB images."""
    with open(path, "rb") as fh:
        data = fh.read()

    image = Image.open(BytesIO(data))
    frames = [frame.convert("RGB") for frame in ImageSequence.Iterator(image)]
    if not frames:
        raise ValueError(f"{path}: no frames found")
    return frames


def repair(path, delay_ms, colors=64):
    """Re-encode the GIF at `path` as full-canvas frames with a real delay."""
    frames = decode(path)

    # Quantise to a fixed palette first. The diagrams only use a handful of
    # flat colours, so 64 of them is visually identical and it keeps the
    # encoded frames small.
    palette = frames[0].quantize(colors=colors, method=Image.MEDIANCUT, dither=Image.NONE)
    frames = [
        frame.quantize(colors=colors, method=Image.MEDIANCUT, dither=Image.NONE, palette=palette)
        for frame in frames
    ]

    # Pillow's GIF writer takes the delay in milliseconds and divides by ten
    # itself before writing the 16-bit centisecond field, so `delay_ms` is
    # passed straight through.
    out = path + ".tmp"
    frames[0].save(
        out,
        format="GIF",
        save_all=True,
        append_images=frames[1:],
        duration=delay_ms,
        loop=0,
        disposal=1,
        optimize=True,
    )
    os.replace(out, path)
    return len(frames)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--delay",
        type=int,
        default=60,
        help="per-frame delay in milliseconds (default: 60)",
    )
    parser.add_argument(
        "--colors",
        type=int,
        default=64,
        help="palette size per frame (default: 64)",
    )
    parser.add_argument(
        "files",
        nargs="*",
        help="GIF files to repair (default: every diagram)",
    )
    args = parser.parse_args()

    files = args.files
    if not files:
        files = [f for pattern in DEFAULT_GLOBS for f in sorted(glob.glob(pattern))]
    files = [f for f in files if not os.path.basename(f).startswith("_")]
    if not files:
        print("No GIFs found.", file=sys.stderr)
        return 1

    for path in files:
        before = os.path.getsize(path)
        count = repair(path, args.delay, args.colors)
        after = os.path.getsize(path)
        print(
            f"{path}: {count} frames, delay {args.delay} ms, "
            f"{before // 1024} KB -> {after // 1024} KB"
        )

    return 0


if __name__ == "__main__":
    sys.exit(main())
