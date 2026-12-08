// ======================================================================
// TETHYS UI — rendering, input, online move codes. Game rules live in logic.js.
// ======================================================================
"use strict";
let G=null;
let MODE={mode:"local",seat:0};                 // local hotseat, or online with my seat (0/1)
const UI={screen:"title",speed:1,side:0,handoff:false,busy:false,rolling:null,shown:null,
  focus:null,heading:null,pickMap:null,pickMode:null,pickStorm:null,pickCls:null,pickFac:null,pickCrew:[],aiNote:"",share:null,shareText:"",msg:"",msgErr:false,joinMsg:"",lastSeenTurn:0};
const SAVE_KEY="tethys.v2";
const P_COLORS=["#7fb6d6","#d99a62"];   // set per seat by sideColors(): blue your ship, orange the enemy
const ST_COLOR={NAV:"var(--nav)",ATK:"var(--atk)",ENG:"var(--eng)",ANY:"var(--any)"};
// 16x16 crew portraits, one template per faction (lowercase = colour from the crew palette).
// Vesti: wastelanders with cowboy hats, sunglasses, bandanas, leather jackets.
// Mirdun: helmets, smoke, painted faces, piercings.  Yol: bedouin wraps, face scarves and
// mouth amplifiers that send a deep bass against the wind.
// Portraits (16x16). Each faction keeps one original look (MACHINE goggles, HEART hat, WIND wrap); the others
// were added for variety: crested helm, forge mask, mohawk raider; headband, headscarf, mouth cloth, braid;
// hood, flight goggles, lens, plumed helm.
const PORTRAITS={"MACHINE":[".....mmmmmm...k.","....mhhhhhhm.k..","...mhhhhhhhhm.k.","...mHhhhhhhHm..k","...mmmmmmmmmm.k.","...ssssssssss...","...sppppppppsk..","...speppppeps...","...sppppppppsi..","....ssssnssss...","....sspsspssk...",".....siaaaiswk..","......ssssss....","..uuuuuUUuuuuu..",".uuuummuummuuuu.","uuuuuuuuuuuuuuuu"],"HEART":["....hhhhhhhh....","...hhhhhhhhhh...","...hhHHHHHHhh...","hhhhhhhhhhhhhhhh",".hhhhhhhhhhhhhh.","....ssssssss....","...sggggggggs...","...sgGgssgGgs...","....ssssnsss....","....sssssss.....",".....snnnns.....","....bbbbbbbb....","..uubbbbbbbbuu..",".uuuUUbbbbUUuuu.","uuuuuuUbbUuuuuuu","uuuuuuuUUuuuuuuu"],"WIND":["....hhhhhhhh....","...hhhhhhhhhh...","..hhhHHHHHHhhh..","..hhHssssssHhh..","..hhseesseeshh..","..hhssssssssh...","..huuuuuuuuuuha.","..huuUmaamUuuh.a","..huuumGGmuuuh.a","..huuuuaauuuuh.a","...uuuuuuuuuu.a.","..huuuuuuuuuuh..",".hhuuuUUUUuuuhh.","hhhuuuuuuuuuuhhh","hhuuuuuuuuuuuuhh","huuuuuuuuuuuuuuh"],"CREST":[".......aa.......","......aaaa......",".....aaaaaa.....","....hhhaahhh....","...hhhhhhhhhh...","..hhhhhhhhhhhh..","..hhHeehheeHhh..","..hhHsshhssHhh..","..hhhsshhsshhh..","..hhhssnnsshhh..","...hhsssssshh...","...hhssggsshh...","....h.ssss.h....","..uuuuussuuuuu..",".uuumUuuuuUmuuu.","uuuuuuuuuuuuuuuu"],"FORGE":["....mmmmmmmm....","...mmGGGGGGmm...","...mmmmmmmmmm...","....ssssssss....","...ssssssssss...","...sseesseess...","...ssssnnssss...","...ssssssssss...","...shhhhhhhhs...","...hhhggggggh...","....hhhhhhhh....",".....hhhhhh.....","..UUUUUssUUUUU..",".UUUUaUUUUaUUUU.","UUUUUUUUUUUUUUUU","UUUUUUUUUUUUUUUU"],"MOHAWK":[".......hh.......","......hhhh......","......hhhh......","....sshhhhss....","...ssssHHssss...","...ssssssssss...","...aaeeaaeeaa...","...aaaaaaaaaa...","...ssssnnssss...","...ssssisssss...","....ssggggss....",".....ssssss.....","...k..ssss..k...","..uuuuuuuuuuuu..",".umuuuuuuuuuumu.","uuuuuuuuuuuuuuuu"],"BAND":["....hhhhhhhh....","...hhhhhhhhhh...","..hhaaaaaaaaahh.","..hhssssssssshh.","..hhseesseesshh.","..hhssssnsssshh.","..hhsssnnssssh..","..hhshhhhhhshh..","..hhhhggggghhh..","..hhhhhhhhhhhh..","...hh.hhhhh.hh..","...h..hhhh..h...","..uuuuuaauuuuu..",".uuuUUuaauUUuuu.","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu"],"SCARF":[".....hhhhhh.....","...hhhhhhhhhh...","..hhHHHHHHHHhh..","..hhHssssssHhh..","..hhsseesseshh..","..hhsssssssshhh.",".ahhssssnsssshha",".ahhssssssssshha","..hhhsssggsshhh.","..hhhhssssshhh..","...hhhhhhhhhh...","....hhhhhhhh....","..uuuuuuuuuuuu..",".uuuuaauuaauuuu.","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu"],"MASK":["....hhhhhhhh....","...hhhhhhhhhh...","..hhmGGmmGGmhh..","..hhmmmmmmmmhh..","..hhsssssssshhh.","..hhseesseessh..","..hhsssnnsssh...","..haaaaaaaaaah..","..aaaaaaaaaaaa..","...aaaaaaaaaa...","....aaaaaaaa....",".....ssssss.....","..uuuuuuuuuuuu..",".uuUUuuuuuuUUuu.","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu"],"BRAID":["....hhhhhhh.a...","...hhhhhhhhhha..","..hhhHHHHHHhha..","..hhHssssssHhh..","..hhsseesseshh..","..hhsssssssshh..","..hhssssnssshh..","..hhsssssssshh..","..hhhsseeesshhh.","..hh.ssssss.ha..","..hh..ssss..hh..","..a...........a.","..uuuuuuuuuuuu..",".uuuuuwwwwuuuuu.","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu"],"HOOD":["....uuuuuuuu....","...uuuuuuuuuu...","..uuuhhhhhhuuu..","..uuhhssssshhu..","..uuhsseessehu..","..uuhsssssssuu..","..uuhssssnssuu..","..uuhssmaamsuu..","..uuhsssssssuu..","..uuhh.sss.huu..","..uuuh.....huu..","..uuuhh...hhuu..","..uuuuhhuuuuuu..",".uuUUuuhhuUUuuu.","uuuuuuuuhuuuuuuu","uuuuuuuuuuuuuuuu"],"FLIGHT":["....hhhhhhhh....","...hhhhhhhhhh...","..hhhhhhhhhhhh..","..hmmmmmmmmmmh..","..hmGGGmmGGGmh..","..hmGGGmmGGGmh..","..hhmmmssmmmhh..","..hhsssnnssshh..","...hsssssssh....","....sseeess.....",".....ssssss.....","..aaaaaaaaaaa...","..aaaaaaaaaaaaaa",".uuuuuuuuuu.aaa.","uuuuuuuuuuuuu.aa","uuuuuuuuuuuuuuu."],"LENS":[".....ssssss.....","....ssaassss....","...ssaassasss...","...ssssssasss...","...ssssssssss...","..mmmmsseesss...","..mGGGmssssss...","..mGiGmssssss...","..mGGGmsnssss...","..mmmmssssss....","....sseeesss....",".....ssssss.....","...uuuussuuuu...","..uuuuuuuuuuuu..",".uuUUuuuuuuUUuu.","uuuuuuuuuuuuuuuu"],"PLUME":["......aaaa......",".....aaaaaa.....","....aaaaaaaa....","....hhhhhhhh....","...hhhhhhhhhhh..","..hhhssssssshhh.","..hhsseesseeshhh","..hhssssssssshh.","..hhsssnnsssshh.","...hsssssssssh..","....ssseeessh...",".....ssssss.HH..","..uuuuuuuuuuHH..",".uuuummuummuuuu.","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu"]};
const FACE={"IRONCAPT":"CREST","FORGE":"FORGE","HARPOON":"MOHAWK","MECHANIC":"MACHINE","TECH":"MACHINE","QM":"MOHAWK","CAPTAIN":"BAND","ELDER":"SCARF","GUNNER":"MASK","BULWARK":"HEART","ECO":"BRAID","MEDIC":"MASK","WINDCAPT":"HOOD","STORMCAPT":"PLUME","ACE":"FLIGHT","DRIFTER":"WIND","SPOTTER":"LENS","JAMMER":"WIND"};
const HP_LOW=0.4;
const reduceMotion=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep=ms=>new Promise(r=>setTimeout(r,reduceMotion()?Math.min(ms,60):ms));
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const myTurn=()=>G&&G.st!=="over"&&(MODE.mode==="local"||actor(G)===MODE.seat);
const AI_SEAT=1;
// the enemy's delve is hidden: who is looking (null in a local game, where both share the screen)
const viewerPid=()=>MODE.mode==="ai"?(1-AI_SEAT)+1:MODE.mode==="online"?(MODE.seat||0)+1:null;
const hiddenFor=pid=>!!pid&&viewerPid()!==null&&pid!==viewerPid();
const aiTurn=()=>G&&MODE.mode==="ai"&&G.st!=="over"&&actor(G)===AI_SEAT;

// ---------------- SAVE / LOAD ----------------
function save(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify({seed:G.seed,moves:G.moves,mode:MODE.mode,seat:MODE.seat,share:UI.share,shareText:UI.shareText})); }catch(e){} }
function loadSave(){ try{ const d=JSON.parse(localStorage.getItem(SAVE_KEY)||"null"); return d&&d.seed?d:null; }catch(e){ return null; } }
function restore(d){
  try{ G=replay(d.seed,d.moves); }catch(e){ G=null; return false; }
  MODE={mode:d.mode||"local",seat:d.seat||0}; UI.share=d.share||null; UI.shareText=d.shareText||"";
  UI.screen="game"; UI.handoff=false; UI.lastSeenTurn=G.turn; return true;
}

// ---------------- MOVE CODES ----------------
// A code holds the seed and the whole move list, so it always resyncs both games.
const b64u={enc:b=>{ let s=""; for(const x of b) s+=String.fromCharCode(x); return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); },
  dec:s=>{ s=s.replace(/-/g,"+").replace(/_/g,"/"); while(s.length%4) s+="="; const t=atob(s); return Uint8Array.from(t,c=>c.charCodeAt(0)); }};
async function pipe(bytes,stream){ const r=new Response(new Blob([bytes]).stream().pipeThrough(stream)); return new Uint8Array(await r.arrayBuffer()); }
async function encodeGame(seed,moves){
  const raw=new TextEncoder().encode(seed+"|"+moves.join(" "));
  try{ if(typeof CompressionStream!=="undefined") return "TETHYS-"+b64u.enc(await pipe(raw,new CompressionStream("deflate-raw"))); }catch(e){}
  return "TETHYS0-"+b64u.enc(raw);
}
async function decodeGame(text){
  const m=String(text).match(/TETHYS(0?)-([A-Za-z0-9_-]+)/);
  if(!m) throw new Error("No move code found. Paste the whole message your friend sent.");
  let bytes=b64u.dec(m[2]);
  if(!m[1]) bytes=await pipe(bytes,new DecompressionStream("deflate-raw"));
  const s=new TextDecoder().decode(bytes), i=s.indexOf("|");
  const seed=+s.slice(0,i), moves=s.slice(i+1).split(" ").filter(Boolean);
  if(!seed) throw new Error("This code is damaged.");
  return {seed,moves};
}
async function makeShare(){
  const ps=plies(G.seed,G.moves), last=ps[ps.length-1];
  UI.share=await encodeGame(G.seed,G.moves); UI.msg=""; UI.msgErr=false;
  UI.shareText=`Tethys · move ${ps.length} · P${last.who+1}: ${plyText(last)}\n${UI.share}`;
  save(); render();
}

// ---------------- PLAYING MOVES ----------------
async function act(m){
  if(UI.busy||!myTurn()) return;
  if(!isLegal(G,m)) return;
  const before=actor(G), last=G.lastDelve;
  apply(G,m); noteDelve(last); const evs=G.ev; G.ev=[]; UI.heading=null; UI.pickCls=null; UI.pickFac=null; UI.pickCrew=[]; UI.party=[];
  save();
  await present(evs);
  if(MODE.mode==="online"&&before===MODE.seat&&actor(G)!==MODE.seat) await makeShare();
  render();
  if(aiTurn()&&!UI.report) await runAI();                 // your own delve report: the computer waits until you close it
}
// The computer plays its moves one by one, with the same animations as a player.
let aiRunning=false;
async function runAI(){
  if(aiRunning) return; aiRunning=true;
  try{
    while(aiTurn()){
      if(G.st==="draft"&&G.cfg&&G.cfg.storm===null){
        UI.aiNote=`Computer rolls for the weather: d6 ${aiD6(G,"weather")} → ${aiD6(G,"weather")>=5?"storm (5–6)":"calm (1–4)"}.`;
        log(G,UI.aiNote,"crew");
      } else if(G.st==="draft"&&!G.ships[AI_SEAT].cls){
        const su=aiSetup(G);
        UI.aiNote=`Computer rolls: faction d6 ${su.rolls[0]} → ${FACTIONS[su.fac].name}, ship d6 ${su.rolls[1]} → ${CLASSES[su.cls].name}.`;
        log(G,UI.aiNote,"crew");
      }
      if(G.st==="stage_over") UI.aiNote="Computer picks its favourite map for its hull.";
      if(G.st==="cmd"&&!G.queue.length){
        const p=aiPlan(G);
        UI.aiNote=`Computer rolls: intent d6 ${p.intent} → ${p.engage?"ENGAGE":"ESCAPE"}${p.healthy?"":" (hurt: needs 4+)"}, style d6 ${p.style} → ${p.risky?"RISKY":"EASY"}.`;
        log(G,UI.aiNote,"crew");
      }
      render();
      await sleep(G.st==="draft"?500:G.st==="delve"?1100:280);
      const m=aiMove(G); if(!m) break;
      const last=G.lastDelve; apply(G,m); noteDelve(last); const evs=G.ev; G.ev=[]; save();
      await present(evs);
    }
  } finally { aiRunning=false; }
  UI.handoff=false; render();
}
// a delve that just ended stays on screen as a report until it is closed
function noteDelve(prev){ const d=G.lastDelve; if(!d||d===prev) return;
  if(hiddenFor(d.pid)) return;                                                  // the enemy's delve stays in the dark
  UI.report=d; }
async function present(evs){
  evs=evs.filter(e=>!hiddenFor(e.priv));                                    // the enemy's delve: no dice, no shouts
  if(!evs.length){ return; }
  UI.busy=true; document.body.classList.add("busy");
  for(const e of evs){
    if(e.t==="move"){ disp[e.pid]={q:e.from.q,r:e.from.r}; }
  }
  for(const e of evs){
    switch(e.t){
      case "roll":
        UI.focus=e.roll.pid||UI.focus; UI.rolling={sides:e.roll.sides,shown:1}; paintDice();
        { const t0=performance.now(); while(performance.now()-t0<(reduceMotion()?60:480)){ UI.rolling.shown=1+Math.floor(Math.random()*e.roll.sides); paintDice(); await new Promise(r=>setTimeout(r,60)); } }
        UI.rolling=null; UI.shown=e.roll; paintDice(); await sleep(260); break;
      case "move": {
        UI.focus=e.pid; const dur=reduceMotion()?80:600+160*hexDist(e.to.q-e.from.q,e.to.r-e.from.r);
        disp[e.pid]={anim:{from:e.from,to:e.to,t0:performance.now(),dur}}; await new Promise(r=>setTimeout(r,dur));
        delete disp[e.pid]; break; }
      case "shot": UI.focus=e.from; fx.shot(e.from,e.to); await sleep(340); break;
      case "hit": fx.hit(e.pid,e.n); await sleep(260); break;
      case "miss": fx.text(e.pid,"MISS","#d8d0f0"); break;
      case "order": fx.text(e.pid,e.text.toUpperCase(),e.rar?RAR_COL[e.rar]:"#ffe066"); if(e.rar==="relic"||e.rar==="rare"||e.rar==="vrare") fx.sparkle(e.pid,RAR_COL[e.rar],e.rar==="vrare"?30:undefined); await sleep(e.rar?420:200); break;
      case "haul": e.items.forEach((x,i)=>setTimeout(()=>fx.sparkle(e.pid,RAR_COL[rarity(x)],14),i*180)); await sleep(200); break;
      case "gain": fx.text(e.pid,e.text,RAR_COL[e.rar]||"#ffe066"); fx.sparkle(e.pid,RAR_COL[e.rar]||"#ffe066",e.rar==="legend"||e.rar==="relic"||e.rar==="vrare"?40:22); await sleep(420); break;
      case "story": paintStory(e.text); await sleep(120); break;
      case "turn": if(MODE.mode==="local") UI.handoff=true; UI.focus=null; break;
    }
  }
  for(const k in disp) delete disp[k];
  UI.busy=false; document.body.classList.remove("busy"); UI.focus=null;
}
async function importCode(text){
  UI.msg=""; UI.msgErr=false; UI.joinMsg="";
  let d;
  try{ d=await decodeGame(text); }catch(e){ return fail(e.message); }
  let tail;
  if(!G||G.seed!==d.seed){
    // new game from a friend's code: catch up silently, then watch their latest move
    let last, G2;
    try{ const ps=plies(d.seed,d.moves); last=ps.length?ps[ps.length-1].moves.length:0; G2=replay(d.seed,d.moves.slice(0,d.moves.length-last)); }
    catch(e){ return fail("This code contains an illegal move. It may be damaged, or from a different version of the game."); }
    G=G2;
    tail=d.moves.slice(d.moves.length-last);
    MODE={mode:"online",seat:null}; UI.share=null; UI.shareText="";
  } else {
    const n=G.moves.length;
    const prefix=d.moves.slice(0,n).every((m,i)=>m===G.moves[i]);
    if(!prefix) return fail("This code doesn't continue your game. It may be from an older turn, or from a different game.");
    if(d.moves.length<=n) return fail(d.moves.length===n?"You already have this move.":"This code is older than your game. You already have these moves.");
    tail=d.moves.slice(n);
  }
  UI.screen="game"; UI.handoff=false; render();
  for(const m of tail){
    const last=G.lastDelve;
    try{ apply(G,m); }catch(e){ return fail("This code contains an illegal move. Ask your friend to send it again."); }
    noteDelve(last);
    const evs=G.ev; G.ev=[]; await present(evs);
  }
  if(MODE.seat===null) MODE.seat=Math.max(0,actor(G));
  UI.msg=G.st==="over"?"Game over.":"Their move is in. Your turn.";
  UI.share=null; save(); render();
  function fail(t){ UI.msg=t; UI.msgErr=true; UI.joinMsg=t; render(); }
}

// ======================================================================
// MAP RENDERER (low-res pixel canvas)
// ======================================================================
const W=384,H=264,HS=11,SQ3=Math.sqrt(3);
const hexPx=(q,r)=>[HS*1.5*q, HS*(SQ3/2*q+SQ3*r)];
let cv,ctx,cam={x:0,y:0},hover=null,dust=[],parts=[],floats=[],shake=0,shots=[],disp={};
// Old letters, bleached on wrecks of the old world (3x5): Σ Λ Π Δ Ξ Φ
const GLYPHS=[["###","#..",".#.","#..","###"],[".#.","#.#","#.#","#.#","#.#"],["###","#.#","#.#","#.#","#.#"],
  [".#.",".#.","#.#","#.#","###"],["###","...","###","...","###"],[".#.","###","#.#","###",".#."]];
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);
function hash2(x,y){ let h=(x*374761393+y*668265263)|0; h=(h^(h>>>13))*1274126177|0; return ((h^(h>>>16))>>>0)/4294967295; }
function initCanvas(el){
  cv=el; ctx=cv.getContext("2d"); ctx.imageSmoothingEnabled=false;
  if(!dust.length) for(let i=0;i<220;i++) dust.push({x:Math.random()*W,y:Math.random()*H,s:.2+Math.random()*.5,c:Math.random(),ph:Math.random()*6.28});
  cv.addEventListener("pointermove",e=>{ hover=screenToHex(e); });
  cv.addEventListener("pointerleave",()=>{ hover=null; });
  cv.addEventListener("click",e=>{ const h=screenToHex(e); if(h) onHexClick(h[0],h[1]); });
}
function screenToHex(e){
  const b=cv.getBoundingClientRect(); const sx=(e.clientX-b.left)/b.width*W, sy=(e.clientY-b.top)/b.height*H;
  const wx=sx-W/2+cam.x, wy=sy-H/2+cam.y;
  return hexRound((2/3*wx)/HS,(-wx/3+SQ3/3*wy)/HS);
}
function shipPos(s){
  const d=disp[s.pid];
  if(d&&d.anim){ const a=d.anim, t=Math.min(1,(performance.now()-a.t0)/a.dur), e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    return {q:a.from.q+(a.to.q-a.from.q)*e, r:a.from.r+(a.to.r-a.from.r)*e}; }
  if(d) return {q:d.q,r:d.r};
  return {q:s.q,r:s.r};
}
function focusShip(){
  if(UI.focus) return G.ships[UI.focus-1];
  if(G.st==="over") return G.ships.find(s=>s.pid===G.winner)||G.ships[0];
  if(MODE.mode==="online"&&!myTurn()) return G.ships[MODE.seat]||G.ships[0];
  return G.ships[Math.max(0,actor(G))];
}
function showHints(){ return myTurn()&&!UI.busy&&!UI.handoff; }
// heading preview while choosing where to face after a stable drift
const previewHeading=()=>UI.heading===null?S(G).o:UI.heading;
const ARROWS=["↑","↗","↘","↓","↙","↖"];
function dirToward(s,q,r){
  const [x1,y1]=hexPx(s.q,s.r), [x2,y2]=hexPx(q,r);
  const deg=Math.atan2(x2-x1,-(y2-y1))*180/Math.PI;
  return mod(Math.round(deg/60),6);
}
function highlights(){
  const hl=new Map(), s=S(G); if(!showHints()) return hl;
  if(G.st==="nav_pick"&&shutDown(s)){
    for(const g of glideOptions(G,s)) if(g.n) hl.set(g.q*10007+g.r,{c:[120,220,140],a:.45});
  } else if(G.st==="nav_pick"){
    for(const o of allNavOptions(s)){
      const sel=o.speed===UI.speed&&o.side===UI.side;
      const c=o.dc<=12?[64,220,220]:o.dc<=15?[48,120,255]:[170,60,255];
      hl.set(o.q*10007+o.r,{c,a:sel?.75:.38,sel});
    }
  } else if(G.st==="nav_heading"){
    const h=previewHeading();
    for(const [q,r] of arcHexes({...s,o:h})) hl.set(q*10007+r,{c:[240,60,50],a:.32});
    const [aq,ar]=DIRS[h]; for(let k=1;k<=3;k++) hl.set((s.q+aq*k)*10007+(s.r+ar*k),{c:[255,235,120],a:.5});
  } else if(G.st==="atk_acquire"||G.st==="atk_menu"||G.st==="atk_debuff"){
    for(const [q,r] of arcHexes(s)) hl.set(q*10007+r,{c:[240,60,50],a:.28});
  }
  return hl;
}
// The map behind the porthole: a painted desert. Sun from the upper left: mesas stand up (a lit top, a cliff face
// dropping onto the hex below, a shadow cast to the lower right), dunes are shaded by their slope, scree is loose
// pebbles, wrecks are half-buried hulls. The hex grid is only a faint trace; the window's rim is lost in pixel fog.
const E=5;                                                         // cliff height in pixels
const SAND=[[74,52,33],[112,84,52],[150,116,74],[184,148,100],[206,172,124],[222,194,148],[236,214,172],[246,232,198]];
const MESA=[[46,26,16],[92,54,32],[134,80,48],[176,110,66],[206,140,88],[230,172,116]];
const SLATE=[[34,28,22],[66,58,50],[100,90,76],[138,124,104],[172,158,132],[204,190,160]];
const RUST=[[70,40,24],[118,62,34],[160,88,46],[196,124,70]];
const pick=(P,v,b)=>P[Math.max(0,Math.min(P.length-1,Math.floor(v*(P.length-1)+0.5+(b-0.5)*0.9)))];
const sm=t=>t*t*(3-2*t);
function vnoise(x,y,s){ const X=Math.floor(x/s), Y=Math.floor(y/s), fx=sm(x/s-X), fy=sm(y/s-Y);
  const a=hash2(X,Y), b=hash2(X+1,Y), c=hash2(X,Y+1), d=hash2(X+1,Y+1);
  return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy; }
