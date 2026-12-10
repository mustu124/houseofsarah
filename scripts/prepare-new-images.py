"""
Second batch of photos (December 2026): Off Duty Track, the new homepage photo
and client photos. Converts them to compressed WebP under public/.

Usage:  python scripts/prepare-new-images.py "<Newly_added_pics folder>"
Needs:  pip install pillow pillow-heif
"""
import os, sys
from PIL import Image, ImageOps
import pillow_heif

pillow_heif.register_heif_opener()

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public")

# Off Duty Track, main photo first.
OFF_DUTY = ["Off duty track .JPG", "Off Duty Track (1).JPG", "Off Duty Track.JPG", "Off duty track (2).JPG"]

# Client photos, in the order shown on the homepage.
CLIENTS = [
    "Client reviews (1).jpg",
    "Client reviews .jpg",
    "Client reviews(1).jpg",
    "Client reviews(2).jpg",
    "Client reviews(3).jpg",
    "Client reviews(4).jpg",
    "Client reviews.jpg",
]

HERO = "Homepage new_.heic"


def load(name):
    return ImageOps.exif_transpose(Image.open(os.path.join(SRC, name))).convert("RGB")


def save(im, rel, max_side, q):
    im = im.copy()
    im.thumbnail((max_side, max_side), Image.LANCZOS)
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6)
    print(f"public/{rel}  {im.size}  {os.path.getsize(path) // 1024} KB")


if __name__ == "__main__":
    for i, f in enumerate(OFF_DUTY, 1):
        save(load(f), f"products/off-duty-track-{i}.webp", 1000, 78)
    for i, f in enumerate(CLIENTS, 1):
        save(load(f), f"clients/client-{i}.webp", 900, 76)
    # Portrait photo, used whole: beside the text on desktop ("split" layout), full screen on phones.
    save(load(HERO), "hero/hero-2026.webp", 1700, 70)
