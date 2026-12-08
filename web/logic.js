// ======================================================================
// TETHYS RULES CORE  — pure and deterministic, no DOM.
// The whole game is  newGame(seed)  +  apply(G, move)  for every move.
// Two players with the same seed and the same move list see the same game.
// ======================================================================
"use strict";
const R = {
  START_ENERGY:3, START_PARTS:2, START_AMMO:1,
  DC_BASE:5, DC_MOD_EASY:1, DC_MOD_HARD:2, ENG_DIST_BONUS:2,
  BASE_AC:10, AC_DIST:[0,2,4], DMG_BONUS:4, CRIPPLE:2, MAX_PARTS:5, LOCK_DC:8, LOCK_BONUS:4,
  HP_CRIT:0.40, HP_FAIL:0.20, CRASH_DMG:3, SCREE_DMG:2, DUNE_DMG:1, REST:2,   // REST = own turns a crew member sits out after an order
};
const DIRS = [[0,-1],[1,-1],[1,0],[0,1],[-1,1],[-1,0]];
const DIR_NAMES = ["N","NE","SE","S","SW","NW"];
const SYS = [["eng","ENGINE","SPEED"],["bst","BOOST","BOOST"],["dft","DRIFT","DRIFT"],["wpn","WEAPONS","WEAPONS"]];
const SYS_KEYS = {ENG:"eng",BST:"bst",DFT:"dft",WPN:"wpn"};
const DEBUFFS = [["HIT","+4 TO HIT"],["SPEED","SPD"],["BOOST","BST"],["DRIFT","DFT"],["WEAPONS","WPN"],["CREW","CREW"]];   // a lock: +4 to hit OR cripple one thing
const mod = (a,n)=>((a%n)+n)%n;

// ---------------- HEX MATH ----------------
const hexDist = (q,r)=>(Math.abs(q)+Math.abs(q+r)+Math.abs(r))/2;
function hexRound(q,r){
  const x=q,z=r,y=-x-z; let rx=Math.round(x),ry=Math.round(y),rz=Math.round(z);
  const dx=Math.abs(rx-x),dy=Math.abs(ry-y),dz=Math.abs(rz-z);
  if(dx>dy&&dx>dz) rx=-ry-rz; else if(dy>dz) ry=-rx-rz; else rz=-rx-ry;
  return [rx,rz];
}
const RING_CACHE={};
function ring(radius){
  if(RING_CACHE[radius]) return RING_CACHE[radius];
  if(radius===0) return RING_CACHE[0]=[[0,0]];
  let q=DIRS[4][0]*radius, r=DIRS[4][1]*radius; const out=[];
  for(let i=0;i<6;i++) for(let j=0;j<radius;j++){ out.push([q,r]); q+=DIRS[i][0]; r+=DIRS[i][1]; }
  return RING_CACHE[radius]=out;
}
const idxOf=(rg,q,r)=>rg.findIndex(c=>c[0]===q&&c[1]===r);
function navToCoords(dir,side,speed){
  const d=speed+1, rg=ring(d), s=idxOf(rg,DIRS[dir][0]*d,DIRS[dir][1]*d);
  return s<0?[0,0]:rg[mod(s+side,rg.length)];
}
function relInfo(q,r,dir){
  const d=Math.trunc(hexDist(q,r)); if(d===0) return [0,-1];
  const rg=ring(d), s=idxOf(rg,DIRS[dir][0]*d,DIRS[dir][1]*d), t=idxOf(rg,q,r);
  if(s<0||t<0) return [null,null];
  let diff=t-s; const n=rg.length;
  if(diff>n/2) diff-=n; else if(diff<-n/2) diff+=n;
  return [diff,d-1];
}

// ---------------- TERRAIN ----------------
// The arena is centred between the two spawns. Open flats in the middle;
// rock gets denser the further out you drift, but six winding canyons run
// back toward the centre. Salvage wrecks lie in the flats. Nothing stops you
// leaving — the desert just makes coming back the easy way.
const SPAWNS=[[0,5,0],[0,-5,3]];
// Gilt Fleece exits: behind each team's start, 12 hexes from the centre (always open ground).
const EXITS=[[0,12],[0,-12]];
const MAPS={
  WASTE:{name:"Ilyan Flats",text:"Open flats in the middle, rock thickening outward, winding canyons leading back in."},
  CANYON:{name:"Skillathroat",text:"One wide gorge between the starts. Open for a few hexes, then mountains: fight or evade at full speed."},
  LABYRINTH:{name:"Labrint",text:"Swiss cheese: rock riddled with caves, linked by tight tunnels and a few wider passages."},
};
let T_SEED=1, T_MAP="WASTE", T_CACHE=new Map(), T_PULL=true;
function setPull(v){ T_PULL=v; T_CACHE=new Map(); }
function setTerrain(seed,map){ map=map||"WASTE"; if(seed!==T_SEED||map!==T_MAP){ T_SEED=seed; T_MAP=map; T_CACHE=new Map(); } }
function setTerrainSeed(seed){ setTerrain(seed,T_MAP); }
function noise(q,r,scale,seed){ const v=Math.sin((q/scale)*12.9898+(r/scale)*78.233+seed)*43758.5453; return Math.abs(v-Math.trunc(v)); }
// 1 slate rock, 3 rust mesa: block every course; fly into them and you bounce back off (crash damage).
// 2 scree: loose rubble you can fly over, but ending a move on it hurts (SCREE_DMG).
// 5 dunes: long sand ridges in stripes across the map; fly over, ending a move on them costs DUNE_DMG. 4 wreck: salvage.
const TERRAIN_NAMES=["Open sand","Slate rock","Scree","Rust mesa","Old-world wreck","Dunes"];
function terrain(q,r){
  const k=(q+4096)*8192+(r+4096); let v=T_CACHE.get(k); if(v!==undefined) return v;
  v=computeTerrain(q,r); T_CACHE.set(k,v); return v;
}
// blocking rock comes in grey slate and brown rust-mesa patches (looks only, both block)
function rockType(q,r,so){ return noise(Math.floor((q+60)/4),Math.floor((r+60)/4),1,42.13+so)<0.5?1:3; }
// dunes: wavy stripes about 5 hexes apart, crossing the map at an angle set by the seed, with gaps
function dune(q,r,so){
  const a=(T_SEED%180)*Math.PI/180, x=1.5*q, y=Math.sqrt(3)*(r+q/2), u=x*Math.cos(a)+y*Math.sin(a), v=-x*Math.sin(a)+y*Math.cos(a);
  return mod(u+1.6*Math.sin(v*0.22+so),9)<1.5&&noise(Math.floor((q+60)/3),Math.floor((r+60)/3),1,5.55+so)>0.2;
}
// open ground: dunes, scree patches or plain sand
function ground(q,r,so,d,sc){ if(d<3) return 0; if(dune(q,r,so)) return 5; return scree(q,r,so,sc)?2:0; }
// scree lies in patches (3x3-hex cells) on open ground
function scree(q,r,so,dens){ return noise(Math.floor((q+60)/3),Math.floor((r+60)/3),1,11.11+so)>1-dens&&noise(q,r,1,22.2+so)>0.35; }
// Labrint layout: caves (round holes) linked by tunnels 1 or 3 hexes wide. Built once per seed.
let LAB=null;
function labLayout(){
  if(LAB&&LAB.seed===T_SEED) return LAB;
  let a=(T_SEED*2654435761)>>>0; const rn=()=>{ a=(a+0x6D2B79F5)>>>0; let x=a; x=Math.imul(x^x>>>15,x|1); x^=x+Math.imul(x^x>>>7,x|61); return ((x^x>>>14)>>>0)/4294967296; };
  const caves=[[0,0,3],[0,5,2],[0,-5,2],[0,12,1],[0,-12,1]];
  for(let tries=0;caves.length<23&&tries<600;tries++){
    const q=Math.round(rn()*28-14), r=Math.round(rn()*28-14), d=hexDist(q,r);
    if(d>13||d<4) continue;
    const rad=rn()<0.25?1:rn()<0.55?2:3;
    if(caves.some(([cq,cr,cr2])=>hexDist(q-cq,r-cr)<rad+cr2+2)) continue;
    caves.push([q,r,rad]);
  }
  const open=new Set(), K=(q,r)=>q+","+r;
  for(const [q,r,rad] of caves) for(let dq=-rad;dq<=rad;dq++) for(let dr=-rad;dr<=rad;dr++) if(hexDist(dq,dr)<=rad) open.add(K(q+dq,r+dr));
  const tunnel=(c1,c2,w)=>{ for(const [q,r] of [[c1[0],c1[1]],...hexLine(c1[0],c1[1],c2[0],c2[1])]){ open.add(K(q,r));
    if(w) for(const [dq,dr] of DIRS) open.add(K(q+dq,r+dr)); } };
  // the starts, the centre and the exits are always linked by wide passages
  tunnel(caves[0],caves[1],1); tunnel(caves[0],caves[2],1); tunnel(caves[1],caves[3],1); tunnel(caves[2],caves[4],1);
  // every other cave joins its nearest linked cave: mostly tight tunnels, some wide
  const linked=caves.slice(0,5);
  for(const c of caves.slice(5)){
    const near=linked.slice().sort((x,y)=>hexDist(x[0]-c[0],x[1]-c[1])-hexDist(y[0]-c[0],y[1]-c[1]));
    tunnel(c,near[0],rn()<0.25?1:0); if(rn()<0.7) tunnel(c,near[1],0);
    linked.push(c);
  }
  LAB={seed:T_SEED,open,caves}; return LAB;
}
function computeTerrain(q,r){
  const so=(T_SEED%9973)/131.7, d=hexDist(q,r);
  if(d<=2) return 0;
  for(const [sq,sr] of SPAWNS) if(hexDist(q-sq,r-sr)<=1) return 0;
  for(const [eq,er] of EXITS) if(hexDist(q-eq,r-er)<=1) return 0;
  if(T_MAP==="CANYON"){
    // one gorge along the line between the starts (q = 0), wiggling a little; walls rise fast outside it
    const y=q/2+r, centre=Math.sin(y*0.22+so)*1.4, half=2.4+0.8*Math.sin(y*0.37+so*2);
    const out=Math.abs(q-centre)-half;
    if(out<=0){ if(Math.abs(y)>=4&&noise(q,r,1,77.7+so)>0.93) return 4; if(noise(q,r,1.3,5.5+so)>0.94) return rockType(q,r,so); return ground(q,r,so,d,0.15); }
    return out<1&&noise(q,r,1.5,9.876+so)<0.45?(scree(q,r,so,0.5)?2:0):rockType(q,r,so);
  }
  if(T_MAP==="LABYRINTH"){
    // Swiss cheese: solid rock, holed with caves of all sizes and linked by tunnels
    if(d>15||!labLayout().open.has(q+","+r)) return rockType(q,r,so);
    if(d>=4&&noise(q,r,1,77.7+so)>0.95) return 4;
    return ground(q,r,so,d,0.15);
  }
  if(T_PULL&&d>=3&&d<=8&&noise(q,r,1,77.7+so)>0.955) return 4;
  let th=T_PULL?0.72-Math.min(0.40,Math.max(0,(d-8)*0.05)):0.72;
  if(T_PULL&&d>=5&&d<=16){
    const x=1.5*q, y=Math.sqrt(3)/2*q+Math.sqrt(3)*r;
    const rot=(T_SEED%360)*Math.PI/180, a=Math.atan2(y,x)-rot;
    const wiggle=Math.sin(d*0.7+so)*0.18;
    const gap=Math.abs(mod(a+wiggle+Math.PI/6,Math.PI/3)-Math.PI/6);
    if(gap*d<1.1) th=0.97;
  }
  const c=noise(q,r,5,0.123+so)*0.7+noise(q,r,1.5,9.876+so)*0.3;
  if(c<=th) return T_PULL?ground(q,r,so,d,0.15):0;
  return rockType(q,r,so);
}
// hexes on the straight line from (q1,r1) to (q2,r2), excluding the start
function hexLine(q1,r1,q2,r2){
  const n=hexDist(q2-q1,r2-r1), out=[];
  for(let i=1;i<=n;i++){ const t=i/n; out.push(hexRound(q1+(q2-q1)*t+1e-6,r1+(r2-r1)*t+1e-6)); }
  return out;
}
const pathClear=(q1,r1,q2,r2)=>hexLine(q1,r1,q2,r2).every(([q,r])=>!isObstacle(q,r));
// line of sight: no rock between the two hexes (scree and dunes don't block). A line running exactly
// along a hex edge counts as clear if either side of it is clear.
function lineOfSight(q1,r1,q2,r2){
  const n=hexDist(q2-q1,r2-r1);
  for(const e of [1e-6,-1e-6]){ let ok=true;
    for(let i=1;i<n&&ok;i++){ const f=i/n, [q,r]=hexRound(q1+(q2-q1)*f+e,r1+(r2-r1)*f+e); if(isObstacle(q,r)) ok=false; }
    if(ok) return true; }
  return false;
}
const dirOf=(dq,dr)=>{ const x=1.5*dq, y=Math.sqrt(3)/2*dq+Math.sqrt(3)*dr; return mod(Math.round(Math.atan2(x,-y)*180/Math.PI/60),6); };
const isObstacle=(q,r)=>{ const t=terrain(q,r); return t===1||t===3; };
const isScree=(q,r)=>terrain(q,r)===2;
const isDune=(q,r)=>terrain(q,r)===5;
const landDmg=(s,t)=>t===2?(pas(s,"ECO")?1:R.SCREE_DMG):t===5?R.DUNE_DMG:0;   // damage for ending a move here
// How sharp a course is for its length. The Toma hovers: wide turns cost nothing, and it may slide
// sideways and slightly back (deviation up to 2).
function angleDifficulty(dir,tq,tr,sq,sr,c){
  if(isObstacle(sq+tq,sr+tr)) return [0,false];
  const [side,speed]=relInfo(tq,tr,dir);
  if(side===null) return [0,true];
  const d=speed+1; if(d===0) return [0,true];
  const dev=Math.abs(side)/d, hover=c&&c.hover;
  if(dev<0.5) return [0,true]; if(dev<=1) return [hover?0:R.DC_MOD_EASY,true]; if(dev<=1.5) return [hover?0:R.DC_MOD_HARD,true];
  if(hover&&dev<=2) return [0,true];
  return [0,false];
}
const maxSide=s=>cls(s).maxSide||3;
const sides=s=>{ const n=maxSide(s), o=[]; for(let d=-n;d<=n;d++) o.push(d); return o; };

// ---------------- FACTIONS, SHIPS & CREW ----------------
// Every ship sails under a faction; every crew member belongs to one.
// Kindred: each crew member who shares the ship's faction adds +2 hull.
const FACTIONS = {
  MACHINE:{name:"Mirdun",long:"Followers of the Machine",color:"#c4622c",
    perk:"+1 damage on hits. Epic orders after a hit",creed:"The ship is the living body. Mercy is for the weak."},
  HEART:{name:"Vesti",long:"Followers of the Heart",color:"#3fb0a0",
    perk:"After a stable drift: +1 to all rolls. Epic orders after a stable drift",creed:"When the wind is right, crew and ship move as one."},
  WIND:{name:"Yol",long:"Followers of the Wind",color:"#e2c27a",
    perk:"+1 to boost and drift rolls. Every order rests only 1 turn",creed:"Born to fly and fight. Owned by no one, lost never."},
};
const KINDRED_HULL=1;
// Hulls a faction will not sail: Mirdun distrust the old-world relic, Yol scorn the war junk.
const FORBIDDEN={MACHINE:["RELIC"],WIND:["DREAD"]};
const shipAllowed=(cls,fac)=>!(FORBIDDEN[fac]||[]).includes(cls);
const CLASSES = {
  SKIFF:{name:"Lembo",role:"Runner",size:"Small",hull:13,energy:3,parts:3,bst:1,dft:2,atk:0,dmg:0,rep:2,ac:1,speed:4,salvage:2,
    text:"Small, easy to fly, easy to patch. Only 13 hull, but hard to hit (+1 AC), speed up to 4, +1 boost, +2 drift, 3 parts, repairs +2, wrecks give 2 parts.",lore:"A racing catamaran of the dune sea: two knife hulls on foils, a tall rigid wing sail, an eye painted on each bow."},
  HAULER:{name:"Hulk",role:"Fortress",size:"Huge",hull:22,energy:2,parts:2,bst:-1,dft:0,atk:0,dmg:0,rep:0,crew:4,ac:-1,minSpeed:2,
    text:"Mobile fortress: 22 hull and room for 4 crew. Flies like the Trem but never at speed 1. A big target (−1 AC), only 2 energy and −1 to boost rolls.",lore:"An old-world tank hull on skids, made into a ship: a gun turret on top, a cargo crane, a ragged sail and a key pattern along its flank."},
  DREAD:{name:"Trem",role:"Ripper",size:"Large",hull:17,energy:3,parts:1,bst:0,dft:0,atk:1,dmg:1,rep:0,twin:true,half:true,arc:"broadside",
    text:"Twin guns: every shot rolls to hit twice, each hit does half damage (+1 before halving). Steadier damage, fewer clean misses. Broadside cannons: a wide firing arc along both sides. +1 attack, one fewer part.",lore:"A war hub on four long blades that reach down to the sand like oars, two small wing sails above, a bronze ram at the bow and an eye beside it."},
  RELIC:{name:"Toma",role:"Relic",size:"Small",hull:12,energy:5,crew:2,maxSide:4,hover:true,arc:"round",parts:2,bst:0,dft:0,atk:0,dmg:0,rep:0,
    text:"Old-world tech that hovers: it slides sideways (turns up to 4 steps, no extra DC for wide turns) and fires all round at range 1–2. 5 energy, but only 12 hull and room for just 2 crew.",lore:"A small manta ray of old-world metal on one glowing fluke. Nobody knows who built it. It hums when the wind dies."},
};
// f = faction, st = station (phase where the order works)
const CREW = [
  // Followers of the Machine — Mirdun
  {key:"IRONCAPT",capt:true,f:"MACHINE",name:"AYAS",role:"Iron Captain",st:"ATK",epic:"HIT",passive:"+1 attack rolls",order:"Knock Them Down!",text:"After a hit: stun a random enemy crew member (no lock needed)",pal:["#c08a68","#7a3a1c","#3a2418","#e8dcc8"]},
  {key:"FORGE",capt:true,f:"MACHINE",name:"TALO",role:"Forge-Master",st:"ENG",epic:"HIT",passive:"+1 spare part at the start; repairs +1",order:"Forge",text:"Spend 1 part: +1 BOOST, DRIFT or WEAPONS, or +2 hull, for the rest of the game (each once)",pal:["#b88a68","#5a3420","#3a2418","#e8a040"]},
  {key:"HARPOON",f:"MACHINE",name:"FILOK",role:"Harpooner",st:"ATK",epic:"HIT",passive:"+1 damage on hits",order:"Chain Shot",text:"After a hit, no lock needed: d6 1 speed, 2 boost, 3 drift, 4 weapons −2; 5–6 fire in the engines (enemy loses NAV or ENG next turn)",pal:["#a87050","#a4502a","#4a2c1c","#2a1a14"]},
  {key:"MECHANIC",f:"MACHINE",name:"PEYO",role:"Engineer",st:"ENG",passive:"Repair heals +1",order:"Jury-Rig",text:"Your crippled systems work normally until the end of this turn",pal:["#c89068","#c06a28","#5a3a24","#e8dcc8"]},
  {key:"TECH",f:"MACHINE",name:"PANDRA",role:"Reactor Tech",st:"ENG",passive:"+1 energy cap",order:"Surge",text:"Next roll this turn +5",pal:["#d8a888","#8a5a3a","#3a2a22","#5ab8b0"]},
  {key:"QM",f:"MACHINE",name:"TERSY",role:"Scavenger",st:"ENG",passive:"+2 spare parts at the start",order:"Salvage",text:"+2 spare parts",pal:["#b88860","#6a4a30","#7a4a28","#c83c28"]},
  // Followers of the Heart — Vesti
  {key:"CAPTAIN",capt:true,f:"HEART",name:"EKTO",role:"Captain",st:"ANY",epic:"DRIFT",passive:"+1 to all rolls",order:"Battle Stations",text:"Repeat this NAV or ENG phase once (not ATK)",pal:["#e0b088","#e8d8b8","#7a4a2a","#2f8fb0"]},
  {key:"ELDER",capt:true,f:"HEART",name:"KABBA",role:"Caravan Mother",st:"ANY",epic:"DRIFT",passive:"While your drift holds, your crew can't be stunned",order:"All Hands",text:"Every other crew member is ready again: their rest resets",pal:["#c89a78","#d8c8a0","#6a3a24","#e85a30"]},
  {key:"GUNNER",f:"HEART",name:"PARRI",role:"Soldier",st:"ATK",epic:"DRIFT",passive:"+1 attack rolls",order:"Double Tap",text:"Fire again this phase",pal:["#d09870","#5a3a24","#6a4024","#d8402c"]},
  {key:"BULWARK",f:"HEART",name:"NYAS",role:"Bulwark",st:"ATK",passive:"Enemy attacks on you −1",order:"Brace",text:"Damage you take −3 until your next turn",pal:["#8a5a40","#b08048","#4a3020","#e8b830"]},
  {key:"ECO",f:"HEART",name:"KASSA",role:"Ecologist",st:"NAV",epic:"DRIFT",passive:"Rock crashes and scree deal only 1 damage",order:"Sandstorm",text:"Enemy −2 to all rolls on their next turn",pal:["#c8a078","#6a3020","#6a4a30","#3ab89a"]},
  {key:"MEDIC",f:"HEART",name:"MAKAO",role:"Medic",st:"ENG",epic:"DRIFT",passive:"Your stunned crew recover at the start of your turn",order:"Patch Up",text:"Heal 3 hull, no parts needed",pal:["#f0c8a8","#a04a2a","#7a3a28","#c84a9a"]},
  // Followers of the Wind — Yol
  {key:"WINDCAPT",capt:true,f:"WIND",name:"KALI",role:"Wind Captain",st:"NAV",passive:"A failed drift still lets you set your heading. Epic, Song of the Wind: below half hull, turns add no DC and +2 to boost rolls",order:"Tailwind",text:"Next boost this turn: DC −4",pal:["#d8b090","#f0e6cc","#d8c08a","#5ad8e8"]},
  {key:"STORMCAPT",capt:true,f:"WIND",name:"THESSA",role:"Storm Rider",st:"NAV",passive:"Ignores natural 1s (one reroll) and storm drag",order:"Ram!",text:"End this move on the enemy's hex: they take 6, you take 1",pal:["#c89070","#e0c890","#b89058","#f0d040"]},
  {key:"ACE",f:"WIND",name:"IKKAR",role:"Ace Pilot",st:"NAV",passive:"+2 boost rolls",order:"Afterburn",text:"Next boost auto-succeeds",pal:["#f0c098","#e0b860","#c8a060","#f0a040"]},
  {key:"DRIFTER",f:"WIND",name:"TIFS",role:"Wayfinder",st:"NAV",passive:"+2 drift rolls",order:"Evasive",text:"Enemy attacks −3 until your next turn",pal:["#b07850","#c8a878","#e0cc9a","#6ae0c8"]},
  {key:"SPOTTER",f:"WIND",name:"ARGI",role:"Spotter",st:"ATK",passive:"+2 attack rolls",order:"Auto-Lock",text:"Lock on even without a stable drift",pal:["#f0d0b0","#e8d8a8","#b89058","#3a6a7a"]},
  {key:"JAMMER",f:"WIND",name:"LIJA",role:"Jammer",st:"ATK",passive:"Enemy shots at you from range 3: −2",order:"Jam Weapons",text:"Enemy −2 to attack rolls on their next turn",pal:["#986848","#a08858","#d4b878","#a0e860"]},
];
const CREW_BY = Object.fromEntries(CREW.map(c=>[c.key,c]));