function winE(x,y){ const dx=x+.5-W/2, dy=y+.5-H/2, h=H/2; return (dx*dx+dy*dy)/(h*h); }
const PAD=12;
// the sides: your ship glows a soft blue, the enemy a soft orange (the same colours everywhere the players are marked)
const OWN="#7fb6d6", FOE="#d99a62";
function sideColors(){ const me=MODE.mode==="ai"?(1-AI_SEAT):MODE.mode==="online"?(MODE.seat||0):0;
  P_COLORS[me]=OWN; P_COLORS[1-me]=FOE; }
function glowTiles(){
  if(!G||!G.ships||G.st==="draft") return;
  const pulse=reduceMotion()?0.5:(Math.sin(performance.now()/380)+1)/2;
  for(const s of G.ships){ if(s.hp<=0) continue;
    const p=shipPos(s), [x,y]=toScreen(p.q,p.r), col=P_COLORS[s.pid-1];
    ctx.save(); ctx.globalAlpha=0.16+pulse*0.06; ctx.fillStyle=col; hexPath(x,y,HS); ctx.fill();
    ctx.globalAlpha=0.85; ctx.strokeStyle=col; ctx.lineWidth=1; hexOutline(x,y,HS-1);
    ctx.globalAlpha=0.18+pulse*0.14; hexOutline(x,y,HS+1); ctx.restore(); }
}
function hexPath(x,y,s){ ctx.beginPath(); for(let i=0;i<6;i++){ const a=Math.PI/3*i, px=x+s*Math.cos(a), py=y+s*Math.sin(a); i?ctx.lineTo(px,py):ctx.moveTo(px,py);} ctx.closePath(); }
// The desert is painted once into world tiles (TS x TS pixels, cached); each frame only blits the tiles in view and
// lays the move highlights, the hover, the sight fog and the window's rim fog over them.
const TS=96, tiles=new Map(); let tilesKey="";
function hexAtPx(wx,wy){ const fq=(2/3*wx)/HS, fr=(-wx/3+SQ3/3*wy)/HS, fy=-fq-fr;
  let rx=Math.round(fq), ry=Math.round(fy), rz=Math.round(fr);
  const ex=Math.abs(rx-fq), ey=Math.abs(ry-fy), ez=Math.abs(rz-fr);
  if(ex>ey&&ex>ez) rx=-ry-rz; else if(ey>ez) ry=-rx-rz; else rz=-rx-ry; return [rx,rz]; }
function paintTile(tx,ty,looted){
  const ox=tx*TS, oy=ty*TS, EWt=TS+PAD*2, tB=new Int8Array(EWt*(TS+PAD*2+E)), qT=new Int32Array((TS+1)*(TS+1)), rT=new Int32Array((TS+1)*(TS+1));
  for(let y=-PAD;y<TS+PAD+E;y++) for(let x=-PAD;x<TS+PAD;x++){
    const wx=x+ox, wy=y+oy;
    if(x>=-1&&x<TS&&y>=-1&&y<TS){ const [q,r]=hexAtPx(wx,wy), j=(y+1)*(TS+1)+(x+1); qT[j]=q; rT[j]=r; }
    const jx=(vnoise(wx,wy,5)-.5)*3+(vnoise(wx+40,wy,13)-.5)*2.5, jy=(vnoise(wx,wy+70,5)-.5)*3+(vnoise(wx,wy+20,13)-.5)*2.5;
    const [q2,r2]=hexAtPx(wx+jx,wy+jy); tB[(y+PAD)*EWt+(x+PAD)]=terrain(q2,r2); }
  const T=(x,y)=>tB[(y+PAD)*EWt+(x+PAD)];
  const rock=(x,y)=>{ if(x<-PAD||x>=TS+PAD||y<-PAD||y>=TS+PAD+E) return false; const t=T(x,y); return t===1||t===3; };
  // a mesa's top sits exactly on its hex; its cliff face drops onto the hex below it
  const top=(x,y)=>rock(x,y);
  const cliffK=(x,y)=>{ if(rock(x,y)) return 0; for(let k=1;k<=E;k++) if(rock(x,y-k)) return k; return 0; };
  const cliff=(x,y)=>cliffK(x,y)>0;
  const c0=document.createElement("canvas"); c0.width=c0.height=TS; const g=c0.getContext("2d"), im=g.createImageData(TS,TS), d=im.data;
  for(let y=0;y<TS;y++){ const wy=y+oy;
    for(let x=0;x<TS;x++){
      const j=(y+1)*(TS+1)+(x+1), q=qT[j], r=rT[j], wx=x+ox, t=T(x,y);
      const b=BAYER[(wy&3)*4+(wx&3)], n=hash2(wx,wy), nb=vnoise(wx,wy,26), nm=vnoise(wx+91,wy+37,7);
      let c;
      if(top(x,y)){                                                  // the top of a mesa, seen from above
        const tt=T(x,y), P=tt===3?MESA:SLATE;
        let v=0.62+(nb-.5)*0.25+(nm-.5)*0.18;
        if(tt===3&&(wy%5===0)&&n>0.35) v-=0.16;                  // rust mesa: strata lines
        if(tt===1&&(((wx-wy)%7+7)%7===0)&&nm>0.45) v-=0.2;           // slate: cracks
        if(!top(x,y-1)||!top(x-1,y)) c=P[0];                         // ink outline toward the sand
        else if(!top(x+1,y)) c=pick(P,v-0.3,b);
        else if(!top(x,y+1)) c=P[P.length-1];                        // the sunlit rim above the cliff
        else c=pick(P,v,b);
      } else if(cliff(x,y)){                                         // the cliff face below the rim
        const k=cliffK(x,y), tb=T(x,y-k), P=tb===3?MESA:SLATE;
        let v=0.42-k*0.05+(nm-.5)*0.1;
        if(tb===3&&(wy%2===0)) v-=0.07;                              // strata in the rust cliffs
        if(tb===1&&(((wx*3+wy)%5+5)%5===0)) v-=0.08;                 // fractures in the slate
        if(!cliff(x-1,y)&&!top(x-1,y)) v=0.05;
        c=(cliffK(x,y+1)===0&&!top(x,y+1))?P[0]:pick(P,v,b);
      } else {                                                       // sand
        let v=0.66+(nb-.5)*0.22+(nm-.5)*0.08;
        if(t===5){ const ph=wx*0.34+wy*0.16+vnoise(wx,wy,30)*6, s=Math.sin(ph), sl=Math.cos(ph);
          v+=sl*0.17+(s>0.93?0.12:0); if(s>0.97&&sl<0) v=0.3; }      // dunes: lit slopes, lee shade, an ink crest
        else v+=Math.sin(wx*0.55+wy*1.1+nb*5)*0.03;                  // wind ripples
        if(t===2){ v-=0.06; const cx=wx>>2, cy=wy>>2, hp=hash2(cx*3+1,cy*5+7);   // scree: pebbles with a shadow
          if(hp>0.45){ const px=(wx&3), py=(wy&3); if(px<2&&py<2) v=(px+py===0)?0.52:0.32; else if(px===2&&py>=1&&py<=2) v-=0.2; } }
        let sh=0; for(let s=2;s<=10;s+=2) if(rock(x-s,y-E-Math.round(s*0.5))||cliff(x-s,y-Math.round(s*0.5))){ sh=1; break; }
        if(sh) v-=0.2;
        c=pick(SAND,v,b);
        if(t===4){ const [hx,hy]=hexPx(q,r), dx=wx-hx, dy=wy-hy, gone=looted.has(q+","+r), an=hash2(q*3+7,r*5+1)*Math.PI;
          const u=dx*Math.cos(an)+dy*Math.sin(an), w2=-dx*Math.sin(an)+dy*Math.cos(an), e2=(u/7.5)**2+(w2/3.6)**2;   // a half-buried hull
          if(e2<1&&vnoise(wx,wy,4)<(gone?0.45:0.66)){
            if(Math.abs(w2)<0.8) c=pick(RUST,0.35,b);                                     // the keel
            else if(((u+30)%2.6)<1.2) c=pick(RUST,w2<0?0.95:0.55,b);                      // ribs, lit on the sunward side
            else c=pick(RUST,0,b); }                                                      // the dark inside between the ribs
          else if(e2>=1&&e2<1.6&&(u+w2)>2) c=pick(SAND,v-0.16,b);                         // its shadow
          const dd=Math.hypot(dx,dy);
          const gl=GLYPHS[((q*7+r*13)%GLYPHS.length+GLYPHS.length)%GLYPHS.length], gx=Math.floor(dx)+9, gy=Math.floor(dy)+2;
          if(gx>=0&&gx<3&&gy>=0&&gy<5&&gl[gy][gx]==="#") c=[236,224,196];
          if(!gone&&dd<2.5&&n>0.9) c=[255,170,80]; }                 // a glint: salvage
      }
      let R0=c[0],G0=c[1],B0=c[2];
      if((qT[j-1]!==q||rT[j-1]!==r||qT[j-TS-1]!==q||rT[j-TS-1]!==r)&&!top(x,y)&&((wx+wy)&1)===0){ R0*=.9;G0*=.88;B0*=.86; }   // the hex grid, faint
      const o=(y*TS+x)*4; d[o]=R0; d[o+1]=G0; d[o+2]=B0; d[o+3]=255;
    } }
  g.putImageData(im,0,0); return c0;
}
// paint the tiles just outside the view while the browser is idle, so a moving camera rarely meets an unpainted one
let warming=false;
function prewarm(ox,oy,looted){
  if(warming||typeof requestIdleCallback!=="function") return;
  const tx0=Math.floor(ox/TS)-1, ty0=Math.floor(oy/TS)-1, tx1=Math.floor((ox+W)/TS)+1, ty1=Math.floor((oy+H)/TS)+1;
  for(let ty=ty0;ty<=ty1;ty++) for(let tx=tx0;tx<=tx1;tx++){ const k=tx+","+ty; if(tiles.has(k)) continue;
    warming=true; const key=tilesKey;
    requestIdleCallback(()=>{ warming=false; if(key===tilesKey&&!tiles.has(k)) tiles.set(k,paintTile(tx,ty,looted)); },{timeout:1000});
    return; }
}
// fog: the sight fog by distance and the window's rim fog, the stronger of the two, dithered in five steps.
// Both are drawn as grey levels into a small canvas ("lighten" keeps the larger), then turned into a dithered overlay.
let fogG=null, fogOut=null, fogImg=null, rimMask=null;
function makeRimMask(){ const c=document.createElement("canvas"); c.width=W; c.height=H; const g=c.getContext("2d"), im=g.createImageData(W,H);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const v=Math.round(Math.max(0,Math.min(1,(winE(x,y)-0.38)/0.5))*255), o=(y*W+x)*4;
    im.data[o]=im.data[o+1]=im.data[o+2]=v; im.data[o+3]=255; }
  g.putImageData(im,0,0); return c; }
function fogBegin(){
  if(!fogG){ const c=document.createElement("canvas"); c.width=W; c.height=H; fogG=c.getContext("2d",{willReadFrequently:true});
    fogOut=document.createElement("canvas"); fogOut.width=W; fogOut.height=H; fogImg=fogOut.getContext("2d").createImageData(W,H); rimMask=makeRimMask(); }
  fogG.globalCompositeOperation="source-over"; fogG.drawImage(rimMask,0,0); fogG.globalCompositeOperation="lighten"; return fogG; }
function fogEnd(){
  const src=fogG.getImageData(0,0,W,H).data, d=fogImg.data;
  for(let y=0;y<H;y++){ const by=((y>>1)&3)*4; for(let x=0;x<W;x++){ const o=(y*W+x)*4, f=src[o]/255;
    if(f<=0){ d[o+3]=0; continue; }
    const lv=Math.min(1,Math.floor(f*5+BAYER[by+((x>>1)&3)])/5); d[o]=22; d[o+1]=15; d[o+2]=8; d[o+3]=lv*255; } }
  fogOut.getContext("2d").putImageData(fogImg,0,0); ctx.drawImage(fogOut,0,0); }
