"""Embeds the HUD backgrounds (art/drafts/hud: hud-desk.png, hud-phone-*.png, hud.json from hud.py) for the game.

Usage: python3 -I art/tools/embed_hud.py art/drafts/hud web/hud.js
Each picture is quantized to 48 colours and inlined as a data URL: HUD_IMG = {desk, phone-port, ...};
HUD_BOXES holds the porthole and the screen boxes.
"""
import base64, glob, io, json, os, sys
from PIL import Image


def url(path):
    im = Image.open(path).quantize(colors=48, method=Image.Quantize.FASTOCTREE)
    b = io.BytesIO(); im.save(b, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()


def main(src, dst):
    imgs = {os.path.basename(f)[4:-4]: url(f) for f in sorted(glob.glob(os.path.join(src, "hud-*.png")))}
    boxes = open(os.path.join(src, "hud.json")).read().strip()
    with open(dst, "w") as f:
        f.write("// The HUD backgrounds (the user's drawings in pixels), built by art/tools/embed_hud.py\n")
        f.write("const HUD_IMG=" + json.dumps(imgs) + ";\nconst HUD_BOXES=" + boxes + ";\n")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
