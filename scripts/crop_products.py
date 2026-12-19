"""Clean Holly Gems product shots: strip FB chrome, letterbox, and marketing text by crop only."""

from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance

SRC = Path(__file__).resolve().parents[1] / "public" / "products"
BACKUP = SRC / "_raw"
BACKUP.mkdir(exist_ok=True)

# Manual crops from raw 720x1560 — jewelry only, no FB chrome / price / email bands.
CROPS = {
    "heart-pendants.jpg": (110, 540, 610, 960),
    "cabochons.jpg": (80, 540, 640, 920),
    "creations-bust.jpg": (50, 450, 670, 1150),
    "watch-bands.jpg": (50, 460, 670, 1080),
    "collection-wood.jpg": (20, 340, 700, 1140),
    "pendant-lineup.jpg": (20, 450, 700, 1000),
    "logo.jpg": (110, 480, 610, 980),
    "cover.jpg": (0, 170, 720, 460),
}


def polish(im: Image.Image) -> Image.Image:
    im = ImageEnhance.Contrast(im).enhance(1.07)
    im = ImageEnhance.Color(im).enhance(1.05)
    im = ImageEnhance.Sharpness(im).enhance(1.18)
    return im


def trim_letterbox(im: Image.Image, dark: float = 22.0, pad: int = 4) -> Image.Image:
    """Remove near-black letterbox bars left from FB screenshots."""
    arr = np.asarray(im).astype(np.float32)
    gray = arr.mean(axis=2)
    row_lit = (gray > dark).mean(axis=1) > 0.08
    col_lit = (gray > dark).mean(axis=0) > 0.08
    rows = np.where(row_lit)[0]
    cols = np.where(col_lit)[0]
    if len(rows) < 20 or len(cols) < 20:
        return im
    top, bottom = int(rows[0]) + pad, int(rows[-1]) - pad
    left, right = int(cols[0]) + pad, int(cols[-1]) - pad
    if bottom - top < 80 or right - left < 80:
        return im
    return im.crop((left, top, right, bottom))


def to_square(im: Image.Image, bias_y: float = 0.4) -> Image.Image:
    w, h = im.size
    side = min(w, h)
    left = (w - side) // 2
    top = int((h - side) * bias_y)
    top = max(0, min(top, h - side))
    return im.crop((left, top, left + side, top + side))


def main() -> None:
    for name, box in CROPS.items():
        path = SRC / name
        bak = BACKUP / name
        if not bak.exists():
            Image.open(path).convert("RGB").save(bak, quality=95)
        source = Image.open(bak).convert("RGB")
        cropped = polish(source.crop(box))
        cropped = trim_letterbox(cropped)
        cropped.save(path, quality=93, optimize=True)
        square = to_square(cropped, bias_y=0.35 if "wood" in name or "pendant" in name else 0.42)
        square.save(SRC / name.replace(".jpg", "-sq.jpg"), quality=93, optimize=True)
        print(f"{name}: {cropped.size} sq={square.size}")


if __name__ == "__main__":
    main()