function drawTerrain(cs){
  setTerrain(tSeed(G),G.cfg?G.cfg.map:"WASTE");
  sideColors();
  const tk=[tSeed(G),G.cfg&&G.cfg.map,G.looted.join(";")].join("|");
  if(tk!==tilesKey||tiles.size>400){ tiles.clear(); tilesKey=tk; }
  const looted=new Set(G.looted), ox=Math.floor(cam.x-W/2), oy=Math.floor(cam.y-H/2);
  ctx.fillStyle="#16100a"; ctx.fillRect(0,0,W,H);
  for(let ty=Math.floor(oy/TS);ty*TS<oy+H;ty++) for(let tx=Math.floor(ox/TS);tx*TS<ox+W;tx++){
    const k=tx+","+ty; let t=tiles.get(k); if(!t){ t=paintTile(tx,ty,looted); tiles.set(k,t); }
    ctx.drawImage(t,tx*TS-ox,ty*TS-oy); }
  prewarm(ox,oy,looted);
  // the hexes in view: highlights, hover, sight fog
  const hl=highlights(), hv=hover&&showHints()?hover[0]*10007+hover[1]:null, ar=Math.round(cs.q), arr=Math.round(cs.r);
  const fg=fogBegin(), tour=isTour(G), wrecks=[];
  const q0=Math.floor((ox-HS)/(HS*1.5))-1, q1=Math.ceil((ox+W+HS)/(HS*1.5))+1;
  for(let q=q0;q<=q1;q++){
    const r0=Math.floor((oy-HS*2)/(HS*SQ3)-q/2)-1, r1=Math.ceil((oy+H+HS*2)/(HS*SQ3)-q/2)+1;
    for(let r=r0;r<=r1;r++){
      const [x,y]=toScreen(q,r), h=hl.get(q*10007+r), dist=hexDist(q-ar,r-arr);
      if(h){ ctx.globalAlpha=h.a*0.75; ctx.fillStyle=`rgb(${h.c[0]},${h.c[1]},${h.c[2]})`; hexPath(x,y,HS); ctx.fill(); ctx.globalAlpha=1;
        if(h.sel){ ctx.strokeStyle="#281808"; ctx.lineWidth=1; hexOutline(x,y,HS-0.5); } }
      if(hv!==null&&q*10007+r===hv){ ctx.fillStyle="rgba(255,226,170,.12)"; hexPath(x,y,HS); ctx.fill(); }
      if(tour&&terrain(q,r)===4) wrecks.push([x,y,wreckAt(G,q,r)]);
      if(dist>5){ const v=Math.round(Math.min(1,(dist-5)/4.5)*0.85*255); fg.fillStyle=`rgb(${v},${v},${v})`; fg.beginPath();
        for(let i=0;i<6;i++){ const a=Math.PI/3*i; fg.lineTo(x+(HS+0.5)*Math.cos(a),y+(HS+0.5)*Math.sin(a)); } fg.fill(); }
    } }
  fogEnd();
  for(const [x,y,w] of wrecks) wreckPips(x,y,w);
  glowTiles();
}
// Tournament wrecks: a depth badge (shallow sand, buried amber, deep violet) and one pip per dig left.
const DEPTH_COL=["#e8d8a8","#f0a040","#b070f0"];
function wreckPips(x,y,w){
  if(!w) return;
  const n=w.digs, c=n?DEPTH_COL[w.depth]:"#6a5a4a";
  ctx.fillStyle="#1a1008"; ctx.fillRect(x-7,y+HS-9,15,7);
  ctx.fillStyle=c; ctx.fillRect(x-6,y+HS-8,3,5);
  for(let i=0;i<4;i++){ ctx.fillStyle=i<n?c:"#3a2a1a"; ctx.fillRect(x-1+i*2,y+HS-6,1,3); }
}
// Side views for the ship choice (bow to the right).
const SHIP_SIDE={"SKIFF": ["............oSro....................", "............oSro....................", "............oSSo....................", "............oSSo....................", "............oSSro...................", ".............oSSro..................", ".............oSSro..................", ".............oSSro..................", ".............oSSro..................", ".............oSSro..................", "..............oSSro.................", "..............oSSro.................", "..............oSSro.................", "..............oSSro.................", "..............oSSro.................", "...............oSSro................", "...............oSSro................", "............ooooSSro................", "...........oAcccSSrAo...............", "......ooooooAAAASSrAoooooooo........", ".ooo.ommmmmmmmmmmmmmmmmmmmmmo.......", "oAAAoooooooooooooooooooooooooooo....", ".oAAAAAAFFFAFFFAFFFAFFFAFAAExEAAoo..", "..osssssFssFFssFFssFFssFFssssssssso.", "...omoooooooooooooooooooomoooooooo..", "..ommmmo..............ooomooo.......", "...oooo..............ommmmmmmo......", "y.y.y.y...............ooooooo.......", "....................................", "...................................."], "HAULER": ["........................o.............", ".......................odoooooo.......", ".......................odrrrrrro......", ".......................odSSSSSo....o..", ".......................odrrrrrro..omo.", "....................oooodSSSSSSo.odmo.", "................oooommxodrrrrro.odomo.", ".........ooooooommmmoooodSSSSSSodoomo.", "........ommmmmmmoooo...odoooooodo.omo.", "........ommmmmmo.......odo...odo..oxo.", "........ommmmmmo..o....odo..odo....o..", ".........oooooooooAooooodooodo........", "........oomAAAAAAAmAAdAAAAmoo.........", "......ooAAmAAAAAAAmAAmAAAAmAAoo.......", ".....oAAAAmAAAAAAAmAAdAAAAmAExEo......", "....oAAAAAmAAAAAAAmAAmAAAAmAAAAAo.....", "....oAAAAAmAAAAAAAmAAdAAAAmAAAAAo.....", "...oAAAAFFFAFFFAFFFAFFFAFFFAFAAAAo....", "....oAAAFAmFFAAFFAmFFdAFFAmFFAAAo.....", "....osssssmsssssssmssmssssmssssso.....", ".....ossssmsssssssmssdssssmsssso......", "......oossmsssssssmssmssssmssoo.......", "........oomsssssssmssdssssmoo.........", ".......omooooooooosooooooooomo........", "......KKKKKKKKKKKKKKKKKKKKKKKKK.......", "......................................", "......................................", "......................................"], "DREAD": ["......................................", "..............oo......................", ".............oSro.....................", ".............oSro.....................", ".............oSSo....oo...............", ".............oSSro..oSro..............", ".............oSSro..oSro..............", "..............oSSro.oSSo..............", "..............oSSro.oSSro.............", "..............oSSro..oSSro............", "..............oSSrmoooSSro............", "..............oSSrmmmoSSro..oooooo....", "..............ommmmmmmoooooommmmmxo...", "............oooommmmmooommmmoooooo....", "...........owFFFwFFFwFFFwwoo..........", "...........owFwwFFwwFFwwwwooo.........", "...........owwwwwwwwwwExEwgggoo.......", ".........oooAAAAAAAAAAAAAAgggggo......", "........oAAAooooooooooooooAAAoo.......", ".....oooAooo..............oooAooo.....", "....oAAAo....................oAAAo....", "..ooAooo......................oooAoo..", ".oAAo............................oAAo.", ".KKKKKKKK.....................KKKKKKKK", "......................................", "......................................"], "RELIC": ["..oo...........................", ".oAAo..........................", ".oAAAo.......ooooooo...........", "..oAAAo....occcccccoo..........", "..oAAAAoooocGcccccccco.........", ".ooAAAAAAAAAAAAAAAAAAAoo.......", "oAAAhhhhhhhFFFFhhhhhhhhAAoo....", "oaAAAAgAAAAAgAAAAAAgAAAAAAMMo..", ".osaaaaaaaaaaaaaaaaaaaaaaaoMxMo", "..ooMMoooossssssssssoooooooMMo.", "....oo....oooooooooo.....ooo...", "...............................", "..kkkkkkkkkkkkkkkkkkkkkkkkk....", "y...y....y.....y....y....y....."]};
const SAILS={MACHINE:["#9a4a24"],HEART:["#d8402c","#2f9fb0","#e8b830"],WIND:["#ecdcb4"]};
const shipSprites={};
function shade(hex,amt){ const n=parseInt(hex.slice(1),16); const f=v=>Math.max(0,Math.min(255,Math.round(v*(1+amt)))); return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`; }
function artColors(color,fac,frame){      // the side views (ship choice)
  const fc=(FACTIONS[fac]||{color:"#c0a070"}).color;
  return {o:"#140d08",A:color,h:shade(color,0.35),a:shade(color,-0.4),s:shade(color,-0.45),F:fc,m:"#a88452",M:"#5a4226",x:"#2e2015",
    c:frame?"#d8fff0":"#a8e8d0",w:"#8e663c",K:"#3a2a18",G:frame?"#e0ffff":"#a0f0ff",g:"#40c8e0",E:"#f6ecd6",d:"#2e2015",t:"#140d08",
    y:"#d6b076",k:"rgba(40,22,10,.35)",z:"rgba(46,32,21,.8)"};
}
function sailColor(fac,y){ const c=SAILS[fac]||["#d8c8a0"]; return c[Math.floor(y/2)%c.length]; }
function paintArt(x,art,map,fac,ox=0,oy=0,scale=1){
  art.forEach((row,yy)=>[...row].forEach((ch,xx)=>{
    let col=map[ch];
    if(ch==="S") col=sailColor(fac,yy); else if(ch==="r") col=shade(sailColor(fac,yy),-0.4);
    if(col){ x.fillStyle=col; x.fillRect(ox+xx*scale,oy+yy*scale,scale,scale); }
  }));
}
// ---- the hulls, top-down, bow up, built from shapes and then pixelled: an ink outline all round, lit from the
// upper left, shaded to the lower right, a dark seam where one part sits on another.
// Keys: A hull (painted bronze), a hull seam, S sail (faction), r sail batten, F faction stripe, K runners and skids,
// w wood, m deck metal, M dark metal, c canopy glass, G/g old-world glow, x vents.
const El=(cx,cy,rx,ry)=>(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
const SE=(cx,cy,rx,ry)=>(x,y)=>((x-cx)/rx)**4+((y-cy)/ry)**4<=1;
const Re=(x0,y0,x1,y1)=>(x,y)=>x>=x0&&x<x1&&y>=y0&&y<y1;
const Po=pts=>(x,y)=>{ let c=false; for(let i=0,j=pts.length-1;i<pts.length;j=i++){ const [xi,yi]=pts[i],[xj,yj]=pts[j];
  if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi) c=!c; } return c; };
const mir=(w,f)=>(x,y)=>f(x,y)||f(w-x,y);
const HULLS={
  SKIFF:{w:15,h:21,parts:[["K",mir(15,El(2.5,13,1.1,6.5))],["w",Re(2,10,13,11.3)],["w",Re(2,16,13,17.3)],["A",El(7.5,11,2.6,10.2)],
    ["F",Re(6.9,18,8.1,20)],["c",El(7.5,14.5,1.2,2)],["S",Po([[8,5.5],[11.8,8.5],[13.4,12.5],[12.8,16.8],[9,14],[8,9.5]])],["r",Re(9,10.6,13,11.4)],["M",El(7.5,6,.9,.9)]]},
  HAULER:{w:19,h:22,parts:[["K",mir(19,Re(0,4,2,19))],["A",SE(9.5,11.8,7.6,9.6)],["a",Re(3,15,16,15.9)],["a",Re(3,18,16,18.9)],
    ["F",mir(19,Re(4,12,5.2,20))],["x",Re(6,20,13,20.9)],["M",Re(8.9,0,10.1,7)],["m",El(9.5,9,3.6,3.6)],["M",El(9.5,9,1.3,1.3)]]},
  DREAD:{w:21,h:21,parts:[["S",mir(21,Po([[1,6.5],[8.2,9],[8.2,15],[1,17.5]]))],["r",mir(21,Re(1,9.6,8.2,10.4))],["r",mir(21,Re(1,13.6,8.2,14.4))],
    ["w",Re(1,11.5,20,12.5)],["M",mir(21,Re(5.5,4.5,8.5,5.6))],["M",mir(21,Re(5.5,18.4,8.5,19.5))],["A",El(10.5,11,2.9,10.2)],
    ["F",Re(9.9,14.5,11.1,19)],["c",El(10.5,6.5,1.3,1.8)]]},
  // the Toma (art/sketches/toma.jpg): an old-world manta, swept wings, a long canopy, two engines and a tail spike
  RELIC:{w:19,h:19,parts:[["A",mir(19,Po([[8.2,3],[4,5.6],[0.4,10.6],[1.6,11.4],[5,9.8],[8.2,11.6]]))],["A",El(9.5,8.6,2.4,8)],
    ["A",Po([[8.8,15],[10.2,15],[9.5,18.6]])],["A",mir(19,Po([[7.6,12.4],[5.4,14.8],[8,14.2]]))],["M",mir(19,El(7.6,12.8,.9,1.7))],
    ["g",mir(19,Po([[6.4,6.2],[2.6,9.8],[3,10.2],[6.8,6.8]]))],["F",mir(19,Re(11.6,8.4,13.6,9.2))],["c",El(9.5,5.6,1.2,2.6)],["G",El(9.5,10.4,.7,.7)]]}};
function hullRamp(k,color,fac,frame,y){
  const fc=(FACTIONS[fac]||{color:"#c0a070"}).color, sc=sailColor(fac,y);
  return ({A:["#c49a68","#8e6a44","#523a24"],a:["#523a24","#523a24","#3a2818"],
    S:[shade(sc,0.25),sc,shade(sc,-0.35)],r:[shade(sc,-0.35),shade(sc,-0.35),shade(sc,-0.5)],F:[shade(fc,0.2),fc,shade(fc,-0.35)],
    K:["#5a4226","#3a2a18","#22180c"],w:["#b08850","#8e663c","#5a4024"],m:["#d0b07a","#a88452","#6a5030"],M:["#6a5030","#4a3620","#2e2015"],
    c:[frame?"#f0fff8":"#c8f4e4","#8ad8c0","#4a8a78"],G:[frame?"#ffffff":"#e0ffff",frame?"#e0ffff":"#a0f0ff","#60d8f0"],g:["#40c8e0","#2a90a8","#1a6070"],
    x:["#2e2015","#2e2015","#2e2015"]})[k];
}
function shipSprite(cls,color,fac,frame){
  cls=HULLS[cls]?cls:"SKIFF";
  const key=cls+color+fac+frame; if(shipSprites[key]) return shipSprites[key];
  const H0=HULLS[cls], w=H0.w+2, h=H0.h+2, K=new Array(w*h).fill(null);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const px=x-1+.5, py=y-1+.5; for(const [k,f] of H0.parts) if(f(px,py)) K[y*w+x]=k; }
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?null:K[y*w+x];
  const c=document.createElement("canvas"); c.width=w; c.height=h; const g=c.getContext("2d");
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const k=at(x,y);
    if(!k){ if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)){ g.fillStyle="#140d08"; g.fillRect(x,y,1,1); } continue; }
    const R=hullRamp(k,color,fac,frame,y);
    let i=1; if(!at(x,y-1)||!at(x-1,y)) i=0; else if(!at(x,y+1)||!at(x+1,y)) i=2; else if(at(x,y+1)!==k&&k!=="a"&&k!=="r") i=2;
    g.fillStyle=R[i]; g.fillRect(x,y,1,1); }
  const sh=document.createElement("canvas"); sh.width=w; sh.height=h; const s2=sh.getContext("2d");
  s2.drawImage(c,0,0); s2.globalCompositeOperation="source-in"; s2.fillStyle="rgba(46,26,10,.42)"; s2.fillRect(0,0,w,h);
  c.shadow=sh;
  return shipSprites[key]=c;
}
function paintShips(){
  document.querySelectorAll("canvas[data-ship]").forEach(c=>{
    const sp=shipSprite(c.dataset.ship,P_COLORS[+c.dataset.pid-1]||P_COLORS[0],c.dataset.fac||"",0), x=c.getContext("2d");
    x.clearRect(0,0,c.width,c.height); x.imageSmoothingEnabled=false;
    x.drawImage(sp,Math.floor((c.width-sp.width)/2),Math.floor((c.height-sp.height)/2));
  });
  document.querySelectorAll("canvas[data-side]").forEach(c=>{
    const art=SHIP_SIDE[c.dataset.side], x=c.getContext("2d"), fac=c.dataset.fac||"";
    x.imageSmoothingEnabled=false;
    // dune sea backdrop: dusk sky, a far dune line, near sand
    const sky=x.createLinearGradient(0,0,0,c.height); sky.addColorStop(0,"#2a1c2a"); sky.addColorStop(.55,"#b8643a"); sky.addColorStop(.56,"#c89058"); sky.addColorStop(1,"#a8743e");
    x.fillStyle=sky; x.fillRect(0,0,c.width,c.height);
    x.fillStyle="#9a6634"; for(let i=0;i<c.width;i++){ const h=Math.round(Math.sin(i/6)*1.5+Math.sin(i/2.3)*.6); x.fillRect(i,12+h,1,2); }
    x.fillStyle="#f0d8a0"; x.fillRect(5,3,2,2);
    paintArt(x,art,artColors(P_COLORS[+c.dataset.pid-1]||P_COLORS[0],fac,0),fac,Math.floor((c.width-art[0].length)/2),c.height-art.length);
  });
}
const shipCanvas=(cls,pid,fac,cl="")=>`<canvas class="shipimg ${cl}" width="24" height="24" data-ship="${cls}" data-pid="${pid}" data-fac="${fac||""}" aria-hidden="true"></canvas>`;
const sideCanvas=(cls,pid,fac)=>`<canvas class="sideimg" width="40" height="32" data-side="${cls}" data-pid="${pid}" data-fac="${fac||""}" aria-hidden="true"></canvas>`;
function toScreen(q,r){ const [x,y]=hexPx(q,r); return [Math.round(x-cam.x+W/2),Math.round(y-cam.y+H/2)]; }
const fx={
  shot(a,b){ const pa=shipPos(G.ships[a-1]),pb=shipPos(G.ships[b-1]); shots.push({a:hexPx(pa.q,pa.r),b:hexPx(pb.q,pb.r),t0:performance.now(),col:P_COLORS[a-1]}); },
  hit(pid,n){ const s=G.ships[pid-1], p=shipPos(s), [x,y]=hexPx(p.q,p.r);
    for(let i=0;i<26;i++){ const a=Math.random()*6.28,v=.4+Math.random()*1.6; parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:30+Math.random()*30,c:["#fff3b0","#ffb030","#ff5a2a","#5a5060"][i%4]}); }
    floats.push({x,y:y-8,t:`-${n}`,c:"#ff5a5a",l:60}); shake=reduceMotion()?0:8; },
  text(pid,t,c){ const p=shipPos(G.ships[pid-1]), [x,y]=hexPx(p.q,p.r); floats.push({x,y:y-10,t,c,l:70}); },
  sparkle(pid,c,n=24){ if(reduceMotion()) return; const p=shipPos(G.ships[pid-1]), [x,y]=hexPx(p.q,p.r);   // loot: a fountain of glints
    for(let i=0;i<n;i++){ const a=-1.57+(Math.random()-.5)*2.4,v=.5+Math.random()*1.4; parts.push({x,y:y-4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:40+Math.random()*40,c:i%3?c:"#fff8e0"}); } },
};
function drawX(x,y,c){ ctx.fillStyle=c; for(let k=-4;k<=4;k++){ ctx.fillRect(x+k,y+k,1,1); ctx.fillRect(x+k,y-k,1,1);} }
// Gilt Fleece: the relic (a glowing old-world shard) and, once it is taken, one gate per team.
function drawRelicRace(now){
  if(!G.relic) return;
  const pulse=(Math.sin(now/200)+1)/2;
  if(G.exits) G.exits.forEach((e,i)=>{ const [x,y]=toScreen(e.q,e.r);
    ctx.strokeStyle=P_COLORS[i]; ctx.lineWidth=1; hexOutline(x,y,HS-1); hexOutline(x,y,HS-3-Math.round(pulse*2));
    ctx.fillStyle=P_COLORS[i]; ctx.font='7px "Press Start 2P"'; const t="EXIT"; ctx.fillText(t,x-Math.round(ctx.measureText(t).width/2),y+3); });
  if(!G.relic.carrier){ const [x,y]=toScreen(G.relic.q,G.relic.r);
    ctx.fillStyle="#120e18"; ctx.fillRect(x-3,y-5,7,10);
    ctx.fillStyle=pulse>.5?"#e0ffff":"#60f0ff"; ctx.fillRect(x-2,y-4,5,8); ctx.fillStyle="#ffffff"; ctx.fillRect(x-1,y-2,3,3);
    ctx.strokeStyle="rgba(96,240,255,"+(0.3+pulse*0.5)+")"; hexOutline(x,y,HS-2); }
}
function drawWind(){
  const w=windNow(G); if(w===null) return;
  const x=W-18, y=18, a=(w+3)*Math.PI/3;                       // arrow points where the wind blows to
  ctx.fillStyle="rgba(18,14,24,.75)"; ctx.fillRect(x-14,y-14,28,28);
  ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.fillStyle="#e8d0a0";
  ctx.fillRect(-1,-7,3,12); ctx.beginPath(); ctx.moveTo(-5,-5); ctx.lineTo(0,-11); ctx.lineTo(6,-5); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle="#e8d0a0"; ctx.font='6px "Press Start 2P"'; ctx.fillText("WIND",x-11,y+12);
}
function hexOutline(x,y,s){ ctx.beginPath(); for(let i=0;i<6;i++){ const a=Math.PI/3*i; const px=x+s*Math.cos(a)+.5, py=y+s*Math.sin(a)+.5; i?ctx.lineTo(px,py):ctx.moveTo(px,py);} ctx.closePath(); ctx.stroke(); }
function frame(now){
  requestAnimationFrame(frame);
  if(!cv||!cv.isConnected||!G||UI.screen!=="game"||G.st==="draft") return;
  const fs=focusShip(), sp=shipPos(fs), [tx,ty]=hexPx(sp.q,sp.r);
  cam.x+=(tx-cam.x)*.18; cam.y+=(ty-cam.y)*.18;
  if(Math.abs(tx-cam.x)<.3) cam.x=tx; if(Math.abs(ty-cam.y)<.3) cam.y=ty;
  const sx=shake>0?Math.round((Math.random()-.5)*shake):0, sy=shake>0?Math.round((Math.random()-.5)*shake):0;
  shake=Math.max(0,shake-.6);
  const saved={...cam}; cam.x-=sx; cam.y-=sy;
  drawTerrain(sp);
  const s=S(G);
  if(G.st==="nav_pick"&&showHints()&&!shutDown(s)){ const o=navOption(s,UI.speed,UI.side); if(o) drawX(...toScreen(o.q,o.r),"#ff2a6a"); }
  if(G.st==="nav_drift"&&G.aim) drawX(...toScreen(G.aim.q,G.aim.r),"#ff2a6a");
  const fr=(now/120|0)%2;
  drawRelicRace(now);
  for(const sh of G.ships){
    if(sh.hp<=0&&!disp[sh.pid]) continue;
    const p=shipPos(sh), [x,y]=toScreen(p.q,p.r);
    if(sh===s&&G.st!=="over"){ ctx.strokeStyle=fr?"#ffffff":P_COLORS[sh.pid-1]; ctx.lineWidth=1; hexOutline(x,y,HS-1); }
    if(G.target===sh.pid&&G.phase==="ATK"){ ctx.strokeStyle=s.f.locked?"#3dff6a":"#ff4040"; hexOutline(x,y,HS-1); hexOutline(x,y,HS-3); }
    const ang=(sh===s&&G.st==="nav_heading"&&showHints()?previewHeading():sh.o)*Math.PI/3;
    const spr=shipSprite(sh.cls,P_COLORS[sh.pid-1],sh.fac,fr), sw=spr.width, sh2=spr.height;
    ctx.save(); ctx.translate(x+2,y+3); ctx.rotate(ang); ctx.drawImage(spr.shadow,-Math.floor(sw/2),-Math.floor(sh2/2)); ctx.restore();   // hover shadow
    ctx.save(); ctx.translate(x,y); ctx.rotate(ang);
    ctx.drawImage(spr,-Math.floor(sw/2),-Math.floor(sh2/2));
    // bow marker: a small arrow in the player's colour, always ahead of the ship
    const by=-Math.floor(sh2/2)-2;
    ctx.fillStyle="#120e18"; ctx.beginPath(); ctx.moveTo(0,by-6); ctx.lineTo(-5,by+1); ctx.lineTo(5,by+1); ctx.closePath(); ctx.fill();
    ctx.fillStyle=P_COLORS[sh.pid-1]; ctx.beginPath(); ctx.moveTo(0,by-4.5); ctx.lineTo(-3.5,by); ctx.lineTo(3.5,by); ctx.closePath(); ctx.fill();
    if(sh.cls==="RELIC"){ const a=now/400; for(let k=0;k<3;k++){ const b=a+k*2.094; ctx.fillStyle=k?"#60f0ff":"#e0ffff"; ctx.fillRect(Math.round(Math.cos(b)*9)-1,Math.round(Math.sin(b)*9)-1,2,2); } }
    ctx.restore();
    const w=16, f=Math.ceil(w*sh.hp/sh.maxHp), top=y-Math.ceil(Math.max(sw,sh2)/2)-11;
    ctx.fillStyle="#000"; ctx.fillRect(x-w/2-1,top,w+2,4);
    ctx.fillStyle=sh.hp/sh.maxHp<HP_LOW?"#ff4d5e":"#5be37a"; ctx.fillRect(x-w/2,top+1,f,2);
    if(sh.evasive){ ctx.fillStyle="#7fe8ff"; ctx.fillRect(x+9,top+1,2,2); }
    if(sh.relic){ ctx.fillStyle="#120e18"; ctx.fillRect(x-12,top-1,5,7); ctx.fillStyle=fr?"#e0ffff":"#60f0ff"; ctx.fillRect(x-11,top,3,5); }
  }
  drawWind();
  const o=other(G,fs);
  if(o&&o.hp>0){                                     // the other ship outside the glass: an arrow on the rim
    const op=shipPos(o), [x,y]=toScreen(op.q,op.r);
    if(winE(x,y)>=0.72){
      const a=Math.atan2(y-H/2,x-W/2), r=H/2*0.8, px=W/2+Math.cos(a)*r, py=H/2+Math.sin(a)*r;
      ctx.save(); ctx.translate(Math.round(px),Math.round(py)); ctx.rotate(a);
      ctx.fillStyle="#140d08"; ctx.beginPath(); ctx.moveTo(8,0); ctx.lineTo(-5,-7); ctx.lineTo(-5,7); ctx.fill();
      ctx.fillStyle=P_COLORS[o.pid-1]; ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(-4,-5); ctx.lineTo(-4,5); ctx.fill(); ctx.restore();
      ctx.font='8px "Press Start 2P"'; const tx=`P${o.pid} ${hexDist(o.q-fs.q,o.r-fs.r)}`, tw=ctx.measureText(tx).width;
      const lx=Math.round(px-Math.cos(a)*16-tw/2), ly=Math.round(py-Math.sin(a)*16+4);
      ctx.fillStyle="#140d08"; ctx.fillText(tx,lx+1,ly+1); ctx.fillStyle=P_COLORS[o.pid-1]; ctx.fillText(tx,lx,ly);
    }
  }
  if(!reduceMotion())                                 // a sand wake behind a ship while it moves
  for(const s of G.ships){ const d=disp[s.pid]; if(!d||!d.anim||Math.random()<0.4) continue;
    const p=shipPos(s), [x,y]=hexPx(p.q,p.r), a=s.o*Math.PI/3;
    parts.push({x:x-Math.sin(a)*8+(Math.random()-.5)*6,y:y+Math.cos(a)*8+(Math.random()-.5)*6,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,l:26+Math.random()*20,c:Math.random()<.5?"#e8d6ac":"#c8a878"}); }
  shots=shots.filter(sh=>{
    const t=(now-sh.t0)/320; if(t>1.3) return false;
    const tt=Math.min(1,t);
    ctx.fillStyle="#fff"; ctx.fillRect(Math.round(sh.a[0]+(sh.b[0]-sh.a[0])*tt-cam.x+W/2)-1,Math.round(sh.a[1]+(sh.b[1]-sh.a[1])*tt-cam.y+H/2)-1,3,3); ctx.fillStyle=sh.col;
    for(let k=1;k<5;k++){ const t2=Math.max(0,tt-k*.05); ctx.fillRect(Math.round(sh.a[0]+(sh.b[0]-sh.a[0])*t2-cam.x+W/2),Math.round(sh.a[1]+(sh.b[1]-sh.a[1])*t2-cam.y+H/2),2,2); }
    return true; });
  parts=parts.filter(p=>{ p.x+=p.vx; p.y+=p.vy; p.vx*=.95; p.vy*=.95; p.l--; ctx.fillStyle=p.c; ctx.fillRect(Math.round(p.x-cam.x+W/2),Math.round(p.y-cam.y+H/2),2,2); return p.l>0; });
  ctx.font='8px "Press Start 2P"'; ctx.textBaseline="alphabetic";
  floats=floats.filter(f=>{ f.l--; f.y-=.35; const tw=ctx.measureText(f.t).width, x=Math.round(f.x-cam.x+W/2-tw/2), y=Math.round(f.y-cam.y+H/2);
    ctx.fillStyle="#000"; ctx.fillText(f.t,x+1,y+1); ctx.fillStyle=f.c; ctx.fillText(f.t,x,y); return f.l>0; });
  const moving=Object.values(disp).some(d=>d.anim);
  // blowing sand follows the weather: calm = a few slow grains drifting lazily; storm = dense streaks
  // racing downwind (the way the WIND arrow points), with a dusty haze over the map
  const wind=G&&G.cfg?windNow(G):null, storm=wind!==null, k=moving?6:1;
  const ang=storm?mod(wind+3,6)*Math.PI/3:0, wx=Math.sin(ang), wy=-Math.cos(ang);
  if(storm){ ctx.fillStyle="rgba(196,150,90,.10)"; ctx.fillRect(0,0,W,H); }
  const n=storm?dust.length:45, tnow=performance.now()/1000;
  for(let i=0;i<n;i++){ const p=dust[i];
    if(storm){ const sp=(2.2+p.s*5)*k; p.x+=wx*sp+Math.sin(tnow*3+p.ph)*.4; p.y+=wy*sp+Math.cos(tnow*3+p.ph)*.4; }
    else { p.x+=(.12+p.s*.25)*k+Math.sin(tnow*.7+p.ph)*.08; p.y+=Math.sin(tnow*.5+p.ph)*.06*k+.02*k; }
    if(p.x>W) p.x-=W; if(p.x<0) p.x+=W; if(p.y>H) p.y-=H; if(p.y<0) p.y+=H;
    ctx.fillStyle=p.c<.33?"#8a7a5a":p.c<.66?"#b8a078":"#e0caa0";
    if(storm){ const len=2+Math.round(p.s*6); for(let j=0;j<len;j++) ctx.fillRect((p.x-wx*j)|0,(p.y-wy*j)|0,1,1); }
    else ctx.fillRect(p.x|0,p.y|0,1,1); }
  cam.x=saved.x; cam.y=saved.y;
  const hud=document.getElementById("hud");
  if(hud){
    let t="";
    if(hover){
      const [q,r]=hover, ob=terrain(q,r);
      if(G.st==="nav_heading"&&showHints()&&(q!==s.q||r!==s.r)) t=`TAP TO FACE ${DIR_NAMES[dirToward(s,q,r)]}`;
      if(G.st==="nav_pick"&&showHints()){ const op=allNavOptions(s).find(x=>x.q===q&&x.r===r); if(op) t=`SPEED ${op.speed} · TURN ${op.side>0?"+":""}${op.side} · BOOST DC ${op.dc} · DRIFT DC ${op.dc-(s.tour?TOUR.NAV_EASE.DRIFT-TOUR.NAV_EASE.BOOST:0)}`; }
      if(!t){ const sh=G.ships.find(x=>x.hp>0&&x.q===q&&x.r===r); if(sh&&sh!==s){ const ai=arcInfo(s,sh); t=`P${sh.pid} · ${hexDist(q-s.q,r-s.r)} HEX · ${ai?"IN ARC, RANGE "+ai.range:rockBlocks(s,sh)?"ROCK BLOCKS THE SHOT":"OUT OF ARC"}`; } }
      if(!t&&ob===4&&isTour(G)){ const w=wreckAt(G,q,r), r1=w.digs>0?nextRoom(G,w):null; t=w.digs>0?`${DEPTH_NAMES[w.depth].toUpperCase()} WRECK · ${w.digs} OF ${w.rooms} CHAMBERS LEFT · NEXT: ${ROOMS[r1.kind].name.toUpperCase()}, ${HAZARDS[r1.hz].name.toUpperCase()} · VAULT RELIC ~${relicChance(s,w)}%${w.stash.length?" · A DROPPED HAUL INSIDE":""}`:"STRIPPED WRECK"; }
      if(!t&&ob) t=ob===4?(G.looted.includes(q+","+r)?"PICKED-CLEAN WRECK":"OLD-WORLD WRECK · +1 PART"):(ob===2?"SCREE · FLY OVER · LANDING "+R.SCREE_DMG+" DMG":ob===5?"DUNES · FLY OVER · LANDING "+R.DUNE_DMG+" DMG":TERRAIN_NAMES[ob].toUpperCase()+" · BLOCKS · CRASH "+R.CRASH_DMG+" DMG");
    }
    if(hud.textContent!==t) hud.textContent=t;
  }
}
function onHexClick(q,r){
  if(!showHints()) return;
  const s=S(G);
  if(G.st==="nav_pick"&&shutDown(s)){ const g=glideOptions(G,s).find(x=>x.n&&x.q===q&&x.r===r); if(g) act(g.m); }
  else if(G.st==="nav_pick"){ const o=allNavOptions(s).find(x=>x.q===q&&x.r===r); if(o){ UI.speed=o.speed; UI.side=o.side; render(); } }
  else if(G.st==="nav_heading"){ if(q!==s.q||r!==s.r){ const d=dirToward(s,q,r); if(legal(G).includes("H:"+DIR_NAMES[d])){ UI.heading=d; render(); } } }
  else if(G.st==="atk_acquire"){ const t=other(G,s); if(t.q===q&&t.r===r&&legal(G).includes("TGT")) act("TGT"); }
}

// ======================================================================
// HTML UI
// ======================================================================
const app=document.getElementById("app");
const faceCanvas=key=>typeof PLATES!=="undefined"&&PLATES["face-"+key]?`<img class="face" src="${PLATES["face-"+key]}" alt="">`:`<canvas width="16" height="16" data-face="${key}"></canvas>`;
function paintFaces(){
  document.querySelectorAll("canvas[data-face]").forEach(c=>{
    const d=CREW_BY[c.dataset.face], x=c.getContext("2d"); x.clearRect(0,0,16,16);
    const [skin,head,cloth,acc]=d.pal;
    const m={s:skin,n:shade(skin,-0.18),e:"#101018",h:head,H:shade(head,-0.35),u:cloth,U:shade(cloth,-0.35),a:acc,b:acc,p:acc,
      g:"#0c0c12",G:"#e8f4ff",m:"#9aa0a8",i:"#f0f0f8",k:"#8a8a90",w:"#f8e8c8"};
    PORTRAITS[FACE[d.key]||d.f].forEach((row,yy)=>[...row].forEach((ch,xx)=>{ if(m[ch]){ x.fillStyle=m[ch]; x.fillRect(xx,yy,1,1);} }));
  });
}
function header(){
  let track="";
  if(G&&UI.screen==="game"&&G.st!=="draft"){
    const s=S(G), slots=["CMD",...G.queue]; while(slots.length<1+slotsAllowed(G)) slots.push("···");
    track=`<div class="track" aria-label="Phase plan">`+slots.map((p,i)=>{ const on=G.phase==="CMD"?i===0:i===G.qi+1; const col=p==="NAV"?"var(--nav)":p==="ATK"?"var(--atk)":p==="ENG"?"var(--eng)":"var(--dim)";
      return `<span class="slot ${on?"on":""}" style="border-color:${col};${on?`background:${col}`:""}">${p}</span>`; }).join("")+`</div>`;
    const who=MODE.mode==="online"?(myTurn()?"YOUR TURN":`WAITING · P${s.pid}`):MODE.mode==="ai"?(myTurn()?"YOUR TURN":"COMPUTER'S TURN"):`PLAYER ${s.pid}`;
    track+=`<span class="turnchip" style="color:${P_COLORS[s.pid-1]}">${G.st==="over"?"GAME OVER":who}</span>`;
    if(isTour(G)){ const T=G.tour; track+=`<span class="turnchip" title="Stage ${T.stage}. Stage wins P1–P2; two in a row take the race from stage 3 on.${T.streak.n&&T.stage>=2?` P${T.streak.pid} is on match point.`:""}">S${T.stage}${T.great&&G.st!=="stage_over"&&G.st!=="over"?" · GREAT RUN":""} · <b style="color:${P_COLORS[0]}">${T.wins[0]}</b>–<b style="color:${P_COLORS[1]}">${T.wins[1]}</b> · T${Math.min(TOUR.STAGE_TURNS,G.turn-G.stageStart)}/${TOUR.STAGE_TURNS}</span>`; }
  }
  const seatChip=G&&MODE.mode==="online"&&MODE.seat!==null?`<span class="turnchip" style="color:${P_COLORS[MODE.seat]}">YOU ARE P${MODE.seat+1}</span>`:"";
  const mus=typeof MUSIC!=="undefined"?`<button data-ui="music" id="btn-music" class="musbtn" aria-pressed="${MUS.on}" title="Background music">${MUS.on?"MUSIC ON":"MUSIC OFF"}</button>`:"";
  return `<div class="top"><div class="logo">TETHYS<small>DESERT DRIFTER · THE ROAD TO EUROPA</small></div>${track}${seatChip}${mus}</div>`;
}
const RULES=[["var(--sand)","1 · Ships & crew","Pick a hull, a faction and your whole crew in one go (3 crew; Hulk 4, Toma 2). Crew of your own faction add hull. Once the guns are in range, a fight is over in 2–3 rounds."],
  ["var(--any)","2 · Plan the turn","Choose the order of NAV, ATK and ENG. Player 1 picks the map and mode (Duel or Gilt Fleece); Player 2 picks the weather."],
  ["var(--nav)","NAV","Pick speed and turn. Roll BOOST to reach the hex, then DRIFT to hold your heading."],
  ["var(--atk)","ATK","Target a ship in your firing arc (lit red; it differs per ship). Lock on to cripple a system or stun crew, then fire."],
  ["var(--eng)","ENG","Spend energy on ENGINE, BOOST, DRIFT, WEAPONS. Repair with spare parts (d4 hull each)."],
  ["#6fbfa4","Online","Each turn becomes a short move code. Send it to your friend; their game replays your moves."]];
// ---------------------------------------------------------------- story plates (art experiment)
const HAS_PLATES=typeof PLATES!=="undefined";
const plateImg=(k,alt,cl="plate")=>HAS_PLATES&&PLATES[k]?`<img class="${cl}" src="${PLATES[k]}" alt="${esc(alt)}">`:"";
// the intro: three plates, shown when a new game starts (skippable; "don't show again" is remembered)
const INTRO=[["drifters-gorge","Tethys. The old sea is dust now, but the wind still blows. Ships with sails and wings drift over it, along the gorges where the old cities fell."],
  ["ruined-city","The old world is sand and scrap. Its towers lean over the canyons, and the old songs say one city burned for ten years over a single prize."],
  ["bazaar","The bazaar burns behind you. Water, parts, rumours: everything was for sale here, and now everything is ash."],
  ["departure-canyon","Somewhere past the dunes lies Europa. Two ships have heard the same rumour of a relic that points the way. Only one will carry it home."]];
// background music: very quiet, looped; it starts with the first tap (browsers allow sound only after one), the choice is remembered
const MUS={a:null,on:true};
try{ MUS.on=localStorage.getItem("tethys.music")!=="0"; }catch(e){}
function musicStart(){ if(typeof MUSIC==="undefined"||!MUS.on) return; if(!MUS.a){ MUS.a=new Audio(MUSIC); MUS.a.loop=true; MUS.a.volume=0.12; } MUS.a.play().catch(()=>{}); }
function musicToggle(){ MUS.on=!MUS.on; try{ localStorage.setItem("tethys.music",MUS.on?"1":"0"); }catch(e){} if(MUS.on) musicStart(); else if(MUS.a) MUS.a.pause(); }
for(const t of ["pointerdown","keydown"]) document.addEventListener(t,e=>{ if(e.target&&e.target.closest&&e.target.closest("#btn-music")) return; if(MUS.on&&(!MUS.a||MUS.a.paused)) musicStart(); },{capture:true});
function introOff(){ try{ return localStorage.getItem("tethys.noIntro")==="1"; }catch(e){ return false; } }
function setIntroOff(v){ try{ localStorage.setItem("tethys.noIntro",v?"1":"0"); }catch(e){} }
// the chronicle's plate follows the latest moment in the log: story events, rolls and their outcomes, mishaps,
// crew orders (the first time each), terrain landings, repairs and salvage
const NAT={BOOST:["moment-boost","A perfect boost","moment-overshoot","Overshoot"],DRIFT:["moment-drift","A perfect drift","moment-spinout","Spin-out"],
  ATTACK:["moment-hit","A perfect shot","moment-miss","A wild miss"]};
const MOMENTS=[[/escapes with the relic/,"event-victory","Away with the relic"],[/hull breached/,"event-lost","A ship is lost"],
  [/fire in the engines/i,"event-fire","Fire in the engines"],[/Collision!|^Ram!/,"event-ram","Hulls collide"],[/crashed into/,"event-crash","Into the rock"],
  [/takes the relic/,"event-relic","The gilded hide"],[/drops the relic/,"ruins-gorge","The relic lost in the sand"],
  [/^Order: (\w+) —/,"order","Crew order"],[/storm turns/,"storm-camp-wreck","The storm"],
  [/salvages a wreck|strips a wreck/,"salvage-wreck","Stripping a wreck"],[/crew climbs into the \w+ wreck/,"delve-wreckage","Into the wreck"],[/climbs out with the haul/,"delve-salvage","Stripping the haul on the sand"],[/^Repaired|spends a spare part/,"lembo-repair","Repairs on the sand"],
  [/^=== STAGE \d+: .*THE GREAT RUN/,"race-great","The Great Run"],[/^=== STAGE \d+/,"race-start","The start"],
  [/rips \d+ relics? out of/,"race-steal","The theft"],[/is towed out of the wreckage/,"race-towed","Towed out"],
  [/The Bazaar buys|pit crew rebuilds|in the pits/,"race-pits","The pits"],
  [/stunned!$/,"moment-stunned","Crew down"],[/^Hit!|^Two hits!/,"moment-hit","A hit"],[/^Shot missed/,"moment-miss","A miss"],
  [/^Lock confirmed/,"moment-lockon","Lock-on"],[/grinds down on scree/,"moment-scree","Scree"],[/ploughs into a dune/,"moment-dune","Into a dune"],
  [/glides \d/,"moment-shutdown","Gliding"],[/^Drift stable/,"moment-drift","A clean drift"],[/^Drift failed/,"moment-spinout","Spin-out"],
  [/^Boost success/,"moment-boost","Boost"],[/^Boost failed/,"moment-overshoot","Overshoot"],
  [/^Critical:|^Chain shot d6 [1-4]/,"moment-crippled","A system crippled"],[/shuts every system down/,"moment-shutdown","Dead engines"],
  [/^Mishap d6 [12]:/,"moment-spinout","Turned around"],[/^Mishap d6 [34]:/,"moment-shutdown","The engine stalls"],[/^Mishap d6 5:/,"moment-stunned","Disaster on deck"],
  [/^(BOOST|DRIFT|ATTACK)[^:]*: d20 .*\(natural (20|1)!\)/,"nat",""],
  [/^— Turn \d+/,"turn","A new turn"]];
function draftStage(){
  const pi=actor(G), s=G.ships[Math.max(0,pi)];
  if(!G.cfg) return "setup"; if(pi===1&&G.cfg.storm===null) return "weather"; if(!s.cls) return "ship"; return "crew";
}
const DRAFT_PLATES={setup:["bazaar","The bazaar: water, parts and rumours"],weather:["storm-camp-wreck","The weather turns"],
  ship:["stranded-repair","A stranded ship, stripped and mended on the sand"],crew:["deck-fight","A fight on deck"]};
// the moment drawn for the ship that did it (or took it): the actor for moves, crashes, rams and lock-ons; the target for hits,
// misses, crippled systems, downed crew and fire aboard. A miss shows the shooter firing every other time.
const ON_TARGET=new Set(["moment-hit","moment-miss","moment-stunned","moment-crippled","event-fire"]);
function shipPlate(k,l,has){
  if(l.a==null||!G.ships[l.a]) return null; const me=G.ships[l.a], tg=G.ships[1-l.a];
  if(k==="moment-miss"&&G.log.indexOf(l)%2&&me.cls&&has("moment-fire-"+me.cls)) return "moment-fire-"+me.cls;
  const s=ON_TARGET.has(k)&&!/^Mishap/.test(l.t)?tg:me;
  return s&&s.cls&&has(k+"-"+s.cls)?k+"-"+s.cls:null; }
function momentPlate(){
  const has=k=>HAS_PLATES&&PLATES[k];
  if(G.st==="draft") return DRAFT_PLATES[draftStage()];
  if(G.st==="over"){                                                       // the end: away toward the horizon, or the wreck
    const me=MODE.mode==="ai"?(1-AI_SEAT)+1:MODE.mode==="online"?(MODE.seat||0)+1:G.winner;
    if(G.tourOver&&G.winner&&(G.winner===me||MODE.mode==="local")&&has("race-champion")) return ["race-champion","The champion of the Olympic race"];
    return G.winner&&G.winner===me?["event-victory","Away toward the horizon"]:["event-lost","A ship is lost"]; }
  if(G.st==="stage_over"&&G.tour&&G.tour.last){ const k=G.tour.last.how==="sink"?"race-towed":"race-pits"; if(has(k)) return [k,k==="race-towed"?"Towed out of the stage":"The pits between stages"]; }
  for(const l of G.log) for(const [re,k,alt] of MOMENTS){ if(hiddenFor(l.p)) break; const m=l.t.match(re); if(!m) continue;
    if(k==="order"){ const c=CREW.find(x=>x.name===m[1]); if(!c) continue;   // a crew order: only the first time in the game
      const total=G.ships.reduce((a,s)=>a+s.crew.filter(x=>x.key===c.key).reduce((b,x)=>b+(x.n||0),0),0), pre="Order: "+c.name+" —";
      const rank=G.log.slice(0,G.log.indexOf(l)+1).filter(x=>x.t.startsWith(pre)).length;   // lines of this order from here on
      if(rank===total&&has("order-"+c.key)) return ["order-"+c.key,`${c.name}: ${c.order}`]; continue; }
    if(k==="nat"){ const n=NAT[m[1]], kk=m[2]==="20"?n[0]:n[2]; return [shipPlate(kk,l,has)||kk,m[2]==="20"?n[1]:n[3]]; }
    if(k==="turn"){ const s=S(G), ex=s.relic&&G.exits?G.exits[s.pid-1]:null;   // only the gate, when the carrier is near it
      if(ex&&hexDist(ex.q-s.q,ex.r-s.r)<=5) return ["moment-gate","The gate ahead"]; continue; }
    if(has(k)){ const v=shipPlate(k,l,has); return [v||k,alt]; } }
  if(G.cfg&&G.cfg.storm) return ["storm-camp-wreck","The storm"];
  if(G.cfg&&G.cfg.map==="LABYRINTH") return ["ruins-gorge","The Labrint"];
  const s=S(G), o=other(G,s), d=hexDist(o.q-s.q,o.r-s.r);                // before anything happens: what the lookout sees
  if(d>4) return ["moment-horizon","A dust plume on the horizon"];
  return lineOfSight(s.q,s.r,o.q,o.r)?["moment-close","Close enough to see their faces"]:["moment-hidden","Rock between them"];
}
function renderIntro(){
  const [k,txt]=INTRO[UI.intro-1], last=UI.intro===INTRO.length;
  app.innerHTML=header()+`<section class="full intro">${plateImg(k,txt,"plate big")}<p class="introtext">${esc(txt)}</p>
    <div class="btnrow"><button class="go" data-ui="intronext" id="btn-intro-next">${last?"Begin ▸":"Next ▸"}</button><button data-ui="introskip" id="btn-intro-skip">Skip intro</button>
    <label class="dim" style="font-size:18px"><input type="checkbox" id="intro-off" ${introOff()?"checked":""}> Don't show the intro again</label>
    <span class="dim" style="font-size:18px">${UI.intro} / ${INTRO.length}</span></div></section>`;
  const cb=document.getElementById("intro-off"); if(cb) cb.onchange=()=>setIntroOff(cb.checked);
}
function render(){
  if(G) sideColors();
  if(UI.intro&&HAS_PLATES) return renderIntro();
  if(UI.screen==="title"||!G) return renderTitle();
  if(G.st==="draft") return renderDraft();
  renderGame();
}
function renderTitle(){
  const sv=loadSave();
  app.innerHTML=header()+`<section class="full"><div class="hero"><div><h1>TETHYS<small>DESERT DRIFTER</small></h1>${plateImg("drifters-gorge","Sail-ships drifting past a ruined city on the rim of a gorge","plate title")}</div>
  <div style="display:flex;flex-direction:column;gap:14px"><p>The old world is sand and scrap. Somewhere beyond the dunes lies Europa. Two ships have heard the same rumour of a relic that points the way, and only one will carry it home.</p>
  <div class="btnrow"><button class="go" data-ui="ai" id="btn-ai">Play vs computer</button><button data-ui="local" id="btn-local">Two players, one device</button><button data-ui="online" id="btn-online">Start online game</button>${sv?`<button data-ui="continue" id="btn-continue">Continue saved game</button>`:""}</div>
  <div class="join"><label class="prompt" for="join-code">JOIN A FRIEND'S GAME<span class="sub">Paste the move code your friend sent you.</span></label>
  <textarea id="join-code" class="code" placeholder="TETHYS-…"></textarea>
  <div class="btnrow"><button data-ui="join" id="btn-join">Load code</button><span class="msg ${UI.joinMsg?"err":""}">${esc(UI.joinMsg)}</span></div></div>
  </div></div><div class="rules">${RULES.map(x=>`<div class="rule" style="--c:${x[0]}"><h4>${x[1]}</h4><p>${x[2]}</p></div>`).join("")}</div></section>`;
}
function waitingPanel(){
  const s=G.ships[actor(G)];
  return `<div class="join"><div class="prompt">WAITING FOR PLAYER ${s.pid}<span class="sub">${UI.share?"Send this to your friend, then paste their reply below.":"Paste your friend's latest move code."}</span></div>
    ${UI.share?`<textarea id="share-code" class="code" readonly>${esc(UI.shareText)}</textarea><div class="btnrow"><button class="go" data-ui="copy" id="btn-copy">Copy move</button><span class="msg" id="copy-msg"></span></div>`:""}
    <textarea id="reply-code" class="code" placeholder="Paste their move code here"></textarea>
    <div class="btnrow"><button data-ui="reply" id="btn-reply">Load their move</button><span class="msg ${UI.msgErr?"err":""}">${esc(UI.msg)}</span></div></div>`;
}
function canUndo(){
  if(!G||UI.busy||!G.moves.length) return false;
  const last=G.moves[G.moves.length-1];
  if(!/^(SET|WX|C|CREW):/.test(last)) return false;
  if(MODE.mode==="local") return true;
  const prev=replay(G.seed,G.moves.slice(0,-1));
  return actor(prev)===MODE.seat&&actor(G)===MODE.seat;      // online: only inside your own, unsent turn
}
function undoLast(){
  if(!canUndo()) return;
  G=replay(G.seed,G.moves.slice(0,-1)); UI.pickCrew=[]; UI.handoff=false; save();
}
const isCapt=k=>!!CREW_BY[k].capt;
// in the front arc (range 1-3) but rock in between?
const rockBlocks=(s,t)=>!!t&&t.hp>0&&inFrontArc(s,t)&&!lineOfSight(s.q,s.r,t.q,t.r);
function inFrontArc(s,t){ const d=hexDist(t.q-s.q,t.r-s.r); return d>=1&&d<=3&&inArc(s,t.q-s.q,t.r-s.r); }
// small top-down preview of a map's terrain (same seed as the game)
function paintMaps(){
  document.querySelectorAll("canvas[data-map]").forEach(c=>{
    const x=c.getContext("2d"), R0=17, map=c.dataset.map, keep=[tSeed(G),G.cfg?G.cfg.map:"WASTE"];
    setTerrain(c.dataset.seed?+c.dataset.seed:tSeed(G),map); x.fillStyle="#140d08"; x.fillRect(0,0,c.width,c.height);
    for(let q=-R0;q<=R0;q++) for(let r=-R0;r<=R0;r++){ if(hexDist(q,r)>R0) continue;
      const px=Math.round(c.width/2+q*1.5*1.6), py=Math.round(c.height/2+(q/2+r)*1.75*1.6), t=terrain(q,r);
      x.fillStyle=t===0?((q+r)&1?"#c4a470":"#b89660"):t===4?"#7a5a40":t===2?"#8a7060":t===5?"#e0c48a":t===1?"#4a5060":"#8a4a2a"; x.fillRect(px-1,py-1,3,3); }
    for(const [q,r,col] of [[0,5,P_COLORS[0]],[0,-5,P_COLORS[1]]]){ x.fillStyle=col; x.fillRect(Math.round(c.width/2+q*2.4)-2,Math.round(c.height/2+r*2.8)-2,4,4); }
    setTerrain(keep[0],keep[1]);
  });
}
const MODE_NAMES={DUEL:"Duel",RELIC:"Gilt Fleece",TOUR:"Olympic Race"};
function setupBody(pi){
  const m=UI.pickMap||"WASTE", md=UI.pickMode||"DUEL";
  return `<div class="prompt" style="color:${P_COLORS[pi]}">PLAYER 1: CHOOSE THE BATTLEFIELD<span class="sub">Pick a map and a game mode. Then choose your ship. Player 2 will pick the weather.</span></div>
    <div class="classes facs">${Object.entries(MAPS).map(([k,mp])=>`<button class="cls ${m===k?"picked":""}" data-ui="selmap" data-v="${k}" id="sel-map-${k}" aria-pressed="${m===k}">
      <canvas class="mapimg" width="110" height="110" data-map="${k}" aria-hidden="true"></canvas><span class="nm">${mp.name.toUpperCase()}</span><span>${esc(mp.text)}</span></button>`).join("")}</div>
    <div class="classes">${[["DUEL","Duel","Last ship flying wins."],["RELIC","Gilt Fleece","Capture the flag: grab the relic in the middle and bring it to your own exit. The carrier gets −1 engine, and only a locked-on hit knocks the relic loose. Or sink the other ship."],
      ["TOUR","Olympic Race","The great race of the bazaars, run every four years as at old Olympia: stage after stage with the same ship and crew. Delve into old-world wrecks, chamber by chamber, for pieces (permanent buffs) and relics (energy cores). Win a stage by sinking the enemy or holding 3 relics; stages 1 and 2 are heats, then two stage wins in a row take the race. At match point comes the Great Run."]].map(([k,n,t])=>`<button class="cls ${md===k?"picked":""}" data-ui="selmode" data-v="${k}" id="sel-mode-${k}" aria-pressed="${md===k}"><span class="nm">${n.toUpperCase()}</span><span>${t}</span></button>`).join("")}</div>
    <div class="btnrow"><button class="go" data-m="SET:${m}:${md}" id="m-confirm-setup">Confirm: ${MAPS[m].name}, ${MODE_NAMES[md]} ▸</button></div>`;
}
function weatherBody(pi){
  const st=UI.pickStorm||"CALM";
  return `<div class="prompt" style="color:${P_COLORS[pi]}">PLAYER 2: CHOOSE THE WEATHER<span class="sub">Player 1 chose ${MAPS[G.cfg.map].name}, ${MODE_NAMES[G.cfg.mode]}. You decide whether a storm rises. Then choose your ship.</span></div>
    <div class="classes">${[["CALM","Calm","No wind."],["STORM","Storm · Sidon's Breath","The wind turns every two rounds. Into the wind DC +2, with the wind DC −1 and drag; shots without a lock −2. Hulks ignore drag but turn worse."]].map(([k,n,t])=>`<button class="cls ${st===k?"picked":""}" data-ui="selstorm" data-v="${k}" id="sel-storm-${k}" aria-pressed="${st===k}"><span class="nm">${n.toUpperCase()}</span><span>${t}</span></button>`).join("")}</div>
    <div class="btnrow"><button class="go" data-m="WX:${st}" id="m-confirm-weather">Confirm: ${st==="STORM"?"storm":"calm"} ▸</button></div>`;
}
const facChip=f=>f?`<span class="fchip" style="--fc:${FACTIONS[f].color}">${FACTIONS[f].name.toUpperCase()}</span>`:"";
function renderDraft(){
  const pi=actor(G), s=G.ships[pi], mine=myTurn();
  const undo=canUndo()?`<button data-ui="undo" id="btn-undo">Undo last pick</button>`:"";
  let body;
  if(mine&&!G.cfg) body=setupBody(pi);
  else if(mine&&pi===1&&G.cfg.storm===null) body=weatherBody(pi);
  else if(!mine) body=MODE.mode==="ai"?`<div class="prompt">THE COMPUTER IS CHOOSING<span class="sub">${esc(UI.aiNote||"Rolling the dice…")}</span></div>`:waitingPanel();
  else if(!s.cls){
    const cl=UI.pickCls, fa=UI.pickFac;
    body=`<div class="prompt" style="color:${P_COLORS[pi]}">PLAYER ${s.pid}: CHOOSE YOUR SHIP<span class="sub">Pick a hull and the faction you sail under. You can change both until you confirm.</span></div>
    <div class="classes ships">${Object.entries(CLASSES).map(([k,c])=>`<button class="cls ${cl===k?"picked":""} ${fa&&!shipAllowed(k,fa)?"taken":""}" data-ui="selcls" data-v="${k}" id="sel-${k}" aria-pressed="${cl===k}" ${fa&&!shipAllowed(k,fa)?"disabled":""}>
      ${sideCanvas(k,s.pid,fa)}<span class="clshead">${shipCanvas(k,s.pid,fa,"big")}<span class="nm">${c.name.toUpperCase()}<em>${c.role.toUpperCase()} · ${c.size.toUpperCase()}</em></span></span>
      <span class="row"><span>HULL ${c.hull}</span><span>ENERGY ${c.energy}</span><span>PARTS ${c.parts}</span></span><span>${esc(c.text)}</span><span class="dim lore">${esc(c.lore)}</span></button>`).join("")}</div>
    <div class="prompt">FACTION<span class="sub">${isTour(G)?"Your faction decides what earns you faction points.":`Each crew member of your faction adds +${KINDRED_HULL} hull.`} Mirdun won't sail the Toma; Yol won't sail the Trem.</span></div>
    <div class="classes facs">${Object.entries(FACTIONS).map(([k,f])=>`<button class="cls fac ${fa===k?"picked":""} ${cl&&!shipAllowed(cl,k)?"taken":""}" style="--fc:${f.color}" data-ui="selfac" data-v="${k}" id="sel-${k}" aria-pressed="${fa===k}" ${cl&&!shipAllowed(cl,k)?"disabled":""}>
      <span class="nm" style="color:${f.color}">${f.name.toUpperCase()}<em>${esc(f.long.toUpperCase())}</em></span><span>${esc(isTour(G)?`Faction points for ${POINT_FOR[k]}. Generalist: ${{MACHINE:"AYAS's Iron Rule",HEART:"KASSA's Sandstorm",WIND:"KALI's Song of the Wind"}[k]}.`:f.perk)}</span><span class="dim">“${esc(f.creed)}”</span>
      <span class="dim">Crew: ${CREW.filter(c=>c.f===k).map(c=>c.name).join(", ")}</span></button>`).join("")}</div>
    <div class="btnrow">${cl&&fa&&shipAllowed(cl,fa)?`<button class="go" data-m="C:${cl}:${fa}" id="m-confirm-ship">Confirm: ${CLASSES[cl].name} of the ${FACTIONS[fa].name} ▸</button>`:`<button class="go" disabled>Choose a ship and a faction</button>`}${undo}</div>`;
  } else {
    const slots=crewSlots(s), pk=(UI.pickCrew||[]).filter(k=>CREW_BY[k]).slice(0,slots);
    const kin=pk.filter(k=>CREW_BY[k].f===s.fac).length;
    body=`<div class="prompt" style="color:${P_COLORS[pi]}">PLAYER ${s.pid}: CHOOSE YOUR CREW<span class="sub">Pick ${slots} crew (${pk.length}/${slots} chosen), at most one captain, and only a captain of your own faction. ${isTour(G)?"Each brings one ability, paid with faction points. Every crew member is unique: nobody sails on both ships.":`Your ${CLASSES[s.cls].name} sails with the ${FACTIONS[s.fac].name}: each of their crew adds +${KINDRED_HULL} hull (now ${kin}). Both players may take the same people.`}</span></div>
    ${Object.entries(FACTIONS).map(([fk,f])=>`<div class="facgroup" style="--fc:${f.color}"><div class="fachead">${f.name.toUpperCase()} <span class="dim">· ${esc(f.long)}${fk===s.fac?" · YOUR FACTION":""}</span></div>
      <div class="cards">${CREW.filter(c=>c.f===fk).map(c=>{ const on=pk.includes(c.key), capt=isCapt(c.key)&&(c.f!==s.fac||pk.some(k=>k!==c.key&&isCapt(k))), gone=isTour(G)&&other(G,s).crew.some(x=>x.key===c.key), full=!on&&(pk.length>=slots||capt||gone);
      return `<button class="card ${on?"picked":""} ${full?"taken":""}" style="--st:${ST_COLOR[c.st]}" data-ui="selcrew" data-v="${c.key}" id="sel-${c.key}" ${full?"disabled":""} aria-pressed="${on}">
      ${faceCanvas(c.key)}<div class="nm">${on?"✓ ":""}${c.name}<em>${c.role.toUpperCase()} · ${c.st}${c.capt?" · CAPTAIN":""}</em></div>
      ${isTour(G)?`<div class="full2"><span class="k">${esc(TAB[c.key].name.toUpperCase())} · ${TAB[c.key].cost} PT${TAB[c.key].cost>1?"S":""} · ${TAB[c.key].cd>50?"ONCE A STAGE":"COOLDOWN "+TAB[c.key].cd}${TAB[c.key].gen?` · <span style="color:var(--any)">GENERALIST</span>`:""}${gone?" · ON THE OTHER SHIP":""}</span><span>${esc(TAB[c.key].text)}</span>${crewRatings(c)}</div>`
      :`<div class="full2"><span class="k">PASSIVE</span><span>${esc(c.passive)}</span><span class="k">ORDER · ${esc(c.order.toUpperCase())}${c.epic?` · <span style="color:var(--any)">EPIC: ${c.epic==="HIT"?"AFTER A HIT":"AFTER A STABLE DRIFT"}</span>`:""}</span><span>${esc(c.text)}</span></div>`}</button>`; }).join("")}</div></div>`).join("")}
    <div class="btnrow">${pk.length===slots?`<button class="go" data-m="CREW:${pk.join(",")}" id="m-confirm-crew">Sail with ${pk.map(k=>CREW_BY[k].name).join(", ")} ▸</button>`:`<button class="go" disabled>Choose ${slots-pk.length} more</button>`}<button data-ui="randpick" id="btn-rand">Fill randomly</button>${pk.length?`<button data-ui="clearcrew" id="btn-clear">Clear</button>`:""}${undo}</div>`;
  }
  app.innerHTML=header()+`<section class="full" style="border-color:${P_COLORS[pi]}">${storyHTML()}${body}
    ${G.cfg?`<div class="picks"><div class="dim">${MAPS[G.cfg.map].name} · ${G.cfg.mode==="RELIC"?"Gilt Fleece":"Duel"}${G.cfg.storm===null?"":G.cfg.storm?" · storm":" · calm"}</div></div>`:""}
    <div class="picks">${G.ships.map(sh=>`<div style="color:${P_COLORS[sh.pid-1]}">P${sh.pid}: ${sh.cls?CLASSES[sh.cls].name:"—"} ${facChip(sh.fac)} · ${sh.crew.map(c=>CREW_BY[c.key].name).join(", ")||"no crew yet"}</div>`).join("")}</div></section>`;
  paintFaces(); paintShips(); paintMaps();
  const st=draftStage()+actor(G); if(UI.draftAt!==st){ UI.draftAt=st; window.scrollTo(0,0); }
}
// the race: how good a crew member is below ground (search skill, hazards its faction knows) and above
const stars=n=>{ const k=Math.max(0,Math.min(3,n)); return `<i class="pips" title="${k} of 3">${[0,1,2].map(i=>`<i class="pip${i<k?" on":""}"></i>`).join("")}</i>`; };
function crewRatings(c){ const dl=DLV[c.key]||0, ab=ABOVE[c.key]||[0,""], knows=Object.values(HAZARDS).filter(h=>h.fac===c.f).map(h=>h.name.toLowerCase());
  return `<span class="k rate">BELOW ${stars(dl)} · search ${dl>=0?"+":""}${dl}${DELVE_ORDERS.includes(c.key)?" · ability works below":""}</span><span class="dim">knows ${knows.join(", ")} (+3 guard)</span>
    <span class="k rate">ABOVE ${stars(ab[0])} · ${esc(ab[1])}</span>`; }
function storyHTML(){
  // the whole chronicle (newest first); older lines scroll. Only the newest line is announced to screen readers.
  const dp=UI.dplate&&DELVE_HAS(UI.dplate[0])?UI.dplate:null;   // a delve on screen: its picture is the chronicle's moment
  const [now,...old]=G.story, [pk,palt]=dp?[null,""]:HAS_PLATES?momentPlate():[null,""];
  return `<div class="story ${pk||dp?"withplate":""}" id="story">${dp?`<img class="plate moment delveimg" src="${DELVE_ART[dp[0]]}" alt="${esc(dp[1])}">`:pk?plateImg(pk,palt,"plate moment"):""}<h4>THE CHRONICLE</h4>${belowTale()?`<p class="below">${esc(belowTale())}</p>`:""}<p aria-live="polite">${esc(now||"")}</p>${old.length?`<div class="story-old" tabindex="0" aria-label="Earlier in the chronicle">${old.map(t=>`<p class="old">${esc(t)}</p>`).join("")}</div>`:""}</div>`;
}
function paintStory(){ const el=document.getElementById("story"); if(el) el.outerHTML=storyHTML(); }
function shipCard(s){
  const active=s===S(G)&&G.st!=="over", cap=energyCap(s), used=energyUsed(s), pct=s.hp/s.maxHp, c=CLASSES[s.cls];
  const flags=[]; if(s.evasive&&!s.tour) flags.push(["EVASIVE",""]); if(s.jamW) flags.push(["WEAPONS JAMMED −2","red"]); if(s.lostPhase) flags.push([`FIRE: NO ${s.lostPhase}`,"red"]); if(s.surge) flags.push([`SURGE +${s.surge}`,""]); if(s.autoBoost) flags.push(["AFTERBURN",""]);
  if(active&&s.f.hit&&s.fac==="MACHINE") flags.push(["HIT: EPIC ORDERS READY",""]); if(active&&s.f.drift&&s.fac==="HEART") flags.push(["STABLE DRIFT: +1, EPIC ORDERS READY",""]); if(s.tailwind) flags.push(["TAILWIND",""]); if(s.brace) flags.push(["BRACED",""]); if(s.storm) flags.push(["SANDSTORM −2","red"]);
  if(active&&G.phase==="ATK"&&s.f.locked) flags.push(["LOCKED",""]); if(active&&s.f.debuff) flags.push([`AIM ${s.f.debuff}`,"red"]); if(active&&s.f.aimHit) flags.push(["AIM +4",""]); if(s.f&&s.f.drift&&!active) flags.push(["DRIFTING · −2 TO HIT",""]);
  if(pct<R.HP_FAIL&&s.hp>0) flags.push(["HULL CRITICAL −1","red"]);
  if(s.relic) flags.push(["CARRIES THE RELIC · −1 ENGINE",""]); if(s.momentum) flags.push([`NATURAL 20: +${s.momentum}`,""]);
  if(shutDown(s)) flags.push(["SHUT DOWN · GLIDE ONLY","red"]);
  if(s.allHands) flags.push(["ALL HANDS",""]); if(s.ram) flags.push(["RAM!",""]);
  if(isTour(G)){ const up=[["bst","BOOST"],["dft","DRIFT"],["wpn","WEAPONS"]].filter(([k])=>s.upg[k]).map(([k,n])=>`${n} +${s.upg[k]}`);
    if(s.baseEnergy>CLASSES[s.cls].energy) up.push(`ENERGY ${s.baseEnergy}`); if(s.maxHp>CLASSES[s.cls].hull) up.push(`HULL +${s.maxHp-CLASSES[s.cls].hull}`);
    flags.push([`FACTION POINTS ${s.pts||0}/${G.tour.great?5:3} · +1 a turn, a chamber cleared, ${POINT_FOR[s.fac]}`,""]);
    if(s.party&&hiddenFor(s.pid)) flags.push(["ANCHORED OVER A WRECK: +2 to hit","red"]);
    else if(s.party) flags.push([`PARTY DOWN: ${s.party.crew.map(i=>CREW_BY[s.crew[i].key].name).join(", ")} · chamber ${s.party.at+1}/${s.party.plan.length} · haul ${s.party.haul.length} · ANCHORED: +2 to hit`,"red"]);
    if(s.top&&!hiddenFor(s.pid)) flags.push([`ABOARD: ${s.top.m==="adv"?"ADVANTAGE (more hands on deck)":"DISADVANTAGE (short-handed)"} on its rolls${s.top.left>1?" through next turn":" this turn"}`,s.top.m==="adv"?"":"red"]);
    flags.push([`RELICS ${relicsHeld(s)}/${TOUR.RELICS_TO_WIN} · HOLD ${s.hold.length}/${holdCap(s)}`,relicsHeld(s)>=2?"red":""]);
    for(const [k,n] of [["iron","IRON RULE +4"],["song","SONG OF THE WIND"],["holdLine","HOLDING THE LINE: NO THEFT"],["forge","DEEP FORGE"]]) if(s[k]) flags.push([n,""]);
    if(s.evasive) flags.push(["EVASIVE: NO LOCK-ON",""]);
    if(up.length) flags.push(["UPGRADES: "+up.join(" · "),""]);
    const ms=Object.keys(s.mastery||{}); if(ms.length) flags.push(["MASTERED: "+ms.map(k=>PIECE_NAMES[k]).join(", "),""]);
    if(s.slowed) flags.push(["STUNG: 1 HEX NEXT TURN","red"]); }
  else { const up=Object.entries(s.upg||{}).filter(([k,v])=>v).map(([k])=>k==="hull"?"+2 HULL":"+1 "+k.toUpperCase()); if(up.length) flags.push(["FORGED: "+up.join(", "),""]); }
  const sysCell=([k,lab,dk])=>`<div class="stat"><span>${lab}</span>${s.sys[k]<0?"OFF":"+"+s.sys[k]}${s.dmg[dk]?` <span class="hurt" style="display:inline;font-family:var(--f-txt);font-size:18px">−${s.dmg[dk]}</span>`:""}</div>`;
  const canAct=active&&myTurn()&&!UI.busy, L=canAct?legal(G):[];
  const crew=s.crew.map((cm,i)=>{
    const d=CREW_BY[cm.key], block=orderBlock(G,s,cm), stt=cm.stun?["STUNNED","bad"]:cm.rest>0?(cm.used===G.turn||cm.rest>50?["USED","dim"]:[`${s.tour?"CD":"REST"} ${cm.rest}`,"dim"]):["READY","ok"];
    const mineShip=active&&(MODE.mode==="local"||s.pid-1===MODE.seat), forge=L.filter(m=>m.startsWith(`O:${i+1}:`)), usable=L.includes("O:"+(i+1))||forge.length>0;
    return `<div class="cm ${cm.stun?"stun":""} ${usable?"usable":""}" style="--st:${ST_COLOR[d.st]}">${faceCanvas(cm.key)}
      <div><div class="nm">${d.name} <em>${d.st}</em></div><div class="tx">${s.tour?`<b>${esc(TAB[cm.key].name)}</b> · ${TAB[cm.key].cost} pt${TAB[cm.key].cost>1?"s":""} · ${TAB[cm.key].cd>50?"once a stage":"cooldown "+TAB[cm.key].cd}${TAB[cm.key].gen?" · GENERALIST":""}<br>${esc(TAB[cm.key].text)}`:`${esc(d.passive)}<br><b>${esc(d.order)}${d.epic?" (epic)":""}:</b> ${esc(d.text)}`}</div>
      ${mineShip&&!usable&&block&&!UI.busy?`<div class="why">${esc(block)}</div>`:""}
      ${forge.length?`<div class="btnrow forge">${forge.map(m=>{ const k=m.split(":")[2]; return `<button data-m="${m}" id="m-forge-${k}" title="Spend 1 part">${k==="HULL"?"+2 HULL":"+1 "+k}</button>`; }).join("")}</div>`:""}</div>
      <div><div class="stt ${stt[1]}">${stt[0]}</div>${active&&(MODE.mode==="local"||s.pid-1===MODE.seat)&&!forge.length?`<button data-m="O:${i+1}" id="m-O-${s.pid}-${i+1}" ${usable?"":"disabled"} title="${esc(block||"Give order")}">${s.tour?(usable?"Use":TAB[cm.key].cost+" pts"):usable?"Give order":"Order"}</button>`:""}</div></div>`;
  }).join("");
  return `<section class="ship ${active?"active":""} ${s.hp<=0?"dead":""}" style="--c:${P_COLORS[s.pid-1]}">
    <h3><span class="shiphead">${shipCanvas(s.cls,s.pid,s.fac)}P${s.pid} · ${c?c.name.toUpperCase():""}${MODE.mode!=="local"&&MODE.seat===s.pid-1?" (YOU)":""}${MODE.mode==="ai"&&s.pid-1===AI_SEAT?" (COMPUTER)":""}</span><span>${s.hp}/${s.maxHp}</span></h3>
    <div class="flags">${facChip(s.fac)}<span class="flag" style="background:transparent;color:var(--dim)">${s.fac?esc(s.tour?`Faction points for ${POINT_FOR[s.fac]}, a chamber cleared, every turn`:FACTIONS[s.fac].perk):""}${!s.tour&&kindred(s)?` · KINDRED ${kindred(s)}`:""}</span></div>
    <div class="bar"><i class="${pct<HP_LOW?"lo":""}" style="width:${pct*100}%"></i></div>
    <div class="stats"><div class="stat"><span>ENERGY</span>${used}/${cap}</div><div class="stat"><span>AC</span>${R.BASE_AC+(c.ac||0)}</div><div class="stat"><span>PARTS</span>${s.parts}/${R.MAX_PARTS}</div><div class="stat"><span>HEAD</span>${DIR_NAMES[s.o]}</div>
    ${SYS.map(sysCell).join("")}</div>
    ${flags.length?`<div class="flags">${flags.map(f=>`<span class="flag ${f[1]}">${f[0]}</span>`).join("")}</div>`:""}
    <div class="crew">${crew}</div></section>`;
}
function diceInner(){
  if(UI.rolling) return `<div class="die ${UI.rolling.sides!==20?"d6":""} rolling">${UI.rolling.shown}</div><div class="formula">Rolling d${UI.rolling.sides}…</div>`;
  let r=UI.shown||G.roll; if(r&&/^DELVE/.test(r.label)&&hiddenFor(r.pid)) r=null;
  if(!r) return `<div class="die" style="opacity:.25">20</div><div class="formula dim">No roll yet this turn.</div>`;
  let body;
  if(r.auto) body=`<b>${r.label}</b><br><span class="ok">AUTO-SUCCESS</span> <span class="dim">(Afterburn)</span>`;
  else {
    const m=(r.mods||[]).map(x=>` ${x[0]>0?"+":"−"}${Math.abs(x[0])} <span class="dim">${x[1]}</span>`).join("");
    const res=r.free?`<span class="dim">rolled ${r.total}</span>`:r.dmg?`<span class="bad">${r.total} damage</span>`:r.heal?`<span class="ok">+${r.total} hull</span>`:`${r.total} vs ${r.vs} → <span class="${r.ok?"ok":"bad"}">${r.ok?"SUCCESS":"FAIL"}</span>`;
    body=`<b>P${r.pid} ${r.label}</b>${r.nat===20?' <span class="ok">NATURAL 20!</span>':r.nat===1?' <span class="bad">NATURAL 1!</span>':""}<br>${r.die}${m} = ${res}`;
  }
  return `<div class="die ${r.sides!==20?"d6":""}">${r.auto?"✓":r.die}</div><div class="formula">${body}</div>`;
}
function paintDice(){ const d=document.getElementById("dicebox"); if(d) d.innerHTML=diceInner(); }
function btn(m,label,cls="",L){ return `<button class="${cls}" data-m="${m}" id="m-${m.replace(/[^A-Za-z0-9+-]/g,"-")}" ${L.includes(m)?"":"disabled"}>${label}</button>`; }
// instrument sprites (switchboard, helm, targeting glass, scanner); empty when the art is not built in
const inst=(k,c="",alt="")=>typeof INST_ART!=="undefined"&&INST_ART[k]?`<img class="inst ${c}" src="${INST_ART[k]}" alt="${esc(alt)}">`:"";
const wheelKey=d=>"helm-wheel-"+(d?(d<0?"l":"r")+Math.min(4,Math.abs(d)):"0");
// what the delve scanner shows for a chamber: a relic core pulse, the noise of an awake hazard, dense metal, or plain salvage
function scanSig(r){ const hz=HAZARDS[r.hz]||{};
  if(r.find==="RELIC") return ["scan-core","one great slow pulse: an old-world core"];
  if((hz.dmg||0)>=2) return ["scan-danger","jagged noise: something in there is awake"];
  if(r.find==="WPN"||r.find==="HULL") return ["scan-loot","sharp peaks: dense old metal"];
  return ["scan-calm","a soft, even wave: light salvage"]; }
const SIG_SHORT={"scan-core":"great pulse","scan-danger":"jagged noise","scan-loot":"sharp peaks","scan-calm":"soft wave"};
// a delve button: the leader's bonus against the search DC, and the hazard DC (the same roll, plus their guard, must reach it)
function partyLbl(s,i,r,size,pre){ const [sm,gm]=delveChecks(G,s,i,r,crewMods(s,"DIG",null,false)), g=sumM(gm), adv=delveMode(size,s)==="adv";
  return `${pre} · ${adv?"adv":"dis"} d20${fmtM(sumM(sm))} vs DC ${r.sdc} · hazard DC ${r.hdc}${g?` (+${g})`:""}`; }
const climbLbl=(s,i,d,light,pre)=>`${pre} · ${delveMode(d.crew.length,s)==="adv"?"adv":"dis"} d20${fmtM(sumM(climbMods(G,s,i,d,light)))} vs DC ${TOUR.ESC.DC}`;
// the delve console's 8-bit map tile for a chamber, by its state on the track
const mapTile=(cls,r)=>isVault(r.kind)?({ok:"map-vault-open",climb:"map-sand",bad:"map-hurt",gone:"map-gone"}[cls]||"map-vault"):({gone:"map-gone",ok:"map-found",here:"map-here",climb:"map-sand",bad:"map-hurt"}[cls]||"map-dark");
// two frames that blink (the ping, the static, the crawling wave)
const flick=(a,b,c,alt)=>`<span class="flick ${c}">${inst(a,c,alt)}${inst(b,c+" fb")}</span>`;
// the sensor reads the chamber ahead: bars, a wave, a radar ping; static when something is awake; flat when the delve is over
function sensorHTML(k){ const n={"scan-core":4,"scan-loot":3,"scan-calm":1}[k]||0, w={"scan-core":"pulse","scan-loot":"peaks","scan-danger":"noise","scan-calm":"calm"}[k];
  return `<div class="sensor" aria-label="Sensor: ${k?SIG_SHORT[k]:"no signal"}">${k==="scan-danger"?flick("sens-fizz-a","sens-fizz-b","sens","static"):inst("sens-"+n,"sens",n+" bars")}${w?flick(`wave-${w}-a`,`wave-${w}-b`,"wave",w):inst("wave-calm-a","wave","flat")}${k==="scan-core"?flick("sens-ping-a","sens-ping-b","sens","a blip"):inst("sens-ping-a","sens","empty scope")}</div>`; }
// the console frames stretch around their content: border-image from the cut sprites (slice = the window edges in the sprite, x1.3)
(function consoleStyle(){ if(typeof INST_ART==="undefined"||!INST_ART["dcon-top"]) return;
  const fr=(sel,k,sl,fill)=>`${sel}{border-style:solid!important;border-width:${sl.map(v=>Math.round(v*1.3)+"px").join(" ")}!important;border-image:url(${INST_ART[k]}) ${sl.join(" ")}${fill?" fill":""} / ${sl.map(v=>Math.round(v*1.3)+"px").join(" ")} stretch!important;image-rendering:pixelated}`;
  const st=document.createElement("style");
  st.textContent=fr(".box.delve.con .dcon-head","dcon-top",[60,32,18,30],true)+fr(".box.delve.con .dsteps","dcon-mid",[16,35,19,28],true)+fr(".box.delve.con .dplate","dcon-bezel",[14,15,16,14],false)+fr(".box.delve.con .xsec","dcon-bezel",[14,15,16,14],false)+fr(".box.delve.con .comms","dcon-mid",[16,35,19,28],true);
  if(typeof CASE_ART!=="undefined") st.textContent+=`.overlay .box.delve.con,#stage .overlay .box.delve.con,#phone .overlay .box.delve.con{background:url(${CASE_ART.left}) left top/34px 100% no-repeat,url(${CASE_ART.right}) right top/48px 100% no-repeat,url(${CASE_ART.tile}) center top/160px auto repeat,#3a332a!important}
  .box.delve.con::before{display:none!important}`;
  document.head.appendChild(st); })();
// the delve console's comms screen: what the leader radios up from the chamber, in their own words
const FIND_TALK={HULL:"scrap plating that might work as a hull piece",WPN:"a gun mount we can bolt on",BST:"sail cloth and rigging, good for a boost",DFT:"a gyro that could steady our drift",ENG:"an energy cell, still warm",PARTS:"spare parts, a whole crate",PART:"a spare part",RELIC:"IT'S A RELIC. Pulling it out now"};
function comms(d,sh,E){ const nm=k=>CREW_BY[k].name, last=d.steps[d.steps.length-1], who=last?last.lead:sh.crew[(d.crew||[0])[0]]?.key;
  const say=(k,t)=>`<span class="who">▸ ${esc(k?nm(k):"P"+d.pid)}:</span> ${esc(t)}`;
  const room=r=>ROOMS[r.kind].name.toLowerCase(), find=x=>{ const b=baseItem(x), r=rarity(x); return (r==="vrare"?"a masterwork: ":r==="rare"?"old-world make: ":"")+(FIND_TALK[b]||ITEM_NAMES[x]); };
  if(d.end==="escaped") return say(who,"We're out! The vault is sand behind us.");
  if(d.end==="buried") return say(who,`The sand got us. ${d.lost?"We lost "+ITEM_NAMES[d.lost]+". ":""}I'm hurt, coming up.`);
  if(d.end==="fail"||d.end==="trap") return say(who,last&&last.hz?HAZARDS[last.hz].fail+" Pull us out!":"It was rigged. Pull us out!");
  if(d.end==="out") return say(who,d.haul.length?"Back aboard. Stow the haul.":"Back aboard. Nothing worth the climb.");
  if(d.end==="clean") return say(who,"Nothing left down here. Stripped to the keel.");
  if(E&&last&&last.climb) return say(who,last.dash?"Running! All the way up!":last.up?`Climbing! ${E.left} to go, the sand is coming.`:"Stuck! The sand is at our knees!");
  if(E) return say(who,"The wreck is waking up. We climb, now!");
  if(!last) return say(who,`We're in. ${ROOMS[d.plan[d.at].kind].name}. Reading the next door.`);
  if(last.ok) return say(who,`${ROOMS[last.kind].name}. Found ${find(last.find)}${last.stash?", and somebody's dropped haul":""}.`);
  if(last.out==="hurt") return say(who,`${HAZARDS[last.hz].fail} I'm hit!`);
  return say(who,`${ROOMS[last.kind].name}. Nothing yet, still looking.`); }
