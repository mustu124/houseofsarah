"""
One-off asset pipeline: converts the original product photos (HEIC/JPG/PNG) into
compressed WebP files under public/, makes a transparent logo, and builds the hero.

Usage:  python scripts/prepare-images.py "<folder with original photos>"
        (the folder that holds the HEIC/JPG photos, Logo.png and Size Chart.jpg)
Needs:  pip install pillow pillow-heif
"""
import os, sys
from PIL import Image, ImageOps
import pillow_heif

pillow_heif.register_heif_opener()

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public")
MAX_SIDE, QUALITY = 1000, 78  # longest side in px, WebP quality

# product slug -> source files, primary photo first
PRODUCTS = {
    "pink-lemonade": ["Pink Lemonade.heif", "Pink Lemonade .heif"],
    "mint-reverie-set": ["Mint Reverie Set_.jpg", "Mint Reverie Set.jpeg"],
    "lavender-reverie-set": ["Lavender Reverie Set.JPG", "Lavender Reverie Set.PNG", "Lavender Reverie Set(1).JPG"],
    "blush-green-set": ["Blush Green Set.heif", "Blush Green Set(2).heif", "Blush Green Set(1).heif", "Blush Green Set also comes with Skirt_.heic"],
    "candy-rouge": ["Candy Rouge.heif", "Candy Rouge(1).heif", "Candy Rouge(2).heif"],
    "solenne": ["Solenne.JPG", "Solenne(1).JPG"],
    "soleil-shirt": ["Soleil Shirt.heif", "Soleil Shirt(1).heif"],
    "cacao-muse": ["Cacao Muse.JPG", "Cacao Muse(1).JPG"],
    "lunelle-skirt": ["Lunelle Skirt.JPG", "Lunelle Skirt.heif"],
    "ciel-set": ["Ciel Set.JPG", "Ciel Set(1).JPG"],
    "silver-lining": ["Silver Lining.HEIC"],
    "plum-pop": ["Plum Pop.HEIC", "Plum Pop(1).HEIC"],
    "pink-sorbet": ["Pink Sorbet.HEIC", "Pink Sorbet(1).HEIC"],
    "plaid-drape": ["Plaid Drape.HEIC", "Plaid Drape Set.HEIC", "Plaid Drape(1).HEIC"],
    "olive-hour": ["Olive Hour(1).heic", "Olive Hour.HEIC"],
    "wine-whim": ["Wine Whim(1).HEIC", "Wine Whim.HEIC"],
}


def load(name):
    return ImageOps.exif_transpose(Image.open(os.path.join(SRC, name))).convert("RGB")


def save(im, path, max_w=MAX_SIDE, max_h=MAX_SIDE, q=QUALITY):
    im = im.copy()
    im.thumbnail((max_w, max_h), Image.LANCZOS)  # keeps aspect; longest side <= max
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=q, method=6)
    print(f"{os.path.relpath(path, ROOT)}  {im.size}  {os.path.getsize(path)//1024} KB")


def cover(im, w, h, y_bias=0.3):
    """Crop to w:h aspect, biased towards the top (faces), then resize."""
    sw, sh = im.size
    scale = max(w / sw, h / sh)
    nw, nh = round(sw * scale), round(sh * scale)
    im = im.resize((nw, nh), Image.LANCZOS)
    x = (nw - w) // 2
    y = int((nh - h) * y_bias)
    return im.crop((x, y, x + w, y + h))


def products():
    n = 0
    for slug, files in PRODUCTS.items():
        for i, f in enumerate(files, 1):
            save(load(f), os.path.join(OUT, "products", f"{slug}-{i}.webp"))
            n += 1
    used = {f for files in PRODUCTS.values() for f in files}
    extra = {"Logo.png", "Size Chart.jpg"}
    unused = sorted(f for f in os.listdir(SRC) if f not in used | extra)
    print()
    print(f"Converted {n} product photos for {len(PRODUCTS)} products.")
    if unused:
        print("Photos NOT used:", unused)
    missing = [s for s, files in PRODUCTS.items() if not files]
    if missing:
        print("Products with NO photo:", missing)


def hero():
    # Desktop: three looks side by side. Mobile: one portrait look.
    picks = ["Solenne(1).JPG", "Pink Lemonade .heif", "Ciel Set.JPG"]
    W, H = 1920, 1000
    pw = W // 3
    canvas = Image.new("RGB", (W, H), (255, 252, 239))
    for i, f in enumerate(picks):
        canvas.paste(cover(load(f), pw, H, 0.08), (i * pw, 0))
    save(canvas, os.path.join(OUT, "hero", "hero-desktop.webp"), 1920, 1000, 72)
    save(cover(load("Pink Lemonade .heif"), 900, 1200, 0.08), os.path.join(OUT, "hero", "hero-mobile.webp"), 900, 1200, 72)


def logo():
    """Turn the light-blue logo background transparent; recolour the line art."""
    im = Image.open(os.path.join(SRC, "Logo.png")).convert("RGB")
    bg = (222, 240, 254)
    out = Image.new("RGBA", im.size)
    px, opx = im.load(), out.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r, g, b = px[x, y]
            # darkness relative to the background, 0..255
            d = max(0, (sum(bg) - (r + g + b)) / 3)
            a = min(255, int(d * 2.2))
            opx[x, y] = (80, 80, 80, a)
    out = out.crop(out.getbbox())
    pad = 8
    framed = Image.new("RGBA", (out.width + pad * 2, out.height + pad * 2), (0, 0, 0, 0))
    framed.paste(out, (pad, pad))
    p = os.path.join(OUT, "brand", "logo.png")
    framed.save(p, optimize=True)
    framed.save(os.path.join(OUT, "brand", "logo.webp"), "WEBP", quality=90, lossless=False)
    print(p, framed.size)
    # favicon-ish square icon (hanger only = top part of the logo)
    icon = framed.crop((0, 0, framed.width, int(framed.height * 0.62)))
    sq = max(icon.size)
    canvas = Image.new("RGBA", (sq, sq), (255, 252, 239, 255))
    canvas.paste(icon, ((sq - icon.width) // 2, (sq - icon.height) // 2), icon)
    canvas.resize((256, 256), Image.LANCZOS).save(os.path.join(ROOT, "src", "app", "icon.png"))


def size_chart():
    save(load("Size Chart.jpg"), os.path.join(OUT, "brand", "size-chart.webp"))


if __name__ == "__main__":
    products(); hero(); logo(); size_chart()
