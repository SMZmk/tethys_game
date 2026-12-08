"""The delve storyboard (art/sketches/delve-storyboard.jpg, cut by cut_panels.py) and the salvage sketch as pixel plates.

Each panel is cropped to a landscape band (the tall mall and factory panels around the crew), then pixelated like
the story plates (pixelate.py: 320 px wide, sepia ramp, Bayer dither). Output: art/drafts/delve/<name>.png (+ @3x).
Usage: python3 art/tools/delve_plates.py art/sketches/delve art/drafts/delve
"""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from pixelate import pixelate

# source panel -> (plate key, crop box as fractions (left, top, right, bottom)). Room and hazard plates are keyed
# "delve-<ROOM>" / "delve-<HAZARD>" as the overlay looks them up; the rest are scenes (the way in, the way out).
PANELS = [("delve-wreckage", "delve-wreckage", (0, 0, 1, 1)), ("delve-breach", "delve-breach", (0, 0.08, 1, 0.92)),
          ("delve-entry", "delve-entry", (0, 0, 1, 1)), ("delve-salvage", "delve-salvage", (0, 0.06, 1, 1)),
          ("delve-mall", "delve-MALL", (0.03, 0.05, 0.97, 0.95)), ("delve-factory", "delve-FACTORY", (0, 0.55, 1, 1)),
          ("delve-core", "delve-CORE", (0, 0, 1, 1)),
          # the hazard sheet (art/sketches/delve-hazards.jpg)
          ("delve-collapse", "delve-COLLAPSE", (0, 0, 1, 1)), ("delve-accident", "delve-ACCIDENT", (0, 0, 1, 1)),
          ("delve-trap", "delve-TRAP", (0, 0, 1, 1)),
          # the heist (art/sketches/delve-storyboard-3.jpg)
          ("delve-lift", "delve-LIFT", (0, 0, 1, 1)), ("delve-escape", "delve-ESCAPE", (0, 0, 1, 1)),
          ("delve-out", "delve-OUT", (0, 0, 1, 1)), ("delve-buried", "delve-BURIED", (0, 0, 1, 1)),
          ("delve-drop", "delve-DROP", (0, 0, 1, 1)), ("delve-haul", "delve-HAUL", (0, 0, 1, 1)),
          # the second storyboard (art/sketches/delve-storyboard-2.jpg)
          ("delve-pyramid", "delve-PYRAMID", (0, 0, 1, 1)), ("delve-vents", "delve-VENTS", (0, 0, 1, 1)),
          ("delve-gates", "delve-GATES", (0, 0, 1, 1)), ("delve-bridge", "delve-BRIDGE", (0, 0, 1, 1)),
          ("delve-bigvault", "delve-VAULT", (0, 0, 1, 1)), ("delve-sandbreach", "delve-SAND", (0, 0, 1, 1)),
          ("delve-cords", "delve-WIRES", (0, 0, 1, 0.97)), ("delve-cyclops", "delve-SENTINEL", (0, 0, 1, 1)),
          ("delve-giants", "delve-GIANTS", (0, 0, 1, 1)), ("delve-shades", "delve-SHADES", (0, 0, 1, 1)),
          ("delve-sirens", "delve-SIRENS", (0, 0, 1, 1)), ("delve-ferry", "delve-FERRY", (0, 0, 1, 1)),
          ("delve-asphodel", "delve-ASPHODEL", (0, 0, 1, 1))]
src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True)
tmp = os.path.join(dst, "_crop.png")
for f, k, (l, t, r, b) in PANELS:
    im = Image.open(os.path.join(src, f + ".jpg")).convert("RGB")
    im.crop((int(im.width * l), int(im.height * t), int(im.width * r), int(im.height * b))).save(tmp)
    out = pixelate(tmp, crop_title=False)
    out.save(os.path.join(dst, k + ".png")); out.resize((out.width * 3, out.height * 3), Image.NEAREST).save(os.path.join(dst, k + "@3x.png"))
    print(k, out.size)
os.remove(tmp)