// the room's description belongs in the chronicle: the viewer's own live delve adds a line on top
function belowTale(){ if(!G||typeof INST_ART==="undefined") return ""; const s=S(G), d=UI.report||(G.st==="delve"&&s.party&&!hiddenFor(s.pid)?s.party:null);
  if(!d||d.end) return ""; const r=d.plan[Math.min(d.at,d.plan.length-1)];
  return d.esc?"Below: the hull groans and turns; the dune pours down the shafts.":`Below, ${theRoom(r.kind)}: ${ROOMS[r.kind].text} ${HAZARDS[r.hz].text}`; }
const scanBox=(r,text)=>{ const [k,w]=scanSig(r); return `<div class="scanrow">${inst(k,"scan","delve scanner")}<div><b class="sig">SIGNAL · ${w.toUpperCase()}</b><br>${text}</div></div>`; };
function fixNavSide(){
  const s=S(G); if(navOption(s,UI.speed,UI.side)) return;
  const order=sides(s).slice().sort((a,b)=>Math.abs(a)-Math.abs(b)||b-a);
  for(const d of order) if(navOption(s,UI.speed,d)){ UI.side=d; return; }
  for(let sp=1;sp<=reach(s);sp++) for(const d of order) if(navOption(s,sp,d)){ UI.speed=sp; UI.side=d; return; }
}
function actionsHTML(){
  if(aiTurn()) return `<div class="prompt">COMPUTER'S TURN<span class="sub">${esc(UI.aiNote)} It follows its rule card: see “How the computer plays” below.</span></div>`;
  const s=S(G), L=myTurn()&&!UI.busy?legal(G):[], endLbl=G.qi+1<G.queue.length?"End phase ▸":"End turn ▸";
  const end=()=>btn("END",endLbl,"go",L);
  let p="",sub="",rows=[];
  switch(G.st){
    case "cmd": {
      const n=slotsAllowed(G);
      p="PLAN YOUR TURN"; sub=`Pick the order of ${n} phases.${s.lostPhase?` Fire in the engines: no ${s.lostPhase} this turn.`:""} Chosen: ${G.queue.join(" → ")||"none"}`;
      rows.push(`<div class="btnrow">${["NAV","ATK","ENG"].map(x=>btn("Q:"+x,x,x.toLowerCase(),L)).join("")}${btn("Q-","Undo","",L)}</div>`); break; }
    case "nav_pick": if(shutDown(s)){
      p="NAVIGATION · GLIDE (SYSTEMS SHUT DOWN)"; sub="No roll: glide 1 or 2 hexes in any direction but straight back (tap a lit hex), or stay. Then turn at most one step.";
      const gl=glideOptions(G,s).filter(g=>g.n).map(g=>btn(g.m,`${ARROWS[mod(s.o+g.off,6)]} ${g.n}`,"nav",L)).join("");
      rows.push(`<div class="btnrow"><span class="lab">GLIDE</span>${gl}</div>`);
      rows.push(`<div class="btnrow">${btn("GL:0:0","Stay, turn only","",L)}${btn("END","Skip move","",L)}</div>`); break;
    } else {
      fixNavSide();
      const o=navOption(s,UI.speed,UI.side), ee=effEngine(s);
      p="NAVIGATION · SET COURSE"; sub=`Choose speed and turn, or tap a lit hex.${ee?` Engine +${ee}: you can fly up to ${reach(s)} hexes.`:" Power the ENGINE in ENG to fly further."} DC = 8 + hexes + turn.`;
      const can=L.length>0, sd=sides(s), okSide=d=>can&&sd.includes(d)&&!!navOption(s,UI.speed,d), okSpd=v=>can&&v>=1&&v<=reach(s)&&sd.some(d=>navOption(s,v,d));
      if(typeof INST_ART!=="undefined") rows.push(`<div class="helm"><button data-ui="side" data-v="${UI.side-1}" id="helm-left" aria-label="Turn left" ${okSide(UI.side-1)?"":"disabled"}>◀</button>${inst(wheelKey(UI.side),"wheel",`helm wheel, turn ${UI.side}`)}<button data-ui="side" data-v="${UI.side+1}" id="helm-right" aria-label="Turn right" ${okSide(UI.side+1)?"":"disabled"}>▶</button>
        <span class="thr">${inst("helm-throttle-"+Math.min(4,Math.max(1,UI.speed)),"throttle",`throttle, speed ${UI.speed}`)}<span class="thrb"><button data-ui="speed" data-v="${UI.speed+1}" id="helm-up" aria-label="More speed" ${okSpd(UI.speed+1)?"":"disabled"}>▲</button><b>${UI.speed}</b><button data-ui="speed" data-v="${UI.speed-1}" id="helm-down" aria-label="Less speed" ${okSpd(UI.speed-1)?"":"disabled"}>▼</button></span></span></div>`);
      rows.push(`<div class="btnrow"><span class="lab">SPEED</span>${Array.from({length:reach(s)},(_,i)=>i+1).map(v=>`<button data-ui="speed" data-v="${v}" id="ui-speed-${v}" class="${UI.speed===v?"sel":""}" ${can&&sides(s).some(d=>navOption(s,v,d))?"":"disabled"}>${v}</button>`).join("")}</div>`);
      rows.push(`<div class="btnrow"><span class="lab">TURN</span>${sides(s).map(v=>`<button data-ui="side" data-v="${v}" id="ui-side-${v}" class="${UI.side===v?"sel":""}" ${can&&navOption(s,UI.speed,v)?"":"disabled"}>${v>0?"+":""}${v}</button>`).join("")}</div>`);
      const bm=o?`B:${o.speed}:${o.side>0?"+":""}${o.side}`:"B:none";
      rows.push(`<div class="btnrow">${btn(bm,o?inst("helm-boost","ico")+(s.autoBoost?"Afterburn ▸":`Roll boost · DC ${o.dc}`):"No open course","nav",L)}${L.includes("PIVOT:L")?btn("PIVOT:L","Pivot left","",L)+btn("PIVOT:R","Pivot right","",L):""}${btn("END","Skip move","",L)}</div>`);
      if(L.includes("PIVOT:L")) sub="Rocks block every course. Pivot in place, or skip the move. (Or shut the engine down in ENG to glide.)";
      break; }
    case "nav_drift": p="NAVIGATION · HOLD THE DRIFT"; sub=`Roll DRIFT vs DC ${G.dc}. Success lets you set a new heading and allows lock-on this turn.`;
      rows.push(`<div class="btnrow">${btn("DRIFT",inst("helm-drift","ico")+`Roll drift · DC ${G.dc}`,"nav",L)}</div>`); break;
    case "nav_heading": {
      const h=previewHeading(), t=other(G,s), ai=t.hp>0?arcInfo({...s,o:h},t):null, can=L.length>0;
      p="NAVIGATION · CHOOSE HEADING";
      sub=`Pick a direction or tap the map, check the preview, then confirm. Facing ${DIR_NAMES[h]}${h===s.o?" (unchanged)":""}: ${ai?`P${t.pid} would be in your firing arc at range ${ai.range}.`:rockBlocks({...s,o:h},t)?`Rock would block your shot at P${t.pid}.`:`P${t.pid} would be outside your firing arc.`}`;
      rows.push(`<div class="btnrow"><span class="lab">FACE</span>${DIR_NAMES.map((d,i)=>`<button data-ui="heading" data-v="${i}" id="ui-heading-${d}" class="${h===i?"sel":""}" ${can&&L.includes("H:"+d)?"":"disabled"} aria-pressed="${h===i}"><span class="arr" aria-hidden="true">${ARROWS[i]}</span> ${d}</button>`).join("")}</div>`);
      rows.push(`<div class="btnrow">${btn("H:"+DIR_NAMES[h],`Confirm heading ${DIR_NAMES[h]} ▸`,"go",L)}</div>`);
      break; }
    case "done": p="PHASE COMPLETE"; rows.push(`<div class="btnrow">${end()}</div>`); break;
    case "atk_acquire": { const t=other(G,s), ai=arcInfo(s,t);
      p="COMBAT · ACQUIRE TARGET"; sub=ai?`P${t.pid} is in your firing arc at range ${ai.range}.`:rockBlocks(s,t)?`Rock blocks your shot at P${t.pid}.`:`No ship in your firing arc (lit red, range 1–3). You can still reload.`;
      rows.push(`<div class="btnrow">${btn("TGT",`Target P${t.pid}`,"atk",L)}${end()}</div>`); break; }
    case "atk_menu": { const t=tgt(G), ai=arcInfo(s,t);
      p=`COMBAT · P${t.pid} AT RANGE ${ai?ai.range:"—"}`;
      sub=`Lock on (needs a stable drift, no roll; once per turn): +${R.LOCK_BONUS} to hit OR cripple a system or crew. Fire: d20 vs AC ${ai?R.BASE_AC+R.AC_DIST[ai.range-1]:"—"}.`;
      rows.push(`<div class="btnrow">${btn("LOCK",s.f.drift?"Lock on":"Lock on (no drift)","",L)}${btn("FIRE","Fire","atk",L)}${end()}</div>`); break; }
    case "atk_debuff": p="COMBAT · LOCK: +4 TO HIT, OR CRIPPLE"; sub="Take +4 to hit, or cripple a system (−2 to its rolls until they spend a spare part on it) if the shot hits. CREW stuns a random enemy crew member.";
      const AIMG={HIT:"aim-ring",SPEED:"aim-hl-speed",BOOST:"aim-hl-sail",DRIFT:"aim-hl-hull",WEAPONS:"aim-hl-weapons",CREW:"aim-hl-crew"}, AIMT={HIT:"+4 to hit",SPEED:"engines",BOOST:"sail",DRIFT:"hull · drift",WEAPONS:"weapons",CREW:"crew"};
      rows.push(`<div class="aimgrid">${DEBUFFS.map(([k,l])=>btn("AIM:"+k,inst(AIMG[k],"aim")+`<span>${typeof INST_ART!=="undefined"?AIMT[k].toUpperCase():l}</span>`,"atk",L)).join("")}</div>`);
      rows.push(`<div class="btnrow">${L.includes("AIM:STEAL")?btn("AIM:STEAL","STEAL A RELIC","atk",L):""}</div>`); break;
    case "atk_dmg": p="COMBAT · HIT!"; rows.push(`<div class="btnrow">${btn("DMG","Roll damage · d6","atk",L)}</div>`); break;
    case "eng": { const cap=energyCap(s), used=energyUsed(s);
      p=`ENGINEERING · ENERGY ${used}/${cap}`; if(isTour(G)&&typeof INST_ART!=="undefined") rows.push(`<div class="btnrow"><span class="lab">CORE</span>${inst(s.core?"eng-core-1":"eng-core-0","core",s.core?"relic core, lit":"empty core socket")}<span class="dim">${s.core?`Relic core lit: +${s.core} energy, and it flows freely between systems.`:"Empty core socket: a relic from a vault lights it."}</span></div>`); sub=shutDown(s)?"Systems shut down: glide only, no attacks, no orders, no bonuses. + on ENGINE restarts the ship.":`Power stays allocated between turns; each system moves by at most ${ramp(s)} per ENG phase${s.core?` (relic-core power flows freely: +${s.core})`:""}.`+" Heavy hull damage lowers the cap. − on an engine at 0 shuts every system down (glide only).";
      rows.push(`<div class="eng-grid">${SYS.map(([k,lab])=>{ const K={eng:"ENG",bst:"BST",dft:"DFT",wpn:"WPN"}[k];
        return `<span class="sys">${lab}</span>${btn("-"+K,"−","",L)}<span class="swv">${inst("eng-sw-"+Math.max(0,Math.min(3,s.sys[k])),"sw")}${inst(s.sys[k]>0?"eng-lamp-1":"eng-lamp-0","lamp")}<span>${s.sys[k]<0?"OFF":"+"+s.sys[k]}${k==="eng"?' <span class="dim">(max 2)</span>':""}</span></span>${btn("+"+K,"+","eng",L)}`; }).join("")}</div>`);
      const fixes=L.filter(m=>m.startsWith("FIX:")).map(m=>btn(m,`Fix ${m.slice(4).toLowerCase()} (−${s.dmg[m.slice(4)]}) · 1 part`,"eng",L)).join("");
      if(fixes) rows.push(`<div class="btnrow"><span class="lab">CRIPPLED</span>${fixes}</div>`);
      if(isTour(G)&&!s.party) rows.push(...wreckRows(s,L));
      rows.push(`<div class="btnrow">${btn("REP",`Repair hull · ${s.parts}/${R.MAX_PARTS} parts`,"eng",L)}${end()}</div>`); break; }
    case "delve": if(s.party.esc){ const d=s.party, E=d.esc, two=d.crew.length>1, hv=d.haul.includes("RELIC");
      p=`THE WRECK WAKES · CLIMB! ${E.left} CHAMBER${E.left>1?"S":""} TO GO, ${E.clock} TURN${E.clock===1?"":"S"} OF SAND`;
      sub=`Climb DC ${TOUR.ESC.DC}: a success climbs 2 chambers; 6 over (or a natural 20) dashes all the way out; a natural 1 costs 2 turns of sand. ${hv?`The relic is heavy (−${TOUR.ESC.HEAVY}): drop it to climb light, but the sand takes it. `:""}${two?"Two below: advantage.":"One below: disadvantage."} Yol hands +${TOUR.FIT}${s.cls==="HAULER"?", the crane +"+TOUR.CRANE.HAULER:""}. If the sand runs out: ${hv?"the relic is lost":"the best find is lost"} and the leader is hurt.`;
      rows.push(`<div class="btnrow"><span class="lab">PARTY</span>${d.crew.map(i=>{ const m=sumM(climbMods(G,s,i,d)); return `<span class="flag">${CREW_BY[s.crew[i].key].name}${CREW_BY[s.crew[i].key].f==="WIND"?" ★":""} · climb ${fmtM(m)}</span>`; }).join("")}</div>`);
      rows.push(`<div class="btnrow">${d.crew.map(i=>{ return btn("CLIMB:"+(i+1),climbLbl(s,i,d,false,`${CREW_BY[s.crew[i].key].name} leads the climb`),"go",L); }).join("")}</div>`);
      if(hv) rows.push(`<div class="btnrow">${d.crew.map(i=>{ return btn("DROP:"+(i+1),climbLbl(s,i,d,true,`Drop the relic, ${CREW_BY[s.crew[i].key].name} leads`),"",L); }).join("")}</div>`);
      break; }
    { const d=s.party, r=d.plan[d.at], hz=HAZARDS[r.hz], haul=d.haul.map(x=>ITEM_NAMES[x]).join(", "), two=d.crew.length>1;
      p=`THE PARTY IS IN CHAMBER ${d.at+1} OF ${d.plan.length}: ${ROOMS[r.kind].name.toUpperCase()}`;
      rows.push(scanBox(r,`Search DC ${r.sdc}. ${esc(hz.name)}: a roll below ${r.hdc} springs it and hurts the leader.`));
      sub=`${tomaTech(s)?(two?"Two below: advantage in the dark; the ship is short-handed aboard this turn.":"One below: advantage in the dark (old-world suits), and advantage aboard."):two?"Two below: the leader rolls with advantage, but the ship has disadvantage aboard.":"One below: the roll has disadvantage, but the ship has advantage aboard."} Who leads?`;
      rows.push(partyRow(s,d.crew,r));
      rows.push(`<div class="btnrow">${d.crew.map(i=>{ return btn("WORK:"+(i+1),partyLbl(s,i,r,d.crew.length,`${CREW_BY[s.crew[i].key].name} leads`),"go",L); }).join("")}${btn("OUT",haul?`Climb out with the haul (${haul})`:"Climb out empty-handed","",L)}</div>`); break; }
    case "loot": { const it=G.loot.item, bi=baseItem(it), rr=isRare(it), tr=tier(it), sp=smallHull(s)?TOUR.SMALL.PIECE:0, leg=G.tour.great, more=(G.loot.rest||[]).length;
      p=it==="RELIC"?(leg?"LOOT · A RELIC: A LEGENDARY ENERGY CORE":"LOOT · A RELIC: AN OLD-WORLD ENERGY CORE"):`LOOT · A ${tr===3?"VERY RARE ":rr?"RARE ":""}${PIECE_NAMES[bi].toUpperCase()} PIECE`; if(more) p+=` · ${more} MORE TO SORT`;
      rows.push(lootCards([it],true));
      sub=it==="RELIC"?`Keep it in the hold toward the relic win (${relicsHeld(s)}/${TOUR.RELICS_TO_WIN}; a locked-on hit can steal it), or install the core for good: +${coreGain(s,leg)} energy that flows freely (each core point lets a system move one more step per ENG phase: weapons 0 → ${1+(s.core||0)+coreGain(s,leg)} in one turn)${leg?", past the normal ceiling":""} (up to ${engCeilUI(s,leg)}; now ${s.baseEnergy}). Or break it down for 2 spare parts.`
        :tr===3?`An old-world masterwork, worth three pieces: install it for good (${bi==="HULL"?`+${3+sp} hull`:`+${3+sp} to its rolls`}), or break it down for 4 spare parts.`
        :rr?`Old-world make, worth two pieces: install it for good (${bi==="HULL"?`+${2+sp} hull`:`+${2+sp} to its rolls`}), or break it down for 3 spare parts.`
        :`Install it for good (${it==="HULL"?`+${1+sp} hull`:`+${1+sp} to its rolls`}${sp?", a small hull's bonus included":""}), or break it down for 2 spare parts.`;
      rows.push(`<div class="btnrow">${L.filter(m=>m.startsWith("LOOT:")).map(m=>{ const a=m.slice(5);
        return btn(m,a==="KEEP"?`Keep the relic (${relicsHeld(s)+1}/${TOUR.RELICS_TO_WIN})`:a==="SCRAP"?`Scrap it · +${tr+1} parts`:a==="INSTALL"?`Install: ${PIECE_NAMES[bi]}`:a==="ENG"?`${typeof ICON_ART!=="undefined"&&ICON_ART["icon-ENG"]?`<img class="bico pix" src="${ICON_ART["icon-ENG"]}" alt="">`:""}Install the core · +${coreGain(s,leg)} energy`:`Install in ${PIECE_NAMES[a]}`,a==="SCRAP"?"":"go",L); }).join("")}</div>`); break; }
    case "stage_over": { const T=G.tour, last=T.last;
      p=`STAGE ${T.stage}: ${last.winner?`P${last.winner} WINS (${last.how==="relic"?"3 RELICS":"SINKING"})`:"A DRAW"}`;
      sub=`P${s.pid} picks the weather and the next map (★ suits your hull) and starts with a full hull.${T.great?` Next: THE GREAT RUN.`:""}`;
      const wx=UI.pickStorm||"CALM";
      rows.push(`<div class="btnrow"><span class="lab">WEATHER</span>${[["CALM","Calm"],["STORM","Storm"]].map(([k,n])=>`<button data-ui="selstorm" data-v="${k}" id="sel-storm-${k}" class="${wx===k?"sel":""}" aria-pressed="${wx===k}">${n}</button>`).join("")}</div>`);
      rows.push(`<div class="btnrow"><span class="lab">NEXT MAP</span>${Object.entries(MAPS).map(([k,mp])=>`<button class="go" data-m="MAP:${k}:${wx}" id="m-MAP-${k}" ${L.includes(`MAP:${k}:${wx}`)?"":"disabled"} title="${esc(mp.text)}">${mp.name}${TOUR.FAVOURITE[s.cls]===k?" ★":""}</button>`).join("")}</div>`); break; }
  }
  if(UI.busy) sub="…";
  const orders=L.filter(m=>m.startsWith("O:")).map(m=>{ const p=m.split(":"), c=s.crew[+p[1]-1], d=CREW_BY[c.key];
    if(s.tour) return `<button class="ord" data-m="${m}" id="c-${m.replace(/:/g,"-")}" title="${esc(TAB[c.key].text)}">${d.name}: ${esc(TAB[c.key].name)} · ${TAB[c.key].cost}</button>`;
    return `<button class="ord" data-m="${m}" id="c-${m.replace(/:/g,"-")}" title="${esc(d.text)}">${d.name}: ${esc(d.order)}${p[2]?` ${p[2]==="HULL"?"+2 HULL":"+1 "+p[2]}`:""}</button>`; });
  if(orders.length) rows.push(`<div class="btnrow"><span class="lab">${s.tour?`ABILITIES · ${s.pts} PT${s.pts===1?"":"S"}`:"CREW ORDERS"}</span>${orders.join("")}</div>`);
  return `<div class="prompt">${p}${sub?`<span class="sub">${esc(sub)}</span>`:""}</div>${rows.join("")}`;
}
// one line per delver: search bonus (delve skill, hull) and hazard guard (faction knows it, the Toma slips past)
function partyRow(s,idx,r){ const mods=crewMods(s,"DIG",null,false);
  return `<div class="btnrow"><span class="lab">PARTY</span>${idx.map(i=>{ const [sm,gm]=delveChecks(G,s,i,r,mods), g=sumM(gm);
    return `<span class="flag">${CREW_BY[s.crew[i].key].name}${gm[0][0]?" ★":""} · search ${fmtM(sumM(sm))}${g?` · guard +${g}`:""}</span>`; }).join("")}</div>`; }
