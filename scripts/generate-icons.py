#!/usr/bin/env python3
"""
Generates the app icons: a sindoor-red diya with a golden flame on old paper.

    python3 scripts/generate-icons.py

Writes public/icons/*.png, src/app/apple-icon.png and src/app/favicon.ico.
Needs Pillow (pip install pillow).
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PAPER = (244, 236, 221, 255)
SINDOOR = (181, 54, 27, 255)
GOLD = (229, 160, 40, 255)
CREAM = (251, 246, 236, 255)
INK = (33, 26, 20, 255)
SS = 4  # supersampling factor for smooth edges


def flame(draw: ImageDraw.ImageDraw, cx: float, base: float, w: float, h: float, fill):
    """Teardrop flame: round bottom, pointed top."""
    r = w / 2
    cy = base - r  # circle centre
    dist = h - r  # centre → tip
    # Tangent points from the tip to the circle, so the sides join smoothly.
    ty = -r * r / dist
    tx = (r * r - ty * ty) ** 0.5
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
    draw.polygon([(cx - tx, cy + ty), (cx, base - h), (cx + tx, cy + ty), (cx, cy)], fill=fill)


def render(size: int, maskable: bool) -> Image.Image:
    S = size * SS
    img = Image.new("RGBA", (S, S), PAPER)

    # Warm halo behind the flame
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gr = S * 0.22
    gd.ellipse([S / 2 - gr, S * 0.40 - gr, S / 2 + gr, S * 0.40 + gr], fill=(229, 160, 40, 70))
    glow = glow.filter(ImageFilter.GaussianBlur(S * 0.08))
    img.alpha_composite(glow)

    # Content scale: maskable icons must keep artwork inside the central 80% safe zone.
    k = 0.72 if maskable else 0.9
    d = ImageDraw.Draw(img)
    cx = S / 2

    # Diya bowl
    bw, bh = S * 0.46 * k, S * 0.16 * k
    by = S / 2 + S * 0.18 * k
    d.chord([cx - bw / 2, by - bh, cx + bw / 2, by + bh], 0, 180, fill=SINDOOR)
    d.rectangle([cx - bw / 2, by - S * 0.012 * k, cx + bw / 2, by + S * 0.004 * k], fill=INK)

    # Flame (outer saffron, inner cream)
    fb = by - S * 0.02 * k
    flame(d, cx, fb, S * 0.2 * k, S * 0.42 * k, GOLD)
    flame(d, cx, fb - S * 0.015 * k, S * 0.1 * k, S * 0.25 * k, CREAM)

    return img.resize((size, size), Image.LANCZOS)


def rounded(img: Image.Image, radius_ratio: float = 0.22) -> Image.Image:
    size = img.size[0]
    mask = Image.new("L", (size * SS, size * SS), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size * SS, size * SS], radius=size * SS * radius_ratio, fill=255)
    mask = mask.resize((size, size), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def main():
    icons = ROOT / "public" / "icons"
    icons.mkdir(parents=True, exist_ok=True)
    render(192, False).save(icons / "icon-192.png")
    render(512, False).save(icons / "icon-512.png")
    render(512, True).save(icons / "icon-maskable-512.png")
    render(180, False).convert("RGB").save(ROOT / "src" / "app" / "apple-icon.png")
    rounded(render(256, False)).save(ROOT / "src" / "app" / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
    print("Icons written to public/icons, src/app/apple-icon.png, src/app/favicon.ico")


if __name__ == "__main__":
    main()