// ---------------- RNG (seeded, part of the game state) ----------------
function rnd(G,n){
  let t=(G.rng=(G.rng+0x6D2B79F5)>>>0);
  t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61);
  const u=((t^(t>>>14))>>>0)/4294967296;
  return 1+Math.floor(u*n);
}
function hashStr(s){ let h=2166136261>>>0; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h; }

// ---------------- STATE ----------------
function newShip(pid,q,r,o){
  return {pid,cls:null,fac:null,q,r,o,hp:26,maxHp:26,baseEnergy:R.START_ENERGY,parts:R.START_PARTS,ammo:R.START_AMMO,
    sys:{eng:0,bst:0,dft:0,wpn:0},dmg:{SPEED:0,BOOST:0,DRIFT:0,WEAPONS:0},
    f:{targeted:false,reloaded:false,shots:0,drift:false,locked:false,debuff:null},
    crew:[],evasive:false,surge:0,autoBoost:false,
    tailwind:false,storm:false,brace:false,jamW:false,lostPhase:null,
    momentum:0,allHands:false,ram:false,relic:false,windFrom:null,upg:{bst:0,dft:0,wpn:0,hull:0},
    hold:[],acc:{},installed:[],core:0,slowed:false,mastery:{}};
}
function newGame(seed){
  seed=(seed>>>0)||1; setTerrain(seed,"WASTE");
  const G={v:2,seed,rng:seed,moves:[],ships:SPAWNS.map((s,i)=>newShip(i+1,s[0],s[1],s[2])),active:0,
    draft:{order:[0,1],idx:0},
    phase:"DRAFT",queue:[],qi:0,repeated:false,st:"draft",target:null,dc:0,aim:null,
    roll:null,winner:null,looted:[],turn:0,hits:0,log:[],story:[],ev:[],
    cfg:null,relic:null,exits:null,tour:null,wrecks:{},loot:null,traps:{},lastDelve:null};
  tell(G,"open",{});
  return G;
}
const S=G=>G.ships[G.active];
const other=(G,s)=>G.ships.find(x=>x!==s);
const tgt=G=>G.ships.find(x=>x.pid===G.target)||null;
const shipName=s=>"P"+s.pid;
function actor(G){ if(G.st==="over") return -1; return G.st==="draft"?G.draft.order[G.draft.idx]:G.active; }
// Storm: the wind blows FROM windFrom and turns one step clockwise every two rounds.
function windNow(G){ if(!G.cfg||!G.cfg.storm) return null; const round=Math.ceil(G.turn/2); return mod(G.windStart+Math.floor((round-1)/2),6); }
function log(G,t,c="",p){ const e=p?{t,c,p}:{t,c}; if(G.active!=null) e.a=G.active; G.log.unshift(e); if(G.log.length>80) G.log.pop(); }   // p: only that player sees it (the delve)
function ev(G,e){ G.ev.push(e); }

const cls=s=>CLASSES[s.cls]||{bst:0,dft:0,atk:0,dmg:0,rep:0};
const maxSpeed=s=>(cls(s).speed||3)+(s.tour&&s.cls==="RELIC"?1:0);   // the race: the Toma is fast (speed 4)
const crewSlots=s=>cls(s).crew||3;
const songOfWind=s=>pas(s,"WINDCAPT")&&s.hp*2<s.maxHp;
const maxShots=s=>cls(s).shots||1;
const has=(s,key)=>s.crew.some(c=>c.key===key&&!c.stun);
// crew passives and faction perks: off in the Olympic race (crew bring one ability each, paid with faction points)
const pas=(s,key)=>!s.tour&&has(s,key);
function energyCap(s){ const p=s.hp/s.maxHp; if(p<R.HP_FAIL) return 0; if(p<R.HP_CRIT) return 1; return s.baseEnergy+(pas(s,"TECH")?1:0)+(s.mastery&&s.mastery.ENG?1:0); }
// power ramps 1 step per system per ENG phase; relic-core energy flows freely: each core point is one step more
// (a +2 core: weapons 0 → 3 in one turn)
const ramp=s=>1+(s.core||0);
const energyUsed=s=>Math.max(0,s.sys.eng)+s.sys.bst+s.sys.dft+s.sys.wpn;
const shutDown=s=>s.sys.eng<0;   // engine at −1: every system off; glide moves only, no attacks, no orders
const hullPen=s=>(s.hp/s.maxHp<R.HP_FAIL?-1:0);
// Crippled systems: a spare part fixes one crippling hit (in ENG); PEYO's Jury-Rig makes them work normally until the end of the turn.
const crip=(s,k)=>s.jury?0:s.dmg[k];
// spare parts: never more than 5 aboard
const addParts=(s,n)=>{ const before=s.parts; s.parts=Math.min(R.MAX_PARTS,s.parts+n); return s.parts-before; };
const effEngine=s=>Math.max(0,s.sys.eng-crip(s,"SPEED")-(s.relic?1:0));      // the relic is heavy: −1 engine
function integrity(G,s){
  const cap=energyCap(s);
  if(energyUsed(s)>cap){
    log(G,`${shipName(s)} power failure! Cap dropped to ${cap}.`,"bad");
    s.sys={eng:0,bst:0,dft:0,wpn:0};
    if(cap===1){ s.sys.eng=1; log(G,"Emergency power to engines."); }
  }
}
function crewMods(s,kind,target,consume){
  const m=[];
  if(pas(s,"CAPTAIN")) m.push([1,"EKTO"]);
  if(kind==="ATK"&&pas(s,"IRONCAPT")) m.push([1,"AYAS"]);
  if((kind==="BOOST"||kind==="DRIFT")&&s.fac==="WIND"&&!s.tour) m.push([1,"Yol"]);
  if(s.fac==="HEART"&&s.f&&s.f.drift&&!s.tour) m.push([1,"Vesti"]);
  if(kind==="ATK"&&s.jamW) m.push([s.tour?-4:-2,"jammed"]);
  if(s.storm) m.push([s.tour?-4:-2,"sandstorm"]);
  if(s.iron) m.push([4,"Iron Rule"]);
  if(s.song&&(kind==="BOOST"||kind==="DRIFT")) m.push([4,"Song of the Wind"]);
  if(kind==="DIG"&&s.forge) m.push([4,"Deep Forge"]);
  if(target&&kind==="ATK"&&target.song) m.push([-4,"Song of the Wind"]);
  if(kind==="BOOST"&&pas(s,"ACE")) m.push([2,"IKKAR"]);
  if(kind==="BOOST"&&songOfWind(s)) m.push([2,"Song of the Wind"]);
  if(kind==="DRIFT"&&pas(s,"DRIFTER")) m.push([2,"TIFS"]);
  if(kind==="ATK"&&pas(s,"GUNNER")) m.push([1,"PARRI"]);
  if(kind==="ATK"&&pas(s,"SPOTTER")) m.push([2,"ARGI"]);
  if(s.surge>0){ m.push([s.surge,"surge"]); if(consume) s.surge=0; }
  if(s.momentum>0){ m.push([s.momentum,"natural 20"]); if(consume) s.momentum=0; }
  if(s.upg){ if(kind==="BOOST"&&s.upg.bst) m.push([s.upg.bst,"forged"]); if(kind==="DRIFT"&&s.upg.dft) m.push([s.upg.dft,"forged"]);
    if((kind==="LOCK"||kind==="ATK")&&s.upg.wpn) m.push([s.upg.wpn,"forged"]); }
  if(target){
    if(kind==="ATK"&&pas(target,"JAMMER")&&hexDist(target.q-s.q,target.r-s.r)>=3) m.push([-2,"LIJA"]);
    if(kind==="ATK"&&target.evasive&&!target.tour) m.push([-3,"evasive"]);
    if(kind==="ATK"&&pas(target,"BULWARK")) m.push([-1,"NYAS"]);
    if(kind==="ATK"&&target.f&&target.f.drift) m.push([-2,"target drifting"]);   // a stable drift is defence too
    if(kind==="ATK"&&target.party) m.push([2,"anchored target"]);                // a party in a wreck: the ship sits still
  }
  return m;
}
// d20 checks. Natural 20: +3 to the next d20 roll this turn. Natural 1: the check fails and a mishap
// (d6) follows: 1-2 turned around, 3-4 engine stall, 5 disaster on deck, 6 lucky second chance.
// THESSA rerolls a natural 1 once. Sets G.nat to 1 or 20 for callers (a natural-1 boost overshoots 2x).
function rollCheck(G,label,sides,mods,vs,vsLabel,pid,second){
  const s=G.ships[pid-1];
  let v=rnd(G,sides), adv="";
  if(sides===20&&s&&s.top&&s.top.left>0){ const w=rnd(G,20), k=s.top.m==="adv"?Math.max(v,w):Math.min(v,w);   // the delve's effect aboard
    adv=` (${s.top.m==="adv"?"advantage":"disadvantage"}: ${v}·${w})`; v=k; label+=adv; }
  if(sides===20&&v===1&&!second&&s&&pas(s,"STORMCAPT")){ log(G,"THESSA laughs off the bad luck: reroll.","crew"); v=rnd(G,sides); }
  const m=mods.filter(x=>x[0]!==0), total=v+m.reduce((a,x)=>a+x[0],0);
  const nat=sides===20&&(v===1||v===20)?v:0, ok=nat===1?false:total>=vs;
  G.roll={label,sides,die:v,mods:m,total,vs:`${vsLabel} ${vs}`,ok,pid,nat};
  log(G,`${label}: d${sides} ${v}${m.map(x=>` ${x[0]>0?"+":""}${x[0]} ${x[1]}`).join("")} = ${total} vs ${vsLabel} ${vs}${nat===20?" (natural 20!)":nat===1?" (natural 1!)":""}`,ok?"ok":"bad");
  ev(G,{t:"roll",roll:{...G.roll}});
  G.nat=nat;
  if(nat===20&&s){ s.momentum=3; log(G,"Natural 20: +3 to your next roll this turn.","ok"); tell(G,"nat20",{p:cname(s)},s.fac); }
  if(nat===1&&s&&!second){
    const r=rnd(G,6), o=other(G,s);
    if(r<=2){ s.o=mod(aiDirToward(s,o.q,o.r)+3,6); log(G,`Mishap d6 ${r}: turned around! ${shipName(s)} shows its stern to the enemy.`,"bad"); tell(G,"mishap",{p:cname(s)}); }
    else if(r<=4){ s.sys.eng=Math.min(s.sys.eng,1); G.stall=true; log(G,`Mishap d6 ${r}: engine stall! Engine power drops to 1.`,"bad"); tell(G,"mishap",{p:cname(s)}); }
    else if(r===5){ log(G,`Mishap d6 ${r}: disaster on deck! 1 damage, a crew member down, a spare part lost.`,"bad"); s.parts=Math.max(0,s.parts-1);
      const pool=s.crew.filter(c=>!c.stun); if(pool.length&&!(pas(s,"ELDER")&&s.f.drift)){ const c=pool[rnd(G,pool.length)-1]; c.stun=true; log(G,`${CREW_BY[c.key].name} is down.`,"bad"); }
      tell(G,"mishap",{p:cname(s)}); damage(G,s,1); }
    else { log(G,`Mishap d6 ${r}: lucky second chance! Roll again.`,"ok"); tell(G,"lucky",{p:cname(s)}); return rollCheck(G,label,sides,mods,vs,vsLabel,pid,true); }
  }
  return ok;
}

// ---------------- STORYTELLER ----------------
// Deterministic: both players read the same chronicle.
// Generic lines, then faction lines that replace them when the ship has that faction.
// {p} = the ship acting, {t} = the other ship, {c} = a crew name, {s} = a system.
const TALES={
  open:["The bazaar burns behind you. Somewhere past the dunes lies Europa, and only one of these ships will carry the tale.",
        "Two hulls drift across the salt-flats of Tethys. The old roads to Europa are wide enough for one.",
        "Wind scours the bones of the old world. Two crews have heard the same rumour of a relic, and neither will share it.",
        "The old songs say a city once burned for ten years over one prize. The songs say a lot of things."],
  turnFar:["{p} scans the horizon. A dust plume, far off, betrays the enemy.",
           "Rust-fingered dawn spreads over the dunes. {p} is already moving.",
           "{p}'s lookout hums an old song about a man who took ten years to sail home. Nobody knows the end.",
           "The old songs tell of a horse full of men. {p}'s crew laughs at that one, then checks the cargo.","The badlands swallow sound. {p}'s lookout swears the enemy is still out there."],
  turnNear:["{p} can see the enemy's crew on deck now. Nobody speaks.","Close enough to hear their engines. {p} readies for a fight."],
  boostOk:["{p}'s engines roar and the hull leaps across the sand."],
  boostFail:["{p}'s boost kicks too hard. The ship skates far past the mark."],
  driftOk:["{p} carves a clean arc through the dust."],
  driftFail:["{p} spins out in a spray of sand."],
  crash:["{p} grinds into the rocks. Metal shrieks."],
  ram:["The two hulls slam together. Crews are thrown across the decks."],
  wreck:["{p} finds an old-world wreck half-buried in the dunes and strips it for parts."],
  hit:["{p}'s shot punches through {t}'s plating."],
  miss:["{p}'s shot kicks up a fountain of sand beside {t}."],
  stun:["Shrapnel sweeps {t}'s deck. {c} goes down hard."],
  crit:["{t}'s {s} sputters and smokes."],
  repair:["{p}'s engineers weld scrap over the worst of the holes."],
  order:["{c} of {p}: \"{o}!\""],
  win:["{p} stands alone on the sand. The road to Europa is theirs, for now."],
  fire:["Fire in the engines! Flames lick through {t}'s {s}."],
  mishap:["Everything goes wrong at once on {p}.","A bad gust, a snapped line, a scream: {p} is in trouble."],
  relic:["{p} hauls the relic aboard: a hide of gilded thread, older than anyone's grandmother's songs. It hums. Somewhere, two gates in the dunes light up."],
  escape:["{p} carries the relic through the gate. The road to Europa opens for them alone."],
  relicLost:["The shot tears the gilded hide loose. It tumbles from {p}'s deck onto the sand.","{p} reels from the hit, and the relic slides over the rail into the dunes."],
  // the battlefield (Player 1's choice) and the weather (Player 2's)
  mapWASTE:["The Ilyan Flats: open flats ringed by broken stone. Canyons wind back toward the middle, and every crew knows them.",
            "Salt flats, then rubble, then mountains. In the Ilyan Flats you can run, but the desert always brings you back."],
  mapCANYON:["The Skillathroat: one gorge, walls of slate and rust on both sides. There is no going around. Only through.",
             "Somewhere above the gorge, birds circle. Down in the Skillathroat, two ships can already hear each other's engines."],
  mapLABYRINTH:["The Labrint: a mountain eaten hollow. Caves open into caves, linked by tunnels barely wider than a hull.",
                "Old miners called it the Cheese. Nobody who calls it that has ever flown through it at speed."],
  calm:["The air is still. Dust hangs over the dunes like breath on glass.","No wind today. Every engine can be heard for miles."],
  storm:["Sidon's Breath, the old crews call it. A wall of sand rises on the horizon, and the wind begins to turn.",
         "A wall of sand rises on the horizon. The storm will turn, and keep turning, until one of you is gone.",
         "The sky goes brown at noon. Grit hisses against the hulls. Fly with the wind, or fight it."],
  windTurn:["The storm swings round. The sand that pushed {p} now pushes against it.","A howl from a new direction: the wind has turned."],
  turnHidden:["{p} can hear the enemy behind the rock, but cannot see it. Stone takes no sides.",
              "A ridge of rock stands between the two ships. {p} waits for the enemy to show itself."],
  scree:["{p} sets down on loose rubble. Stones grind into the hull."],
  dune:["{p} ploughs into a dune. Sand bursts over the deck and into every seam."],
  nat20:["Everything lines up on {p}: wind, hands, steel. For a moment the ship cannot fail."],
  lucky:["Disaster was one breath away. {p} gets a second chance and takes it."],
  ramKestrel:["THESSA laughs into the storm and drives {p}'s bow straight into the enemy hull."],
};
// Orders, in the crew member's own voice. {p} = their ship, {t} = the enemy.
const CREW_TALES={
  IRONCAPT:["AYAS on {p}: \"Knock them down! I want them crawling!\"","AYAS strikes the rail with a fist of iron. \"Their crew. Now.\""],
  FORGE:["TALO fires the forge on {p}'s deck. Sparks fly; the ship comes out harder than it went in.","\"Metal remembers every blow,\" says TALO, and hammers {p} into a better shape."],
  HARPOON:["FILOK swings the chain gun round. \"Hold still, {t}.\"","FILOK spits, aims, and lets the chains fly."],
  MECHANIC:["PEYO dives into {p}'s engine room with a wrench in each hand.","\"She's not dying on my watch,\" PEYO growls, welding as {p} shakes."],
  TECH:["PANDRA pulls a lever marked DON'T. {p}'s reactor screams with joy.","PANDRA pours raw power into {p}'s cables until they glow."],
  QM:["TERSY drags a crate of scrap out of nowhere. \"Told you we'd need it.\""],
  CAPTAIN:["EKTO stands at {p}'s bow. \"Battle stations! Again, together!\"","EKTO's voice carries over the engines. Every Vesti on {p} moves at once."],
  ELDER:["KABBA raises her staff. \"All hands!\" Even the children on {p} grab a rope.","The Caravan Mother speaks once. Everyone on {p} listens."],
  GUNNER:["PARRI fires twice before the first shell lands.","PARRI breathes out, slow. Then {p}'s gun barks twice."],
  BULWARK:["NYAS plants his feet on {p}'s deck. \"Brace! Let them come.\""],
  ECO:["KASSA reads the dunes and kicks the sand loose. A sandstorm swallows {t}.","KASSA whispers to the desert. The desert answers, around {t}."],
  MEDIC:["MAKAO moves from wound to wound across {p}'s deck. Nobody is left lying.","MAKAO's hands are red to the elbow. {p}'s crew get back up."],
  WINDCAPT:["KALI sings one long note. The wind bends behind {p}'s sails.","KALI lifts her scarf to the gust. \"Tailwind, now.\""],
  STORMCAPT:["THESSA grins at {t}. \"Ram them. All the way through.\"","THESSA takes the helm of {p} herself and aims for the enemy's heart."],
  ACE:["IKKAR slams the throttle past the stop. {p} leaps like a startled animal.","\"Afterburn!\" IKKAR is laughing; nobody else on {p} is."],
  DRIFTER:["TIFS reads the ripples and steers {p} into a dance {t} cannot follow."],
  SPOTTER:["ARGI doesn't blink. \"Got them.\" {p}'s guns are already locked on {t}."],
  JAMMER:["LIJA's mouth-amp drops into a bass so deep that {t}'s targeting glass cracks.","LIJA hums. On {t}, every screen fills with static."],
};
const FACTION_TALES={
  MACHINE:{
    turnFar:["{p} sniffs the wind for diesel. The engine purrs like a hungry animal.","The Mirdun of {p} press their ears to the hull and listen for the enemy's engine."],
    turnNear:["{p}'s Mirdun bang wrenches on the rails. The ship wants a fight.","{p}'s Mirdun flick away their smokes, slap fresh paint on their faces and pull down their helmets."],
    boostOk:["{p} bellows black smoke and lunges forward. The Mirdun howl with it."],
    boostFail:["{p}'s pistons scream past the redline and the ship careens on. The crew curse the engine, then apologise to it."],
    driftOk:["{p} drifts, chains rattling, and the Mirdun bang the hull in praise."],
    driftFail:["{p} lurches sideways. Somewhere below, a Mirdun whispers sorry to the gearbox."],
    crash:["{p} tears its plating on the rocks. The Mirdun wail as if they were the ones bleeding."],
    hit:["Scrap-iron arrows hiss from {p}'s launchers and bite deep into {t}.","{p}'s rivet guns hammer {t}. Bolts and splinters fly."],
    miss:["{p}'s metal arrows clatter off the stones. The Mirdun spit and reload."],
    stun:["{c} of {t} goes down and {p}'s Mirdun cheer, hammering the rails."],
    crit:["{t}'s Mirdun cry out as if wounded themselves: their {s} is hurt."],
    repair:["{p}'s Mirdun stitch the hull with scrap and sing to the engine while they work."],
    win:["{p} rolls over the wreck, already stripping it. The Machine is fed. Europa waits."],
    fire:["\"Fire in the engines!\" {p}'s Mirdun howl as flames gut {t}'s {s}. They want it to burn."],
    relic:["{p}'s Mirdun drag the relic aboard and bolt it to the deck. Nobody asks what it is. It is theirs."],
    escape:["{p} smashes through the gate, relic chained to the deck. The Machine has fed well today."],
    windTurn:["The storm turns. {p}'s Mirdun lean into it and gun the engine. Wind is just another enemy."],
    nat20:["{p}'s engine hits a note the Mirdun have only dreamed of. They weep, then howl."],
    scree:["{p} grinds onto scree. The Mirdun feel every stone in their own bones."],
  },
  HEART:{
    turnFar:["{p}'s Vesti share the last of the water and watch the dunes together.","Around a small stove on {p}'s deck, the Vesti tell stories of Europa while the lookout watches."],
    turnNear:["{p}'s Vesti clasp hands before the fight. Nobody will be left behind.","The enemy is close. {p}'s Vesti pull up their bandanas, push their sunglasses up and tip their hats to each other."],
    boostOk:["{p} surges ahead as one: every hand on a rope, every voice in the chant."],
    boostFail:["{p} overshoots. The Vesti laugh it off and count heads. Everyone is still aboard."],
    driftOk:["{p} swings round with the grace of a caravan that has done this a thousand times."],
    driftFail:["{p} spins out. The Vesti grab each other until the deck stops moving."],
    crash:["{p} strikes rock. The Vesti rush below, first to check on each other, then on the ship."],
    hit:["{p}'s old longrifles crack in unison. The shots strike {t} true.","The Vesti of {p} fire the family guns, and {t} shudders."],
    miss:["{p}'s volley falls short. The elders shake their heads: patience."],
    stun:["{c} of {t} falls. On {p}, the Vesti lower their eyes for a moment before reloading."],
    crit:["{t}'s Vesti call to each other over the noise: the {s} is hurt, but everyone is alive."],
    repair:["{p}'s Vesti patch the hull together, passing tools hand to hand."],
    win:["{p}'s Vesti stand on deck, counting every face. All here. Now, Europa."],
    relic:["{p}'s Vesti lift the relic aboard together, carefully, the way you carry a sleeping child."],
    escape:["{p} passes the gate with the relic. The Vesti will tell this story for a hundred years."],
    windTurn:["The storm turns. On {p}, the Vesti tie each other to the rails and keep going."],
    nat20:["For one moment every Vesti on {p} moves as one body. Nothing can stop them."],
    dune:["{p} ploughs into a dune. The Vesti dig her out by hand, laughing, sand in every hat."],
  },
  WIND:{
    turnFar:["{p}'s sails catch a gust that smells of salt and somewhere else.","The Yol on {p} pull their scarves tight and read the dune ripples like a map.","A low bass thrums from {p}'s deck, carried against the wind. Somewhere out there, other Yol answer."],
    turnNear:["{p}'s Yol loosen the sails. Close enough to dance.","The enemy is near. Behind their scarves, {p}'s Yol hum through their mouth-amps: a deep bass that rolls against the wind."],
    boostOk:["{p} skims the dunes like a thrown stone."],
    boostFail:["A rogue gust takes {p} too far. The Yol only laugh: the wind decides."],
    driftOk:["{p} slides around the turn, sails singing."],
    driftFail:["{p} spins like a leaf. The Yol hold on and wait for the wind to be kind."],
    crash:["{p} clips a ridge. The Yol curse the stone that would not move."],
    hit:["Glass-tipped bolts sing from {p}'s sail-bows and shatter on {t}.","{p} fires from the wind's blind side and {t} never sees it coming."],
    miss:["{p}'s bolts vanish into the sand. The wind was not with them."],
    stun:["{c} of {t} drops. On {p}, a Yol's mouth-amp drops to a slow, satisfied bass."],
    crit:["{t}'s Yol groan as their {s} sputters. The wind turns its back."],
    repair:["{p}'s Yol patch the sails and tie new knots, singing to the breeze."],
    win:["{p}'s sails fill. The Yol turn toward the horizon. Europa is a direction, not a place."],
    relic:["{p} snatches the relic in passing. The Yol's bass drops to a single, triumphant note."],
    escape:["{p} slips through the gate like a breath of wind. The relic is gone, and so are they."],
    windTurn:["The storm turns, and {p}'s Yol turn with it, already humming the new song."],
    nat20:["The wind and {p} want the same thing. The Yol stop singing and simply fly."],
    dune:["{p} skims a dune too low. The Yol shake the sand from their scarves and pretend it was on purpose."],
  },
};
function tell(G,key,vars,fac){
  const opts=(fac&&FACTION_TALES[fac]&&FACTION_TALES[fac][key])||TALES[key]; if(!opts) return;
  const h=hashStr(G.seed+":"+G.moves.length+":"+G.story.length+":"+key);
  let t=opts[h%opts.length];
  for(const k in vars) t=t.split("{"+k+"}").join(vars[k]);
  G.story.unshift(t); if(G.story.length>40) G.story.pop();
  ev(G,{t:"story",text:t});
}
const cname=s=>s.cls?`P${s.pid}'s ${CLASSES[s.cls].name.toLowerCase()}`:`P${s.pid}`;
const kindred=s=>s.crew.filter(c=>CREW_BY[c.key].f===s.fac).length;