const fmtM=n=>(n>=0?"+":"")+n;
// ENG on a wreck: peek at the first chamber, pick a party of 1 or 2, send them in
function wreckRows(s,L){
  const w=wreckAt(G,s.q,s.r), out=[];
  if(!w){ out.push(`<div class="btnrow"><span class="lab">WRECK</span><span class="dim">Delving: stop on a wreck (badge: colour = depth, pips = chambers left). Next turn, plan ENG first and send a party of 1 or 2 down.</span></div>`); return out; }
  if(w.digs<=0){ out.push(`<div class="btnrow"><span class="lab">WRECK</span><span class="dim">This wreck is stripped to the keel.</span></div>`); return out; }
  const r=nextRoom(G,w), can=L.some(m=>m.startsWith("DELVE:"));
  out.push(`<div class="btnrow"><span class="lab">WRECK</span><span>${DEPTH_NAMES[w.depth]} · ${w.digs} of ${w.rooms} chambers · vault relic ~${relicChance(s,w)}%${w.stash.length?" · a dropped haul inside":""}. </span></div>`);
  out.push(scanBox(r,`Through the hole: ${esc(theRoom(r.kind))}. Search DC ${r.sdc}; ${esc(HAZARDS[r.hz].name.toLowerCase())}, hazard DC ${r.hdc} (★ ${esc(HAZARDS[r.hz].fit)}).`));
  if(!can){ out.push(`<div class="btnrow"><span class="dim">${s.f.anchored?"The party just came back aboard: no new delve this turn.":`You already moved this turn${s.cls==="SKIFF"?" more than 2 hexes":""}. Next turn, plan ENG first and send the party down before moving.`}</span></div>`); return out; }
  const ok=delvers(s), sel=(UI.party||[]).filter(i=>ok.includes(i)).slice(0,2), mods=crewMods(s,"DIG",null,false);
  out.push(`<div class="btnrow"><span class="lab">PARTY</span>${s.crew.map((c,i)=>{ const [sm,gm]=delveChecks(G,s,i,r,mods), g=sumM(gm), on=sel.includes(i);
    return `<button data-ui="partypick" data-v="${i}" id="party-${i}" class="${on?"sel":""}" aria-pressed="${on}" ${ok.includes(i)?"":"disabled"}>${sel[0]===i&&sel.length>1?"LEADS: ":""}${CREW_BY[c.key].name}${gm[0][0]?" ★":""} · search ${fmtM(sumM(sm))}${g?` · guard +${g}`:""}${c.hurt>0?" · hurt":""}</button>`; }).join("")}</div>`);
  const left=s.crew.length-sel.length, act=left>=crewToAct(s), o=null;
  out.push(`<div class="btnrow">${sel.length?btn("DELVE:"+sel.map(i=>i+1).join(","),partyLbl(s,sel[0],r,sel.length,`Send ${sel.map(i=>CREW_BY[s.crew[i].key].name).join(" and ")} down`),"go",L):`<span class="dim">Pick 1 or 2 delvers (the first picked leads).</span>`}
    <span class="dim">${sel.length?`${tomaTech(s)?(sel.length>1?"Two below: advantage in the dark, and the ship is short-handed aboard this turn.":"One below: advantage in the dark (old-world suits) and advantage aboard."):sel.length>1?"Two below: advantage in the dark, disadvantage aboard.":"One below: disadvantage in the dark, advantage aboard."} ${left} stay aboard: ${act?"the ship can still plan ENG or ATK each turn":"too few to sail or fight while the party is down"}. Anchored, it is +2 to hit.`:""}</span></div>`);
  return out;
}
function recordHTML(){
  const ps=plies(G.seed,G.moves);
  return ps.map((p,i)=>`<div>${i+1}. <b style="color:${P_COLORS[p.who]}">P${p.who+1}</b> ${esc(plyText(p))}</div>`).reverse().join("");
}
// ---------------------------------------------------------------- the delve: inside an old-world wreck
const DELVE_HAS=k=>typeof DELVE_ART!=="undefined"&&DELVE_ART[k];
// loot by rarity: a pixel icon and a card in the rarity's colour (parts bone, pieces bronze, rare verdigris, relics gilt)
const RAR_COL={common:"#cdb894",piece:"#e0a850",rare:"#6fd8b4",vrare:"#7ac8ff",relic:"#ffd24a",legend:"#fff4c8"};
const RAR_LAB={common:"SALVAGE",piece:"PIECE",rare:"RARE · OLD-WORLD MAKE",vrare:"VERY RARE · MASTERWORK",relic:"RELIC",legend:"LEGENDARY RELIC"};
const ICONS={
  relic:["#.......#",".##...##.","..#####..",".#######.",".##.#.##.",".#######.","..#####..",".##...##.","#.......#"],   // the gilded hide
  piece:["...###...",".#.###.#.","..#####..","###...###","###...###","###...###","..#####..",".#.###.#.","...###..."],   // a gear
  common:[".........","..#####..",".#######.","###...###","##.....##","###...###",".#######.","..#####..","........."]};  // a nut
