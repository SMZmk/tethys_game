"""The delve storyboard (art/sketches/delve-storyboard.jpg, cut by cut_panels.py) and the salvage sketch as pixel plates.

Each panel is cropped to a landscape band (the tall mall and factory panels around the crew), then pixelated like
the story plates (pixelate.py: 320 px wide, sepia ramp, Bayer dither). Output: art/drafts/delve/<name>.png (+ @3x).
Usage: python3 art/tools/delve_plates.py art/sketches/delve art/drafts/delve
"""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from pixelate import pixelate

# crop boxes as fractions (left, top, right, bottom) of each panel
CROPS = {"delve-wreckage": (0, 0, 1, 1), "delve-breach": (0, 0.08, 1, 0.92), "delve-entry": (0, 0, 1, 1),
         "delve-mall": (0, 0.5, 1, 0.97), "delve-factory": (0, 0.55, 1, 1), "delve-core": (0, 0, 1, 1),
         "delve-salvage": (0, 0.06, 1, 1)}
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
tmp = os.path.join(dst, "_crop.png")
for k, (l, t, r, b) in CROPS.items():
    im = Image.open(os.path.join(src, k + ".jpg")).convert("RGB")
    im.crop((int(im.width * l), int(im.height * t), int(im.width * r), int(im.height * b))).save(tmp)
    out = pixelate(tmp, crop_title=False)
    out.save(os.path.join(dst, k + ".png")); out.resize((out.width * 3, out.height * 3), Image.NEAREST).save(os.path.join(dst, k + "@3x.png"))
    print(k, out.size)
os.remove(tmp)
