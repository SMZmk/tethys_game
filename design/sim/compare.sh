#!/bin/sh
# Runs the tournament simulation for each rule variant and prints the key numbers side by side.
# usage: sh design/sim/compare.sh [tournaments per matchup]
N=${1:-60}
cd "$(dirname "$0")"
run() {
  SIM="$2" node tournament.js "$N" 7 | awk -v name="$1" '
    /^Stage endings/ { gsub(/Stage endings: /,""); end=$0 }
    /^Tournament length/ { len=$0 }
    /winner wins the next/ { rep=$NF }
    /^  [A-Z]+\/[A-Z]+/ { split($1,a,"/"); v=$2+0; ship[a[1]]+=v; nship[a[1]]++; fac[a[2]]+=v; nfac[a[2]]++ }
    /stage 4 / { match($0,/pieces [0-9.]+/); pc=substr($0,RSTART+7,RLENGTH-7) }
    /^Abilities/ { n=split($0,w," "); ep=0; for(i=1;i<=n;i++) if(w[i]~/^(AYAS|KASSA|KALI|KABBA)$/) ep+=w[i+1] }
    END {
      printf "%-22s %s | repeat %s | pieces@4 %s | 3pt epics/stage %.2f\n", name, end, rep, pc, ep
      printf "%-22s ships:", ""; for (k in ship) printf " %s %d%%", k, ship[k]/nship[k]; printf " | factions:"; for (k in fac) printf " %s %d%%", k, fac[k]/nfac[k]; printf "\n"
    }'
}
run "now"                ""
run "damage d6+1"        "dmgBonus=1"
run "relic: find 3"      "relicFound=true"
run "narrow hulls"       "narrowHull=true"
run "Vesti: normal+"     "vestiNormal=true"
run "+1 pt/turn, digs"   "basePts=1,allDigPts=true"
run "hard end at 5"      "hardEnd=5"
run "ALL"                "dmgBonus=1,relicFound=true,narrowHull=true,vestiNormal=true,basePts=1,allDigPts=true,hardEnd=5"
run "relic odds x2"      "relicOdds=2"
run "find 3 + odds x2"   "relicFound=true,relicOdds=2"
