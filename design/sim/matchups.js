// How each hull wins one stage against each other hull (both Yol with the same crew, so only the hulls differ):  node design/sim/matchups.js ["key=value,..."]
process.env.SIM=process.argv[2]||"";
const S=require('./tournament.js');
const mk=()=>({how:{sink:0,relic:0,draw:0},finaleHow:{sink:0,relic:0,draw:0},ab:{},loot:{relic:0,piece:0,scrap:0},shots:0,hits:0,locks:0,steals:0,rams:0,digs:0,traps:0,broken:0,installed:0,scrapped:0,relicInstalled:0,legendary:0,lostPieces:0});
const crew={MIRDUN:["AYAS","FILOK","TERSY","PEYO"],VESTI:["EKTO","PARRI","NYAS","KASSA"],YOL:["KALI","TIFS","IKKAR","LIJA"]};
const C={LEMBO:3,HULK:4,TREM:3,TOMA:2};
const res={};
for(const a of ["LEMBO","HULK","TREM","TOMA"]) for(const b of ["LEMBO","HULK","TREM","TOMA"]){ if(a===b) continue;
  S.CFG.maxStages=1; const r={sinkA:0,sinkB:0,relA:0,relB:0,draw:0};
  for(let i=0;i<400;i++){ const st=mk(); const t=S.tournament([a,"YOL",crew.YOL.slice(0,C[a])],[b,"YOL",crew.YOL.slice(0,C[b])],st); const s=t.stages[0];
    if(s.how==="draw") r.draw++; else r[(s.how==="sink"?"sink":"rel")+(s.w===0?"A":"B")]++; }
  console.log(`${a.padEnd(5)} vs ${b.padEnd(5)}: ${a} wins by sinking ${r.sinkA/4|0}%, by relics ${r.relA/4|0}% | ${b} by sinking ${r.sinkB/4|0}%, by relics ${r.relB/4|0}% | draw ${r.draw/4|0}%`);
}