function icoSVG(r){ const m=ICONS[r==="rare"||r==="vrare"?"piece":r==="legend"?"relic":r]; let o="";
  m.forEach((row,y)=>[...row].forEach((c,x)=>{ if(c==="#") o+=`<rect x="${x}" y="${y}" width="1" height="1"/>`; }));
  return `<svg class="ico" viewBox="0 0 9 9" shape-rendering="crispEdges" fill="var(--rc)" aria-hidden="true">${o}</svg>`; }
const engCeilUI=(s,leg)=>engCeil(s,leg);
const itemTitle=it=>it==="RELIC"?"An old-world energy core":it==="PARTS"?"2 spare parts":it==="PART"?"1 spare part":
  PIECE_NAMES[baseItem(it)][0].toUpperCase()+PIECE_NAMES[baseItem(it)].slice(1)+" piece"+(tier(it)===3?" (worth three)":isRare(it)?" (worth two)":"");
// the drawn icons (art/sketches/loot-icons.jpg): relic, legendary relic, a piece by its stat, spare parts; a rare piece
// wears the patina gear as a badge. The SVG glyphs are the fallback.
const ICON_HAS=k=>typeof ICON_ART!=="undefined"&&ICON_ART[k];
function lootIcon(it,r){ const b=baseItem(it), k=r==="legend"?"icon-legend":it==="RELIC"?"icon-relic":PIECES.includes(b)?"icon-"+b:"icon-parts";
  if(!ICON_HAS(k)) return icoSVG(r);
  return `<span class="icowrap"><img class="ico pix" src="${ICON_ART[k]}" alt="">${(r==="rare"||r==="vrare")&&ICON_HAS("icon-rare")?`<img class="ico-badge pix" src="${ICON_ART["icon-rare"]}" alt="">`:""}</span>`; }
