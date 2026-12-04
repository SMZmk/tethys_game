"""Layout sheets for drawing the UI: where the window, the screens and the console go, on a pixel grid.

Usage: python3 art/tools/layout_sheets.py <out dir>
Desktop: 1280 x 800 in 16 px cells (80 x 50). Phone: 390 x 844 in 13 px cells (30 x 65; the line marks
the first screen, below it the page scrolls). Each zone: x, y, w, h in cells, kind, label, note.
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

KIND = {"glass": ((236, 214, 172), (106, 76, 46)), "screen": ((10, 40, 20), (90, 200, 120)),
        "console": ((74, 52, 33), (224, 184, 112)), "lamp": ((90, 70, 20), (255, 210, 90)), "wall": ((30, 22, 14), (90, 70, 46))}
DESK = [
    (0, 0, 80, 3, "wall", "HEADER: title plate - turn track - YOUR TURN lamp", ""),
    (1, 4, 19, 17, "screen", "CHRONICLE", "picture 19x10 on top, story text below"),
    (1, 22, 19, 13, "screen", "LOG / TERMINAL", "rolls and events, > prompt"),
    (1, 36, 19, 13, "screen", "CAMERA FEED", "bridge / rear / engines / transmitter"),
    (23, 4, 34, 34, "glass", "PORTHOLE (the map)", "round glass, diameter 34 cells = 544 px; ring around it"),
    (21, 39, 38, 10, "console", "COMMAND CONSOLE", "NAV ATK ENG buttons, speed and side, confirm; min 3 rows of 44 px buttons"),
    (51, 33, 7, 5, "screen", "ROLL", "d20, PASS/FAIL"),
    (60, 4, 19, 5, "screen", "HULL BAR", "yellow light tube"),
    (60, 10, 12, 7, "screen", "SYSTEMS", "E B D W: 3 LEDs each"),
    (73, 10, 6, 7, "screen", "RADAR", "round"),
    (60, 18, 6, 4, "screen", "POWER", ""),
    (67, 18, 6, 4, "screen", "PARTS", ""),
    (74, 18, 5, 4, "lamp", "ALARM", "bulb"),
    (60, 23, 19, 18, "screen", "CREW (4 small screens)", "portrait 3x3, order text, voice-pipe button"),
    (60, 42, 19, 7, "screen", "ENEMY: P2 status", "hull, systems, crew states (compact)"),
]
PHONE = [
    (0, 0, 30, 4, "wall", "HEADER", "title - YOUR TURN"),
    (1, 5, 28, 28, "glass", "PORTHOLE (the map)", "diameter 28 cells = 364 px"),
    (1, 34, 9, 6, "screen", "HULL", ""), (10, 34, 10, 6, "screen", "SYSTEMS", ""), (20, 34, 9, 6, "screen", "ROLL", ""),
    (1, 41, 28, 15, "console", "COMMAND CONSOLE", "buttons min 44 px (4 cells) high"),
    (1, 41, 9, 6, "screen", "CAM", ""),
    (1, 57, 28, 8, "screen", "CHRONICLE (picture + text)", "continues below"),
    (1, 66, 28, 12, "screen", "CREW + ENEMY", "below the fold"),
    (1, 79, 28, 7, "screen", "LOG", ""),
]


def sheet(zones, cols, rows, cell, fold, title, path):
    S = 2
    W, H = cols * cell * S, rows * cell * S + 60 * S
    im = Image.new("RGB", (W, H), (20, 13, 8)); d = ImageDraw.Draw(im)
    try:
        f = ImageFont.load_default(size=11 * S); fs = ImageFont.load_default(size=8 * S)
    except TypeError:
        f = fs = ImageFont.load_default()
    for x0, y0, w, h, k, lab, note in zones:
        fill, line = KIND[k]
        box = (x0 * cell * S, y0 * cell * S, (x0 + w) * cell * S - 1, (y0 + h) * cell * S - 1)
        if k == "glass":
            d.rectangle(box, fill=(20, 13, 8)); d.ellipse(box, fill=fill, outline=(181, 135, 80), width=6 * S)
        else:
            d.rectangle(box, fill=fill, outline=line, width=2 * S)
        d.text((box[0] + 6 * S, box[1] + 4 * S), lab, fill=line if k != "glass" else (46, 32, 21), font=f)
        if note: d.text((box[0] + 6 * S, box[1] + 18 * S), note, fill=(200, 200, 180) if k != "glass" else (74, 52, 33), font=fs)
    for x in range(0, W, cell * S): d.line([(x, 0), (x, rows * cell * S)], fill=(60, 48, 34), width=1)
    for y in range(0, rows * cell * S, cell * S): d.line([(0, y), (W, y)], fill=(60, 48, 34), width=1)
    if fold:
        y = fold * S; d.line([(0, y), (W, y)], fill=(255, 80, 60), width=2 * S); d.text((6 * S, y + 3 * S), "end of the first screen", fill=(255, 120, 100), font=fs)
    d.text((8 * S, rows * cell * S + 10 * S), title, fill=(236, 214, 172), font=f)
    d.text((8 * S, rows * cell * S + 30 * S), "glass = transparent, map behind  |  green = screen (leave empty, dark)  |  bronze = console  |  1 cell = %d px" % cell, fill=(168, 144, 108), font=fs)
    im.save(path)


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    sheet(DESK, 80, 50, 16, None, "DESKTOP 1280 x 800 - everything on one screen", os.path.join(out, "layout-desktop.png"))
    sheet(PHONE, 30, 86, 13, 844, "PHONE 390 x 844 - the page scrolls below the red line", os.path.join(out, "layout-phone.png"))
