"""Cut the crew and moment sheets into single panels (boxes read off the frame lines, see cut_panels.py).

Usage: python3 art/tools/cut_sheets.py <upload dir> <out dir>
Every sheet is a grid of two columns; each row is (top, bottom) in pixels of the original sheet.
"""
import os, sys
from PIL import Image

COLS = {1792: ((85, 876), (930, 1723)), 1856: ((87, 906), (962, 1783))}
SHEETS = {
    "315cf217": ([(124, 856), (976, 1677), (1794, 2353)], "portrait", ["WINDCAPT", "STORMCAPT", "ACE", "DRIFTER", "SPOTTER", "JAMMER"]),
    "49da4b7a": ([(124, 770), (876, 1548), (1652, 2355)], "portrait", ["CAPTAIN", "ELDER", "GUNNER", "BULWARK", "ECO", "MEDIC"]),
    "415269af": ([(120, 617), (719, 1206), (1315, 1793)], "portrait", ["IRONCAPT", "FORGE", "HARPOON", "MECHANIC", "TECH", "QM"]),
    "7067f765": ([(120, 734), (852, 1630), (1745, 2255)], "order", ["WINDCAPT", "STORMCAPT", "ACE", "DRIFTER", "SPOTTER", "JAMMER"]),
    "f3a90000": ([(124, 739), (862, 1495), (1629, 2260)], "order", ["CAPTAIN", "ELDER", "GUNNER", "BULWARK", "ECO", "MEDIC"]),
    "91e2a79e": ([(114, 596), (698, 1174), (1281, 1750)], "order", ["IRONCAPT", "FORGE", "HARPOON", "MECHANIC", "TECH", "QM"]),
    "5ff76488": ([(122, 617), (719, 1206), (1316, 1792), (1879, 2355)], "moment", ["horizon", "close", "hidden", "scree", "dune", "crippled", "stunned", "gate"]),
    # second moment sheet, redrawn (replaces cee9ea2e with the same layout and names)
    "90ed40bd": ([(122, 617), (719, 1206), (1315, 1793), (1879, 2355)], "moment", ["boost", "overshoot", "drift", "spinout", "lockon", "hit", "miss", "shutdown"]),
    # the ship's rooms
    "1bd9a54f": ([(124, 695), (823, 1542)], "room", ["bridge", "rear", "engines", "transmitter"]),
}
if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
    for sheet, (rows, kind, names) in SHEETS.items():
        im = Image.open(os.path.join(src, sheet + "-image.jpg")).convert("RGB")
        cols = COLS[im.width]
        for i, n in enumerate(names):
            (x0, x1), (y0, y1) = cols[i % 2], rows[i // 2]
            m = 22 if kind == "room" else 10                # the room panels have torn watercolour edges
            p = im.crop((x0 + m, y0 + m, x1 - m, y1 - m))
            p = p.resize((1200, round(1200 * p.height / p.width)), Image.LANCZOS)
            p.save(os.path.join(dst, f"{kind}-{n}.jpg"), quality=85)
        print(sheet, kind, len(names))