// ---------------- TURN FLOW ----------------
function startTurn(G,idx){
  G.active=idx; const s=S(G); G.turn++;
  const w=windNow(G); s.windFrom=w; if(w!==null&&G.turn>1&&w!==G.lastWind){ log(G,`The storm turns: wind from the ${DIR_NAMES[w]}.`,"bad"); tell(G,"windTurn",{p:cname(s)},s.fac); } G.lastWind=w;
  s.f={targeted:false,reloaded:false,shots:0,drift:false,locked:false,debuff:null,glide:false,lockUsed:false,aimHit:false,moved:0,dug:false};
  if(G.lastDelve&&G.lastDelve.pid===s.pid) G.lastDelve=null;
  s.evasive=false; s.brace=false; s.song=false; s.holdLine=false; s.crew.forEach(c=>{ if(c.rest>0&&c.rest<50) c.rest--; });
  if(pas(s,"MEDIC")&&s.crew.some(c=>c.stun)){ s.crew.forEach(c=>c.stun=false); log(G,`MAKAO tends the wounded: ${shipName(s)} crew back on their feet.`,"ok"); }
  G.repeated=false; G.phase="CMD"; G.queue=[]; G.qi=0; G.st="cmd"; G.target=null; G.roll=null; G.aim=null;
  log(G,`— Turn ${isTour(G)?G.turn-G.stageStart:G.turn}: Player ${s.pid} —`,"p"+s.pid);
  s.crew.forEach(c=>{ if(c.hurt>0) c.hurt--; });
  if(s.top&&--s.top.left<=0) s.top=null;   // the delve's effect aboard wears off
  if(s.party){ G.st="delve"; G.phase="DELVE"; G.delveCtx="start"; s.f.anchored=true;            // the party below works first
    log(G,`${shipName(s)} is anchored over the wreck; the party is in chamber ${s.party.at+1}.`,"",s.pid); }
  if(s.lostPhase) log(G,`Fire in the engines! ${shipName(s)} cannot use ${s.lostPhase} this turn.`,"bad");
  if(s.jamW) log(G,`${shipName(s)} weapons jammed: −2 to lock and attack this turn.`,"bad");
  if(s.storm) log(G,`${shipName(s)} is caught in a sandstorm: −2 to all rolls this turn.`,"bad");
  if(s.slowed) log(G,`${shipName(s)} is stung and slowed: 1 hex at most this turn.`,"bad");
  gainPts(G,s,1,"");
  integrity(G,s);
  const o=other(G,s);
  const near=hexDist(o.q-s.q,o.r-s.r)<=4;
  tell(G,near&&!lineOfSight(s.q,s.r,o.q,o.r)?"turnHidden":near?"turnNear":"turnFar",{p:cname(s)},s.fac);
  ev(G,{t:"turn",pid:s.pid});
}
function endTurn(G){
  const s=S(G);
  s.jamW=false; s.lostPhase=null; s.surge=0; s.autoBoost=false; s.tailwind=false; s.storm=false; s.crew.forEach(c=>c.stun=false);
  s.momentum=0; s.allHands=false; s.ram=false; s.jury=false; s.slowed=false; s.iron=false; s.forge=false;
  if(isTour(G)&&G.turn-G.stageStart>=TOUR.STAGE_TURNS){ log(G,"The stage clock runs out.","bad"); stageEnd(G,0,"draw"); return; }
  startTurn(G,G.ships.indexOf(other(G,s)));
}
const slotsAllowed=G=>S(G).f&&S(G).f.anchored?1:S(G).lostPhase?2:3;
function beginPhase(G,i){
  G.qi=i; G.phase=G.queue[i]; G.target=null; G.aim=null; const s=S(G);
  if(G.phase==="NAV") G.st="nav_pick";
  if(G.phase==="ATK"){ Object.assign(s.f,{targeted:false,reloaded:false,shots:0,locked:false,debuff:null}); G.st="atk_acquire"; }
  if(G.phase==="ENG"){ G.st="eng"; s.f.sys0={...s.sys}; }                 // power ramps: each system moves by 1 at most
}
function endPhase(G){ if(G.qi+1<G.queue.length) beginPhase(G,G.qi+1); else endTurn(G); }

function navOption(s,speed,side){
  if(Math.abs(side)>maxSide(s)||speed<(cls(s).minSpeed||1)) return null;   // the Hulk never flies at speed 1
  // speed = hexes flown. Engine power only extends the reach (2 hexes per level); the DC is the same for everyone:
  // 8 + hexes + how sharp the turn is. Song of the Wind: turns add no DC.
  if(speed>reach(s)||(s.slowed&&speed>1)) return null;
  const c=cls(s);
  const [rq,rr]=navToCoords(s.o,side,speed-1);
  let [m,ok]=angleDifficulty(s.o,rq,rr,s.q,s.r,c); if(songOfWind(s)) m=0;
  if(!ok||!pathClear(s.q,s.r,s.q+rq,s.r+rr)) return null;            // path rule: no flying through rock
  let dc=R.DC_BASE+speed+m-(s.tailwind?4:0), wind=null;
  if(s.windFrom!==null&&s.windFrom!==undefined){
    const d=dirOf(rq,rr);
    if(d===s.windFrom){ dc+=2; wind="into"; } else if(d===mod(s.windFrom+3,6)){ dc-=1; wind="with"; }
    if(s.cls==="HAULER"&&side!==0) dc+=1;                                    // heavy hull: turning in a storm is hard
  }
  if(s.tour) dc-=TOUR.NAV_EASE.BOOST-(TOUR.NAV_SIZE[c.size]||0);   // the race: seasoned crews, boost −2, drift −4; big hulls +1
  return {speed,side,q:s.q+rq,r:s.r+rr,dc,wind};
}
// Glide (engine −1): 1 or 2 hexes in any direction but straight back, no roll; then turn at most 1 step.
function glideOptions(G,s){
  const o=other(G,s), out=[{m:"GL:0:0",q:s.q,r:s.r,off:0,n:0}];
  for(const off of [0,1,-1,2,-2]) for(const n of [1,2]){ const [dq,dr]=DIRS[mod(s.o+off,6)]; let ok=true;
    for(let k=1;k<=n;k++){ const q=s.q+dq*k, r=s.r+dr*k; if(isObstacle(q,r)||(o.hp>0&&o.q===q&&o.r===r)) ok=false; }
    if(ok) out.push({m:`GL:${off>0?"+":""}${off}:${n}`,q:s.q+dq*n,r:s.r+dr*n,off,n}); }
  return out;
}
const reach=s=>maxSpeed(s)+effEngine(s)*R.ENG_DIST_BONUS+(s.mastery&&s.mastery.BST?2:0);   // top speed plus 2 hexes per engine level
function allNavOptions(s){ const o=[]; for(let sp=1;sp<=reach(s);sp++) for(const sd of sides(s)){ const x=navOption(s,sp,sd); if(x) o.push(x);} return o; }
// Firing arcs (range 1–3): normally 3 steps either side of the bow (all round at range 1, about 210° at
// range 2, 140° at range 3). Trem broadsides: 2 steps per range (about 270° at range 2, 260° at 3).
// Toma: all round at range 1–2, the normal front arc at range 3.
function arcWidth(s,range){ const a=cls(s).arc; return a==="broadside"?Math.max(3,2*range):a==="round"&&range<=2?99:3; }
const inArc=(s,dq,dr)=>{ const [side,sp]=relInfo(dq,dr,s.o); return side!==null&&sp>=0&&sp<=2&&Math.abs(side)<=arcWidth(s,sp+1); };
function arcInfo(s,t){
  if(!t||t.hp<=0) return null;
  const [side,sp]=relInfo(t.q-s.q,t.r-s.r,s.o);
  if(side===null||sp<0||sp>2||Math.abs(side)>arcWidth(s,sp+1)) return null;
  if(!lineOfSight(s.q,s.r,t.q,t.r)) return null;                       // rock blocks the shot
  return {range:sp+1,side};
}
function arcHexes(s){ const h=[]; for(let d=1;d<=3;d++) for(const [q,r] of ring(d)){ const x=s.q+q, y=s.r+r;
  if(inArc(s,q,r)&&!isObstacle(x,y)&&lineOfSight(s.q,s.r,x,y)) h.push([x,y]); } return h; }

function damage(G,s,n){
  s.hp=Math.max(0,s.hp-n); ev(G,{t:"hit",pid:s.pid,n});
  if(s.hp===0) log(G,`${shipName(s)} hull breached — ship lost!`,"bad");
  else { log(G,`${shipName(s)} takes ${n} damage (${s.hp} left).`,"bad"); integrity(G,s); }
}
function checkWin(G){
  if(G.st==="stage_over"||G.st==="over") return true;
  if(isTour(G)){ const dead=G.ships.filter(s=>s.hp<=0);
    if(dead.length){ stageEnd(G,dead.length===2?0:other(G,dead[0]).pid,"sink"); return true; } return false; }
  const alive=G.ships.filter(s=>s.hp>0);
  if(alive.length<=1){
    G.winner=alive[0]?alive[0].pid:0; G.st="over"; G.phase="OVER";
    if(alive[0]) tell(G,"win",{p:cname(alive[0])},alive[0].fac);
    return true;
  }
  return false;
}
function stunCrew(G,t,by){
  if(pas(t,"ELDER")&&t.f.drift){ log(G,`KABBA holds ${shipName(t)}'s crew together: nobody goes down.`,"ok"); return; }
  const pool=t.crew.filter(c=>!c.stun);
  if(!pool.length){ log(G,"No crew left to stun."); return; }
  const c=pool[rnd(G,pool.length)-1]; c.stun=true;
  log(G,`Crew hit: ${shipName(t)} ${CREW_BY[c.key].name} stunned!`,"bad");
  tell(G,"stun",{p:cname(by),t:cname(t),c:CREW_BY[c.key].name},by.fac);
}

function orderBlock(G,s,c){
  const d=CREW_BY[c.key];
  if(G.st==="over"||s!==S(G)||G.st==="draft") return "Not your turn";
  if(c.stun) return "Stunned";
  if(s.party&&s.party.crew.includes(s.crew.indexOf(c))) return "Down in the wreck";
  if(c.hurt>0) return `Hurt: back in ${c.hurt} turn${c.hurt>1?"s":""}`;
  if(shutDown(s)) return "Systems shut down";
  if(c.rest>0) return c.used===G.turn?"Used this turn":c.rest>50?"Once per stage: used":`${s.tour?"Cooldown":"Resting"}: ready in ${c.rest} turn${c.rest>1?"s":""}`;
  if(G.phase==="CMD") return "Plan your phases first";
  if(d.st!=="ANY"&&d.st!==G.phase&&!(G.st==="delve"&&DELVE_ORDERS.includes(c.key))) return `Usable in the ${d.st} phase`;
  if(s.tour&&(s.pts||0)<TAB[c.key].cost) return `Needs ${TAB[c.key].cost} faction point${TAB[c.key].cost>1?"s":""} (you have ${s.pts||0})`;
  if(!s.tour&&d.epic==="HIT"&&!s.f.hit) return "Epic: hit the enemy first this turn";
  if(!s.tour&&d.epic==="DRIFT"&&!s.f.drift) return "Epic: needs a stable drift this turn";
  const t=tgt(G);
  if(s.tour) switch(c.key){
    case "IRONCAPT": return s.iron?"Already active":null;
    case "FORGE": return s.forge?"Already active":!canDig(G,s)&&!s.party?"Stand on a wreck you can delve":null;
    case "HARPOON": return !s.f.hit?"Hit the enemy first this turn":other(G,s).slowed?"Already slowed":null;
    case "TECH": return s.surge?"Already active":null;
    case "QM": { const w=wreckAt(G,s.q,s.r); return !w||w.digs<=0?"Stand on a wreck with chambers left":G.traps[w.k]?"Already trapped":null; }
    case "ELDER": return s.holdLine?"Already active":null;
    case "WINDCAPT": return s.song?"Already active":null;
    case "DRIFTER": return s.evasive?"Already active":null;
    case "SPOTTER": return G.st!=="atk_menu"?"Target an enemy first":s.f.lockUsed?"Lock already used this turn":tgt(G).evasive?"The enemy flies evasive":null;
    case "JAMMER": { const o=other(G,s); return o.jamW?"Enemy already jammed":null; }
    case "ECO": { const o=other(G,s); return o.storm?"Already in a storm":null; }
  }
  switch(c.key){
    case "CAPTAIN": return G.phase==="ATK"?"Battle Stations repeats NAV or ENG only":G.repeated?"A phase was already repeated":null;
    case "ACE": return G.st!=="nav_pick"?"Use before the boost roll":s.autoBoost?"Already active":null;
    case "DRIFTER": return s.evasive?"Already active":null;
    case "GUNNER": return s.f.shots<maxShots(s)?"Fire first, then fire again":null;
    case "SPOTTER": return G.st!=="atk_menu"?"Target an enemy first":s.f.lockUsed?"Lock already used this turn":null;
    case "JAMMER": return !t?"Target an enemy first":t.jamW?"Enemy already jammed":null;
    case "MECHANIC": return !Object.values(s.dmg).some(v=>v>0)?"No crippled system":s.jury?"Already jury-rigged":null;
    case "TECH": return s.surge?"Already active":null;
    case "QM": return s.parts>=R.MAX_PARTS?`Hold full (${R.MAX_PARTS} parts)`:null;
    case "IRONCAPT": { const o=other(G,s); return o.hp<=0?"No target":o.crew.every(c=>c.stun)?"Enemy crew already down":null; }
    case "HARPOON": return other(G,s).hp<=0?"No target":null;
    case "BULWARK": return s.brace?"Already active":null;
    case "ECO": { const o=other(G,s); return o.storm?"Already in a storm":null; }
    case "MEDIC": return s.hp>=s.maxHp?"Hull is full":null;
    case "WINDCAPT": return G.st!=="nav_pick"?"Use before the boost roll":s.tailwind?"Already active":null;
    case "FORGE": return s.parts<1?"Needs a spare part":forgeChoices(s).length?null:"Every stat already forged";
    case "ELDER": return s.crew.some(x=>x!==c&&x.rest>0)?null:"Nobody is resting";
    case "STORMCAPT": return G.st!=="nav_pick"?"Use before the boost roll":s.ram?"Already active":null;
  }
  return null;
}

const FORGE_STATS=[["BST","bst"],["DFT","dft"],["WPN","wpn"],["HULL","hull"]];
const forgeChoices=s=>FORGE_STATS.filter(([K,k])=>s.tour?canInstall(s,K,false):!s.upg[k]).map(([K])=>K);   // tournament: TALO installs a piece

