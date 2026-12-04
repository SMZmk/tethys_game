"""The user's HUD drawings (desktop and phone) as pixel backgrounds for the bridge mock.

Usage: python3 -I art/tools/hud.py <hud-sheet.jpg> <hud-phone.jpg> <out dir>
Desktop: the DESKTOP HUD panel of the sheet, cut at its frame line, 640 px wide (shown at 2x on a 1280 stage).
Phone: the tall drawing, cut into horizontal slices (window, status monitors, console, chronicle, crew, log),
296 px wide. Both are mapped to the sepia ramp and the screen green with a Bayer dither (as room.py);
the porthole glass becomes transparent. Prints the boxes (stage px for the desktop, fractions of the
slice width for the phone) as JSON for bridge.js.
"""
import sys, os, json
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from room import RAMP, GREEN, BAYER

DESK_FRAME = (88, 128, 1720, 1207)          # inside the frame line of the DESKTOP HUD panel
DESK_GLASS = (902, 602, 230)
DESK_BOXES = {"chron": (109, 219, 485, 578), "log": (109, 599, 485, 874), "cam": (109, 896, 485, 1159),
              "roll": (1154, 829, 1301, 936), "hull": (1327, 219, 1701, 321), "sys": (1327, 344, 1560, 491),
              "radar": (1582, 344, 1701, 491), "power": (1327, 514, 1443, 597), "parts": (1464, 514, 1582, 597),
              "alarm": (1602, 514, 1700, 596), "crew": (1327, 618, 1701, 994), "enemy": (1327, 1015, 1701, 1158),
              "console": (509, 958, 1302, 1156)}
PHONE_GLASS = (601, 745, 335)
PHONE_SLICES = [("port", 170, 1300), ("status", 1300, 1610), ("console", 1610, 2240), ("chron", 2240, 2600),
                ("crew", 2600, 3110), ("log", 3110, 3584)]
PHONE_FACES = {"hull": (50, 1346, 370, 1560), "sys": (426, 1346, 740, 1570), "roll": (806, 1340, 1120, 1560),
               "cam": (190, 1680, 390, 1850), "desk": (40, 1870, 1144, 2200), "chron": (290, 2276, 924, 2530),
               "crew": (356, 2660, 830, 3000), "log": (200, 3160, 516, 3390)}


def pixelate(im, W, glass=None):
    """im: RGB crop; glass (cx, cy, r) in crop pixels -> transparent."""
    k = W / im.width; H = round(im.height * k)
    small = im.resize((W, H), Image.LANCZOS); hsv = small.convert("HSV")
    px, hp = small.load(), hsv.load()
    out = Image.new("RGBA", (W, H)); op = out.load()
    for y in range(H):
        for x in range(W):
            if glass and (x + .5 - glass[0] * k) ** 2 + (y + .5 - glass[1] * k) ** 2 < (glass[2] * k + .6) ** 2:
                op[x, y] = (0, 0, 0, 0); continue
            R, G, B = px[x, y]; h, sat, v = hp[x, y]
            lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255
            t = BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5
            if 38 <= h <= 135 and sat > 40 and v > 60:
                op[x, y] = GREEN[max(0, min(4, int(lum * 5.5 + t * 0.9)))] + (255,)
            else:
                lum = min(1, max(0, (lum - 0.05) / 0.85)) ** 0.95
                op[x, y] = RAMP[max(0, min(8, int(lum * 8.6 + t * 0.9)))] + (255,)
    return out


def main(sheet, phone, out):
    os.makedirs(out, exist_ok=True); res = {}
    im = Image.open(sheet).convert("RGB")
    x0, y0, x1, y1 = DESK_FRAME
    crop = im.crop(DESK_FRAME)
    pixelate(crop, 640, (DESK_GLASS[0] - x0, DESK_GLASS[1] - y0, DESK_GLASS[2])).save(os.path.join(out, "hud-desk.png"))
    s = 1280 / (x1 - x0)
    res["desk"] = {"w": 1280, "h": round((y1 - y0) * s),
                   "glass": [round((DESK_GLASS[0] - x0) * s, 1), round((DESK_GLASS[1] - y0) * s, 1), round(DESK_GLASS[2] * s, 1)],
                   "boxes": {n: [round((a - x0) * s), round((b - y0) * s), round((c - a) * s), round((d - b) * s)]
                             for n, (a, b, c, d) in DESK_BOXES.items()}}
    im = Image.open(phone).convert("RGB")
    d = ImageDraw.Draw(im)
    # paint out the "end of the first screen" line: copy the pipe rows above it down
    band = im.crop((0, 2520, im.width, 2548)); im.paste(band, (0, 2548)); im.paste(band, (0, 2576))
    sl = {}
    for n, a, b in PHONE_SLICES:
        g = PHONE_GLASS if n == "port" else None
        pixelate(im.crop((0, a, im.width, b)), 296, (g[0], g[1] - a, g[2]) if g else None).save(os.path.join(out, "hud-phone-%s.png" % n))
        sl[n] = {"y0": a, "h": round((b - a) / im.width, 4)}
    def slice_of(y):
        return next(n for n, a, b in PHONE_SLICES if a <= y < b)
    res["phone"] = {"slices": sl,
                    "glass": [round(PHONE_GLASS[0] / im.width, 4), round((PHONE_GLASS[1] - 170) / im.width, 4), round(PHONE_GLASS[2] / im.width, 4)],
                    "faces": {n: [slice_of(b), round(a / im.width, 4), round((b - sl[slice_of(b)]["y0"]) / im.width, 4),
                                  round((c - a) / im.width, 4), round((dd - b) / im.width, 4)] for n, (a, b, c, dd) in PHONE_FACES.items()}}
    print(json.dumps(res))


if __name__ == "__main__":
    main(*sys.argv[1:4])
