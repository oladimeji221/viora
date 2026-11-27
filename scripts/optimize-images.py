"""
Turns the raw photos in /images into web-ready WebP files in /public/photos.

  python3 scripts/optimize-images.py        (needs Pillow: pip install pillow)

- Skips exact duplicates (e.g. "IMG_1234 2.JPG").
- Fixes phone rotation (EXIF).
- Writes <id>.webp (1400px) and <id>-sm.webp (640px).
  <id> = first 8 characters of the file name, lower-cased (IMG_9233.JPG -> img_9233).
Use that <id> in src/data/products.js.
"""
import os, hashlib
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "images")
OUT = os.path.join(ROOT, "public", "photos")
os.makedirs(OUT, exist_ok=True)

seen = set()
for name in sorted(os.listdir(SRC)):
    if not name.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
        continue
    path = os.path.join(SRC, name)
    digest = hashlib.md5(open(path, "rb").read()).hexdigest()
    if digest in seen:
        continue
    seen.add(digest)
    pid = os.path.splitext(name)[0].replace(" 2", "")[:8].lower()
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    for suffix, size, q in (("", 1400, 82), ("-sm", 640, 74)):
        target = os.path.join(OUT, f"{pid}{suffix}.webp")
        if os.path.exists(target):
            continue
        copy = im.copy()
        copy.thumbnail((size, size), Image.LANCZOS)
        copy.save(target, "WEBP", quality=q, method=6)
    print("ok", pid, im.size)