// ---------------- LEGAL MOVES ----------------
function legal(G){
  const L=[];
  if(G.st==="over") return L;
  if(G.st==="draft"){
    const s=G.ships[actor(G)];
    // Player 1 picks the map and mode; Player 2 picks the weather before choosing a ship.
    if(!G.cfg){ for(const m in MAPS) for(const md of ["DUEL","RELIC","TOUR"]) L.push(`SET:${m}:${md}`); return L; }
    if(actor(G)===1&&G.cfg.storm===null){ L.push("WX:CALM","WX:STORM"); return L; }
    if(!s.cls){ for(const k in CLASSES) for(const f in FACTIONS) if(shipAllowed(k,f)) L.push("C:"+k+":"+f); }
    else { for(const f in FACTIONS) L.push(defaultCrewMove(s,f)); }   // examples; any valid crew is legal (see isLegal)
    return L;
  }
  if(G.st==="stage_over"){ for(const m in MAPS) for(const w of ["CALM","STORM"]) L.push(`MAP:${m}:${w}`); return L; }
  if(G.st==="loot") return lootLegal(G);
  const s=S(G);
  if(G.st==="delve"){
    if(s.party.esc) s.party.crew.forEach(i=>{ L.push("CLIMB:"+(i+1)); if(heavy(s.party)) L.push("DROP:"+(i+1)); });   // the heist: climb out in time
    else { s.party.crew.forEach(i=>L.push("WORK:"+(i+1))); L.push("OUT"); }
    s.crew.forEach((c,i)=>{ if(DELVE_ORDERS.includes(c.key)&&!orderBlock(G,s,c)) L.push("O:"+(i+1)); }); return L; }
  if(G.phase!=="CMD") s.crew.forEach((c,i)=>{ if(!orderBlock(G,s,c)){ if(c.key==="FORGE") for(const K of forgeChoices(s)) L.push(`O:${i+1}:${K}`); else L.push("O:"+(i+1)); } });
  switch(G.st){
    case "cmd": for(const p of s.f.anchored?["ATK","ENG"]:["NAV","ATK","ENG"]) if(!G.queue.includes(p)&&p!==s.lostPhase) L.push("Q:"+p); if(G.queue.length) L.push("Q-"); if(s.f.anchored) L.push("END"); break;
    case "nav_pick": {
      const opts=allNavOptions(s);
      if(shutDown(s)){ for(const g of glideOptions(G,s)) L.push(g.m); L.push("END"); break; }
      for(const o of opts) L.push(`B:${o.speed}:${o.side>0?"+":""}${o.side}`);
      if(!opts.length) L.push("PIVOT:L","PIVOT:R");
      L.push("END"); break; }
    case "nav_drift": L.push("DRIFT"); break;
    case "nav_heading": for(const [i,d] of DIR_NAMES.entries()) if(!s.f.glide||Math.min(mod(i-s.o,6),mod(s.o-i,6))<=1) L.push("H:"+d); break;
    case "done": L.push("END"); break;
    case "atk_acquire": if(!shutDown(s)&&arcInfo(s,other(G,s))) L.push("TGT"); L.push("END"); break;
    case "atk_menu": {
      const t=tgt(G);
      if(!s.f.targeted&&!s.f.locked&&!s.f.lockUsed&&s.f.drift&&!(t.tour&&t.evasive)) L.push("LOCK");   // one lock per turn; one shot per ATK phase, no ammo
      if(s.f.shots<maxShots(s)&&arcInfo(s,t)) L.push("FIRE");
      L.push("END"); break; }
    case "atk_debuff": for(const [k] of DEBUFFS) L.push("AIM:"+k); if(isTour(G)&&relicsHeld(tgt(G))&&!tgt(G).holdLine) L.push("AIM:STEAL"); break;
    case "atk_dmg": L.push("DMG"); break;
    case "eng": {
      const cap=energyCap(s), used=energyUsed(s);
      for(const [k,lab] of SYS){ const K=Object.keys(SYS_KEYS).find(x=>SYS_KEYS[x]===k);
        if(shutDown(s)){ if(k==="eng") L.push("+ENG"); continue; }                 // shut down: only restart the engine
        const b0=(s.f.sys0||s.sys)[k];
        if(used<cap&&!(k==="eng"&&s.sys.eng>=2)&&s.sys[k]<b0+ramp(s)) L.push("+"+K);
        if((s.sys[k]>0||(k==="eng"&&s.sys.eng===0))&&s.sys[k]>b0-ramp(s)) L.push("-"+K); }     // engine 0 → −1 shuts the ship down                  // engine 0 → −1 shuts the ship down
      if(canDig(G,s)){ const d=delvers(s).map(i=>i+1); for(const a of d){ L.push("DELVE:"+a); for(const b of d) if(b!==a) L.push(`DELVE:${a},${b}`); } }   // the first named leads
      if(s.parts>0&&s.hp<s.maxHp) L.push("REP");
      if(s.parts>0) for(const k in s.dmg) if(s.dmg[k]>0) L.push("FIX:"+k);          // repair one crippling hit
      L.push("END"); break; }
  }
  return L;
}

// Crew are picked in one move:  CREW:KEY1,KEY2,KEY3  (Hulk: 4).  Crew are not exclusive.
function validCrewMove(G,a){
  if(G.st!=="draft"||!a.startsWith("CREW:")) return false;
  const s=G.ships[actor(G)]; if(!s.cls) return false;
  const keys=a.slice(5).split(",");
  const capts=keys.filter(k=>CREW_BY[k]&&CREW_BY[k].capt);
  return keys.length===crewSlots(s)&&new Set(keys).size===keys.length&&keys.every(k=>CREW_BY[k])
    &&capts.length<=1&&capts.every(k=>CREW_BY[k].f===s.fac)              // one captain, of your own faction
    &&!(isTour(G)&&keys.some(k=>other(G,s).crew.some(c=>c.key===k)));    // tournament: every crew member is unique              // one captain, of your own faction
}
// The computer's crew for each faction, in pick order (a Hulk takes the 4th as well).
const AI_CREW={MACHINE:["IRONCAPT","HARPOON","TECH","MECHANIC"],HEART:["CAPTAIN","GUNNER","MEDIC","BULWARK"],WIND:["WINDCAPT","ACE","SPOTTER","DRIFTER"]};
function defaultCrewMove(s,f){ return "CREW:"+AI_CREW[f].slice(0,crewSlots(s)).join(","); }
function isLegal(G,a){ return validCrewMove(G,a)||legal(G).includes(a); }

// ---------------- APPLY ----------------
function apply(G,a){
  if(!isLegal(G,a)) throw new Error("Illegal move: "+a+" (state "+G.st+")");
  G.moves.push(a); G.ev=[];
  if(a.startsWith("O:")) { const p=a.split(":"); useOrder(G,+p[1]-1,p[2]); return G; }
  const [head,arg,arg2]=a.split(":");
  if(G.st==="loot"){ doLoot(G,arg); return G; }
  if(G.st==="delve"){ if(head==="WORK") workRoom(G,+arg-1); else if(head==="CLIMB"||head==="DROP") climb(G,+arg-1,head==="DROP"); else finishParty(G); return G; }
  if(G.st==="stage_over"){ G.cfg.storm=arg2==="STORM"; if(G.cfg.storm) G.windStart=hashStr("wind"+G.seed+":"+G.tour.stage)%6;
    log(G,`P${G.active+1} picks the next map: ${MAPS[arg].name}, ${G.cfg.storm?"in a storm":"calm"}.`,"p"+(G.active+1)); betweenStages(G); newStage(G,arg); return G; }
  switch(G.st){
    case "draft":
      if(head==="SET"){ G.cfg={map:arg,mode:arg2,storm:null}; setTerrain(G.seed,arg); tell(G,"map"+arg,{});
        if(arg2==="RELIC") G.relic={q:0,r:0,carrier:null};
        if(arg2==="TOUR"){ G.ships.forEach(s=>s.tour=true); G.tour={stage:1,wins:[0,0],streak:{pid:0,n:0},history:[],great:false,last:null}; G.tseed=hashStr(G.seed+":stage:1")>>>0||1; setTerrain(G.tseed,arg); G.stageStart=0; }
        log(G,`P1 picks the map: ${MAPS[arg].name}. Mode: ${arg2==="RELIC"?"Gilt Fleece":arg2==="TOUR"?"the Olympic race":"Duel"}.`); break; }
      if(head==="WX"){ G.cfg.storm=arg==="STORM"; tell(G,G.cfg.storm?"storm":"calm",{}); if(G.cfg.storm) G.windStart=hashStr("wind"+G.seed)%6;
        log(G,G.cfg.storm?"P2 calls up a storm.":"P2 picks calm weather."); break; }
      draftMove(G,head,arg,arg2); break;
    case "cmd":
      if(a==="END"){ endTurn(G); break; }
      if(a==="Q-") G.queue.pop();
      else { G.queue.push(arg); if(G.queue.length===slotsAllowed(G)){ log(G,"Plan: "+G.queue.join(" → ")); beginPhase(G,0); } }
      break;
    case "nav_pick":
      if(a==="END"){ endPhase(G); break; }
      if(head==="GL"){ const s=S(G), off=+a.split(":")[1], n=+a.split(":")[2], [dq,dr]=DIRS[mod(s.o+off,6)];
        if(n) log(G,`${shipName(s)} glides ${n} hex${n>1?"es":""} on dead engines.`,"");
        if(landAt(G,s,{q:s.q+dq*n,r:s.r+dr*n},false)) break;
        s.f.glide=true; G.st="nav_heading"; break; }
      if(head==="PIVOT"){ const s=S(G); s.o=mod(s.o+(arg==="L"?-1:1),6); s.aiTurnDir=a; log(G,`Pivot in place to ${DIR_NAMES[s.o]}.`); G.st="done"; break; }
      S(G).aiTurnDir=null;
      doBoost(G,+arg,+arg2); break;
    case "nav_drift": doDrift(G); break;
    case "nav_heading": S(G).o=DIR_NAMES.indexOf(arg); log(G,`Heading locked: ${arg}.`); G.st="done"; break;
    case "done": endPhase(G); break;
    case "atk_acquire": case "atk_menu":
      if(a==="END"){ endPhase(G); break; }
      if(a==="TGT"){ const t=other(G,S(G)); G.target=t.pid; G.st="atk_menu"; log(G,`Target acquired: ${shipName(t)}.`,"ok"); break; }
      if(a==="LOCK"){ doLock(G); break; }
      if(a==="FIRE"){ doFire(G); break; }
      break;
    case "atk_debuff": { const s=S(G); s.f.targeted=true;
      if(arg==="HIT"){ s.f.aimHit=true; s.f.debuff=null; log(G,`Steady aim: +${R.LOCK_BONUS} to hit.`); }
      else if(arg==="STEAL"){ s.f.aimHit=false; s.f.debuff="STEAL"; log(G,"Aiming at the enemy's hold: a hit tears a relic loose."); }
      else { s.f.aimHit=false; s.f.debuff=arg; log(G,`Aiming at enemy ${arg.toLowerCase()}.`); }
      G.st="atk_menu"; break; }
    case "atk_dmg": doDamage(G); break;
    case "eng": {
      const s=S(G);
      if(a==="END"){ endPhase(G); break; }
      if(a==="REP"){ doRepair(G); break; }
      if(head==="DELVE"){ doDig(G,arg.split(",").map(x=>+x-1)); break; }
      if(head==="FIX"){ s.parts--; s.dmg[arg]=Math.max(0,s.dmg[arg]-R.CRIPPLE); log(G,`${shipName(s)} spends a spare part on its ${arg.toLowerCase()}: ${s.dmg[arg]?"−"+s.dmg[arg]+" left":"working again"}.`,"ok"); break; }
      const k=SYS_KEYS[a.slice(1)]; s.sys[k]+=a[0]==="+"?1:-1;
      if(k==="eng"&&s.sys.eng<0){ s.sys.bst=s.sys.dft=s.sys.wpn=0; log(G,`${shipName(s)} shuts down every system: glide only, no attacks, no orders.`,"bad"); }
      if(k==="eng"&&s.sys.eng===0&&a[0]==="+") log(G,`${shipName(s)} restarts its systems.`,"ok");
      break; }
  }
  return G;
}
function draftMove(G,head,key,fac){
  const s=G.ships[actor(G)];
  if(head==="C"){
    const c=CLASSES[key]; s.cls=key; s.fac=fac; s.maxHp=s.hp=c.hull; s.baseEnergy=c.energy; s.parts=Math.min(R.MAX_PARTS,c.parts); s.ammo=c.ammo||R.START_AMMO;
    log(G,`P${s.pid} takes a ${c.name} under the ${FACTIONS[fac].name}.`,"p"+s.pid); return;
  }
  for(const k of key.split(",")){ s.crew.push({key:k,rest:0,stun:false}); if(!s.tour&&k==="QM") addParts(s,2); if(!s.tour&&k==="FORGE") addParts(s,1); }
  log(G,`P${s.pid} crew: ${s.crew.map(c=>CREW_BY[c.key].name).join(", ")}.`,"p"+s.pid);
  G.draft.idx++;
  if(G.draft.idx>=G.draft.order.length){
    for(const sh of G.ships){ const k=sh.tour?0:kindred(sh); if(k){ sh.maxHp+=k*KINDRED_HULL; sh.hp=sh.maxHp; log(G,`P${sh.pid} kindred crew: ${k} × +${KINDRED_HULL} hull.`,"p"+sh.pid); } }
    startTurn(G,0);
  }
}
function doBoost(G,speed,side){
  const s=S(G), opt=navOption(s,speed,side);
  G.dc=opt.dc-(s.tour?TOUR.NAV_EASE.DRIFT-TOUR.NAV_EASE.BOOST:0); G.aim={q:opt.q,r:opt.r}; if(s.tailwind){ s.tailwind=false; log(G,"Tailwind: boost DC −4.","ok"); }
  let ok;
  G.nat=0; G.stall=false;
  if(s.autoBoost){ s.autoBoost=false; ok=true; G.roll={label:"BOOST",sides:20,auto:true,ok:true,vs:"DC "+opt.dc,pid:s.pid}; ev(G,{t:"roll",roll:{...G.roll}}); log(G,"Afterburn! Boost auto-succeeds.","ok"); }
  else ok=rollCheck(G,"BOOST",20,[[s.sys.bst,"BST"],[cls(s).bst,"hull class"],[hullPen(s),"hull"],[-crip(s,"BOOST"),"crippled"],...crewMods(s,"BOOST",null,true)],opt.dc,"DC",s.pid);
  if(G.st==="over"||checkWin(G)) return;
  let want;
  if(ok){ log(G,"Boost success.","ok"); want={q:opt.q,r:opt.r}; tell(G,"boostOk",{p:cname(s)},s.fac); if(s.fac==="WIND") gainPts(G,s,1,"a successful boost"); }
  else { const f=G.nat===1?2:1.5;                                        // a natural 1 overshoots 2x
    log(G,`Boost failed! Overshooting ${f===2?"2×":"+50%"}.`,"bad");
    const [q,r]=hexRound(s.q+(opt.q-s.q)*f, s.r+(opt.r-s.r)*f); want={q,r}; tell(G,"boostFail",{p:cname(s)},s.fac); }
  // fly along the path: stop before the first rock (and crash into it)
  let dest={q:s.q,r:s.r}, crashed=false;
  for(const [q,r] of hexLine(s.q,s.r,want.q,want.r)){ if(isObstacle(q,r)){ crashed=terrain(q,r); break; } dest={q,r}; }
  // storm drag: moving with the wind pushes the ship one more hex downwind
  if(!crashed&&ok&&opt.wind==="with"&&s.cls!=="HAULER"&&!pas(s,"STORMCAPT")){
    const dw=mod(s.windFrom+3,6), q=dest.q+DIRS[dw][0], r=dest.r+DIRS[dw][1];
    if(isObstacle(q,r)) crashed=terrain(q,r); else { dest={q,r}; log(G,"The storm drags the ship one hex downwind.","bad"); }
  }
  if(landAt(G,s,dest,crashed)) return;
  G.st="nav_drift";
}
// THE RAM (the race): any ship may end its move on the enemy. The rammer hits for 1 + hexes flown (up to 3) + its bow
// (the Trem's bronze ram +3, the Hulk's mass +2), takes 1 itself on a small hull, and its boarders grab a relic
// from the enemy's hold. THESSA's Ram! drives it home: +3 damage and 2 relics.
const ramDmg=(s,moved)=>TOUR.RAM.BASE+Math.min(TOUR.RAM.SPEED,moved)+(TOUR.RAM.CLS[s.cls]||0)+(s.ram?TOUR.RAM.THESSA:0);
function ramHit(G,s,o){
  const n=ramDmg(s,s.f.moved||0), self=TOUR.RAM.SELF[s.cls]||0;
  log(G,s.ram?`Ram! THESSA drives ${shipName(s)}'s bow straight into the enemy: ${n} damage.`:`${shipName(s)} RAMS ${shipName(o)}${s.cls==="DREAD"?" with its bronze ram":""}: ${n} damage${self?`, ${self} to itself`:""}.`,"bad");
  tell(G,s.ram?"ramKestrel":"ram",{p:cname(s)}); ev(G,{t:"order",pid:o.pid,text:"RAMMED! −"+n});
  damage(G,o,n); if(self) damage(G,s,self);
  const take=s.ram?2:1; s.ram=false;
  if(checkWin(G)) return true;
  if(o.hp>0&&s.hp>0&&relicsHeld(o)&&!o.holdLine) return steal(G,s,o,take);
  return false;
}
// Ending a move: crash, scree and dunes, wrecks, rams, the relic and the exits. True if the game ended.
function landAt(G,s,dest,crashed){
  ev(G,{t:"move",pid:s.pid,from:{q:s.q,r:s.r},to:dest});
  const moved=dest.q!==s.q||dest.r!==s.r;
  s.f.moved=(s.f.moved||0)+hexDist(dest.q-s.q,dest.r-s.r);
  s.q=dest.q; s.r=dest.r;
  const tt=terrain(s.q,s.r);
  if(isTour(G)&&tt===4&&moved){ const w=wreckAt(G,s.q,s.r); if(w.digs>0) log(G,`${shipName(s)} is over a ${DEPTH_NAMES[w.depth]} wreck (${w.digs} of ${w.rooms} chambers left). Delve in ENG${s.f.moved<=digSpeed(s)?", this turn":" — next turn, with ENG planned first"}: send down a party of 1 or 2 (the ship anchors while they are below).`,"ok"); }
  if(crashed){ log(G,`${shipName(s)} crashed into ${TERRAIN_NAMES[crashed].toLowerCase()} and bounced back!`,"bad"); tell(G,"crash",{p:cname(s)},s.fac); damage(G,s,pas(s,"ECO")?1:R.CRASH_DMG); }
  if(landDmg(s,tt)&&moved&&s.hp>0){ log(G,tt===2?`${shipName(s)} grinds down on scree.`:`${shipName(s)} ploughs into a dune.`,"bad"); tell(G,tt===2?"scree":"dune",{p:cname(s)},s.fac); damage(G,s,landDmg(s,tt)); }
  const k=s.q+","+s.r;
  if(tt===4&&!G.looted.includes(k)&&!isTour(G)){ const n=addParts(s,cls(s).salvage||1); G.looted.push(k); log(G,n?`${shipName(s)} salvages a wreck: +${n} spare part${n>1?"s":""}.`:`${shipName(s)} strips a wreck, but the hold is full (${R.MAX_PARTS} parts).`,"ok"); tell(G,"wreck",{p:cname(s)},s.fac); }
  const o=other(G,s);
  if(o.hp>0&&o.q===s.q&&o.r===s.r&&isTour(G)){ if(ramHit(G,s,o)) return true; }
  else if(o.hp>0&&o.q===s.q&&o.r===s.r){
    if(s.ram){ log(G,"Ram! THESSA drives the bow straight into the enemy.","bad"); tell(G,"ramKestrel",{p:cname(s)}); damage(G,o,6); damage(G,s,1);
      if(s.tour&&o.hp>0&&s.hp>0&&relicsHeld(o)&&!o.holdLine){ s.ram=false; if(checkWin(G)||steal(G,s,o,1)) return true; } }
    else { log(G,"Collision! Both ships rammed.","bad"); tell(G,"ram",{}); damage(G,s,R.CRASH_DMG); damage(G,o,R.CRASH_DMG); }
  }
  s.ram=false;
  if(checkWin(G)) return true;
  // Gilt Fleece: pick the relic up by ending a move on it; bring it to your own exit to win
  if(G.relic&&s.hp>0){
    if(!G.relic.carrier&&moved&&s.q===G.relic.q&&s.r===G.relic.r){ G.relic.carrier=s.pid; s.relic=true; G.exits=EXITS.map(e=>({q:e[0],r:e[1]}));
      log(G,`${shipName(s)} takes the relic! The exits open. The carrier gets −1 engine.`,"ok"); tell(G,"relic",{p:cname(s)},s.fac); }
    const ex=G.exits&&G.exits[s.pid-1];
    if(s.relic&&ex&&s.q===ex.q&&s.r===ex.r){ G.winner=s.pid; G.st="over"; G.phase="OVER"; log(G,`${shipName(s)} escapes with the relic!`,"ok"); tell(G,"escape",{p:cname(s)},s.fac); return true; }
  }
  return false;
}
function doDrift(G){
  const s=S(G);
  const ok=rollCheck(G,"DRIFT",20,[[s.sys.dft,"DFT"],[cls(s).dft,"hull class"],[hullPen(s),"hull"],[-crip(s,"DRIFT"),"crippled"],...crewMods(s,"DRIFT",null,true)],G.dc,"DC",s.pid);
  if(G.st==="over"||checkWin(G)) return;
  s.f.drift=ok;
  if(ok){ log(G,"Drift stable. Set your heading.","ok"); G.st="nav_heading"; tell(G,"driftOk",{p:cname(s)},s.fac); if(s.fac==="HEART") gainPts(G,s,1,"a stable drift"); }
  else if(s.mastery&&s.mastery.DFT){ log(G,"Drift failed, but a master's hand keeps the helm. Set your heading.","bad"); G.st="nav_heading"; }
  else if(pas(s,"WINDCAPT")){ log(G,"Drift failed, but KALI keeps the helm. Set your heading (no lock-on this turn).","bad"); tell(G,"driftFail",{p:cname(s)},s.fac); G.st="nav_heading"; }
  else { if(G.nat!==1) s.o=mod(s.o+(rnd(G,2)===1?-1:1),6); log(G,`Drift failed — spun out to ${DIR_NAMES[s.o]}.`,"bad"); tell(G,"driftFail",{p:cname(s)},s.fac); G.st="done"; }
}
function doLock(G){
  const s=S(G), t=tgt(G);
  // a stable drift steadies the guns: lock-on needs no roll
  s.f.locked=true; s.f.lockUsed=true; log(G,"Lock confirmed: +4 to hit, or cripple a system or crew.","ok"); G.st="atk_debuff";
}
function doFire(G){
  const s=S(G), t=tgt(G), ai=arcInfo(s,t);
  const ac=R.BASE_AC+R.AC_DIST[ai.range-1]+(cls(t).ac||0)+(t.tour&&t.cls==="RELIC"?1:0);   // the race: the Toma hovers, +1 AC            // small hulls are harder to hit
  s.f.shots++;
  // Twin guns (Trem): one shot, two attack rolls; each hit does half damage.
  const rolls=cls(s).twin?2:1; let hits=0;
  for(let i=0;i<rolls;i++){
    const stormPen=windNow(G)!==null&&!s.f.locked?-2:0;                 // storm: shots without a lock are harder
    const hit=rollCheck(G,rolls>1?`ATTACK ${i+1}/2`:"ATTACK",20,[[s.f.locked&&s.f.aimHit?R.LOCK_BONUS:0,"lock"],[s.sys.wpn,"WPN"],[cls(s).atk,"hull class"],[hullPen(s),"hull"],[-crip(s,"WEAPONS"),"crippled"],[stormPen,"storm"],...crewMods(s,"ATK",t,true)],ac,"AC",s.pid);
    if(G.st==="over"||checkWin(G)) return;
    ev(G,{t:"shot",from:s.pid,to:t.pid,hit});
    if(hit) hits++;
    if(hit&&G.roll.die>=19&&s.mastery&&s.mastery.WPN) s.f.dbl=true;
  }
  G.hits=hits;
  if(hits&&s.fac==="MACHINE") gainPts(G,s,1,"a hit");
  const ok=hits>0;
  if(ok){ log(G,hits>1?"Two hits! Roll damage.":"Hit! Roll damage.","ok"); G.st="atk_dmg"; }
  else { log(G,"Shot missed.","bad"); tell(G,"miss",{p:cname(s),t:cname(t)},s.fac); ev(G,{t:"miss",pid:t.pid}); s.f.locked=false; s.f.debuff=null; s.f.aimHit=false; G.st="atk_menu"; }
}
function doDamage(G){
  const s=S(G), t=tgt(G), hits=G.hits||1;
  s.f.hit=true;
  tell(G,"hit",{p:cname(s),t:cname(t)},s.fac);
  for(let i=0;i<hits&&t.hp>0;i++){
    const tour=isTour(G), mods=[[R.DMG_BONUS,"base"],[s.sys.wpn,"WPN"],[tour?Math.ceil(s.upg.wpn*TOUR.WPN_DMG):s.upg.wpn,"forged"],[cls(s).dmg,"hull class"],[-crip(s,"WEAPONS"),"crippled"],
      [pas(s,"HARPOON")?1:0,"FILOK"],[s.fac==="MACHINE"&&!s.tour?1:0,"Mirdun"],[t.brace?-3:0,"brace"],[tour&&s.cls==="SKIFF"?-2:0,"light guns"],
      [tour&&t.cls==="HAULER"?-TOUR.HULK_ARMOR:0,"Hulk plating"],[tour&&t.mastery.HULL&&!t.hardHit?-2:0,"mastered hull"]].filter(x=>x[0]!==0), v=rnd(G,6);
    let raw=Math.max(1,v+mods.reduce((a,x)=>a+x[0],0)); if(s.f.dbl){ raw*=2; mods.push([raw/2,"mastered weapons ×2"]); }
    if(tour&&t.mastery.HULL) t.hardHit=true;
    const n=cls(s).half?Math.ceil(raw/2):raw;
    if(cls(s).half) mods.push([n-raw,"twin guns ½"]);
    G.roll={label:hits>1?`DAMAGE ${i+1}/${hits}`:"DAMAGE",sides:6,die:v,mods,total:n,dmg:true,pid:s.pid};
    ev(G,{t:"roll",roll:{...G.roll}});
    damage(G,t,n);
  }
  G.hits=0; s.f.dbl=false;
  if(isTour(G)){
    if(checkWin(G)) return;
    if(s.f.debuff==="STEAL"){ s.f.debuff=null; s.f.locked=false; if(steal(G,s,t)) return; }
    else if(s.cls==="SKIFF"&&!s.f.debuff) sting(G,s,t);
  }
  if(t.hp>0&&t.relic&&s.f.locked){ t.relic=false; G.relic={q:t.q,r:t.r,carrier:null};  // only a locked-on hit knocks the relic loose
    log(G,`${shipName(t)} takes an aimed hit and drops the relic! It lies on the sand, free for anyone.`,"bad"); tell(G,"relicLost",{p:cname(t)},t.fac); }
  if(t.hp>0&&s.f.debuff){
    if(s.f.debuff==="CREW") stunCrew(G,t,s);
    else { t.dmg[s.f.debuff]+=R.CRIPPLE; log(G,`Critical: ${shipName(t)} ${s.f.debuff.toLowerCase()} −${R.CRIPPLE}.`,"bad"); tell(G,"crit",{t:cname(t),s:s.f.debuff.toLowerCase()},t.fac); }
  }
  s.f.debuff=null; s.f.locked=false; s.f.aimHit=false;
  if(checkWin(G)) return;
  G.st="atk_menu";
}
function doRepair(G){
  const s=S(G);
  const v=rnd(G,4), extra=(pas(s,"MECHANIC")?1:0)+(pas(s,"FORGE")?1:0)+cls(s).rep, heal=Math.max(1,v+extra);
  s.parts--; s.hp=Math.min(s.maxHp,s.hp+heal);
  G.roll={label:"REPAIR",sides:4,die:v,mods:[[extra,"crew/class/faction"]].filter(x=>x[0]),total:heal,heal:true,pid:s.pid};
  ev(G,{t:"roll",roll:{...G.roll}});
  log(G,`Repaired ${heal} hull. Parts left: ${s.parts}.`,"ok"); tell(G,"repair",{p:cname(s)},s.fac); integrity(G,s);
}
function useOrder(G,i,arg){
  const s=S(G), c=s.crew[i], d=CREW_BY[c.key];
  if(s.tour){ const a=TAB[c.key]; s.pts-=a.cost; c.rest=a.cd+1; c.used=G.turn; c.n=(c.n||0)+1;
    switch(c.key){
      case "IRONCAPT": s.iron=true; break;
      case "FORGE": s.forge=true; break;
      case "HARPOON": other(G,s).slowed=true; break;
      case "MECHANIC": s.jury=true; break;
      case "TECH": s.surge=3; break;
      case "QM": G.traps[wreckAt(G,s.q,s.r).k]=s.pid; break;
      case "CAPTAIN": G.queue.splice(G.qi+1,0,G.phase); G.repeated=true; break;
      case "ELDER": s.holdLine=true; break;
      case "GUNNER": s.f.shots=Math.max(0,s.f.shots-1); break;
      case "BULWARK": s.brace=true; break;
      case "ECO": other(G,s).storm=true; break;
      case "MEDIC": { const h=Math.min(3,s.maxHp-s.hp); s.hp+=h; integrity(G,s); break; }
      case "WINDCAPT": s.song=true; break;
      case "STORMCAPT": s.ram=true; break;
      case "ACE": s.autoBoost=true; break;
      case "DRIFTER": s.evasive=true; break;
      case "SPOTTER": s.f.locked=true; s.f.lockUsed=true; G.st="atk_debuff"; break;
      case "JAMMER": other(G,s).jamW=true; break;
    }
    log(G,`${d.name}: ${a.name}! ${a.text}. (−${a.cost} point${a.cost>1?"s":""}, ${s.pts} left)`,"crew");
    tell(G,"order",{c:d.name,p:cname(s),o:a.name},s.fac); ev(G,{t:"order",pid:s.pid,text:a.name});
    return;
  }
  switch(c.key){
    case "CAPTAIN": G.queue.splice(G.qi+1,0,G.phase); G.repeated=true; log(G,`${G.phase} phase will repeat.`); break;
    case "ACE": s.autoBoost=true; break;
    case "DRIFTER": s.evasive=true; break;
    case "GUNNER": s.f.shots=Math.max(0,s.f.shots-1); break;
    case "SPOTTER": s.f.locked=true; s.f.lockUsed=true; G.st="atk_debuff"; break;
    case "JAMMER": tgt(G).jamW=true; break;
    case "MECHANIC": s.jury=true; log(G,"PEYO jury-rigs the crippled systems: they work normally until the end of this turn.","ok"); break;
    case "TECH": s.surge=5; break;
    case "QM": addParts(s,2); break;
    case "IRONCAPT": stunCrew(G,other(G,s),s); break;
    case "HARPOON": { const t=other(G,s), r=rnd(G,6);
      if(r<=4){ const k=["SPEED","BOOST","DRIFT","WEAPONS"][r-1]; t.dmg[k]+=R.CRIPPLE; log(G,`Chain shot d6 ${r}: ${shipName(t)} ${k.toLowerCase()} −${R.CRIPPLE}.`,"bad"); tell(G,"crit",{t:cname(t),s:k.toLowerCase()},t.fac); }
      else if(!t.lostPhase){ const r2=rnd(G,6); t.lostPhase=r2<=3?"NAV":"ENG"; log(G,`Chain shot d6 ${r}: fire in the engines! d6 ${r2}: ${shipName(t)} loses ${t.lostPhase} next turn.`,"bad"); tell(G,"fire",{p:cname(s),t:cname(t),s:t.lostPhase==="NAV"?"drive":"power plant"},s.fac); }
      else { t.dmg.SPEED++; log(G,`Chain shot d6 ${r}: the engines already burn; ${shipName(t)} speed −1.`,"bad"); }
      break; }
    case "BULWARK": s.brace=true; break;
    case "ECO": other(G,s).storm=true; break;
    case "MEDIC": { const h=Math.min(3,s.maxHp-s.hp); s.hp+=h; log(G,`MAKAO patches ${h} hull.`,"ok"); integrity(G,s); break; }
    case "WINDCAPT": s.tailwind=true; break;
    case "FORGE": if(s.tour){ s.parts--; const n=install(G,s,arg,1,false); log(G,`TALO forges a ${PIECE_NAMES[arg]} piece from a spare part: ${n?"+"+n:"progress toward the next level"}.`,"ok"); break; }
      { const k=FORGE_STATS.find(x=>x[0]===arg)[1]; s.parts--; s.upg[k]=1;
      if(k==="hull"){ s.maxHp+=2; s.hp+=2; } log(G,`TALO forges: ${arg==="HULL"?"+2 hull":"+1 "+arg} for the rest of the game.`,"ok"); break; }
    case "ELDER": { const up=s.crew.filter(x=>x!==c&&x.rest>0); up.forEach(x=>x.rest=0);
      log(G,`All hands: ${up.map(x=>CREW_BY[x.key].name).join(", ")} ready again.`,"crew"); break; }
    case "STORMCAPT": s.ram=true; break;
  }
  // counts down at the start of each of your turns: rest n+1 now = sits out your next n turns
  c.rest=(s.fac==="WIND"?1:R.REST)+1; c.used=G.turn; c.n=(c.n||0)+1;
  log(G,`Order: ${d.name} — ${d.order}. ${d.text}.`,"crew");
  if(CREW_TALES[d.key]){ const o=CREW_TALES[d.key], h=hashStr(G.seed+":"+G.moves.length+":"+d.key); let x=o[h%o.length];
    for(const [k,v] of [["p",cname(s)],["t",cname(other(G,s))]]) x=x.split("{"+k+"}").join(v); G.story.unshift(x); if(G.story.length>40) G.story.pop(); ev(G,{t:"story",text:x}); }
  else tell(G,"order",{c:d.name,p:cname(s),o:d.order},s.fac);
  ev(G,{t:"order",pid:s.pid,text:d.order});
}

