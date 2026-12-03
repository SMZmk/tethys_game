"""Pilot drafts: ship sprites (side view + top-down) and crew portraits, in the game's sprite format.

The drafts follow the ink sketches in art/sketches. Sprites are character grids, the same format as
SHIP_ART / SHIP_SIDE / PORTRAITS in web/ui.js, so a chosen draft can be pasted into the game.
Usage: python3 art/tools/drafts.py <output dir>   (writes sprites.json, ships.png, crew.png)
"""
import json, re, sys
from PIL import Image, ImageDraw

class Grid:
    def __init__(s, w, h): s.w, s.h, s.g = w, h, [["."] * w for _ in range(h)]
    def put(s, x, y, ch):
        if 0 <= x < s.w and 0 <= y < s.h: s.g[y][x] = ch
    def rect(s, x0, y0, x1, y1, ch):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.put(x, y, ch)
    def line(s, x0, y0, x1, y1, ch, thick=1):
        n = int(round(max(abs(x1 - x0), abs(y1 - y0), 1)))
        for i in range(n + 1):
            x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
            for t in range(thick): s.put(x, y + t, ch)
    def ellipse(s, cx, cy, rx, ry, ch):
        for y in range(s.h):
            for x in range(s.w):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1: s.put(x, y, ch)
    def outline(s, keep="Kky"):
        """Dark outline around every shape, like the current sprites."""
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.g[y][x] != ".": continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    X, Y = x + dx, y + dy
                    if 0 <= X < s.w and 0 <= Y < s.h and s.g[Y][X] not in ".o" + keep: add.append((x, y)); break
        for x, y in add: s.g[y][x] = "o"
        return s
    def rows(s): return ["".join(r) for r in s.g]

