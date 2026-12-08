"""Cuts sheet S (the delve console: frame, 8-bit chamber map, sensor, wave strips) into one picture per piece.
Usage: python3 art/tools/console_cut.py art/sketches/console art/sketches/instruments/cut
Then run instruments.py, which removes the paper and builds web/instart.js."""
import os, sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
def cut(sheet, boxes):
    im = Image.open(os.path.join(src, sheet + ".jpg")).convert("RGB")
    for k, b in boxes.items(): im.crop(b).save(os.path.join(dst, k + ".png"))
cut("frame", {"dcon-top": (48, 46, 721, 280), "dcon-mid": (48, 318, 721, 493), "dcon-bot": (48, 531, 721, 708), "dcon-bezel": (266, 746, 503, 978)})
mp = ["ship", "shaft", "dark", "here", "found", "hurt", "gone", "vault", "vault-open", "sand"]
cut("map", {"map-" + k: (x0 + 8, y0 + 8, x0 + 176, y0 + 176) for i, k in enumerate(mp) for x0, y0 in [(20 + 200 * (i % 5), 92 + 205 * (i // 5))]})
sn = ["sens-0", "sens-1", "sens-2", "sens-3", "sens-4", "sens-ping-a", "sens-ping-b", "sens-fizz-a", "sens-fizz-b"]
cut("sensor", {k: (x0 + 20, y0 + 20, x0 + 280, y0 + 280) for i, k in enumerate(sn) for x0, y0 in [(40 + 322 * (i % 3), 40 + 322 * (i // 3))]})
wv = ["calm", "peaks", "pulse", "noise"]
cut("waves", {f"wave-{k}-{ab}": (x0 + 8, y0 + 8, x0 + 324, y0 + y1 - 8) for i, k in enumerate(wv) for j, ab in enumerate("ab")
              for x0, (y0, y1) in [(40 + 355 * j, [(40, 210), (283, 210), (523, 222), (765, 222)][i])]})
