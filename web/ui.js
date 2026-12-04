// ======================================================================
// TETHYS UI — rendering, input, online move codes. Game rules live in logic.js.
// ======================================================================
"use strict";
let G=null;
let MODE={mode:"local",seat:0};                 // local hotseat, or online with my seat (0/1)
const UI={screen:"title",speed:1,side:0,handoff:false,busy:false,rolling:null,shown:null,
  focus:null,heading:null,pickMap:null,pickMode:null,pickStorm:null,pickCls:null,pickFac:null,pickCrew:[],aiNote:"",share:null,shareText:"",msg:"",msgErr:false,joinMsg:"",lastSeenTurn:0};
const SAVE_KEY="tethys.v2";
const P_COLORS=["#ffcf4a","#5fd0ff"];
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
  const before=actor(G);
  apply(G,m); const evs=G.ev; G.ev=[]; UI.heading=null; UI.pickCls=null; UI.pickFac=null; UI.pickCrew=[];
  save();
  await present(evs);
  if(MODE.mode==="online"&&before===MODE.seat&&actor(G)!==MODE.seat) await makeShare();
  render();
  if(aiTurn()) await runAI();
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
      if(G.st==="cmd"&&!G.queue.length){
        const p=aiPlan(G);
        UI.aiNote=`Computer rolls: intent d6 ${p.intent} → ${p.engage?"ENGAGE":"ESCAPE"}${p.healthy?"":" (hurt: needs 4+)"}, style d6 ${p.style} → ${p.risky?"RISKY":"EASY"}.`;
        log(G,UI.aiNote,"crew");
      }
      render();
      await sleep(G.st==="draft"?500:280);
      const m=aiMove(G); if(!m) break;
      apply(G,m); const evs=G.ev; G.ev=[]; save();
      await present(evs);
    }
  } finally { aiRunning=false; }
  UI.handoff=false; render();
}
async function present(evs){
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
      case "order": fx.text(e.pid,e.text.toUpperCase(),"#ffe066"); await sleep(200); break;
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
    try{ apply(G,m); }catch(e){ return fail("This code contains an illegal move. Ask your friend to send it again."); }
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
let cv,ctx,img,qBuf,rBuf,cam={x:0,y:0},hover=null,dust=[],parts=[],floats=[],shake=0,shots=[],disp={},terrainKey="";
// Old letters, bleached on wrecks of the old world (3x5): Σ Λ Π Δ Ξ Φ
const GLYPHS=[["###","#..",".#.","#..","###"],[".#.","#.#","#.#","#.#","#.#"],["###","#.#","#.#","#.#","#.#"],
  [".#.",".#.","#.#","#.#","###"],["###","...","###","...","###"],[".#.","###","#.#","###",".#."]];
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);
function hash2(x,y){ let h=(x*374761393+y*668265263)|0; h=(h^(h>>>13))*1274126177|0; return ((h^(h>>>16))>>>0)/4294967295; }
const PAL={sandA:[196,170,118],sandB:[180,154,104],
  o1:[[62,68,84],[92,100,118],[40,44,56]],o2:[[132,76,44],[170,106,64],[92,50,30]],o3:[[26,24,34],[52,48,72],[12,10,16]],fog:[20,13,8]};
