"""Build Stitch Doctor app icons (PWA + later Android) from simple shapes.

Run:  py -3.12 tools/make_icons.py
Writes icons/icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
BRAND = (75, 46, 131)      # #4b2e83
YARN = (255, 255, 255)
LINE = (109, 75, 179)      # #6d4bb3
CHECK = (143, 214, 148)    # #8fd694


def draw(size: int, safe: float) -> Image.Image:
    """safe = fraction of the canvas the artwork may use (maskable needs ~0.8)."""
    s = size * 4  # supersample, then shrink for smooth edges
    im = Image.new("RGB", (s, s), BRAND)
    d = ImageDraw.Draw(im)
    c = s / 2
    r = s * safe * 0.34                      # yarn ball radius
    cx, cy = c - r * 0.12, c + r * 0.05
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=YARN)
    w = max(2, int(r * 0.07))
    # wrap lines drawn on their own layer, then clipped to the ball
    wraps = Image.new("RGB", (s, s), YARN)
    d0, d = d, ImageDraw.Draw(wraps)
    for k in (-0.55, -0.1, 0.35):
        d.arc([cx - r * 1.6, cy - r * (1.9 - k), cx + r * 0.9, cy + r * (0.6 + k)],
              300, 20, fill=LINE, width=w)
    for k in (-0.4, 0.2):
        d.arc([cx - r * (0.9 + k), cy - r * 1.5, cx + r * 1.7, cy + r * 1.1],
              150, 250, fill=LINE, width=w)
    ball = Image.new("L", (s, s), 0)
    ImageDraw.Draw(ball).ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    im.paste(wraps, (0, 0), ball)
    d = d0
    # check badge bottom-right
    br = r * 0.52
    bx, by = cx + r * 0.78, cy + r * 0.72
    d.ellipse([bx - br, by - br, bx + br, by + br], fill=CHECK, outline=BRAND, width=int(br * 0.16))
    cw = int(br * 0.26)
    d.line([(bx - br * 0.45, by + br * 0.02), (bx - br * 0.1, by + br * 0.38), (bx + br * 0.5, by - br * 0.35)],
           fill=BRAND, width=cw, joint="curve")
    return im.resize((size, size), Image.LANCZOS)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    draw(192, 0.95).save(OUT / "icon-192.png")
    draw(512, 0.95).save(OUT / "icon-512.png")
    draw(512, 0.78).save(OUT / "icon-maskable-512.png")
    draw(180, 0.95).save(OUT / "apple-touch-icon.png")
    print("icons written to", OUT)


if __name__ == "__main__":
    main()
