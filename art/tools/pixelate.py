"""Turn the ink sketches into pixel-art story plates in the game's Bronze dusk palette.

Usage: python3 art/tools/pixelate.py <sketch dir> <output dir>
Each sketch is cropped (the hand-lettered title is removed), shrunk to 320 px wide,
mapped to the plate palette with the game's 4x4 Bayer dither, and saved at 1x and 3x.
"""
import os, sys
from PIL import Image

# Bronze dusk, from dark umber to bone (no verdigris: it speckles in the dither)
PLATE = [(20, 13, 8), (46, 32, 21), (74, 52, 33), (106, 76, 46), (142, 102, 60),
         (181, 135, 80), (214, 176, 118), (236, 214, 172), (246, 236, 214)]
BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
W = 320

def luminance(c): return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
LUM = [luminance(c) for c in PLATE]

CROP = {"ruined-city": 0.10}                        # sketches with larger lettering: crop deeper

def pixelate(path, crop_title=True):
    im = Image.open(path).convert("RGB")
    if crop_title:                                    # the lettering sits in the top 9% (or as set in CROP)
        f = CROP.get(os.path.basename(path)[:-4], 0.09)
        im = im.crop((0, int(im.height * f), im.width, im.height))
    h = round(W * im.height / im.width)
    small = im.resize((W, h), Image.LANCZOS)
    out = Image.new("RGB", small.size); px, po = small.load(), out.load()
    lo, hi = LUM[0], LUM[-1]
    for y in range(h):
        for x in range(W):
            v = (luminance(px[x, y]) - lo) / (hi - lo) * (len(PLATE) - 1)
            v += BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5     # ordered dither, like the map
            po[x, y] = PLATE[max(0, min(len(PLATE) - 1, round(v)))]
    return out

if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    for f in sorted(os.listdir(src)):
        if not f.endswith(".jpg"): continue
        p = pixelate(os.path.join(src, f), crop_title=not f.startswith(("lembo", "event-")))   # event panels have no lettering
        base = os.path.join(dst, f[:-4])
        p.save(base + ".png")
        p.resize((p.width * 3, p.height * 3), Image.NEAREST).save(base + "@3x.png")
        print(base, p.size)
