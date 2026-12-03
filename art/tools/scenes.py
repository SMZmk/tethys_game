"""Pixel event plates for moments of a usual game, composed in code in the plates' palette and dither.

They are not converted sketches: skies, mesas, dunes, the drafted ships (art/drafts/sprites.json) drawn big in
sepia, plus dust, sparks, fire, smoke, storm streaks and light. Same 320 px width and Bayer dither as the plates.
Usage: python3 art/tools/scenes.py art/drafts/sprites.json art/drafts/plates
"""
import json, math, os, sys
from PIL import Image

RAMP = [(20, 13, 8), (46, 32, 21), (74, 52, 33), (106, 76, 46), (142, 102, 60),
        (181, 135, 80), (214, 176, 118), (236, 214, 172), (246, 236, 214)]
BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
FIRE = [(120, 40, 16), (196, 82, 28), (236, 148, 52), (250, 214, 120)]
W, H = 320, 163

def noise(x, s):  # cheap smooth 1-D noise
    return (math.sin(x * 0.11 * s + s) + math.sin(x * 0.037 * s + 2 * s) * 0.8 + math.sin(x * 0.23 + s * 3) * 0.25) / 2.05

class Scene:
    def __init__(s, seed=1):
        s.seed = seed; s.v = [[0.0] * W for _ in range(H)]; s.top = [[None] * W for _ in range(H)]
    # --- value layer (dithered)
    def sky(s, hi=7.6, lo=5.6, sun=None, sunr=26):
        for y in range(H):
            for x in range(W):
                v = hi - (hi - lo) * (y / H) * 1.4
                if sun:
                    d = math.hypot(x - sun[0], (y - sun[1]) * 1.2)
                    v += max(0, 1.6 - d / sunr)
                s.v[y][x] = v
    def band(s, y0, amp, scale, val, shade=0.0, rough=1.0):
        """A ridge line (mesas, dunes): everything below gets `val`, darkening downward by `shade` per row."""
        for x in range(W):
            h = y0 + amp * noise(x, scale + s.seed) + rough * noise(x * 7, scale * 3)
            for y in range(max(0, int(h)), H): s.v[y][x] = val - shade * (y - h)
    def mesa(s, x0, x1, top, base, val, step=3):
        for x in range(x0, x1):
            e = min(x - x0, x1 - x) / step
            t = top + (3 if e < 1 else 0) + int(1.5 * noise(x * 5, s.seed))
            for y in range(max(0, t), base): s.v[y][x] = val - 0.03 * (y - t) + (0.4 if x - x0 < 3 else 0)
    def dunes(s, y0, val):
        for y in range(y0, H):
            for x in range(W):
                r = math.sin(x * 0.045 + y * 0.32 + s.seed) * 0.5 + 0.5
                s.v[y][x] = val - (y - y0) * 0.012 + (0.6 if r > 0.86 else 0)
    def glow(s, cx, cy, r, amt):
        for y in range(max(0, cy - r), min(H, cy + r)):
            for x in range(max(0, cx - r), min(W, cx + r)):
                d = math.hypot(x - cx, y - cy)
                if d < r: s.v[y][x] += amt * (1 - d / r)
    def dust(s, cx, cy, rx, ry, amt=1.6):
        for y in range(max(0, cy - ry), min(H, cy + ry)):
            for x in range(max(0, cx - rx), min(W, cx + rx)):
                d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                wob = 0.25 * math.sin(x * 0.7 + y * 0.9)
                if d + wob < 1: s.v[y][x] = max(s.v[y][x], 6.6 - d * 1.6) + amt * 0.1
    def streaks(s, n, val=7.4, slope=0.25):
        import random; rnd = random.Random(s.seed)
        for _ in range(n):
            x, y, L = rnd.randrange(W), rnd.randrange(H), rnd.randrange(6, 22)
            for k in range(L):
                X, Y = x + k, int(y + k * slope)
                if 0 <= X < W and 0 <= Y < H: s.v[Y][X] = val
    # --- top layer (exact colours)
    def ship(s, rows, x0, y0, scale=3, flip=False):
        pal = {"o": RAMP[0], "A": RAMP[5], "s": RAMP[3], "S": RAMP[8], "r": RAMP[6], "m": RAMP[4], "c": RAMP[7],
               "d": RAMP[2], "w": RAMP[4], "t": RAMP[2], "K": RAMP[2], "x": RAMP[0], "E": RAMP[8], "F": (138, 66, 32),
               "g": (196, 136, 60), "y": RAMP[7]}
        w = len(rows[0])
        for ry, row in enumerate(rows):
            for rx, ch in enumerate(row):
                if ch not in pal: continue
                X = (w - 1 - rx) if flip else rx
                for dy in range(scale):
                    for dx in range(scale):
                        px, py = x0 + X * scale + dx, y0 + ry * scale + dy
                        if 0 <= px < W and 0 <= py < H: s.top[py][px] = pal[ch]
    def fire(s, cx, cy, w, h):
        import random; rnd = random.Random(s.seed + cx)
        for y in range(cy - h, cy):
            k = (cy - y) / h
            for x in range(cx - w, cx + w):
                if abs(x - cx) < w * (1 - k) * (0.6 + 0.4 * math.sin(y * 0.8 + x)) and rnd.random() < 0.9:
                    s.top[y][x] = FIRE[min(3, int((1 - k) * 2 + rnd.random() * 2))]
    def smoke(s, cx, cy, h):
        for y in range(max(0, cy - h), cy):
            k = (cy - y) / h; r = 3 + k * 14; x0 = cx + int(k * k * 30)
            for x in range(int(x0 - r), int(x0 + r)):
                if 0 <= x < W and ((x - x0) / r) ** 2 + math.sin(y * 0.5 + x * 0.3) * 0.3 < 1: s.v[y][x] = min(s.v[y][x], 2.2 + k * 2.5)
    def sparks(s, cx, cy, r, n=40):
        import random; rnd = random.Random(s.seed + 7)
        for _ in range(n):
            a = rnd.random() * 6.283; L = rnd.randrange(3, r)
            for k in range(L):
                x, y = int(cx + math.cos(a) * k), int(cy + math.sin(a) * k)
                if 0 <= x < W and 0 <= y < H: s.top[y][x] = FIRE[3] if k < L * 0.6 else FIRE[2]
    def rays(s, cx, cy, n=9, L=70):
        for i in range(n):
            a = -math.pi * (0.1 + 0.8 * i / (n - 1))
            for k in range(6, L):
                x, y = int(cx + math.cos(a) * k), int(cy + math.sin(a) * k)
                if 0 <= x < W and 0 <= y < H: s.v[y][x] += 1.2 * (1 - k / L)
    def figure(s, x, y, cloak=RAMP[1]):  # a tiny wrapped figure, 3x7
        for dy, row in enumerate([".h.", "hhh", "ccc", "ccc", "ccc", "c.c", "c.c"]):
            for dx, ch in enumerate(row):
                if ch != ".": s.top[y + dy][x + dx] = RAMP[2] if ch == "h" else cloak
    def render(s):
        img = Image.new("RGB", (W, H)); px = img.load()
        for y in range(H):
            for x in range(W):
                if s.top[y][x]: px[x, y] = s.top[y][x]; continue
                v = s.v[y][x] + BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5
                px[x, y] = RAMP[max(0, min(8, round(v)))]
        return img

