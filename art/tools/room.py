"""The bridge room (the user's drawing of the porthole room) as the game's frame, in pixels.

Usage: python3 -I art/tools/room.py <room drawing.jpg> <out.png> [scale]
The porthole sits about a third of the drawing high, too small for the map. So the centre strip
(the porthole, its ring, the cables above and the console below) is enlarged by `scale`, and the
walls with the monitors move outward. Then the picture is cut to the frame, shrunk to WxH pixels and
mapped to the sepia ramp with a Bayer dither, keeping the green of the screens and the warm bulbs.
The glass of the porthole becomes transparent: the map shows through it.
Prints the porthole centre and radius and the screen boxes in output pixels (for bridge.js).
"""
import sys, json
from PIL import Image

SRC_CX, SRC_CY, SRC_R = 1203, 876, 272          # the glass in the drawing (2400 x 1792)
SPLIT = (826, 1580)                              # the centre strip: just outside the ring
FRAME = (100, 92, 2300, 1700)                    # inside the drawn frame line
W = 560                                          # output width in pixels
RAMP = [(20, 13, 8), (46, 32, 21), (74, 52, 33), (106, 76, 46), (142, 102, 60),
        (181, 135, 80), (214, 176, 118), (236, 214, 172), (246, 236, 214)]
GREEN = [(10, 28, 14), (24, 64, 34), (54, 128, 70), (120, 210, 130), (190, 250, 190)]
BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
# screens drawn around the porthole, in drawing coordinates (x0, y0, x1, y1)
SCREENS = {"left": (650, 680, 826, 856), "leftlow": (712, 915, 826, 1066), "righttop": (1585, 588, 1726, 718),
           "radar": (1616, 842, 1720, 946), "graph": (1778, 830, 1880, 946), "rightlow": (1590, 1000, 1700, 1090)}


def compose(src, s):
    im = Image.open(src).convert("RGB")
    a, b = SPLIT
    cw = round((b - a) * s)
    out = Image.new("RGB", (im.width + cw - (b - a), im.height))
    out.paste(im.crop((0, 0, a, im.height)), (0, 0))
    mid = im.crop((a, 0, b, im.height)).resize((cw, round(im.height * s)), Image.LANCZOS)
    top = round(SRC_CY * s - SRC_CY)                         # keep the porthole at the same height
    out.paste(mid.crop((0, top, cw, top + im.height)), (a, 0))
    out.paste(im.crop((b, 0, im.width, im.height)), (a + cw, 0))
    def mapx(x):
        return x if x <= a else (a + (x - a) * s if x <= b else x + cw - (b - a))
    return out, mapx, (a + (SRC_CX - a) * s, SRC_CY, SRC_R * s), cw - (b - a)


def main(src, dst, s=1.9):
    im, mapx, (cx, cy, r), grow = compose(src, s)
    x0, y0, x1, y1 = FRAME[0], FRAME[1], FRAME[2] + grow, FRAME[3]
    im = im.crop((x0, y0, x1, y1))
    k = W / im.width
    H = round(im.height * k)
    small = im.resize((W, H), Image.LANCZOS)
    hsv = small.convert("HSV")
    px, hp = small.load(), hsv.load()
    out = Image.new("RGBA", (W, H))
    op = out.load()
    gx, gy, gr = (cx - x0) * k, (cy - y0) * k, r * k
    for y in range(H):
        for x in range(W):
            if (x + .5 - gx) ** 2 + (y + .5 - gy) ** 2 < (gr + .6) ** 2:
                op[x, y] = (0, 0, 0, 0); continue
            R, G, B = px[x, y]; h, sat, v = hp[x, y]
            lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255
            t = BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5
            if 38 <= h <= 135 and sat > 22 and v > 40:                 # the green of the screens
                i = max(0, min(4, int(lum * 5.5 + t * 0.9)))
                op[x, y] = GREEN[i] + (255,)
            else:
                lum = min(1, max(0, (lum - 0.06) / 0.86)) ** 0.95       # stretch: dark room, bright bulbs
                i = max(0, min(8, int(lum * 8.6 + t * 0.9)))
                op[x, y] = RAMP[i] + (255,)
    out.save(dst)
    out.resize((W * 3, H * 3), Image.NEAREST).save(dst.replace(".png", "@3x.png"))
    boxes = {n: [round((mapx(a) - x0) * k), round((b - y0) * k), round((mapx(c) - x0) * k), round((d - y0) * k)]
             for n, (a, b, c, d) in SCREENS.items()}
    print(json.dumps({"w": W, "h": H, "cx": round(gx, 1), "cy": round(gy, 1), "r": round(gr, 1), "screens": boxes}))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1.9)