function initCanvas(el){
  cv=el; ctx=cv.getContext("2d"); ctx.imageSmoothingEnabled=false; terrainKey="";
  img=ctx.createImageData(W,H); qBuf=new Int32Array(W*H); rBuf=new Int32Array(W*H);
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
function drawTerrain(cs){
  setTerrain(G.seed,G.cfg?G.cfg.map:"WASTE");
  const key=[G.seed,G.cfg&&G.cfg.map,cam.x.toFixed(2),cam.y.toFixed(2),hover&&hover.join(","),G.st,UI.speed,UI.side,UI.heading,G.moves.length,showHints(),cs.q.toFixed(2),cs.r.toFixed(2)].join("|");
  if(key===terrainKey){ ctx.putImageData(img,0,0); return; }
  terrainKey=key;
  const d=img.data, hl=highlights(), hv=hover&&showHints()?hover[0]*10007+hover[1]:null;
  const looted=new Set(G.looted), ox=cam.x-W/2, oy=cam.y-H/2, ar=Math.round(cs.q), arr=Math.round(cs.r);
  for(let y=0;y<H;y++){ const wy=y+oy;
    for(let x=0;x<W;x++){ const wx=x+ox, i=y*W+x;
      const fq=(2/3*wx)/HS, fr=(-wx/3+SQ3/3*wy)/HS, fy=-fq-fr;
      let rx=Math.round(fq), ry=Math.round(fy), rz=Math.round(fr);
      const ex=Math.abs(rx-fq), ey=Math.abs(ry-fy), ez=Math.abs(rz-fr);
      if(ex>ey&&ex>ez) rx=-ry-rz; else if(ey>ez) ry=-rx-rz; else rz=-rx-ry;
      qBuf[i]=rx; rBuf[i]=rz; } }
  for(let y=0;y<H;y++){ const wy=Math.floor(y+oy);
    for(let x=0;x<W;x++){
      const i=y*W+x, q=qBuf[i], r=rBuf[i], wx=Math.floor(x+ox);
      const t=terrain(q,r), b=BAYER[(wy&3)*4+(wx&3)], n=hash2(wx,wy);
      let c;
      if(t===1||t===3){
        const p=t===1?PAL.o1:PAL.o2, [hx,hy]=hexPx(q,r), dy=wy-hy, dx=wx-hx;
        c=dy<-HS*0.45?p[1]:(dy>HS*0.55||dx>HS*0.75)?p[2]:p[0];
        if(n>0.86) c=c===p[1]?p[0]:p[1];
      } else {
        c=((q+r)&1)===0?PAL.sandA:PAL.sandB;
        const rip=Math.sin(wx*0.35+wy*0.9+((q*7+r*13)%5))*0.5+0.5;
        if(rip>0.82&&b<0.5) c=[c[0]+12,c[1]+10,c[2]+8];
        else if(n>0.93) c=[c[0]-22,c[1]-22,c[2]-20];
        if(t===4){ const [hx,hy]=hexPx(q,r), dd=Math.hypot(wx-hx,wy-hy), gl=GLYPHS[((q*7+r*13)%GLYPHS.length+GLYPHS.length)%GLYPHS.length],
            gx=Math.floor(wx-hx)+9, gy=Math.floor(wy-hy)+2;            // an old letter, bleached into the hull plate
          if(gx>=0&&gx<3&&gy>=0&&gy<5&&gl[gy][gx]==="#") c=[c[0]*.45+236*.55,c[1]*.45+224*.55,c[2]*.45+196*.55];
          if(!looted.has(q+","+r)){ if(dd<6&&n>0.45) c=n>0.8?[200,120,60]:n>0.62?[120,110,104]:[70,58,52]; }
          else if(dd<6&&n>0.88) c=[96,84,70]; }
        if(t===2){ const rb=hash2(wx>>2,wy>>2), rs=hash2(wx>>1,wy>>1), p=((q*5+r*3)&3)<2?PAL.o1:PAL.o2;   // scree: grey or brown rubble over the whole hex
          c=[c[0]-30,c[1]-30,c[2]-26]; if(rb>0.4) c=rs>0.75?p[1]:rs>0.3?p[0]:p[2]; }
        if(t===5){ const crest=Math.sin(wx*0.42+wy*0.21);                                  // dunes: pale sand with ripples
          c=crest>0.6?[250,232,186]:crest<-0.55?[200,166,110]:[232,206,152]; }
      }
      let R0=c[0],G0=c[1],B0=c[2];
      const h=hl.get(q*10007+r);
      if(h){ const a=h.a; R0=R0*(1-a)+h.c[0]*a; G0=G0*(1-a)+h.c[1]*a; B0=B0*(1-a)+h.c[2]*a; }
      if(hv!==null&&q*10007+r===hv){ R0+=26; G0+=26; B0+=26; }
      const edge=(x>0&&(qBuf[i-1]!==q||rBuf[i-1]!==r))||(y>0&&(qBuf[i-W]!==q||rBuf[i-W]!==r));
      if(edge){ if(h&&h.sel){R0=255;G0=255;B0=255;} else {R0*=.62;G0*=.62;B0*=.66;} }
      const dist=hexDist(q-ar,r-arr);
      if(dist>5){ const f=Math.min(1,(dist-5)/4.5), lv=Math.floor(f*4+b)/4;
        R0=R0*(1-lv)+PAL.fog[0]*lv; G0=G0*(1-lv)+PAL.fog[1]*lv; B0=B0*(1-lv)+PAL.fog[2]*lv; }
      const k=i*4; d[k]=R0; d[k+1]=G0; d[k+2]=B0; d[k+3]=255;
    } }
  ctx.putImageData(img,0,0);
}
// Ships, seen from above with the bow up (art experiment: drafts from art/sketches). Lembo: racing catamaran. Hulk: tank hull. Trem: winged hub hull
// with battened sails. Toma: an old-world manta ray. They hover over the dune sea (shadow + glow).
// A = player colour, S = sail in the faction's colours, F = faction stripe.
const SHIP_ART={"SKIFF": ["..o...o..", ".oAo.oAo.", "oEAo.oAEo", "oAAoooAAo", "oAAmmmAAo", "oAAAcASAo", "oAASSSAAo", "oASAAAAAo", "oAAAAAAAo", "oAAmmmAAo", "oAAoooAAo", "oAAo.oAAo", ".oo...oo."], "HAULER": [".......oo.......", "......ommo......", "....ooAmmAoo....", "...oEAAmmAAEo...", "...oAAAmmAAAo...", ".K.oAAAmmAAAo.K.", ".K.ommmmmmmmo.K.", ".K.oAAmmmmAAo.K.", ".K.oAAmmmmAAo.K.", ".K.oAAAAAAAAo.K.", ".K.oAAAAAAAAo.K.", ".KoAmmmmmmmmAoK.", ".K.oAAAAAAAAo.K.", ".K.oAASAAAAAo.K.", ".K.oAAASSAAAo.K.", ".K.oAAAAAAAAo.K.", ".K.ommmmmmmmo.K.", ".K.oAAAAAAAAo.K.", "...oAAAAAAAAo...", "....oAAAAAAo....", ".....oAAAAo.....", "......oooo......"], "DREAD": ["........oggo........", "........ommo........", "........ommo........", ".KK.....ommo.....KK.", ".oAo....ommo....oAo.", "..oAoo.oommoo.ooAo..", "...oAAoEwwwwEoAAo...", "....ooAwSSSSrAoo....", "......owwwwwwo......", "......owmmmmwo......", "......owmmmmwo......", "......owmmmmwo......", "......owSSSSro......", "....ooAwwwwwwAoo....", "...oAAowwwwwwoAAo...", "..oAoo.oooooo.ooAo..", ".oAo............oAo.", ".KK..............KK.", "....................", "...................."], "RELIC": ["...oo...oo...", "...oAo.oAo...", "....oAoAo....", "..ooAGGGAoo..", ".oAAGFFFGAAo.", "oAAsAGGGAsAAo", "oAssAAAAAssAo", ".oo.oAAAo.oo.", ".....oAo.....", "......o......", "......o......", "......g......"]};
// Side views for the ship choice (bow to the right).
const SHIP_SIDE={"SKIFF": ["............oSro....................", "............oSro....................", "............oSSo....................", "............oSSo....................", "............oSSro...................", ".............oSSro..................", ".............oSSro..................", ".............oSSro..................", ".............oSSro..................", ".............oSSro..................", "..............oSSro.................", "..............oSSro.................", "..............oSSro.................", "..............oSSro.................", "..............oSSro.................", "...............oSSro................", "...............oSSro................", "............ooooSSro................", "...........oAcccSSrAo...............", "......ooooooAAAASSrAoooooooo........", ".ooo.ommmmmmmmmmmmmmmmmmmmmmo.......", "oAAAoooooooooooooooooooooooooooo....", ".oAAAAAAFFFAFFFAFFFAFFFAFAAExEAAoo..", "..osssssFssFFssFFssFFssFFssssssssso.", "...omoooooooooooooooooooomoooooooo..", "..ommmmo..............ooomooo.......", "...oooo..............ommmmmmmo......", "y.y.y.y...............ooooooo.......", "....................................", "...................................."], "HAULER": ["........................o.............", ".......................odoooooo.......", ".......................odrrrrrro......", ".......................odSSSSSo....o..", ".......................odrrrrrro..omo.", "....................oooodSSSSSSo.odmo.", "................oooommxodrrrrro.odomo.", ".........ooooooommmmoooodSSSSSSodoomo.", "........ommmmmmmoooo...odoooooodo.omo.", "........ommmmmmo.......odo...odo..oxo.", "........ommmmmmo..o....odo..odo....o..", ".........oooooooooAooooodooodo........", "........oomAAAAAAAmAAdAAAAmoo.........", "......ooAAmAAAAAAAmAAmAAAAmAAoo.......", ".....oAAAAmAAAAAAAmAAdAAAAmAExEo......", "....oAAAAAmAAAAAAAmAAmAAAAmAAAAAo.....", "....oAAAAAmAAAAAAAmAAdAAAAmAAAAAo.....", "...oAAAAFFFAFFFAFFFAFFFAFFFAFAAAAo....", "....oAAAFAmFFAAFFAmFFdAFFAmFFAAAo.....", "....osssssmsssssssmssmssssmssssso.....", ".....ossssmsssssssmssdssssmsssso......", "......oossmsssssssmssmssssmssoo.......", "........oomsssssssmssdssssmoo.........", ".......omooooooooosooooooooomo........", "......KKKKKKKKKKKKKKKKKKKKKKKKK.......", "......................................", "......................................", "......................................"], "DREAD": ["......................................", "..............oo......................", ".............oSro.....................", ".............oSro.....................", ".............oSSo....oo...............", ".............oSSro..oSro..............", ".............oSSro..oSro..............", "..............oSSro.oSSo..............", "..............oSSro.oSSro.............", "..............oSSro..oSSro............", "..............oSSrmoooSSro............", "..............oSSrmmmoSSro..oooooo....", "..............ommmmmmmoooooommmmmxo...", "............oooommmmmooommmmoooooo....", "...........owFFFwFFFwFFFwwoo..........", "...........owFwwFFwwFFwwwwooo.........", "...........owwwwwwwwwwExEwgggoo.......", ".........oooAAAAAAAAAAAAAAgggggo......", "........oAAAooooooooooooooAAAoo.......", ".....oooAooo..............oooAooo.....", "....oAAAo....................oAAAo....", "..ooAooo......................oooAoo..", ".oAAo............................oAAo.", ".KKKKKKKK.....................KKKKKKKK", "......................................", "......................................"], "RELIC": ["......oooooo..........", "....ooAAAAAAoo........", "..ooAAAGGGAAAAoo....oo", ".oAAAsAGFGAAsAAAoooAAo", "oAAAAssAGAAssAAAAAAAAo", ".ooAAAAAAAAAAAAAAAoo.o", "...oooAAAAAAAAAooo....", "o.....ooooooooo.......", ".oGo......m...........", "..oGGo..KKKKKK.K......", "..........g...........", "......kkkkkkkkkk......", "..y........y.......y.."]};
const STACKS={};   // smokestack pixels (x,y) in the map sprites (the new hulls have none)
const SAILS={MACHINE:["#9a4a24"],HEART:["#d8402c","#2f9fb0","#e8b830"],WIND:["#ecdcb4"]};
const shipSprites={};
function shade(hex,amt){ const n=parseInt(hex.slice(1),16); const f=v=>Math.max(0,Math.min(255,Math.round(v*(1+amt)))); return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`; }
function artColors(color,fac,frame){
  const fc=(FACTIONS[fac]||{color:"#c0a070"}).color;
  return {o:"#120e18",A:color,s:shade(color,-0.45),c:"#7fe8ff",m:"#8a909c",d:"#5a3a24",w:"#a8865a",t:"#3a3028",
    F:fc,g:frame?"#ffd890":"#c08a40",G:frame?"#e0ffff":"#a0f0ff",k:"rgba(40,22,10,.35)",y:"#e8d0a0",
    K:"#5a5a66",x:"#2a2622",z:"rgba(96,90,96,.8)",E:"#efe4c8"};   // E: the eye painted on the bow
}
function sailColor(fac,y){ const c=SAILS[fac]||["#d8c8a0"]; return c[Math.floor(y/2)%c.length]; }
function paintArt(x,art,map,fac,ox=0,oy=0,scale=1){
  art.forEach((row,yy)=>[...row].forEach((ch,xx)=>{
    let col=map[ch];
    if(ch==="S") col=sailColor(fac,yy); else if(ch==="r") col=shade(sailColor(fac,yy),-0.4);
    if(col){ x.fillStyle=col; x.fillRect(ox+xx*scale,oy+yy*scale,scale,scale); }
  }));
}
function shipSprite(cls,color,fac,frame){
  cls=SHIP_ART[cls]?cls:"SKIFF";
  const k=cls+color+fac+frame; if(shipSprites[k]) return shipSprites[k];
  const art=SHIP_ART[cls], c=document.createElement("canvas"); c.width=art[0].length; c.height=art.length;
  const x=c.getContext("2d"); paintArt(x,art,artColors(color,fac,frame),fac);
  // hover shadow: the same silhouette, dark and transparent
  const sh=document.createElement("canvas"); sh.width=c.width; sh.height=c.height; const y=sh.getContext("2d");
  y.drawImage(c,0,0); y.globalCompositeOperation="source-in"; y.fillStyle="rgba(30,16,6,.45)"; y.fillRect(0,0,sh.width,sh.height);
  c.shadow=sh;
  return shipSprites[k]=c;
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
    for(const [px,py] of (STACKS[sh.cls]||[])) if(Math.random()<0.06&&!reduceMotion()){
      const lx=px-sw/2, ly=py-sh2/2, [wx,wy]=hexPx(p.q,p.r);
      parts.push({x:wx+lx*Math.cos(ang)-ly*Math.sin(ang),y:wy+lx*Math.sin(ang)+ly*Math.cos(ang),vx:.12+Math.random()*.2,vy:-.22,l:40,c:Math.random()<.5?"#6a6466":"#4a4448"}); }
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
  if(o&&o.hp>0&&!window.ROUND_WINDOW){                // (a round window draws its own marker on the rim)
    const op=shipPos(o), [x,y]=toScreen(op.q,op.r);
    if(x<6||x>W-6||y<6||y>H-6){
      const cx=W/2,cy=H/2,a=Math.atan2(y-cy,x-cx);
      const k=Math.min((W/2-12)/Math.abs(Math.cos(a)||1e-6),(H/2-12)/Math.abs(Math.sin(a)||1e-6));
      const px=cx+Math.cos(a)*k, py=cy+Math.sin(a)*k;
      ctx.save(); ctx.translate(Math.round(px),Math.round(py)); ctx.rotate(a);
      ctx.fillStyle=P_COLORS[o.pid-1]; ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(-4,-5); ctx.lineTo(-4,5); ctx.fill(); ctx.restore();
      ctx.font='8px "Press Start 2P"'; ctx.fillStyle=P_COLORS[o.pid-1];
      const dtx=`P${o.pid} ${hexDist(o.q-fs.q,o.r-fs.r)}`, tw=ctx.measureText(dtx).width;
      ctx.fillText(dtx,Math.max(2,Math.min(W-tw-2,Math.round(px-Math.cos(a)*14-tw/2))),Math.max(10,Math.min(H-3,Math.round(py-Math.sin(a)*14+4))));
    }
  }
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
      if(G.st==="nav_pick"&&showHints()){ const op=allNavOptions(s).find(x=>x.q===q&&x.r===r); if(op) t=`SPEED ${op.speed} · TURN ${op.side>0?"+":""}${op.side} · DC ${op.dc}`; }
      if(!t){ const sh=G.ships.find(x=>x.hp>0&&x.q===q&&x.r===r); if(sh&&sh!==s){ const ai=arcInfo(s,sh); t=`P${sh.pid} · ${hexDist(q-s.q,r-s.r)} HEX · ${ai?"IN ARC, RANGE "+ai.range:rockBlocks(s,sh)?"ROCK BLOCKS THE SHOT":"OUT OF ARC"}`; } }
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
  }
  const seatChip=G&&MODE.mode==="online"&&MODE.seat!==null?`<span class="turnchip" style="color:${P_COLORS[MODE.seat]}">YOU ARE P${MODE.seat+1}</span>`:"";
  return `<div class="top"><div class="logo">TETHYS<small>DESERT DRIFTER · THE ROAD TO EUROPA</small></div>${track}${seatChip}</div>`;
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
  [/salvages a wreck|strips a wreck/,"salvage-wreck","Stripping a wreck"],[/^Repaired|spends a spare part/,"lembo-repair","Repairs on the sand"],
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
function momentPlate(){
  const has=k=>HAS_PLATES&&PLATES[k];
  if(G.st==="draft") return DRAFT_PLATES[draftStage()];
  if(G.st==="over"){                                                       // the end: away toward the horizon, or the wreck
    const me=MODE.mode==="ai"?(1-AI_SEAT)+1:MODE.mode==="online"?(MODE.seat||0)+1:G.winner;
    return G.winner&&G.winner===me?["event-victory","Away toward the horizon"]:["event-lost","A ship is lost"]; }
  for(const l of G.log) for(const [re,k,alt] of MOMENTS){ const m=l.t.match(re); if(!m) continue;
    if(k==="order"){ const c=CREW.find(x=>x.name===m[1]); if(!c) continue;   // a crew order: only the first time in the game
      const total=G.ships.reduce((a,s)=>a+s.crew.filter(x=>x.key===c.key).reduce((b,x)=>b+(x.n||0),0),0), pre="Order: "+c.name+" —";
      const rank=G.log.slice(0,G.log.indexOf(l)+1).filter(x=>x.t.startsWith(pre)).length;   // lines of this order from here on
      if(rank===total&&has("order-"+c.key)) return ["order-"+c.key,`${c.name}: ${c.order}`]; continue; }
    if(k==="nat"){ const n=NAT[m[1]]; return m[2]==="20"?[n[0],n[1]]:[n[2],n[3]]; }
    if(k==="turn"){ const s=S(G), ex=s.relic&&G.exits?G.exits[s.pid-1]:null;   // only the gate, when the carrier is near it
      if(ex&&hexDist(ex.q-s.q,ex.r-s.r)<=5) return ["moment-gate","The gate ahead"]; continue; }
    if(has(k)) return [k,alt]; }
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
    const x=c.getContext("2d"), R0=17, map=c.dataset.map, keep=[G.seed,G.cfg?G.cfg.map:"WASTE"];
    setTerrain(G.seed,map); x.fillStyle="#140d08"; x.fillRect(0,0,c.width,c.height);
    for(let q=-R0;q<=R0;q++) for(let r=-R0;r<=R0;r++){ if(hexDist(q,r)>R0) continue;
      const px=Math.round(c.width/2+q*1.5*1.6), py=Math.round(c.height/2+(q/2+r)*1.75*1.6), t=terrain(q,r);
      x.fillStyle=t===0?((q+r)&1?"#c4a470":"#b89660"):t===4?"#7a5a40":t===2?"#8a7060":t===5?"#e0c48a":t===1?"#4a5060":"#8a4a2a"; x.fillRect(px-1,py-1,3,3); }
    for(const [q,r,col] of [[0,5,P_COLORS[0]],[0,-5,P_COLORS[1]]]){ x.fillStyle=col; x.fillRect(Math.round(c.width/2+q*2.4)-2,Math.round(c.height/2+r*2.8)-2,4,4); }
    setTerrain(keep[0],keep[1]);
  });
}
function setupBody(pi){
  const m=UI.pickMap||"WASTE", md=UI.pickMode||"DUEL";
  return `<div class="prompt" style="color:${P_COLORS[pi]}">PLAYER 1: CHOOSE THE BATTLEFIELD<span class="sub">Pick a map and a game mode. Then choose your ship. Player 2 will pick the weather.</span></div>
    <div class="classes facs">${Object.entries(MAPS).map(([k,mp])=>`<button class="cls ${m===k?"picked":""}" data-ui="selmap" data-v="${k}" id="sel-map-${k}" aria-pressed="${m===k}">
      <canvas class="mapimg" width="110" height="110" data-map="${k}" aria-hidden="true"></canvas><span class="nm">${mp.name.toUpperCase()}</span><span>${esc(mp.text)}</span></button>`).join("")}</div>
    <div class="classes">${[["DUEL","Duel","Last ship flying wins."],["RELIC","Gilt Fleece","Capture the flag: grab the relic in the middle and bring it to your own exit. The carrier gets −1 engine, and a hit from a shot knocks the relic loose. Or sink the other ship."]].map(([k,n,t])=>`<button class="cls ${md===k?"picked":""}" data-ui="selmode" data-v="${k}" id="sel-mode-${k}" aria-pressed="${md===k}"><span class="nm">${n.toUpperCase()}</span><span>${t}</span></button>`).join("")}</div>
    <div class="btnrow"><button class="go" data-m="SET:${m}:${md}" id="m-confirm-setup">Confirm: ${MAPS[m].name}, ${md==="RELIC"?"Gilt Fleece":"Duel"} ▸</button></div>`;
}
function weatherBody(pi){
  const st=UI.pickStorm||"CALM";
  return `<div class="prompt" style="color:${P_COLORS[pi]}">PLAYER 2: CHOOSE THE WEATHER<span class="sub">Player 1 chose ${MAPS[G.cfg.map].name}, ${G.cfg.mode==="RELIC"?"Gilt Fleece":"Duel"}. You decide whether a storm rises. Then choose your ship.</span></div>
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
    <div class="prompt">FACTION<span class="sub">Each crew member of your faction adds +${KINDRED_HULL} hull. Mirdun won't sail the Toma; Yol won't sail the Trem.</span></div>
    <div class="classes facs">${Object.entries(FACTIONS).map(([k,f])=>`<button class="cls fac ${fa===k?"picked":""} ${cl&&!shipAllowed(cl,k)?"taken":""}" style="--fc:${f.color}" data-ui="selfac" data-v="${k}" id="sel-${k}" aria-pressed="${fa===k}" ${cl&&!shipAllowed(cl,k)?"disabled":""}>
      <span class="nm" style="color:${f.color}">${f.name.toUpperCase()}<em>${esc(f.long.toUpperCase())}</em></span><span>${esc(f.perk)}</span><span class="dim">“${esc(f.creed)}”</span>
      <span class="dim">Crew: ${CREW.filter(c=>c.f===k).map(c=>c.name).join(", ")}</span></button>`).join("")}</div>
    <div class="btnrow">${cl&&fa&&shipAllowed(cl,fa)?`<button class="go" data-m="C:${cl}:${fa}" id="m-confirm-ship">Confirm: ${CLASSES[cl].name} of the ${FACTIONS[fa].name} ▸</button>`:`<button class="go" disabled>Choose a ship and a faction</button>`}${undo}</div>`;
  } else {
    const slots=crewSlots(s), pk=(UI.pickCrew||[]).filter(k=>CREW_BY[k]).slice(0,slots);
    const kin=pk.filter(k=>CREW_BY[k].f===s.fac).length;
    body=`<div class="prompt" style="color:${P_COLORS[pi]}">PLAYER ${s.pid}: CHOOSE YOUR CREW<span class="sub">Pick ${slots} crew (${pk.length}/${slots} chosen), at most one captain, and only a captain of your own faction. Your ${CLASSES[s.cls].name} sails with the ${FACTIONS[s.fac].name}: each of their crew adds +${KINDRED_HULL} hull (now ${kin}). Both players may take the same people.</span></div>
    ${Object.entries(FACTIONS).map(([fk,f])=>`<div class="facgroup" style="--fc:${f.color}"><div class="fachead">${f.name.toUpperCase()} <span class="dim">· ${esc(f.long)}${fk===s.fac?" · YOUR FACTION":""}</span></div>
      <div class="cards">${CREW.filter(c=>c.f===fk).map(c=>{ const on=pk.includes(c.key), capt=isCapt(c.key)&&(c.f!==s.fac||pk.some(k=>k!==c.key&&isCapt(k))), full=!on&&(pk.length>=slots||capt);
      return `<button class="card ${on?"picked":""} ${full?"taken":""}" style="--st:${ST_COLOR[c.st]}" data-ui="selcrew" data-v="${c.key}" id="sel-${c.key}" ${full?"disabled":""} aria-pressed="${on}">
      ${faceCanvas(c.key)}<div class="nm">${on?"✓ ":""}${c.name}<em>${c.role.toUpperCase()} · ${c.st}${c.capt?" · CAPTAIN":""}</em></div>
      <div class="full2"><span class="k">PASSIVE</span><span>${esc(c.passive)}</span><span class="k">ORDER · ${esc(c.order.toUpperCase())}${c.epic?` · <span style="color:var(--any)">EPIC: ${c.epic==="HIT"?"AFTER A HIT":"AFTER A STABLE DRIFT"}</span>`:""}</span><span>${esc(c.text)}</span></div></button>`; }).join("")}</div></div>`).join("")}
    <div class="btnrow">${pk.length===slots?`<button class="go" data-m="CREW:${pk.join(",")}" id="m-confirm-crew">Sail with ${pk.map(k=>CREW_BY[k].name).join(", ")} ▸</button>`:`<button class="go" disabled>Choose ${slots-pk.length} more</button>`}<button data-ui="randpick" id="btn-rand">Fill randomly</button>${pk.length?`<button data-ui="clearcrew" id="btn-clear">Clear</button>`:""}${undo}</div>`;
  }
  app.innerHTML=header()+`<section class="full" style="border-color:${P_COLORS[pi]}">${storyHTML()}${body}
    ${G.cfg?`<div class="picks"><div class="dim">${MAPS[G.cfg.map].name} · ${G.cfg.mode==="RELIC"?"Gilt Fleece":"Duel"}${G.cfg.storm===null?"":G.cfg.storm?" · storm":" · calm"}</div></div>`:""}
    <div class="picks">${G.ships.map(sh=>`<div style="color:${P_COLORS[sh.pid-1]}">P${sh.pid}: ${sh.cls?CLASSES[sh.cls].name:"—"} ${facChip(sh.fac)} · ${sh.crew.map(c=>CREW_BY[c.key].name).join(", ")||"no crew yet"}</div>`).join("")}</div></section>`;
  paintFaces(); paintShips(); paintMaps();
  const st=draftStage()+actor(G); if(UI.draftAt!==st){ UI.draftAt=st; window.scrollTo(0,0); }
}
function storyHTML(){
  // the whole chronicle (newest first); older lines scroll. Only the newest line is announced to screen readers.
  const [now,...old]=G.story, [pk,palt]=HAS_PLATES?momentPlate():[null,""];
  return `<div class="story ${pk?"withplate":""}" id="story">${pk?plateImg(pk,palt,"plate moment"):""}<h4>THE CHRONICLE</h4><p aria-live="polite">${esc(now||"")}</p>${old.length?`<div class="story-old" tabindex="0" aria-label="Earlier in the chronicle">${old.map(t=>`<p class="old">${esc(t)}</p>`).join("")}</div>`:""}</div>`;
}
function paintStory(){ const el=document.getElementById("story"); if(el) el.outerHTML=storyHTML(); }
function shipCard(s){
  const active=s===S(G)&&G.st!=="over", cap=energyCap(s), used=energyUsed(s), pct=s.hp/s.maxHp, c=CLASSES[s.cls];
  const flags=[]; if(s.evasive) flags.push(["EVASIVE",""]); if(s.jamW) flags.push(["WEAPONS JAMMED −2","red"]); if(s.lostPhase) flags.push([`FIRE: NO ${s.lostPhase}`,"red"]); if(s.surge) flags.push([`SURGE +${s.surge}`,""]); if(s.autoBoost) flags.push(["AFTERBURN",""]);
  if(active&&s.f.hit&&s.fac==="MACHINE") flags.push(["HIT: EPIC ORDERS READY",""]); if(active&&s.f.drift&&s.fac==="HEART") flags.push(["STABLE DRIFT: +1, EPIC ORDERS READY",""]); if(s.tailwind) flags.push(["TAILWIND",""]); if(s.brace) flags.push(["BRACED",""]); if(s.storm) flags.push(["SANDSTORM −2","red"]);
  if(active&&G.phase==="ATK"&&s.f.locked) flags.push(["LOCKED",""]); if(active&&s.f.debuff) flags.push([`AIM ${s.f.debuff}`,"red"]); if(active&&s.f.aimHit) flags.push(["AIM +4",""]); if(s.f&&s.f.drift&&!active) flags.push(["DRIFTING · −2 TO HIT",""]);
  if(pct<R.HP_FAIL&&s.hp>0) flags.push(["HULL CRITICAL −1","red"]);
  if(s.relic) flags.push(["CARRIES THE RELIC · −1 ENGINE",""]); if(s.momentum) flags.push([`NATURAL 20: +${s.momentum}`,""]);
  if(shutDown(s)) flags.push(["SHUT DOWN · GLIDE ONLY","red"]);
  if(s.allHands) flags.push(["ALL HANDS",""]); if(s.ram) flags.push(["RAM!",""]);
  const up=Object.entries(s.upg||{}).filter(([k,v])=>v).map(([k])=>k==="hull"?"+2 HULL":"+1 "+k.toUpperCase()); if(up.length) flags.push(["FORGED: "+up.join(", "),""]);
  const sysCell=([k,lab,dk])=>`<div class="stat"><span>${lab}</span>${s.sys[k]<0?"OFF":"+"+s.sys[k]}${s.dmg[dk]?` <span class="hurt" style="display:inline;font-family:var(--f-txt);font-size:18px">−${s.dmg[dk]}</span>`:""}</div>`;
  const canAct=active&&myTurn()&&!UI.busy, L=canAct?legal(G):[];
  const crew=s.crew.map((cm,i)=>{
    const d=CREW_BY[cm.key], block=orderBlock(G,s,cm), stt=cm.stun?["STUNNED","bad"]:cm.rest>0?(cm.used===G.turn?["ORDER GIVEN","dim"]:[`REST ${cm.rest}`,"dim"]):["READY","ok"];
    const mineShip=active&&(MODE.mode==="local"||s.pid-1===MODE.seat), forge=L.filter(m=>m.startsWith(`O:${i+1}:`)), usable=L.includes("O:"+(i+1))||forge.length>0;
    return `<div class="cm ${cm.stun?"stun":""} ${usable?"usable":""}" style="--st:${ST_COLOR[d.st]}">${faceCanvas(cm.key)}
      <div><div class="nm">${d.name} <em>${d.st}</em></div><div class="tx">${esc(d.passive)}<br><b>${esc(d.order)}${d.epic?" (epic)":""}:</b> ${esc(d.text)}</div>
      ${mineShip&&!usable&&block&&!UI.busy?`<div class="why">${esc(block)}</div>`:""}
      ${forge.length?`<div class="btnrow forge">${forge.map(m=>{ const k=m.split(":")[2]; return `<button data-m="${m}" id="m-forge-${k}" title="Spend 1 part">${k==="HULL"?"+2 HULL":"+1 "+k}</button>`; }).join("")}</div>`:""}</div>
      <div><div class="stt ${stt[1]}">${stt[0]}</div>${active&&(MODE.mode==="local"||s.pid-1===MODE.seat)&&!forge.length?`<button data-m="O:${i+1}" id="m-O-${s.pid}-${i+1}" ${usable?"":"disabled"} title="${esc(block||"Give order")}">${usable?"Give order":"Order"}</button>`:""}</div></div>`;
  }).join("");
  return `<section class="ship ${active?"active":""} ${s.hp<=0?"dead":""}" style="--c:${P_COLORS[s.pid-1]}">
    <h3><span class="shiphead">${shipCanvas(s.cls,s.pid,s.fac)}P${s.pid} · ${c?c.name.toUpperCase():""}${MODE.mode!=="local"&&MODE.seat===s.pid-1?" (YOU)":""}${MODE.mode==="ai"&&s.pid-1===AI_SEAT?" (COMPUTER)":""}</span><span>${s.hp}/${s.maxHp}</span></h3>
    <div class="flags">${facChip(s.fac)}<span class="flag" style="background:transparent;color:var(--dim)">${s.fac?esc(FACTIONS[s.fac].perk):""}${kindred(s)?` · KINDRED ${kindred(s)}`:""}</span></div>
    <div class="bar"><i class="${pct<HP_LOW?"lo":""}" style="width:${pct*100}%"></i></div>
    <div class="stats"><div class="stat"><span>ENERGY</span>${used}/${cap}</div><div class="stat"><span>AC</span>${R.BASE_AC+(c.ac||0)}</div><div class="stat"><span>PARTS</span>${s.parts}/${R.MAX_PARTS}</div><div class="stat"><span>HEAD</span>${DIR_NAMES[s.o]}</div>
    ${SYS.map(sysCell).join("")}</div>
    ${flags.length?`<div class="flags">${flags.map(f=>`<span class="flag ${f[1]}">${f[0]}</span>`).join("")}</div>`:""}
    <div class="crew">${crew}</div></section>`;
}
function diceInner(){
  if(UI.rolling) return `<div class="die ${UI.rolling.sides!==20?"d6":""} rolling">${UI.rolling.shown}</div><div class="formula">Rolling d${UI.rolling.sides}…</div>`;
  const r=UI.shown||G.roll; if(!r) return `<div class="die" style="opacity:.25">20</div><div class="formula dim">No roll yet this turn.</div>`;
  let body;
  if(r.auto) body=`<b>${r.label}</b><br><span class="ok">AUTO-SUCCESS</span> <span class="dim">(Afterburn)</span>`;
  else {
    const m=(r.mods||[]).map(x=>` ${x[0]>0?"+":"−"}${Math.abs(x[0])} <span class="dim">${x[1]}</span>`).join("");
    const res=r.dmg?`<span class="bad">${r.total} damage</span>`:r.heal?`<span class="ok">+${r.total} hull</span>`:`${r.total} vs ${r.vs} → <span class="${r.ok?"ok":"bad"}">${r.ok?"SUCCESS":"FAIL"}</span>`;
    body=`<b>P${r.pid} ${r.label}</b>${r.nat===20?' <span class="ok">NATURAL 20!</span>':r.nat===1?' <span class="bad">NATURAL 1!</span>':""}<br>${r.die}${m} = ${res}`;
  }
  return `<div class="die ${r.sides!==20?"d6":""}">${r.auto?"✓":r.die}</div><div class="formula">${body}</div>`;
}
function paintDice(){ const d=document.getElementById("dicebox"); if(d) d.innerHTML=diceInner(); }
function btn(m,label,cls="",L){ return `<button class="${cls}" data-m="${m}" id="m-${m.replace(/[^A-Za-z0-9+-]/g,"-")}" ${L.includes(m)?"":"disabled"}>${label}</button>`; }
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
      const can=L.length>0;
      rows.push(`<div class="btnrow"><span class="lab">SPEED</span>${Array.from({length:reach(s)},(_,i)=>i+1).map(v=>`<button data-ui="speed" data-v="${v}" id="ui-speed-${v}" class="${UI.speed===v?"sel":""}" ${can&&sides(s).some(d=>navOption(s,v,d))?"":"disabled"}>${v}</button>`).join("")}</div>`);
      rows.push(`<div class="btnrow"><span class="lab">TURN</span>${sides(s).map(v=>`<button data-ui="side" data-v="${v}" id="ui-side-${v}" class="${UI.side===v?"sel":""}" ${can&&navOption(s,UI.speed,v)?"":"disabled"}>${v>0?"+":""}${v}</button>`).join("")}</div>`);
      const bm=o?`B:${o.speed}:${o.side>0?"+":""}${o.side}`:"B:none";
      rows.push(`<div class="btnrow">${btn(bm,o?(s.autoBoost?"Afterburn ▸":`Roll boost · DC ${o.dc}`):"No open course","nav",L)}${L.includes("PIVOT:L")?btn("PIVOT:L","Pivot left","",L)+btn("PIVOT:R","Pivot right","",L):""}${btn("END","Skip move","",L)}</div>`);
      if(L.includes("PIVOT:L")) sub="Rocks block every course. Pivot in place, or skip the move. (Or shut the engine down in ENG to glide.)";
      break; }
    case "nav_drift": p="NAVIGATION · HOLD THE DRIFT"; sub=`Roll DRIFT vs DC ${G.dc}. Success lets you set a new heading and allows lock-on this turn.`;
      rows.push(`<div class="btnrow">${btn("DRIFT",`Roll drift · DC ${G.dc}`,"nav",L)}</div>`); break;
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
      rows.push(`<div class="btnrow">${DEBUFFS.map(([k,l])=>btn("AIM:"+k,l,"atk",L)).join("")}</div>`); break;
    case "atk_dmg": p="COMBAT · HIT!"; rows.push(`<div class="btnrow">${btn("DMG","Roll damage · d6","atk",L)}</div>`); break;
    case "eng": { const cap=energyCap(s), used=energyUsed(s);
      p=`ENGINEERING · ENERGY ${used}/${cap}`; sub=shutDown(s)?"Systems shut down: glide only, no attacks, no orders, no bonuses. + on ENGINE restarts the ship.":"Power stays allocated between turns; each system moves by at most 1 per ENG phase. Heavy hull damage lowers the cap. − on an engine at 0 shuts every system down (glide only).";
      rows.push(`<div class="eng-grid">${SYS.map(([k,lab])=>{ const K={eng:"ENG",bst:"BST",dft:"DFT",wpn:"WPN"}[k];
        return `<span class="sys">${lab}</span>${btn("-"+K,"−","",L)}<span>${s.sys[k]<0?"OFF":"+"+s.sys[k]}${k==="eng"?' <span class="dim">(max 2)</span>':""}</span>${btn("+"+K,"+","eng",L)}`; }).join("")}</div>`);
      const fixes=L.filter(m=>m.startsWith("FIX:")).map(m=>btn(m,`Fix ${m.slice(4).toLowerCase()} (−${s.dmg[m.slice(4)]}) · 1 part`,"eng",L)).join("");
      if(fixes) rows.push(`<div class="btnrow"><span class="lab">CRIPPLED</span>${fixes}</div>`);
      rows.push(`<div class="btnrow">${btn("REP",`Repair hull · ${s.parts}/${R.MAX_PARTS} parts`,"eng",L)}${end()}</div>`); break; }
  }
  if(UI.busy) sub="…";
  const orders=L.filter(m=>m.startsWith("O:")).map(m=>{ const p=m.split(":"), c=s.crew[+p[1]-1], d=CREW_BY[c.key];
    return `<button class="ord" data-m="${m}" id="c-${m.replace(/:/g,"-")}" title="${esc(d.text)}">${d.name}: ${esc(d.order)}${p[2]?` ${p[2]==="HULL"?"+2 HULL":"+1 "+p[2]}`:""}</button>`; });
  if(orders.length) rows.push(`<div class="btnrow"><span class="lab">CREW ORDERS</span>${orders.join("")}</div>`);
  return `<div class="prompt">${p}${sub?`<span class="sub">${esc(sub)}</span>`:""}</div>${rows.join("")}`;
}
function recordHTML(){
  const ps=plies(G.seed,G.moves);
  return ps.map((p,i)=>`<div>${i+1}. <b style="color:${P_COLORS[p.who]}">P${p.who+1}</b> ${esc(plyText(p))}</div>`).reverse().join("");
}
function renderGame(){
  let overlay="";
  const s=S(G);
  if(G.st==="over"){
    const w=G.ships.find(x=>x.pid===G.winner), c=w?P_COLORS[w.pid-1]:"var(--bad)";
    overlay=`<div class="overlay"><div class="box ${MODE.mode==="online"&&UI.share?"wide":""}" style="--c:${c}"><h2>${w?`PLAYER ${w.pid} WINS`:"BOTH SHIPS LOST"}</h2>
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
      <li>It gives a crew order as soon as it is useful: PARRI's Double Tap after the first shot, EKTO's Battle Stations for a second shot, PANDRA's Surge only if a roll is still coming, KABBA's All Hands when someone is resting, THESSA's Ram! only when it can reach you (and then it rams), MAKAO at 3+ missing hull, NYAS's Brace when you are close, TALO forges weapons first.</li>
      <li>It targets you when you are in its arc, locks on, then fires as often as it may. Lock aim d6: 1–2 +4 to hit, 3–4 weapons, 5 speed, 6 crew.</li>
      <li>Engineering: below half hull it repairs while it has parts, then powers up WPN, BST, DFT (escaping: ENGINE, BST, DFT).</li>
      <li>Its dice come from the game seed, so the same game always plays out the same way. You can run it with real dice using these rules.</li></ul></details>
      <details class="help"><summary>Rules quick reference</summary><ul>
      <li>Lembo: hard to hit (+1 AC), speed 4. Hulk: 22 hull, 4 crew, flies like the Trem but never at speed 1, −1 AC. Trem: broadside arc along both sides; twin guns, every shot rolls to hit twice, each hit does half damage. Toma: hovers (slides sideways, wide turns cost no DC), fires all round at range 1–2, only 12 hull. One captain per crew, of your own faction.</li>
      <li>Natural 20: +3 to your next roll this turn. Natural 1: the roll fails and a mishap follows (d6): 1–2 turned around, 3–4 engine stall (a boost also overshoots 2×), 5 disaster on deck, 6 lucky second chance.</li>
      <li><b>Rock</b> (grey slate, brown mesa) blocks: courses must not cross it, and a failed boost bounces back off the first rock it hits (crash, 3 damage). <b>Scree</b> (loose rubble) and <b>dunes</b> (light sand stripes) can be flown over, but ending a move on them deals 2 (scree) or 1 (dunes) damage.</li>
      <li>Gilt Fleece: end a move on the relic to take it (carrier −1 engine); bring it to your own exit to win. A hit from a shot knocks it loose onto the sand.</li>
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
  document.getElementById("console").innerHTML=waiting?waitingPanel():G.st==="over"?`<div class="prompt">GAME OVER</div>`:`<div class="split"><div style="flex:2 1 320px;display:flex;flex-direction:column;gap:10px;min-width:0">${actionsHTML()}</div><div class="dice" id="dicebox">${diceInner()}</div></div>`;
  document.getElementById("log").innerHTML=G.log.slice(0,40).map(l=>{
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
    case "randpick": { const s=G.ships[actor(G)], pk=[...(UI.pickCrew||[])], rest=CREW.map(c=>c.key).filter(k=>!pk.includes(k)).sort(()=>Math.random()-.5);
      for(const k of rest){ if(pk.length>=crewSlots(s)) break; if(isCapt(k)&&(CREW_BY[k].f!==s.fac||pk.some(isCapt))) continue; pk.push(k); }
      UI.pickCrew=pk; break; }
    case "clearcrew": UI.pickCrew=[]; break;
    case "begin": UI.handoff=false; break;
    case "speed": UI.speed=+v; fixNavSide(); break;
    case "side": UI.side=+v; break;
    case "heading": UI.heading=+v; break;
    case "selcls": UI.pickCls=v; break;
    case "selmap": UI.pickMap=v; break;
    case "selmode": UI.pickMode=v; break;
    case "selstorm": UI.pickStorm=v; break;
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
