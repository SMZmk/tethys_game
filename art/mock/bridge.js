// MOCK: "the bridge of a desert U-boat". Loaded after ui.js; overrides the map and ship look and adds the room.
// Map = an ink-and-sepia chart on the plotting table. Ships = ink-outlined sepia models with a player-colour pennant.
(function(){
const RAMP=[[20,13,8],[46,32,21],[74,52,33],[106,76,46],[142,102,60],[181,135,80],[214,176,118],[236,214,172],[246,236,214]];
const rp=i=>RAMP[Math.max(0,Math.min(8,i))];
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
      if(n>0.965) k=6; else if(n<0.012) k=5;                           // grain and foxing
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
        else if(((wx+wy)&1)===0) c=[c[0]*.86,c[1]*.84,c[2]*.8];          // a faint pencil grid
      }
      const dist=hexDist(q-ar,r-arr);
      if(dist>5){ const f=Math.min(1,(dist-5)/4.5), lv=Math.floor(f*4+b)/4, e=rp(3);   // beyond sight the chart is old and burnt
        c=[c[0]*(1-lv*.8)+e[0]*lv*.8,c[1]*(1-lv*.8)+e[1]*lv*.8,c[2]*(1-lv*.8)+e[2]*lv*.8]; }
      // the shaft of desert light from the hatch, falling across the table
      const u=x*0.55+y-W*0.55; if(u>-40&&u<40){ const s=(1-Math.abs(u)/40)*0.16; c=[c[0]+(255-c[0])*s,c[1]+(226-c[1])*s,c[2]+(160-c[2])*s*0.6]; }
      const o=i*4; d[o]=c[0]; d[o+1]=c[1]; d[o+2]=c[2]; d[o+3]=255;
    } }
  ctx.putImageData(img,0,0);
};
artColors=function(color,fac,frame){
  return {o:"#140d08",A:"#6a4c2e",s:"#2e2015",c:"#b5874f",m:"#d6b076",d:"#2e2015",w:"#8e663c",t:"#140d08",
    F:color,g:frame?"#f0d8a0":"#b5874f",G:frame?"#f6ecd6":"#ecd6ac",k:"rgba(40,22,10,.35)",y:"#d6b076",
    K:"#2e2015",x:"#140d08",z:"rgba(46,32,21,.8)",E:"#f6ecd6"};
};
for(const k in shipSprites) delete shipSprites[k];
terrainKey="";

// ---- the room: hanging cables and parts from the ceiling, a hatch with light, voice pipes, pipes on the walls
function px(x,c,X,Y,w=1,h=1){ x.fillStyle=c; x.fillRect(X,Y,w,h); }
function drawCeiling(cv){
  const S=3, w=Math.ceil(window.innerWidth/S), h=34; cv.width=w; cv.height=h; const x=cv.getContext("2d");
  x.clearRect(0,0,w,h);
  for(let i=0;i<w;i++){ px(x,"#14171a",i,0,1,5); px(x,i%40===0?"#0a0c0e":"#2a2f35",i,5); px(x,"#0a0c0e",i,6); if(i%20===10) px(x,"#5a6068",i,2); }
  // hatch grate (right), where the light comes in
  const hx=Math.floor(w*0.86); px(x,"#0a0c0e",hx-14,0,30,7); for(let k=0;k<6;k++) px(x,"#ffe6a0",hx-12+k*5,1,3,4);
  // cables: sagging curves
  const cab=[[0.08,0.42,15,"#0e0f10"],[0.18,0.6,20,"#5a2a1a"],[0.3,0.52,12,"#1f3a2a"],[0.47,0.74,22,"#0e0f10"],[0.62,0.95,17,"#3a3f46"],[0.7,0.83,10,"#5a2a1a"]];
  for(const [a,bb,sag,c] of cab){ const x0=a*w,x1=bb*w; for(let X=Math.floor(x0);X<=x1;X++){ const t=(X-x0)/(x1-x0); const Y=6+Math.round(4*sag*t*(1-t)); px(x,c,X,Y,1,2); } }
  // a circuit board on two wires
  let bx=Math.floor(w*0.38); px(x,"#0e0f10",bx,7,1,12); px(x,"#0e0f10",bx+14,7,1,10);
  px(x,"#123a22",bx-2,17,19,10); px(x,"#0e0f10",bx-2,27,19,1); for(let k=0;k<4;k++) px(x,"#c8a040",bx+k*4,19+(k%2)*3,3,1); px(x,"#3a3f46",bx+3,22,5,3); px(x,"#3dff7a",bx+12,19,1,1);
  // a caged lamp, glowing warm
  bx=Math.floor(w*0.56); px(x,"#0e0f10",bx,7,1,14); px(x,"#3a3f46",bx-3,21,7,2); px(x,"#ffd890",bx-2,23,5,4); px(x,"#3a3f46",bx-3,23,1,5); px(x,"#3a3f46",bx+3,23,1,5); px(x,"#3a3f46",bx-3,27,7,1);
  // a valve wheel and a spare gear on a hook
  bx=Math.floor(w*0.72); px(x,"#0e0f10",bx,7,1,8); for(let a=0;a<16;a++){ const X=bx+Math.round(Math.cos(a/16*6.283)*4), Y=19+Math.round(Math.sin(a/16*6.283)*4); px(x,"#8a3a22",X,Y); } px(x,"#8a3a22",bx-4,19,9,1); px(x,"#8a3a22",bx,15,1,9);
  bx=Math.floor(w*0.24); px(x,"#0e0f10",bx,7,1,6); px(x,"#6a7078",bx-1,13,3,1);
  for(let a=0;a<12;a++){ const X=bx+Math.round(Math.cos(a/12*6.283)*3), Y=18+Math.round(Math.sin(a/12*6.283)*3); px(x,"#b5813f",X,Y,a%2?1:2,a%2?1:2); } px(x,"#14171a",bx,18);
}
function setupRoom(){
  if(document.getElementById("ceiling")) return;
  const c=document.createElement("canvas"); c.id="ceiling"; c.setAttribute("aria-hidden","true"); document.body.prepend(c);
  const l=document.createElement("div"); l.id="lightshaft"; l.setAttribute("aria-hidden","true");
  for(let i=0;i<22;i++){ const m=document.createElement("i"); m.style.left=(Math.random()*100)+"%"; m.style.top=(Math.random()*100)+"%"; m.style.animationDelay=(-Math.random()*14)+"s"; m.style.animationDuration=(10+Math.random()*10)+"s"; l.appendChild(m); }
  document.body.appendChild(l);
  for(const side of ["l","r"]){ const p=document.createElement("div"); p.className="wallpipe "+side; p.setAttribute("aria-hidden","true"); document.body.appendChild(p); }
  drawCeiling(c); window.addEventListener("resize",()=>drawCeiling(c));
}
setupRoom();
})();
