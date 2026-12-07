#!/bin/sh
# Sweeps rule knobs for the target curve: big hulls ~60% in stage 1, small hulls ~60% from stage 5.
# Prints: big st1, small st1, big st5-6, small st5-6, and the distance to the target (lower is better).
cd "$(dirname "$0")"
B="relicOdds=2,turns=36,basePts=1,allDigPts=true,smallShips=true,ektoCd=5,wreckMul=1.5,digsPerWreck=4,bigGain=0.5,hulkDig=2,smallHull=3"
for dmg in 2 3; do for sg in 2 3; do for ad in true false; do for nd in true false; do for th in 16 18; do for hs in 0 -1; do
  v="dmgBonus=$dmg,smallGain=$sg,atkDmg=$ad,navDodge=$nd,tremHull=$th,hulkSize=$hs"
  REPS=${REPS:-120} node bystage.js "$B,$v" | awk -v v="$v" '
    { for(i=2;i<=NF;i++){ split($i,a,"%"); } }
    { gsub(/st[0-9]+ /,""); gsub(/%/,""); r[$1]=$0 }
    END { split(r["LEMBO"],L," "); split(r["TOMA"],T," "); split(r["HULK"],H," "); split(r["TREM"],R," ");
      b1=(H[2]+R[2])/2; s1=(L[2]+T[2])/2; b5=(H[6]+H[7]+R[6]+R[7])/4; s5=(L[6]+L[7]+T[6]+T[7])/4;
      d=(b1-60)^2+(s5-60)^2+((L[7]-T[7])/2)^2;
      printf "%5.1f  big st1 %2d  small st1 %2d  big st5-6 %2d  small st5-6 %2d  (Lembo %d Toma %d)  %s\n", sqrt(d), b1, s1, b5, s5, L[7], T[7], v }'
done; done; done; done; done; done | sort -n
