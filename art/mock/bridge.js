// MOCK: "the bridge of a desert U-boat". Loaded after ui.js; overrides the map and ship look and adds the room.
// Map = the desert seen through an oval porthole, the edges lost in pixel fog. Ships in the players' colours, ink outlines.
(function(){
const RAMP=[[20,13,8],[46,32,21],[74,52,33],[106,76,46],[142,102,60],[181,135,80],[214,176,118],[236,214,172],[246,236,214]];
const rp=i=>RAMP[Math.max(0,Math.min(8,i))];
// the window: round or hexagonal (flat top, like the hexes); e = squared distance from the centre, 1 at the rim
const WIN="round"; window.ROUND_WINDOW=true;
function winE(x,y){ const dx=Math.abs(x+.5-W/2), dy=Math.abs(y+.5-H/2), h=H/2;
  const m=WIN==="hex"?Math.max(dy/h,(dx*SQ3/2+dy/2)/h):Math.hypot(dx,dy)/h; return m*m; }
drawTerrain=function(cs){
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
  const isRock=t=>t===1||t===3;
  for(let y=0;y<H;y++){ const wy=Math.floor(y+oy);
    for(let x=0;x<W;x++){
      const i=y*W+x, q=qBuf[i], r=rBuf[i], wx=Math.floor(x+ox);
      const t=terrain(q,r), b=BAYER[(wy&3)*4+(wx&3)], n=hash2(wx,wy), [hx,hy]=hexPx(q,r), dx=wx-hx, dy=wy-hy;
      let k=7;                                                         // paper
      if(n>0.97) k=6;                                                  // sand grain
      const rockAt=(ax,ay)=>{ if(ax<0||ay<0||ax>=W||ay>=H) return isRock(terrain(q,r)); const j=ay*W+ax; return isRock(terrain(qBuf[j],rBuf[j])); };
      if(isRock(t)){                                                   // rock masses: lit upper rim, hatched body, dark lower rim
        if(!rockAt(x-2,y-3)) k=6;
        else if(!rockAt(x+2,y+3)) k=((wx+wy)&1)?1:2;
        else { k=4;
          if(t===1&&((wx+wy)%3===0)) k=2;                              // slate: diagonal hatching
          if(t===1&&((wx-wy+999)%4===0)&&n>0.3) k=2;                   //        crossed in places
          if(t===3&&(wy%3===0)) k=2;                                   // mesa: layered strata
          if(t===3&&n>0.85) k=3;
          const m=hash2(Math.floor(wx/5),Math.floor(wy/4)); if(m>0.82&&((wx+wy)%3)) k=5;   // cracks and lit facets
        }
      } else if(rockAt(x-3,y-4)&&((wx+wy)&1)) k=5;                       // the rock's shadow on the sand
      if(isRock(t)){} else if(t===2){                                                // scree: stipple
        const rb=hash2(wx>>1,wy>>1); if(rb>0.8) k=2; else if(rb>0.62) k=4; else if(n>0.8) k=5;
      } else if(t===5){                                                // dunes: curved ink strokes
        const crest=Math.sin(wx*0.42+wy*0.21+Math.sin(wy*0.15)*1.2);
        if(crest>0.86) k=4; else if(crest<-0.55&&b<0.5) k=6; else if(crest>0.55&&b<0.35) k=6;
      } else if(t===4){                                                // ruins: an old letter and a broken arch
        const gl=GLYPHS[((q*7+r*13)%GLYPHS.length+GLYPHS.length)%GLYPHS.length], gx=Math.floor(dx)+9, gy=Math.floor(dy)+2;
        if(gx>=0&&gx<3&&gy>=0&&gy<5&&gl[gy][gx]==="#") k=3;
        const dd=Math.hypot(dx,dy);
        if(!looted.has(q+","+r)){ if(dd<5.5&&n>0.5) k=n>0.85?1:n>0.7?3:4; }
        else if(dd<5.5&&n>0.9) k=4;
      }
      let c=rp(k).slice();
      if(t===4&&!looted.has(q+","+r)&&Math.hypot(dx,dy)<3&&n>0.93) c=[168,84,44];   // a rust glint: salvage
      // rock outline in ink where rock meets open ground
      const edge=(x>0&&(qBuf[i-1]!==q||rBuf[i-1]!==r))||(y>0&&(qBuf[i-W]!==q||rBuf[i-W]!==r));
      const h=hl.get(q*10007+r);
      if(h){ const a=h.a*0.85; c=[c[0]*(1-a)+h.c[0]*a,c[1]*(1-a)+h.c[1]*a,c[2]*(1-a)+h.c[2]*a]; }
      if(hv!==null&&q*10007+r===hv) c=[c[0]+18,c[1]+14,c[2]+6];
      if(edge){
        const nq=x>0&&(qBuf[i-1]!==q||rBuf[i-1]!==r)?qBuf[i-1]:qBuf[i-W], nr=x>0&&(qBuf[i-1]!==q||rBuf[i-1]!==r)?rBuf[i-1]:rBuf[i-W];
        if(h&&h.sel) c=[40,24,12];
        else if(isRock(t)!==isRock(terrain(nq,nr))) c=rp(1).slice();     // ink contour
        else if(((wx+wy)&1)===0) c=[c[0]*.84,c[1]*.82,c[2]*.78];        // the hex grid, faint
      }
      const dist=hexDist(q-ar,r-arr), e=winE(x,y);
      const fv=dist>5?Math.min(1,(dist-5)/4.5):0, fe=Math.max(0,Math.min(1,(e-0.38)/0.5)), f=Math.max(fv*0.85,fe);
      if(f>0){ const bb=BAYER[((y>>1)&3)*4+((x>>1)&3)], lv=Math.min(1,Math.floor(f*5+bb)/5), fog=[22,15,8];
        c=[c[0]*(1-lv)+fog[0]*lv,c[1]*(1-lv)+fog[1]*lv,c[2]*(1-lv)+fog[2]*lv]; }
      const o=i*4; d[o]=c[0]; d[o+1]=c[1]; d[o+2]=c[2]; d[o+3]=255;
    } }
  ctx.putImageData(img,0,0);
};
artColors=function(color,fac,frame){
  return {o:"#140d08",A:color,s:shade(color,-0.45),c:"#f6ecd6",m:"#d6b076",d:"#2e2015",w:"#8e663c",t:"#140d08",
    F:shade(color,-0.25),g:frame?"#f0d8a0":"#b5874f",G:frame?"#f6ecd6":"#ecd6ac",k:"rgba(40,22,10,.35)",y:"#d6b076",
    K:"#2e2015",x:"#140d08",z:"rgba(46,32,21,.8)",E:"#f6ecd6"};
};
for(const k in shipSprites) delete shipSprites[k];
terrainKey="";

// ---- the room: hanging cables and parts from the ceiling, a hatch with light, voice pipes, pipes on the walls
function px(x,c,X,Y,w=1,h=1){ x.fillStyle=c; x.fillRect(X,Y,w,h); }
function drawCeiling(cv){
  const S=3, w=Math.ceil(window.innerWidth/S), h=34; cv.width=w; cv.height=h; const x=cv.getContext("2d");
  x.clearRect(0,0,w,h);
  for(let i=0;i<w;i++){ px(x,"#1a1208",i,0,1,5); px(x,i%40===0?"#0c0804":"#4a3820",i,5); px(x,"#0c0804",i,6); if(i%20===10) px(x,"#a07a40",i,2); }
  // hatch grate (right), where the light comes in
  const hx=Math.floor(w*0.86); px(x,"#0c0804",hx-14,0,30,7); for(let k=0;k<6;k++) px(x,"#ffe6a0",hx-12+k*5,1,3,4);
  // cables: sagging curves
  const cab=[[0.08,0.42,15,"#0c0804"],[0.18,0.6,20,"#5a2a1a"],[0.3,0.52,12,"#1f3a2a"],[0.47,0.74,22,"#0c0804"],[0.62,0.95,17,"#5a4428"],[0.7,0.83,10,"#5a2a1a"]];
  for(const [a,bb,sag,c] of cab){ const x0=a*w,x1=bb*w; for(let X=Math.floor(x0);X<=x1;X++){ const t=(X-x0)/(x1-x0); const Y=6+Math.round(4*sag*t*(1-t)); px(x,c,X,Y,1,2); } }
  // a circuit board on two wires
  let bx=Math.floor(w*0.38); px(x,"#0c0804",bx,7,1,12); px(x,"#0c0804",bx+14,7,1,10);
  px(x,"#123a22",bx-2,17,19,10); px(x,"#0c0804",bx-2,27,19,1); for(let k=0;k<4;k++) px(x,"#c8a040",bx+k*4,19+(k%2)*3,3,1); px(x,"#5a4428",bx+3,22,5,3); px(x,"#3dff7a",bx+12,19,1,1);
  // a caged lamp, glowing warm
  bx=Math.floor(w*0.56); px(x,"#0c0804",bx,7,1,14); px(x,"#5a4428",bx-3,21,7,2); px(x,"#ffd890",bx-2,23,5,4); px(x,"#5a4428",bx-3,23,1,5); px(x,"#5a4428",bx+3,23,1,5); px(x,"#5a4428",bx-3,27,7,1);
  // a valve wheel and a spare gear on a hook
  bx=Math.floor(w*0.72); px(x,"#0c0804",bx,7,1,8); for(let a=0;a<16;a++){ const X=bx+Math.round(Math.cos(a/16*6.283)*4), Y=19+Math.round(Math.sin(a/16*6.283)*4); px(x,"#8a3a22",X,Y); } px(x,"#8a3a22",bx-4,19,9,1); px(x,"#8a3a22",bx,15,1,9);
  bx=Math.floor(w*0.24); px(x,"#0c0804",bx,7,1,6); px(x,"#8a6a3a",bx-1,13,3,1);
  for(let a=0;a<12;a++){ const X=bx+Math.round(Math.cos(a/12*6.283)*3), Y=18+Math.round(Math.sin(a/12*6.283)*3); px(x,"#b5813f",X,Y,a%2?1:2,a%2?1:2); } px(x,"#1a1208",bx,18);
}
function setupRoom(){
  if(document.getElementById("ceiling")) return;
  const c=document.createElement("canvas"); c.id="ceiling";
  const l=document.createElement("div"); l.id="lightshaft"; l.setAttribute("aria-hidden","true");
  for(let i=0;i<22;i++){ const m=document.createElement("i"); m.style.left=(Math.random()*100)+"%"; m.style.top=(Math.random()*100)+"%"; m.style.animationDelay=(-Math.random()*14)+"s"; m.style.animationDuration=(10+Math.random()*10)+"s"; l.appendChild(m); }
  document.body.appendChild(l);

}
setupRoom();

// ---- the room (the user's drawing, in pixels): the map behind the porthole glass, live readouts on the drawn screens
const RM={w:560,h:313,cx:280.5,cy:152.5,r:100.5,
  mon:{sys:[107,114,141,149],dice:[119,160,141,189],hull:[421,96,448,122],radar:[427,146,447,166],energy:[458,144,478,166],parts:[422,177,443,194]},
  bulb:[392,31]};
const pc=(v,d)=>(v/d*100).toFixed(3)+"%";
const SYSC={eng:["E","#ffa030"],bst:["B","#40e0ff"],dft:["D","#60ff80"],wpn:["W","#ff4a3a"]};
const led=(on,c,cl="")=>`<i class="led ${cl}" style="--lc:${c}" data-on="${on?1:0}"></i>`;
function room(){
  const sc=document.querySelector(".screen"); if(!sc||!G||!G.ships) return;
  if(!sc.classList.contains("room")){
    sc.classList.add("room"); const app=document.getElementById("app"), main=app.querySelector(".main"); app.insertBefore(sc,main);
    const inn=document.createElement("div"); inn.className="roomin"; sc.insertBefore(inn,sc.firstChild);
    inn.appendChild(document.getElementById("map"));
    const cvs=document.getElementById("map"), d=RM.r*2;
    Object.assign(cvs.style,{top:pc(RM.cy-RM.r,RM.h),height:pc(d,RM.h),left:pc(RM.cx,RM.w)});
    inn.insertAdjacentHTML("beforeend",`<img class="roomimg" src="${ROOM_IMG}" alt="" aria-hidden="true">`+
      Object.entries(RM.mon).map(([k,[x0,y0,x1,y1]])=>`<div class="mon mon-${k}" id="mon-${k}" style="left:${pc(x0,RM.w)};top:${pc(y0,RM.h)};width:${pc(x1-x0,RM.w)};height:${pc(y1-y0,RM.h)}"></div>`).join("")+
      `<div class="bulb" id="bulb" style="left:${pc(RM.bulb[0],RM.w)};top:${pc(RM.bulb[1],RM.h)}"></div>`);
    inn.appendChild(document.getElementById("hud"));
  }
  // the command console sits on the drawn console under the porthole (desktop); on phones it stays below the room
  const con0=document.getElementById("console"), dock=window.matchMedia("(min-width:701px)").matches;
  if(con0){ if(dock&&con0.parentNode!==sc){ sc.appendChild(con0); } else if(!dock&&con0.parentNode===sc){ sc.after(con0); } }
  sc.style.marginBottom=dock&&con0?Math.max(0,con0.getBoundingClientRect().bottom-sc.getBoundingClientRect().bottom)+"px":"";
  const s=S(G)||G.ships[0], pct=Math.max(0,s.hp/s.maxHp), cap=energyCap(s), used=energyUsed(s), o=other(G,s);
  const set=(id,h)=>{ const e=document.getElementById(id); if(e&&e.innerHTML!==h) e.innerHTML=h; };
  set("mon-sys",SYS.map(([k,,dk])=>{ const v=s.sys[k], n=Math.round((s.dmg[dk]||0)/R.CRIPPLE);
    return `<div class="r"><b>${SYSC[k][0]}</b>${[1,2,3].map(j=>led(v>=j,SYSC[k][1])).join("")}${v<0?led(true,"#ff3a2a","blink"):""}${n?led(true,"#ff3a2a","fault"):""}</div>`; }).join(""));
  if(!document.getElementById("statusscreen")) sc.insertAdjacentHTML("afterend",`<section class="statusscreen" id="statusscreen" aria-label="Ship status"></section>`);
  const r=UI.shown||G.roll;
  set("mon-dice",r?`<div class="big">${r.auto?"✓":r.die}</div><div class="${r.ok===false?"bad":"ok"}">${r.dmg?"DMG":r.heal?"FIX":r.ok?"PASS":"FAIL"}</div>`:`<div class="big dim">--</div>`);
  set("mon-hull",`<div>HULL P${s.pid}</div><div class="tube ${pct<HP_LOW?"low":""}"><i style="width:${(pct*100).toFixed(0)}%"></i></div><div>${s.hp}/${s.maxHp}</div>`);
  let blip=""; if(o&&o.hp>0){ const [x1,y1]=hexPx(s.q,s.r),[x2,y2]=hexPx(o.q,o.r), a=Math.atan2(y2-y1,x2-x1), dd=Math.min(1,hexDist(o.q-s.q,o.r-s.r)/12)*42;
    blip=`<i class="blip" style="left:${(50+Math.cos(a)*dd).toFixed(1)}%;top:${(50+Math.sin(a)*dd).toFixed(1)}%;--bc:${P_COLORS[o.pid-1]}"></i>`; }
  set("mon-radar",`<div class="sweep"></div>${blip}`);
  set("mon-energy",`<div>PWR</div><div class="bars">${Array.from({length:Math.max(cap,2)},(_,j)=>`<i ${j<used?'data-on="1"':""} ${j>=cap?'class="over"':""}></i>`).join("")}</div>`);
  set("mon-parts",`<div>PARTS</div><div>${s.parts}/${R.MAX_PARTS}</div>`);
  const ids=["hull","sys","dice","radar","energy","parts"], lab={hull:"HULL",sys:"SYSTEMS",dice:"ROLL",radar:"RADAR",energy:"POWER",parts:"PARTS"};
  set("statusscreen",ids.map(k=>`<div class="ss ss-${k}"><span class="sl">${lab[k]}</span><div class="sv">${(document.getElementById("mon-"+k)||{}).innerHTML||""}</div></div>`).join(""));
  const alarm=(pct<R.HP_FAIL&&s.hp>0)||!!s.lostPhase||shutDown(s);
  const b=document.getElementById("bulb"); if(b) b.classList.toggle("alarm",alarm);
  // the camera feed in the console: the room that matters for the phase being planned
  const con=document.getElementById("console");
  if(con&&HAS_PLATES){ const waiting=MODE.mode==="online"&&!myTurn(), ph=G.phase;
    const k=waiting?"room-transmitter":ph==="ATK"?"room-rear":ph==="ENG"?"room-engines":"room-bridge";
    const cap2=waiting?"TRANSMITTER":ph==="ATK"?"REAR GUN":ph==="ENG"?"ENGINES":"BRIDGE";
    let f=con.querySelector(".feed"); if(!f){ con.insertAdjacentHTML("afterbegin",`<figure class="feed"><img alt=""><figcaption></figcaption></figure>`); f=con.querySelector(".feed"); }
    const im=f.querySelector("img"); if(im.dataset.k!==k){ im.dataset.k=k; im.src=PLATES[k]; f.querySelector("figcaption").textContent="CAM · "+cap2; } }
}
const _render=render; render=function(){ _render(); try{ room(); }catch(e){ console.error(e); } };
// the enemy marker: when the other ship is outside the glass, an arrow on its rim
const _frame=frame; frame=function(now){ _frame(now);
  if(!cv||!cv.isConnected||!G||UI.screen!=="game"||G.st==="draft") return;
  const fs=focusShip(), o=other(G,fs); if(!o||o.hp<=0) return;
  const p=shipPos(o), [x,y]=toScreen(p.q,p.r); if(winE(x,y)<0.72) return;
  const a=Math.atan2(y-H/2,x-W/2), r=H/2*0.8, px=W/2+Math.cos(a)*r, py=H/2+Math.sin(a)*r;
  ctx.save(); ctx.translate(Math.round(px),Math.round(py)); ctx.rotate(a);
  ctx.fillStyle="#140d08"; ctx.beginPath(); ctx.moveTo(8,0); ctx.lineTo(-5,-7); ctx.lineTo(-5,7); ctx.fill();
  ctx.fillStyle=P_COLORS[o.pid-1]; ctx.beginPath(); ctx.moveTo(6,0); ctx.lineTo(-4,-5); ctx.lineTo(-4,5); ctx.fill(); ctx.restore();
  ctx.font='8px "Press Start 2P"'; const tx=`P${o.pid} ${hexDist(o.q-fs.q,o.r-fs.r)}`, tw=ctx.measureText(tx).width;
  const lx=Math.round(px-Math.cos(a)*16-tw/2), ly=Math.round(py-Math.sin(a)*16+4);
  ctx.fillStyle="#140d08"; ctx.fillText(tx,lx+1,ly+1); ctx.fillStyle=P_COLORS[o.pid-1]; ctx.fillText(tx,lx,ly);
};
window.addEventListener("resize",()=>{ try{ room(); }catch(e){} });
render();
})();
