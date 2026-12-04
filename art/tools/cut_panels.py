"""Find the framed panels on a storyboard sheet and cut them out in reading order.

Usage: python3 art/tools/cut_panels.py <sheet.jpg> <out dir> <name1,name2,...>
Frames are long dark horizontal lines; a panel is a top line paired with the next line below it that spans the
same columns. Panels are cut 8 px inside the frame and resized to 1200 px wide.
"""
import os, sys
from PIL import Image

def runs(px, W, y, dark=110, gap=6, minlen=0.25):
    """Dark horizontal runs on row y (small gaps bridged), as (x0, x1)."""
    out, start, miss = [], None, 0
    for x in range(W):
        if px[x, y] < dark:
            if start is None: start = x
            miss = 0; last = x
        elif start is not None:
            miss += 1
            if miss > gap:
                if last - start > W * minlen: out.append((start, last))
                start, miss = None, 0
    if start is not None and last - start > W * minlen: out.append((start, last))
    return out

def vertical_ok(px, x0, x1, y0, y1, dark=110, need=0.8):
    """Both side edges of a candidate frame are (mostly) dark lines."""
    def col_ok(xs):
        best = 0
        for x in xs:
            n = sum(1 for y in range(y0, y1) if px[x, y] < dark)
            best = max(best, n)
        return best >= need * (y1 - y0)
    return col_ok(range(max(0, x0 - 4), x0 + 8)) and col_ok(range(x1 - 8, x1 + 5))

def find_panels(path):
    im = Image.open(path).convert("L"); W, H = im.size; px = im.load()
    segs = []                                                    # (y, x0, x1), merged over neighbouring rows
    for y in range(H):
        for x0, x1 in runs(px, W, y):
            for s in segs:
                if y - s[0][-1] <= 3 and abs(s[1] - x0) < 25 and abs(s[2] - x1) < 25:
                    s[0].append(y); break
            else: segs.append([[y], x0, x1])
    lines = sorted((s[0][0], s[0][-1], s[1], s[2]) for s in segs)
    panels = []
    for ya0, ya1, xa0, xa1 in lines:                            # each line as a possible top edge
        if any(p[0] - 40 < xa0 < p[2] and p[1] - 5 <= ya1 <= p[3] + 5 for p in panels): continue
        for yb0, yb1, xb0, xb1 in lines:                        # the nearest framed bottom edge below it
            if yb0 - ya1 < 150 or abs(xa0 - xb0) > 40 or abs(xa1 - xb1) > 40: continue
            x0, x1 = max(xa0, xb0), min(xa1, xb1)
            if vertical_ok(px, x0, x1, ya1 + 5, yb0 - 5):
                panels.append((x0, ya1, x1, yb0)); break
    panels.sort(key=lambda b: (round(b[1] / 150), b[0]))       # rows, then left to right
    return panels

if __name__ == "__main__":
    path, dst, names = sys.argv[1], sys.argv[2], sys.argv[3].split(",")
    ps = find_panels(path)
    print(os.path.basename(path), len(ps), "panels for", len(names), "names")
    if len(ps) != len(names): print("  boxes:", ps); sys.exit(1)
    im = Image.open(path).convert("RGB")
    for (x0, y0, x1, y1), n in zip(ps, names):
        p = im.crop((x0 + 8, y0 + 8, x1 - 8, y1 - 8))
        p = p.resize((1200, round(1200 * p.height / p.width)), Image.LANCZOS)
        p.save(os.path.join(dst, n + ".jpg"), quality=85)