function lootCard(it,i=0,big=false){ const r=it==="RELIC"&&G.tour&&G.tour.great?"legend":rarity(it);
  return `<div class="lcard r-${r}${big?" big":""}" style="--d:${(i*0.22).toFixed(2)}s">${lootIcon(it,r)}<div><b>${RAR_LAB[r]}</b><span>${esc(itemTitle(it))}</span></div></div>`; }
const lootCards=(items,big)=>`<div class="lcards">${items.map((x,i)=>lootCard(x,i,big)).join("")}</div>`;
const delvePlate=(k,alt)=>DELVE_HAS(k)?`<img class="plate delveimg" src="${DELVE_ART[k]}" alt="${esc(alt)}">`:"";
function delveOverlay(d,live,ctrl){
  const sh=G.ships[d.pid-1], last=d.steps[d.steps.length-1], col=P_COLORS[d.pid-1], nm=k=>CREW_BY[k].name;
  const room=d.plan[Math.min(d.at,d.plan.length-1)];
  let k, alt, title, pc="";
  const E=d.esc, V=d.plan[d.plan.length-1].kind==="CORE"?"CORE":"VAULT";
  if(d.end==="escaped"){ k=DELVE_HAS("delve-OUT")?"delve-OUT":"delve-salvage"; alt="Out in time"; pc="lift";
    title=`OUT IN TIME! THE ${V} FILLS WITH SAND BEHIND THEM`; }
  else if(d.end==="buried"){ k=DELVE_HAS("delve-BURIED")?"delve-BURIED":"delve-SAND"; alt="Buried in the sand";
    title=`THE SAND CLOSES OVER THE ${V}${d.lost?` · ${ITEM_NAMES[d.lost].toUpperCase()} IS LOST`:""} · ${nm(last.lead)} IS HURT`; }
  else if(E&&!d.end&&!(last&&last.climb)){ k=DELVE_HAS("delve-LIFT")?"delve-LIFT":"delve-"+d.plan[d.plan.length-1].kind; alt="The lift"; pc="lift";
    title=`THE ${V} IS OPEN: ${d.haul.includes("RELIC")?"A RELIC!":ITEM_NAMES[d.haul[d.haul.length-1]].toUpperCase()+"!"} · THE WRECK WAKES. CLIMB!`; }
  else if(E&&!d.end){ k=last.drop&&DELVE_HAS("delve-DROP")?"delve-DROP":DELVE_HAS("delve-ESCAPE")?"delve-ESCAPE":"delve-SAND"; alt="The sand pours in"; pc="sand";
    title=`CLIMB! ${E.left} CHAMBER${E.left>1?"S":""} TO GO · ${E.clock} TURN${E.clock===1?"":"S"} OF SAND`; }
  else if(d.end==="fail"){ k="delve-"+last.hz+(DELVE_HAS("delve-"+last.hz+"-full")?"-full":""); alt=HAZARDS[last.hz].name; title=`${HAZARDS[last.hz].fail.toUpperCase()} NOBODY IS LEFT DOWN THERE${d.dropped?": THE HAUL IS DROPPED IN THE DARK":""}`; }
  else if(d.end==="trap"){ k=DELVE_HAS("delve-TRAP")?"delve-TRAP":"delve-breach"; alt="A booby trap"; title="BOOBY TRAP AT THE HATCH"; }
  else if(d.end==="clean"){ k="delve-"+last.kind; alt="The bottom chamber, open"; title=`${last.kind==="CORE"?"THE CORE IS CRACKED OPEN":"THE VAULT IS OPEN"} · STRIPPED TO THE KEEL`; }
  else if(d.end==="out"){ k=!last?"delve-entry":d.haul.length&&DELVE_HAS("delve-HAUL")?"delve-HAUL":"delve-salvage"; alt="Back in the light"; title=d.haul.length?"BACK ON BOARD WITH THE HAUL":"BACK ON BOARD, EMPTY-HANDED"; }
  else if(live&&!d.steps.length){ k=d.start?"delve-entry":"delve-breach"; alt=d.start?"Back in through the old hole":"Cutting into the hull";       // first, the way in
    title=`P${d.pid} · ${d.start?"BACK IN THROUGH THE OLD HOLE":"CUTTING INTO THE HULL"} · ${ROOMS[room.kind].name.toUpperCase()}`; }
  else if(!live&&last&&last.out==="hurt"){ k="delve-"+last.hz; alt=HAZARDS[last.hz].name; title=`${HAZARDS[last.hz].fail.toUpperCase()} ${nm(last.lead)} IS HURT`; }
  else if(!live&&last){ k="delve-"+last.kind; alt=ROOMS[last.kind].name; title=last.ok?`FOUND: ${ITEM_NAMES[last.find].toUpperCase()} · THE PARTY WAITS IN CHAMBER ${d.at+1}`:`NOTHING YET IN ${theRoom(last.kind).toUpperCase()} · THE PARTY WAITS`; }
  else { k="delve-"+room.kind; alt=ROOMS[room.kind].name; title=`P${d.pid} · ${DEPTH_NAMES[d.depth].toUpperCase()} WRECK · CHAMBER ${d.at+1} OF ${d.plan.length}`; }
  const CON=typeof INST_ART!=="undefined"&&!!INST_ART["dcon-top"];   // the delve console (sheet S): framed screens, 8-bit map, sensor
  const done=i=>d.steps.find(x=>x.i===i&&x.ok), tried=i=>d.steps.filter(x=>x.i===i);
  const clsOf=[];
  const track=d.plan.map((r,i)=>{ const st=done(i), here=!d.end&&i===d.at, known=i<d.start||st||here||isVault(r.kind);
    const t=tried(i), lastT=t[t.length-1], cls=i<d.start?"gone":E&&here?"climb":st?"ok":here?"here":lastT?"bad":"dark"; clsOf.push(cls);
    const what=i<d.start?"stripped":st?ITEM_NAMES[st.find]+(st.stash?" + a dropped haul":""):here?`signal: ${SIG_SHORT[scanSig(r)[0]]}`:lastT?HAZARDS[r.hz].name+"!":"?";
    return `<div class="ch ${cls}">${CON?inst(mapTile(cls,r),"tile",ROOMS[r.kind].name):""}<b>${i+1}${known?" · "+esc(ROOMS[r.kind].name):""}</b><span>${esc(what)}</span></div>`; }).join('<span class="down">▸</span>');
  const steps=d.steps.map(x=>x.climb?`<div><span class="${x.ok?"ok":"bad"}">${esc(nm(x.lead))} leads the climb${x.drop?" (the relic dropped)":""} · ${x.mode==="adv"?"advantage":"disadvantage"} ${x.dice[0]}·${x.dice[1]} → ${x.die} = ${x.total}/${x.dc}: ${x.dash?"✓ a mad dash, all the way up!":x.up?`✓ ${x.up} up`:x.die===1?"✗ the sand surges":"✗ stuck"}${x.left?` · ${x.left} to go, ${x.clock} turn${x.clock===1?"":"s"} of sand`:" · OUT!"}</span></div>`:`<div><span class="${x.ok?"ok":x.out==="hurt"?"bad":"dim"}">${esc(nm(x.lead))} leads in ${esc(theRoom(x.kind))} · ${x.mode==="adv"?"advantage":"disadvantage"} ${x.dice[0]}·${x.dice[1]} → ${x.die} = ${x.total}/${x.dc}: ${x.ok?`✓ ${esc(ITEM_NAMES[x.find])}${x.stash?" + a dropped haul":""}${x.clean&&!isRare(x.find)?" +1 part":""}`:x.out==="hurt"?`✗ ${esc(HAZARDS[x.hz].name.toLowerCase())}! hurt`:"nothing yet"}</span></div>`).join("");
  const haul=d.end==="fail"||d.end==="trap"?[]:d.haul, down=d.end?"":(d.crew||[]).map(i=>nm(sh.crew[i].key)).join(" and ");
  const XV=CON&&typeof XSEC_ART!=="undefined"&&XSEC_ART[d.plan.length], X=XV&&XV[[...d.plan.map(r=>r.kind).join("")].reduce((h,c)=>h*31+c.charCodeAt(0)>>>0,7)%XV.length];   // one of the pictures, fixed per wreck   // the wreck in cross-section: a pulsing square marks the party's chamber
  const xs=X?`<img src="${X.src}" alt="The wreck in cross-section: the ship above, ${d.plan.length} chambers below">${X.rects.map((q,i)=>`<i class="xch ${clsOf[i]}" style="left:${q[0]}%;top:${q[1]}%;width:${q[2]}%;height:${q[3]}%"></i>`).join("")}`:"";
  if(CON) UI.dplate=[k,alt];          // the console has no room for the picture: it goes to the chronicle, like the events above
  const h2=`<h2 class="${pc==="lift"?"gild":d.end==="buried"||d.end==="fail"?"lost":""}">${esc(title)}</h2>`;
  const sig=d.end?null:E?"scan-danger":scanSig(room)[0];
  return `<div class="overlay delve"><div class="box delve${CON?" con":""}" style="--c:${col}" data-l="${live?"DELVE":"DELVE REPORT"} · P${d.pid} · ${esc(DEPTH_NAMES[d.depth].toUpperCase())} WRECK">
    ${CON?`<div class="dcon-head">${h2}</div>`:`<div class="dplate ${pc}">${delvePlate(k,alt)}</div>${h2}`}
    ${!d.end&&!CON?`<p class="dim">${E?`The hull groans and turns; the dune pours down the shafts.${down?` ${esc(down)} climb${(d.crew||[]).length>1?"":"s"} with the haul.`:""}`:`${esc(ROOMS[room.kind].text)} ${esc(HAZARDS[room.hz].text)}${down?` Down there: ${esc(down)}.`:""}`}</p>`:""}
    ${E&&!d.end?`<div class="sclock ${E.clock<=1?"low":""}" aria-label="Sand clock"><span>SAND</span>${Array.from({length:E.clock0},(_,i)=>`<i class="pip ${i<E.clock?"on":""}"></i>`).join("")}<span>${E.clock} turn${E.clock===1?"":"s"} left · ${E.left} chamber${E.left>1?"s":""} to climb${d.haul.includes("RELIC")?" · the relic is heavy":""}</span></div>`:""}
    ${xs?`<div class="dmap"><div class="xsec">${xs}</div><div class="dside"><div class="comms" aria-live="polite">${comms(d,sh,E)}</div>`:""}${xs?"":`<div class="dtrack" aria-label="The wreck, chamber by chamber"><div class="ch top">${CON?inst("map-ship","tile","the ship"):""}<b>${esc(shipName(sh))}</b><span>${d.end?"on the sand":"anchored above"}</span></div><span class="down">▸</span>${track}</div>`}
    ${CON?sensorHTML(sig):""}${xs?"</div></div>":""}
    ${steps?`<div class="dsteps">${steps}</div>`:""}
    <p class="dhaul">${haul.length?`<span class="dim">THE HAUL</span>${lootCards(haul)}`:CON&&!d.end?""+"":!d.end?"Nothing found yet.":d.end==="fail"&&d.dropped?`${d.dropped} find${d.dropped>1?"s":""} left in the dark for the next crew through.`:"Empty-handed."}</p>
    ${ctrl?`<div class="dctrl">${ctrl}</div>`:""}
    ${live?"":`<button class="${ctrl?"":"go"}" data-ui="delveclose" id="btn-delve-close">${ctrl?"Close and sort the haul below":"Back to the map"}</button>`}${CON?inst("dcon-bot","dcon-foot"):""}</div></div>`;
}
function renderGame(){
  let overlay=""; UI.dplate=null;
  const s=S(G);
  if(UI.report&&!G.lastDelve&&G.st!=="loot") UI.report=null;
  const liveParty=G.st==="delve"&&s.party&&!hiddenFor(s.pid);
  if(G.st!=="over"&&(liveParty||UI.report)){
    const ov=document.getElementById("ovl"), port=ov&&ov.closest(".ps-port");      // on a phone the console stays visible below the porthole
    const mine=!port&&(liveParty||G.st==="loot")&&!UI.busy&&(MODE.mode!=="online"||myTurn())&&!aiTurn();
    // an open report comes first: it has the close button (the computer waits for it), even if a party is live
    overlay=UI.report?delveOverlay(UI.report,false,G.st==="loot"&&mine?actionsHTML():""):delveOverlay(s.party,true,mine?actionsHTML():"");   // the choices sit beside the picture
  } else if(G.st==="over"){
    const w=G.ships.find(x=>x.pid===G.winner), c=w?P_COLORS[w.pid-1]:"var(--bad)";
    overlay=`<div class="overlay"><div class="box ${MODE.mode==="online"&&UI.share?"wide":""}" style="--c:${c}"><h2>${G.tourOver?(w?`PLAYER ${w.pid} WINS THE OLYMPIC RACE`:"NO CHAMPION THIS YEAR"):w?`PLAYER ${w.pid} WINS`:"BOTH SHIPS LOST"}</h2>
      ${G.tourOver?`<p class="dim">${G.tour.history.map(h=>`Stage ${h.stage}${h.great?" (Great Run)":""}, ${MAPS[h.map].name}: ${h.winner?"P"+h.winner+(h.how==="relic"?" by relics":" sank the enemy"):"draw"}`).join("<br>")}</p>`:""}
      ${w?`<p class="dim">${CLASSES[w.cls].name} · crew ${w.crew.map(c=>CREW_BY[c.key].name).join(", ")}</p>`:""}
      ${MODE.mode==="online"&&UI.share?`<p class="dim">Send the final move so your friend sees the end:</p><textarea id="share-code" class="code" readonly>${esc(UI.shareText)}</textarea><button class="go" data-ui="copy" id="btn-copy">Copy move</button><span class="msg" id="copy-msg"></span>`:""}
      <button data-ui="newgame" id="btn-new">New game</button></div></div>`;
  } else if(MODE.mode==="online"&&!myTurn()&&!UI.busy){
    overlay="";                                    // map stays visible while you wait; the panel is below it
  } else if(MODE.mode==="local"&&UI.handoff&&!UI.busy){
    overlay=`<div class="overlay"><div class="box" style="--c:${P_COLORS[s.pid-1]}"><h2>PLAYER ${s.pid}<br>TAKE THE HELM</h2>
      <p class="dim">${s.lostPhase?`Fire in the engines: no ${s.lostPhase} this turn.`:"Plan NAV, ATK and ENG in any order."}</p><button class="go" data-ui="begin" id="btn-begin">Begin turn</button></div></div>`;
  }
  if(!cv||!cv.isConnected){
    app.innerHTML=`<div id="hdr"></div><div class="main"><div class="col">
      <div class="screen"><canvas id="map" width="${W}" height="${H}" aria-label="Battle map"></canvas><div class="hud" id="hud"></div><div id="ovl"></div></div>
      <div class="console" id="console"></div>
      <div id="storywrap"></div><div class="log" id="log" aria-live="polite"></div>
      <details class="help" id="record-box"><summary>Game record</summary><div class="record" id="record"></div></details>
      <details class="help"><summary>How the computer plays</summary><ul>
      <li>As Player 2 it picks the weather first: d6 1–4 calm, 5–6 storm.</li>
      <li>Setup: faction d6 1–2 Mirdun, 3–4 Vesti, 5–6 Yol. Ship d6 1 Lembo, 2 Hulk, 3 Trem, 4 Toma, 5–6 its faction's ship (Mirdun Trem, Vesti Hulk, Yol Lembo). Crew: a fixed list for its faction.</li>
      <li>Each turn it rolls two d6. Intent: engage on 2+ while its hull is at least half, on 4+ when below half; otherwise it escapes. Style: 1–3 easy (always the lowest DC), 4–6 risky (always the highest DC).</li>
      <li>Engage: NAV → ATK → ENG, flying to a hex 1–3 from you and turning to face you. Escape: ENG → NAV → ATK, flying as far away as it can and turning away.</li>
      <li>It never turns its bow straight into rock: if rock lies right ahead, it takes the nearest open direction. Boxed in, it pivots toward the side with fewer rocks and keeps turning that way. It lands where it hurts least: sand before dunes, dunes before scree.</li>
      <li>Gilt Fleece: while the relic is free it flies for it; carrying it, it flies for its exit.</li>
      <li>It gives a crew order as soon as it is useful: PARRI's Double Tap after the first shot, EKTO's Battle Stations for a second move, PANDRA's Surge only if a roll is still coming, KABBA's All Hands when someone is resting, THESSA's Ram! only when it can reach you (and then it rams), MAKAO at 3+ missing hull, NYAS's Brace when you are close, TALO forges weapons first.</li>
      <li>It targets you when you are in its arc, locks on, then fires as often as it may. Lock aim d6: 1–2 +4 to hit, 3–4 weapons, 5 speed, 6 crew.</li>
      <li>Engineering: below half hull it repairs while it has parts, then powers up WPN, BST, DFT (escaping: ENGINE, BST, DFT).</li>
      <li>Its dice come from the game seed, so the same game always plays out the same way. You can run it with real dice using these rules.</li></ul></details>
      <details class="help"><summary>Rules quick reference</summary><ul>
      <li>Lembo: hard to hit (+1 AC), speed 4. Hulk: 22 hull, 4 crew, flies like the Trem but never at speed 1, −1 AC. Trem: broadside arc along both sides; twin guns, every shot rolls to hit twice, each hit does half damage. Toma: hovers (slides sideways, wide turns cost no DC), fires all round at range 1–2, only 12 hull. One captain per crew, of your own faction.</li>
      <li>Natural 20: +3 to your next roll this turn. Natural 1: the roll fails and a mishap follows (d6): 1–2 turned around, 3–4 engine stall (a boost also overshoots 2×), 5 disaster on deck, 6 lucky second chance.</li>
      <li><b>Rock</b> (grey slate, brown mesa) blocks: courses must not cross it, and a failed boost bounces back off the first rock it hits (crash, 3 damage). <b>Scree</b> (loose rubble) and <b>dunes</b> (light sand stripes) can be flown over, but ending a move on them deals 2 (scree) or 1 (dunes) damage.</li>
      <li>Gilt Fleece: end a move on the relic to take it (carrier −1 engine); bring it to your own exit to win. Only a locked-on hit knocks it loose onto the sand.</li>
      <li>The Olympic race: stages of 24 turns each. Seasoned crews: boost DC −2, drift DC −4; the big hulls (Trem, Hulk) fly heavier, +2 on both. The Toma is fast here: speed 4 and +1 AC; its crew below always rolls with advantage (old-world suits), the ship half-runs itself (short-handed aboard only for the turn the crew goes down) and its lift saves a chamber of every vault climb. The Trem hunts; the others grow with their loot. Any ship may RAM: end the move on the enemy for 1 + hexes flown (up to 3) damage, +1 for the Trem's bronze ram or the Hulk's mass (a small hull takes 1 itself), and grab a relic from its hold. Crew cards rate each hand below ground (search skill, hazards known) and above. Crew passives and faction perks are off: each crew member brings one ability paid with faction points (+1 a turn, +1 a chamber cleared, +1 a hit for Mirdun, a stable drift for Vesti, a successful boost for Yol; bank 3, Great Run 5; reset each stage). Stop on a wreck; next turn plan ENG first (the Lembo may fly 2 hexes first) and send a party of 1 or 2 crew down. A wreck has 2 chambers (shallow), 3 (buried) or 4 (deep), the vault at the bottom; the party works one chamber a turn and stays down until it climbs out. Each turn one delver leads and rolls a d20 for the chamber: two below roll with advantage (the higher of two dice) but the ship above has disadvantage on its own rolls; one below rolls with disadvantage and the ship has advantage (both until the end of its next turn). Search: the leader's delve skill (pilots are poor delvers), Hulk +2, Toma +2; beat the chamber's DC to find. A roll 6 or more below it springs the hazard, unless the leader's faction knows it (+3 guard: Vesti sand breaches, collapses and the shades of the dead, Mirdun live wires, the scrap giants and the rare one-eyed cyclops, Yol accidents on the chains and the singing beacon; Toma +3). A sprung hazard hurts the leader (back aboard, out 2 turns; the sentinel also hits the ship for 2); a party with nobody left drops its haul in that chamber. The heist: opening the vault wakes the wreck and the sand pours in. The party must climb back up every chamber it came down before the sand clock runs out (chambers + 1 turns; the first climb comes at once): one d20 a turn, climb DC 11, a success climbs 2 chambers, 6 over (or a natural 20) dashes all the way out, a natural 1 costs 2 turns. The relic is heavy (−3; drop it to climb light, and the sand takes it); Yol hands +3, the Hulk's crane +3. If the sand runs out, the relic (or the best find) is lost and the leader hurt. Loot by rarity: spare parts, pieces, RARE pieces (old-world make, worth two pieces or 3 parts: the vault's find when it holds no relic, or a piece found 5 over the DC), VERY RARE masterworks (worth three, or 4 parts: a natural 20 on a piece, or 1 vault in 3 without a relic) and relics, which are rare: the vault holds one 40/60/75% of the time by depth (more with a glint). Pieces only buff: +1 to boost, drift, weapons or hull (rare +2, very rare +3). Relics are old-world energy cores: keep one toward the relic win, or install it for +1 energy (+2 in the Great Run), up to the hull's energy +3. Small hulls (Lembo, Toma) get one more from each core, with room for 2 more. Core energy flows freely: each core point lets a system move one more step per ENG phase. While a party is down the ship is anchored: no NAV, +2 to hit it; with 2 crew aboard it may plan ENG or ATK (the Toma half-steers itself: always). Finds: relics, pieces (install for good: +1 to a roll or to hull, rare +2, very rare +3; a weapons piece adds to damage too; small hulls get +1 more from every piece; ceiling +9, Lembo +11, Toma +13, Hulk +4) or spare parts. Hold 3 relics, or sink the enemy, to win a stage; a lock can STEAL a relic (Trem 2). The Lembo's hits sting (−2 to the target's key system, 1 hex next turn) but deal −2 damage; the Hulk's plating stops 2. Stages 1 and 2 are heats; from stage 3 on, two stage wins in a row take the race (after 5 stages: most wins). At match point the next stage is the Great Run: relics become legendary (+13), and stats at the ceiling are mastered.</li>
      <li>Storm: the wind turns every two rounds. Into the wind DC +2; with the wind DC −1 and drag 1 hex; shots without a lock −2.</li>
      <li>Rolls: d20 + modifiers must meet the DC or AC. Boost and drift DC: 5 + hexes + turn.</li><li>Shut down (engine −1, set in ENG): every system off, no bonuses, no attacks, no orders. NAV becomes a glide: 1 or 2 hexes in any direction but straight back, no roll, then turn at most one step. Passives still work. + on the engine restarts the ship.</li><li>Boost fail: you overshoot by 50%. Drift fail: you spin one step and cannot lock on this turn.</li>
      <li>Rock blocks shots: no firing through it (scree and dunes don't block). The red arc shows only hexes you can see.</li>
      <li>Rock crashes and rams deal 3 damage, landing on scree 2, on dunes 1. Old-world wrecks give +1 spare part the first time a ship lands on them.</li>
      <li>The open flats are in the middle. Rock gets denser further out, and canyons lead back in.</li>
      <li>Under 40% hull your energy cap drops to 1; under 20% it drops to 0 and all rolls get −1.</li>
      <li>Hit damage: d6 + 4 + weapon power and all other damage bonuses; penalties such as brace subtract. A lock (once per turn) gives +4 to hit or cripples a system (−2 to its rolls; a spare part fixes one crippling hit, in ENG) or stuns a crew member. A ship that held a stable drift is −2 to hit until its next turn. Energy moves by at most 1 per system per ENG phase. One shot per ATK phase; no ammo. Lock-on needs a stable drift but no roll.</li>
      <li>After an order, a crew member sits out your next 2 turns (Yol: 1). Stunned crew lose their passive until the end of their next turn.</li>
      <li>Factions: Mirdun +1 damage, epic orders after a hit. Vesti +1 to all rolls after a stable drift, epic orders after a stable drift. Yol +1 boost and drift, every order rests only 1 turn. Each crew member of your faction adds +1 hull.</li></ul></details>
      </div><div class="col" id="side"></div></div>`;
    initCanvas(document.getElementById("map"));
  }
  document.getElementById("hdr").innerHTML=header();
  document.getElementById("ovl").innerHTML=overlay;
  document.getElementById("storywrap").innerHTML=storyHTML();
  const waiting=MODE.mode==="online"&&!myTurn()&&!UI.busy&&G.st!=="over";
  document.getElementById("console").innerHTML=waiting?waitingPanel():G.st==="over"?`<div class="prompt">GAME OVER</div>`:`<div class="split"><div style="flex:2 1 320px;display:flex;flex-direction:column;gap:10px;min-width:0">${overlay.includes('class="dctrl"')?`<div class="prompt">IN THE WRECK<span class="sub">Choose in the wreck view above.</span></div>`:actionsHTML()}</div><div class="dice" id="dicebox">${diceInner()}</div></div>`;
  document.getElementById("log").innerHTML=G.log.filter(l=>!hiddenFor(l.p)).slice(0,40).map(l=>{
    const c=l.c==="ok"?"var(--good)":l.c==="bad"?"var(--bad)":l.c==="crew"?"var(--any)":l.c==="p1"?P_COLORS[0]:l.c==="p2"?P_COLORS[1]:"var(--ink)";
    return `<div style="color:${c}">${esc(l.t)}</div>`; }).join("");
  const rb=document.getElementById("record-box"); if(rb.open) document.getElementById("record").innerHTML=recordHTML();
  document.getElementById("side").innerHTML=G.ships.map(shipCard).join("");
  paintFaces(); paintShips();
}

