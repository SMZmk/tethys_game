// One traced stage, turn by turn:  node design/sim/trace.js MAP SHIP1 FACTION1 CREW1 SHIP2 FACTION2 CREW2
// e.g. node design/sim/trace.js GORGE TREM VESTI EKTO,PARRI,KASSA TOMA YOL THESSA,TIFS
process.env.TRACE="1";
const S=require('./tournament.js');
const stats={how:{sink:0,relic:0,draw:0},finaleHow:{sink:0,relic:0,draw:0},ab:{},loot:{relic:0,piece:0,scrap:0},shots:0,hits:0,locks:0,steals:0,rams:0,digs:0,traps:0,broken:0,installed:0,scrapped:0,relicInstalled:0,legendary:0,lostPieces:0};
S.CFG.maxStages=1; const M=process.argv[2]; if(M) for(const k in S.MAPS) if(k!==M) delete S.MAPS[k];
const r=S.tournament([process.argv[3]||"HULK",process.argv[4]||"MIRDUN",(process.argv[5]||"TALO,TERSY,PEYO,PANDRA").split(",")],[process.argv[6]||"LEMBO",process.argv[7]||"YOL",(process.argv[8]||"KALI,IKKAR,TIFS").split(",")],stats);
console.log(r.stages.map(s=>s.how+" "+s.w));