# ---------------------------------------------------------------- side views (bow to the right)
def lembo_side():
    # sketch "lembo-repair": catamaran, patchwork sail on one mast, cabin with antennas, long gun boom forward
    g = Grid(36, 24)
    g.rect(3, 16, 29, 16, "A"); g.rect(4, 17, 28, 17, "s"); g.put(30, 16, "A"); g.put(31, 15, "A")   # near hull, pointed bow
    g.rect(6, 13, 27, 15, "w"); g.rect(6, 15, 27, 15, "t")                                                   # deck
    g.rect(18, 9, 25, 12, "m"); g.put(20, 10, "c"); g.put(22, 10, "c"); g.put(24, 10, "c")                  # cabin
    g.line(23, 8, 23, 5, "m"); g.line(25, 8, 26, 6, "m")                                                     # antennas
    g.line(12, 1, 12, 13, "d")                                                                               # mast
    for y in range(2, 12):                                                                                   # patchwork sail
        for x in range(13, min(13 + (y - 1), 21)):
            g.put(x, y, "r" if ((x // 3) + (y // 3)) % 2 else "S")
    g.line(26, 12, 34, 11, "m"); g.put(35, 11, "x")                                                          # gun boom
    g.rect(7, 18, 9, 18, "m"); g.rect(23, 18, 25, 18, "m"); g.rect(5, 19, 29, 19, "K")                       # struts, ski
    g.put(29, 15, "E")
    g.outline()
    for x in range(0, 6): g.put(x, 20, "y" if x % 2 else ".")                                                 # sand spray
    return g.rows()

def hulk_side():
    # sketch "bazaar": a great cylinder tank on skids, gun turret on top, tattered sail, cargo crane
    g = Grid(38, 28)
    g.ellipse(18, 17, 14, 6, "A")
    for y in range(19, 24):
        for x in range(38):
            if g.g[y][x] == "A": g.g[y][x] = "s"
    for x in (10, 18, 26): g.line(x, 12, x, 22, "m")                                                         # tank rings
    g.line(21, 12, 21, 22, "d"); [g.put(21, y, "m") for y in range(13, 23, 2)]                                # ladder
    g.rect(9, 8, 14, 10, "m"); g.line(14, 8, 21, 6, "m"); g.put(22, 6, "x")                                  # turret, barrel
    g.line(24, 1, 24, 11, "d")                                                                               # mast
    for y in range(2, 8):                                                                                    # tattered sail
        for x in range(25, 31 - (y % 3 == 0)): g.put(x, y, "S" if y % 2 else "r")
    g.line(28, 11, 35, 4, "d"); g.line(35, 4, 35, 8, "m"); g.put(35, 9, "x")                                  # crane + hook
    g.rect(6, 24, 30, 24, "K"); g.put(8, 23, "m"); g.put(28, 23, "m")                                        # skids
    g.put(31, 16, "E")
    g.outline()
    return g.rows()

def trem_side():
    # sketches "deck-battle", "ruins-gorge", "salvage-wreck": a hub hull with tall sails and long
    # outrigger blades sweeping down to skis, like oars frozen mid-stroke; a gun at the bow
    g = Grid(38, 26)
    g.rect(12, 14, 25, 16, "w"); g.rect(12, 17, 25, 17, "A")                                                  # hub hull
    g.ellipse(18, 12, 3, 2, "m")                                                                             # mast hub
    g.line(18, 1, 18, 11, "d")
    for y in range(2, 13):                                                                                   # two lateen sails
        for x in range(18 - (y - 1) // 1, 18):
            if x >= 9: g.put(x, y, "S" if y % 3 else "r")
        for x in range(19, 19 + (y - 2) * 3 // 4):
            if x <= 26: g.put(x, y, "S" if y % 3 else "r")
    g.line(12, 17, 2, 22, "A", 1); g.line(25, 17, 35, 22, "A", 1)                                            # outrigger blades
    g.line(1, 23, 8, 23, "K"); g.line(30, 23, 37, 23, "K")                                                   # skis
    g.line(24, 13, 32, 12, "m"); g.put(33, 12, "x")                                                          # bow gun
    g.put(25, 15, "E")
    g.outline()
    return g.rows()

# ---------------------------------------------------------------- top-down (bow up)
def lembo_top():
    g = Grid(13, 15)
    for x in (2, 9):
        g.rect(x, 2, x + 1, 13, "A"); g.put(x, 1, "A")
    g.rect(4, 5, 8, 11, "w"); g.rect(5, 7, 7, 9, "m"); g.put(6, 8, "c")
    g.line(6, 3, 6, 10, "S"); g.line(5, 4, 7, 4, "S"); g.put(6, 1, "m")                                       # sail + gun tip
    g.put(2, 2, "E"); g.put(10, 2, "E")
    return g.outline().rows()

def hulk_top():
    g = Grid(16, 22)
    g.ellipse(7.5, 11, 4.5, 10, "A"); g.rect(4, 4, 11, 18, "A")
    for y in (6, 11, 16): g.line(4, y, 11, y, "m")
    g.ellipse(7.5, 7, 2, 2, "m"); g.line(7, 1, 7, 5, "m"); g.line(8, 1, 8, 5, "m")                            # turret + barrel
    g.rect(1, 5, 1, 17, "K"); g.rect(14, 5, 14, 17, "K")                                                     # skids
    g.put(8, 14, "S"); g.put(7, 14, "S"); g.put(6, 13, "S")
    g.put(4, 3, "E"); g.put(11, 3, "E")
    return g.outline().rows()

def trem_top():
    g = Grid(20, 20)
    for (x1, y1) in ((1, 3), (18, 3), (1, 17), (18, 17)):                                                     # four blades
        g.line(9.5, 10, x1, y1, "A")
        g.rect(x1 - 1 if x1 > 9 else x1, y1, x1 if x1 > 9 else x1 + 1, y1, "K")
    g.rect(7, 6, 12, 14, "w"); g.ellipse(9.5, 10, 2, 2, "m")
    g.line(9, 1, 9, 5, "m"); g.line(10, 1, 10, 5, "m")                                                       # bow gun
    g.line(6, 8, 13, 12, "S"); g.line(6, 12, 13, 8, "S")                                                     # crossed sails
    g.put(7, 6, "E"); g.put(12, 6, "E")
    return g.outline().rows()

# ---------------------------------------------------------------- crew portraits (16x16), the sketches' look
CREW = {
 # Mirdun: respirator helm and goggles; a brow-plated scavenger
 "M_respirator": ["....hhhhhhhh....", "...hhhhhhhhhh...", "..hhHHHHHHHHhh..", "..hmmmmmmmmmmh..", "..hmGGmmmmGGmh..",
                  "..hmGGmssmGGmh..", "..hhmmsssmmmhh..", "...hssssssssh...", "...hsmmmmmmsh...", "...hmkmmmmkmh...",
                  "....mmmggmmm....", ".....mmmmmm.....", "..uuuuummuuuuu..", ".umUUuuuuuuUUmu.", "uumuuuuuuuuuumuu", "uuuuuuuuuuuuuuuu"],
 "M_plated":     [".....hhhhhh.....", "...hhhhhhhhhh...", "..hhmmmmmmmmhh..", "..hmkmmmmmmkmh..", "..hhssssssssh h.",
                  "..hseesssseesh..", "..hssssnnsssh...", "..hsssssssssh...", "..haaaaaaaaaah..", "...aaaaaaaaaa...",
                  "....aaaaaaaa....", ".....ssssss.....", "..mmuuuuuuuumm..", ".mmmUuuuuuuUmmm.", "uuuuuuuuuuuuuuuu", "uuuuuuuuuuuuuuuu"],
 # Vesti: hooded traveller with a veil; turbaned elder with beard
 "V_veil":       ["....uuuuuuuu....", "...uuuuuuuuuu...", "..uuuUUUUUUuuu..", "..uuUnnnnnnUuu..", "..uuneesseenuu..",
                  "..uunsssssssuu..", "..uuaaaaaaaauu..", "..uuaaaaaaaauu..", "..uuuaaaaaauuu..", "..uuuuaaaauuuu..",
                  "..uuuuuuuuuuuu..", "...uuuuuuuuuu...", "..uuuuuwwuuuuu..", ".uuUUuuwwuuUUuu.", "uuuuuuuuuuuuuuuu", "uuuuuuuuuuuuuuuu"],
 "V_turban":     ["....hhhhhhhh....", "...hhHhhhhHhh...", "..hhhhHhhhhHhh..", "..hHhhhhHhhhhh..", "...ssssssssss...",
                  "...sseesseess...", "...sssssnssss...", "...swwwwwwwws...", "...wwwggggwww...", "....wwwwwwww....",
                  ".....wwwwww.....", "......wwww......", "..uuuuuaauuuuu..", ".uuuUUuaauUUuuu.", "uuuuuuuuuuuuuuuu", "uuuuuuuuuuuuuuuu"],
 # Yol: wind-hood with goggles pushed up and a scarf mask; scout wrapped to the eyes, with mouth-amp
 "Y_goggles":    ["....hhhhhhhh....", "...hhhhhhhhhh...", "..hhmGGmmGGmhh..", "..hhmmmmmmmmhh..", "..hhssssssssh h.",
                  "..hhseesseesh h.", "..hhssssnssshh..", "..haaaaaaaaaah..", "..aaaaaaaaaaaa.a", "...aaaaaaaaaa..a",
                  "....aaaaaaaa..a.", ".....ssssss.....", "..uuuuuuuuuuuu..", ".uuUUuuuuuuUUuu.", "uuuuuuuuuuuuuuuu", "uuuuuuuuuuuuuuuu"],
 "Y_wrapped":    ["....uuuuuuuu....", "...uuuuuuuuuu...", "..uuuuuuuuuuuu..", "..uuuuuuuuuuuu..", "..uuneenneenuu..",
                  "..uuuuuuuuuuuu..", "..uuuuummuuuuu..", "..uuuumGGmuuuu..", "..uuuuummuuuuu..", "..uuuuuuuuuuuu..",
                  "..uUuuuuuuuuUu..", "...uuuuuuuuuu...", "..uuuuuuuuuuuu..", ".uuUUuuuuuuUUuu.", "uuuuuuuuuuuuuuuu", "uuuuuuuuuuuuuuuu"],
}
CREW = {k: [r.replace(" ", "h") for r in v] for k, v in CREW.items()}

# ---------------------------------------------------------------- rendering
def hexc(h): n = int(h[1:], 16); return (n >> 16, n >> 8 & 255, n & 255)
def shade(c, a): return tuple(max(0, min(255, round(v * (1 + a)))) for v in c)
SHIP_PAL = {"o": (18, 14, 24), "A": hexc("#ffcf4a"), "s": shade(hexc("#ffcf4a"), -.45), "c": (127, 232, 255), "m": (138, 144, 156),
            "d": (90, 58, 36), "w": (168, 134, 90), "t": (58, 48, 40), "g": (192, 138, 64), "G": (160, 240, 255), "K": (90, 90, 102),
            "x": (42, 38, 34), "y": (232, 208, 160), "E": (239, 228, 200), "S": (236, 220, 180), "r": (168, 150, 118), "F": (226, 194, 122)}
def render(rows, pal, scale, bg=None):
    w, h = len(rows[0]), len(rows)
    im = Image.new("RGB", (w * scale, h * scale), bg or (20, 13, 8)); d = ImageDraw.Draw(im)
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in pal: d.rectangle([x * scale, y * scale, x * scale + scale - 1, y * scale + scale - 1], fill=pal[ch])
    return im

if __name__ == "__main__":
    out = sys.argv[1]
    ui = open("web/ui.js").read()
    cur_top = json.loads(re.search(r"const SHIP_ART=(\{.*?\});", ui).group(1))
    cur_side = json.loads(re.search(r"const SHIP_SIDE=(\{.*?\});", ui).group(1))
    drafts = {"SKIFF": (lembo_side(), lembo_top(), "Lembo"), "HAULER": (hulk_side(), hulk_top(), "Hulk"), "DREAD": (trem_side(), trem_top(), "Trem")}
    json.dump({"side": {k: v[0] for k, v in drafts.items()}, "top": {k: v[1] for k, v in drafts.items()}, "crew": CREW}, open(out + "/sprites.json", "w"), indent=1)
    # ships sheet: per ship, today (side, top) and draft (side, top)
    sheet = Image.new("RGB", (1500, 3 * 300 + 40), (20, 13, 8)); d = ImageDraw.Draw(sheet)
    d.text((20, 10), "TODAY", fill=(181, 129, 63)); d.text((760, 10), "PILOT DRAFT (from the sketches)", fill=(111, 191, 164))
    for i, (k, (side, top, name)) in enumerate(drafts.items()):
        y = 40 + i * 300
        d.text((20, y), name.upper(), fill=(240, 226, 196))
        sheet.paste(render(cur_side[k], SHIP_PAL, 8), (20, y + 20)); sheet.paste(render(cur_top[k], SHIP_PAL, 8), (330, y + 20))
        sheet.paste(render(side, SHIP_PAL, 8), (760, y + 20)); sheet.paste(render(top, SHIP_PAL, 8), (1080, y + 20))
    sheet.save(out + "/ships.png")
    # crew sheet
    pals = {"M": ["#c08a68", "#7a3a1c", "#3a2418", "#c4622c"], "V": ["#d0a080", "#d8c8a0", "#7a4a2a", "#3fb0a0"], "Y": ["#c89070", "#c8a878", "#d4b878", "#e2c27a"]}
    crew = Image.new("RGB", (6 * 150 + 20, 230), (20, 13, 8)); d = ImageDraw.Draw(crew)
    for i, (k, rows) in enumerate(CREW.items()):
        skin, head, cloth, acc = [hexc(c) for c in pals[k[0]]]
        m = {"s": skin, "n": shade(skin, -.18), "e": (16, 16, 24), "h": head, "H": shade(head, -.35), "u": cloth, "U": shade(cloth, -.35),
             "a": acc, "g": (12, 12, 18), "G": (232, 244, 255), "m": (154, 160, 168), "i": (240, 240, 248), "k": (138, 138, 144), "w": (240, 226, 196)}
        crew.paste(render(rows, m, 8, (26, 18, 12)), (20 + i * 150, 20)); d.text((20 + i * 150, 160), k, fill=(240, 226, 196))
    crew.save(out + "/crew.png")
    print("ok")