// ---------------- THE OLYMPIC RACE (mode TOUR) ----------------
// Faction points: +1 every turn, +1 per successful dig, +1 per faction success (Mirdun a hit, Vesti a stable
// drift, Yol a successful boost). They bank up to 3 (Great Run 5) and reset each stage. Each crew member
// brings one ability: generalists change every roll and cost 3, specialists do one thing and cost 1-2.
// Cooldowns count your own turns; 99 = once per stage. One step on the ladder = 4 points on the d20.
const TAB={
  IRONCAPT:{name:"Iron Rule",cost:3,cd:4,gen:true,text:"All your rolls +4 this turn"},
  FORGE:   {name:"Deep Forge",cost:2,cd:3,text:"This turn: +4 to every chamber of a delve"},
  HARPOON: {name:"Harpoon",cost:2,cd:3,text:"After a hit: the enemy flies 1 hex at most on its next turn"},
  MECHANIC:{name:"Jury-Rig",cost:1,cd:2,text:"Your crippled systems work normally this turn"},
  TECH:    {name:"Surge",cost:1,cd:2,text:"+3 to your next roll this turn"},
  QM:      {name:"Booby Trap",cost:2,cd:3,text:"Trap the wreck you are on: the enemy's next delve there blows up at the hatch (3 damage)"},
  CAPTAIN: {name:"Battle Stations",cost:1,cd:5,text:"Repeat this NAV or ENG phase once"},
  ELDER:   {name:"Hold the Line",cost:1,cd:2,text:"No theft from your hold until your next turn"},
  GUNNER:  {name:"Double Tap",cost:2,cd:2,text:"Fire again this phase"},
  BULWARK: {name:"Brace",cost:2,cd:2,text:"Damage you take −3 until your next turn"},
  ECO:     {name:"Sandstorm",cost:3,cd:99,gen:true,text:"All enemy rolls −4 on their next turn (once per stage)"},
  MEDIC:   {name:"Patch Up",cost:1,cd:3,text:"Heal 3 hull"},
  WINDCAPT:{name:"Song of the Wind",cost:3,cd:4,gen:true,text:"Your boost and drift +4 this turn; enemy attacks on you −4 until your next turn"},
  STORMCAPT:{name:"Ram!",cost:2,cd:2,text:"Your ram this turn hits 3 harder and its boarders grab 2 relics (any ship can ram: end the move on the enemy)"},
  ACE:     {name:"Afterburn",cost:1,cd:2,text:"Your next boost succeeds"},
  DRIFTER: {name:"Evasive",cost:1,cd:2,text:"No lock-on against you until your next turn"},
  SPOTTER: {name:"Spotter",cost:1,cd:2,text:"Lock on without a stable drift"},
  JAMMER:  {name:"Jam",cost:1,cd:2,text:"Enemy attacks −4 on their next turn"},
};
const DELVE_ORDERS=["IRONCAPT","FORGE","TECH","MEDIC"];   // abilities usable inside a wreck
// What each crew member is good for in the race, shown on the crew cards: above ground (0–3 stars and what for);
// below ground comes from the delve skill (DLV) and the hazards the faction knows.
const ABOVE={IRONCAPT:[3,"fight"],FORGE:[0,"delve"],HARPOON:[2,"fight"],MECHANIC:[1,"repair"],TECH:[2,"any roll"],QM:[1,"trap a wreck"],
  CAPTAIN:[3,"fly or power"],ELDER:[1,"guard the hold"],GUNNER:[3,"fight"],BULWARK:[2,"take hits"],ECO:[3,"fight"],MEDIC:[2,"repair"],
  WINDCAPT:[3,"fly"],STORMCAPT:[3,"ram"],ACE:[2,"fly"],DRIFTER:[2,"dodge"],SPOTTER:[2,"fight"],JAMMER:[2,"dodge"]};
const POINT_FOR={MACHINE:"a hit",HEART:"a stable drift",WIND:"a successful boost"};
function gainPts(G,s,n,why){ if(!s.tour||n<=0) return; const cap=G.tour&&G.tour.great?5:3, b=s.pts||0; s.pts=Math.min(cap,b+n); if(s.pts>b&&why) log(G,`${shipName(s)} +${s.pts-b} faction point${s.pts-b>1?"s":""} (${why}): ${s.pts}/${cap}.`,"crew"); }
// A festival of the bazaars and the faction conglomerates: one ship, one crew, stage after stage.
// A stage is won by sinking the enemy or by holding 3 relics. Stages 1 and 2 are heats; from stage 3 on, two stage
// wins in a row win the race (after 5 stages: the most stage wins). Loot is the game: small hulls get +1 from every
// piece and higher ceilings, the Hulk a low ceiling, and weapons pieces add damage as well. At match point the next stage is the Great Run.
// Wrecks are delved in the ENG phase, chamber by chamber: relics, pieces (permanent upgrades) or spare parts.
// Damage, parts and upgrades carry over; between stages the Bazaar buys the relics for parts.
const TOUR={STAGE_TURNS:48,MAX_STAGES:5,RELICS_TO_WIN:3,ROOMS:[2,3,4],SRCH_DC:[9,11,13],HAZ_GAP:6,NAV_EASE:{BOOST:2,DRIFT:4},NAV_SIZE:{Small:0,Large:2,Huge:2},SMALL:{CORE:1,PIECE:1,CEIL:2},WPN_DMG:1,SIZE_CEIL:{Small:2,Large:0,Huge:-5},FIT:3,HURT:2,VAULT:[45,70,85],STRAY:[5,10,14],PIECE:[62,66,70],CEIL:9,CEIL_LEG:13,
  HOLD:{SKIFF:4,HAULER:8,DREAD:5,RELIC:3},ESC:{DC:11,HEAVY:3,FAST:6,SPARE:1},CRANE:{HAULER:3},DIG_BONUS:{HAULER:2,RELIC:2},SLIP:{RELIC:3},CREW_TO_ACT:{RELIC:0},DIG_SPEED:{SKIFF:2},STEAL:{DREAD:2},
  DEPTHS:{WASTE:[45,40,15],CANYON:[35,45,20],LABYRINTH:[10,35,55]},        // shallow, buried, deep (%) by map
  FAVOURITE:{SKIFF:"WASTE",HAULER:"LABYRINTH",DREAD:"CANYON",RELIC:"WASTE"},
  STING:{RELIC:"DRIFT",SKIFF:"DRIFT",DREAD:"WEAPONS",HAULER:"WEAPONS"}, HULK_ARMOR:2,
  RAM_AI_DC:14,RAM:{BASE:1,SPEED:3,CLS:{DREAD:1,HAULER:1,SKIFF:0,RELIC:0},SELF:{DREAD:0,HAULER:0,SKIFF:1,RELIC:1},THESSA:3}};
const PIECES=["BST","DFT","WPN","HULL"];   // pieces only buff a stat; energy comes from relics (old-world energy cores)
const PIECE_NAMES={BST:"boost",DFT:"drift",WPN:"weapons",HULL:"hull",ENG:"energy",RELIC:"relic"};
const DEPTH_NAMES=["shallow","buried","deep"];
const isTour=G=>!!(G.cfg&&G.cfg.mode==="TOUR");
const smallHull=s=>s.cls==="SKIFF"||s.cls==="RELIC";
const relicsHeld=s=>(s.hold||[]).filter(x=>x==="RELIC").length;
const holdCap=s=>TOUR.HOLD[s.cls]||4;
const tSeed=G=>G.tseed||G.seed;
// THE DELVE. A wreck is an old-world hull buried in the sand: 2 chambers deep (shallow), 3 (buried) or 4 (deep), the
// vault (deep: the core) at the bottom. Rooms, hazards and finds come from the stage seed: the same for both players.
// Stop on a wreck; in ENG, before moving, send a party of 1 or 2 crew in. The party stays down from turn to turn and
// works one chamber a turn. Each delver rolls a d20; with two, you see both dice and choose who faces the hazard
// and who searches (one delver: the same die does both). Hazard check: d20 + 3 if the delver's faction knows the
// hazard (+2 on a Toma: it slips past). Search check: d20 + the delver's delve skill (+2 on a Hulk: heavy tools).
// A failed hazard hurts that delver: back to the ship, out of action for 2 turns. A party with nobody left drops
// its haul in that chamber for whoever clears it next. A failed search leaves the find: try again next turn.
// While a party is down, the ship is anchored: no NAV, an easy target (+2 to hit it); with 2 crew still aboard it may
// plan ENG or ATK. The turn the party climbs back out, it may plan ENG or ATK as well.
const ROOMS={
  BRIDGE:  {name:"Battleship bridge",find:["DFT","BST"],text:"Cracked screens, empty helm chairs, the dune pressing at the great windows."},
  MALL:    {name:"Ancient mall",find:["BST","DFT","HULL"],text:"Moving stairs stopped a thousand years ago; the dune pours in through the glass roof."},
  FACTORY: {name:"Dead factory",find:["WPN","HULL"],text:"Hooks on chains, cold presses, a walkway over the dark."},
  PYRAMID: {name:"Pyramid hold",find:["HULL","BST"],text:"A pyramid of pale glass among the crates, lit from inside. Nobody knows what it was for."},
  VENTS:   {name:"Air shafts",find:["BST","DFT"],text:"Two great fans, tall as a mast, still turning in the draught from the dune."},
  GATES:   {name:"The gates",find:["WPN","HULL"],text:"Barred gates and a bolt as long as a ship. Somebody wanted to keep something in."},
  FERRY:   {name:"The ferry",find:["DFT","BST"],text:"A drowned transit tunnel, a river of black sand, and a half-sunken car that still glides on it. Something pale stands at its front with a pole."},
  ASPHODEL:{name:"Fields of shades",find:["WPN","HULL"],text:"A plaza under a cracked dome, grey weeds in the dust, and crowds of pale light frozen mid-step: a festival of the dead."},
  VAULT:   {name:"Vault",find:["RELIC"],text:"A wheel-locked door at the bottom of the wreck, half a ship thick. Something old waits behind it."},
  CORE:    {name:"The core",find:["RELIC"],text:"The wreck's heart, fallen on its side in a nest of cables. It still glows."}};
