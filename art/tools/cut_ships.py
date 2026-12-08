"""Cut the per-ship moment sheets (sheets V1-V4: <SHIP>-moving.jpg, <SHIP>-fighting.jpg, 2 x 4 landscape panels) into panels.
The frames are washed over, so the panels are found as the painted areas: rows and columns where most pixels are not paper.
Usage: python3 art/tools/cut_ships.py art/sketches/ships art/sketches/ships/cut\nThen: python3 art/tools/pixelate.py art/sketches/ships/cut art/drafts/plates and embed_plates.py."""
import os, sys
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
NAMES = {"moving": ["boost", "overshoot", "drift", "spinout", "dune", "scree", "shutdown", "crash"],
         "fighting": ["lockon", "fire", "hit", "miss", "crippled", "stunned", "ram", "fireaboard"]}
def _unused(on, minlen):
    out, s = [], None
    for i, v in enumerate(list(on) + [False]):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s >= minlen: out.append((s, i))
            s = None
    return out
def lines(prof, thr=0.5, thick=8):
    g = []
    for i, v in enumerate(prof):
        if v > thr:
            if g and i - g[-1][1] <= 4: g[-1][1] = i
            else: g.append([i, i])
    return [(a, b) for a, b in g if b - a <= thick]           # thin dark lines only (not dark paint)
def pairs(ls, lo, hi):
    out = []
    for a in ls:
        for b in ls:
            if lo <= b[0] - a[1] <= hi: out.append((a[1], b[0])); break
    keep = []                                                   # no overlaps: a frame's bottom is not the next one's top
    for p in sorted(out):
        if not keep or p[0] > keep[-1][1] + 30: keep.append(p)
    return keep
for f in sorted(os.listdir(src)):
    if "-" not in f or not f.endswith(".jpg") or f.startswith("toma"): continue
    ship, kind = f[:-4].split("-")
    g = np.asarray(Image.open(os.path.join(src, f)).convert("L")).astype(int); H, W = g.shape
    dark = g < 100
    rows = pairs(lines(dark[:, 120:800].mean(1)), 380, 500)            # frame tops and bottoms, read in the left column
    band = dark[rows[0][0] + 5:rows[0][1] - 5] if rows else dark
    cols = pairs(lines(band.mean(0)), 650, 820)                          # frame sides, read in the first row
    boxes = [(x0, y0, x1, y1) for y0, y1 in rows for x0, x1 in cols]
    print(f, len(rows), "rows", len(cols), "cols", "" if len(boxes) == 8 else (rows, cols))
    if len(boxes) != 8: continue
    im = Image.open(os.path.join(src, f)).convert("RGB")
    for (x0, y0, x1, y1), n in zip(boxes, NAMES[kind]):
        p = im.crop((x0 + 10, y0 + 10, x1 - 10, y1 - 10)); p = p.resize((1200, round(1200 * p.height / p.width)), Image.LANCZOS)
        key = {"crash": "event-crash", "ram": "event-ram", "fireaboard": "event-fire"}.get(n, "moment-" + n)   # the plate keys the game uses
        p.save(os.path.join(dst, f"{key}-{ship}.jpg"), quality=88)