app.addEventListener("toggle",e=>{ if(e.target.id==="record-box"&&e.target.open) document.getElementById("record").innerHTML=recordHTML(); },true);
app.addEventListener("click",async e=>{
  const b=e.target.closest("button"); if(!b||b.disabled) return;
  if(b.dataset.m){ if(b.dataset.m==="B:none") return; await act(b.dataset.m); return; }
  const a=b.dataset.ui, v=b.dataset.v;
  switch(a){
    case "local": G=newGame(1+Math.floor(Math.random()*2e9)); MODE={mode:"local",seat:0}; UI.screen="game"; UI.intro=HAS_PLATES&&!introOff()?1:0; UI.share=null; UI.handoff=false; save(); break;
    case "intronext": UI.intro=UI.intro>=INTRO.length?0:UI.intro+1; break;
    case "introskip": UI.intro=0; break;
    case "delveclose": UI.report=null; render(); if(aiTurn()) runAI(); return;
    case "ai": G=newGame(1+Math.floor(Math.random()*2e9)); MODE={mode:"ai",seat:0}; UI.screen="game"; UI.intro=HAS_PLATES&&!introOff()?1:0; UI.share=null; UI.handoff=false; save(); break;
    case "online": G=newGame(1+Math.floor(Math.random()*2e9)); MODE={mode:"online",seat:0}; UI.screen="game"; UI.intro=HAS_PLATES&&!introOff()?1:0; UI.share=null; UI.msg=""; save(); break;
    case "continue": { const sv=loadSave(); if(!sv||!restore(sv)){ UI.joinMsg="The saved game could not be loaded."; } else if(aiTurn()){ render(); runAI(); return; } break; }
    case "join": { const t=document.getElementById("join-code").value; await importCode(t); return; }
    case "reply": { const t=document.getElementById("reply-code").value; await importCode(t); return; }
    case "copy": {
      const ta=document.getElementById("share-code"), msg=document.getElementById("copy-msg");
      try{ await navigator.clipboard.writeText(UI.shareText); msg.textContent="Copied."; }
      catch(err){ ta.focus(); ta.select(); msg.textContent="Press Ctrl+C (or ⌘C) to copy."; }
      return; }
    case "randpick": { const s=G.ships[actor(G)], pk=[...(UI.pickCrew||[])], rest=CREW.map(c=>c.key).filter(k=>!pk.includes(k)&&!(isTour(G)&&other(G,s).crew.some(x=>x.key===k))).sort(()=>Math.random()-.5);
      for(const k of rest){ if(pk.length>=crewSlots(s)) break; if(isCapt(k)&&(CREW_BY[k].f!==s.fac||pk.some(isCapt))) continue; pk.push(k); }
      UI.pickCrew=pk; break; }
    case "clearcrew": UI.pickCrew=[]; break;
    case "begin": UI.handoff=false; break;
    case "music": musicToggle(); break;
    case "speed": UI.speed=+v; fixNavSide(); break;
    case "side": UI.side=+v; break;
    case "heading": UI.heading=+v; break;
    case "selcls": UI.pickCls=v; break;
    case "selmap": UI.pickMap=v; break;
    case "selmode": UI.pickMode=v; break;
    case "selstorm": UI.pickStorm=v; break;
    case "partypick": { const i=+v, p=UI.party||[]; UI.party=p.includes(i)?p.filter(x=>x!==i):[...p,i].slice(-2); break; }
    case "selfac": UI.pickFac=v; break;
    case "selcrew": { const pk=[...(UI.pickCrew||[])], i=pk.indexOf(v); if(i>=0) pk.splice(i,1); else pk.push(v); UI.pickCrew=pk; break; }
    case "undo": undoLast(); break;
    case "newgame": G=null; UI.screen="title"; UI.share=null; try{ localStorage.removeItem(SAVE_KEY); }catch(err){} break;
  }
  render();
});

// keep a running game across live page updates
window.claude?.hot?.snapshot?.(()=>({save:G?{seed:G.seed,moves:G.moves,mode:MODE.mode,seat:MODE.seat,share:UI.share,shareText:UI.shareText}:null}));
function start(data){
  const sv=(data&&data.save)||null;
  if(sv) restore(sv);
  render(); requestAnimationFrame(frame);
  if(aiTurn()) runAI();
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