def scenes(S):
    side = S["side"]; out = {}
    # 1 · crash: a Lembo slams into a canyon wall, dust and debris
    c = Scene(3); c.sky(7.4, 5.8); c.band(95, 4, 0.6, 5.2, 0.01); c.dunes(118, 5.4)
    for x in range(230, W):                                                   # cliff on the right
        for y in range(0, H): c.v[y][x] = 2.0 + 0.8 * noise(y * 3, 4) + (1.2 if (x + y // 3) % 9 == 0 else 0)
    c.dust(214, 112, 46, 26); c.ship(side["SKIFF"], 120, 70, 3); c.sparks(226, 108, 26, 50)
    out["event-crash"] = c
    # 2 · ram: two hulls slam together, sparks between them
    r = Scene(5); r.sky(7.6, 6.0); r.mesa(20, 90, 70, 100, 3.4); r.mesa(230, 300, 76, 100, 3.0); r.dunes(100, 5.6)
    r.ship(side["HAULER"], 30, 44, 3); r.ship(side["DREAD"], 170, 52, 3, flip=True); r.sparks(160, 96, 30, 70); r.dust(160, 118, 60, 14)
    out["event-ram"] = r
    # 3 · sandstorm: the horizon gone, a dark hull pushing through streaks
    t = Scene(7); t.sky(5.2, 4.2); t.band(110, 5, 0.4, 4.0, 0.01); t.ship(side["DREAD"], 110, 46, 3); t.streaks(420, 6.8)
    for y in range(H):
        for x in range(W): t.v[y][x] = t.v[y][x] * 0.75 + 1.2
    out["event-sandstorm"] = t
    # 4 · relic: a gilded hide glowing on a dune, light rays, a ship far behind
    q = Scene(9); q.sky(7.0, 5.2); q.mesa(30, 110, 60, 96, 3.6); q.mesa(210, 290, 66, 96, 3.2); q.dunes(96, 5.0)
    q.glow(160, 120, 40, 2.4); q.rays(160, 120); q.ship(side["SKIFF"], 236, 74, 1)
    for y in range(116, 124):
        for x in range(150, 171):
            if abs(x - 160) + abs(y - 120) * 2 < 11: q.top[y][x] = (232, 196, 96) if (x + y) % 3 else (250, 230, 160)
    q.figure(140, 112); q.figure(176, 113)
    out["event-relic"] = q
    # 5 · fire in the engines: a Trem burning, smoke leaning downwind
    f = Scene(11); f.sky(7.4, 5.6); f.band(92, 6, 0.5, 4.8, 0.012); f.dunes(118, 5.2)
    f.smoke(150, 70, 66); f.ship(side["DREAD"], 96, 44, 3); f.fire(150, 92, 16, 30); f.fire(126, 96, 8, 16)
    out["event-fire"] = f
    # 6 · victory: a ship heading for the low sun, a long shadow
    v = Scene(13); v.sky(7.8, 5.0, sun=(240, 70), sunr=34); v.mesa(0, 70, 74, 92, 2.6); v.band(92, 2, 0.3, 4.6, 0.01); v.dunes(104, 5.0)
    v.ship(side["SKIFF"], 120, 60, 2)
    for x in range(110, 190): v.v[132 + (x - 110) // 20][x] = 2.4                  # long shadow
    out["event-victory"] = v
    # 7 · ship lost: a broken hull half buried, smoke and a crew on the dune
    l = Scene(15); l.sky(6.8, 4.6); l.band(98, 4, 0.5, 4.4, 0.01); l.dunes(112, 4.8)
    rows = side["HAULER"][:20]; l.ship(rows, 60, 66, 3); l.dunes(118, 4.6); l.smoke(120, 74, 70)
    for i, x in enumerate((210, 222, 234)): l.figure(x, 108 - i)
    out["event-lost"] = l
    return out

if __name__ == "__main__":
    S = json.load(open(sys.argv[1])); dst = sys.argv[2]
    for k, sc in scenes(S).items():
        im = sc.render(); im.save(os.path.join(dst, k + ".png"))
        im.resize((W * 3, H * 3), Image.NEAREST).save(os.path.join(dst, k + "@3x.png")); print(k)
