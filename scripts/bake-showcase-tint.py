"""Bake the showcase tint into the images instead of blending it in CSS.

The look was greyscale + contrast + a multiplied cyan -> violet -> magenta
gradient, done live with `filter` and `mix-blend-mode: multiply`. Blending
over the section glows made the first scroll past the images hitch (one
~140 ms frame at 1920 px), so the same treatment is computed once here.

    python scripts/bake-showcase-tint.py

Reads public/images/<name>.png, writes public/images/<name>-tint.webp.
"""
import os

from PIL import Image, ImageChops, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
IMAGES = os.path.join(HERE, "..", "public", "images")
NAMES = ["microbiome-gut-dna", "microbiome-network", "microbiome-villi"]

# The same stops as --duotone in src/app/globals.css (dark theme).
STOPS = [(0.0, (0x22, 0xD3, 0xEE)), (0.52, (0xA7, 0x8B, 0xFA)), (1.0, (0xF4, 0x72, 0xD0))]


def gradient_colour(t):
    for (t0, c0), (t1, c1) in zip(STOPS, STOPS[1:]):
        if t <= t1:
            k = (t - t0) / (t1 - t0)
            return tuple(round(a + (b - a) * k) for a, b in zip(c0, c1))
    return STOPS[-1][1]


def diagonal_gradient(width, height):
    """A 135-degree gradient: top-left to bottom-right, like the CSS one."""
    small_w, small_h = 64, max(2, round(64 * height / width))
    grad = Image.new("RGB", (small_w, small_h))
    px = grad.load()
    for y in range(small_h):
        for x in range(small_w):
            px[x, y] = gradient_colour((x / (small_w - 1) + y / (small_h - 1)) / 2)
    return grad.resize((width, height), Image.BICUBIC)


for name in NAMES:
    src = Image.open(os.path.join(IMAGES, f"{name}.png")).convert("L")
    # grayscale(1) contrast(1.12) brightness(1.08), in CSS filter order.
    lifted = ImageEnhance.Brightness(ImageEnhance.Contrast(src).enhance(1.12)).enhance(1.08)
    grey = Image.merge("RGB", (lifted, lifted, lifted))
    tint = diagonal_gradient(*grey.size)
    baked = ImageChops.multiply(grey, tint)
    out = os.path.join(IMAGES, f"{name}-tint.webp")
    baked.save(out, "WEBP", quality=84, method=6)
    print(f"wrote {os.path.relpath(out)}  {os.path.getsize(out) // 1024} KB  {baked.size}")
