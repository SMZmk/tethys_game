#!/bin/sh
# Builds the browser game from its sources:
#   page.html (title, styles, root element) + logic.js (rules) + plates.js, delveart.js (pictures) + ui.js (screen)
#   + bridge.css, hud.js, bridge.js (the bridge: the HUD drawings, the readouts)
# -> tethys.body.html  (published as a claude.ai artifact; no <html>/<head> wrapper)
# -> index.html        (standalone page: open locally or serve with GitHub Pages)
cd "$(dirname "$0")"
{ cat page.html
  printf '\n<script>\n'; cat logic.js; printf '</script>\n<script>\n'; [ -f plates.js ] && cat plates.js; [ -f delveart.js ] && cat delveart.js; [ -f iconart.js ] && cat iconart.js; [ -f instart.js ] && cat instart.js; [ -f xsecart.js ] && cat xsecart.js; [ -f caseart.js ] && cat caseart.js; [ -f music.js ] && cat music.js; cat ui.js
  printf '</script>\n<style>\n'; cat bridge.css; printf '</style>\n<script>\n'; cat hud.js bridge.js; printf '</script>\n'; } > tethys.body.html
{ printf '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n</head>\n<body>\n'
  cat tethys.body.html
  printf '\n</body>\n</html>\n'; } > index.html
