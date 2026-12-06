"""Pixel plates for the delve: the inside of an old-world wreck, chamber by chamber, and its three hazards.

Composed in code in the plates' sepia ramp and Bayer dither (like scenes.py), lit by the crew's lanterns and the
light falling through the breach. Six chambers (cargo hold, engine room, armoury, bridge, crew quarters, vault)
and three hazards (sand, live wires, the sentinel).
Usage: python3 art/tools/delve_plates.py art/sketches/delve art/drafts/delve
       python3 art/tools/delve.py art/drafts/delve web/delveart.js   (embeds every plate in art/drafts/delve)
"""
import base64, io, math, os, random, sys
from PIL import Image

RAMP = [(20, 13, 8), (46, 32, 21), (74, 52, 33), (106, 76, 46), (142, 102, 60),
        (181, 135, 80), (214, 176, 118), (236, 214, 172), (246, 236, 214)]
BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
FIRE = [(120, 40, 16), (196, 82, 28), (236, 148, 52), (250, 214, 120)]
GOLD = [(150, 104, 36), (210, 160, 60), (240, 206, 110), (252, 240, 190)]
W, H = 320, 163


class Room:
    """A value layer (material brightness), a light layer (lanterns, shafts) and a top layer of exact colours."""
    def __init__(s, seed):
        s.rnd = random.Random(seed)
        s.v = [[2.2] * W for _ in range(H)]
        s.L = [[0.46] * W for _ in range(H)]
        s.top = [[None] * W for _ in range(H)]

    # ---- materials
    def fill(s, x0, y0, x1, y1, val, grain=0.0):
        for y in range(max(0, int(y0)), min(H, int(y1))):
            for x in range(max(0, int(x0)), min(W, int(x1))):
                s.v[y][x] = val + (grain * (s.rnd.random() - 0.5) if grain else 0)

    def poly(s, pts, val, grain=0.0):
        ys = [p[1] for p in pts]
        for y in range(max(0, int(min(ys))), min(H, int(max(ys)) + 1)):
            xs = []
            for i in range(len(pts)):
                (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % len(pts)]
                if (y1 <= y < y2) or (y2 <= y < y1):
                    xs.append(x1 + (y - y1) * (x2 - x1) / (y2 - y1))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(max(0, int(a)), min(W, int(b) + 1)):
                    s.v[y][x] = val + (grain * (s.rnd.random() - 0.5) if grain else 0)

    def line(s, x0, y0, x1, y1, val, w=1, top=None):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            t = i / n; x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            for dy in range(w):
                for dx in range(w):
                    X, Y = int(x + dx - w // 2), int(y + dy - w // 2)
                    if 0 <= X < W and 0 <= Y < H:
                        if top: s.top[Y][X] = top
                        else: s.v[Y][X] = val

    def disc(s, cx, cy, r, val, ring=None):
        for y in range(max(0, int(cy - r)), min(H, int(cy + r) + 1)):
            for x in range(max(0, int(cx - r)), min(W, int(cx + r) + 1)):
                d = math.hypot(x - cx, y - cy)
                if d <= r and (ring is None or d >= r - ring): s.v[y][x] = val

    def hull(s, floor=138, ceil=18, ribs=True, tilt=0.06):
        """The shell: curved ceiling plates, ribs, a sloping deck half drowned in sand."""
        for y in range(H):
            for x in range(W):
                s.v[y][x] = 1.6 + 0.5 * math.sin(x * 0.05) + (0.5 if (y + int(x * tilt)) % 22 == 0 else 0)
        if ribs:
            for x in range(14, W, 46):
                s.fill(x, 0, x + 5, H, 2.6, 0.3); s.fill(x + 1, 0, x + 2, H, 3.4)
                for y in range(6, H, 14): s.v[y][x + 3] = 4.4                      # rivets
        s.fill(0, 0, W, ceil, 1.2, 0.3)
        for x in range(W):                                                       # deck, then the sand on it
            f = floor - int((x - W / 2) * tilt)
            for y in range(max(0, f), H): s.v[y][x] = 2.8 + (0.6 if (x // 9 + y // 3) % 5 == 0 else 0)
            d = f - 6 - int(10 * (0.5 + 0.5 * math.sin(x * 0.021 + 1.3)) * (x / W))
            for y in range(max(0, d), H): s.v[y][x] = 5.4 - 0.012 * (y - d) + 0.3 * math.sin(x * 0.4 + y * 0.9)

    def breach(s, x0, x1, depth=26):
        """A torn hole in the ceiling: daylight, a slope of sand pouring in under it."""
        for x in range(x0, x1):
            e = min(x - x0, x1 - x)
            h = int(min(depth, e * 1.4 + 3 + 3 * math.sin(x)))
            for y in range(0, h): s.v[y][x] = 7.6
            for y in range(h, min(H, h + 2)): s.v[y][x] = 3.0
        cx = (x0 + x1) // 2
        s.shaft(cx, 0, (x1 - x0) * 0.6, 1.5)

    # ---- light
    def glow(s, cx, cy, r, amt):
        for y in range(max(0, int(cy - r)), min(H, int(cy + r))):
            for x in range(max(0, int(cx - r)), min(W, int(cx + r))):
                d = math.hypot(x - cx, y - cy)
                if d < r: s.L[y][x] += amt * (1 - d / r) ** 1.6

    def shaft(s, cx, cy, w, amt, slope=0.35):
        for y in range(H):
            c = cx + (y - cy) * slope; half = w / 2 + y * 0.18
            for x in range(max(0, int(c - half)), min(W, int(c + half))):
                e = 1 - abs(x - c) / half
                s.L[y][x] += amt * e * (1 - y / H * 0.5)

    # ---- people and props (exact colours)
    def figure(s, x, y, lantern=True, face=1):
        """A wrapped scavenger (hood, goggles, scarf, pack), 2x scale, feet at y; rim-lit on the lantern side."""
        rows = ["..hhh...", ".hhhhh..", ".hgghh..", ".sssss..", "ccccccp.", "ccccccpp", "ccccccpp", "cccccc..",
                ".cccc...", ".cccc...", ".cc.cc..", ".cc.cc..", ".bb.bb.."]
        pal = {"h": RAMP[2], "g": RAMP[6], "s": RAMP[4], "c": RAMP[1], "p": RAMP[3], "b": RAMP[0]}
        y0 = y - len(rows) * 2
        for dy, row in enumerate(rows):
            r = row if face > 0 else row[::-1]
            for dx, ch in enumerate(r):
                if ch == ".": continue
                col = pal[ch]
                rim = (dx + 1 < len(r) and r[dx + 1] == ".") if face > 0 else (dx > 0 and r[dx - 1] == ".")
                for yy in range(2):
                    for xx in range(2):
                        X, Y = x + dx * 2 + xx, y0 + dy * 2 + yy
                        if 0 <= X < W and 0 <= Y < H:
                            s.top[Y][X] = RAMP[5] if (rim and ch == "c" and xx == (1 if face > 0 else 0)) else col
        if lantern:
            lx = x + (16 if face > 0 else -4)
            for dy in range(4):
                for dx in range(3):
                    if 0 <= y0 + 12 + dy < H and 0 <= lx + dx < W: s.top[y0 + 12 + dy][lx + dx] = FIRE[3] if dy else RAMP[1]
            s.glow(lx, y0 + 14, 90, 2.0)

    def sparks(s, cx, cy, r, n=30, seed=0):
        rnd = random.Random(seed)
        for _ in range(n):
            a = rnd.random() * 6.283; L = rnd.randrange(2, r)
            for k in range(L):
                x, y = int(cx + math.cos(a) * k), int(cy + math.sin(a) * k + k * k * 0.02)
                if 0 <= x < W and 0 <= y < H: s.top[y][x] = FIRE[3] if k < L * 0.5 else FIRE[2]
        s.glow(cx, cy, r * 2.4, 2.2)

    def render(s):
        img = Image.new("RGB", (W, H)); px = img.load()
        for y in range(H):
            for x in range(W):
                if s.top[y][x]: px[x, y] = s.top[y][x]; continue
                v = s.v[y][x] * min(1.25, s.L[y][x]) + BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5
                px[x, y] = RAMP[max(0, min(8, round(v)))]
        return img


def crate(R, x, y, w, h, val=4.2):
    R.fill(x, y, x + w, y + h, val, 0.25)
    for yy in range(y + 3, y + h, 5): R.fill(x, yy, x + w, yy + 1, val - 1.2)
    R.fill(x, y, x + w, y + 1, val + 1.0); R.fill(x, y, x + 1, y + h, val + 0.6); R.fill(x + w - 1, y, x + w, y + h, val - 1.4)
    R.line(x + 1, y + 1, x + w - 2, y + h - 2, val - 0.9); R.line(x + w - 2, y + 1, x + 1, y + h - 2, val - 0.9)


def cargo():
    R = Room(11); R.hull(floor=146)
    R.breach(188, 246)
    for (x, y, w, h) in [(30, 92, 34, 30), (64, 102, 26, 20), (34, 66, 28, 26), (96, 106, 30, 22), (232, 96, 36, 34), (268, 110, 30, 22), (240, 70, 26, 26)]:
        crate(R, x, y, w, h)
    R.poly([(150, 128), (196, 64), (238, 128)], 5.6, 0.6)                     # the sand cone under the breach
    R.figure(138, 126); R.figure(122, 128, lantern=False)
    return R


def engine():
    R = Room(13); R.hull(floor=144, ribs=False)
    for cx, cy, r in [(92, 74, 52), (232, 82, 44)]:                           # two great turbines
        R.disc(cx, cy, r, 3.6); R.disc(cx, cy, r, 4.8, ring=4); R.disc(cx, cy, r * 0.32, 2.2); R.disc(cx, cy, r * 0.32, 4.4, ring=2)
        for k in range(14):
            a = k / 14 * 6.283
            R.line(cx + math.cos(a) * r * 0.34, cy + math.sin(a) * r * 0.34, cx + math.cos(a + 0.5) * (r - 5), cy + math.sin(a + 0.5) * (r - 5), 2.6, 2)
    for y, v in [(10, 3.8), (17, 3.2)]:                                        # pipes along the ceiling
        R.fill(0, y, W, y + 5, v, 0.2); R.fill(0, y, W, y + 1, v + 1.2)
    for x in range(20, W, 64): R.fill(x, 8, x + 4, 24, 4.6)
    R.figure(160, 134); R.figure(176, 135, lantern=False, face=-1)
    return R


def armoury():
    R = Room(17); R.hull(floor=142)
    for rx in (24, 112, 200):                                                  # gun racks
        R.fill(rx, 30, rx + 76, 34, 4.0); R.fill(rx, 96, rx + 76, 100, 4.0)
        for k in range(8):
            x = rx + 6 + k * 9
            R.line(x, 36, x + 3, 94, 2.4, 2); R.line(x + 1, 40, x + 1, 46, 4.6); R.fill(x - 1, 84, x + 4, 94, 3.2)
    R.fill(110, 108, 226, 122, 3.4, 0.2); R.disc(124, 116, 9, 2.6); R.disc(124, 116, 9, 4.2, ring=2)   # a field gun on the deck
    R.line(130, 112, 226, 102, 3.8, 5)
    R.figure(62, 132); R.figure(246, 134, lantern=False, face=-1)
    R.glow(160, 20, 80, 0.4)
    return R


def bridge():
    R = Room(19); R.hull(floor=140, ribs=False)
    R.poly([(30, 14), (290, 14), (270, 70), (50, 70)], 6.2)                    # the long window, sand pressing on it
    for x in range(30, 290):
        d = 30 + int(14 * math.sin(x * 0.03) + 6 * math.sin(x * 0.11))
        for y in range(d, 70): s_ = R.v[y][x]; R.v[y][x] = 5.0 + 0.3 * math.sin(x * 0.5 + y) if s_ > 5.9 else s_
    for x in (50, 102, 154, 206, 258): R.line(x, 14, x - 4, 70, 2.0, 3)
    R.line(120, 20, 150, 52, 7.8); R.line(150, 52, 168, 46, 7.8); R.line(150, 52, 146, 66, 7.8)   # a crack
    R.shaft(160, 14, 220, 0.9, slope=0.05)
    R.fill(20, 84, 300, 104, 3.0, 0.2); R.fill(20, 84, 300, 86, 4.6)          # the console, dead screens on it
    for x in range(30, 290, 30):
        R.fill(x, 74, x + 22, 84, 1.4); R.line(x + 3, 76, x + 15, 82, 3.2)
    R.fill(150, 106, 170, 128, 2.2); R.fill(146, 98, 174, 108, 2.8)           # the helm chair
    R.figure(96, 132); R.figure(214, 131, lantern=False, face=-1)
    return R


def quarters():
    R = Room(23); R.hull(floor=144)
    for bx in (20, 92):                                                        # bunks
        for by in (40, 76, 112):
            R.fill(bx, by, bx + 60, by + 4, 4.2); R.fill(bx + 2, by - 6, bx + 58, by, 5.0, 0.5)
        R.fill(bx, 30, bx + 3, 120, 3.6); R.fill(bx + 57, 30, bx + 60, 120, 3.6)
    for lx in range(200, 300, 18):                                             # lockers, one hanging open
        R.fill(lx, 40, lx + 16, 122, 3.4, 0.2); R.fill(lx + 7, 70, lx + 9, 76, 5.2); R.fill(lx, 40, lx + 16, 41, 4.6)
    R.poly([(236, 40), (252, 40), (262, 46), (262, 118), (252, 122)], 2.6)
    R.fill(250, 82, 254, 88, 7.0)                                              # a photograph nobody can name
    R.line(170, 0, 170, 30, 3.0); R.disc(170, 33, 4, 4.8)
    R.figure(170, 134); R.figure(150, 135, lantern=False)
    return R


def vault():
    R = Room(29); R.hull(floor=146, ribs=False)
    cx, cy = 160, 76
    R.fill(70, 10, 250, 140, 2.6, 0.25)                                        # the vault wall
    R.disc(cx, cy, 60, 3.6); R.disc(cx, cy, 60, 5.0, ring=5); R.disc(cx, cy, 46, 4.2, ring=3)
    for k in range(16):
        a = k / 16 * 6.283; R.disc(cx + math.cos(a) * 53, cy + math.sin(a) * 53, 2, 6.4)
    for k in range(6):
        a = k / 6 * 6.283; R.line(cx, cy, cx + math.cos(a) * 40, cy + math.sin(a) * 40, 2.8, 4)
    R.disc(cx, cy, 10, 5.4)
    for y in range(18, 136):                                                   # the door stands open a crack: gold light
        for x in range(cx + 40, cx + 48):
            R.top[y][x] = GOLD[min(3, 1 + (x - cx - 40) // 3)]
    R.glow(cx + 44, cy, 120, 2.0)
    for i in range(9):
        a = -0.9 + i * 0.22
        for k in range(10, 120):
            x, y = int(cx + 46 + math.cos(a) * k), int(cy + math.sin(a) * k)
            if 0 <= x < W and 0 <= y < H and R.top[y][x] is None and k % 3: R.L[y][x] += 0.7 * (1 - k / 120)
    R.figure(244, 136, lantern=False, face=-1); R.figure(258, 137, face=-1)
    return R


def sand():
    R = Room(31); R.hull(floor=148)
    R.breach(100, 226, depth=40)
    for x in range(110, 216):                                                  # the ceiling gives way: sand pours down
        if math.sin(x * 0.7) + math.sin(x * 0.23) > -0.4:
            for y in range(30, H): R.v[y][x] = 6.2 + 0.6 * math.sin(y * 0.9 + x)
    for k in range(900):
        cx, cy = R.rnd.randrange(70, 260), R.rnd.randrange(30, 150); R.v[cy][cx] = 7.6
    R.poly([(60, 160), (163, 96), (270, 160)], 5.8, 0.8)
    for k in range(4): R.line(120 + k * 22, 30 + k * 7, 136 + k * 22, 60 + k * 9, 2.0, 4)   # falling plates
    R.figure(34, 148, face=-1); R.figure(276, 150, lantern=False); R.figure(292, 148)
    return R


def wires():
    R = Room(37); R.hull(floor=144)
    for k, (x0, x1, sag) in enumerate([(0, 140, 40), (60, 230, 54), (150, 320, 36), (20, 300, 70)]):   # cables hanging low
        for i in range(81):
            t = i / 80; x = x0 + (x1 - x0) * t; y = 16 + k * 6 + sag * 4 * t * (1 - t)
            R.line(x, y, x, y + 1, 4.4 if k % 2 else 3.6, 2)
    R.line(148, 50, 160, 104, 4.6, 2); R.line(196, 52, 184, 100, 4.6, 2)        # two torn loose
    R.sparks(160, 104, 16, 44, 3); R.sparks(184, 100, 12, 30, 5)
    R.figure(112, 134); R.figure(226, 133, lantern=False, face=-1)
    return R


def sentinel():
    R = Room(41); R.hull(floor=144)
    cx = 200
    R.fill(cx - 22, 30, cx + 22, 124, 3.2, 0.3); R.fill(cx - 22, 30, cx - 19, 124, 4.6)                                # the tall machine
    R.disc(cx, 34, 24, 3.4); R.disc(cx, 34, 24, 5.2, ring=2)
    R.fill(cx - 34, 70, cx - 22, 116, 3.6); R.fill(cx + 22, 70, cx + 34, 116, 3.0)
    R.fill(cx - 18, 124, cx - 6, 142, 3.0); R.fill(cx + 6, 124, cx + 18, 142, 3.0)
    for y in range(44, 120, 8): R.fill(cx - 20, y, cx + 20, y + 1, 3.2)
    for dy in range(-4, 5):                                                    # one eye, awake
        for dx in range(-6, 7):
            if dx * dx / 36 + dy * dy / 16 <= 1: R.top[34 + dy][cx + dx] = FIRE[3] if abs(dx) < 3 and abs(dy) < 2 else FIRE[1]
    R.glow(cx, 34, 90, 1.8)
    for k in range(3):                                                         # the beam, down at the crew
        R.line(cx - 6, 36 + k, 76, 116 + k, 0, 1, top=FIRE[2] if k == 1 else FIRE[1])
    R.sparks(76, 118, 10, 30, 9)
    R.figure(52, 134, lantern=False); R.figure(92, 135, face=-1)
    return R


# procedural plates for the rooms the storyboards do not cover (bridge, vault and the hazards now come from the
# second storyboard via delve_plates.py; their procedural versions are kept above but not rendered)
PLATES = {"delve-CARGO": cargo, "delve-ENGINE": engine, "delve-ARMOURY": armoury, "delve-QUARTERS": quarters}

if __name__ == "__main__":
    dst, js = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); out = []
    for k, f in PLATES.items():
        im = f().render(); im.save(os.path.join(dst, k + ".png"))
        im.resize((W * 3, H * 3), Image.NEAREST).save(os.path.join(dst, k + "@3x.png"))
    for fn in sorted(os.listdir(dst)):                       # with the converted storyboard panels (delve_plates.py)
        if not fn.endswith(".png") or "@" in fn: continue
        k = fn[:-4]; im = Image.open(os.path.join(dst, fn)).convert("RGB")
        q = im.quantize(colors=16, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        buf = io.BytesIO(); q.save(buf, "PNG", optimize=True)
        out.append(f'  "{k}":"data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}"')
        print(k, len(buf.getvalue()) // 1024, "KB")
    open(js, "w").write("// The delve: inside an old-world wreck, chamber by chamber (generated by art/tools/delve.py)\nconst DELVE_ART={\n" + ",\n".join(out) + "\n};\nif(typeof PLATES!==\"undefined\") Object.assign(PLATES,DELVE_ART);\n")