const HAZARDS={
  SAND:    {name:"Sand",fac:"HEART",text:"The ceiling sags under the dune.",fit:"Vesti hands read sand like water",fail:"The ceiling gives way!"},
  WIRES:   {name:"Live wires",fac:"MACHINE",text:"Old cables still hum with power.",fit:"Mirdun hands know old wiring",fail:"Live wires!"},
  SENTINEL:{name:"Cyclops",fac:"MACHINE",dmg:2,text:"A sentinel with one great round eye still watches the dark.",fit:"Mirdun hands know how to keep an old machine asleep",fail:"The cyclops wakes: its one eye opens and it fires!"},
  GIANTS:  {name:"Giants",fac:"MACHINE",dmg:2,text:"Scrap giants on the rim above, boulders in their hands.",fit:"Mirdun hands know the giants' old machines",fail:"The giants hurl their boulders!"},
  SHADES:  {name:"Shades",fac:"HEART",text:"Pale shades of the old world, flickering, reaching out.",fit:"Vesti hands walk among the dead without looking back",fail:"The shades crowd in and someone follows them!"},
  SIRENS:  {name:"Singing beacon",fac:"WIND",text:"An old beacon still sings down here, and the song pulls.",fit:"Yol hands stop their ears and lash the walker",fail:"The song takes someone into the dark!"},
  COLLAPSE:{name:"Collapse",fac:"HEART",text:"Cracked glass and hanging signs overhead; the roof groans under the dune.",fit:"Vesti hands hear the stone before it moves",fail:"The roof comes down!"},
  ACCIDENT:{name:"Accident",fac:"WIND",text:"Rusted chains and hooks sway over a long drop.",fit:"Yol hands are quick on their feet",fail:"A chain snaps and someone falls!"}};
// delve skill (search): the hands-on and the canny dig best; pilots belong at the helm
const DLV={IRONCAPT:0,FORGE:3,HARPOON:1,MECHANIC:2,TECH:2,QM:3, CAPTAIN:0,ELDER:2,GUNNER:0,BULWARK:1,ECO:2,MEDIC:1,
  WINDCAPT:0,STORMCAPT:1,ACE:-1,DRIFTER:-1,SPOTTER:2,JAMMER:1};
const ROOM_KINDS=["BRIDGE","MALL","FACTORY","PYRAMID","VENTS","GATES","FERRY","ASPHODEL"],
  HAZ_KINDS=["SAND","SAND","COLLAPSE","SHADES","SHADES","WIRES","WIRES","SENTINEL","GIANTS","GIANTS","ACCIDENT","ACCIDENT","ACCIDENT","SIRENS","SIRENS"];   // 5 each faction knows; the cyclops is rare
const theRoom=k=>{ const n=ROOMS[k].name.toLowerCase(); return n.startsWith("the ")?n:"the "+n; };   // "the armoury", "the gates"
const isVault=k=>k==="VAULT"||k==="CORE";   // the bottom chamber: the relic
const ITEM_NAMES={PARTS:"2 spare parts",PART:"1 spare part",RELIC:"a relic",BST:"a boost piece",DFT:"a drift piece",WPN:"a weapons piece",HULL:"a hull piece",ENG:"an energy piece",
  "BST+":"a RARE boost piece","DFT+":"a RARE drift piece","WPN+":"a RARE weapons piece","HULL+":"a RARE hull piece","ENG+":"a RARE energy piece",
  "BST++":"a VERY RARE boost piece","DFT++":"a VERY RARE drift piece","WPN++":"a VERY RARE weapons piece","HULL++":"a VERY RARE hull piece"};
// Rarity: spare parts (common), pieces (+1), RARE pieces (old-world make, +2: from a vault, or a clean search of a
// piece), VERY RARE pieces (an old-world masterwork, +3: a natural 20 on the find, or a lucky vault), relics (energy
// cores). A rare piece is the piece key with a "+", a very rare one with "++".
const isRare=x=>typeof x==="string"&&x.endsWith("+"), baseItem=x=>typeof x==="string"?x.replace(/\++$/,""):x;
const tier=x=>typeof x==="string"&&x.endsWith("++")?3:isRare(x)?2:1;
const rarity=x=>x==="RELIC"?"relic":tier(x)===3?"vrare":isRare(x)?"rare":PIECES.includes(x)?"piece":"common";
// the vault's relic odds: deeper is richer; a glint (hint) raises them
const relicChance=(s,w)=>Math.min(95,Math.round(TOUR.VAULT[w.depth]*(w.hint?1.3:0.7)));
function wreckPlan(G,k,depth,hint){
  const n=TOUR.ROOMS[depth], out=[];
  for(let i=0;i<n;i++){ const h=hashStr(tSeed(G)+":room:"+k+":"+i), u=hashStr(tSeed(G)+":find:"+k+":"+i)%100, last=i===n-1;
    const kind=last?(depth===2?"CORE":"VAULT"):ROOM_KINDS[h%ROOM_KINDS.length], f=ROOMS[kind].find.filter(x=>x!=="RELIC");
    const pick=f.length?f[(h>>>16)%f.length]:PIECES[(h>>>16)%PIECES.length];
    const find=last?(u<relicChance(null,{depth,hint})?"RELIC":PIECES[(h>>>16)%PIECES.length]+(u%3===0?"++":"+"))   // the vault: a relic, or a rare (1 in 3: very rare) piece
      :u<TOUR.STRAY[depth]?"RELIC":u<TOUR.STRAY[depth]+TOUR.PIECE[depth]?pick:"PARTS";
    const sdc=TOUR.SRCH_DC[depth]+i+(last?1:0); out.push({kind,hz:HAZ_KINDS[(h>>>8)%HAZ_KINDS.length],find,sdc,hdc:sdc-TOUR.HAZ_GAP}); }
  return out;
}
// a wreck's depth, its chambers, how many are cleared, and anything dropped inside
function wreckAt(G,q,r){
  if(terrain(q,r)!==4) return null;
  const k=q+","+r, h=hashStr(tSeed(G)+":w:"+k)%100, D=TOUR.DEPTHS[G.cfg.map]||TOUR.DEPTHS.WASTE;
  const depth=h<D[0]?0:h<D[0]+D[1]?1:2, hint=hashStr(tSeed(G)+":h:"+k)%100<50;
  const st=G.wrecks&&G.wrecks[k]||{c:0,stash:[]}, rooms=TOUR.ROOMS[depth];
  return {k,q,r,depth,hint,rooms,c:st.c,stash:st.stash,digs:rooms-st.c};
}
const digSpeed=s=>TOUR.DIG_SPEED[s.cls]||0;   // hexes you may fly before sending a party in (only the Lembo)
const delvers=s=>s.crew.map((c,i)=>i).filter(i=>!s.crew[i].stun&&!(s.crew[i].hurt>0));
function canDig(G,s){
  if(!isTour(G)||shutDown(s)||s.party||s.f.anchored) return false;
  const w=wreckAt(G,s.q,s.r);
  return !!(w&&w.digs>0&&(s.f.moved||0)<=digSpeed(s)&&delvers(s).length);
}
const nextRoom=(G,w)=>wreckPlan(G,w.k,w.depth,w.hint)[Math.min(w.c,w.rooms-1)];   // what the party would face first
const aboard=s=>s.crew.length-(s.party?s.party.crew.length:0);
const crewToAct=s=>TOUR.CREW_TO_ACT[s.cls]??2;   // hands needed aboard to sail a phase while a party is down (the Toma half-steers itself: 0)
const inParty=(s,i)=>!!(s.party&&s.party.crew.includes(i));
// One d20 per chamber, led by one delver. Two below: roll with ADVANTAGE (two dice, keep the higher) and the ship
// above has DISADVANTAGE on its own rolls; one below: disadvantage in the dark, advantage aboard. The effect aboard
// lasts until the end of the ship's next turn. Result: total >= search DC finds it; else if total + hazard guard is
// below the hazard DC (search DC - 6) the hazard springs and the leader is hurt; else nothing yet. Nat 20 finds, nat 1 springs.
// [search mods, hazard guard] for crew i leading in chamber r
function delveChecks(G,s,i,r,mods){
  const key=s.crew[i].key;
  return [[[DLV[key]||0,CREW_BY[key].name+"'s delve skill"],[TOUR.DIG_BONUS[s.cls]||0,s.cls==="RELIC"?"light hands":"heavy tools"],...mods],
          [[CREW_BY[key].f===HAZARDS[r.hz].fac?TOUR.FIT:0,CREW_BY[key].name+" knows "+HAZARDS[r.hz].name.toLowerCase()],[TOUR.SLIP[s.cls]||0,"slips past"]]];
}
const sumM=m=>m.reduce((a,x)=>a+x[0],0);
const delveMode=(n,s)=>n>=2||(s&&tomaTech(s))?"adv":"dis";   // the roll below: two delvers advantage, one disadvantage; Toma crews always advantage (old-world suits)
// the outcome of one kept die
function delveOutcome(die,sm,guard,r){ const t=die+sm;
  if(die===20) return "find"; if(die===1) return "hurt";
  return t>=r.sdc?"find":t+guard<r.hdc?"hurt":"none"; }
// {find, hurt} in % for crew `lead` leading a party of `size` in chamber r
function partyOdds(G,s,lead,r,size){
  const d=s.party; if(lead==null) lead=d.crew[0]; r=r||d.plan[d.at]; size=size||(d?d.crew.length:1);
  const [sm,gm]=delveChecks(G,s,lead,r,crewMods(s,"DIG",null,false)), smv=sumM(sm), g=sumM(gm), mode=delveMode(size,s);
  let f=0, h=0;
  for(let a=1;a<=20;a++) for(let b=1;b<=20;b++){ const k=mode==="adv"?Math.max(a,b):Math.min(a,b), o=delveOutcome(k,smv,g,r); if(o==="find") f++; else if(o==="hurt") h++; }
  return {find:Math.round(f/4),hurt:Math.round(h/4)};
}
// advantage or disadvantage on the ship's own rolls, set by the last delve roll, until the end of its next turn
// TOMA TECH: the Toma's old-world ship runs itself, so its short-handed spell aboard is a turn shorter, and its lift
// carries the party one chamber up when the vault wakes
const tomaTech=s=>s.cls==="RELIC";
function setTop(s,n){ const m=n>=2?"dis":"adv"; s.top={m,left:m==="dis"&&tomaTech(s)?1:2}; }   // the Toma half-runs itself: short-handed one turn less
// After the party's action: back into the turn. On the turn it went in, the rest of the turn is spent (no NAV; ATK only
// with 2 crew aboard). On later turns: with 2 crew aboard (or the party back on board), plan ENG or ATK; else the turn ends.
function partyNext(G){
  if(G.st==="stage_over"||G.st==="over") return;
  const s=S(G);
  if(G.delveCtx==="enter"){ const left=G.queue.slice(G.qi+1), keep=left.filter(p=>p==="ATK"&&s.party&&aboard(s)>=crewToAct(s));
    const drop=left.filter(p=>!keep.includes(p)); if(drop.length) log(G,`The ship is anchored over the wreck: no ${drop.join(" or ")} this turn.`,"",s.pid);
    s.f.anchored=true; G.queue=G.queue.slice(0,G.qi+1).concat(keep); G.st="eng"; endPhase(G); return; }
  s.f.anchored=true;
  if(s.party&&aboard(s)<crewToAct(s)){ log(G,`${shipName(s)} waits over the wreck: too few hands aboard to sail or fight.`,"",s.pid); endTurn(G); return; }
  G.phase="CMD"; G.st="cmd"; G.queue=[]; G.qi=0;
}
function setWreck(G,w,c,stash){ G.wrecks[w.k]={c,stash}; if(c>=w.rooms&&!G.looted.includes(w.k)) G.looted.push(w.k); }
// ENG: send the party in (1 or 2 crew) and work the first chamber at once
function doDig(G,idx){
  const s=S(G), w=wreckAt(G,s.q,s.r);
  s.party={pid:s.pid,k:w.k,q:w.q,r:w.r,depth:w.depth,hint:w.hint,plan:wreckPlan(G,w.k,w.depth,w.hint),at:w.c,start:w.c,crew:idx,size:idx.length,haul:[],steps:[],end:null,dropped:0};
  G.delveCtx="enter"; s.f.dug=true;
  log(G,`${shipName(s)}'s crew climbs into the ${DEPTH_NAMES[w.depth]} wreck: ${idx.map(i=>CREW_BY[s.crew[i].key].name).join(" and ")} go${idx.length>1?"":"es"} down${idx.length>1?` (${CREW_BY[s.crew[idx[0]].key].name} leads)`:""}.`,"ok",s.pid);
  log(G,`${shipName(s)} anchors over the wreck.`);                                // all the enemy sees
  if(G.traps[w.k]&&G.traps[w.k]!==s.pid){ delete G.traps[w.k];
    log(G,"BOOBY TRAP! The hatch blows up in the crew's faces: 3 damage. They pull back out.","bad");
    s.party.end="trap"; damage(G,s,3); if(!checkWin(G)) finishParty(G); return; }
  revealRoom(G,s); workRoom(G,idx[0]);
}
function revealRoom(G,s){ const d=s.party, r=d.plan[d.at], w=wreckAt(G,d.q,d.r);
  log(G,`Chamber ${d.at+1} of ${d.plan.length}: ${theRoom(r.kind)}. ${ITEM_NAMES[r.find]} to find (DC ${r.sdc}); ${HAZARDS[r.hz].name.toLowerCase()} below ${r.hdc}.${w.stash.length&&d.at===w.c?" Someone dropped a haul in here.":""}`,"",s.pid); }
