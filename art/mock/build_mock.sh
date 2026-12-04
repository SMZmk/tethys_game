#!/bin/sh
# Builds the bridge mock: the art-branch game plus bridge.css and bridge.js -> art/mock/bridge.html (standalone)
# and art/mock/bridge.body.html (for the artifact preview).
cd "$(dirname "$0")"
sh ../../web/build.sh
{ sed 's|<title>Tethys: Desert Drifter</title>|<title>Tethys Bridge Mock</title>|' ../../web/tethys.body.html
  printf '\n<style>\n'; cat bridge.css; printf '</style>\n<script>\n'
  python3 -I -c "import base64,io,sys;from PIL import Image;im=Image.open('../drafts/room.png').quantize(colors=32,method=Image.Quantize.FASTOCTREE);b=io.BytesIO();im.save(b,'PNG',optimize=True);sys.stdout.write('const ROOM_IMG=\"data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()+'\";\\n')"
  cat bridge.js; printf '</script>\n'; } > bridge.body.html
{ printf '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n</head>\n<body>\n'
  cat bridge.body.html; printf '\n</body>\n</html>\n'; } > bridge.html
