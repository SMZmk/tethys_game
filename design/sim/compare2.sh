#!/bin/sh
# The small-ship roles on top of the recommended base rules.
cd "$(dirname "$0")"; eval "$(sed -n '/^run() {/,/^}/p' compare.sh)"; N=${1:-60}
BASE="relicOdds=2,dmgBonus=2,turns=36,basePts=1,allDigPts=true,hardEnd=5"
run "now"                 ""
run "base"                "$BASE"
run "base + small ships"  "$BASE,smallShips=true"