// one roll for the chamber, led by crew `lead`, with advantage (two below) or disadvantage (one)
function workRoom(G,lead){
  const s=S(G), d=s.party, r=d.plan[d.at], w=wreckAt(G,d.q,d.r), mods=crewMods(s,"DIG",null,true), mode=delveMode(d.crew.length,s);
  const [sm,gm]=delveChecks(G,s,lead,r,mods), smv=sumM(sm), g=sumM(gm);
  const a=rnd(G,20), b=rnd(G,20), die=mode==="adv"?Math.max(a,b):Math.min(a,b), total=die+smv, out=delveOutcome(die,smv,g,r);
  const ln=CREW_BY[s.crew[lead].key].name, mw=mode==="adv"?"advantage":"disadvantage";
  log(G,`${ln} leads in ${theRoom(r.kind)} with ${mw} (${a} and ${b}): ${die}${sm.filter(x=>x[0]).map(x=>` ${x[0]>0?"+":""}${x[0]} ${x[1]}`).join("")} = ${total} vs DC ${r.sdc}${g?` (guard +${g} vs ${HAZARDS[r.hz].name.toLowerCase()})`:""}: ${out==="find"?"found":out==="hurt"?HAZARDS[r.hz].name.toUpperCase()+"!":"nothing yet"}.`,out==="hurt"?"bad":"ok",s.pid);
  G.roll={label:`DELVE: ${ln} (${mw}: ${a}·${b})`,sides:20,die,mods:sm.filter(x=>x[0]),total,vs:`DC ${r.sdc}`,ok:out==="find",pid:s.pid,nat:die===1||die===20?die:0};
  ev(G,{t:"roll",roll:{...G.roll},priv:s.pid});
  setTop(s,d.crew.length);
  log(G,`Aboard, ${shipName(s)} rolls with ${s.top.m==="adv"?"advantage (more hands on deck)":"disadvantage (short-handed)"} until the end of ${s.top.left===1?"this turn (the Toma half-runs itself)":"its next turn"}.`,"",s.pid);
  const step={i:d.at,kind:r.kind,hz:r.hz,lead:s.crew[lead].key,mode,dice:[a,b],die,total,dc:r.sdc,hdc:r.hdc,guard:g,out,ok:out==="find"};
  d.steps.push(step);
  if(out==="hurt"){ const c=s.crew[lead]; c.hurt=TOUR.HURT; c.rest=Math.max(c.rest,TOUR.HURT);
    log(G,`${HAZARDS[r.hz].fail} ${ln} is hurt and carried back to the ship (out for ${TOUR.HURT} turns).`,"bad",s.pid);
    ev(G,{t:"order",pid:s.pid,priv:s.pid,text:HAZARDS[r.hz].name+"!"});
    d.crew=d.crew.filter(i=>i!==lead);
    if(HAZARDS[r.hz].dmg){ damage(G,s,HAZARDS[r.hz].dmg); if(checkWin(G)) return; } }
  if(out==="find"){
    step.find=r.find; d.haul.push(r.find);
    if(w.stash.length){ step.stash=w.stash.slice(); d.haul.push(...w.stash); log(G,`They find what someone dropped here: ${w.stash.map(x=>ITEM_NAMES[x]).join(", ")}.`,"ok",s.pid); }
    if(die===20&&PIECES.includes(baseItem(r.find))&&tier(r.find)<3){ step.clean=true;   // a natural 20 on a piece: a masterwork
      const x=baseItem(r.find)+"++"; d.haul[d.haul.indexOf(r.find)]=x; step.find=x; }
    else if(total>=r.sdc+5&&!isVault(r.kind)){ step.clean=true;             // a clean search: a piece of old-world make, or a part more
      if(PIECES.includes(r.find)){ d.haul[d.haul.indexOf(r.find)]=r.find+"+"; step.find=r.find+"+"; } else d.haul.push("PART"); }
    setWreck(G,w,d.at+1,[]);
    log(G,`${ln} comes back with ${ITEM_NAMES[step.find]}${step.clean?(tier(step.find)===3?" (a natural 20: an old-world masterwork!)":isRare(step.find)?" (a clean search: old-world make)":" (a clean search: +1 spare part)"):""}.`,"ok",s.pid);
    gainPts(G,s,1,"a chamber cleared");
    ev(G,{t:"order",pid:s.pid,priv:s.pid,text:step.find==="RELIC"?"RELIC!":ITEM_NAMES[step.find],rar:rarity(step.find)});
    if(d.at>=d.plan.length-1){ vaultWakes(G,s,d); return; }
    d.at++;
    revealRoom(G,s);
  }
  if(!d.crew.length){ d.end="fail"; d.dropped=d.haul.length; setWreck(G,w,w.c,wreckAt(G,d.q,d.r).stash.concat(d.haul)); d.haul=[];
    log(G,`Nobody is left down there${d.dropped?`: the haul (${d.dropped} find${d.dropped>1?"s":""}) is left in the dark`:""}.`,"bad",s.pid);
    finishParty(G); return; }
  G.lastDelve={...d,steps:d.steps.slice(),haul:d.haul.slice(),crew:d.crew.slice(),live:true};
  partyNext(G);
}
// THE HEIST. Opening the vault wakes the wreck: the hull shifts and the dune pours in. The party must climb back up
// through every chamber it came down (2 a turn; all the way out on a roll 6 over the DC or a natural 20) before the
// sand clock runs out (chambers + 1 turns; the first climb comes at once, the turn the vault opens). One d20 a turn, led by one delver, with advantage (two below) or disadvantage (one).
// Climb DC 11; −3 while the relic is carried (heavy: a two-person job); the Hulk's crane +3; Yol hands are quick on
// their feet (+3).
// A natural 1: the sand surges, a turn lost from the clock. Drop the relic to climb light (it is lost in the sand).
// When the clock runs out the sand closes over the vault: the relic is lost, the leader hurt, the rest scrambles out.
function vaultWakes(G,s,d){
  const full=d.plan.length-d.start, n=Math.max(1,full-(tomaTech(s)?1:0));   // the Toma's lift: one chamber less to climb,
  d.esc={left:n,clock:full+TOUR.ESC.SPARE,clock0:full+TOUR.ESC.SPARE,dropped:false};   // the sand as fast as ever
  log(G,`${d.depth===2?"The core is cracked open":"The vault is open"}! The wreck wakes: the hull groans and the dune pours in. ${n} chamber${n>1?"s":""} to climb, ${d.esc.clock} turns before the sand closes.`,"ok",s.pid);
  ev(G,{t:"order",pid:s.pid,priv:s.pid,text:"The wreck wakes!",rar:"relic"});
  G.lastDelve={...d,steps:d.steps.slice(),haul:d.haul.slice(),crew:d.crew.slice(),live:true};
  G.st="delve";                                                            // no breath: the first climb is this turn
}
const heavy=d=>d.haul.includes("RELIC");
// [climb mods] for crew i leading the climb
function climbMods(G,s,i,d,light){
  const key=s.crew[i].key;
  return [[CREW_BY[key].f==="WIND"?TOUR.FIT:0,CREW_BY[key].name+" is quick on their feet"],[TOUR.CRANE[s.cls]||0,"the crane hauls"],
    [!light&&heavy(d)?-TOUR.ESC.HEAVY:0,"the relic is heavy"]];
}
// chance to climb {1 chamber or more, 2 chambers} with crew `lead`, and the chance to make it out in time
function climbOdds(G,s,lead,light){
  const d=s.party, m=sumM(climbMods(G,s,lead,d,light)), mode=delveMode(d.crew.length,s), dc=TOUR.ESC.DC;
  let p1=0,p2=0,p0n=0;
  for(let a=1;a<=20;a++) for(let b=1;b<=20;b++){ const k=mode==="adv"?Math.max(a,b):Math.min(a,b), t=k+m;
    if(k===1) p0n++; else if(k===20||t>=dc+TOUR.ESC.FAST) p2++; else if(t>=dc) p1++; }   // p2: all the way out, p1: two up
  p1/=400; p2/=400; p0n/=400; const p0=1-p1-p2-p0n;
  const memo={}, P=(left,clock)=>{ if(left<=0) return 1; if(clock<=0) return 0; const k=left+","+clock; if(k in memo) return memo[k];
    return memo[k]=p2+p1*P(left-2,clock-1)+p0*P(left,clock-1)+p0n*P(left,clock-2); };
  return {up:Math.round((p1+p2)*100),fast:Math.round(p2*100),out:Math.round(P(d.esc.left,d.esc.clock)*100)};
}
function climb(G,lead,drop){
  const s=S(G), d=s.party, e=d.esc, mode=delveMode(d.crew.length,s), ln=CREW_BY[s.crew[lead].key].name;
  if(drop&&heavy(d)){ d.haul.splice(d.haul.indexOf("RELIC"),1); e.dropped=true;
    log(G,`${ln} lets the relic go. It slides back into the dark and the sand closes over it.`,"bad",s.pid); }
  const mods=climbMods(G,s,lead,d), m=sumM(mods), dc=TOUR.ESC.DC;
  const a=rnd(G,20), b=rnd(G,20), die=mode==="adv"?Math.max(a,b):Math.min(a,b), total=die+m;
  const up=die===1?0:die===20||total>=dc+TOUR.ESC.FAST?e.left:total>=dc?Math.min(2,e.left):0, mw=mode==="adv"?"advantage":"disadvantage";
  e.left=Math.max(0,e.left-up); e.clock-=die===1?2:1;
  d.at=Math.max(d.start,d.at-up);
  log(G,`CLIMB: ${ln} leads with ${mw} (${a} and ${b}): ${die}${mods.filter(x=>x[0]).map(x=>` ${x[0]>0?"+":""}${x[0]} ${x[1]}`).join("")} = ${total} vs DC ${dc}: ${up>0&&(die===20||total>=dc+TOUR.ESC.FAST)?"a mad dash, all the way up!":up===2?"two chambers up!":up?"one chamber up.":die===1?"the sand surges!":"stuck."} ${e.left?`${e.left} to go, ${Math.max(0,e.clock)} turn${e.clock===1?"":"s"} of sand left.`:"OUT IN TIME!"}`,up?"ok":"bad",s.pid);
  G.roll={label:`CLIMB: ${ln} (${mw}: ${a}·${b})`,sides:20,die,mods:mods.filter(x=>x[0]),total,vs:`DC ${dc}`,ok:up>0,pid:s.pid,nat:die===1||die===20?die:0};
  ev(G,{t:"roll",roll:{...G.roll},priv:s.pid});
  setTop(s,d.crew.length);
  d.steps.push({i:d.at,climb:true,up,dash:up>0&&(die===20||total>=dc+TOUR.ESC.FAST),lead:s.crew[lead].key,mode,dice:[a,b],die,total,dc,ok:up>0,left:e.left,clock:Math.max(0,e.clock),drop:!!drop});
  if(e.left<=0){ d.end="escaped"; ev(G,{t:"order",pid:s.pid,priv:s.pid,text:"Out in time!",rar:heavy(d)?"relic":"rare"});
    log(G,`${shipName(s)}'s crew bursts out of the wreck as the vault fills with sand behind them!`,"ok",s.pid); finishParty(G); return; }
  if(e.clock<=0){ d.end="buried"; const c=s.crew[lead]; c.hurt=TOUR.HURT; c.rest=Math.max(c.rest,TOUR.HURT);
    const lost=heavy(d)?"RELIC":d.haul.slice().sort((x,y)=>(ITEM_VALUE[y]||0)-(ITEM_VALUE[x]||0))[0];
    if(lost){ d.haul.splice(d.haul.indexOf(lost),1); d.lost=lost; }
    log(G,`The sand closes over the vault!${lost?` ${ITEM_NAMES[lost][0].toUpperCase()+ITEM_NAMES[lost].slice(1)} is lost in it;`:""} ${ln} is dragged out hurt (out for ${TOUR.HURT} turns).`,"bad",s.pid);
    ev(G,{t:"order",pid:s.pid,priv:s.pid,text:"Buried!"}); finishParty(G); return; }
  G.lastDelve={...d,steps:d.steps.slice(),haul:d.haul.slice(),crew:d.crew.slice(),live:true};
  partyNext(G);
}
// the party is back on board: spare parts into the hold; pieces and relics installed, kept or scrapped one by one
function finishParty(G){
  const s=S(G), d=s.party; s.party=null; if(!d.end) d.end="out"; G.lastDelve=d;
  const parts=d.haul.reduce((a,x)=>a+(x==="PARTS"?2:x==="PART"?1:0),0), items=d.haul.filter(x=>x!=="PARTS"&&x!=="PART");
  if(parts){ const n=addParts(s,parts); log(G,n?`+${n} spare part${n>1?"s":""} into the hold.`:"The hold for parts is full.","ok",s.pid); }
  if(d.end==="out") log(G,`${shipName(s)}'s crew climbs out with the haul.`,"ok",s.pid);
  if(items.length) ev(G,{t:"haul",pid:s.pid,priv:s.pid,items:items.slice()});
  if(items.length){ G.loot={item:items[0],rest:items.slice(1)}; G.st="loot";
    if(items.includes("RELIC")) tell(G,"relic",{p:cname(s)},s.fac); return; }
  partyNext(G);
}
// stat levels: bst/dft/wpn in s.upg (roll bonuses), hull and energy direct. Small hulls gain 3 levels a piece,
// RELICS ARE ENERGY CORES: installed, a relic gives +1 energy (+2 legendary, in the Great Run), up to the hull's
// energy +3 (+5 legendary). PIECES ONLY BUFF: +1 to boost, drift, weapons or hull (a rare piece +2, a very rare one +3).
// Ceiling +9 (Toma +11); legendary +13 (Toma +15).
// small hulls get more out of loot: a core gives them +1 energy more (and room for it), pieces as TOUR.SMALL.PIECE
const coreGain=(s,leg)=>(leg?2:1)+(smallHull(s)?TOUR.SMALL.CORE:0);
const engCeil=(s,leg)=>CLASSES[s.cls].energy+(leg?5:3)+(smallHull(s)?TOUR.SMALL.CEIL:0);
const statCeil=(s,leg)=>(leg?TOUR.CEIL_LEG:TOUR.CEIL)+(s.cls==="RELIC"?2:0)+(TOUR.SIZE_CEIL[CLASSES[s.cls].size]||0);
const UPG_KEY={BST:"bst",DFT:"dft",WPN:"wpn"};
function canInstall(s,K,leg){
  if(K==="HULL") return s.maxHp<CLASSES[s.cls].hull+(leg?12:8);
  if(K==="ENG") return s.baseEnergy<engCeil(s,leg);
  return (s.upg[UPG_KEY[K]]||0)<statCeil(s,leg);
}
function install(G,s,K,pieces,leg){
  if(!canInstall(s,K,leg)) return 0;
  let gain=0;
  if(K==="HULL"){ gain=Math.min(pieces,CLASSES[s.cls].hull+(leg?12:8)-s.maxHp); s.maxHp+=gain; s.hp+=gain; }
  else if(K==="ENG"){ gain=Math.min(pieces,engCeil(s,leg)-s.baseEnergy); s.baseEnergy+=gain; s.core=(s.core||0)+gain; }      // a relic: the energy core
  else { const k=UPG_KEY[K]; gain=Math.min(pieces,statCeil(s,leg)-s.upg[k]); s.upg[k]+=gain; }
  s.installed.push(K);
  return gain;
}
const mastered=(G,s,K)=>isTour(G)&&G.tour.great&&(K==="HULL"?s.maxHp>=CLASSES[s.cls].hull+8:K==="ENG"?s.baseEnergy>=engCeil(s,false):(s.upg[UPG_KEY[K]]||0)>=TOUR.CEIL);
function lootLegal(G){
  const s=S(G), it=G.loot.item, L=[], leg=G.tour.great;
  if(it==="RELIC"){ if(relicsHeld(s)<holdCap(s)&&s.hold.length<holdCap(s)) L.push("LOOT:KEEP"); if(canInstall(s,"ENG",leg)) L.push("LOOT:ENG"); }   // a relic is an energy core
  else if(canInstall(s,baseItem(it),false)) L.push("LOOT:INSTALL");
  L.push("LOOT:SCRAP");
  return L;
}
function doLoot(G,arg){ const rest=G.loot.rest||[]; lootChoice(G,arg);
  if(G.st==="stage_over"||G.st==="over") return;
  if(rest.length){ G.loot={item:rest[0],rest:rest.slice(1)}; G.st="loot"; return; }
  partyNext(G); }
function lootChoice(G,arg){
  const s=S(G), it=G.loot.item, leg=G.tour.great; G.loot=null; G.st="eng";
  if(arg==="SCRAP"){ const n=addParts(s,it==="RELIC"?2:tier(it)+1); log(G,`${it==="RELIC"?"The relic":"The piece"} is broken down: +${n} spare parts.`,"ok"); return; }
  if(arg==="KEEP"){ s.hold.push("RELIC"); log(G,`${shipName(s)} stows the relic: ${relicsHeld(s)}/${TOUR.RELICS_TO_WIN}.`,"ok"); relicWin(G,s); return; }
  const K=arg==="INSTALL"?baseItem(it):arg, n=install(G,s,K,it==="RELIC"?coreGain(s,leg):tier(it)+(smallHull(s)?TOUR.SMALL.PIECE:0),it==="RELIC"&&leg);
  ev(G,{t:"gain",pid:s.pid,text:n?`+${n} ${K==="HULL"?"HULL":K==="ENG"?"ENERGY":PIECE_NAMES[K].toUpperCase()}`:PIECE_NAMES[K].toUpperCase()+" ▲",rar:it==="RELIC"?(leg?"legend":"relic"):rarity(it)});
  log(G,`${shipName(s)} installs ${it==="RELIC"?(leg?"a LEGENDARY energy core":"the relic, an old-world energy core,"):tier(it)===3?"the VERY RARE masterwork (three pieces' worth)":isRare(it)?"the RARE piece (two pieces' worth)":"the piece"} in ${PIECE_NAMES[K]}: ${n?"+"+n+(K==="HULL"?" hull":K==="ENG"?" energy":" to "+PIECE_NAMES[K]+" rolls"):"progress toward the next level"}.`,"ok");
}
function relicWin(G,s){ if(relicsHeld(s)>=TOUR.RELICS_TO_WIN){ log(G,`${shipName(s)} holds ${TOUR.RELICS_TO_WIN} relics!`,"ok"); stageEnd(G,s.pid,"relic"); return true; } return false; }
function steal(G,s,t,max){
  let n=max||TOUR.STEAL[s.cls]||1, got=0;
  while(n-->0&&t.hold.length){ const i=t.hold.indexOf("RELIC")>=0?t.hold.indexOf("RELIC"):t.hold.length-1, it=t.hold.splice(i,1)[0];
    if(s.hold.length<holdCap(s)){ s.hold.push(it); got++; } }
  log(G,got?`${shipName(s)} rips ${got} relic${got>1?"s":""} out of ${shipName(t)}'s hold!`:`${shipName(t)}'s relic is lost in the sand.`,got?"ok":"bad");
  tell(G,"relicLost",{p:cname(t)},t.fac);
  return relicWin(G,s);
}
// the Lembo's sting: every hit without a lock cripples what the target needs most and slows it next turn
function sting(G,s,t){
  const k=TOUR.STING[t.cls]||"DRIFT"; t.dmg[k]+=R.CRIPPLE; t.slowed=true;
  log(G,`The Lembo stings: ${shipName(t)} ${k.toLowerCase()} −${R.CRIPPLE}, and it can fly only 1 hex next turn.`,"bad");
}
function stageEnd(G,pid,how){
  const T=G.tour, st=T.stage;
  T.history.push({stage:st,map:G.cfg.map,winner:pid,how,great:T.great});
  if(pid){ T.wins[pid-1]++; T.streak=T.streak.pid===pid?{pid,n:T.streak.n+1}:{pid,n:1}; }
  else T.streak={pid:0,n:0};                                               // a draw breaks every streak
  const w=pid?G.ships[pid-1]:null;
  log(G,pid?`STAGE ${st} to Player ${pid} (${how==="relic"?"3 relics":"sunk the enemy"}).`:`STAGE ${st}: a draw. Every streak is broken.`,pid?"p"+pid:"");
  if(w) tell(G,"win",{p:cname(w)},w.fac);
  let champ=null;
  if(T.streak.n>=2&&st>=3) champ=T.streak.pid;
  else if(st>=TOUR.MAX_STAGES) champ=T.wins[0]>T.wins[1]?1:T.wins[1]>T.wins[0]?2:0;
  if(champ!==null){ G.winner=champ; G.st="over"; G.phase="OVER"; G.tourOver=true;
    log(G,champ?`PLAYER ${champ} WINS THE OLYMPIC RACE!`:"The Olympic race ends level: no champion.",champ?"ok":""); return; }
  T.great=T.streak.n===1&&st+1>=3;                                       // match point (from stage 3 on): the next stage is the Great Run
  G.st="stage_over"; G.phase="STAGE";
  G.active=pid?2-pid:(T.wins[0]<=T.wins[1]?0:1);                            // the loser picks the next map
  T.last={winner:pid,how};
}
function betweenStages(G){
  const champ=G.tour.last&&G.tour.last.winner;
  for(const s of G.ships){
    const r=relicsHeld(s); s.hold=s.hold.filter(x=>x!=="RELIC");
    if(r){ const n=addParts(s,2*r); log(G,`The Bazaar buys P${s.pid}'s ${r} relic${r>1?"s":""}: +${n} spare parts.`,"ok"); }
    if(s.hp<=0){
      const lost=[]; for(let i=0;i<2&&s.installed.length;i++){ const K=s.installed.splice(rnd(G,s.installed.length)-1,1)[0]; lost.push(K);
        if(K==="HULL") s.maxHp=Math.max(CLASSES[s.cls].hull,s.maxHp-1); else if(K==="ENG"){ s.baseEnergy=Math.max(CLASSES[s.cls].energy,s.baseEnergy-1); s.core=Math.max(0,(s.core||0)-1); }
        else s.upg[UPG_KEY[K]]=Math.max(0,s.upg[UPG_KEY[K]]-1); }
      s.hp=Math.ceil(s.maxHp/2);
      log(G,`P${s.pid} is towed out of the wreckage${lost.length?`, losing ${lost.map(k=>PIECE_NAMES[k]).join(" and ")}`:""}. Hull ${s.hp}.`,"bad");
    }
    if(champ&&s.pid!==champ){ s.hp=s.maxHp; for(const k in s.dmg) s.dmg[k]=0; log(G,`P${s.pid}'s pit crew rebuilds the ship: full hull, every system mended.`,"ok"); continue; }   // the loser starts fresh
    let heal=0; while(s.parts>0&&s.hp<=s.maxHp-3){ s.parts--; s.hp+=3; heal+=3; }
    for(const k in s.dmg) if(s.dmg[k]>0&&s.parts>0){ s.parts--; s.dmg[k]=0; }
    if(heal) log(G,`P${s.pid} patches ${heal} hull in the pits.`,"ok");
  }
}
function newStage(G,map){
  const T=G.tour; T.stage++; G.cfg.map=map; G.tseed=hashStr(G.seed+":stage:"+T.stage)>>>0||1; setTerrain(G.tseed,map);
  G.looted=[]; G.wrecks={}; G.loot=null; G.traps={}; G.lastDelve=null; G.stageStart=G.turn;
  SPAWNS.forEach((p,i)=>{ const s=G.ships[i]; s.q=p[0]; s.r=p[1]; s.o=p[2];
    s.sys={eng:0,bst:0,dft:0,wpn:0}; s.crew.forEach(c=>{ c.rest=0; c.stun=false; c.hurt=0; }); s.party=null; s.top=null; s.slowed=false; s.hardHit=false; s.pts=0; s.iron=s.forge=s.song=s.holdLine=false;
    s.mastery=T.great?Object.fromEntries(PIECES.filter(K=>mastered(G,s,K)).map(K=>[K,true])):{};
    Object.assign(s,{evasive:false,surge:0,autoBoost:false,tailwind:false,storm:false,brace:false,jamW:false,lostPhase:null,momentum:0,ram:false,jury:false}); });
  log(G,`=== STAGE ${T.stage}: ${MAPS[map].name}${T.great?" — THE GREAT RUN":""} ===`,"p"+(G.active+1));
  if(T.great) log(G,"The Great Run: relics now turn installed pieces LEGENDARY, and every stat at its ceiling is mastered.","ok");
  tell(G,"map"+map,{});
  startTurn(G,G.active);                                                   // the loser of the last stage flies first
}

