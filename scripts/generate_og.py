#!/usr/bin/env python3
"""Generate the Open Graph image (public/og.png) for the portfolio.

The OG image is 1200x630, which is what Twitter/X and LinkedIn crop to.
Run from the portfolio root:  python3 scripts/generate_og.py
"""
from PIL import Image, ImageDraw, ImageFont

OUT = "public/og.png"
W, H = 1200, 630

BG = (18, 22, 29)
PANEL = (23, 29, 38)
INK = (245, 248, 252)
MUTED = (140, 152, 163)
FAINT = (92, 103, 114)
CYAN = (56, 220, 245)

MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
MONO_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANS_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def main():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    # Faint accent glow behind the monogram.
    for r in range(320, 0, -8):
        a = int(10 * (1 - r / 320))
        d.ellipse([120 - r, 96 - r, 120 + r, 96 + r], outline=(BG[0] + a // 3, BG[1] + a, BG[2] + a), width=8)

    # Monogram badge.
    d.rounded_rectangle([88, 96, 168, 176], radius=20, fill=(11, 55, 64), outline=CYAN, width=2)
    d.text((128, 136), "AY", font=font(MONO_BOLD, 40), fill=CYAN, anchor="mm")

    # Eyebrow.
    d.text((88, 232), "PORTFOLIO", font=font(MONO_BOLD, 20), fill=MUTED)

    # Name.
    d.text((88, 276), "Md. Ashabul Yamin", font=font(SANS_BOLD, 64), fill=INK)

    # Positioning line.
    d.text((88, 378), "Backend and distributed systems engineer", font=font(SANS, 34), fill=(206, 214, 222))
    d.text((88, 424), "and competitive programmer.", font=font(SANS, 34), fill=(206, 214, 222))

    # Accent rule.
    d.rectangle([88, 494, 200, 498], fill=CYAN)

    # Footer meta.
    d.text((88, 546), "Java  ·  Spring Boot  ·  Kafka  ·  PostgreSQL  ·  Redis", font=font(SANS, 24), fill=MUTED)
    d.text((88, 580), "github.com/yamin-2001", font=font(MONO, 22), fill=FAINT)

    img.save(OUT, "PNG", optimize=True)
    print("wrote", OUT, img.size)


if __name__ == "__main__":
    main()
