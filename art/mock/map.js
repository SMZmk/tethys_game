// MOCK: the map behind the porthole as a painted desert, and top-down hulls after the drawings.
// Sun from the upper left: mesas stand up (a lit top, a cliff face below it, a shadow cast to the lower right),
// dunes are shaded by their slope, scree is loose pebbles, wrecks are rusted ribs. The hex grid is only a faint trace.
(function(){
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
const PAD=12, EW=W+PAD*2, EH=H+PAD*2+E;
let tB=null;
// the sides: your ship glows green-cyan, the enemy pink-red (the same colours everywhere the players are marked)
const OWN="#3dffb4", FOE="#ff4d7d";
function sideColors(){ const me=MODE.mode==="ai"?(1-AI_SEAT):MODE.mode==="online"?(MODE.seat||0):0;
  P_COLORS[me]=OWN; P_COLORS[1-me]=FOE; }
sideColors();
function glowTiles(){
  if(!G||!G.ships||G.st==="draft") return;
  const pulse=reduceMotion()?0.5:(Math.sin(performance.now()/380)+1)/2;
  for(const s of G.ships){ if(s.hp<=0) continue;
    const p=shipPos(s), [x,y]=toScreen(p.q,p.r), col=P_COLORS[s.pid-1];
    ctx.save(); ctx.globalAlpha=0.22+pulse*0.1; ctx.fillStyle=col; hexPath(x,y,HS); ctx.fill();
    ctx.globalAlpha=0.9; ctx.strokeStyle=col; ctx.lineWidth=1; hexOutline(x,y,HS-1);
    ctx.globalAlpha=0.3+pulse*0.25; hexOutline(x,y,HS+1); ctx.globalAlpha=0.12+pulse*0.1; hexOutline(x,y,HS+2); ctx.restore(); }
}
function hexPath(x,y,s){ ctx.beginPath(); for(let i=0;i<6;i++){ const a=Math.PI/3*i, px=x+s*Math.cos(a), py=y+s*Math.sin(a); i?ctx.lineTo(px,py):ctx.moveTo(px,py);} ctx.closePath(); }
drawTerrain=function(cs){
  setTerrain(G.seed,G.cfg?G.cfg.map:"WASTE");
  const key=[G.seed,G.cfg&&G.cfg.map,cam.x.toFixed(2),cam.y.toFixed(2),hover&&hover.join(","),G.st,UI.speed,UI.side,UI.heading,G.moves.length,showHints(),cs.q.toFixed(2),cs.r.toFixed(2),G.looted.length].join("|");
  sideColors();
  if(key===terrainKey){ ctx.putImageData(img,0,0); glowTiles(); return; }
  terrainKey=key;
  if(!tB) tB=new Int8Array(EW*EH);
  const d=img.data, hl=highlights(), hv=hover&&showHints()?hover[0]*10007+hover[1]:null;
  const looted=new Set(G.looted), ox=cam.x-W/2, oy=cam.y-H/2, ar=Math.round(cs.q), arr=Math.round(cs.r);
  const hexAt=(wx,wy)=>{ const fq=(2/3*wx)/HS, fr=(-wx/3+SQ3/3*wy)/HS, fy=-fq-fr;
    let rx=Math.round(fq), ry=Math.round(fy), rz=Math.round(fr);
    const ex=Math.abs(rx-fq), ey=Math.abs(ry-fy), ez=Math.abs(rz-fr);
    if(ex>ey&&ex>ez) rx=-ry-rz; else if(ey>ez) ry=-rx-rz; else rz=-rx-ry; return [rx,rz]; };
  for(let y=-PAD;y<H+PAD+E;y++) for(let x=-PAD;x<W+PAD;x++){
    const wx=x+ox, wy=y+oy, i=(y+PAD)*EW+(x+PAD);
    if(x>=0&&x<W&&y>=0&&y<H){ const [q,r]=hexAt(wx,wy); qBuf[y*W+x]=q; rBuf[y*W+x]=r; }
    const jx=(vnoise(wx,wy,5)-.5)*3+(vnoise(wx+40,wy,13)-.5)*2.5, jy=(vnoise(wx,wy+70,5)-.5)*3+(vnoise(wx,wy+20,13)-.5)*2.5;
    const [q2,r2]=hexAt(wx+jx,wy+jy); tB[i]=terrain(q2,r2); }
  const T=(x,y)=>tB[(y+PAD)*EW+(x+PAD)];
  const rock=(x,y)=>{ if(x<-PAD||x>=W+PAD||y<-PAD||y>=H+PAD+E) return false; const t=T(x,y); return t===1||t===3; };
  // a mesa's top sits exactly on its hex; its cliff face drops onto the hex below it
  const top=(x,y)=>rock(x,y);
  const cliffK=(x,y)=>{ if(rock(x,y)) return 0; for(let k=1;k<=E;k++) if(rock(x,y-k)) return k; return 0; };
  const cliff=(x,y)=>cliffK(x,y)>0;
  for(let y=0;y<H;y++){ const wy=Math.floor(y+oy);
    for(let x=0;x<W;x++){
      const i=y*W+x, q=qBuf[i], r=rBuf[i], wx=Math.floor(x+ox), t=T(x,y);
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
      const h=hl.get(q*10007+r);
      if(h){ const a=h.a*0.75; R0=R0*(1-a)+h.c[0]*a; G0=G0*(1-a)+h.c[1]*a; B0=B0*(1-a)+h.c[2]*a; }
      if(hv!==null&&q*10007+r===hv){ R0+=20; G0+=16; B0+=8; }
      const edge=(x>0&&(qBuf[i-1]!==q||rBuf[i-1]!==r))||(y>0&&(qBuf[i-W]!==q||rBuf[i-W]!==r));
      if(edge){ if(h&&h.sel){R0=40;G0=24;B0=12;} else if(!top(x,y)&&((wx+wy)&1)===0){ R0*=.9;G0*=.88;B0*=.86; } }
      const dist=hexDist(q-ar,r-arr), e=winE(x,y);
      const fv=dist>5?Math.min(1,(dist-5)/4.5):0, fe=Math.max(0,Math.min(1,(e-0.38)/0.5)), f=Math.max(fv*0.85,fe);
      if(f>0){ const bb=BAYER[((y>>1)&3)*4+((x>>1)&3)], lv=Math.min(1,Math.floor(f*5+bb)/5);
        R0=R0*(1-lv)+22*lv; G0=G0*(1-lv)+15*lv; B0=B0*(1-lv)+8*lv; }
      const o=i*4; d[o]=R0; d[o+1]=G0; d[o+2]=B0; d[o+3]=255;
    } }
  ctx.putImageData(img,0,0); glowTiles();
};
// ---- the hulls, top-down, bow up, built from shapes and then pixelled: an ink outline all round, lit from the
// upper left, shaded to the lower right, a dark seam where one part sits on another.
// Keys: A hull (player colour), a hull seam, S sail (faction), r sail batten, F faction stripe, K runners and skids,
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
  RELIC:{w:19,h:17,parts:[["A",Po([[9.5,1],[13,4],[18.6,9.5],[13.5,11],[9.5,15],[5.5,11],[0.4,9.5],[6,4]])],["A",mir(19,Po([[6.2,4.2],[6.8,0.4],[8.6,2.6]]))],
    ["a",mir(19,Re(3,9.6,6,10.4))],["F",mir(19,Re(11.8,7.4,13.8,8.4))],["M",Re(9,13,10,17)],["g",El(9.5,7.5,3,3)],["G",El(9.5,7.5,1.8,1.8)]]}};
function hullRamp(k,color,fac,frame,y){
  const fc=(FACTIONS[fac]||{color:"#c0a070"}).color, sc=sailColor(fac,y);
  return ({A:["#c49a68","#8e6a44","#523a24"],a:["#523a24","#523a24","#3a2818"],
    S:[shade(sc,0.25),sc,shade(sc,-0.35)],r:[shade(sc,-0.35),shade(sc,-0.35),shade(sc,-0.5)],F:[shade(fc,0.2),fc,shade(fc,-0.35)],
    K:["#5a4226","#3a2a18","#22180c"],w:["#b08850","#8e663c","#5a4024"],m:["#d0b07a","#a88452","#6a5030"],M:["#6a5030","#4a3620","#2e2015"],
    c:[frame?"#f0fff8":"#c8f4e4","#8ad8c0","#4a8a78"],G:[frame?"#ffffff":"#e0ffff",frame?"#e0ffff":"#a0f0ff","#60d8f0"],g:["#40c8e0","#2a90a8","#1a6070"],
    x:["#2e2015","#2e2015","#2e2015"]})[k];
}
shipSprite=function(cls,color,fac,frame){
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
};
artColors=function(color,fac,frame){
  const fc=(FACTIONS[fac]||{color:"#c0a070"}).color;
  return {o:"#140d08",A:color,h:shade(color,0.35),a:shade(color,-0.4),s:shade(color,-0.45),F:fc,m:"#a88452",M:"#5a4226",x:"#2e2015",
    c:frame?"#d8fff0":"#a8e8d0",w:"#8e663c",K:"#3a2a18",G:frame?"#e0ffff":"#a0f0ff",g:"#40c8e0",E:"#f6ecd6",d:"#2e2015",t:"#140d08",
    y:"#d6b076",k:"rgba(40,22,10,.35)",z:"rgba(46,32,21,.8)"};
};
for(const k in shipSprites) delete shipSprites[k];
terrainKey="";
// a sand wake behind a ship while it moves
const _frame2=frame; frame=function(now){ _frame2(now);
  if(!G||!G.ships||UI.screen!=="game"||G.st==="draft"||reduceMotion()) return;
  for(const s of G.ships){ const d=disp[s.pid]; if(!d||!d.anim||Math.random()<0.4) continue;
    const p=shipPos(s), [x,y]=hexPx(p.q,p.r), a=s.o*Math.PI/3;
    parts.push({x:x-Math.sin(a)*8+(Math.random()-.5)*6,y:y+Math.cos(a)*8+(Math.random()-.5)*6,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,l:26+Math.random()*20,c:Math.random()<.5?"#e8d6ac":"#c8a878"}); }
};
render();
})();
