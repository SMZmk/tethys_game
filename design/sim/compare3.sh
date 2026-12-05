#!/bin/sh
# EKTO debuffs, then the four growth proposals, on top of base + small ships.
cd "$(dirname "$0")"; eval "$(sed -n '/^run() {/,/^}/p' compare.sh)"; N=${1:-60}
B="relicOdds=2,dmgBonus=2,turns=36,basePts=1,allDigPts=true,hardEnd=5,smallShips=true"
run "base+small"              "$B"
run "EKTO off (reference)"    "$B,ektoOff=true"
run "EKTO cooldown 5"         "$B,ektoCd=5"
run "EKTO cost 2, cd 4"       "$B,ektoCost=2,ektoCd=4"
