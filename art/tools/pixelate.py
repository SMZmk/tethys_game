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

# portraits: a square around the face, 48 px, sepia ramp plus a few accents so faces stay recognisable
ACCENTS = [(150, 52, 34), (196, 84, 52), (204, 122, 126), (214, 170, 62), (176, 92, 44), (176, 134, 64),
           (76, 168, 120), (150, 222, 176), (232, 196, 104), (240, 220, 150)]
def portrait(path, size=48):
    import colorsys
    im = Image.open(path).convert("RGB"); w, h = im.size; s = min(w, h)
    im = im.crop(((w - s) // 2, 0, (w - s) // 2 + s, s)).resize((size, size), Image.LANCZOS)
    out = Image.new("RGB", im.size); px, po = im.load(), out.load(); lo, hi = LUM[0], LUM[-1]
    for y in range(size):
        for x in range(size):
            r, g, b = px[x, y]; hh, ss, vv = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            sepia = 0.045 <= hh <= 0.115                                    # the warm wash of every sketch
            if vv > 0.3 and ((not sepia and ss > 0.22) or ss > 0.62):      # a real colour: keep it as an accent
                po[x, y] = min(ACCENTS, key=lambda c: (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2); continue
            v = (luminance((r, g, b)) - lo) / (hi - lo) * (len(PLATE) - 1)
            v += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.6             # softer dither on small faces
            po[x, y] = PLATE[max(0, min(len(PLATE) - 1, round(v)))]
    return out

if __name__ == "__main__":
    if len(sys.argv) > 3 and sys.argv[3] == "--portraits":
        for f in sorted(os.listdir(sys.argv[1])):
            if not f.startswith("portrait-"): continue
            p = portrait(os.path.join(sys.argv[1], f)); base = os.path.join(sys.argv[2], f[9:-4])
            p.save(base + ".png"); p.resize((p.width * 4, p.height * 4), Image.NEAREST).save(base + "@4x.png")
        sys.exit(0)
    src, dst = sys.argv[1], sys.argv[2]
    for f in sorted(os.listdir(src)):
        if not f.endswith(".jpg") or f.startswith("portrait-"): continue
        p = pixelate(os.path.join(src, f), crop_title=not f.startswith(("lembo", "event-", "moment-", "order-", "room-")))   # event panels have no lettering
        base = os.path.join(dst, f[:-4])
        p.save(base + ".png")
        p.resize((p.width * 3, p.height * 3), Image.NEAREST).save(base + "@3x.png")
        print(base, p.size)