// ---------------- COMPUTER OPPONENT ----------------
// The computer follows a short rule card plus a few d6 rolls, so it can also be run
// on a real table with real dice. Its dice come from the seed and the turn number
// (not from the game's dice stream), so a replay always repeats its choices.
//
//  SETUP   Faction d6: 1–2 Mirdun, 3–4 Vesti, 5–6 Yol.
//          Ship d6: 1 Lembo, 2 Hulk, 3 Trem, 4 Toma,
//                   5–6 its faction's ship (Mirdun Trem, Vesti Hulk, Yol Lembo).
//                   A ship its faction won't sail (Mirdun: Toma, Yol: Trem) becomes its faction's ship.
//          Crew: its faction's list (AI_CREW below), captain first; a Hulk takes 4.
//          As Player 2 it picks the weather first: d6 1–4 calm, 5–6 storm.
//  EACH TURN roll two d6:
//          Intent: ENGAGE on 2+ while hull is at least half, on 4+ when below half; otherwise ESCAPE.
//          Style:  1–3 EASY (always take the lowest DC), 4–6 RISKY (always take the highest DC).
//  PLAN    Engage: NAV → ATK → ENG.   Escape: ENG → NAV → ATK.
//  ORDERS  Give a crew order as soon as it is useful (first crew first):
//          PARRI Double Tap after the first shot. EKTO Battle Stations: repeat NAV (close in, or run further);
//          never ATK. PANDRA Surge only with a NAV or ATK phase still to come. KABBA All
//          Hands only when someone is resting. THESSA Ram! only with a course onto the enemy (then takes it).
//          IKKAR, KALI only when a course is open. MAKAO when 3+ hull is missing. NYAS Brace when the enemy is
//          within 6 hexes. TALO forges weapons, then hull (escaping: hull first). Everything else: at once.
//  NAV     Engage: a course ending 1–3 hexes from the enemy (none: the closest one).
//          Escape: the course ending farthest from the enemy.
//          Pick by Style (DC); ties: the straighter course, then the slower one.
//          After a stable drift, face the enemy (Escape: face away), unless rock lies right ahead:
//          then take the nearest direction with two open hexes in front.
//  SIGHT:  when engaging, prefers spots with no rock between it and you (rock blocks shots).
//  ENG     Below half hull: repair the hull. Then fix crippled systems with spare parts (engaging: weapons first;
//          escaping: speed first).
//  BOXED IN, ENGINE 0: plan ENG first and shut down (engine −1) to glide out; restart once a course is open.
//  GROUND: lands where it hurts least: sand before dunes, dunes before scree.
//  BOXED IN (rock blocks every course): pivot toward the side with fewer rocks ahead (tie: right),
//          and keep turning that way on the next turns until a course opens.
//  ATK     Target if in arc. Lock on if possible, then fire while possible.
//          Lock aim d6: 1–2 +4 to hit, 3–4 weapons, 5 speed, 6 crew.
//  ENG     Below half hull: repair while parts last.
//          Then power up: Engage WPN, BST, DFT.  Escape ENGINE, BST, DFT.
function aiD6(G,tag){ return 1+hashStr(G.seed+":"+G.turn+":"+tag)%6; }
function aiSetup(G){
  const s=G.ships[actor(G)];
  const f=aiD6(G,"faction"+s.pid), fac=f<=2?"MACHINE":f<=4?"HEART":"WIND";
  const own={MACHINE:"DREAD",HEART:"HAULER",WIND:"SKIFF"}[fac];
  let c=aiD6(G,"ship"+s.pid), shipCls=c===1?"SKIFF":c===2?"HAULER":c===3?"DREAD":c===4?"RELIC":own;
  if(!shipAllowed(shipCls,fac)) shipCls=own;                       // a ship the faction won't sail: take its own
  return {fac,cls:shipCls,rolls:[f,c]};
}
// The Trem's game plan in the Olympic race: hunt the enemy down and rob its hold, not dig for loot
const hunter=(G,s)=>isTour(G)&&s.cls==="DREAD";
const flees=s=>s.cls==="RELIC"&&s.hp*2<s.maxHp;   // the Toma fights while whole, then runs
function aiPlan(G){
  const s=S(G), healthy=s.hp*2>=s.maxHp, intent=aiD6(G,"intent"), style=aiD6(G,"style");
  if(hunter(G,s)) return {engage:true, risky:true, intent, style, healthy};   // the Trem hunts
  if(isTour(G)){ const o=G.ships.find(x=>x!==s); if(hunter(G,o)&&hexDist(o.q-s.q,o.r-s.r)<=(flees(s)?6:8))   // hunted: turn and fight;
    return {engage:!flees(s), risky:false, intent, style, healthy}; }                                  // the fast Toma runs
  return {engage:intent>=(healthy?2:4), risky:style>=4, intent, style, healthy};
}
// rocks in the 3 hexes straight ahead when facing `dir`
const rocksAhead=(s,dir)=>[1,2,3].filter(k=>isObstacle(s.q+DIRS[dir][0]*k,s.r+DIRS[dir][1]*k)).length;
// the wanted direction, or the nearest one (by turning) with two open hexes in front
function openDir(s,want){
  for(const k of [0,1,-1,2,-2,3]){ const d=mod(want+k,6); if(!isObstacle(s.q+DIRS[d][0],s.r+DIRS[d][1])&&!isObstacle(s.q+DIRS[d][0]*2,s.r+DIRS[d][1]*2)) return d; }
  return want;
}
function aiDirToward(s,q,r){
  const x1=1.5*s.q, y1=Math.sqrt(3)/2*s.q+Math.sqrt(3)*s.r, x2=1.5*q, y2=Math.sqrt(3)/2*q+Math.sqrt(3)*r;
  return mod(Math.round(Math.atan2(x2-x1,-(y2-y1))*180/Math.PI/60),6);
}
// When an order is worth giving (see ORDERS in the rule card). Returns the order move or undefined.
function aiOrder(G,s,o,P,L){
  const later=p=>G.queue.slice(G.qi+1).includes(p), rams=()=>allNavOptions(s).some(x=>x.q===o.q&&x.r===o.r);
  const near=hexDist(o.q-s.q,o.r-s.r);
  const tourOk=c=>{ switch(c.key){                                                   // tournament abilities: worth their points?
    case "IRONCAPT": return (G.phase==="ATK"&&G.st==="atk_menu"&&near<=3)||(G.phase==="ENG"&&canDig(G,s)&&wreckAt(G,s.q,s.r).depth>=1);
    case "FORGE": return wreckAt(G,s.q,s.r).depth>=1;
    case "HARPOON": return true;
    case "MECHANIC": return Object.values(s.dmg).some(v=>v>0);
    case "TECH": return later("NAV")||later("ATK")||(G.phase==="ENG"&&canDig(G,s));
    case "QM": return s.f.dug===false&&wreckAt(G,s.q,s.r).digs>=2&&near<=8;
    case "CAPTAIN": return G.phase==="NAV"&&G.st==="done";
    case "ELDER": return relicsHeld(s)>=1&&near<=5;
    case "GUNNER": return G.st==="atk_menu"&&s.f.shots>=maxShots(s);
    case "BULWARK": return near<=5&&s.hp<s.maxHp*0.7;
    case "ECO": return near<=6||relicsHeld(o)>=2;
    case "MEDIC": return s.maxHp-s.hp>=3;
    case "WINDCAPT": return G.st==="nav_pick"&&near<=6;
    case "STORMCAPT": return rams()&&relicsHeld(o)>0;
    case "ACE": return allNavOptions(s).length>0&&near<=6;
    case "DRIFTER": return near<=5&&(relicsHeld(s)>0||s.hp<s.maxHp/2);
    case "SPOTTER": return relicsHeld(o)>0||true;
    case "JAMMER": return near<=5;
    default: return true; } };
  const ok=c=>{ if(s.tour) return tourOk(c); switch(c.key){
    case "GUNNER": return G.st==="atk_menu"&&s.f.shots>=maxShots(s);                  // after the shot
    case "CAPTAIN": return G.phase==="NAV"&&G.st==="done";                              // repeat NAV: close in or run further
    case "TECH": return later("NAV")||later("ATK");                                     // surge must have a roll left to boost
    case "ELDER": return s.crew.filter(x=>x!==c&&x.rest>0&&!x.stun).length>=1;   // someone resting: call them all back
    case "STORMCAPT": return rams();                                                    // only with a course onto the enemy
    case "ACE": case "WINDCAPT": return allNavOptions(s).length>0;
    case "MEDIC": return s.maxHp-s.hp>=3;
    case "BULWARK": return hexDist(o.q-s.q,o.r-s.r)<=6;                                 // they can reach and shoot
    default: return true; } };
  const ms=L.filter(m=>m.startsWith("O:")&&ok(s.crew[+m.split(":")[1]-1]));
  if(!ms.length) return undefined;
  const forge=ms.filter(m=>m.split(":").length===3);
  if(forge.length&&ms[0].split(":").length===3){                                          // TALO: weapons and hull first
    for(const k of P.engage?["WPN","HULL","BST","DFT"]:["HULL","BST","DFT","WPN"]){ const m=forge.find(x=>x.endsWith(":"+k)); if(m) return m; } }
  return ms[0];
}
// TOURNAMENT: the computer digs. It stays on a wreck while it has digs left, otherwise heads for the nearest
// wreck that still holds something, and only turns to fight when the enemy is close (or carries relics to steal).
// the best wreck in reach: distance plus how hard it is to dig (a DC-19 deep wreck is worth a long detour to avoid)
function nearestWreck(G,s,away){
  let best=null, bv=1e9;
  for(let d=0;d<=12;d++) for(const [q,r] of (d?ring(d):[[0,0]])){ const w=wreckAt(G,s.q+q,s.r+r); if(!w||w.digs<=0) continue;
    const v=d+(nextRoom(G,w).sdc-8)/2-2*w.stash.length+(G.traps[w.k]&&G.traps[w.k]!==s.pid?20:0)
      +(away?Math.max(0,9-hexDist(away.q-s.q-q,away.r-s.r-r))*1.5:0); if(v<bv){ best=w; bv=v; } }
  return best;
}
function aiGoal(G,s,o,P){
  if(!isTour(G)) return G.relic&&!G.relic.carrier?G.relic:s.relic&&G.exits?G.exits[s.pid-1]:null;
  const near=hexDist(o.q-s.q,o.r-s.r);
  if(hunter(G,s)) return null;                                             // the Trem: always the hunt
  if(relicsHeld(o)&&near<=8) return null;                                 // a fat hold to rob: fight
  if(P.engage&&near<=4) return null;
  if(hunter(G,o)&&flees(s)) return near<=6?null:nearestWreck(G,s,o);       // the Toma: loot away from the Trem, run when close
  if(hunter(G,o)&&near<=8) return null;                                    // the hunter is on us: turn and fight
  return nearestWreck(G,s);
}
function aiCrew(G,s){
  const taken=new Set(isTour(G)?other(G,s).crew.map(c=>c.key):[]), n=crewSlots(s), out=[];
  const pool=[...AI_CREW[s.fac],...CREW.filter(c=>c.f===s.fac&&!c.capt).map(c=>c.key),...CREW.filter(c=>!c.capt).map(c=>c.key)];
  for(const k of pool) if(out.length<n&&!taken.has(k)&&!out.includes(k)&&(!CREW_BY[k].capt||(CREW_BY[k].f===s.fac&&!out.some(x=>CREW_BY[x].capt)))) out.push(k);
  return "CREW:"+out.join(",");
}
// Delving: pick the best pair (or one, keeping two hands aboard when the enemy is near); assign the dice to the
// outcome worth most; climb out when the odds drop or the ship is in danger.
const ITEM_VALUE={RELIC:6,BST:3,DFT:3,WPN:3,HULL:3,ENG:2,PARTS:1.5,PART:0.7,"BST+":5.5,"DFT+":5.5,"WPN+":5.5,"HULL+":5.5,"ENG+":4,"BST++":8,"DFT++":8,"WPN++":8,"HULL++":8};
function aiParty(G,s,L){
  const o=other(G,s), near=hexDist(o.q-s.q,o.r-s.r), w=wreckAt(G,s.q,s.r), r=nextRoom(G,w);
  const score=i=>{ const k=s.crew[i].key; return (DLV[k]||0)+(CREW_BY[k].f===HAZARDS[r.hz].fac?2:0); };
  const ds=delvers(s).sort((a,b)=>score(b)-score(a)), n=s.crew.length;
  // two below: advantage in the dark but short-handed aboard, so only with the enemy at a distance
  const two=ds.length>=2&&(near>6||(n-2>=crewToAct(s)&&near>4));
  const pick=(two?ds.slice(0,2):ds.slice(0,1)).map(i=>i+1);   // the best scorer leads
  const m="DELVE:"+pick.join(","); return L.includes(m)?m:L.find(x=>x.startsWith("DELVE:"));
}
function aiDelve(G,s){
  if(s.party.esc){ const d=s.party; let best=d.crew[0], bo=null;                // the heist: the best climber; drop the relic only to save the rest
    for(const i of d.crew){ const o=climbOdds(G,s,i); if(!bo||o.out>bo.out){ bo=o; best=i; } }
    if(heavy(d)){ const lo=climbOdds(G,s,best,true), rest=d.haul.filter(x=>x!=="RELIC").reduce((a,x)=>a+(ITEM_VALUE[x]||0),0);
      if(bo.out/100*(ITEM_VALUE.RELIC+rest)<lo.out/100*rest-0.5) return "DROP:"+(best+1); }
    return "CLIMB:"+(best+1); }
  const d=s.party, r=d.plan[d.at], o=other(G,s), near=hexDist(o.q-s.q,o.r-s.r);
  const haul=d.haul.reduce((a,x)=>a+ITEM_VALUE[x],0);
  let best=d.crew[0], bv=-1e9, bo=null;
  for(const i of d.crew){ const p=partyOdds(G,s,i,r), v=p.find*ITEM_VALUE[r.find]-p.hurt*(2+(d.crew.length===1?haul:0)); if(v>bv){ bv=v; best=i; bo=p; } }
  const tries=d.steps.filter(x=>x.i===d.at).length;                         // failed tries at this chamber already
  const danger=s.hp*2<s.maxHp||(near<=3&&haul>0)||(d.crew.length<d.size&&haul>=3)||tries>=3||d.steps.length>=6||bo.find<30;
  if(danger||(haul>0&&bo.find/100*ITEM_VALUE[r.find]<bo.hurt/100*haul*(d.crew.length===1?1:0.3)+(1-bo.find/100)*haul*0.15)) return "OUT";
  return "WORK:"+(best+1);
}
function aiLoot(G,s){
  const L=lootLegal(G), it=G.loot.item;
  if(it!=="RELIC") return L.includes("LOOT:INSTALL")?"LOOT:INSTALL":"LOOT:SCRAP";   // rare pieces too
  if(relicsHeld(s)===0&&!s.core&&L.includes("LOOT:ENG")) return "LOOT:ENG";   // the first relic: install the core (free-flowing power)
  if(L.includes("LOOT:KEEP")) return "LOOT:KEEP";                       // relics win stages; cores only when the hold is full
  return L.includes("LOOT:ENG")?"LOOT:ENG":L[0];
}
function aiMove(G){
  const L=legal(G); if(!L.length) return null;
  if(G.st==="draft"){
    if(!G.cfg){ const r=aiD6(G,"map"); return `SET:${r<=2?"WASTE":r<=4?"CANYON":"LABYRINTH"}:DUEL`; }
    if(L[0].startsWith("WX:")) return aiD6(G,"weather")>=5?"WX:STORM":"WX:CALM";
    const s=G.ships[actor(G)], su=aiSetup(G);
    return s.cls?aiCrew(G,s):`C:${su.cls}:${su.fac}`;
  }
  if(G.st==="stage_over") return `MAP:${TOUR.FAVOURITE[S(G).cls]}:${aiD6(G,"weather"+G.tour.stage)>=5?"STORM":"CALM"}`;
  if(G.st==="loot") return aiLoot(G,S(G));
  if(G.st==="delve"){ const s=S(G), o=L.some(m=>m.startsWith("O:"))?aiOrder(G,s,other(G,s),aiPlan(G),L):null; return o||aiDelve(G,s); }
  const s=S(G), o=other(G,s), P=aiPlan(G);
  const ord=aiOrder(G,s,o,P,L);
  if(ord&&!["atk_debuff","atk_dmg","nav_drift"].includes(G.st)) return ord;
  const toward=aiDirToward(s,o.q,o.r), want=P.engage?toward:mod(toward+3,6);
  switch(G.st){
    case "cmd": { if(s.f.anchored){ const p=arcInfo(s,o)&&!shutDown(s)?"ATK":"ENG"; return L.includes("Q:"+p)?"Q:"+p:L.find(m=>m.startsWith("Q:"))||"END"; }   // anchored: shoot if it can, else engineering
      const boxed=!allNavOptions(s).length||shutDown(s);                 // boxed in (or shut down): ENG first
      const plan=boxed||canDig(G,s)?["ENG","NAV","ATK"]:P.engage?["NAV","ATK","ENG"]:["ENG","NAV","ATK"]; return "Q:"+plan.find(p=>!G.queue.includes(p)&&p!==s.lostPhase); }
    case "nav_pick": {
      if(isTour(G)&&s.f.dug){ const w=wreckAt(G,s.q,s.r), g=aiGoal(G,s,o,P); if(w&&w.digs>0&&g&&g.k===w.k) return "END"; }   // more to dig here: stay
      if(shutDown(s)){                                                               // glide: same goals as a normal move
        const goal=aiGoal(G,s,o,P), gs=glideOptions(G,s).filter(g=>g.n);
        if(!gs.length) return "GL:0:0";
        const d=x=>goal?hexDist(goal.q-x.q,goal.r-x.r):P.engage?Math.abs(hexDist(o.q-x.q,o.r-x.r)-2):-hexDist(o.q-x.q,o.r-x.r);
        return gs.slice().sort((a,b)=>d(a)-d(b)||landDmg(s,terrain(a.q,a.r))-landDmg(s,terrain(b.q,b.r)))[0].m; }
      if(s.ram){ const r=allNavOptions(s).find(x=>x.q===o.q&&x.r===o.r); if(r) return `B:${r.speed}:${r.side>0?"+":""}${r.side}`; }   // THESSA: ram
      if(isTour(G)&&P.engage){ const r=allNavOptions(s).filter(x=>x.q===o.q&&x.r===o.r&&x.dc<=TOUR.RAM_AI_DC).sort((a,b)=>b.speed-a.speed)[0];   // the race: ram
        if(r&&(hunter(G,s)||relicsHeld(o)||ramDmg(s,r.speed)>=4)) return `B:${r.speed}:${r.side>0?"+":""}${r.side}`; }
      const all=allNavOptions(s), hz=x=>landDmg(s,terrain(x.q,x.r)), low=Math.min(...all.map(hz)), opts=all.filter(x=>hz(x)===low);   // land where it hurts least
      if(!opts.length){
        if(s.aiTurnDir) return s.aiTurnDir;                               // keep turning the same way
        const l=rocksAhead(s,mod(s.o-1,6)), r=rocksAhead(s,mod(s.o+1,6));
        return l<r?"PIVOT:L":"PIVOT:R";
      }
      const dist=x=>hexDist(o.q-x.q,o.r-x.r);
      let pool;
      // Gilt Fleece: a free relic is the goal; the carrier heads for its exit
      const goal=aiGoal(G,s,o,P);
      if(goal){ const gd=x=>hexDist(goal.q-x.q,goal.r-x.r), m=Math.min(...opts.map(gd)); pool=opts.filter(x=>gd(x)===m); }
      else if(P.engage){ pool=opts.filter(x=>dist(x)>=1&&dist(x)<=3); const seen=pool.filter(x=>lineOfSight(x.q,x.r,o.q,o.r)); if(seen.length) pool=seen; if(!pool.length){ const m=Math.min(...opts.map(dist)); pool=opts.filter(x=>dist(x)===m); } }
      else { const m=Math.max(...opts.map(dist)); pool=opts.filter(x=>dist(x)===m); }
      pool.sort((a,b)=>(P.risky?b.dc-a.dc:a.dc-b.dc)||Math.abs(a.side)-Math.abs(b.side)||a.speed-b.speed);
      const c=pool[0]; return `B:${c.speed}:${c.side>0?"+":""}${c.side}`;
    }
    case "nav_drift": return "DRIFT";
    case "nav_heading": { const goal=aiGoal(G,s,o,P);
      const pick=openDir(s,goal?aiDirToward(s,goal.q,goal.r):want);
      if(L.includes("H:"+DIR_NAMES[pick])) return "H:"+DIR_NAMES[pick];
      return L.slice().sort((a,b)=>Math.min(mod(DIR_NAMES.indexOf(a.slice(2))-pick,6),mod(pick-DIR_NAMES.indexOf(a.slice(2)),6))-Math.min(mod(DIR_NAMES.indexOf(b.slice(2))-pick,6),mod(pick-DIR_NAMES.indexOf(b.slice(2)),6)))[0]; }
    case "done": return "END";
    case "atk_acquire": return L.includes("TGT")?"TGT":"END";
    case "atk_menu":
      if(L.includes("LOCK")) return "LOCK";
      if(L.includes("FIRE")) return "FIRE";
      return "END";
    case "atk_debuff": { if(L.includes("AIM:STEAL")) return "AIM:STEAL"; const r=aiD6(G,"crit"+G.moves.length); return "AIM:"+(r<=2?"HIT":r<=4?"WEAPONS":r===5?"SPEED":"CREW"); }
    case "atk_dmg": return "DMG";
    case "eng":
      if(flees(s)&&hunter(G,other(G,s))&&hexDist(other(G,s).q-s.q,other(G,s).r-s.r)<=8&&L.includes("+ENG")) return "+ENG";   // the Toma runs: power first
      if(L.includes("REP")&&s.hp*2<s.maxHp) return "REP";
      { const o=other(G,s), nr=hexDist(o.q-s.q,o.r-s.r);                 // no delving with the Trem's hunt bearing down
        if(L.some(m=>m.startsWith("DELVE:"))&&!(hunter(G,s)&&nr<=10)&&!(hunter(G,o)&&nr<=(flees(s)?12:8))) return aiParty(G,s,L); }
      { const fx=(P.engage?["WEAPONS","SPEED","BOOST","DRIFT"]:["SPEED","BOOST","DRIFT","WEAPONS"]).find(k=>L.includes("FIX:"+k)); if(fx) return "FIX:"+fx; }   // fix crippled systems
      if(shutDown(s)) return allNavOptions({...s,sys:{...s.sys,eng:0}}).length?"+ENG":"END";   // restart once a course is open
      if(s.sys.eng===0&&!allNavOptions(s).length&&G.queue.slice(G.qi+1).includes("NAV")&&L.includes("-ENG")) return "-ENG";   // boxed in: shut down and glide
      if(P.engage&&s.core&&!L.includes("+WPN")&&s.sys.wpn<(s.f.sys0||s.sys).wpn+ramp(s)&&hexDist(other(G,s).q-s.q,other(G,s).r-s.r)<=4){   // core power flows to the guns
        for(const k of ["DFT","BST"]) if(L.includes("-"+k)) return "-"+k; }
      for(const k of P.engage?["WPN","BST","DFT"]:["ENG","BST","DFT"]) if(L.includes("+"+k)) return "+"+k;
      return "END";
  }
  return L.includes("END")?"END":L[0];
}

// ---------------- RECORD / NOTATION ----------------
// Moves are grouped into "plies": consecutive moves by the same player.
function replay(seed,moves){ const G=newGame(seed); for(const m of moves) apply(G,m); G.ev=[]; return G; }
function plies(seed,moves){
  const G=newGame(seed), out=[]; let cur=null;
  for(const m of moves){
    const who=actor(G);
    if(!cur||cur.who!==who){ cur={who,moves:[]}; out.push(cur); }
    cur.moves.push(m); apply(G,m);
  }
  return out;
}
function plyText(p){ return p.moves.join(" ").replace(/Q:(\w+) Q:(\w+)(?: Q:(\w+))?/,(m,a,b,c)=>"Q:"+[a,b,c].filter(Boolean).join(",")); }
function stateHash(G){ return hashStr(JSON.stringify({s:G.ships,a:G.active,st:G.st,rng:G.rng,w:G.winner})); }

if(typeof module!=="undefined") module.exports={ABOVE,ramDmg,tomaTech,setTop,ramp,stageEnd,coreGain,engCeil,tier,hunter,climbOdds,climbMods,isRare,baseItem,rarity,heavy,theRoom,crewToAct,sumM,isVault,ROOMS,HAZARDS,wreckPlan,nextRoom,partyOdds,delveChecks,aboard,delvers,DLV,ITEM_NAMES,DELVE_ORDERS,TOUR,TAB,PIECES,isTour,relicChance,wreckAt,canDig,relicsHeld,holdCap,lootLegal,install,canInstall,statCeil,tSeed,MAPS,EXITS,windNow,pathClear,hexLine,forgeChoices,setTerrain,songOfWind,shipAllowed,FORBIDDEN,aiMove,aiPlan,aiSetup,isLegal,crewSlots,maxShots,defaultCrewMove,maxSpeed,FACTIONS,CREW_BY,kindred,rnd,S,navOption,arcInfo,arcHexes,energyCap,slotsAllowed,computeTerrain,reach,lineOfSight,inArc,sides,glideOptions,shutDown,isScree,isDune,R,DIR_NAMES,TERRAIN_NAMES,setPull,allNavOptions,newGame,apply,legal,actor,replay,plies,plyText,stateHash,terrain,setTerrainSeed,hexDist,CLASSES,CREW,isObstacle};
