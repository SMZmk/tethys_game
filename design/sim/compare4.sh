#!/bin/sh
# The four growth proposals on top of base + small ships (+ EKTO cooldown 5), one at a time and together.
cd "$(dirname "$0")"; eval "$(sed -n '/^run() {/,/^}/p' compare.sh)"; N=${1:-50}
B="relicOdds=2,dmgBonus=2,turns=36,basePts=1,allDigPts=true,hardEnd=5,smallShips=true,ektoCd=5"
run "base+small+EKTO"        "$B"
run "1 more loot"            "$B,wreckMul=1.5,digsPerWreck=4"
run "2 Hulk dig +0"          "$B,hulkDig=0"
run "3 Toma stacking relics" "$B,tomaStack=true"
run "4 min 3 stages"         "$B,minStages=3"
run "1-4 together"           "$B,wreckMul=1.5,digsPerWreck=4,hulkDig=0,tomaStack=true,minStages=3"
