// Reel engine: parameterized toy-3D scene templates + 2D composer (captions, callouts, labels, FX).
// API: window.__engine.init(timeline) -> {total, cues}; window.__engine.frame(T) draws into the composer canvas;
//      window.__engine.jpeg(T, q) -> dataURL.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const WIDE = typeof location !== 'undefined' && /[?&]wide=1/.test(location.search); const W = WIDE ? 1920 : 1080, H = WIDE ? 1080 : 1920;
const P = { green:'#7aa35e', dgreen:'#4f7d48', lgreen:'#9cc070', terra:'#c96a4b', dterra:'#9c4a33', beige:'#ead9bb', dbeige:'#d2b48c', sky:'#9fcbe8',
  wood:'#b37c50', dwood:'#7a5233', earth:'#b0583b', skin1:'#e2b48f', skin2:'#b8805a', skin3:'#8a5a3c', black:'#2a2320', metal:'#bdb8b0', yerba:'#8aa955' };

// ---------------- helpers ----------------
const matCache = new Map();
const matte = c => { if (!matCache.has(c)) matCache.set(c, new THREE.MeshStandardMaterial({ color:c, roughness:0.88, metalness:0 })); return matCache.get(c); };
const metalM = new THREE.MeshStandardMaterial({ color:P.metal, roughness:0.4, metalness:0.65 });
const steelM = new THREE.MeshStandardMaterial({ color:'#cfd3d8', roughness:0.3, metalness:0.75 });
function mesh(geo, mat, cast=true, receive=true){ const m=new THREE.Mesh(geo,mat); m.castShadow=cast; m.receiveShadow=receive; return m; }
function put(parent,obj,x=0,y=0,z=0){ obj.position.set(x,y,z); parent.add(obj); return obj; }
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const easeOut=t=>1-Math.pow(1-t,3);
const easeBack=t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};
const lerp=(a,b,t)=>a+(b-a)*t;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function sun(s,color,intensity,pos,half=6){ const l=new THREE.DirectionalLight(color,intensity); l.position.copy(pos); l.castShadow=true; l.shadow.mapSize.set(2048,2048);
  const c=l.shadow.camera; c.left=-half;c.right=half;c.top=half;c.bottom=-half;c.near=0.5;c.far=80; l.shadow.bias=-0.0004; l.shadow.normalBias=0.02; s.add(l); s.add(l.target); return l; }
function newScene(bg,near,far){ const s=new THREE.Scene(); s.background=new THREE.Color(bg); s.fog=new THREE.Fog(bg,near,far); return s; }
function newCam(fov){ return new THREE.PerspectiveCamera(fov,W/H,0.1,200); }
function ground(s,color,size=80){ const g=put(s,mesh(new THREE.PlaneGeometry(size,size),matte(color),false,true)); g.rotation.x=-Math.PI/2; return g; }
const lathe=(pts,mat,seg=48)=>mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),mat);

// ---------------- faces & emotions ----------------
const FACES=['neutral','smile','happy','surprised','sad','angry','proud','love','laugh','sip','outraged','bored','worried','disgusted','pain','confused'];
function makeFace(head,eyes,skin,opt={}){
  const z=opt.z??0.238, sc=opt.scale??1; const dark=matte('#3a1712'), browM=matte(opt.brow||'#2a1d18'), blushM=new THREE.MeshStandardMaterial({color:'#ff8f8f',roughness:1,transparent:true,opacity:0.55});
  const g=new THREE.Group(); head.add(g); g.scale.setScalar(sc);
  const m={};
  m.smile=put(g,mesh(new THREE.TorusGeometry(0.062,0.013,8,20,Math.PI),dark,false),0,-0.075,z); m.smile.rotation.set(-0.35,0,Math.PI);
  m.frown=put(g,mesh(new THREE.TorusGeometry(0.055,0.013,8,20,Math.PI),dark,false),0,-0.13,z-0.006); m.frown.rotation.set(-0.45,0,0);
  m.open=put(g,mesh(new THREE.CircleGeometry(0.072,24,Math.PI,Math.PI),new THREE.MeshStandardMaterial({color:'#5a1e1e',roughness:1,side:THREE.DoubleSide}),false),0,-0.07,z+0.008); m.open.rotation.x=-0.32;
  m.tongue=put(m.open,mesh(new THREE.CircleGeometry(0.035,16,Math.PI,Math.PI),new THREE.MeshStandardMaterial({color:'#e56b6b',roughness:1,side:THREE.DoubleSide}),false),0,-0.03,0.002);
  m.o=put(g,mesh(new THREE.CircleGeometry(0.04,20),new THREE.MeshStandardMaterial({color:'#5a1e1e',roughness:1,side:THREE.DoubleSide}),false),0,-0.105,z+0.004); m.o.rotation.x=opt.oTilt??-0.42; m.o.scale.y=1.35; if(opt.oScale) m.o.scale.set(opt.oScale,opt.oScale,1);
  m.flat=put(g,mesh(new THREE.BoxGeometry(0.085,0.014,0.01),dark,false),0,-0.1,z+0.002); m.flat.rotation.x=-0.4;
  const brows=[-1,1].map(sx=>{ const b=put(g,mesh(new THREE.BoxGeometry(0.085,0.018,0.02),browM,false),sx*0.09,0.125,z-0.012); b.userData.sx=sx; return b; });
  const blush=[-1,1].map(sx=>{ const b=put(g,mesh(new THREE.CircleGeometry(0.045,18),blushM,false),sx*0.15,-0.035,z-0.03); b.rotation.y=sx*0.55; return b; });
  let cur='smile';
  const api={ set(name){ cur=FACES.includes(name)?name:'smile'; Object.values(m).forEach(x=>{ if(x!==m.tongue) x.visible=false; });
      const mouth={neutral:'flat',smile:'smile',happy:'open',laugh:'open',surprised:'o',sad:'frown',angry:'flat',proud:'smile',love:'open',sip:'o',outraged:'o',bored:'flat',worried:'frown',disgusted:'frown',pain:'o',confused:'flat'}[cur]; m[mouth].visible=true; m.flat.rotation.z=cur==='confused'?0.3:0; m.frown.scale.setScalar(cur==='worried'?0.7:1);
      { const os=opt.oScale; if(cur==='outraged') m.o.scale.set(1.45,1.9,1); else if(cur==='pain') m.o.scale.set(1.9,1.0,1); else if(os) m.o.scale.set(os,os,1); else m.o.scale.set(1,1.35,1); }
      blush.forEach(b=>b.visible=['happy','proud','love','laugh'].includes(cur));
      brows.forEach(b=>{ const sx=b.userData.sx; b.position.y=0.125; b.rotation.z=0;
        if(cur==='surprised'){ b.position.y=0.165; b.rotation.z=sx*0.12; }
        if(cur==='sad'){ b.rotation.z=sx*0.35; b.position.y=0.13; }
        if(cur==='angry'){ b.rotation.z=-sx*0.4; b.position.y=0.11; }
        if(cur==='outraged'){ b.rotation.z=-sx*0.45; b.position.y=0.15; }
        if(cur==='bored'){ b.rotation.z=sx*0.06; b.position.y=0.098; }
        if(cur==='worried'){ b.rotation.z=sx*0.42; b.position.y=0.155; }
        if(cur==='disgusted'){ b.rotation.z=sx>0?-0.4:0.25; b.position.y=sx>0?0.108:0.15; }
        if(cur==='pain'){ b.rotation.z=-sx*0.5; b.position.y=0.118; }
        if(cur==='confused'){ b.rotation.z=sx>0?0.3:-0.15; b.position.y=sx>0?0.165:0.115; }
        if(cur==='happy'||cur==='laugh'||cur==='love'){ b.position.y=0.14; } });
      eyes.forEach(e=>{ e.scale.set(1,cur==='happy'||cur==='laugh'?0.45:1,1); e.scale.multiplyScalar(cur==='surprised'?1.35:cur==='outraged'?1.25:1); if(cur==='bored') e.scale.y=0.42; if(cur==='disgusted') e.scale.y=0.6; if(cur==='pain') e.scale.y=0.22; if(cur==='worried') e.scale.multiplyScalar(1.12); e.userData.sy=e.scale.y; }); },
    get(){ return cur; } };
  return api;
}
function applyAct(pp,act,t,u){
  const g=pp.g; if(g.userData.y0==null) g.userData.y0=g.position.y; const y0=g.userData.y0; g.position.y=y0; g.rotation.x=0;
  if(!act) return;
  if(act==='jump'){ g.position.y=y0+Math.abs(Math.sin(t*7))*0.22; pp.armR.rotation.x=pp.armL.rotation.x=-2.6+Math.sin(t*14)*0.2; }
  if(act==='cheer'){ pp.armR.rotation.x=-2.9+Math.sin(t*10)*0.25; pp.armL.rotation.x=-2.9+Math.cos(t*10)*0.25; pp.armR.rotation.z=0.4; pp.armL.rotation.z=-0.4; g.position.y=y0+Math.abs(Math.sin(t*5))*0.06; }
  if(act==='no'){ pp.head.rotation.y=Math.sin(t*11)*0.45; }
  if(act==='nod'){ pp.head.rotation.x=0.15+Math.sin(t*9)*0.2; }
  if(act==='shock'){ const k=clamp(u*6); g.rotation.x=-0.18*k; pp.armR.rotation.x=pp.armL.rotation.x=lerp(-0.1,-2.7,k); pp.armR.rotation.z=0.55*k; pp.armL.rotation.z=-0.55*k; }
  if(act==='laugh'){ g.position.y=y0+Math.abs(Math.sin(t*16))*0.03; pp.head.rotation.x=-0.15+Math.sin(t*16)*0.06; }
  if(act==='sigh'){ pp.head.rotation.x=0.35; pp.armR.rotation.x=pp.armL.rotation.x=-0.05; g.position.y=y0-0.03; }
  if(act==='wave'){ pp.armR.rotation.x=-2.7; pp.armR.rotation.z=0.3+Math.sin(t*12)*0.35; }
  if(act==='hug'){ pp.armR.rotation.x=pp.armL.rotation.x=-1.45; pp.armR.rotation.z=-0.5; pp.armL.rotation.z=0.5; }
}
// ---------------- props ----------------
function makePerson(o={}){
  const g=new THREE.Group();
  const skin=matte(o.skin||P.skin1), shirt=matte(o.shirt||P.terra), pants=matte(o.pants||P.dwood), hairM=matte(o.hairColor||P.black);
  const legs=[];
  for(const sx of [-1,1]){ const lp=put(g,new THREE.Group(),sx*0.12,0.42,0); put(lp,mesh(new THREE.CapsuleGeometry(0.1,0.3,4,10),pants),0,-0.17,0); legs.push(lp); }
  put(g,mesh(new THREE.CapsuleGeometry(0.28,0.36,6,18),shirt),0,0.82,0);
  const head=put(g,new THREE.Group(),0,1.38,0);
  head.add(mesh(new THREE.SphereGeometry(0.26,28,20),skin));
  const eyeM=matte('#1d1715');
  const eyes=[-1,1].map(sx=>put(head,mesh(new THREE.SphereGeometry(0.032,10,8),eyeM,false),sx*0.09,0.03,0.236));
  const face=makeFace(head,eyes,o.skin||P.skin1); face.set(o.face||'smile');
  const cap=len=>put(head,mesh(new THREE.SphereGeometry(0.278,28,16,0,Math.PI*2,0,len),hairM),0,0.015,0);
  switch(o.hair){
    case 'bob': cap(1.15); put(head,mesh(new THREE.SphereGeometry(0.282,28,16,Math.PI,Math.PI,0,2.25),hairM),0,0.01,-0.005); break;
    case 'curly': cap(1.05); for(let i=0;i<9;i++){const a=i/9*Math.PI*2; put(head,mesh(new THREE.SphereGeometry(0.095,12,10),hairM),Math.sin(a)*0.21,0.16+Math.cos(i)*0.02,Math.cos(a)*0.21-0.03);} put(head,mesh(new THREE.SphereGeometry(0.12,12,10),hairM),0,0.26,-0.02); break;
    case 'bun': cap(1.2); put(head,mesh(new THREE.SphereGeometry(0.115,14,12),hairM),0,0.2,-0.2); break;
    case 'none': break;
    default: cap(1.0);
  }
  const hatM=matte(o.hatColor||P.beige);
  if(o.hat==='hat'){ put(head,mesh(new THREE.CylinderGeometry(0.43,0.43,0.03,32),hatM),0,0.19,0); put(head,mesh(new THREE.CylinderGeometry(0.2,0.24,0.2,28),hatM),0,0.3,0); }
  if(o.hat==='cap'){ put(head,mesh(new THREE.SphereGeometry(0.285,28,14,0,Math.PI*2,0,1.1),hatM),0,0.03,0); const v=put(head,mesh(new THREE.BoxGeometry(0.3,0.025,0.2),hatM),0,0.14,0.27); v.rotation.x=0.15; }
  if(o.hat==='band'){ const b=put(head,mesh(new THREE.TorusGeometry(0.268,0.032,10,36),hatM),0,0.09,0); b.rotation.x=Math.PI/2; }
  if(o.glasses){ for(const sx of [-1,1]){ const r=put(head,mesh(new THREE.TorusGeometry(0.06,0.012,8,20),matte('#222')),sx*0.09,0.03,0.245); } }
  const arms=[];
  for(const sx of [-1,1]){ const piv=put(g,new THREE.Group(),sx*0.33,1.02,0); put(piv,mesh(new THREE.CapsuleGeometry(0.075,0.3,4,10),shirt),0,-0.2,0);
    const hand=put(piv,mesh(new THREE.SphereGeometry(0.085,12,10),skin),0,-0.42,0); piv.rotation.z=sx*0.1; arms.push({piv,hand}); }
  if(o.scale) g.scale.setScalar(o.scale);
  const api={g,head,face,armL:arms[0].piv,armR:arms[1].piv,handR:arms[1].hand,handL:arms[0].hand,legs,
    sit(seatY){ legs.forEach(l=>l.rotation.x=-Math.PI/2); g.position.y=seatY-0.42*(o.scale||1)+0.05; return api; },
    hold(mate,side='R'){ const piv=side==='R'?api.armR:api.armL; put(piv,mate,0,-0.5,0.02); api.held={mate,piv}; return api; },
    pose(armAngle){ api.armR.rotation.x=armAngle; if(api.held) api.held.mate.rotation.x=-api.held.piv.rotation.x; } };
  return api;
}
const PEOPLE=[
  {skin:P.skin1,shirt:P.terra,hair:'bob'}, {skin:P.skin2,shirt:P.sky,hair:'short',hat:'hat',hatColor:P.beige,scale:1.05},
  {skin:P.skin3,shirt:P.green,hair:'curly',hairColor:'#2b211c'}, {skin:P.skin1,shirt:P.beige,pants:P.dterra,hair:'bun',hairColor:'#6b4a32',scale:0.96},
  {skin:P.skin2,shirt:P.dterra,pants:'#4a3a32',hair:'short',hat:'cap',hatColor:P.dgreen,scale:1.02}, {skin:P.skin3,shirt:'#e0a458',hair:'bob',hairColor:'#3a2a20',glasses:true}
];

// Mate gourd types: calabaza | imperial | madera | acero | cuia | guampa ; returns {g, rimY, rimR, yerba}
function makeMate(type='calabaza', o={}){
  const g=new THREE.Group(); let rimY=0.76, rimR=0.28;
  const ds=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85,side:THREE.DoubleSide});
  if(type==='calabaza'||type==='imperial'){
    g.add(lathe([[0,0],[0.2,0.01],[0.33,0.08],[0.42,0.2],[0.45,0.34],[0.42,0.48],[0.35,0.6],[0.29,0.69],[0.28,0.76]],ds(type==='imperial'?'#5a3a28':P.terra)));
    if(type==='imperial'){ put(g,mesh(new THREE.CylinderGeometry(0.305,0.31,0.16,48,1,true),metalM),0,0.72,0); rimY=0.8; rimR=0.305;
      const base=put(g,mesh(new THREE.TorusGeometry(0.24,0.03,10,40),metalM),0,0.03,0); base.rotation.x=Math.PI/2; }
  } else if(type==='madera'){
    g.add(lathe([[0,0],[0.3,0],[0.35,0.06],[0.37,0.35],[0.35,0.6],[0.31,0.74]],ds('#c28a52'))); rimY=0.74; rimR=0.31;
    for(const [y,r] of [[0.22,0.372],[0.5,0.365]]){ const b=put(g,mesh(new THREE.TorusGeometry(r,0.015,8,40),matte('#7a4f2e')),0,y,0); b.rotation.x=Math.PI/2; }
  } else if(type==='acero'){
    g.add(lathe([[0,0],[0.31,0],[0.335,0.05],[0.34,0.7],[0.33,0.76]],new THREE.MeshStandardMaterial({color:'#cfd3d8',roughness:0.28,metalness:0.8,side:THREE.DoubleSide}))); rimR=0.33;
  } else if(type==='cuia'){
    g.add(lathe([[0,0],[0.18,0],[0.35,0.12],[0.5,0.35],[0.55,0.6],[0.52,0.85],[0.46,1.0]],ds('#7d6a3c'))); rimY=1.0; rimR=0.46;
  } else if(type==='guampa'){
    g.add(lathe([[0,0],[0.22,0],[0.235,0.4],[0.265,0.9],[0.28,1.05]],ds('#efe2c4'))); rimY=1.05; rimR=0.28;
    for(const [y,r] of [[0.18,0.235],[0.88,0.27]]){ const b=put(g,mesh(new THREE.TorusGeometry(r,0.03,10,40),matte('#6b3f22')),0,y,0); b.rotation.x=Math.PI/2; }
    const base=put(g,mesh(new THREE.TorusGeometry(0.22,0.025,10,40),metalM),0,0.02,0); base.rotation.x=Math.PI/2;
  }
  if(type!=='imperial'){ const rim=put(g,mesh(new THREE.TorusGeometry(rimR,0.03,12,48),type==='madera'?matte('#7a4f2e'):(type==='guampa'?matte('#6b3f22'):metalM)),0,rimY+0.005,0); rim.rotation.x=Math.PI/2; }
  // yerba surface (+ montañita slope)
  const yerba=new THREE.Group(); put(g,yerba,0,rimY-0.012,0);
  const yc=type==='cuia'?'#a9d36a':P.yerba;
  yerba.add(mesh(new THREE.CylinderGeometry(rimR-0.01,rimR-0.01,0.02,40),matte(yc)));
  if(o.mound!==false){ const m=put(yerba,mesh(new THREE.SphereGeometry(rimR*0.9,24,12,0,Math.PI*2,0,Math.PI/2),matte(yc)),-rimR*0.15,0,0); m.scale.y=type==='cuia'?0.55:0.35; }
  if(type==='guampa'||o.ice){ for(let i=0;i<4;i++){ const c=put(yerba,mesh(new THREE.BoxGeometry(0.11,0.11,0.11),new THREE.MeshStandardMaterial({color:'#dff3ff',roughness:0.15,transparent:true,opacity:0.75}),false),Math.cos(i*1.7)*0.12,0.07,Math.sin(i*1.7)*0.12); c.rotation.set(i,i*0.6,0); } }
  // bombilla
  if(o.bombilla!==false){ const b=put(g,new THREE.Group(),0.06,rimY*0.5,0.02); b.rotation.z=-0.2; b.rotation.x=0.08; const L=rimY*0.65+0.42;
    put(b,mesh(new THREE.CylinderGeometry(0.022,0.022,L,12),type==='acero'?steelM:metalM),0,L/2,0);
    const mp=put(b,mesh(new THREE.CylinderGeometry(0.03,0.026,0.06,12),metalM),0,L+0.02,0); mp.scale.x=1.5; g.userData.bombilla=b; }
  g.userData.yerba=yerba;
  let face=null; if(o.face){ const fh=put(g,new THREE.Group(),0,rimY*0.42,0); const fz=(type==='cuia'?0.5:type==='guampa'?0.25:type==='madera'||type==='acero'?0.36:0.445);
    const white=matte('#ffffff'), pupil=matte('#1d1715'); const eyes=[-1,1].map(sx=>{ const e=put(fh,mesh(new THREE.SphereGeometry(0.075,16,12),white,false),sx*0.13,0.08,fz-0.03); put(e,mesh(new THREE.SphereGeometry(0.042,12,10),pupil,false),0,0,0.05); return e; });
    face=makeFace(fh,eyes,null,{z:fz+0.01,scale:1.5,brow:'#3a2418'}); face.set(o.face); }
  g.userData.face=face;
  return {g,rimY,rimR,yerba,face};
}
function makeTermo(color='#2f3a3f'){
  const g=new THREE.Group(); const body=new THREE.MeshStandardMaterial({color,roughness:0.5,metalness:0.3});
  put(g,mesh(new THREE.CylinderGeometry(0.2,0.2,1.15,32),body),0,0.575,0);
  put(g,mesh(new THREE.CylinderGeometry(0.16,0.2,0.08,32),steelM),0,1.19,0);
  put(g,mesh(new THREE.CylinderGeometry(0.06,0.09,0.12,20),steelM),0,1.29,0);
  const cap=put(g,mesh(new THREE.CylinderGeometry(0.19,0.19,0.2,32),body),0,1.45,0); cap.visible=false; g.userData.cap=cap;
  put(g,mesh(new THREE.CylinderGeometry(0.205,0.205,0.06,32),steelM),0,0.03,0);
  return g;
}
function makeYerbaPack(color=P.dgreen){
  const g=new THREE.Group(); put(g,mesh(new THREE.BoxGeometry(0.5,0.75,0.3),matte(P.beige)),0,0.375,0);
  put(g,mesh(new THREE.BoxGeometry(0.515,0.22,0.315),matte(color)),0,0.4,0); put(g,mesh(new THREE.BoxGeometry(0.5,0.06,0.18),matte(P.dbeige)),0,0.78,0); return g;
}
function makeTree(r,x,z,s){ const g=new THREE.Group(); const h=(1.4+r()*1.8)*s; put(g,mesh(new THREE.CylinderGeometry(0.1*s,0.17*s,h,10),matte(P.dwood)),0,h/2,0);
  const cols=['#5f8f4a','#78a75a','#4f7d48','#8db866']; const n=1+Math.floor(r()*3);
  for(let i=0;i<n;i++){ const rad=(0.7+r()*0.6)*s; put(g,mesh(new THREE.SphereGeometry(rad,20,16),matte(cols[Math.floor(r()*cols.length)])),(r()-0.5)*0.8*s,h+rad*0.5+i*0.25*s,(r()-0.5)*0.6*s); }
  g.position.set(x,0,z); return g; }
function makeTruck(ghostMat){ const g=new THREE.Group(); const m=c=>ghostMat||matte(c); const sh=!ghostMat;
  put(g,mesh(new THREE.BoxGeometry(0.7,0.14,1.5),m('#4a3a32'),sh,sh),0,0.24,0); put(g,mesh(new THREE.BoxGeometry(0.76,0.6,0.5),m(P.terra),sh,sh),0,0.6,-0.5);
  put(g,mesh(new THREE.BoxGeometry(0.62,0.26,0.02),m(P.sky),false,false),0,0.72,-0.755); put(g,mesh(new THREE.BoxGeometry(0.8,0.68,0.95),m(P.beige),sh,sh),0,0.65,0.27);
  const wg=new THREE.CylinderGeometry(0.17,0.17,0.12,20); for(const x of [-0.38,0.38]) for(const z of [-0.48,0.45]){ const w=put(g,mesh(wg,m('#2c2622'),sh,sh),x,0.17,z); w.rotation.z=Math.PI/2; } return g; }
function steamSet(parent,n=8,base=V(0,0.8,0),spread=0.07){ const arr=[]; for(let i=0;i<n;i++){ const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:1,transparent:true,opacity:0,depthWrite:false}); const s=mesh(new THREE.SphereGeometry(1,14,10),m,false,false); parent.add(s); arr.push(s); }
  return t=>arr.forEach((s,i)=>{ const p=(t*0.42+i/n)%1; s.position.set(base.x+Math.sin(p*7+i)*spread,base.y+p*0.95,base.z+Math.cos(p*5+i)*spread*0.6); s.scale.setScalar(0.04+p*0.13); s.material.opacity=Math.sin(p*Math.PI)*0.38; }); }
function interior(s,o={}){ // warm room: table + wall + window
  s.add(new THREE.HemisphereLight('#fff3dd','#8a6a50',0.9)); sun(s,o.sun||'#ffd9a8',2.6,V(-3,5,3),3.5);
  const fill=new THREE.DirectionalLight('#cfe6ff',0.45); fill.position.set(3,2,4); s.add(fill);
  put(s,mesh(new THREE.BoxGeometry(8,0.3,6),matte(o.table||P.wood),false,true),0,-0.15,-0.6);
  put(s,mesh(new THREE.PlaneGeometry(16,10),matte(o.wall||'#e3cba4'),false,true),0,2,-3.4);
  const win=put(s,mesh(new THREE.PlaneGeometry(1.5,1.9),new THREE.MeshStandardMaterial({color:'#d5ecf8',emissive:'#bfe0f5',emissiveIntensity:0.9,roughness:1}),false,false),-1.15,1.9,-3.38);
  for(const [w,h,x,y] of [[1.6,0.07,0,0.97],[1.6,0.07,0,-0.97],[0.07,1.95,0.78,0],[0.07,1.95,-0.78,0],[0.05,1.9,0,0],[1.5,0.05,0,0]]) put(win,mesh(new THREE.BoxGeometry(w,h,0.04),matte(P.beige),false,false),x,y,0.02);
  put(s,mesh(new THREE.CylinderGeometry(0.26,0.2,0.42,24),matte(P.terra)),-1.7,0.21,-1.9);
  for(const [x,y,z,r] of [[-1.7,0.62,-1.9,0.3],[-1.9,0.85,-1.95,0.24],[-1.5,0.8,-1.8,0.22]]) put(s,mesh(new THREE.SphereGeometry(r,18,14),matte(P.green)),x,y,z);
}
function camPath(cam,u,a,b,look){ const k=ease(u); cam.position.lerpVectors(a,b,k); cam.lookAt(look); }

// ---------------- templates ----------------
// Each returns {scene,camera,aperture,maxblur,update(u,t)->focusDist, labels?(), cues:[{u,type}]}
const T={};

// gourd: hero shot of one mate. p: mate, rec, steam, termo, pack, bg('kitchen'|'studio'|'outdoor'), move('pushin'|'orbit'|'pullout'), color
T.gourd=(p={})=>{
  const bg=p.bg||'kitchen'; const s=newScene(bg==='studio'?(p.color||'#e9d8bb'):bg==='outdoor'?'#cfe2c0':'#e6d3b4',6,18), cam=newCam(40); s.add(cam);
  if(bg==='kitchen') interior(s); else { s.add(new THREE.HemisphereLight('#fff3dd','#6a5a40',1.0)); sun(s,'#ffe0b0',2.4,V(-3,5,3),3.5); ground(s,bg==='outdoor'?P.green:(p.floor||'#d9c3a0'));
    if(bg==='outdoor'){ const r=rng(5); for(let i=0;i<14;i++) s.add(makeTree(r,(r()-0.5)*16,-4-r()*8,0.8)); } }
  const M=makeMate(p.mate||'calabaza',{face:p.face}); s.add(M.g); const scale=M.rimY>0.9?0.8:1; M.g.scale.setScalar(scale);
  let termo=null; if(p.termo){ termo=put(s,makeTermo(p.termoColor),1.15,0,-1.0); }
  if(p.pack) put(s,makeYerbaPack(),-1.1,0,-0.9).rotation.y=0.4;
  const steam=p.steam!==false&&p.mate!=='guampa'?steamSet(s,8,V(0.02,M.rimY*scale+0.04,0)):null;
  const center=V(0,0.55*scale+0.05,0);
  // REC frame
  const frame=new THREE.Group(); cam.add(frame); const fM=new THREE.MeshBasicMaterial({color:'#3f8cff',transparent:true,opacity:0,depthTest:false,toneMapped:false});
  const w=0.56,h=0.74,L=0.2,th=0.022;
  for(const sx of [-1,1]) for(const sy of [-1,1]){ put(frame,new THREE.Mesh(new THREE.PlaneGeometry(L,th),fM),sx*(w-L/2),sy*h,0); put(frame,new THREE.Mesh(new THREE.PlaneGeometry(th,L),fM),sx*w,sy*(h-L/2),0); }
  const recM=new THREE.MeshBasicMaterial({color:'#ff3b30',transparent:true,opacity:0,depthTest:false,toneMapped:false}); put(frame,new THREE.Mesh(new THREE.CircleGeometry(0.045,28),recM),-w+0.12,h-0.12,0);
  frame.traverse(o=>o.renderOrder=999); const tmp=new THREE.Vector3(); frame.visible=!!p.rec;
  const move=p.move||'pushin';
  return { scene:s, camera:cam, aperture:0.0032, maxblur:0.009, mates:[M], cues:p.rec?[{u:0.3,type:'beep'},{u:0.3,type:'shutter'}]:[],
    update(u,t){
      if(move==='orbit'){ const a=-0.5+u*1.0; cam.position.set(Math.sin(a)*3.6,1.3,Math.cos(a)*3.6); cam.lookAt(center); }
      else if(move==='pullout') camPath(cam,u,V(0.1,0.95,2.6),V(0.6,1.5,4.9),center);
      else camPath(cam,u,V(0.5,1.4,4.7),V(0.15,1.02,3.25),center);
      cam.updateMatrixWorld(); if(steam) steam(t);
      M.g.rotation.y=p.spin?t*0.6:0;
      if(p.rec){ tmp.copy(center); cam.worldToLocal(tmp); frame.position.copy(tmp); const a=clamp((u-0.28)/0.1); frame.scale.setScalar(1+0.35*(1-easeOut(a))); fM.opacity=a*0.95; recM.opacity=(a>0&&Math.floor(t*2.2)%2===0)?1:0; }
      return cam.position.distanceTo(center); } };
};

// prep: preparation steps. p: step('yerba'|'shake'|'tilt'|'water'|'cold'|'bombilla'|'stir'|'sugar'), mate
T.prep=(p={})=>{
  const s=newScene('#e6d3b4',6,18), cam=newCam(40); s.add(cam); interior(s);
  const step=p.step||'water'; const M=makeMate(p.mate||'calabaza',{bombilla:step!=='yerba'&&step!=='shake'&&step!=='tilt'&&step!=='bombilla'}); s.add(M.g);
  const termo=put(s,makeTermo(p.termoColor),0.95,0,-0.5); const pack=put(s,makeYerbaPack(),-1.0,0,-0.7); pack.rotation.y=0.35;
  const cues=[]; const center=V(0,0.5,0);
  // particles (yerba) / water stream
  const parts=[]; const pm=matte(P.yerba); for(let i=0;i<40;i++){ const b=mesh(new THREE.BoxGeometry(0.03,0.03,0.03),pm,false,false); b.visible=false; s.add(b); parts.push(b); }
  const waterM=new THREE.MeshStandardMaterial({color:step==='cold'?'#bfe6ff':'#e8f4ff',roughness:0.1,transparent:true,opacity:0.75});
  const stream=mesh(new THREE.CylinderGeometry(0.025,0.03,1,10),waterM,false,false); stream.visible=false; s.add(stream);
  const steam=step==='water'?steamSet(s,8,V(-0.05,0.82,0.05)):null;
  const wet=put(M.yerba,mesh(new THREE.CircleGeometry(0.1,24),matte('#4f6b33'),false,false),0.1,0.025,0); wet.rotation.x=-Math.PI/2; wet.visible=false;
  const hand=put(s,mesh(new THREE.SphereGeometry(0.2,18,14),matte(P.skin1)),0,2,0); hand.scale.set(1.2,0.5,1.2); hand.visible=false;
  const spoon=put(s,mesh(new THREE.CylinderGeometry(0.02,0.02,0.6,8),metalM),0,2,0); spoon.visible=false;
  const sugar=put(s,mesh(new THREE.CylinderGeometry(0.18,0.16,0.22,24),matte('#f4efe6')),-0.75,0.11,0.35);
  if(step==='yerba'){ M.yerba.scale.y=1; cues.push({u:0.1,type:'rustle'}); }
  if(step==='water'||step==='cold'){ cues.push({u:0.2,type:'pour'}); if(step==='water') cues.push({u:0.25,type:'hiss'}); }
  if(step==='shake'||step==='tilt') cues.push({u:0.2,type:'shake'});
  if(step==='bombilla') cues.push({u:0.6,type:'clink'});
  if(step==='stir') cues.push({u:0.3,type:'clink'},{u:0.55,type:'clink'});
  if(step==='sugar') cues.push({u:0.35,type:'rustle'});
  return { scene:s, camera:cam, aperture:0.003, maxblur:0.009, cues,
    update(u,t){
      camPath(cam,u,V(0.7,1.55,4.4),V(0.35,1.25,3.3),center);
      parts.forEach(b=>b.visible=false); stream.visible=false; hand.visible=false; spoon.visible=false; M.g.rotation.set(0,0,0); M.g.position.set(0,0,0);
      termo.position.set(0.95,0,-0.5); termo.rotation.set(0,0,0); pack.position.set(-1.0,0,-0.7); pack.rotation.set(0,0.35,0);
      if(step==='yerba'||step==='sugar'){ const src=step==='yerba'?pack:sugar; const k=ease(clamp(u/0.25));
        if(step==='yerba'){ pack.position.set(lerp(-1.0,-0.35,k),lerp(0,1.25,k),lerp(-0.7,0,k)); pack.rotation.set(0,0,lerp(0,-2.0,k)); }
        M.yerba.scale.y=1; M.yerba.position.y=lerp(M.rimY*0.45,M.rimY-0.012,clamp((u-0.2)/0.7));
        if(u>0.22&&u<0.92) parts.forEach((b,i)=>{ const q=(t*2.2+i/parts.length)%1; b.visible=true; b.position.set(step==='yerba'?-0.12+Math.sin(i)*0.04:-0.3+q*0.3, lerp(1.0,M.rimY,q), Math.cos(i*3)*0.04); b.rotation.set(i,t*3,i); b.material=step==='yerba'?pm:matte('#ffffff'); }); }
      if(step==='shake'||step==='tilt'){ hand.visible=u<0.75; hand.position.set(0,M.rimY+0.08,0); const sh=u<0.6?Math.sin(t*28)*0.08*(1-u/0.6):0; M.g.rotation.z=sh; M.g.position.x=sh*0.5; hand.position.x=sh*0.5;
        if(step==='tilt'||u>0.6){ const k=ease(clamp((u-0.6)/0.25)); M.g.rotation.z=lerp(0,0.6,k)*(k<1?Math.sin(k*Math.PI*0.5):1); if(u>0.85){ M.g.rotation.z=0.6*(1-ease(clamp((u-0.85)/0.15))); M.yerba.rotation.z=0.35*ease(clamp((u-0.85)/0.15)); } } }
      if(step==='water'||step==='cold'){ const k=ease(clamp(u/0.2)); termo.position.set(lerp(0.95,0.48,k),lerp(0,1.0,k),lerp(-0.5,0,k)); termo.rotation.z=lerp(0,1.9,k);
        if(u>0.18&&u<0.85){ stream.visible=true; const top=V(0.32,1.12,0), bot=V(0.12,M.rimY,0); stream.position.lerpVectors(top,bot,0.5); stream.scale.y=top.distanceTo(bot); stream.rotation.z=Math.atan2(top.x-bot.x,top.y-bot.y)*-1; }
        wet.visible=u>0.3; wet.scale.setScalar(0.5+clamp((u-0.3)*2)); if(steam) steam(t); }
      if(step==='bombilla'){ const b=M.g.userData.bombilla; }
      if(step==='stir'){ const bb=M.g.userData.bombilla; if(bb){ bb.rotation.z=-0.2+Math.sin(t*9)*0.25; bb.rotation.x=0.08+Math.cos(t*9)*0.25; } }
      return cam.position.distanceTo(center); } };
};
// bombilla insertion as its own step (needs bombilla object)
const _prep=T.prep; T.prep=(p={})=>{ const tpl=_prep(p); if(p.step!=='bombilla') return tpl;
  const b=new THREE.Group(); const L=0.92; put(b,mesh(new THREE.CylinderGeometry(0.022,0.022,L,12),metalM),0,L/2,0); const mp=put(b,mesh(new THREE.CylinderGeometry(0.03,0.026,0.06,12),metalM),0,L+0.02,0); mp.scale.x=1.5;
  const pal=put(b,mesh(new THREE.CylinderGeometry(0.07,0.07,0.02,20),metalM),0,0.02,0); pal.scale.set(1,1,0.6); tpl.scene.add(b);
  const up=tpl.update; tpl.update=(u,t)=>{ const d=up(u,t); const k=easeOut(clamp((u-0.2)/0.45)); b.position.set(0.08,lerp(1.6,0.34,k),0.02); b.rotation.z=-0.2; return d; }; return tpl; };

// ronda: people around a table/blanket passing one mate. p: people(3-6), time('evening'|'day'), setting('table'|'park'), mate, stop:index of person who says no
T.ronda=(p={})=>{
  const day=p.time==='day'||p.setting==='park'; const bg=day?'#cfe3ea':'#5b3e3e'; const s=newScene(bg,11,30), cam=newCam(45);
  s.add(new THREE.HemisphereLight(day?'#fff6e6':'#ffd2a0',day?'#6a8a50':'#3a2630',day?0.9:0.55)); sun(s,day?'#ffe8c0':'#ffa860',day?2.4:1.9,day?V(-4,8,3):V(5,4,2.5),6);
  const park=p.setting==='park';
  ground(s,park?P.green:'#c9a07c');
  const dashM=new THREE.MeshStandardMaterial({color:'#9fd3f2',emissive:'#7cc0ea',emissiveIntensity:0.6,roughness:1});
  const R0=2.7,N=40; if(p.ring!==false) for(let i=0;i<N;i++){ const a=(i+0.5)/N*Math.PI*2; const d=put(s,mesh(new THREE.BoxGeometry(0.06,0.012,2*Math.PI*R0/N*0.55),dashM,false,true),Math.sin(a)*R0,0.008,Math.cos(a)*R0); d.rotation.y=a+Math.PI/2; }
  let topY=0.78;
  if(park){ topY=0.05; const bl=put(s,mesh(new THREE.CylinderGeometry(1.25,1.25,0.03,40),matte(P.terra),false,true),0,0.015,0); const r=rng(9); for(let i=0;i<16;i++) s.add(makeTree(r,(r()-0.5)*22,-6-r()*10,0.9)); }
  else { put(s,mesh(new THREE.CylinderGeometry(1.15,1.15,0.08,48),matte(P.wood)),0,0.78,0); put(s,mesh(new THREE.CylinderGeometry(0.1,0.12,0.74,16),matte(P.dwood)),0,0.37,0);
    if(!day){ put(s,mesh(new THREE.ConeGeometry(0.45,0.32,32,1,true),new THREE.MeshStandardMaterial({color:P.terra,roughness:0.9,side:THREE.DoubleSide}),false,false),0,2.75,0);
      put(s,mesh(new THREE.SphereGeometry(0.1,16,12),new THREE.MeshStandardMaterial({color:'#fff3d6',emissive:'#ffd58a',emissiveIntensity:2.5}),false,false),0,2.6,0);
      put(s,mesh(new THREE.CylinderGeometry(0.01,0.01,3,6),matte(P.black),false,false),0,4.4,0); const lamp=new THREE.PointLight('#ffc27a',9,7,1.6); lamp.position.set(0,2.45,0); s.add(lamp); } }
  put(s,makeTermo(p.termoColor),0.35,topY,-0.3).scale.setScalar(0.5);
  const n=clamp(p.people||5,2,6), Rp=park?1.6:1.95, ang=i=>i/n*Math.PI*2+0.3;
  const people=[...Array(n)].map((_,i)=>{ const pp=makePerson(PEOPLE[i%PEOPLE.length]); pp.g.position.set(Math.sin(ang(i))*Rp,0,Math.cos(ang(i))*Rp); pp.g.lookAt(0,0,0); if(park) pp.sit(0.05); s.add(pp.g); return pp; });
  const M=makeMate(p.mate||'calabaza'); M.g.scale.setScalar(0.5); s.add(M.g);
  const cycle=p.cycle||1.55, hold=0.7, Rm=park?1.05:1.42, baseY=park?0.75:0.9; const look=V(0,park?0.4:0.45,0);
  const cues=[]; return { scene:s, camera:cam, aperture:0.0017, maxblur:0.008, cues, ronda:{cycle,hold}, people, mates:[M],
    update(u,t){
      const th=(p.angle||0.55)+t*0.075; const k=ease(u); const rr=p.close?lerp(4.6,4.1,k):lerp(6.4,5.8,k);
      cam.position.set(Math.sin(th)*rr,p.close?lerp(4.2,3.8,k):lerp(6.2,5.6,k),Math.cos(th)*rr); cam.lookAt(look);
      const c=Math.floor(t/cycle), loc=t-c*cycle, i=c%n, j=(i+1)%n; const travel=loc>hold, w2=travel?ease((loc-hold)/(cycle-hold)):0;
      const a=lerp(ang(i),ang(i)+Math.PI*2/n,w2), r2=Rm-Math.sin(w2*Math.PI)*0.25;
      M.g.position.set(Math.sin(a)*r2,baseY+Math.sin(w2*Math.PI)*0.28,Math.cos(a)*r2); M.g.rotation.y=a;
      people.forEach((pp,idx)=>{ let w=idx===i?(travel?1-w2:1):idx===j?w2:0; if(p.stop===idx&&idx===j) w*=0.2;
        pp.armR.rotation.x=-0.12-1.3*w; pp.armL.rotation.x=-0.12-1.2*w; pp.armR.rotation.z=0.1-0.25*w; pp.armL.rotation.z=-0.1+0.25*w;
        pp.head.rotation.x=0.12*w+Math.sin(t*1.4+idx)*0.04; pp.head.rotation.y=(p.stop===idx?Math.sin(t*8)*0.35:Math.sin(t*0.9+idx*1.7)*0.12); });
      return cam.position.distanceTo(look); } };
};

// jungle: Guarani figures pick and toast leaves. p: cam('wide'|'fire')
T.jungle=(p={})=>{
  const bg='#b5cc90'; const s=newScene(bg,9,28), cam=newCam(42);
  s.add(new THREE.HemisphereLight('#f4f0c8','#3f5a30',0.75)); sun(s,'#ffd48a',2.9,V(-6,9,4),8); ground(s,'#6f9a52',60);
  const r=rng(7); for(let i=0;i<70;i++){ const x=r()*26-13,z=r()*20-18; if(Math.abs(x)<3.3&&z>-3.2) continue; s.add(makeTree(r,x,z,0.9+r()*0.5)); }
  for(const [x,z,rad] of [[-2.9,3.0,0.75],[3.1,2.4,0.85],[-3.4,1.2,0.6],[2.6,-2.6,0.7],[-2.2,-2.8,0.8]]) put(s,mesh(new THREE.SphereGeometry(rad,20,16),matte(P.dgreen)),x,rad*0.6,z);
  const yt=put(s,new THREE.Group(),1.0,0,-0.95); put(yt,mesh(new THREE.CylinderGeometry(0.11,0.16,1.4,12),matte(P.dwood)),0,0.7,0);
  for(const [x,y,z,rad,c] of [[0,1.78,0,0.62,'#5e8f4a'],[-0.42,1.52,0.22,0.43,'#6c9c50'],[0.42,1.56,0.14,0.45,'#5a8746']]) put(yt,mesh(new THREE.SphereGeometry(rad,22,16),matte(c)),x,y,z);
  const leafG=new THREE.SphereGeometry(0.07,10,8), leafM=matte('#9cc86a'); const lr=rng(3);
  for(let i=0;i<26;i++){ const th=lr()*Math.PI*2,ph=lr()*1.2+0.3; const lf=put(yt,mesh(leafG,leafM,false),Math.sin(ph)*Math.cos(th)*0.63,1.78+Math.cos(ph)*0.63,Math.sin(ph)*Math.sin(th)*0.63); lf.scale.set(1,0.35,0.6); lf.rotation.set(lr()*3,lr()*3,0); }
  const A=makePerson({skin:P.skin3,shirt:'#efe2c6',pants:P.dbeige,hair:'bob',hat:'band',hatColor:P.terra}); A.g.position.set(1.6,0,0.3); A.g.lookAt(0.85,0,-0.6); s.add(A.g);
  put(s,mesh(new THREE.CylinderGeometry(0.21,0.16,0.24,20),matte('#c9a46a')),1.15,0.12,0.95);
  const B=makePerson({skin:P.skin3,shirt:P.beige,pants:P.dbeige,hair:'short',hat:'band',hatColor:P.dterra,scale:1.04}); B.g.position.set(-0.55,0,0.6); B.g.lookAt(0.37,0,1.52); s.add(B.g);
  const stick=put(B.armR,new THREE.Group(),0,-0.42,0); stick.rotation.x=1.35; const st=put(stick,mesh(new THREE.CylinderGeometry(0.018,0.018,0.95,8),matte(P.dwood)),0,0,0.47); st.rotation.x=Math.PI/2;
  for(let i=0;i<6;i++){ const lf=put(stick,mesh(leafG,matte(i%2?'#86b35c':'#6f9f4c')),Math.sin(i*1.7)*0.08,Math.cos(i*2.3)*0.05,0.9+i*0.025); lf.scale.set(1.3,0.4,0.9); lf.rotation.set(i,i*0.7,0); }
  const fire=put(s,new THREE.Group(),0.37,0,1.52);
  for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; put(fire,mesh(new THREE.SphereGeometry(0.09,12,10),matte('#a59a8a')),Math.cos(a)*0.32,0.05,Math.sin(a)*0.32); }
  for(let i=0;i<3;i++){ const lg=put(fire,mesh(new THREE.CylinderGeometry(0.045,0.05,0.5,10),matte(P.dwood)),0,0.07,0); lg.rotation.order='YXZ'; lg.rotation.set(Math.PI/2,i*Math.PI/3,0); }
  const flames=[]; for(const [rad,hgt,c,e] of [[0.17,0.42,'#ff9a3d','#ff7a1a'],[0.11,0.3,'#ffd36b','#ffc23a'],[0.08,0.26,'#ffb347','#ff8a2a']]){ const f=put(fire,mesh(new THREE.ConeGeometry(rad,hgt,16),new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:1.8,roughness:1}),false,false),0,0.12+hgt/2,0); f.userData.h=hgt; flames.push(f); }
  flames[2].position.x=0.08; const fl=new THREE.PointLight('#ff9a4a',5,4.5,2); fl.position.set(0.37,0.55,1.52); s.add(fl);
  const shaftM=new THREE.MeshBasicMaterial({color:'#fff1b8',transparent:true,opacity:0.07,blending:THREE.AdditiveBlending,depthWrite:false});
  for(const [x,z,rad] of [[-3.5,-3.5,0.5],[-1.2,-4.5,0.35],[0.8,-2.8,0.6],[3.2,-4,0.45],[-0.3,-1.6,0.3]]){ const sh=put(s,mesh(new THREE.CylinderGeometry(rad,rad*1.4,12,16,1,true),shaftM,false,false),x,4.5,z); sh.rotation.z=-0.5; }
  const fly=mesh(leafG,leafM,false); fly.scale.set(1.3,0.4,0.8); s.add(fly); const crownPt=V(1.25,1.8,-0.55), basket=V(1.15,0.22,0.95), hp=new THREE.Vector3();
  const closeFire=p.cam==='fire'; const focusPt=closeFire?V(0.37,0.6,1.4):V(0.55,0.9,0.7);
  return { scene:s, camera:cam, aperture:0.0022, maxblur:0.009, cues:[], ambient:['crackle','birds'], people:[A,B],
    update(u,t){
      if(closeFire) camPath(cam,u,V(1.4,1.3,3.9),V(1.0,1.1,3.2),V(0.37,0.7,1.3)); else camPath(cam,u,V(-0.4,2.3,8.6),V(0.75,2.0,7.0),V(0.55,1.55,0.3));
      const q=(t%1.8)/1.8, up=-2.55, down=-0.55; A.armR.rotation.x=q<0.3?lerp(-1.0,up,ease(q/0.3)):q<0.45?up:q<0.8?lerp(up,down,ease((q-0.45)/0.35)):lerp(down,-1.0,ease((q-0.8)/0.2));
      A.head.rotation.x=-0.25+Math.sin(t)*0.04; s.updateMatrixWorld(); A.handR.getWorldPosition(hp);
      if(q<0.35){ fly.position.copy(crownPt); fly.visible=true; } else if(q<0.8){ fly.position.copy(hp); fly.visible=true; } else { const k=clamp((q-0.8)/0.12); fly.position.lerpVectors(hp,basket,k); fly.visible=k<1; }
      B.armR.rotation.x=-0.95+Math.sin(t*2.1)*0.12; B.armR.rotation.z=0.1+Math.sin(t*1.05)*0.12; B.armL.rotation.x=-0.45; B.head.rotation.x=0.22;
      flames.forEach((f,i)=>{ const k=1+Math.sin(t*13+i*2)*0.12+Math.sin(t*7.3+i)*0.08; f.scale.set(1/Math.sqrt(k),k,1/Math.sqrt(k)); f.position.y=0.12+f.userData.h*k/2; });
      fl.intensity=4.5+Math.sin(t*17)*0.6; return cam.position.distanceTo(focusPt); } };
};

// plantation: p.mode 'trucks'|'piles'|'aerial'|'harvest'
T.plantation=(p={})=>{
  const mode=p.mode||'aerial'; const bg='#cfe2ec'; const s=newScene(bg,16,48), cam=newCam(38);
  s.add(new THREE.HemisphereLight('#fff1dc','#7a3d28',0.85)); sun(s,'#ffe0b0',2.5,V(-8,16,8),16); ground(s,P.earth,90);
  put(s,mesh(new THREE.PlaneGeometry(2.6,90),matte('#c98a5e'),false,true),0,0.005,0).rotation.x=-Math.PI/2;
  const r=rng(11); const xs=[]; for(let i=1;i<=8;i++) xs.push(0.85+1.15*i,-(0.85+1.15*i)); const zs=[]; for(let z=-42;z<=14;z+=0.8) zs.push(z);
  const bush=new THREE.InstancedMesh(new THREE.SphereGeometry(0.48,16,12),new THREE.MeshStandardMaterial({roughness:0.9}),xs.length*zs.length); bush.castShadow=bush.receiveShadow=true;
  const Mx=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),pos=new THREE.Vector3(),col=new THREE.Color(); let n=0;
  for(const x of xs) for(const z of zs){ const f=0.85+r()*0.25; pos.set(x+(r()-0.5)*0.1,0.3*f,z+(r()-0.5)*0.15); sc.set(f,0.78*f,f); Mx.compose(pos,q,sc); bush.setMatrixAt(n,Mx); bush.setColorAt(n,col.set(r()<0.5?P.green:P.dgreen).offsetHSL(0,0,(r()-0.5)*0.05)); n++; }
  s.add(bush);
  const piles=[], pileX=[-0.78,0,0.78];
  for(const x of pileX){ const g=put(s,new THREE.Group(),x,0,3.6); put(g,mesh(new THREE.SphereGeometry(0.36,20,12,0,Math.PI*2,0,Math.PI/2),matte('#6e9f4b'))); for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; put(g,mesh(new THREE.SphereGeometry(0.13,12,10),matte(i%2?P.lgreen:'#5f9145')),Math.cos(a)*0.2,0.2+(i%2)*0.06,Math.sin(a)*0.2); } piles.push(g); g.visible=mode==='piles'; }
  const bag=put(s,makeYerbaPack(),0,0,3.6); bag.scale.setScalar(0.0001); bag.visible=mode==='piles';
  const truckZ=[1.3,-0.5,-2.3]; const trucks=truckZ.map(z=>{ const tr=put(s,makeTruck(),0,0,z); tr.visible=mode!=='harvest'; return tr; });
  const ghosts=[]; const lanes=[-2.3,2.3,-3.45,3.45,-4.6,4.6,-5.75,5.75];
  if(mode==='trucks') for(let k=0;k<24;k++){ const m=new THREE.MeshStandardMaterial({color:'#a8d8f5',emissive:'#6fb6e8',emissiveIntensity:0.45,roughness:0.6,transparent:true,opacity:0,depthWrite:false}); const g=makeTruck(m); g.visible=false; s.add(g); ghosts.push({g,m,src:k%3,lane:lanes[Math.floor(k/3)],dz:(r()-0.5)*0.8,u0:0.18+Math.floor(k/3)*0.075+(k%3)*0.015}); }
  const workers=[]; if(mode==='harvest'){ for(let i=0;i<4;i++){ const w=makePerson({...PEOPLE[i%PEOPLE.length],hat:'hat',hatColor:P.beige}); w.g.position.set(i%2?2.6:-2.6,0,2-i*1.6); w.g.rotation.y=i%2?-Math.PI/2:Math.PI/2; s.add(w.g);
    const sack=put(w.g,mesh(new THREE.SphereGeometry(0.32,16,12),matte('#e9dcc0')),0,0.9,-0.32); sack.scale.set(1,1.2,0.8); workers.push(w); } }
  const look=new THREE.Vector3(); const cues=[];
  if(mode==='trucks'){ ghosts.forEach((g,i)=>cues.push({u:g.u0,type:'blip',n:i})); cues.push({u:0,type:'rumble',d:1}); }
  if(mode==='piles') cues.push({u:0.2,type:'suck'},{u:0.6,type:'bag',impact:true});
  if(mode==='harvest') cues.push({u:0,type:'birds'});
  return { scene:s, camera:cam, aperture:0.0011, maxblur:0.007, cues, people:workers,
    update(u,t){
      if(mode==='trucks'){ const d=Math.max(0,u*7-0.3)*1.9; const lz=lerp(2.0,-0.5-d*0.85,ease(u)); look.set(0,0,lz); cam.position.set(lerp(2.4,4.2,ease(u)),lerp(6.6,11.5,ease(u)),lz+lerp(5.0,8.0,ease(u))); cam.lookAt(look);
        trucks.forEach((tr,i)=>{ tr.position.z=truckZ[i]-d; tr.position.y=d>0?Math.abs(Math.sin(t*14+i))*0.012:0; });
        ghosts.forEach(gh=>{ const a=clamp((u-gh.u0)/0.1); gh.g.visible=a>0; if(!a) return; const e=easeOut(a); const sz=trucks[gh.src].position.z; gh.g.position.set(lerp(0,gh.lane,e),lerp(0,0.55,e),sz+lerp(0,gh.dz+1.2+Math.abs(gh.lane)*0.35,e)); gh.m.opacity=0.5*e; gh.g.scale.setScalar(lerp(0.6,1,e)); }); }
      else if(mode==='piles'){ look.set(0,0,lerp(3.4,3.5,u)); cam.position.set(lerp(1.8,1.2,ease(u)),lerp(5.4,4.4,ease(u)),lerp(8.6,7.4,ease(u))); cam.lookAt(look);
        const m=ease(clamp((u-0.15)/0.45)); piles.forEach((g,i)=>{ g.position.x=lerp(pileX[i],0,m); g.scale.setScalar(lerp(1,0.25,m)); g.visible=m<0.98; });
        bag.scale.setScalar(Math.max(0.0001,easeBack(clamp((u-0.55)/0.18)))); bag.rotation.y=Math.sin(t*1.2)*0.08; }
      else if(mode==='harvest'){ look.set(2.6,0.8,0.4); cam.position.set(lerp(5.6,4.6,ease(u)),lerp(2.8,2.3,ease(u)),lerp(6.8,5.4,ease(u))); cam.lookAt(look);
        workers.forEach((w,i)=>{ w.armR.rotation.x=-1.6+Math.sin(t*4+i)*0.5; w.armL.rotation.x=-1.4+Math.cos(t*4+i)*0.5; w.head.rotation.x=0.2; }); }
      else { look.set(0,0,lerp(0,-6,u)); cam.position.set(lerp(-3,3,ease(u)),14,lerp(8,2,ease(u))); cam.lookAt(look); }
      return cam.position.distanceTo(look); } };
};

// factory: p.stage 'sapecado'|'secado'|'estacionamiento'|'molienda'|'envasado'|'line'
T.factory=(p={})=>{
  const s=newScene('#e9dcc6',12,40), cam=newCam(42); const stage=p.stage||'line';
  s.add(new THREE.HemisphereLight('#fff6e8','#8a6a50',0.9)); sun(s,'#ffe6c4',2.2,V(-4,10,6),12); ground(s,'#cdbb9c',60);
  put(s,mesh(new THREE.PlaneGeometry(60,14),matte('#e2d2b5'),false,true),0,7,-6);
  put(s,mesh(new THREE.BoxGeometry(22,0.12,1.0),matte('#4a3a32')),0,0.75,0); for(let x=-10;x<=10;x+=2) put(s,mesh(new THREE.BoxGeometry(0.1,0.75,0.9),matte('#6a5a50')),x,0.37,0);
  const N=70; const leafs=new THREE.InstancedMesh(new THREE.SphereGeometry(0.11,10,8),new THREE.MeshStandardMaterial({roughness:0.9}),N); leafs.castShadow=true; s.add(leafs);
  const drum=put(s,new THREE.Group(),-6,1.3,0); const dm=put(drum,mesh(new THREE.CylinderGeometry(0.9,0.9,2.4,32,1,true),new THREE.MeshStandardMaterial({color:'#8d8f93',roughness:0.4,metalness:0.6,side:THREE.DoubleSide})),0,0,0); dm.rotation.z=Math.PI/2;
  for(const x of [-1.2,1.2]){ const r=put(drum,mesh(new THREE.TorusGeometry(0.92,0.06,10,40),matte('#5a5c60')),x,0,0); r.rotation.y=Math.PI/2; }
  const flame=put(s,mesh(new THREE.ConeGeometry(0.35,0.7,16),new THREE.MeshStandardMaterial({color:'#ff9a3d',emissive:'#ff6a1a',emissiveIntensity:2,roughness:1}),false,false),-6,0.35,0.9); const fl=new THREE.PointLight('#ff8a3a',6,5,2); fl.position.set(-6,0.8,1.1); s.add(fl);
  const dryer=put(s,mesh(new THREE.BoxGeometry(2.6,2.4,1.6),matte(P.terra)),-1.5,1.6,0); put(s,mesh(new THREE.BoxGeometry(2.2,0.9,0.05),new THREE.MeshStandardMaterial({color:'#ffcf8a',emissive:'#ff9a40',emissiveIntensity:0.8})),-1.5,1.3,0.83);
  const heat=[]; for(let i=0;i<10;i++){ const h=mesh(new THREE.SphereGeometry(0.08,8,6),new THREE.MeshBasicMaterial({color:'#ffb060',transparent:true,opacity:0.5}),false,false); s.add(h); heat.push(h); }
  const shelves=put(s,new THREE.Group(),3.0,0,-2.2); for(let i=0;i<3;i++) for(let j=0;j<3;j++) for(let k=0;k<2;k++) put(shelves,mesh(new THREE.BoxGeometry(0.75,0.5,0.6),matte(k?P.beige:P.dbeige)),(i-1)*0.85,0.25+j*0.52,k*0.65);
  const clock=put(s,new THREE.Group(),3.0,3.2,-2.4); put(clock,mesh(new THREE.CylinderGeometry(0.45,0.45,0.06,32),matte('#fff8ee')),0,0,0).rotation.x=Math.PI/2; const hh=put(clock,mesh(new THREE.BoxGeometry(0.04,0.28,0.02),matte(P.black)),0,0.1,0.05), mh=put(clock,mesh(new THREE.BoxGeometry(0.03,0.38,0.02),matte(P.black)),0,0.15,0.06);
  const mill=put(s,new THREE.Group(),6.2,0,0); put(mill,mesh(new THREE.BoxGeometry(1.6,2.0,1.4),matte('#7f9aa8')),0,1.6,-0.1); const wheel=put(mill,mesh(new THREE.CylinderGeometry(0.55,0.55,0.15,20),matte('#4a5560')),0,1.8,0.65); wheel.rotation.x=Math.PI/2; for(let i=0;i<6;i++){ const sp=put(wheel,mesh(new THREE.BoxGeometry(0.06,1.0,0.17),matte('#2f363c')),0,0,0); sp.rotation.y=i*Math.PI/6; }
  const packs=[]; for(let i=0;i<6;i++){ const pk=put(s,makeYerbaPack(),9,0.81,0); pk.scale.setScalar(0.55); packs.push(pk); }
  const xOf={sapecado:-6,secado:-1.5,estacionamiento:3,molienda:6.2,envasado:9,line:1.5}; const fx=xOf[stage]??1.5; const look=V(fx,1.2,0); const M4=new THREE.Matrix4(), c=new THREE.Color();
  const cues=[{u:0,type:'hum',d:1}]; if(stage==='sapecado') cues.push({u:0,type:'crackle',d:1}); if(stage==='molienda') cues.push({u:0.1,type:'clank'},{u:0.4,type:'clank'},{u:0.7,type:'clank'}); if(stage==='estacionamiento') cues.push({u:0,type:'clock',d:1}); if(stage==='envasado') cues.push({u:0.3,type:'pop'},{u:0.6,type:'pop'});
  return { scene:s, camera:cam, aperture:0.0016, maxblur:0.008, cues,
    update(u,t){
      if(stage==='line') camPath(cam,u,V(-7,4.2,8.5),V(8,4.2,8.5),V(lerp(-6,8,ease(u)),1.0,0)), look.set(lerp(-6,8,ease(u)),1,0);
      else camPath(cam,u,V(fx+2.0,2.8,6.4),V(fx+0.8,2.3,5.0),look);
      for(let i=0;i<N;i++){ const x=-11+((t*1.1+i*(22/N))%22); M4.makeTranslation(x,0.86+Math.abs(Math.sin(i*7.1))*0.04,(Math.sin(i*3.3))*0.3); leafs.setMatrixAt(i,M4); leafs.setColorAt(i,c.set(x<-5?'#6faa4c':x<0?'#8eaa4c':x<5?'#a3a557':'#b7a86a')); }
      leafs.instanceMatrix.needsUpdate=true; leafs.instanceColor.needsUpdate=true;
      drum.rotation.x=t*2; flame.scale.y=1+Math.sin(t*14)*0.15; fl.intensity=5.5+Math.sin(t*17)*0.7; wheel.rotation.y=t*4;
      heat.forEach((h,i)=>{ const q=(t*0.6+i/heat.length)%1; h.position.set(-1.5+Math.sin(i*2.1)*0.9,2.8+q*1.4,0.3); h.material.opacity=0.45*(1-q); });
      const days=u*12; mh.rotation.z=-days*Math.PI*2; mh.position.set(Math.sin(-mh.rotation.z)*0.15*-1,Math.cos(mh.rotation.z)*0.15,0.06); hh.rotation.z=-days*Math.PI/6;
      packs.forEach((pk,i)=>{ const q=(t*0.5+i/packs.length)%1; pk.position.set(8+q*2.5,0.81,0); });
      return cam.position.distanceTo(look); } };
};

// compare: pedestals with country color bands; mates and/or growing bars. p.items:[{band:'AR'|'UY'|'BR'|'PY'|'X', mate, bar(0..1), label, value}], mode
const BANDS={AR:['#74acdf','#ffffff','#74acdf'],UY:['#ffffff','#2f5aa8','#ffffff','#2f5aa8'],BR:['#2f9e44','#ffd43b','#2f9e44'],PY:['#d52b1e','#ffffff','#0038a8'],SY:['#ce1126','#ffffff','#111111'],CL:['#ffffff','#d52b1e'],US:['#b22234','#ffffff','#3c3b6e'],ES:['#aa151b','#f1bf00','#aa151b'],X:['#e9d8bb','#d2b48c']};
T.compare=(p={})=>{
  const items=(p.items||[]).slice(0,5); const n=items.length||1; const s=newScene(p.bg||'#f1e4cc',10,28), cam=newCam(42);
  s.add(new THREE.HemisphereLight('#fff6e8','#9a7a5a',1.0)); sun(s,'#ffe6c4',2.2,V(-3,7,5),6); ground(s,p.floor||'#e2cfae');
  const bars=p.mode==='bars'; const gap=bars?1.05:1.5; const pos=i=>{ if(bars||n<=2||p.row) return [(i-(n-1)/2)*(p.row&&!bars?1.15:gap),0]; const row=Math.floor(i/2), inRow=Math.min(2,n-row*2); return [(i%2-(inRow-1)/2)*gap, -row*2.1+(n>2?1.05:0)]; };
  const objs=items.map((it,i)=>{ const [px,pz]=pos(i); const g=put(s,new THREE.Group(),px,0,pz);
    const cols=BANDS[it.band]||BANDS.X; const ped=new THREE.Group(); g.add(ped); const ph=0.5; cols.forEach((c,k)=>put(ped,mesh(new THREE.CylinderGeometry(0.42,0.42,ph/cols.length,32),matte(c)),0,ph/cols.length*(k+0.5),0));
    let bar=null; if(it.bar!=null){ bar=put(g,mesh(new THREE.BoxGeometry(0.5,1,0.5),matte(it.color||P.terra)),0,ph,0); bar.scale.y=0.001; }
    let mate=null; if(it.mate){ mate=makeMate(it.mate); mate.g.scale.setScalar(it.mate==='cuia'||it.mate==='guampa'?0.42:0.5); put(g,mate.g,0,ph,0); mate.g.userData.s=mate.g.scale.x; }
    return {g,bar,mate,it,ph}; });
  const maxBar=Math.max(1e-6,...items.map(i=>i.bar||0)); const barH=p.barH||1.6; const look=V(0,bars?1.2:0.55,bars?0:-0.1);
  const cues=[]; objs.forEach((o,i)=>cues.push({u:0.08+i*0.12,type:'rise',n:i}));
  const lab=new THREE.Vector3();
  return { scene:s, camera:cam, aperture:0.0012, maxblur:0.006, cues,
    update(u,t){ const dist=bars?(n>3?8.6:7.4):p.row?(n>3?7.4:6.2):(n>2?6.0:4.6); const grid=!bars&&!p.row&&n>2; camPath(cam,u,V(0.5,bars?2.8:grid?6.4:3.6,dist+0.8),V(0.2,bars?2.4:grid?5.8:3.2,dist),look);
      objs.forEach((o,i)=>{ const a=easeBack(clamp((u-0.08-i*0.12)/0.22)); if(o.bar){ const h=Math.max(0.001,(o.it.bar/maxBar)*barH*clamp(a,0,1.15)); o.bar.scale.y=h; o.bar.position.y=o.ph+h/2; if(o.mate) o.mate.g.position.y=o.ph+h; }
        if(o.mate){ o.mate.g.scale.setScalar(o.mate.g.userData.s*Math.max(0.001,a)); o.mate.g.rotation.y=Math.sin(t*0.8+i)*0.3; } });
      return cam.position.distanceTo(look); },
    labels(){ return objs.map((o,i)=>{ lab.set(o.g.position.x,-0.05,o.g.position.z+0.5); return o.it.label?{v:lab.clone(),text:o.it.label,value:o.it.value,i}:null; }).filter(Boolean); } };
};

// places: where people drink. p.place 'plaza'|'beach'|'office'|'kitchen'|'car', p.people 1|2, p.gesture 'sip'|'pass'|'carry'
T.places=(p={})=>{
  const place=p.place==='car'?'plaza':(p.place||'plaza'); const outdoor=place==='plaza'||place==='beach';
  const s=newScene(place==='beach'?'#bfe3f2':place==='plaza'?'#cfe3ea':'#ead9bf',10,30), cam=newCam(42); s.add(cam);
  s.add(new THREE.HemisphereLight('#fff6e6',outdoor?'#6a8a50':'#8a6a50',0.95)); sun(s,'#ffe6c0',2.5,V(-4,8,4),6);
  const r=rng(21); let seatY=0.45; const look=V(0,1.0,0);
  if(place==='plaza'){ ground(s,P.green); for(let i=0;i<14;i++){ const x=(r()-0.5)*18; s.add(makeTree(r,x,-3-r()*9,0.9)); }
    put(s,mesh(new THREE.PlaneGeometry(2.2,30),matte('#e2cfae'),false,true),-2.2,0.01,0).rotation.x=-Math.PI/2;
    put(s,mesh(new THREE.BoxGeometry(2.2,0.08,0.55),matte(P.wood)),0,0.45,0); put(s,mesh(new THREE.BoxGeometry(2.2,0.5,0.08),matte(P.wood)),0,0.75,-0.28); for(const x of [-0.95,0.95]) put(s,mesh(new THREE.BoxGeometry(0.08,0.45,0.5),matte('#4a3a32')),x,0.22,0); }
  if(place==='beach'){ ground(s,'#ecd6a8'); const sea=put(s,mesh(new THREE.PlaneGeometry(80,30),new THREE.MeshStandardMaterial({color:'#5fb3d6',roughness:0.3}),false,false),0,0.02,-18); sea.rotation.x=-Math.PI/2; s.userData.sea=sea;
    put(s,mesh(new THREE.CylinderGeometry(0.03,0.03,2.4,8),matte('#eee')),0.9,1.2,-0.6); put(s,mesh(new THREE.ConeGeometry(1.4,0.5,10,1,true),new THREE.MeshStandardMaterial({color:P.terra,side:THREE.DoubleSide,roughness:0.9})),0.9,2.3,-0.6);
    seatY=0.35; put(s,mesh(new THREE.BoxGeometry(0.8,0.06,0.7),matte(P.sky)),0,0.35,0); put(s,mesh(new THREE.BoxGeometry(0.8,0.7,0.06),matte(P.sky)),0,0.65,-0.36).rotation.x=-0.3; }
  if(place==='office'||place==='kitchen'){ interior(s,{wall:place==='office'?'#dfe6ea':'#e3cba4',table:place==='office'?'#d8c9b0':P.wood}); s.children.filter(c=>c.geometry&&c.geometry.type==='BoxGeometry'&&c.position.y===-0.15).forEach(c=>c.visible=false);
    ground(s,place==='office'?'#b9a68a':'#c9a07c'); put(s,mesh(new THREE.BoxGeometry(2.4,0.08,1.0),matte(place==='office'?'#e8dcc6':P.wood)),0,0.9,0.75); for(const x of [-1.1,1.1]) put(s,mesh(new THREE.BoxGeometry(0.08,0.9,0.9),matte('#6a5a50')),x,0.45,0.75);
    if(place==='office'){ const mon=put(s,mesh(new THREE.BoxGeometry(0.8,0.5,0.05),matte('#2b2f33')),1.0,1.25,0.6); mon.rotation.y=-0.6; put(s,mesh(new THREE.BoxGeometry(0.05,0.3,0.05),matte('#2b2f33')),1.0,1.0,0.6); put(s,mesh(new THREE.BoxGeometry(0.6,0.03,0.22),matte('#cfd3d8')),0.3,0.95,0.95); }
    seatY=0.5; put(s,mesh(new THREE.BoxGeometry(0.6,0.08,0.6),matte('#4a3a32')),0,0.5,1.75); }
  if(place==='car'){ ground(s,'#9aa0a6'); const r2=rng(4); for(let i=0;i<20;i++) s.add(makeTree(r2,(r2()<0.5?-1:1)*(4+r2()*6),-r2()*30,0.9));
    const car=put(s,new THREE.Group(),0,0,0); put(car,mesh(new THREE.BoxGeometry(1.8,0.6,3.4),matte(P.terra)),0,0.55,0); put(car,mesh(new THREE.BoxGeometry(1.6,0.6,1.8),matte(P.terra)),0,1.15,0.1);
    put(car,mesh(new THREE.BoxGeometry(1.5,0.45,0.05),matte(P.sky)),0,1.2,-0.82); s.userData.car=car; }
  const people=[]; const nP=clamp(p.people||1,1,2);
  for(let i=0;i<nP;i++){ const pp=makePerson(PEOPLE[(p.who??0)+i*2]); const x=nP===1?0:(i?0.5:-0.5);
    if(place==='car'){ pp.g.scale.setScalar(0.7); pp.g.position.set(i?0.4:-0.4,0.5,-0.3); pp.g.rotation.y=Math.PI; }
    else if(place==='office'||place==='kitchen'){ pp.g.position.set(x,0,1.75); pp.g.rotation.y=Math.PI; if(place==='office') pp.sit(seatY); }
    else { pp.g.position.set(x,0,0.05); pp.sit(seatY); if(nP===2) pp.g.rotation.y=i?-0.35:0.35; }
    s.add(pp.g); people.push(pp); }
  const mate=makeMate(p.mate||'calabaza'); mate.g.scale.setScalar(0.42); people[0].hold(mate.g);
  const termo=makeTermo(p.termoColor); termo.scale.setScalar(0.55);
  if(p.gesture==='carry'){ put(people[0].armL,termo,0.05,-0.35,0.05); termo.rotation.z=0.3; } else if(place==='office'||place==='kitchen') put(s,termo,-0.7,0.94,0.75); else put(s,termo,nP===1?0.75:1.1,0,0.35);
  if(place==='office'||place==='kitchen'){ cam.userData.a=V(-0.6,2.0,-2.4); cam.userData.b=V(-0.3,1.8,-1.3); look.set(0,1.15,1.6); }
  else if(place==='car'){ cam.userData.a=V(1.8,2.4,-5.5); cam.userData.b=V(1.0,1.8,-3.8); look.set(0,1.0,0); }
  else { cam.userData.a=V(0.9,1.9,6.2); cam.userData.b=V(0.4,1.6,4.8); look.set(0,0.95,0); }
  const cues=[]; if(place==='beach') cues.push({u:0,type:'waves',d:1}); if(place==='plaza') cues.push({u:0.1,type:'birds'}); if(place==='office') cues.push({u:0,type:'keys',d:1}); if(place==='car') cues.push({u:0,type:'rumble',d:1});
  return { scene:s, camera:cam, aperture:0.0025, maxblur:0.008, cues, people, mates:[mate],
    update(u,t){ camPath(cam,u,cam.userData.a,cam.userData.b,look);
      const q=(t%2.6)/2.6; const sip=p.gesture==='pass'?0:(q<0.25?ease(q/0.25):q<0.6?1:q<0.85?1-ease((q-0.6)/0.25):0);
      people[0].pose(lerp(-0.7,-1.75,sip)); people[0].head.rotation.x=-0.1*sip;
      if(p.gesture==='pass'&&people[1]){ const k=Math.sin(t*1.6)*0.5+0.5; people[0].pose(lerp(-0.8,-1.4,k)); people[1].armL.rotation.x=lerp(-0.2,-1.3,k); }
      if(people[1]&&p.gesture!=='pass'){ people[1].armR.rotation.x=-0.3+Math.sin(t*1.3)*0.08; people[1].head.rotation.y=-0.3+Math.sin(t*0.7)*0.15; }
      if(s.userData.sea) s.userData.sea.position.y=0.02+Math.sin(t*1.5)*0.02;
      if(s.userData.car){ s.children.forEach(c=>{ if(c.userData.tree) c.position.z=((c.userData.z0+t*8)%30)-25; }); s.userData.car.position.y=Math.abs(Math.sin(t*12))*0.01; }
      return cam.position.distanceTo(look); } };
};

// object: turntable of one object; p.obj 'bombilla'|'termo'|'yerba'|'mate', p.type (bombilla: 'paleta'|'resorte'|'chata'; mate type), p.explode, p.palo, p.color, p.labels[]
T.object=(p={})=>{
  const s=newScene(p.color||'#e9d8bb',8,22), cam=newCam(38); s.add(new THREE.HemisphereLight('#fff6e8','#9a7a5a',1.0)); sun(s,'#ffe6c4',2.4,V(-3,6,4),4); ground(s,p.floor||'#dcc6a2');
  put(s,mesh(new THREE.CylinderGeometry(1.1,1.15,0.18,48),matte('#fff3e0')),0,0.09,0);
  const root=put(s,new THREE.Group(),0,0.18,0); const parts=[]; const cues=[{u:0.05,type:'sparkle'}]; let look=V(0,1.0,0), scale=1, fil0=0;
  const obj=p.obj||'bombilla';
  if(obj==='bombilla'){ scale=1; const b=new THREE.Group(); root.add(b); b.rotation.z=0.25;
    const tube=put(b,mesh(new THREE.CylinderGeometry(0.075,0.075,2.0,16),metalM),0,1.2,0); fil0=1; const mp=put(b,mesh(new THREE.CylinderGeometry(0.07,0.06,0.14,16),metalM),0,2.25,0); mp.scale.x=1.6;
    const fil=new THREE.Group(); put(b,fil,0,0.2,0); fil.scale.setScalar(1.6);
    if((p.type||'paleta')==='resorte'){ for(let i=0;i<8;i++){ const r=put(fil,mesh(new THREE.TorusGeometry(0.1,0.018,8,24),metalM),0,i*0.045,0); r.rotation.x=Math.PI/2; } }
    else { const pal=put(fil,mesh(new THREE.CylinderGeometry(0.2,0.2,0.05,28),metalM),0,0,0); pal.rotation.x=Math.PI/2; pal.scale.set(1,1,(p.type==='chata')?0.7:1); for(let i=0;i<9;i++){ const h=put(fil,mesh(new THREE.CylinderGeometry(0.018,0.018,0.06,8),matte('#3a3a3a'),false),((i%3)-1)*0.09,Math.floor(i/3)*0.09-0.09,0.01); h.rotation.x=Math.PI/2; } }
    parts.push({o:mp,dy:0.5},{o:tube,dy:0},{o:fil,dy:-0.55}); look=V(0,1.25,0); }
  if(obj==='termo'){ const t=makeTermo(p.termoColor); t.scale.setScalar(1.3); root.add(t); const cap=t.userData.cap; cap.visible=true; const pico=t.children[2]; parts.push({o:cap,dy:0.6},{o:pico,dy:0.35}); look=V(0,1.1,0); }
  if(obj==='yerba'){ const pk=put(root,makeYerbaPack(),-0.5,0,-0.35); pk.scale.setScalar(1.05); pk.rotation.y=0.35; const pile=put(root,new THREE.Group(),0.55,0,0.25); const rr=rng(3);
    for(let i=0;i<90;i++){ const a=rr()*Math.PI*2, d=Math.sqrt(rr())*0.55, h=(0.55-d)*0.6; const isPalo=p.palo&&i%5===0; const m=isPalo?mesh(new THREE.CylinderGeometry(0.012,0.012,0.12,6),matte('#e8d7a8')):mesh(new THREE.BoxGeometry(0.06,0.02,0.05),matte(i%3?P.yerba:'#7a9a48')); put(pile,m,Math.cos(a)*d,rr()*h+0.02,Math.sin(a)*d); m.rotation.set(rr()*3,rr()*3,rr()*3); }
    look=V(0.1,0.7,0); cues.length=0; }
  if(obj==='mate'){ const M=makeMate(p.type||'calabaza'); root.add(M.g); M.g.scale.setScalar(1.25); look=V(0,0.75,0); if(M.g.userData.bombilla) parts.push({o:M.g.userData.bombilla,dy:0.6}); }
  parts.forEach(pp=>pp.y0=pp.o.position.y);
  const lab=new THREE.Vector3();
  return { scene:s, camera:cam, aperture:0.002, maxblur:0.007, cues,
    update(u,t){ camPath(cam,u,V(0.4,look.y+0.6,4.8),V(0.2,look.y+0.35,3.6),look); root.rotation.y=p.spin===false?0.3:t*0.7;
      const e=p.explode?easeBack(clamp((u-0.25)/0.3)):0; parts.forEach(pp=>pp.o.position.y=pp.y0+pp.dy*e); return cam.position.distanceTo(look); },
    labels(){ if(!p.labels||!p.explode) return []; return parts.slice(0,p.labels.length).map((pp,i)=>{ pp.o.getWorldPosition(lab); return {v:lab.clone(),text:p.labels[i],i,side:i%2?1:-1}; }); } };
};

// react: clean close-up of one character (or the mate mascot) showing an emotion. p: who, face, act, bg, ring, mascot, mate, hold
T.react=(p={})=>{
  const bg=p.bg||'#f3e3c7'; const s=newScene(bg,8,20), cam=newCam(32); s.add(new THREE.HemisphereLight('#fff8ee','#b89a78',1.1)); sun(s,'#fff0dc',2.0,V(-2,5,5),3);
  ground(s,bg); const ring=put(s,mesh(new THREE.CircleGeometry(1.25,64),new THREE.MeshBasicMaterial({color:p.ring||'#ffffff',transparent:true,opacity:0.55}),false,false),0,1.35,-1.6);
  const people=[], mates=[]; let look;
  if(p.mascot){ const M=makeMate(p.mate||'calabaza',{face:p.face||'happy'}); M.g.scale.setScalar(M.rimY>0.9?1.05:1.35); s.add(M.g); mates.push(M); look=V(0,0.95,0); ring.position.set(0,1.0,-1.6); }
  else { const pp=makePerson({...PEOPLE[(p.who??0)%PEOPLE.length],face:p.face||'smile'}); s.add(pp.g); people.push(pp); look=V(0,1.5,0);
    if(p.hold!==false){ const M=makeMate(p.mate||'calabaza',{face:p.mateFace}); M.g.scale.setScalar(0.42); pp.hold(M.g); mates.push(M); } }
  const t0=p.act; const cues=[]; if(['jump','cheer','laugh'].includes(t0)) cues.push({u:0.05,type:'sparkle'}); if(t0==='shock') cues.push({u:0.08,type:'boomSoft'}); if(t0==='no') cues.push({u:0.1,type:'buzz'});
  return { scene:s, camera:cam, aperture:0.0016, maxblur:0.006, cues, people, mates, emo:{face:p.face,act:p.act},
    update(u,t){ const k=ease(u); if(p.mascot){ cam.position.set(lerp(0.3,0.1,k),lerp(1.35,1.2,k),lerp(5.4,4.7,k)); mates[0].g.rotation.y=Math.sin(t*1.6)*0.25; mates[0].g.position.y=Math.abs(Math.sin(t*(t0==='jump'?7:2.4)))*(t0==='jump'?0.35:0.05); }
      else { cam.position.set(lerp(0.35,0.12,k),lerp(1.6,1.5,k),lerp(3.6,3.0,k)); people[0].pose(-0.75+Math.sin(t*1.5)*0.06); people[0].head.rotation.y=Math.sin(t*0.9)*0.08; }
      cam.lookAt(look); ring.scale.setScalar(1+Math.sin(t*2)*0.03); return cam.position.distanceTo(look); } };
};

// board: flat 2D infographic on a solid background (explainer style). p.kind: dots | cards | checklist | poll | timeline | title
// dots {total, on, cols, label, sub, color} · cards {items:[{n,title,sub,ok}]} · checklist {rows:[{text,ok}]} · poll {question, options[]} · timeline {items:[{label,text}]} · title {text, sub}
T.board=(p={})=>{
  const bg=p.bg||'#16233a'; const s=new THREE.Scene(); s.background=new THREE.Color(bg); const cam=newCam(40);
  const cues=[]; const k=p.kind||'title';
  const n=k==='cards'?(p.items||[]).length:k==='checklist'?(p.rows||[]).length:k==='poll'?(p.options||[]).length:k==='timeline'?(p.items||[]).length:0;
  for(let i=0;i<n;i++) cues.push({u:0.1+i*(0.75/Math.max(1,n)),type:k==='checklist'?((p.rows[i].ok)?'ding':'buzz'):'pop'});
  if(k==='dots') cues.push({u:0.1,type:'tick'},{u:0.55,type:'ding'});
  return { scene:s, camera:cam, aperture:0, maxblur:0, no3d:true, cues, update(){ return 5; }, overlay:(c,u,t)=>{ if(p.scene&&p.scene!=='solid'&&p.scene!=='navygrid'){ c.save(); const zz=1.08+0.03*u; c.translate(W/2,H/2); c.scale(zz,zz); c.translate(-W/2,-H/2); f2scene(c,p.scene,t,{...p,bg:undefined}); f2detail(c,p.scene,t,p); (p.people||[]).forEach((q,i)=>{ const w=q.who??i; f2person(c,{skin:F2.skins[w%6],hair:F2.hairs[w%6],hairStyle:F2.styles[w%6],shirt:F2.shirts[w%8],...q,x:(q.x??0.5)*W,y:(q.y??0.8)*H,dur:3,delay:0,i},t,1); }); f2fore(c,p.scene,t,p); c.restore(); c.fillStyle='rgba(13,22,38,'+((p.people||[]).length?0.4:0.55)+')'; c.fillRect(0,0,W,H); } else { c.fillStyle=bg; c.fillRect(0,0,W,H); }
    const bs0=p.scale??E.tl?.style?.boardScale??1, bs=p.kind==='cards'?Math.min(bs0,1.18):p.kind==='timeline'?Math.min(bs0,1):p.kind==='checklist'?Math.min(bs0,1.12):p.kind==='poll'?Math.min(bs0,1.12):bs0; c.save(); c.translate(W/2,H*0.5); c.scale(bs,bs); c.translate(-W/2,-H*0.5); drawBoard(c,p,u,t); c.restore(); } };
};
function rr(c,x,y,w,h,r,fill){ c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=fill; c.fill(); }
function drawBoard0(c,p,u,t){
  const k=p.kind||'title', acc=p.color||E.accent, W2=W/2, top=p.top??(k==='dots'?640:760); c.save(); c.textAlign='center'; c.textBaseline='middle';
  const g=c.createRadialGradient(W2,H*0.45,50,W2,H*0.45,H*0.6); g.addColorStop(0,'rgba(255,255,255,0.07)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(0,0,W,H);
  const pop=(d)=>Math.max(0.001,easeOutBack(clamp(d/0.18)));
  if(k==='title'){ const bsc=p.scale??E.tl?.style?.boardScale??1, maxW=(W-120)/bsc; const fit=(w,sz,txt)=>{ c.font=w+' '+sz+'px Montserrat'; const m=c.measureText(txt).width; if(m>maxW){ sz=Math.floor(sz*maxW/m); c.font=w+' '+sz+'px Montserrat'; } return sz; }; const tlen=String(p.text||'').length, sz0=tlen<=4?320:tlen<=8?200:120; const sz=fit(900,sz0,p.text||''); c.fillStyle='#fff'; const sc=pop(u*3); c.save(); c.translate(W2,H*0.42); c.scale(sc,sc); c.lineJoin='round'; c.lineWidth=Math.round(sz/9); c.strokeStyle='rgba(13,22,38,0.85)'; c.strokeText(p.text||'',0,0); c.fillText(p.text||'',0,0); if(p.sub){ fit(800,sz0>120?64:52,p.sub); c.fillStyle=acc; c.fillText(p.sub,0,Math.max(100,sz*0.72));} c.restore(); }
  if(k==='dots'){ const total=p.total||100, cols=p.cols||10, on=p.on||0, rows=Math.ceil(total/cols), cell=Math.min(80,880/cols), r=cell*0.36; const x0=W2-cols*cell/2+cell/2, y0=top+40;
    const lit=Math.round(on*easeOut(clamp((u-0.08)/0.5)));
    for(let i=0;i<total;i++){ const x=x0+(i%cols)*cell, y=y0+Math.floor(i/cols)*cell; const a=clamp((u*1.6-i/total*0.4)*3); if(a<=0) continue; c.beginPath(); c.arc(x,y,r*a,0,Math.PI*2); c.fillStyle=i<lit?acc:'rgba(255,255,255,0.18)'; c.fill(); }
    const yl=y0+rows*cell+40; c.font='900 96px Montserrat'; c.fillStyle='#fff'; c.fillText(p.label||(lit+' / '+total),W2,yl+40); if(p.sub){ c.font='800 46px Montserrat'; c.fillStyle=acc; c.fillText(p.sub,W2,yl+120); } }
  if(k==='cards'){ const it=p.items||[], m=it.length, cw=Math.min(300,880/m-24), ch=cw*1.45, gap=24, x0=W2-(m*cw+(m-1)*gap)/2;
    it.forEach((q,i)=>{ const d=u-(0.1+i*0.75/m); if(d<0) return; const a=pop(d); const flip=clamp(d/0.25); const x=x0+i*(cw+gap)+cw/2, y=top+ch/2+60;
      c.save(); c.translate(x,y); c.scale(a*Math.max(0.05,Math.abs(Math.cos((1-flip)*Math.PI/2))),a); c.rotate((i-(m-1)/2)*0.04);
      rr(c,-cw/2,-ch/2,cw,ch,28,'#fffaf2'); c.lineWidth=6; c.strokeStyle=q.ok===false?'#d63c2f':q.ok===true?'#2f9e44':acc; c.stroke();
      c.font='900 '+Math.round(cw*0.42)+'px Montserrat'; c.fillStyle=q.ok===false?'#d63c2f':q.ok===true?'#2f9e44':'#1b120e'; c.fillText(q.n!=null?String(q.n):(q.ok===false?'✗':'✓'),0,-ch*0.18);
      let fsz=Math.round(cw*0.14); c.font='900 '+fsz+'px Montserrat'; while(c.measureText(q.title||'').width>cw-24&&fsz>18){ fsz-=2; c.font='900 '+fsz+'px Montserrat'; } c.fillStyle='#1b120e'; c.fillText(q.title||'',0,ch*0.18);
      if(q.sub){ c.font='800 '+Math.round(cw*0.085)+'px Montserrat'; c.fillStyle='#8a6a55'; c.fillText(q.sub,0,ch*0.32); } c.restore(); }); }
  if(k==='checklist'){ const rws=p.rows||[], m=rws.length, rh=Math.min(150,1000/m);
    rws.forEach((q,i)=>{ const d=u-(0.1+i*0.75/m); if(d<0) return; const a=easeOut(clamp(d/0.2)); const y=top+i*rh; c.save(); c.globalAlpha=a; c.translate((1-a)*-120,0);
      rr(c,110,y,W-220,rh-24,(rh-24)/2,'rgba(255,255,255,0.08)'); c.beginPath(); c.arc(110+(rh-24)/2,y+(rh-24)/2,(rh-24)/2-12,0,Math.PI*2); c.fillStyle=q.ok?'#2f9e44':'#d63c2f'; c.fill();
      c.fillStyle='#fff'; c.font='900 '+Math.round((rh-24)*0.45)+'px Montserrat'; c.fillText(q.ok?'✓':'✗',110+(rh-24)/2,y+(rh-24)/2+3);
      c.textAlign='left'; let fsz=Math.round((rh-24)*0.36); c.font='800 '+fsz+'px Montserrat'; while(c.measureText(q.text).width>W-220-(rh-24)-60&&fsz>20){ fsz-=2; c.font='800 '+fsz+'px Montserrat'; } c.fillText(q.text,110+(rh-24)+30,y+(rh-24)/2+2); c.restore(); }); }
  if(k==='poll'){ const op=p.options||[]; { let fs0=70; c.font='900 70px Montserrat'; const qw=c.measureText(p.question||'').width; if(qw>860){ fs0=Math.floor(70*860/qw); c.font=`900 ${fs0}px Montserrat`; } } c.fillStyle='#fff'; const qa=easeOut(clamp(u/0.15)); c.globalAlpha=qa; c.fillText(p.question||'',W2,top); c.globalAlpha=1;
    op.forEach((o,i)=>{ const d=u-(0.12+i*0.6/op.length); if(d<0) return; const a=pop(d); const y=top+150+i*150; c.save(); c.translate(W2,y); c.scale(a,a); c.font='900 60px Montserrat'; const w=c.measureText(o).width+120;
      rr(c,-w/2,-55,w,110,55,i===0?acc:'rgba(31,30,29,0.9)'); c.lineWidth=4; c.strokeStyle=i===0?'rgba(243,233,219,0.9)':'rgba(200,112,58,0.95)'; c.stroke(); c.fillStyle=i===0?'#1b120e':'#f3e9db'; c.fillText(o,0,4); c.restore(); });
    const hint=clamp((u-0.75)/0.1); if(hint>0&&p.cta!==false){ c.globalAlpha=hint; c.font='800 44px Montserrat'; c.fillStyle=acc; c.fillText('👇 '+(p.cta||'CONTALO EN LOS COMENTARIOS'),W2,top+150+op.length*150+30); c.globalAlpha=1; } }
  if(k==='timeline'){ const it=p.items||[], m=it.length, y=top+260, x0=200, x1=W-200; const prog=clamp((u-0.02)/0.45); c.strokeStyle='rgba(255,255,255,0.35)'; c.lineWidth=10; c.lineCap='round'; c.beginPath(); c.moveTo(x0,y); c.lineTo(x0+(x1-x0)*Math.max(0.02,prog),y); c.stroke();
    it.forEach((q,i)=>{ const fr=m===1?0.5:i/(m-1), x=x0+(x1-x0)*fr; const d=prog-fr*0.92; if(d<0) return; const a=pop(d*1.6); const up=i%2===0; c.save(); c.translate(x,y); c.scale(a,a); c.beginPath(); c.arc(0,0,30,0,Math.PI*2); c.fillStyle=acc; c.fill();
      const fit=(txt,font,size)=>{ c.font=`${font} ${size}px Montserrat`; let w=c.measureText(txt).width; if(w>430){ size=Math.floor(size*430/w); c.font=`${font} ${size}px Montserrat`; w=c.measureText(txt).width; } return Math.max(50-(x-w/2),Math.min(0,(W-50)-(x+w/2))); };
      let dx=fit(String(q.label||''),'900',72); c.fillStyle='#fff'; c.fillText(q.label||'',dx,up?-112:118); const lines=String(q.text||'').split('\n'); lines.forEach((l,j)=>{ dx=fit(l,'800',44); c.fillStyle=acc; c.fillText(l,dx,(up?-190:194)+j*50*(up?-1:1)); }); c.restore(); }); }
  c.restore();
}

// ---------------- flat 2D illustration (reference reel look) ----------------
// T.flat: a fully 2D vector scene drawn on the canvas: background scene, flat characters (big head, dot eyes), mate/termo props, label pills.
// p: scene (kitchen|park|plaza|patio|solid|navygrid), bg, people:[{x,y,s,skin,hair,hairStyle,shirt,stripe,stripes,pants,shorts,face,act,hold,look}],
//    objs:[{type:mate|madera|termo|bombilla|yerba|heart, x,y,s,color,bob,steam}], labels:[{text,x,y,tx,ty}], pass:{from,to}
const F2={ skins:['#f3cba6','#f6d7bb','#f1c6a0','#f5d2b2','#f6d7bb','#f2c9a4'], hairs:['#3a2416','#3a2416','#3a2416','#3a2416','#3a2416','#3a2416'],
  shirts:['#e5483a','#3b82f6','#2f9e44','#f59e0b','#7c3aed','#f4f1ea','#1f3b5c','#10b981'], styles:['short','long','curly','bun','short','cap'] };
function f2shade(hex,amt){ const n=parseInt(hex.slice(1),16); const f=v=>Math.max(0,Math.min(255,Math.round(amt<0?v*(1+amt):v+(255-v)*amt))); return '#'+((1<<24)+(f(n>>16)<<16)+(f((n>>8)&255)<<8)+f(n&255)).toString(16).slice(1); }
function f2ell(c,x,y,rx,ry,fill){ c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fillStyle=fill; c.fill(); }
function f2scene(c,name,t,p){
  const bg=p.bg||'#16233a'; if(F2S[name]) return F2S[name](c,t,p);
  if(name==='kitchen'){ c.fillStyle=p.wall||'#3f6577'; c.fillRect(0,0,W,H); c.fillStyle='rgba(0,0,0,0.10)'; for(let x=0;x<W;x+=72) c.fillRect(x,0,5,1300);
    c.fillStyle='#6b4428'; c.fillRect(0,330,W,26); c.fillStyle='#4e3019'; c.fillRect(0,356,W,10);
    [['#e5483a',90,70,96],['#f2c94c',220,56,120],['#9fd3f2',330,64,84],['#7fb069',820,58,110],['#f4f1ea',930,70,90]].forEach(([col,x,w,h])=>{ rr(c,x,330-h,w,h,10,col); rr(c,x+6,330-h-14,w-12,18,6,f2shade(col,-0.35)); });
    c.fillStyle='#2f4d5c'; c.fillRect(0,1300,W,H-1300); return; }
  if(name==='park'||name==='plaza'){ const eve=name==='plaza'||p.time==='evening';
    const g=c.createLinearGradient(0,0,0,950); if(eve){ g.addColorStop(0,'#ff8f6b'); g.addColorStop(1,'#ffd59a'); } else { g.addColorStop(0,'#7cc8f0'); g.addColorStop(1,'#cdeefd'); } c.fillStyle=g; c.fillRect(0,0,W,950);
    if(eve){ f2ell(c,780,700,110,110,'rgba(255,240,200,0.9)'); } else f2ell(c,860,240,70,70,'#fff4c2');
    [[180,330,1],[700,250,0.8],[460,520,0.6]].forEach(([x,y,s],i)=>{ const dx=Math.sin(t*0.3+i)*20; c.fillStyle=eve?'rgba(255,240,225,0.85)':'#ffffff'; [[0,0,60],[55,-20,72],[115,0,56],[55,18,60]].forEach(([a,b,r])=>{ c.beginPath(); c.arc(x+dx+a*s,y+b*s,r*s,0,Math.PI*2); c.fill(); }); });
    if(name==='plaza'){ c.fillStyle='#5c4a72'; [[0,620,160],[150,700,120],[270,560,180],[460,680,140],[600,600,170],[780,660,130],[910,580,170]].forEach(([x,y,w])=>c.fillRect(x,y,w,950-y)); c.fillStyle='rgba(255,220,140,0.8)'; for(let i=0;i<26;i++){ const x=(i*137)%1040+20, y=640+((i*71)%260); c.fillRect(x,y,14,20); } }
    else { for(let i=0;i<9;i++){ const x=i*135+20, r=90+((i*37)%40); c.fillStyle='#4f8f3a'; c.beginPath(); c.arc(x,930-r*0.6,r,0,Math.PI*2); c.fill(); c.fillStyle='#5a3a22'; c.fillRect(x-8,900,16,60); } }
    for(let i=0;i<12;i++){ c.fillStyle=name==='plaza'?(i%2?'#c9a27a':'#bf9670'):(i%2?'#5fae3e':'#56a238'); c.fillRect(0,950+i*85,W,85); }
    if(name==='plaza'){ c.fillStyle='#3a2f45'; c.fillRect(920,560,14,500); f2ell(c,927,555,34,22,'#fff1b8'); } return; }
  if(name==='beach'){ const g=c.createLinearGradient(0,0,0,900); g.addColorStop(0,p.time==='evening'?'#ff9a76':'#6cc3ee'); g.addColorStop(1,p.time==='evening'?'#ffd8a0':'#d4f0fb'); c.fillStyle=g; c.fillRect(0,0,W,900);
    f2ell(c,760,p.time==='evening'?820:260,90,90,p.time==='evening'?'rgba(255,236,190,0.95)':'#fff4c2'); c.fillStyle='#2f86c6'; c.fillRect(0,880,W,240); c.strokeStyle='rgba(255,255,255,0.55)'; c.lineWidth=6; c.lineCap='round';
    for(let i=0;i<10;i++){ const x=((i*173+t*40)%(W+200))-100, y=920+(i%4)*48; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+30,y-14,x+60,y); c.stroke(); } c.fillStyle='#ffffff'; c.fillRect(0,1110,W,16); c.fillStyle='#f0d29a'; c.fillRect(0,1120,W,H-1120);
    c.fillStyle='rgba(180,140,80,0.25)'; for(let i=0;i<40;i++) c.fillRect((i*211)%W,1160+(i*97)%700,10,6); c.fillStyle='#e5483a'; c.beginPath(); c.moveTo(150,700); c.lineTo(330,760); c.lineTo(-30,760); c.fill(); c.fillStyle='#f4f1ea'; c.fillRect(145,700,10,440); return; }
  if(name==='patio'){ c.fillStyle='#f1e4cf'; c.fillRect(0,0,W,1100); c.strokeStyle='rgba(120,80,40,0.10)'; c.lineWidth=4; for(let y=0;y<1100;y+=90){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); }
    rr(c,90,420,240,330,18,'#9fd3f2'); c.fillStyle='#f4f1ea'; c.fillRect(205,420,10,330); c.fillRect(90,580,240,10); rr(c,800,820,150,170,20,'#c96a4b'); c.fillStyle='#2f9e44'; [[875,780,70],[830,800,50],[925,800,55]].forEach(([x,y,r])=>{ c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill(); });
    c.fillStyle='#c96a4b'; c.fillRect(0,1100,W,H-1100); c.strokeStyle='rgba(0,0,0,0.12)'; for(let y=1100;y<H;y+=110){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); } for(let x=0;x<W;x+=150){ c.beginPath(); c.moveTo(x,1100); c.lineTo(x,H); c.stroke(); } return; }
  // solid / navygrid: one color with a soft center glow (navygrid adds a faint grid + stars)
  c.fillStyle=bg; c.fillRect(0,0,W,H); const g=c.createRadialGradient(W/2,H*0.5,40,W/2,H*0.5,H*0.6); g.addColorStop(0,'rgba(255,255,255,0.16)'); g.addColorStop(1,'rgba(0,0,0,0.10)'); c.fillStyle=g; c.fillRect(0,0,W,H);
  if(name==='navygrid'){ c.strokeStyle='rgba(255,255,255,0.05)'; c.lineWidth=2; for(let x=0;x<W;x+=72){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,H); c.stroke(); } for(let y=0;y<H;y+=72){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); }
    for(let i=0;i<40;i++){ const x=(i*263)%W, y=(i*419)%H; c.fillStyle=`rgba(255,255,255,${0.15+0.25*Math.abs(Math.sin(t*1.5+i))})`; c.fillRect(x,y,4,4); } }
  if(p.ring){ c.beginPath(); c.arc(W/2,H*0.52,420,0,Math.PI*2); c.fillStyle=p.ring; c.globalAlpha=0.9; c.fill(); c.globalAlpha=1; }
}
function f2kettle(c,x,y,s){ c.save(); c.translate(x,y); f2ell(c,0,-s*0.38,s*0.5,s*0.4,'#c9ced4'); c.fillStyle='#aab1b9'; c.fillRect(-s*0.5,-s*0.38,s,s*0.38); f2ell(c,0,0,s*0.5,s*0.08,'#9aa1a9'); c.strokeStyle='#2a2f36'; c.lineWidth=s*0.07; c.beginPath(); c.arc(0,-s*0.72,s*0.28,Math.PI,0); c.stroke();
  c.strokeStyle='#aab1b9'; c.lineWidth=s*0.12; c.beginPath(); c.moveTo(s*0.4,-s*0.3); c.lineTo(s*0.75,-s*0.62); c.stroke(); f2ell(c,0,-s*0.78,s*0.08,s*0.05,'#2a2f36'); c.restore(); }
function f2bench(c,x,y,w,col){ c.fillStyle=col||'#8a5a34'; rr(c,x-w/2,y-w*0.32,w,w*0.07,6,col||'#8a5a34'); rr(c,x-w/2,y-w*0.2,w,w*0.07,6,col||'#8a5a34'); c.fillStyle='#3a2f2a'; c.fillRect(x-w*0.42,y-w*0.14,w*0.05,w*0.14); c.fillRect(x+w*0.37,y-w*0.14,w*0.05,w*0.14); c.fillRect(x-w*0.45,y-w*0.36,w*0.04,w*0.22); c.fillRect(x+w*0.41,y-w*0.36,w*0.04,w*0.22); }
function f2lamp(c,x,y,h,on){ c.fillStyle='#2f2a36'; c.fillRect(x-6,y-h,12,h); rr(c,x-26,y-h-40,52,44,10,'#2f2a36'); f2ell(c,x,y-h-16,16,14,on?'#ffe7a8':'#d9d4c8'); if(on){ const g=c.createRadialGradient(x,y-h-16,4,x,y-h-16,120); g.addColorStop(0,'rgba(255,220,140,0.45)'); g.addColorStop(1,'rgba(255,220,140,0)'); c.fillStyle=g; c.fillRect(x-120,y-h-136,240,240); } }
function f2lights(c,x0,x1,y,sag,t,n){ c.strokeStyle='rgba(40,30,30,0.6)'; c.lineWidth=3; c.beginPath(); for(let i=0;i<=40;i++){ const u=i/40, x=x0+(x1-x0)*u, yy=y+Math.sin(u*Math.PI)*sag; i?c.lineTo(x,yy):c.moveTo(x,yy); } c.stroke();
  const cols=['#ffd36a','#ff8a5a','#9fe3ff','#ffffff','#ffb3d1']; for(let i=1;i<n;i++){ const u=i/n, x=x0+(x1-x0)*u, yy=y+Math.sin(u*Math.PI)*sag+10; const a=0.75+0.25*Math.sin(t*3+i); c.globalAlpha=a; f2ell(c,x,yy,9,12,cols[i%5]); c.globalAlpha=1; } }
function f2bird(c,x,y,s,t){ const w=Math.sin(t*9)*0.5; c.strokeStyle='#2a2f3a'; c.lineWidth=4; c.lineCap='round'; c.beginPath(); c.moveTo(x-s,y-s*w*0.6); c.quadraticCurveTo(x-s*0.4,y-s*0.5,x,y); c.quadraticCurveTo(x+s*0.4,y-s*0.5,x+s,y-s*w*0.6); c.stroke(); }
function f2detail(c,name,t,p){
  if(name==='kitchen'){ const ty=(p.tableY||0.66)*H;
    // backsplash tiles behind the counter
    c.fillStyle='#e9efe9'; c.fillRect(0,ty-230,W,230); c.strokeStyle='rgba(60,90,100,0.18)'; c.lineWidth=3; for(let x=0;x<W;x+=60){ c.beginPath(); c.moveTo(x,ty-230); c.lineTo(x,ty); c.stroke(); } for(let y=ty-230;y<ty;y+=60){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); }
    // window with curtains
    const wx=330, wy=470, ww=300, wh=300; rr(c,wx-14,wy-14,ww+28,wh+28,14,'#f4f1ea'); const sk=c.createLinearGradient(0,wy,0,wy+wh); sk.addColorStop(0,'#9fd6f2'); sk.addColorStop(1,'#dff3fb'); c.fillStyle=sk; c.fillRect(wx,wy,ww,wh); f2ell(c,wx+210,wy+90,40,22,'#ffffff'); c.fillStyle='#f4f1ea'; c.fillRect(wx+ww/2-5,wy,10,wh); c.fillRect(wx,wy+wh/2-5,ww,10);
    c.fillStyle='#f2c94c'; c.beginPath(); c.moveTo(wx-30,wy-30); c.lineTo(wx+70,wy-30); c.quadraticCurveTo(wx+10,wy+150,wx+30,wy+wh+10); c.lineTo(wx-30,wy+wh+10); c.fill(); c.beginPath(); c.moveTo(wx+ww+30,wy-30); c.lineTo(wx+ww-70,wy-30); c.quadraticCurveTo(wx+ww-10,wy+150,wx+ww-30,wy+wh+10); c.lineTo(wx+ww+30,wy+wh+10); c.fill(); c.fillStyle='#8a5a34'; c.fillRect(wx-50,wy-40,ww+100,12);
    // clock
    f2ell(c,860,560,62,62,'#f4f1ea'); c.strokeStyle='#2a2f36'; c.lineWidth=7; c.beginPath(); c.arc(860,560,62,0,Math.PI*2); c.stroke(); c.lineWidth=6; c.beginPath(); c.moveTo(860,560); c.lineTo(860+Math.sin(t*0.6)*38,560-Math.cos(t*0.6)*38); c.moveTo(860,560); c.lineTo(860+22,560+8); c.stroke();
    // hanging plant
    c.strokeStyle='#5a3a22'; c.lineWidth=3; c.beginPath(); c.moveTo(130,366); c.lineTo(110,450); c.moveTo(130,366); c.lineTo(150,450); c.stroke(); rr(c,95,450,70,52,12,'#c96a4b'); c.fillStyle='#3f8f3a'; for(let i=0;i<7;i++){ c.beginPath(); c.ellipse(105+i*9,505+i*16,10,18,0.4,0,Math.PI*2); c.fill(); }
    return; }
  if(name==='patio'){ // parrilla, string lights, chair
    rr(c,600,690,340,410,10,'#b5532f'); c.strokeStyle='rgba(60,20,10,0.25)'; c.lineWidth=3; for(let y=710;y<1100;y+=34){ c.beginPath(); c.moveTo(600,y); c.lineTo(940,y); c.stroke(); for(let x=600+((y/34)%2)*30;x<940;x+=60){ c.beginPath(); c.moveTo(x,y); c.lineTo(x,y+34); c.stroke(); } }
    rr(c,640,820,260,150,8,'#2a1a14'); const g=c.createLinearGradient(0,900,0,970); g.addColorStop(0,'rgba(255,120,40,0)'); g.addColorStop(1,'rgba(255,140,60,'+(0.55+0.15*Math.sin(t*5))+')'); c.fillStyle=g; c.fillRect(640,880,260,90); c.strokeStyle='#5a5a5a'; c.lineWidth=4; for(let x=650;x<900;x+=22){ c.beginPath(); c.moveTo(x,850); c.lineTo(x,870); c.stroke(); } c.fillRect(640,852,260,4);
    rr(c,720,560,100,140,6,'#a8472a'); f2lights(c,-20,W+20,170,90,t,14);
    c.fillStyle='#8a5a34'; rr(c,110,980,120,16,4,'#8a5a34'); c.fillRect(112,860,14,240); c.fillRect(214,996,14,104); c.fillRect(112,996,14,104); rr(c,108,860,24,140,6,'#8a5a34'); return; }
  if(name==='park'){ c.fillStyle='#d9c79a'; c.beginPath(); c.moveTo(380,955); c.lineTo(700,955); c.lineTo(1080,1920); c.lineTo(-200,1920); c.fill(); c.fillStyle='rgba(0,0,0,0.05)'; for(let y=980;y<1920;y+=70) c.fillRect(0,y,W,6);
    f2bench(c,860,1010,190); f2lamp(c,160,1000,330,false); const r=rng(9); for(let i=0;i<70;i++){ const x=r()*W, y=1000+r()*880; if(x>300&&x<800&&y<1300) continue; f2ell(c,x,y,7,7,['#ffffff','#ffd94a','#f28bb0','#b9a3ff'][i%4]); }
    for(let i=0;i<3;i++) f2bird(c,(200+i*90+t*40)%(W+200)-100,200+i*30,22,t+i); return; }
  if(name==='plaza'){ f2lights(c,-20,W+20,560,110,t,16); f2bench(c,180,1080,200,'#6b4a3a'); f2lamp(c,920,1060,0,false);
    for(let i=0;i<4;i++){ const x=380+i*95+Math.sin(t*2+i)*6, y=1330+(i%2)*26, k=0.8; f2ell(c,x,y+10,20*k,5*k,'rgba(0,0,0,0.15)'); f2ell(c,x,y,22*k,14*k,'#8a8f9a'); f2ell(c,x+16*k,y-12*k,9*k,9*k,'#6b707a'); f2ell(c,x+22*k,y-12*k,3*k,2*k,'#e0a040'); } return; }
  if(name==='beach'){ c.strokeStyle='#f4f1ea'; c.lineWidth=10; c.beginPath(); c.moveTo(860,1380); c.lineTo(840,1080); c.stroke(); c.fillStyle='#e5483a'; c.beginPath(); c.moveTo(640,1110); c.quadraticCurveTo(840,960,1040,1110); c.fill(); c.fillStyle='#ffffff'; c.beginPath(); c.moveTo(780,1060); c.lineTo(840,1010); c.lineTo(900,1060); c.fill();
    rr(c,620,1400,260,90,10,'#3b82f6'); c.fillStyle='#ffffff'; for(let x=640;x<870;x+=50) c.fillRect(x,1400,18,90); for(let i=0;i<3;i++) f2bird(c,(150+i*120+t*35)%(W+200)-100,240+i*40,26,t+i); return; }
}
function f2fore(c,name,t,p){ if(name!=='kitchen'||p.table===false) return; const ty=(p.tableY||0.66)*H;
  const g=c.createLinearGradient(0,ty,0,ty+340); g.addColorStop(0,'#9a6a40'); g.addColorStop(1,'#5e3a20'); c.fillStyle=g; c.fillRect(0,ty+18,W,330); c.fillStyle='#b98352'; c.fillRect(0,ty-12,W,34);
  c.fillStyle='rgba(0,0,0,0.12)'; for(let y=ty+70;y<ty+340;y+=46) c.fillRect(0,y,W,4); c.fillStyle='#2a1d16'; c.fillRect(0,ty+348,W,H-ty-348);
  (p.tableObjs||[]).forEach((o,i)=>f2obj(c,{...o,y:o.y??(ty/H+0.005)},1,t,3,i));
  if(p.counterProps!==false){ f2kettle(c,955,ty-10,92); f2yerba(c,90,ty-8,118,'#2f9e44'); rr(c,150,ty-52,44,46,9,'#f4f1ea'); rr(c,150,ty-62,44,14,5,'#c96a4b'); } }
function f2mate(c,x,y,s,type,t,o={}){ // bottom-center at (x,y), s = height
  c.save(); c.translate(x,y); if(o.rot) c.rotate(o.rot);
  const w=s*0.98, h=s*0.82, cy=-h/2; c.fillStyle='rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(0,0,w*0.42,s*0.05,0,0,Math.PI*2); c.fill();
  // bombilla behind the rim
  const bx=s*0.06, by=-h*0.98; if(!o.nobomb){ c.strokeStyle='#cfd6dd'; c.lineWidth=Math.max(3,s*0.06); c.lineCap='round'; c.beginPath(); c.moveTo(bx,by+s*0.1); c.lineTo(bx+s*0.18,by-s*0.55); c.stroke(); c.strokeStyle='#e9eef2'; c.lineWidth=Math.max(2,s*0.025); c.beginPath(); c.moveTo(bx+s*0.02,by+s*0.05); c.lineTo(bx+s*0.18,by-s*0.5); c.stroke(); }
  if(!o.nobomb) rr(c,bx+s*0.13,by-s*0.62,s*0.1,s*0.1,s*0.03,'#b98a2e');
  let base=o.color||(type==='madera'?'#a0673a':type==='acero'?'#9aa6b2':type==='imperial'?'#5a3622':'#c07438');
  const g=c.createRadialGradient(-w*0.18,cy-h*0.15,s*0.05,0,cy,w*0.6); g.addColorStop(0,f2shade(base,0.28)); g.addColorStop(1,f2shade(base,-0.32)); c.fillStyle=g; c.beginPath(); c.ellipse(0,cy,w/2,h/2,0,0,Math.PI*2); c.fill();
  c.save(); c.beginPath(); c.ellipse(0,cy,w/2,h/2,0,0,Math.PI*2); c.clip();
  if(type==='madera'){ c.strokeStyle='rgba(60,30,10,0.25)'; c.lineWidth=Math.max(1.5,s*0.012); for(let i=-2;i<=2;i++){ c.beginPath(); c.ellipse(i*w*0.1,cy,w*0.06+Math.abs(i)*w*0.06,h*0.42,0,0,Math.PI*2); c.stroke(); } }
  else { c.setLineDash([s*0.05,s*0.035]); c.strokeStyle='rgba(60,25,8,0.55)'; c.lineWidth=Math.max(1.5,s*0.016); [0.05,0.28].forEach(k=>{ c.beginPath(); c.ellipse(0,cy+h*k,w*0.47,h*0.1,0,0,Math.PI); c.stroke(); }); c.setLineDash([]); }
  c.restore();
  c.strokeStyle='rgba(255,255,255,0.35)'; c.lineWidth=Math.max(2,s*0.035); c.beginPath(); c.ellipse(0,cy,w*0.36,h*0.36,0,Math.PI*1.08,Math.PI*1.38); c.stroke();
  // rim + yerba
  if(type==='imperial'){ rr(c,-w*0.36,-h*1.02,w*0.72,h*0.16,s*0.04,'#d6dde3'); }
  f2ell(c,0,-h*0.93,w*0.33,h*0.09,type==='acero'?'#c4ccd4':'#dfe5ea'); if(o.empty){ f2ell(c,0,-h*0.93,w*0.28,h*0.065,'#5a3420'); f2ell(c,0,-h*0.915,w*0.2,h*0.04,'#3e2214'); } else { f2ell(c,0,-h*0.93,w*0.28,h*0.065,'#6fae3a'); f2ell(c,-w*0.06,-h*0.945,w*0.12,h*0.025,'#8ccc52'); }
  // bombilla in front of yerba (top part)
  if(!o.nobomb){ c.strokeStyle='#d7dde3'; c.lineWidth=Math.max(3,s*0.055); c.beginPath(); c.moveTo(bx+s*0.03,-h*0.95); c.lineTo(bx+s*0.18,by-s*0.55); c.stroke(); }
  if(o.steam){ c.strokeStyle='rgba(255,255,255,0.55)'; c.lineWidth=Math.max(3,s*0.03); for(let i=0;i<3;i++){ const ph=(t*0.8+i/3)%1; c.globalAlpha=Math.sin(ph*Math.PI)*0.8; c.beginPath(); const x0=(i-1)*w*0.15, y0=-h*1.05-ph*s*0.6; c.moveTo(x0,y0); c.bezierCurveTo(x0+s*0.08,y0-s*0.12,x0-s*0.08,y0-s*0.22,x0,y0-s*0.32); c.stroke(); } c.globalAlpha=1; }
  if(o.face){ const fy=cy+h*0.02; c.fillStyle='#1b120e'; const blink=(t%3.2)<0.12; if(blink){ c.fillRect(-w*0.17-s*0.035,fy,s*0.07,s*0.012); c.fillRect(w*0.17-s*0.035,fy,s*0.07,s*0.012); } else { f2ell(c,-w*0.17,fy,s*0.035,s*0.045,'#1b120e'); f2ell(c,w*0.17,fy,s*0.035,s*0.045,'#1b120e'); }
    c.strokeStyle='#1b120e'; c.lineWidth=s*0.025; c.beginPath(); if(o.face==='surprised') { f2ell(c,0,fy+h*0.18,s*0.045,s*0.06,'#5a1f14'); } else { c.arc(0,fy+h*0.08,s*0.09,0.15*Math.PI,0.85*Math.PI); c.stroke(); } f2ell(c,-w*0.3,fy+h*0.1,s*0.05,s*0.03,'rgba(255,120,120,0.45)'); f2ell(c,w*0.3,fy+h*0.1,s*0.05,s*0.03,'rgba(255,120,120,0.45)'); }
  c.restore();
}
function f2termo(c,x,y,s,col,o={}){ c.save(); c.translate(x,y); if(o.rot) c.rotate(o.rot); const w=s*0.3; col=col||'#2f6f9f';
  const g=c.createLinearGradient(-w/2,0,w/2,0); g.addColorStop(0,f2shade(col,0.18)); g.addColorStop(0.6,col); g.addColorStop(1,f2shade(col,-0.3)); rr(c,-w/2,-s*0.86,w,s*0.86,w*0.22,g);
  rr(c,-w*0.42,-s,w*0.84,s*0.17,w*0.15,'#2a2f36'); rr(c,w*0.25,-s*0.95,w*0.32,s*0.07,w*0.06,'#2a2f36'); c.fillStyle='rgba(255,255,255,0.28)'; c.fillRect(-w*0.32,-s*0.78,w*0.1,s*0.66); rr(c,-w/2,-s*0.5,w,s*0.08,4,'rgba(0,0,0,0.15)'); c.restore(); }
function f2yerba(c,x,y,s,col){ c.save(); c.translate(x,y); const w=s*0.62; rr(c,-w/2,-s,w,s,s*0.04,'#f2e6cf'); c.fillStyle=col||'#2f9e44'; c.fillRect(-w/2,-s*0.62,w,s*0.3); c.fillStyle='#fff'; c.font=`900 ${Math.round(s*0.11)}px Montserrat`; c.textAlign='center'; c.textBaseline='middle'; c.fillText('YERBA',0,-s*0.47); c.fillStyle='#c96a4b'; c.fillRect(-w/2,-s*0.98,w,s*0.06); f2ell(c,0,-s*0.18,s*0.12,s*0.09,'#6fae3a'); c.restore(); }
function f2heart(c,x,y,s,col){ c.save(); c.translate(x,y); c.scale(s/100,s/100); c.fillStyle=col||'#e5483a'; c.beginPath(); c.moveTo(0,30); c.bezierCurveTo(-60,-10,-40,-60,0,-30); c.bezierCurveTo(40,-60,60,-10,0,30); c.fill(); c.restore(); }
function f2face(c,face,k,t,hx,hy){ const ex=24*k, ey=hy-6*k, ink='#1b120e'; c.fillStyle=ink; c.strokeStyle=ink; c.lineCap='round'; c.lineWidth=6*k;
  const blink=(t+hx*0.01)%3.4<0.12&&(face==='neutral'||face==='smile'||face==='surprised');
  const dot=(x,r)=>{ if(blink){ c.fillRect(x-r,ey-2*k,2*r,4*k); } else f2ell(c,x,ey,r,r*1.2,ink); };
  const arcEye=(x)=>{ c.beginPath(); c.arc(x,ey+4*k,9*k,1.15*Math.PI,1.85*Math.PI); c.stroke(); };
  if(face==='happy'||face==='laugh'||face==='proud') { arcEye(hx-ex); arcEye(hx+ex); }
  else if(face==='love'){ f2heart(c,hx-ex,ey+4*k,26*k,'#e5483a'); f2heart(c,hx+ex,ey+4*k,26*k,'#e5483a'); }
  else if(face==='bored'||face==='disgusted'){ const ry=(face==='bored'?3.5:5)*k; f2ell(c,hx-ex,ey+2*k,8*k,ry,ink); f2ell(c,hx+ex,ey+2*k,8*k,ry,ink); }
  else if(face==='pain'){ c.lineWidth=5*k; c.beginPath(); for(const sd of [-1,1]){ c.moveTo(hx+sd*ex-sd*9*k,ey-7*k); c.lineTo(hx+sd*ex+sd*6*k,ey); c.lineTo(hx+sd*ex-sd*9*k,ey+7*k); } c.stroke(); }
  else { const r=(face==='surprised'||face==='outraged')?10*k:7.5*k; dot(hx-ex,r); dot(hx+ex,r); }
  c.lineWidth=5*k; c.beginPath();
  if(face==='surprised'){ c.moveTo(hx-ex-10*k,ey-22*k); c.lineTo(hx-ex+10*k,ey-26*k); c.moveTo(hx+ex-10*k,ey-26*k); c.lineTo(hx+ex+10*k,ey-22*k); }
  if(face==='bored'){ c.moveTo(hx-ex-11*k,ey-13*k); c.lineTo(hx-ex+11*k,ey-13*k); c.moveTo(hx+ex-11*k,ey-13*k); c.lineTo(hx+ex+11*k,ey-13*k); }
  if(face==='confused'||face==='disgusted'){ c.moveTo(hx-ex-11*k,ey-25*k); c.lineTo(hx-ex+10*k,ey-21*k); c.moveTo(hx+ex-10*k,ey-13*k); c.lineTo(hx+ex+12*k,ey-20*k); }
  if(face==='sad'||face==='worried'){ c.moveTo(hx-ex-10*k,ey-16*k); c.lineTo(hx-ex+10*k,ey-22*k); c.moveTo(hx+ex-10*k,ey-22*k); c.lineTo(hx+ex+10*k,ey-16*k); }
  if(face==='angry'||face==='outraged'||face==='pain'){ c.moveTo(hx-ex-12*k,ey-24*k); c.lineTo(hx-ex+10*k,ey-14*k); c.moveTo(hx+ex-10*k,ey-14*k); c.lineTo(hx+ex+12*k,ey-24*k); }
  c.stroke(); const my=hy+26*k; c.lineWidth=6*k; c.beginPath();
  if(face==='outraged'){ f2ell(c,hx,my+7*k,13*k,16*k,'#5a1f14'); }
  else if(face==='pain'){ f2ell(c,hx,my+4*k,17*k,9*k,'#5a1f14'); }
  else if(face==='bored'){ c.moveTo(hx-12*k,my+4*k); c.lineTo(hx+12*k,my+4*k); c.stroke(); }
  else if(face==='confused'){ c.moveTo(hx-11*k,my+8*k); c.lineTo(hx+11*k,my-2*k); c.stroke(); }
  else if(face==='worried'||face==='disgusted'){ c.arc(hx,my+15*k,10*k,1.2*Math.PI,1.8*Math.PI); c.stroke(); if(face==='disgusted'){ f2ell(c,hx+4*k,my+10*k,6*k,7*k,'#e56b6b'); } }
  else if(face==='surprised'){ f2ell(c,hx,my+4*k,9*k,12*k,'#5a1f14'); }
  else if(face==='laugh'||face==='happy'){ c.moveTo(hx-20*k,my-4*k); c.quadraticCurveTo(hx,my+(face==='laugh'?34:26)*k,hx+20*k,my-4*k); c.closePath(); c.fillStyle='#5a1f14'; c.fill(); }
  else if(face==='sad'||face==='angry'){ c.arc(hx,my+16*k,13*k,1.2*Math.PI,1.8*Math.PI); c.stroke(); }
  else if(face==='sip'){ f2ell(c,hx,my+2*k,9*k,9*k,'#5a1f14'); }
  else if(face==='neutral'){ c.moveTo(hx-9*k,my+2*k); c.lineTo(hx+9*k,my+2*k); c.stroke(); }
  else { c.arc(hx,my-6*k,15*k,0.2*Math.PI,0.8*Math.PI); c.stroke(); }
  f2ell(c,hx-40*k,hy+14*k,11*k,7*k,'rgba(240,110,100,0.35)'); f2ell(c,hx+40*k,hy+14*k,11*k,7*k,'rgba(240,110,100,0.35)'); }
// 2-bone IK: shoulder S, hand target T -> elbow; the elbow bends outwards (side = -1 left, +1 right)
function f2ik(Sx,Sy,Tx,Ty,L1,L2,side,out){ const dx=Tx-Sx, dy=Ty-Sy; let d=Math.hypot(dx,dy)||1e-3; const maxD=(L1+L2)*0.995; const k=Math.min(1,maxD/d); d=Math.min(d,maxD); const tx=Sx+dx*k, ty=Sy+dy*k;
  const a=Math.atan2(dy,dx), cb=clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1), bb=Math.acos(cb); const e1=[Sx+Math.cos(a+bb)*L1,Sy+Math.sin(a+bb)*L1], e2=[Sx+Math.cos(a-bb)*L1,Sy+Math.sin(a-bb)*L1];
  const pick=out?(e1[0]*side>e2[0]*side?e1:e2):(e1[1]+e1[0]*side*0.25)>(e2[1]+e2[0]*side*0.25)?e1:e2; return {e:pick,h:[tx,ty]}; }
// hand targets per act (local units of a 520 px figure; y up is negative). Returns {L:[x,y],R:[x,y], sipK}
function f2targets(o,act,t,u,HX,HY){ const sw=Math.sin(t*2.1+(o.i||0)), rest=side=>[side*60+side*2*sw,-160+2*Math.cos(t*2.1)];
  const T={L:rest(-1),R:rest(1)}; const hold=o.hold;
  const chest=[22,-212], hip=[-74,-178];
  if(hold==='mate'||hold==='both'||o.carry) T.R=chest; if(hold==='termo'||hold==='both') T.L=hip;
  let sipK=0;
  if(act==='drink'){ const cyc=(t*0.55+0.15)%1; sipK=cyc<0.15?easeInOut(cyc/0.15):cyc<0.6?1:cyc<0.75?1-easeInOut((cyc-0.6)/0.15):0; const ms=76, rr0=-0.25*sipK, tx=0.24*ms, ty=-1.37*ms, ox=-0.3*ms+tx*Math.cos(rr0)-ty*Math.sin(rr0), oy=0.36*ms+tx*Math.sin(rr0)+ty*Math.cos(rr0); const mouth=[HX-ox,HY+28-oy]; T.R=[chest[0]+(mouth[0]-chest[0])*sipK,chest[1]+(mouth[1]-chest[1])*sipK]; }
  if(act==='pass'||act==='offer'){ const r=easeOut(clamp(u/0.25)); T.R=[chest[0]+(168-chest[0])*r,chest[1]+(-300-chest[1])*r]; }
  if(act==='receive'){ const r=easeOut(clamp((u-0.3)/0.3)); T.R=[74+(168-74)*r,-150+(-300+150)*r]; }
  if(act==='point') T.R=[198,-342];  // almost straight, so the whole arm shows beside the body
  if(act==='wave') T.R=[118+26*Math.sin(t*10),-540];
  if(act==='cheer'||act==='jump'){ T.L=[-96,-565+14*Math.sin(t*10)]; T.R=[96,-565-14*Math.sin(t*10)]; }
  if(act==='shock'){ T.L=[-92,-440]; T.R=[92,-440]; }
  if(act==='hug'){ const fl=6*Math.sin(t*6); T.L=[-158,-292+fl]; T.R=[158,-292-fl]; }
  if(act==='laugh'){ T.L=[-40,-215]; T.R=[40,-215]; }
  if(act==='sigh'){ T.L=[-70,-140]; T.R=[70,-140]; }
  if(o.item) T.R=chest;
  if(act==='think') T.L=[-16,-352+3*Math.sin(t*1.5)]; if(act==='talk') T.L=[-134+10*Math.sin(t*4.4),-258+14*Math.sin(t*5.2)]; if(act==='whisper') T.L=[-44,-392];
  if(act==='shrug'){ T.L=[-150,-330+6*Math.sin(t*2.2)]; if(!hold&&!o.item) T.R=[150,-330+6*Math.sin(t*2.2)]; }
  if(act==='phone') T.R=[36,-300]; if(act==='blow') T.R=[26,-292]; if(act==='shake') T.R=[22+10*Math.sin(t*16),-212+14*Math.sin(t*16)];
  // pouring: the gourd is held low, the flask is tilted so that its spout ends right above the opening of the gourd
  if(act==='pour'){ const pk=easeOut(clamp(u/0.25)); T.R=[chest[0]+(44-chest[0])*pk,chest[1]+(-196-chest[1])*pk]; T.L=[hip[0]+(-47-hip[0])*pk,hip[1]+(-272-hip[1])*pk]; T.pourK=pk; }
  // ease in from the rest pose at the start of the shot so arms never pop
  if(o.armL) T.L=o.armL; if(o.armR) T.R=o.armR;
  const bl=o.stage?1:easeOut(clamp(t/0.35)); for(const nm of ['L','R']){ const r=rest(nm==='L'?-1:1); if(T[nm]!==r) T[nm]=[r[0]+(T[nm][0]-r[0])*bl,r[1]+(T[nm][1]-r[1])*bl]; }
  return {...T,sipK}; }
const F2ITEM={ yerba:(c,k)=>f2yerba(c,0,26*k,108*k,'#2f9e44'), pava:(c,k)=>f2kettle(c,0,30*k,88*k), celular:(c,k,t)=>{ c.translate(0,34*k); F2T.celular(c,84*k,t,{}); }, facturas:(c,k,t)=>{ c.translate(0,18*k); F2T.facturas(c,70*k,t,{}); },
  azucarera:(c,k,t)=>{ c.translate(0,30*k); F2T.azucarera(c,70*k,t,{}); }, bizcochitos:(c,k,t)=>{ c.translate(0,34*k); F2T.bizcochitos(c,90*k,t,{}); }, matera:(c,k,t)=>{ c.translate(0,44*k); F2T.matera(c,110*k,t,{}); }, termometro:(c,k,t)=>{ c.translate(0,30*k); F2T.termometro(c,110*k,t,{}); },
  bombilla:(c,k)=>{ c.strokeStyle='#c9d1d9'; c.lineCap='round'; c.lineWidth=7*k; c.beginPath(); c.moveTo(0,30*k); c.lineTo(14*k,-90*k); c.stroke(); f2ell(c,0,30*k,8*k,11*k,'#aab1b9'); }, bolsa:(c,k,t)=>{ c.translate(0,40*k); F2T.bolsa(c,100*k,t,{}); } };
function f2palm(c,x,y,k,skin){ f2ell(c,x,y+2*k,15*k,16*k,f2shade(skin,-0.06)); }
// fingers wrapping the front of a held object (side +1 right hand: fingers point to the body centre)
function f2fingers(c,x,y,k,skin,side,band){ c.save(); const sh=f2shade(skin,-0.12);
  if(band){ rr(c,x-15*k,y-9*k,30*k,20*k,9*k,skin); c.fillStyle=sh; for(let i=-1;i<=1;i++) c.fillRect(x-1*k+i*9*k,y-7*k,1.6*k,16*k); f2ell(c,x+side*15*k,y-4*k,6*k,8*k,skin); c.restore(); return; }
  for(let i=0;i<3;i++){ const fy=y-7*k+i*8.5*k, fx=x-side*(9*k+i*1.5*k); f2ell(c,fx,fy,9*k,4.6*k,skin); c.strokeStyle=sh; c.lineWidth=1.3*k; c.beginPath(); c.ellipse(fx,fy,9*k,4.6*k,0,0,Math.PI*2); c.stroke(); }
  f2ell(c,x+side*3*k,y-12*k,6*k,8*k,skin); c.restore(); }
// whole hand in front, grasping the side of the gourd: back of the hand on the rim, fingers curl over the front, joined to the hand (no loose fingers)
function f2grip(c,x,y,k,skin,side){ const sh=f2shade(skin,-0.12); c.save(); f2ell(c,x+side*2*k,y+1*k,14*k,17*k,skin); for(let i=0;i<3;i++){ const fy=y-8*k+i*8*k, fx=x-side*(10*k+i*1.2*k); f2ell(c,fx,fy,10*k,4.4*k,skin); c.strokeStyle=sh; c.lineWidth=1.2*k; c.beginPath(); c.moveTo(fx-side*9*k,fy); c.quadraticCurveTo(fx,fy+4.4*k,fx+side*6*k,fy+3.6*k); c.stroke(); } c.restore(); }
function f2hand(c,x,y,k,skin,side){ f2ell(c,x,y,15*k,15*k,skin); f2ell(c,x-side*9*k,y-7*k,7*k,9*k,f2shade(skin,-0.08)); }

function stLimb(c,a,b,w0,w1,col){ const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L; c.fillStyle=col; c.beginPath(); c.moveTo(a[0]+nx*w0/2,a[1]+ny*w0/2); c.lineTo(b[0]+nx*w1/2,b[1]+ny*w1/2); c.lineTo(b[0]-nx*w1/2,b[1]-ny*w1/2); c.lineTo(a[0]-nx*w0/2,a[1]-ny*w0/2); c.closePath(); c.fill(); f2ell(c,a[0],a[1],w0/2,w0/2,col); f2ell(c,b[0],b[1],w1/2,w1/2,col); }
function stArm(c,A,k,sleeve,skin,long,glove){ const sh=f2shade(sleeve,-0.1); stLimb(c,A.s,A.e,34*k,27*k,sleeve); c.save(); c.globalAlpha=0.25; stLimb(c,[A.s[0]+3*k,A.s[1]+4*k],[A.e[0]+3*k,A.e[1]+4*k],10*k,8*k,sh); c.restore();
  const w=[A.e[0]+(A.h[0]-A.e[0])*0.86,A.e[1]+(A.h[1]-A.e[1])*0.86]; if(long){ stLimb(c,A.e,w,26*k,23*k,sleeve); } else { stLimb(c,A.e,w,22*k,17*k,skin); if(glove){ const p0=[A.e[0]+(A.h[0]-A.e[0])*0.18,A.e[1]+(A.h[1]-A.e[1])*0.18], p1=[A.e[0]+(A.h[0]-A.e[0])*0.34,A.e[1]+(A.h[1]-A.e[1])*0.34]; stLimb(c,p0,p1,28*k,27*k,f2shade(skin,0.12)); } if(A.cuff) stLimb(c,A.e,[A.e[0]+(A.h[0]-A.e[0])*0.22,A.e[1]+(A.h[1]-A.e[1])*0.22],27*k,25*k,sleeve); } }
// open hand: palm along the forearm, thumb on the inner side
function stHand(c,A,k0,skin){ const k=k0*0.82; const a=Math.atan2(A.h[1]-A.e[1],A.h[0]-A.e[0]); c.save(); c.translate(A.h[0],A.h[1]); c.rotate(a); const sh=f2shade(skin,-0.12); f2ell(c,2*k,0,15*k,12.5*k,skin); for(let i=0;i<4;i++){ const fy=(-7.5+i*5)*k; rr(c,10*k,fy-2.3*k,13*k,4.6*k,2.3*k,skin); } c.strokeStyle=sh; c.lineWidth=1.2*k; for(let i=0;i<3;i++){ const fy=(-5+i*5)*k; c.beginPath(); c.moveTo(12*k,fy); c.lineTo(22*k,fy); c.stroke(); } c.save(); c.rotate(-A.side*0.9); f2ell(c,6*k,A.side*11*k,10*k,5*k,skin); c.restore(); c.restore(); }
// gripping hand: palm behind the thing (drawn before it), fingers in front (drawn after it)
function stGripBack(c,A,k0,skin){ const k=k0*0.78; const a=Math.atan2(A.h[1]-A.e[1],A.h[0]-A.e[0]); const sh=f2shade(skin,-0.16); c.save(); c.translate(A.h[0],A.h[1]); c.rotate(a); c.fillStyle=skin; c.beginPath(); c.ellipse(4*k,0,17*k,15*k,0,0,Math.PI*2); c.fill(); c.strokeStyle=sh; c.lineWidth=1.6*k; c.stroke(); c.beginPath(); c.roundRect(10*k,-14*k,16*k,28*k,8*k); c.fill(); c.stroke(); c.restore(); }
// fingertips that curl over the edge of the held thing; dir = side where the thing is (+1 right of the hand, -1 left)
function stTips(c,A,k0,skin,dir){ const k=k0*0.78; const sh=f2shade(skin,-0.18); for(let i=0;i<4;i++){ const y=A.h[1]+(-9+i*6.5)*k, x=A.h[0]+dir*(12+(i===0||i===3?-2:0))*k; c.fillStyle=skin; c.beginPath(); c.ellipse(x,y,8*k,3.6*k,0,0,Math.PI*2); c.fill(); c.strokeStyle=sh; c.lineWidth=1.2*k; c.stroke(); } }
function stGripFront(c,A,k0,skin,long,sleeve){ let k=k0*0.78; const w=[A.e[0]+(A.h[0]-A.e[0])*0.55,A.e[1]+(A.h[1]-A.e[1])*0.55]; k=k0; if(long&&sleeve) stLimb(c,[A.e[0]+(A.h[0]-A.e[0])*0.76,A.e[1]+(A.h[1]-A.e[1])*0.76],[A.e[0]+(A.h[0]-A.e[0])*0.86,A.e[1]+(A.h[1]-A.e[1])*0.86],24*k,23*k,sleeve); else stLimb(c,w,A.h,19*k,17*k,skin);
  k=k0*0.78; const a=Math.atan2(A.h[1]-A.e[1],A.h[0]-A.e[0]); const sh=f2shade(skin,-0.16), hi=f2shade(skin,0.08); c.save(); c.translate(A.h[0],A.h[1]); c.rotate(a);
  c.fillStyle=skin; c.beginPath(); c.ellipse(4*k,0,17*k,15*k,0,0,Math.PI*2); c.fill(); c.strokeStyle=sh; c.lineWidth=1.6*k; c.stroke(); f2ell(c,1*k,-3*k,8*k,5*k,hi);
  c.fillStyle=skin; c.beginPath(); c.roundRect(10*k,-14*k,16*k,28*k,8*k); c.fill(); c.strokeStyle=sh; c.lineWidth=1.4*k; c.stroke(); c.lineWidth=1.2*k; for(let i=1;i<4;i++){ c.beginPath(); c.moveTo(14*k,(-14+i*7)*k); c.lineTo(25*k,(-14+i*7)*k); c.stroke(); }
  c.save(); c.rotate(-A.side*0.7); c.fillStyle=skin; c.beginPath(); c.ellipse(8*k,A.side*14*k,11*k,6*k,0,0,Math.PI*2); c.fill(); c.strokeStyle=sh; c.lineWidth=1.3*k; c.stroke(); c.restore(); c.restore(); }
function f2person(c,o,t,u){ const S=o.s||520, k=S/520; const act=o.act||null, face=o.face||'smile';
  let by=Math.sin(t*2.6+o.x*0.01)*2*k, hx=0, hy=0;
  if(act==='jump') by=-Math.abs(Math.sin(t*6))*70*k; if(act==='laugh'||act==='cheer') by=-Math.abs(Math.sin(t*12))*12*k;
  if(act==='nod') hy=Math.max(0,Math.sin(t*9))*8*k; if(act==='no') hx=Math.sin(t*11)*10*k; if(act==='shock') hx=Math.sin(t*40)*2*k; if(act==='sigh') hy=6*k;
  const a0=clamp((u*(o.dur||3)-(o.delay||0))/0.3); if(a0<=0.001) return; const app=0.86+0.14*easeOutBack(a0);
  c.save(); c.globalAlpha=1; c.translate(o.x,o.y); const fx=o.flip?-1:1; c.scale(app*fx,app); c.translate(0,by);
  const skin=o.skin, hsk=o.gloves||o.skin, shirt=o.shirt, pants=o.pants||'#2b3a55', hair=o.hair, sleeve=f2shade(shirt,-0.08);
  c.fillStyle='rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(0,-by,70*k,12*k,0,0,Math.PI*2); c.fill();
  if(o.sit) c.translate(0,84*k);
  const legTop=-150*k, legH=(o.sit?56:140)*k; c.fillStyle=o.shorts?skin:pants; c.fillRect(-36*k,legTop,26*k,legH); c.fillRect(10*k,legTop,26*k,legH);
  if(o.shorts){ c.fillStyle=pants; c.fillRect(-40*k,legTop-6*k,80*k,60*k); if(o.socks){ c.fillStyle=o.socks; c.fillRect(-36*k,-62*k,26*k,52*k); c.fillRect(10*k,-62*k,26*k,52*k); } }
  { const sy=(o.sit?-92:-8)*k; f2ell(c,-26*k,sy,26*k,12*k,o.shoes||'#1d1d22'); f2ell(c,26*k,sy,26*k,12*k,o.shoes||'#1d1d22'); }
  const HY=-420*k+hy, HX=hx; if(o.hairStyle==='long'){ rr(c,HX-66*k,HY-30*k,132*k,150*k,50*k,hair); }
  c.fillStyle=pants; rr(c,-58*k,-185*k,116*k,50*k,14*k,pants);
  if(o.dress){ c.fillStyle=o.dress; c.beginPath(); c.moveTo(-60*k,-200*k); c.lineTo(60*k,-200*k); c.lineTo(80*k,-62*k); c.quadraticCurveTo(0,-50*k,-80*k,-62*k); c.closePath(); c.fill(); }
  if(o.sit){ const lp=f2shade(pants,0.1), kn=f2shade(pants,0.18); rr(c,-64*k,-160*k,60*k,48*k,20*k,lp); rr(c,4*k,-160*k,60*k,48*k,20*k,lp); f2ell(c,-34*k,-118*k,26*k,13*k,kn); f2ell(c,34*k,-118*k,26*k,13*k,kn); }
  const g=c.createLinearGradient(-60*k,-330*k,60*k,-150*k); g.addColorStop(0,f2shade(shirt,0.12)); g.addColorStop(1,f2shade(shirt,-0.12)); rr(c,-62*k,-335*k,124*k,175*k,34*k,g);
  c.save(); c.beginPath(); c.roundRect(-62*k,-335*k,124*k,175*k,34*k); c.clip();
  if(o.stripes==='sash'&&o.stripe){ c.strokeStyle=o.stripe; c.lineWidth=30*k; c.beginPath(); c.moveTo(-70*k,-340*k); c.lineTo(70*k,-150*k); c.stroke(); }
  if(o.stripes==='v'&&o.stripe){ c.fillStyle=o.stripe; for(let x=-50;x<=50;x+=40) c.fillRect(x*k-8*k,-335*k,16*k,175*k); }
  if(o.stripes==='h'&&o.stripe){ c.fillStyle=o.stripe; for(let y=-320;y<-160;y+=40) c.fillRect(-62*k,y*k,124*k,16*k); }
  if(o.scarf){ c.fillStyle=o.scarf; c.fillRect(-62*k,-335*k,124*k,26*k); c.fillRect(18*k,-320*k,22*k,80*k); }
  c.restore();
  c.fillStyle=skin; c.fillRect(-14*k+HX*0.5,-352*k,28*k,24*k);
  c.fillStyle=f2shade(shirt,-0.22); c.beginPath(); c.moveTo(-26*k,-335*k); c.lineTo(0,-300*k); c.lineTo(26*k,-335*k); c.closePath(); c.fill(); c.fillStyle=skin; c.beginPath(); c.moveTo(-17*k,-335*k); c.lineTo(0,-310*k); c.lineTo(17*k,-335*k); c.closePath(); c.fill();
  if(o.apron){ rr(c,-44*k,-300*k,88*k,150*k,14*k,o.apron); } else if(!o.flag&&!o.tie){ rr(c,-46*k,-292*k,26*k,24*k,4*k,f2shade(shirt,-0.14)); c.fillStyle='rgba(0,0,0,0.12)'; c.fillRect(-46*k,-292*k,26*k,5*k); }
  if(o.flag) f2flag(c,o.flag,-42*k,-292*k,84*k,54*k);
  if(o.tie){ c.fillStyle=o.tie; c.beginPath(); c.moveTo(-9*k,-312*k); c.lineTo(9*k,-312*k); c.lineTo(13*k,-232*k); c.lineTo(0,-212*k); c.lineTo(-13*k,-232*k); c.closePath(); c.fill(); }
  if(o.necklace){ for(let i=0;i<7;i++){ const a=Math.PI*(0.15+0.7*i/6); f2ell(c,Math.cos(a)*30*k,-338*k+Math.sin(a)*22*k,5*k,5*k,o.necklace); } }
  // arms via IK (sleeve = upper arm, skin = forearm); hands are drawn last, over the props
  const T=f2targets(o,act,t,u,HX/k,HY/k); const L1=80*k, L2=76*k; const hands={}, arms={};
  [['L',-1],['R',1]].forEach(([nm,side])=>{ const sx=side*50*k, sy=-306*k; const dd=Math.hypot(T[nm][0]*k-sx,T[nm][1]*k-sy), fs0=o.stage?Math.min(1,Math.max(0.72,dd/((L1+L2)*0.7))):1; const r=f2ik(sx,sy,T[nm][0]*k,T[nm][1]*k,L1*fs0,L2*fs0,side,!!o.stage); /* stage: an arm that points towards the camera looks shorter */ arms[nm]={s:[sx,sy],e:r.e,h:r.h,side}; hands[nm]=r.h; });
  const drawArm=(A)=>{ if(o.stage){ return stArm(c,A,k,sleeve,hsk,o.longSleeves,!!o.gloves); } c.lineCap='round'; c.lineJoin='round'; c.strokeStyle=hsk; c.lineWidth=24*k; c.beginPath(); c.moveTo(A.e[0],A.e[1]); c.lineTo(A.h[0],A.h[1]); c.stroke(); c.strokeStyle=sleeve; c.lineWidth=30*k; c.beginPath(); c.moveTo(A.s[0],A.s[1]); c.lineTo(A.e[0],A.e[1]); c.stroke(); c.fillStyle=sleeve; c.beginPath(); c.arc(A.s[0],A.s[1],15*k,0,Math.PI*2); c.fill(); };
  const raised=nm=>T[nm][1]<-380;  // arms above the shoulders go in front of the head
  ['L','R'].forEach(nm=>{ if(!raised(nm)) drawArm(arms[nm]); });
  // head
  f2ell(c,HX-62*k,HY+6*k,12*k,16*k,f2shade(skin,-0.06)); f2ell(c,HX+62*k,HY+6*k,12*k,16*k,f2shade(skin,-0.06)); f2ell(c,HX,HY,64*k,72*k,skin);
  const hs=o.hairStyle||'short';
  if(hs!=='bald'){ c.save(); c.beginPath(); c.ellipse(HX,HY-4*k,68*k,78*k,0,0,Math.PI*2); c.clip(); c.fillStyle=hair; c.beginPath(); c.moveTo(HX-72*k,HY+2*k); c.quadraticCurveTo(HX-40*k,HY-52*k,HX+6*k,HY-46*k); c.quadraticCurveTo(HX+42*k,HY-40*k,HX+72*k,HY-2*k); c.lineTo(HX+72*k,HY-110*k); c.lineTo(HX-72*k,HY-110*k); c.closePath(); c.fill(); c.restore();
    if(hs==='curly'){ c.fillStyle=hair; for(let i=0;i<9;i++){ const a=Math.PI*(1.0+i/8); c.beginPath(); c.arc(HX+Math.cos(a)*62*k,HY-8*k+Math.sin(a)*68*k,24*k,0,Math.PI*2); c.fill(); } }
    if(hs==='bun'){ f2ell(c,HX,HY-86*k,30*k,26*k,hair); if(o.pencil){ c.save(); c.translate(HX,HY-86*k); c.rotate(-0.5); rr(c,-50*k,-5*k,100*k,10*k,4*k,'#ffc21a'); c.fillStyle='#f4c7a1'; c.fillRect(46*k,-5*k,10*k,10*k); c.restore(); } }
    if(hs==='long'){ c.fillStyle=hair; c.fillRect(HX-68*k,HY-20*k,18*k,100*k); c.fillRect(HX+50*k,HY-20*k,18*k,100*k); }
    if(hs==='cap'){ rr(c,HX-66*k,HY-76*k,132*k,46*k,22*k,o.capColor||'#e5483a'); rr(c,HX-10*k,HY-44*k,94*k,16*k,8*k,f2shade(o.capColor||'#e5483a',-0.25)); } }
  { const hc=o.hatColor||'#2f3a4a';
    if(o.hat==='boina'){ f2ell(c,HX+6*k,HY-64*k,78*k,30*k,hc); f2ell(c,HX+6*k,HY-96*k,6*k,8*k,hc); }
    if(o.hat==='sombrero'){ rr(c,HX-112*k,HY-60*k,224*k,18*k,9*k,hc); rr(c,HX-52*k,HY-114*k,104*k,60*k,18*k,hc); }
    if(o.hat==='hardhat'){ rr(c,HX-70*k,HY-90*k,140*k,54*k,27*k,'#ffc21a'); rr(c,HX-82*k,HY-46*k,164*k,14*k,7*k,'#e0a800'); }
    if(o.headscarf){ rr(c,HX-70*k,HY-84*k,140*k,72*k,36*k,o.headscarf); c.fillStyle=o.headscarf; c.beginPath(); c.moveTo(HX+50*k,HY-40*k); c.lineTo(HX+92*k,HY-20*k); c.lineTo(HX+58*k,HY-8*k); c.closePath(); c.fill(); }
    if(o.band){ c.fillStyle=o.band; c.fillRect(HX-65*k,HY-46*k,130*k,14*k); if(o.feather){ c.save(); c.translate(HX-42*k,HY-50*k); c.rotate(-0.25); f2ell(c,0,-34*k,10*k,36*k,o.feather); c.restore(); } }
    if(o.moon){ c.strokeStyle='#fff6c8'; c.lineWidth=12*k; c.lineCap='round'; c.beginPath(); c.arc(HX,HY-112*k,24*k,0.5,Math.PI*1.7); c.stroke(); } }
  if(o.beard){ c.fillStyle=hair; c.beginPath(); c.ellipse(HX,HY+38*k,48*k,32*k,0,0,Math.PI); c.fill(); }
  if(o.glasses){ c.strokeStyle='#1b120e'; c.lineWidth=4*k; c.beginPath(); c.arc(HX-24*k,HY-4*k,16*k,0,Math.PI*2); c.moveTo(HX+40*k,HY-4*k); c.arc(HX+24*k,HY-4*k,16*k,0,Math.PI*2); c.moveTo(HX-8*k,HY-4*k); c.lineTo(HX+8*k,HY-4*k); c.stroke(); }
  if(hs!=='bald'&&hs!=='cap'){ c.strokeStyle='rgba(255,255,255,0.18)'; c.lineWidth=7*k; c.lineCap='round'; c.beginPath(); c.arc(HX-12*k,HY-26*k,40*k,Math.PI*1.15,Math.PI*1.45); c.stroke(); }
  const fc2=act==='drink'&&T.sipK>0.6?'sip':face; if(['sip','neutral','smile','happy','laugh','proud','love'].includes(fc2)){ c.strokeStyle=f2shade(hair||'#2b1d16',0.05); c.lineWidth=5*k; c.lineCap='round'; c.beginPath(); c.moveTo(HX-34*k,HY-30*k); c.quadraticCurveTo(HX-24*k,HY-36*k,HX-12*k,HY-31*k); c.moveTo(HX+12*k,HY-31*k); c.quadraticCurveTo(HX+24*k,HY-36*k,HX+34*k,HY-30*k); c.stroke(); }
  if(!E._stFace) f2ell(c,HX+2*k,HY+10*k,7*k,5*k,f2shade(skin,-0.12));
  if(E._stFace) stFace(c,E._stFace,k,t,HX,HY); else f2face(c,fc2,k,t,HX,HY);
  if(o.shades){ rr(c,HX-46*k,HY-18*k,40*k,26*k,6*k,'#16181c'); rr(c,HX+6*k,HY-18*k,40*k,26*k,6*k,'#16181c'); c.fillStyle='#16181c'; c.fillRect(HX-8*k,HY-10*k,16*k,5*k); }
  if(o.mustache){ f2ell(c,HX,HY+21*k,24*k,7*k,hair); }
  ['L','R'].forEach(nm=>{ if(raised(nm)) drawArm(arms[nm]); });
  // props sit in the hand: drawn after the arm, before the hand, so the fingers wrap around them
  const holdsMate=o.carry!==false&&(o.carry||o.hold==='mate'||o.hold==='both'||act==='drink'||((act==='pass'||act==='offer')&&!o.passing));
  const holdsTermo=o.hold==='termo'||o.hold==='both';
  // palms first (behind the props)
  const holdsItem=!!o.item&&!holdsMate&&F2ITEM[o.item];
  if(!holdsMate&&!holdsItem){ if(o.stage&&!o.gripR) stHand(c,arms.R,k,hsk); else if(o.stage) stGripBack(c,arms.R,k,hsk); else f2hand(c,hands.R[0],hands.R[1],k,hsk,1); }
  if(holdsTermo) f2palm(c,hands.L[0],hands.L[1],k,hsk); else if(o.stage&&!o.gripL) stHand(c,arms.L,k,hsk); else if(o.stage) stGripBack(c,arms.L,k,hsk); else f2hand(c,hands.L[0],hands.L[1],k,hsk,-1);
  // the prop sits in the hand: the gourd's outer lower side rests on the palm
  if(holdsMate&&o.stage) stGripBack(c,arms.R,k,hsk);
  if(holdsMate){ const [x,y]=hands.R; const ms=76*k; if(F2T[o.mate]){ c.save(); c.translate(x-ms*0.3,y+ms*0.36); F2T[o.mate](c,ms*1.2,t,{}); c.restore(); } else f2mate(c,x-ms*0.3,y+ms*0.36-(o.stage&&act==='shake'?ms*1.05:0),ms,o.mate||'calabaza',t,{steam:o.steam&&act!=='rinse'&&act!=='shake',rot:act==='drink'?-0.25*T.sipK:act==='shake'?Math.PI:act==='rinse'?-0.35:0,empty:o.mateEmpty,nobomb:o.mateNoBomb}); if(o.stage) stTips(c,arms.R,k,hsk,-1); else f2grip(c,x,y,k,hsk,1);
    if(act==='stir'){ const bx=x-ms*0.3+ms*0.22, by=y+ms*0.36-ms*1.15; c.strokeStyle='rgba(255,255,255,0.9)'; c.lineWidth=5*k; c.lineCap='round'; for(let q=0;q<2;q++){ const a0=t*7+q*Math.PI; c.beginPath(); c.arc(bx,by,26*k+q*12*k,a0,a0+2.2); c.stroke(); } }
    if(act==='rinse'){ const fx0=x-ms*0.3+ms*0.55, fy0=y+ms*0.36-ms*1.55; rr(c,fx0-70*k,fy0-26*k,90*k,20*k,10*k,'#c9ced4'); rr(c,fx0+6*k,fy0-26*k,20*k,40*k,8*k,'#c9ced4'); c.strokeStyle='rgba(170,220,255,0.95)'; c.lineWidth=(10+Math.sin(t*25)*2)*k; c.beginPath(); c.moveTo(fx0+16*k,fy0+14*k); c.lineTo(x-ms*0.3+ms*0.1,y+ms*0.36-ms*0.95); c.stroke(); for(let q=0;q<5;q++){ const ph=(t*2.2+q/5)%1; f2ell(c,fx0+(q-2)*14*k,y+ms*0.36-ms*0.9+ph*60*k,5*k,7*k,'rgba(170,220,255,'+(0.8*(1-ph))+')'); } }
    if(act==='shake'){ for(let q=0;q<8;q++){ const ph=(t*1.6+q/8)%1; f2ell(c,x-ms*0.3+(prand(q)-0.5)*40*k,y+ms*0.5+ph*220*k,6*k,6*k,q%2?'#5f9a3a':'#7fb04a'); } } }
  if(holdsItem){ const [x,y]=hands.R; c.save(); c.translate(x-10*k,y); F2ITEM[o.item](c,k,t); c.restore(); f2grip(c,x,y,k,hsk,1); }
  if(holdsTermo){ const [x,y]=hands.L; const ts=128*k; if(act==='pour'&&T.pourK!=null){ const th=1.85*T.pourK; c.save(); c.translate(x,y); c.rotate(th); f2termo(c,0,ts*0.45,ts,o.termo); c.restore();
      if(T.pourK>0.97){ const tx=x+Math.sin(th)*ts*0.55, ty=y-Math.cos(th)*ts*0.55, my=hands.R[1]+76*k*0.36-76*k*0.78; c.strokeStyle='rgba(207,238,255,0.9)'; c.lineWidth=(5+Math.sin(t*20))*k; c.lineCap='round'; c.beginPath(); c.moveTo(tx,ty+4*k); c.lineTo(tx,Math.max(ty+8*k,my)); c.stroke(); } f2hand(c,x,y,k,hsk,-1); }
    else { if(o.stage) stGripBack(c,arms.L,k,hsk); f2termo(c,x+(o.stage?-16*k:2*k),y+ts*0.55,ts,o.termo); if(o.stage) stTips(c,arms.L,k,hsk,1); else f2fingers(c,x+2*k,y,k,hsk,-1,true); } }
  if(act==='hug'){ const b=1+0.12*Math.sin(t*8); f2heart(c,0,-470*k-90*k*b,70*k*b,'#e5483a'); }
  c.restore();
  const W2=(p)=>[o.x+fx*app*p[0],o.y+app*(by+p[1])]; if(o.stage){ E._stArms=E._stArms||{}; E._stArms[o.id]={L:arms.L,R:arms.R,k,skin:hsk,x:o.x,y:o.y,fx,app,by,long:o.longSleeves,sleeve}; } return {L:W2(hands.L),R:W2(hands.R),k:k*app}; }
function f2label(c,l,u,i,acc){ const a=easeOutBack(clamp((u-(l.u??(0.15+i*0.12)))/0.12)); if(a<=0.001) return; const x=l.x*W, y=l.y*H, tx=(l.tx??l.x)*W, ty=(l.ty??(l.y-0.08))*H;
  c.save(); c.strokeStyle='rgba(255,255,255,0.85)'; c.lineWidth=4; c.setLineDash([10,8]); c.beginPath(); c.moveTo(x,y); c.lineTo(x+(tx-x)*a,y+(ty-y)*a); c.stroke(); c.setLineDash([]); f2ell(c,x,y,9,9,'#fff');
  c.translate(tx,ty); c.scale(a,a); c.font='900 40px Montserrat'; const w=c.measureText(l.text).width+56; c.fillStyle='rgba(16,24,36,0.88)'; c.beginPath(); c.roundRect(-w/2,-34,w,68,34); c.fill(); c.lineWidth=4; c.strokeStyle=l.color||acc; c.stroke(); c.fillStyle=l.color||acc; c.textAlign='center'; c.textBaseline='middle'; c.fillText(l.text,0,2); c.restore(); }
// ---- flat2d kit 2: more scenes (living, selva, super, yerbal, galpon, office, ruta, bano, mercado) and more things to show ----
const F2S={
  living(c,t,p){ c.fillStyle='#ead6bd'; c.fillRect(0,0,W,1300); c.fillStyle='rgba(120,80,40,0.07)'; for(let x=0;x<W;x+=90) c.fillRect(x,0,4,1300); c.fillStyle='#d9bf9d'; c.fillRect(0,1180,W,120); c.fillStyle='#b9824f'; c.fillRect(0,1300,W,H-1300); c.strokeStyle='rgba(0,0,0,0.10)'; c.lineWidth=3; for(let y=1300;y<H;y+=100){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); }
    const wx=600,wy=420,ww=320,wh=300; rr(c,wx-14,wy-14,ww+28,wh+28,14,'#f4f1ea'); const sk=c.createLinearGradient(0,wy,0,wy+wh); sk.addColorStop(0,'#9fd6f2'); sk.addColorStop(1,'#dff3fb'); c.fillStyle=sk; c.fillRect(wx,wy,ww,wh); c.fillStyle='#f4f1ea'; c.fillRect(wx+ww/2-5,wy,10,wh); c.fillRect(wx,wy+wh/2-5,ww,10);
    c.fillStyle='#c2507a'; c.fillRect(wx-50,wy-30,60,wh+70); c.fillRect(wx+ww-10,wy-30,60,wh+70); [[110,430,150,190,'#6fb3d9'],[300,470,110,110,'#f2a65a']].forEach(([x,y,w,h,col])=>{ rr(c,x-10,y-10,w+20,h+20,8,'#8f5f38'); rr(c,x,y,w,h,4,col); });
    rr(c,60,1010,960,330,60,'#3fa7a0'); rr(c,40,1080,120,270,40,'#2f7f79'); rr(c,920,1080,120,270,40,'#2f7f79'); for(let i=0;i<3;i++) rr(c,170+i*250,1150,236,120,30,'#57bdb6'); f2ell(c,W/2,1560,460,110,'rgba(194,80,122,0.55)'); f2ell(c,W/2,1560,390,86,'rgba(242,211,107,0.6)');
    c.fillStyle='#3a3f47'; c.fillRect(42,640,10,400); c.beginPath(); c.moveTo(0,640); c.lineTo(94,640); c.lineTo(72,560); c.lineTo(22,560); c.closePath(); c.fillStyle='#fff3c8'; c.fill(); },
  selva(c,t,p){ const night=p.time==='night'; const g=c.createLinearGradient(0,0,0,1100); g.addColorStop(0,night?'#0f1a3a':'#8fd0e8'); g.addColorStop(1,night?'#1f3a55':'#cfeedd'); c.fillStyle=g; c.fillRect(0,0,W,1100);
    if(night){ f2ell(c,820,260,84,84,'#fff6d8'); f2ell(c,790,240,84,84,'#101c40'); for(let i=0;i<50;i++){ c.fillStyle=`rgba(255,255,255,${0.4+0.4*Math.abs(Math.sin(t*1.3+i))})`; c.fillRect((i*223)%W,(i*149)%620,4,4); } }
    const cols=night?['#143326','#1b4630','#235a3a']:['#2f7a34','#3f8a3a','#56a247']; [[980,0],[900,1],[820,2]].forEach(([by,ci])=>{ for(let i=0;i<10;i++){ const x=i*130-40+ci*45, r=150+((i*53+ci*31)%70); c.fillStyle=cols[ci]; c.beginPath(); c.arc(x,by-ci*150-r*0.2,r,0,Math.PI*2); c.fill(); } });
    c.fillStyle=night?'#2a2018':'#6b4428'; [[90,60],[330,44],[610,54],[870,48],[1010,60]].forEach(([x,w])=>c.fillRect(x-w/2,640,w,480)); c.fillStyle=night?'#17402a':'#4f8a3a'; c.fillRect(0,1080,W,H-1080);
    c.fillStyle=night?'rgba(20,60,40,0.6)':'rgba(110,170,70,0.35)'; for(let i=0;i<14;i++) c.fillRect(0,1100+i*62,W,24);
    const leaf=(x,y,a,s,col)=>{ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=col; c.beginPath(); c.ellipse(0,-s*0.5,s*0.2,s*0.5,0,0,Math.PI*2); c.fill(); c.strokeStyle='rgba(0,0,0,0.15)'; c.lineWidth=3; c.beginPath(); c.moveTo(0,0); c.lineTo(0,-s); c.stroke(); c.restore(); };
    [[60,1500],[1020,1460],[180,1200],[900,1180],[30,1820],[1050,1800]].forEach(([x,y],i)=>{ for(let k=0;k<6;k++) leaf(x,y,-1.1+k*0.44+Math.sin(t*0.8+i)*0.03,260+((i*37+k*19)%90),cols[(k+i)%3]); });
    if(night) for(let i=0;i<22;i++){ const x=(i*197+Math.sin(t*0.7+i)*40)%W, y=900+((i*131)%700)+Math.sin(t*1.1+i)*20; if(Math.sin(t*2.2+i*2.3)>-0.2) f2ell(c,x,y,6,6,'#e9ff8a'); }
    c.fillStyle='#c9a56a'; rr(c,790,900,230,210,10,'#c9a56a'); c.fillStyle='#a8873f'; c.beginPath(); c.moveTo(760,910); c.lineTo(905,760); c.lineTo(1050,910); c.closePath(); c.fill(); rr(c,880,990,60,120,6,'#3a2a1e'); },
  super(c,t,p){ c.fillStyle='#f3f5f7'; c.fillRect(0,0,W,1300); c.fillStyle='#e4e8ec'; c.fillRect(0,1300,W,H-1300); c.strokeStyle='rgba(0,0,0,0.07)'; c.lineWidth=3; for(let y=1300;y<H;y+=110){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); } for(let x=0;x<W;x+=140){ c.beginPath(); c.moveTo(x,1300); c.lineTo(x,H); c.stroke(); }
    const cols=['#e5483a','#f2c230','#2f9e6e','#2f6fd0','#ef7a3a','#8a4fd0','#35a04a','#f4efe6']; rr(c,30,400,1020,860,14,'#e9ecef'); for(let r=0;r<5;r++){ c.fillStyle='#c9ced4'; c.fillRect(30,560+r*170,1020,14); for(let i=0;i<13;i++){ const yb=560+r*170; if(r===2&&i>3&&i<9){ f2yerba(c,70+i*76+20,yb,118,'#2f9e44'); continue; } rr(c,52+i*76,yb-118,58,118,6,cols[(i*3+r*5)%8]); } }
    rr(c,330,210,420,120,14,'#fbf3df'); c.strokeStyle='#8f5f38'; c.lineWidth=8; c.strokeRect(338,218,404,104); c.fillStyle='#e5483a'; c.font='900 76px Montserrat'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('¡OFERTA!',540,274); c.fillStyle='#9aa5b1'; c.fillRect(400,0,6,210); c.fillRect(674,0,6,210); },
  yerbal(c,t,p){ const g=c.createLinearGradient(0,0,0,900); g.addColorStop(0,'#7cc8f0'); g.addColorStop(1,'#d7f1e4'); c.fillStyle=g; c.fillRect(0,0,W,900); f2ell(c,860,240,70,70,'#fff4c2'); [[180,330,1],[700,250,0.8]].forEach(([x,y,s],i)=>{ const dx=Math.sin(t*0.3+i)*20; c.fillStyle='#ffffff'; [[0,0,60],[55,-20,72],[115,0,56],[55,18,60]].forEach(([a,b,r])=>{ c.beginPath(); c.arc(x+dx+a*s,y+b*s,r*s,0,Math.PI*2); c.fill(); }); });
    c.fillStyle='#86c25a'; c.beginPath(); c.ellipse(200,900,520,170,0,Math.PI,0); c.fill(); c.fillStyle='#79b852'; c.beginPath(); c.ellipse(850,900,480,140,0,Math.PI,0); c.fill(); c.fillStyle='#b5563c'; c.fillRect(0,890,W,H-890);
    for(let r=0;r<7;r++){ const y=930+r*r*20+r*70, sc=0.35+r*0.16, n=Math.ceil(12/(sc*1.4)); c.fillStyle='rgba(0,0,0,0.10)'; c.fillRect(0,y+30*sc,W,16*sc); for(let i=0;i<n;i++){ const x=(i+((r%2)*0.5))*(W/n)+20; if(r>3&&x>300&&x<780) continue; c.fillStyle='#5a3a22'; c.fillRect(x-8*sc,y-40*sc,16*sc,70*sc); f2ell(c,x,y-90*sc,110*sc,84*sc,['#3f8a3a','#4c9a36','#2f7a34'][(i+r)%3]); f2ell(c,x+40*sc,y-130*sc,60*sc,46*sc,'#56a247'); } } },
  galpon(c,t,p){ c.fillStyle='#d9d2c4'; c.fillRect(0,0,W,1300); c.fillStyle='rgba(0,0,0,0.06)'; for(let x=0;x<W;x+=54) c.fillRect(x,0,8,1300); c.fillStyle='#b9b5ad'; c.fillRect(0,1300,W,H-1300); c.strokeStyle='rgba(0,0,0,0.08)'; c.lineWidth=3; for(let y=1300;y<H;y+=120){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); }
    for(const x of [220,540,860]){ c.fillStyle='#3a3f47'; c.fillRect(x-3,0,6,260); c.beginPath(); c.moveTo(x-70,330); c.lineTo(x+70,330); c.lineTo(x+36,250); c.lineTo(x-36,250); c.closePath(); c.fill(); f2ell(c,x,336,40,14,'#fff3c8'); }
    for(let r=0;r<4;r++) for(let i=0;i<4-r;i++) rr(c,40+i*150+r*75,1180-r*96,140,90,40,r%2?'#c9a56a':'#bf9a5e'); rr(c,640,1130,440,40,10,'#3a3f47'); c.fillStyle='#6f7e93'; c.fillRect(660,1170,26,130); c.fillRect(1020,1170,26,130); for(let i=0;i<4;i++){ const x=650+((t*60+i*120)%440); f2yerba(c,x,1130,120,'#2f9e44'); }
    rr(c,420,560,150,190,6,'#ffffff'); rr(c,420,560,150,44,6,'#e5483a'); c.fillStyle='#c9ced4'; for(let i=0;i<12;i++) c.fillRect(436+(i%4)*32,620+((i/4)|0)*38,20,20); },
  office(c,t,p){ c.fillStyle='#eef1f5'; c.fillRect(0,0,W,1300); rr(c,60,380,960,420,10,'#ffffff'); const sk=c.createLinearGradient(0,390,0,790); sk.addColorStop(0,'#9fd6f2'); sk.addColorStop(1,'#dff3fb'); c.fillStyle=sk; c.fillRect(74,394,932,392);
    [[90,150,220],[250,120,300],[380,170,180],[560,130,340],[700,160,240],[870,130,290]].forEach(([x,w,h],i)=>{ c.fillStyle=['#6f8fb8','#7fa0c6','#6485ad'][i%3]; c.fillRect(x,786-h,w,h); c.fillStyle='rgba(255,255,255,0.35)'; for(let yy=786-h+20;yy<770;yy+=44) for(let xx=x+16;xx<x+w-20;xx+=40) c.fillRect(xx,yy,18,22); });
    c.fillStyle='#ffffff'; for(let i=0;i<=4;i++) c.fillRect(60+i*237,380,14,420); c.fillStyle='#8a98ab'; c.fillRect(0,1300,W,H-1300); c.strokeStyle='rgba(0,0,0,0.08)'; c.lineWidth=3; for(let y=1300;y<H;y+=110){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); }
    rr(c,620,1130,420,30,8,'#d9c2a0'); c.fillStyle='#9aa5b1'; c.fillRect(640,1160,18,150); c.fillRect(1000,1160,18,150); rr(c,720,960,190,130,10,'#22262c'); rr(c,730,970,170,110,6,'#8fd6ff'); c.fillStyle='#22262c'; c.fillRect(800,1090,30,40); rr(c,40,1000,170,300,10,'#d9c2a0'); for(let r=0;r<3;r++) for(let i=0;i<5;i++) rr(c,52+i*30,1014+r*96,24,78,4,['#e5483a','#2f6fd0','#f2b632','#2f9e6e','#8a4fd0'][(i+r)%5]); },
  ruta(c,t,p){ const g=c.createLinearGradient(0,0,0,900); g.addColorStop(0,'#7cc8f0'); g.addColorStop(1,'#cdeefd'); c.fillStyle=g; c.fillRect(0,0,W,900); f2ell(c,860,240,70,70,'#fff4c2'); c.fillStyle='#86c25a'; c.beginPath(); c.ellipse(260,900,560,190,0,Math.PI,0); c.fill(); c.fillStyle='#79b852'; c.beginPath(); c.ellipse(880,900,460,150,0,Math.PI,0); c.fill();
    c.fillStyle='#5fae3e'; c.fillRect(0,890,W,H-890); for(let i=0;i<10;i++){ c.fillStyle=i%2?'#5fae3e':'#56a238'; c.fillRect(0,1250+i*70,W,70); } c.fillStyle='#5a5f66'; c.fillRect(0,1000,W,230); c.fillStyle='#f4efe6'; c.fillRect(0,1008,W,8); c.fillRect(0,1214,W,8); for(let i=-1;i<8;i++) c.fillRect(((i*170+t*0)%1360)-40,1108,100,12);
    c.fillStyle='#9aa5b1'; c.fillRect(884,760,10,240); rr(c,770,700,240,84,10,'#2f9e6e'); c.fillStyle='#ffffff'; c.font='900 44px Montserrat'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(p.signText||'MISIONES',890,744); c.save(); c.translate(((t*150)%1700)-400,1190); F2T.camion(c,300,t,{}); c.restore(); },
  bano(c,t,p){ c.fillStyle='#e6f3f7'; c.fillRect(0,0,W,1300); c.strokeStyle='rgba(60,120,140,0.14)'; c.lineWidth=3; for(let x=0;x<W;x+=90){ c.beginPath(); c.moveTo(x,560); c.lineTo(x,1300); c.stroke(); } for(let y=560;y<1300;y+=90){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); } rr(c,420,330,240,300,12,'#cfe9f7'); c.fillStyle='#cfe6ee'; c.fillRect(0,1300,W,H-1300); },
  mercado(c,t,p){ f2scene(c,'plaza',t,{...p,time:'day'}); for(const [x,col] of [[40,'#2f9e6e'],[690,'#e5483a']]){ c.fillStyle='#8f5f38'; c.fillRect(x+10,700,14,420); c.fillRect(x+326,700,14,420); for(let i=0;i<7;i++){ c.fillStyle=i%2?'#ffffff':col; c.beginPath(); c.moveTo(x+i*50,700); c.lineTo(x+i*50+50,700); c.lineTo(x+i*50+44,790); c.lineTo(x+i*50-6,790); c.closePath(); c.fill(); }
      rr(c,x,1010,350,40,8,'#b9824f'); for(let i=0;i<4;i++){ rr(c,x+14+i*84,950,72,62,8,'#c9925a'); for(let k=0;k<5;k++) f2ell(c,x+30+i*84+(k%3)*18,946-(k%2)*14,16,14,['#3f8a3a','#56a247','#7fbf4d'][(i+k)%3]); } } } };
const F2T={
  heap(c,s,t,o){ const col=o.kind==='brasil'?'#7fe04a':o.kind==='sin_palo'?'#6f9440':'#8aa955'; c.fillStyle='rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(0,0,s*0.6,s*0.07,0,0,Math.PI*2); c.fill(); c.fillStyle=col; c.beginPath(); c.ellipse(0,-s*0.36,s*0.56,s*(o.kind==='brasil'?0.3:0.46),0,Math.PI,0); c.fill();
    const r=rng((o.kind||'x').length*7+3); if(o.kind!=='brasil') for(let i=0;i<34;i++){ const a=Math.PI+r()*Math.PI, d=r()*0.5; f2ell(c,Math.cos(a)*d*s,-s*0.38+Math.sin(a)*d*s*0.8,s*0.03,s*0.014,i%2?'#5f8436':'#a3bf6a'); }
    if(o.kind==='con_palo'||!o.kind) for(let i=0;i<22;i++){ const a=Math.PI+r()*Math.PI, d=r()*0.46; c.save(); c.translate(Math.cos(a)*d*s,-s*0.38+Math.sin(a)*d*s*0.8); c.rotate(r()*3); rr(c,-s*0.05,-s*0.008,s*0.1,s*0.016,3,'#e3cf9a'); c.restore(); }
    c.fillStyle='#a8733f'; c.beginPath(); c.moveTo(-s*0.6,-s*0.37); c.lineTo(s*0.6,-s*0.37); c.lineTo(s*0.42,0); c.lineTo(-s*0.42,0); c.closePath(); c.fill(); c.fillStyle='#8f5f38'; c.fillRect(-s*0.6,-s*0.39,s*1.2,s*0.05); },
  leaf(c,x,y,a,s,col){ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=col; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(s*0.32,-s*0.5,0,-s); c.quadraticCurveTo(-s*0.32,-s*0.5,0,0); c.fill(); c.strokeStyle='rgba(0,0,0,0.18)'; c.lineWidth=Math.max(2,s*0.03); c.beginPath(); c.moveTo(0,0); c.lineTo(0,-s*0.92); c.stroke(); c.restore(); },
  rama(c,s,t,o){ c.strokeStyle='#7a5334'; c.lineWidth=s*0.03; c.lineCap='round'; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(s*0.08,-s*0.5,-s*0.05,-s); c.stroke(); for(let i=0;i<7;i++){ const y=-s*(0.14+i*0.125), sd=i%2?1:-1; F2T.leaf(c,sd*s*0.02,y,sd*1.1,s*0.3,i%3?'#3f8a3a':'#56a247'); } F2T.leaf(c,-s*0.05,-s,0.1,s*0.3,'#56a247'); },
  hoja(c,s,t,o){ F2T.leaf(c,0,0,0.12,s,'#3f8a3a'); },
  planta(c,s,t,o,u){ const k=o.animate?0.3+0.7*easeOut(clamp(u/0.75)):1; c.scale(k,k); c.fillStyle='#b5563c'; c.beginPath(); c.ellipse(0,0,s*0.5,s*0.12,0,Math.PI,0); c.fill(); c.fillStyle='#7a5334'; c.fillRect(-s*0.025,-s*0.5,s*0.05,s*0.5); const r=rng(17); for(let i=0;i<22;i++){ const a=-1.4+r()*2.8; F2T.leaf(c,Math.sin(a)*s*0.12,-s*0.5-r()*s*0.2,a,s*(0.22+r()*0.14),['#3f8a3a','#56a247','#2f7a34'][i%3]); } },
  calabaza_planta(c,s,t,o,u){ const k=o.animate?0.3+0.7*easeOut(clamp(u/0.75)):1; c.scale(k,k); c.fillStyle='#8f5f38'; c.fillRect(-s*0.5,-s,s*0.05,s); c.fillRect(s*0.45,-s,s*0.05,s); c.fillRect(-s*0.52,-s,s*1.04,s*0.05); for(let i=0;i<9;i++) F2T.leaf(c,-s*0.45+i*s*0.11,-s*0.98,(i%2?0.5:-0.5)+3.14,s*0.2,i%2?'#3f8a3a':'#56a247');
    [[-s*0.26,'#8fb85a',0.3],[s*0.05,'#c9a56a',0.36],[s*0.32,'#a9c26a',0.26]].forEach(([x,col,q])=>{ c.strokeStyle='#4c9a36'; c.lineWidth=s*0.012; c.beginPath(); c.moveTo(x,-s*0.95); c.lineTo(x,-s*0.95+s*q*0.5); c.stroke(); f2ell(c,x,-s*0.95+s*q*0.62,s*q*0.16,s*q*0.2,col); f2ell(c,x,-s*0.95+s*q*1.0,s*q*0.34,s*q*0.36,col); }); },
  tacuapi(c,s,t,o){ c.save(); c.rotate(0.12); rr(c,-s*0.02,-s,s*0.04,s,s*0.02,'#c9a56a'); c.fillStyle='#8a6a3a'; for(const q of [0.25,0.5,0.75]) c.fillRect(-s*0.026,-s*q,s*0.052,s*0.012); rr(c,-s*0.04,-s*0.1,s*0.08,s*0.1,s*0.02,'#a8873f'); c.restore(); },
  cuia(c,s,t,o){ c.fillStyle='rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(0,0,s*0.36,s*0.05,0,0,Math.PI*2); c.fill(); c.fillStyle='#7d6a3c'; c.beginPath(); c.moveTo(-s*0.14,0); c.quadraticCurveTo(-s*0.52,-s*0.3,-s*0.46,-s*0.78); c.lineTo(s*0.46,-s*0.78); c.quadraticCurveTo(s*0.52,-s*0.3,s*0.14,0); c.closePath(); c.fill(); f2ell(c,0,-s*0.78,s*0.46,s*0.09,'#a9d36a'); f2ell(c,-s*0.1,-s*0.83,s*0.26,s*0.1,'#8fcf52'); c.strokeStyle='#c9d1d9'; c.lineWidth=s*0.035; c.lineCap='round'; c.beginPath(); c.moveTo(s*0.1,-s*0.78); c.lineTo(s*0.3,-s*1.35); c.stroke(); },
  guampa(c,s,t,o){ c.fillStyle='rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(0,0,s*0.24,s*0.04,0,0,Math.PI*2); c.fill(); c.fillStyle='#efe2c4'; c.beginPath(); c.moveTo(-s*0.2,0); c.lineTo(-s*0.26,-s); c.lineTo(s*0.26,-s); c.lineTo(s*0.2,0); c.closePath(); c.fill(); c.fillStyle='#6b3f22'; c.fillRect(-s*0.215,-s*0.2,s*0.43,s*0.06); c.fillRect(-s*0.26,-s*0.9,s*0.52,s*0.06); f2ell(c,0,-s,s*0.26,s*0.06,'#8aa955'); c.fillStyle='#dff3ff'; for(let i=0;i<3;i++) c.fillRect(-s*0.15+i*s*0.1,-s*1.06,s*0.08,s*0.08); c.strokeStyle='#c9d1d9'; c.lineWidth=s*0.03; c.lineCap='round'; c.beginPath(); c.moveTo(s*0.06,-s); c.lineTo(s*0.2,-s*1.4); c.stroke(); },
  jarra(c,s,t,o){ c.fillStyle='rgba(0,0,0,0.15)'; c.beginPath(); c.ellipse(0,0,s*0.34,s*0.05,0,0,Math.PI*2); c.fill(); c.strokeStyle='#cfe9f7'; c.lineWidth=s*0.05; c.beginPath(); c.arc(s*0.36,-s*0.5,s*0.2,-1.2,1.2); c.stroke(); rr(c,-s*0.32,-s,s*0.64,s,s*0.06,'rgba(223,243,255,0.75)'); rr(c,-s*0.29,-s*0.78,s*0.58,s*0.75,s*0.05,'rgba(143,208,245,0.8)'); c.fillStyle='rgba(255,255,255,0.9)'; for(let i=0;i<6;i++){ c.save(); c.translate(-s*0.18+(i%3)*s*0.18,-s*0.74+((i/3)|0)*s*0.2); c.rotate(i); c.fillRect(-s*0.07,-s*0.07,s*0.14,s*0.14); c.restore(); } for(let i=0;i<4;i++) F2T.leaf(c,-s*0.15+i*s*0.1,-s*0.3,i-1.5,s*0.14,'#3f8a3a'); },
  bolsa(c,s,t,o){ c.fillStyle='rgba(0,0,0,0.15)'; c.beginPath(); c.ellipse(0,0,s*0.4,s*0.05,0,0,Math.PI*2); c.fill(); f2ell(c,0,-s*0.36,s*0.4,s*0.36,'#8aa955'); f2ell(c,0,-s*0.4,s*0.46,s*0.42,'rgba(244,248,251,0.5)'); c.fillStyle='#f4f8fb'; c.beginPath(); c.moveTo(-s*0.08,-s*0.78); c.lineTo(s*0.08,-s*0.78); c.lineTo(s*0.2,-s); c.lineTo(0,-s*0.9); c.lineTo(-s*0.2,-s); c.closePath(); c.fill(); f2ell(c,0,-s*0.78,s*0.07,s*0.04,'#dfe6ea'); },
  heladera(c,s,t,o){ rr(c,-s*0.26,-s,s*0.52,s,s*0.04,'#f4f6f8'); c.fillStyle='#c9ced4'; c.fillRect(-s*0.26,-s*0.66,s*0.52,s*0.012); c.fillRect(s*0.16,-s*0.9,s*0.03,s*0.18); c.fillRect(s*0.16,-s*0.56,s*0.03,s*0.22); },
  termo_var(c,s,t,o){ f2termo(c,0,0,s,o.kind==='abollado'?'#5f7f8f':'#2f6f9f'); const cols=['#e5483a','#f2c230','#2f9e6e','#ffffff','#ef7a3a','#8a4fd0']; for(let i=0;i<(o.kind==='abollado'?3:7);i++) f2ell(c,-s*0.09+((i*37)%5)*s*0.045,-s*(0.2+((i*53)%6)*0.1),s*0.045,s*0.045,cols[i%6]); if(o.kind==='abollado') for(let i=0;i<5;i++) f2ell(c,-s*0.08+((i*29)%4)*s*0.05,-s*(0.15+((i*41)%7)*0.09),s*0.04,s*0.03,'rgba(0,0,0,0.28)'); },
  mano(c,s,t,o){ f2ell(c,0,-s*0.5,s*0.5,s*0.5,'#f3cba6'); f2ell(c,-s*0.42,-s*0.76,s*0.16,s*0.2,'#eabf98'); const r=rng(3); for(let i=0;i<60;i++){ const a=r()*6.28, d=Math.sqrt(r())*0.44; f2ell(c,Math.cos(a)*d*s,-s*0.5+Math.sin(a)*d*s,s*0.016,s*0.016,i%2?'#8aa955':'#b9cf7a'); } },
  celular(c,s,t,o){ rr(c,-s*0.26,-s,s*0.52,s,s*0.08,'#22262c'); rr(c,-s*0.22,-s*0.93,s*0.44,s*0.82,s*0.04,'#8fd6ff'); },
  facturas(c,s,t,o){ f2ell(c,0,-s*0.08,s*0.8,s*0.16,'#fbf7ee'); c.strokeStyle='#d99a4e'; c.lineWidth=s*0.16; c.lineCap='round'; [[-s*0.3,-s*0.2,0.2],[s*0.28,-s*0.22,2.6],[0,-s*0.34,4.2]].forEach(([x,y,a])=>{ c.beginPath(); c.arc(x,y,s*0.2,a,a+3.6); c.stroke(); }); },
  azucarera(c,s,t,o){ rr(c,-s*0.3,-s*0.8,s*0.6,s*0.8,s*0.08,'#fbf7ee'); rr(c,-s*0.32,-s*0.9,s*0.64,s*0.14,s*0.05,'#d94a3a'); f2ell(c,0,-s*0.95,s*0.08,s*0.08,'#d94a3a'); rr(c,-s*0.2,-s*0.5,s*0.4,s*0.2,s*0.03,'#d94a3a'); },
  bizcochitos(c,s,t,o){ rr(c,-s*0.36,-s,s*0.72,s,s*0.05,'#f2b632'); c.fillStyle='#c0392b'; c.fillRect(-s*0.36,-s*0.62,s*0.72,s*0.3); },
  matera(c,s,t,o){ rr(c,-s*0.6,-s*0.6,s*1.2,s*0.6,s*0.06,'#8a5a36'); c.fillStyle='#6b4428'; c.fillRect(-s*0.6,-s*0.6,s*1.2,s*0.08); c.strokeStyle='#6b4428'; c.lineWidth=s*0.05; c.beginPath(); c.arc(0,-s*0.6,s*0.36,Math.PI,0); c.stroke(); f2termo(c,s*0.3,-s*0.5,s*0.7,'#2c6e9e'); },
  termometro(c,s,t,o){ c.fillStyle='#cfd3d8'; c.fillRect(-s*0.02,-s*0.7,s*0.04,s*0.7); rr(c,-s*0.2,-s,s*0.4,s*0.34,s*0.05,'#f4f6f8'); rr(c,-s*0.15,-s*0.94,s*0.3,s*0.2,s*0.03,'#bfe8c0'); },
  auto(c,s,t,o){ const col=o.color||'#f2a922'; rr(c,-s*0.9,-s*0.42,s*1.8,s*0.34,s*0.08,col); rr(c,-s*0.56,-s*0.74,s*1.0,s*0.36,s*0.1,col); rr(c,-s*0.48,-s*0.68,s*0.84,s*0.24,s*0.06,'#9fd4f2'); c.fillStyle=col; c.fillRect(-s*0.08,-s*0.7,s*0.06,s*0.28); for(const x of [-s*0.55,s*0.55]){ f2ell(c,x,-s*0.12,s*0.17,s*0.17,'#2a2a2e'); f2ell(c,x,-s*0.12,s*0.08,s*0.08,'#d9dde2'); } f2ell(c,s*0.88,-s*0.3,s*0.05,s*0.05,'#fff6c8'); },
  camion(c,s,t,o){ rr(c,-s*1.4,-s*0.95,s*1.9,s*0.82,s*0.03,'#f4f6f8'); c.fillStyle='#35a04a'; c.fillRect(-s*1.4,-s*0.66,s*1.9,s*0.24); c.fillStyle='#ffffff'; c.font=`900 ${Math.round(s*0.17)}px Montserrat`; c.textAlign='center'; c.textBaseline='middle'; c.fillText('YERBA',-s*0.45,-s*0.535); rr(c,s*0.54,-s*0.78,s*0.62,s*0.65,s*0.06,'#d94a3a'); rr(c,s*0.78,-s*0.72,s*0.34,s*0.28,s*0.04,'#9fd4f2'); c.fillStyle='#3a3f47'; c.fillRect(-s*1.4,-s*0.16,s*2.56,s*0.08); for(const x of [-s*1.05,-s*0.5,s*0.85]){ f2ell(c,x,-s*0.1,s*0.16,s*0.16,'#2a2a2e'); f2ell(c,x,-s*0.1,s*0.07,s*0.07,'#d9dde2'); } },
  colectivo(c,s,t,o){ rr(c,-s*1.4,-s*0.95,s*2.8,s*0.82,s*0.08,o.color||'#3f8fd8'); c.fillStyle='#f4f6f8'; c.fillRect(-s*1.4,-s*0.36,s*2.8,s*0.1); rr(c,-s*1.28,-s*0.84,s*2.2,s*0.3,s*0.04,'#9fd4f2'); c.fillStyle=o.color||'#3f8fd8'; for(let i=1;i<6;i++) c.fillRect(-s*1.28+i*s*0.37,-s*0.84,s*0.04,s*0.3); rr(c,s*1.0,-s*0.84,s*0.34,s*0.44,s*0.04,'#9fd4f2'); for(const x of [-s*0.9,s*0.9]){ f2ell(c,x,-s*0.1,s*0.18,s*0.18,'#2a2a2e'); f2ell(c,x,-s*0.1,s*0.08,s*0.08,'#d9dde2'); } },
  map(c,s,t,o){ const w=s*0.9, h=s; rr(c,-w/2,-h,w,h,s*0.03,'#fbf3df'); c.strokeStyle='#8f5f38'; c.lineWidth=s*0.014; c.strokeRect(-w/2+s*0.02,-h+s*0.02,w-s*0.04,h-s*0.04); const X=x=>-w*0.3+x*w*0.6, Y=y=>-h*0.8+y*h*0.68; const poly=(pts,fill,stroke,lw)=>{ c.beginPath(); pts.forEach((q,i)=>i?c.lineTo(X(q[0]),Y(q[1])):c.moveTo(X(q[0]),Y(q[1]))); c.closePath(); if(fill){ c.fillStyle=fill; c.fill(); } if(stroke){ c.strokeStyle=stroke; c.lineWidth=lw; c.lineJoin='round'; c.stroke(); } };
    F2MAP.all.forEach(r=>poly(r,'#cfe6b8','#7fa866',s*0.006)); (o.countries||[]).forEach(k=>{ (F2MAP.rings[k]||[]).forEach(r=>poly(r,'#f2a922','#b5661a',s*0.006)); });
    c.fillStyle='#2a2320'; c.textAlign='center'; c.textBaseline='middle'; let fs=s*0.1; c.font=`900 ${fs}px Montserrat`; const tw=c.measureText(o.text||'').width; if(tw>w*0.86){ fs=fs*w*0.86/tw; c.font=`900 ${fs}px Montserrat`; } c.fillText(o.text||'',0,-h*0.9); if(o.sub){ c.fillStyle='#2f7d3a'; let f2=s*0.05; c.font=`800 ${f2}px Montserrat`; const sw=c.measureText(o.sub).width; if(sw>w*0.86){ f2=f2*w*0.86/sw; c.font=`800 ${f2}px Montserrat`; } c.fillText(o.sub,0,-h*0.06); } },
  // mate cut open: yerba level, dust on top or at the bottom, wet side, pores
  matecut(c,s,t,o,u){ const w=s*0.98; const path=(k)=>{ c.beginPath(); c.moveTo(-w*0.2*k,-s*0.02); c.bezierCurveTo(-w*0.62*k,-s*0.1,-w*0.6*k,-s*0.74,-w*0.3*k,-s*0.96); c.lineTo(w*0.3*k,-s*0.96); c.bezierCurveTo(w*0.6*k,-s*0.74,w*0.62*k,-s*0.1,w*0.2*k,-s*0.02); c.closePath(); };
    c.fillStyle='rgba(0,0,0,0.18)'; c.beginPath(); c.ellipse(0,0,w*0.42,s*0.05,0,0,Math.PI*2); c.fill(); path(1); c.fillStyle='#c96a4b'; c.fill(); c.save(); path(0.88); c.clip(); c.fillStyle='#f3e3c8'; c.fillRect(-w,-s*1.1,w*2,s*1.2);
    let lv=o.level??0.75; if(o.animate==='nivel_tres_cuartos') lv=0.1+0.65*ease(clamp(u/0.7)); if(o.animate==='yerba_se_hincha') lv=0.75+0.32*ease(clamp((u-0.15)/0.7)); if(o.pores) lv=0; const top=-s*0.05-s*0.9*lv; c.fillStyle='#8aa955'; c.fillRect(-w,top,w*2,s*1.2);
    if(o.dust==='top'){ c.fillStyle='#d3dfa6'; c.fillRect(-w,top,w*2,s*0.11); } if(o.dust==='bottom'){ c.fillStyle='#d3dfa6'; c.fillRect(-w,-s*0.17,w*2,s*0.2); } if(o.wet){ c.fillStyle='#4f6b33'; c.fillRect(-w,top,w,s*1.2); }
    if(o.pores){ const r=rng(5); for(let i=0;i<70;i++){ const a=r()*6.28, d=0.3+r()*0.2; f2ell(c,Math.cos(a)*d*w*0.95,-s*0.5+Math.sin(a)*d*s*0.95,s*0.012,s*0.012,'#b98a6a'); } c.strokeStyle='#d9b48a'; c.lineWidth=s*0.008; for(let i=0;i<14;i++){ const x=-w*0.3+r()*w*0.6, y=-s*0.2-r()*s*0.6; c.beginPath(); c.moveTo(x,y); c.lineTo(x+(r()-0.5)*s*0.08,y-s*0.12); c.stroke(); } } c.restore();
    if(o.animate==='nivel_tres_cuartos'||o.animate==='yerba_se_hincha'){ c.strokeStyle='#ffd84a'; c.lineWidth=s*0.014; c.setLineDash([s*0.05,s*0.03]); c.beginPath(); c.moveTo(-w*0.62,-s*0.05-s*0.9*0.75); c.lineTo(w*0.62,-s*0.05-s*0.9*0.75); c.stroke(); c.setLineDash([]); }
    c.strokeStyle='#cfd3d8'; c.lineWidth=s*0.06; c.beginPath(); c.moveTo(-w*0.3,-s*0.96); c.lineTo(w*0.3,-s*0.96); c.stroke(); if(!o.pores){ c.strokeStyle='#c9d1d9'; c.lineWidth=s*0.04; c.lineCap='round'; c.beginPath(); c.moveTo(w*0.08,-s*0.1); c.lineTo(w*0.26,-s*1.42); c.stroke(); f2ell(c,w*0.08,-s*0.1,s*0.05,s*0.07,'#aab1b9'); } },
  fogata(c,s,t,o){ c.strokeStyle='#6b4428'; c.lineWidth=s*0.12; c.lineCap='round'; c.beginPath(); c.moveTo(-s*0.4,-s*0.04); c.lineTo(s*0.4,-s*0.16); c.moveTo(s*0.4,-s*0.04); c.lineTo(-s*0.4,-s*0.16); c.stroke(); [['#ff7a2a',0.36,0.9],['#ffb030',0.24,0.66],['#ffe27a',0.13,0.42]].forEach(([col,w,h],i)=>{ const k=1+Math.sin(t*9+i*2)*0.1; c.fillStyle=col; c.beginPath(); c.moveTo(-s*w,-s*0.12); c.quadraticCurveTo(-s*w*0.8,-s*h*0.6*k,Math.sin(t*6+i)*s*0.05,-s*h*k); c.quadraticCurveTo(s*w*0.8,-s*h*0.6*k,s*w,-s*0.12); c.closePath(); c.fill(); }); },
  pileta(c,s,t,o){ c.fillStyle='rgba(0,0,0,0.15)'; c.beginPath(); c.ellipse(0,0,s*1.3,s*0.16,0,0,Math.PI*2); c.fill(); rr(c,-s*1.25,-s*0.5,s*2.5,s*0.5,s*0.08,'#2f8fd8'); f2ell(c,0,-s*0.5,s*1.25,s*0.2,'#f4f6f8'); f2ell(c,0,-s*0.5,s*1.17,s*0.165,'#8fb04f'); },
  banera(c,s,t,o){ rr(c,-s*1.1,-s*0.6,s*2.2,s*0.6,s*0.2,'#f8f9fb'); f2ell(c,0,-s*0.6,s*1.0,s*0.12,'#8fb04f'); c.fillStyle='#d8b45a'; c.fillRect(-s*0.9,-s*0.04,s*0.1,s*0.08); c.fillRect(s*0.8,-s*0.04,s*0.1,s*0.08); },
  animal(c,s,t,o){ const jag=o.kind!=='perro'; const col=jag?'#e0a23a':'#a8733f'; rr(c,-s*0.7,-s*0.62,s*1.2,s*0.42,s*0.2,col); for(const x of [-s*0.55,-s*0.3,s*0.15,s*0.38]) rr(c,x,-s*0.28,s*0.12,s*0.28,s*0.04,col); f2ell(c,s*0.62,-s*0.7,s*0.26,s*0.24,col); for(const sd of [-1,1]) f2ell(c,s*0.62+sd*s*0.17,-s*(jag?0.92:0.74),s*0.08,s*(jag?0.08:0.16),jag?col:'#6b4428'); f2ell(c,s*0.56,-s*0.74,s*0.03,s*0.04,'#1b120e'); f2ell(c,s*0.72,-s*0.74,s*0.03,s*0.04,'#1b120e'); f2ell(c,s*0.8,-s*0.62,s*0.1,s*0.07,'#f4e6cb'); f2ell(c,s*0.86,-s*0.65,s*0.03,s*0.025,'#2a1a14');
    c.strokeStyle=col; c.lineWidth=s*0.07; c.lineCap='round'; c.beginPath(); c.moveTo(-s*0.68,-s*0.5); c.quadraticCurveTo(-s*1.0,-s*0.6,-s*0.95,-s*(0.9+Math.sin(t*3)*0.06)); c.stroke(); if(jag){ const r=rng(7); for(let i=0;i<16;i++) f2ell(c,-s*0.6+r()*s*1.0,-s*0.56+r()*s*0.3,s*0.035,s*0.025,'#3a2a1e'); } },
  changuito(c,s,t,o){ c.strokeStyle='#9aa5b1'; c.lineWidth=s*0.03; c.strokeRect(-s*0.5,-s*0.8,s*0.9,s*0.5); for(let i=1;i<6;i++){ c.beginPath(); c.moveTo(-s*0.5+i*s*0.15,-s*0.8); c.lineTo(-s*0.5+i*s*0.15,-s*0.3); c.stroke(); } c.beginPath(); c.moveTo(-s*0.5,-s*0.8); c.lineTo(-s*0.7,-s*0.95); c.stroke(); f2ell(c,-s*0.35,-s*0.08,s*0.08,s*0.08,'#2a2a2e'); f2ell(c,s*0.25,-s*0.08,s*0.08,s*0.08,'#2a2a2e'); f2yerba(c,-s*0.2,-s*0.32,s*0.6,'#2f9e44'); f2yerba(c,s*0.16,-s*0.32,s*0.55,'#2f9e44'); },
  banco(c,s,t,o){ f2bench(c,0,0,s*2.0); }, sofa(c,s,t,o){ rr(c,-s*1.3,-s*0.9,s*2.6,s*0.9,s*0.16,'#3fa7a0'); rr(c,-s*1.4,-s*0.66,s*0.3,s*0.66,s*0.1,'#2f7f79'); rr(c,s*1.1,-s*0.66,s*0.3,s*0.66,s*0.1,'#2f7f79'); for(let i=0;i<3;i++) rr(c,-s*1.05+i*s*0.72,-s*0.5,s*0.68,s*0.3,s*0.08,'#57bdb6'); },
  bolsas(c,s,t,o){ for(let r=0;r<3;r++) for(let i=0;i<3-r;i++) rr(c,-s*0.9+i*s*0.62+r*s*0.31,-s*0.36-r*s*0.3,s*0.58,s*0.34,s*0.14,r%2?'#c9a56a':'#bf9a5e'); },
  pileta_cocina(c,s,t,o){ rr(c,-s*0.5,-s*0.16,s,s*0.16,s*0.03,'#c9ced4'); rr(c,-s*0.42,-s*0.14,s*0.84,s*0.1,s*0.04,'#8f99a3'); c.strokeStyle='#b8bec6'; c.lineWidth=s*0.05; c.lineCap='round'; c.beginPath(); c.moveTo(s*0.3,-s*0.16); c.lineTo(s*0.3,-s*0.52); c.quadraticCurveTo(s*0.3,-s*0.62,s*0.16,-s*0.62); c.lineTo(s*0.06,-s*0.6); c.stroke(); if(o.water!==false){ c.strokeStyle='rgba(170,220,255,0.9)'; c.lineWidth=s*0.03; c.beginPath(); c.moveTo(s*0.06,-s*0.58); c.lineTo(s*0.06,-s*0.16); c.stroke(); } },
  detergente(c,s,t,o){ rr(c,-s*0.16,-s*0.78,s*0.32,s*0.78,s*0.08,'#3fb6e0'); rr(c,-s*0.07,-s*0.98,s*0.14,s*0.22,s*0.03,'#f4f6f8'); rr(c,-s*0.12,-s*0.56,s*0.24,s*0.26,s*0.04,'#f4f6f8'); c.fillStyle='#e5483a'; c.beginPath(); c.arc(0,-s*0.43,s*0.07,0,Math.PI*2); c.fill(); for(let q=0;q<4;q++){ const ph=(t*0.7+q/4)%1; c.strokeStyle='rgba(255,255,255,'+(0.8*(1-ph))+')'; c.lineWidth=s*0.015; c.beginPath(); c.arc(s*0.18+q*s*0.05,-s*1.0-ph*s*0.5,s*(0.04+q*0.01),0,Math.PI*2); c.stroke(); } },
  esponja(c,s,t,o){ rr(c,-s*0.4,-s*0.34,s*0.8,s*0.2,s*0.05,'#f2c230'); rr(c,-s*0.4,-s*0.16,s*0.8,s*0.16,s*0.05,'#2f9e6e'); },
  tacho(c,s,t,o){ c.fillStyle='#7d8691'; c.beginPath(); c.moveTo(-s*0.3,-s*0.9); c.lineTo(s*0.3,-s*0.9); c.lineTo(s*0.24,0); c.lineTo(-s*0.24,0); c.closePath(); c.fill(); rr(c,-s*0.34,-s*0.98,s*0.68,s*0.1,s*0.04,'#5d6670'); for(let q=-1;q<=1;q++){ c.fillStyle='#6a737e'; c.fillRect(q*s*0.12-s*0.02,-s*0.78,s*0.04,s*0.62); } },
  burbujas(c,s,t,o){ for(let q=0;q<9;q++){ const ph=(t*0.5+q/9)%1; const x=(prand(q+3)-0.5)*s*1.6, y=-ph*s*1.3; c.strokeStyle='rgba(255,255,255,'+(0.85*(1-ph))+')'; c.lineWidth=s*0.012; c.beginPath(); c.arc(x+Math.sin(t*2+q)*s*0.05,y,s*(0.05+prand(q)*0.06),0,Math.PI*2); c.stroke(); } },
  mate_secando(c,s,t,o){ rr(c,-s*0.6,-s*0.06,s*1.2,s*0.06,s*0.03,'#f4efe4'); for(let q=-5;q<=5;q++){ c.fillStyle='#e5483a'; c.fillRect(q*s*0.1-s*0.01,-s*0.06,s*0.02,s*0.06); } c.save(); c.translate(0,-s*0.66); c.scale(1,-1); f2mate(c,0,0,s*0.6,'calabaza',t,{nobomb:true}); c.restore(); f2ell(c,0,-s*0.66,s*0.08,s*0.02,'rgba(255,255,255,0.4)'); },
  asado(c,s,t,o){ rr(c,-s*0.5,-s*0.62,s,s*0.08,s*0.02,'#3a3f47'); for(const lx of [-0.42,0.42]){ c.fillStyle='#3a3f47'; c.fillRect(lx*s-s*0.025,-s*0.56,s*0.05,s*0.56); } for(let q=0;q<5;q++) f2ell(c,-s*0.32+q*s*0.16,-s*0.64,s*0.07,s*0.035,'#ff7a2a'); [[-0.26,'#8a3b22'],[0.02,'#9a4526'],[0.28,'#7a321d']].forEach(([x0,col])=>rr(c,x0*s-s*0.12,-s*0.72,s*0.24,s*0.08,s*0.04,col)); c.fillStyle='#b8542e'; for(const x0 of [-0.3,-0.02,0.24]) c.fillRect(x0*s,-s*0.71,s*0.1,s*0.012);
    for(let q=0;q<6;q++){ const ph=(t*0.45+q/6)%1; f2ell(c,(prand(q+9)-0.5)*s*0.6+Math.sin(t+q)*s*0.05,-s*0.8-ph*s*0.9,s*(0.06+ph*0.12),s*(0.05+ph*0.1),'rgba(235,235,235,'+(0.55*(1-ph))+')'); } },
  silla(c,s,t,o){ rr(c,-s*0.3,-s*0.5,s*0.6,s*0.08,s*0.02,'#8a5a34'); c.fillStyle='#8a5a34'; c.fillRect(-s*0.28,-s*0.44,s*0.06,s*0.44); c.fillRect(s*0.22,-s*0.44,s*0.06,s*0.44); c.fillRect(-s*0.28,-s,s*0.06,s*0.5); rr(c,-s*0.3,-s,s*0.6,s*0.2,s*0.03,'#8a5a34'); } };
// South America from Natural Earth 1:50m (public domain), equirectangular corrected for 25°S, normalized to the map frame (x 0..1 -> 40+x*460, y 0..1 -> 90+y*780)
const F2MAP={ rings:{"ve":[[[0.458,0.0926],[0.4615,0.0967],[0.4476,0.1026],[0.4434,0.1064],[0.4451,0.1108],[0.4511,0.1116],[0.451,0.1136],[0.4434,0.1168],[0.4345,0.1178],[0.4333,0.1192],[0.4348,0.1243],[0.4294,0.128],[0.4443,0.1385],[0.4453,0.1422],[0.4374,0.1471],[0.4317,0.1473],[0.426,0.1504],[0.4018,0.1541],[0.4007,0.1587],[0.3988,0.1598],[0.3888,0.1551],[0.3746,0.1553],[0.371,0.1526],[0.3586,0.1506],[0.3611,0.1542],[0.3704,0.1599],[0.3704,0.1651],[0.3748,0.1723],[0.374,0.1746],[0.3877,0.1758],[0.3876,0.1784],[0.3748,0.1824],[0.3707,0.1878],[0.352,0.1935],[0.3443,0.1992],[0.34,0.1952],[0.3321,0.1979],[0.3244,0.1974],[0.3151,0.192],[0.3081,0.1761],[0.2996,0.1707],[0.2946,0.1707],[0.306,0.1622],[0.2987,0.1562],[0.2947,0.1474],[0.2953,0.1371],[0.3026,0.1281],[0.3025,0.1248],[0.2946,0.1233],[0.2619,0.1255],[0.248,0.1145],[0.2346,0.1124],[0.2082,0.1132],[0.204,0.1086],[0.1985,0.1065],[0.2002,0.0962],[0.1945,0.0916],[0.1917,0.0851],[0.1863,0.083],[0.1799,0.0839],[0.1874,0.0758],[0.1902,0.0663],[0.194,0.0616],[0.2032,0.0568],[0.2092,0.0504],[0.2225,0.0477],[0.2092,0.0517],[0.2118,0.0568],[0.2158,0.0592],[0.2139,0.0595],[0.2168,0.0641],[0.206,0.0755],[0.2133,0.082],[0.2149,0.0855],[0.2241,0.0844],[0.2274,0.0818],[0.2281,0.077],[0.2189,0.0657],[0.2178,0.0624],[0.2194,0.0599],[0.2452,0.0544],[0.248,0.0524],[0.2541,0.053],[0.2538,0.0503],[0.246,0.0509],[0.244,0.0474],[0.2458,0.0445],[0.2499,0.0434],[0.2529,0.0451],[0.2577,0.0529],[0.2744,0.0536],[0.2834,0.0572],[0.286,0.061],[0.2855,0.0636],[0.2888,0.0663],[0.3282,0.0644],[0.3364,0.0695],[0.3515,0.072],[0.3711,0.0668],[0.3806,0.0661],[0.3688,0.0644],[0.4192,0.0629],[0.4088,0.0656],[0.3976,0.0658],[0.4024,0.069],[0.4012,0.0722],[0.4052,0.0703],[0.41,0.0759],[0.4151,0.0733],[0.4222,0.078],[0.4215,0.0755],[0.4252,0.0744],[0.4418,0.0816],[0.437,0.0844],[0.4323,0.0919],[0.4246,0.092],[0.4312,0.0945],[0.4416,0.0921],[0.458,0.0926]],[[0.3781,0.0576],[0.3788,0.0594],[0.3767,0.0609],[0.3666,0.0597],[0.3781,0.0576]],[[0.4375,0.0883],[0.4361,0.0872],[0.4397,0.0858],[0.4404,0.0872],[0.4375,0.0883]]],"uy":[[[0.5964,0.666],[0.5878,0.6746],[0.5798,0.6785],[0.5645,0.6821],[0.5485,0.68],[0.5365,0.6817],[0.5173,0.6756],[0.5026,0.6755],[0.4917,0.6683],[0.4909,0.6656],[0.4924,0.6584],[0.4981,0.6555],[0.4958,0.6487],[0.4975,0.6457],[0.4961,0.6413],[0.5002,0.6372],[0.4989,0.6355],[0.5039,0.6269],[0.5027,0.6232],[0.5074,0.6183],[0.5164,0.6191],[0.5183,0.6172],[0.5243,0.6167],[0.5407,0.6258],[0.5416,0.6299],[0.5499,0.6268],[0.5589,0.6326],[0.5711,0.6354],[0.5787,0.6404],[0.5883,0.6431],[0.5916,0.6478],[0.6016,0.6523],[0.5931,0.6582],[0.5931,0.6648],[0.5964,0.666]]],"fk":[[[0.4823,0.9036],[0.4911,0.9043],[0.4894,0.9065],[0.4943,0.9077],[0.4946,0.9056],[0.5016,0.9054],[0.504,0.9069],[0.5008,0.9078],[0.5043,0.9085],[0.5034,0.9095],[0.4955,0.9111],[0.4858,0.9126],[0.4864,0.9148],[0.4751,0.9137],[0.4777,0.9158],[0.4709,0.9176],[0.4681,0.9167],[0.4657,0.9153],[0.4673,0.9125],[0.4779,0.9092],[0.4772,0.9066],[0.4823,0.9036]],[[0.4524,0.9062],[0.4736,0.9057],[0.46,0.9131],[0.4532,0.9133],[0.4477,0.9161],[0.4383,0.9142],[0.4534,0.9104],[0.4462,0.9096],[0.4532,0.9086],[0.4465,0.9048],[0.4524,0.9062]],[[0.4371,0.9106],[0.4401,0.9107],[0.4368,0.9127],[0.4345,0.9113],[0.4371,0.9106]],[[0.456,0.9053],[0.4526,0.9048],[0.4548,0.9036],[0.4569,0.9041],[0.456,0.9053]]],"sr":[[[0.5801,0.1359],[0.5739,0.1406],[0.574,0.1477],[0.576,0.1536],[0.5835,0.1599],[0.5791,0.166],[0.5793,0.1703],[0.575,0.1752],[0.5695,0.177],[0.5629,0.1733],[0.5473,0.1759],[0.5422,0.1744],[0.5388,0.1779],[0.5434,0.1809],[0.5413,0.1836],[0.527,0.1809],[0.5213,0.1745],[0.5165,0.1695],[0.5145,0.1628],[0.5074,0.1625],[0.4989,0.1529],[0.5032,0.1453],[0.5017,0.1432],[0.506,0.1409],[0.5145,0.1401],[0.5165,0.1378],[0.5142,0.1362],[0.5197,0.128],[0.532,0.128],[0.5438,0.1313],[0.5435,0.1287],[0.5452,0.1277],[0.5759,0.1284],[0.5822,0.1298],[0.5801,0.1359]]],"pe":[[[0.2507,0.266],[0.2489,0.2673],[0.2416,0.2648],[0.2333,0.2651],[0.2297,0.2675],[0.2116,0.2696],[0.1899,0.278],[0.1879,0.2849],[0.1826,0.2912],[0.1846,0.2962],[0.1717,0.3022],[0.1707,0.3045],[0.1725,0.3076],[0.1674,0.3086],[0.1666,0.311],[0.1725,0.314],[0.1713,0.3161],[0.1761,0.3217],[0.188,0.3305],[0.1831,0.3361],[0.2004,0.3375],[0.2047,0.342],[0.2046,0.3442],[0.2242,0.3436],[0.2387,0.3365],[0.2367,0.3417],[0.2366,0.3578],[0.2588,0.357],[0.2774,0.378],[0.2713,0.3831],[0.2712,0.3915],[0.2693,0.394],[0.2735,0.4006],[0.2633,0.4091],[0.263,0.4114],[0.2672,0.4151],[0.2621,0.4206],[0.2663,0.4275],[0.2741,0.43],[0.2578,0.4417],[0.2602,0.4459],[0.2531,0.4485],[0.2541,0.4524],[0.2515,0.4553],[0.2413,0.4572],[0.2221,0.4482],[0.2201,0.444],[0.1986,0.435],[0.1723,0.4282],[0.1437,0.4175],[0.1347,0.4105],[0.1264,0.4069],[0.119,0.4001],[0.1172,0.3965],[0.1196,0.3957],[0.1203,0.3898],[0.1043,0.3742],[0.101,0.372],[0.0977,0.3649],[0.091,0.3616],[0.0888,0.3554],[0.0795,0.3453],[0.0675,0.3254],[0.0546,0.3148],[0.0466,0.3043],[0.0394,0.2987],[0.0179,0.2906],[0.0174,0.2882],[0.0223,0.2877],[0.0233,0.2849],[0.0138,0.2718],[0.0149,0.2671],[0.025,0.2591],[0.0349,0.2545],[0.0379,0.2611],[0.0315,0.2629],[0.0315,0.265],[0.0343,0.2656],[0.0317,0.2686],[0.0388,0.2668],[0.0492,0.2689],[0.0556,0.2753],[0.0618,0.2759],[0.069,0.2704],[0.0761,0.2546],[0.08,0.2555],[0.0795,0.254],[0.0862,0.249],[0.1109,0.2433],[0.1231,0.2375],[0.1339,0.2293],[0.1373,0.2211],[0.1406,0.2214],[0.1404,0.2165],[0.1328,0.2102],[0.142,0.2091],[0.157,0.2156],[0.1615,0.2217],[0.1737,0.2255],[0.1766,0.2282],[0.1772,0.2315],[0.1834,0.2333],[0.1843,0.2394],[0.1887,0.241],[0.2038,0.2411],[0.2135,0.2377],[0.2209,0.2402],[0.2298,0.2385],[0.248,0.2446],[0.2347,0.2598],[0.2429,0.2602],[0.2507,0.266]]],"py":[[[0.4967,0.4819],[0.5035,0.4932],[0.5011,0.4999],[0.5009,0.5083],[0.5221,0.5105],[0.5323,0.5078],[0.5365,0.5104],[0.5448,0.5109],[0.5496,0.5159],[0.5489,0.5188],[0.5538,0.5332],[0.5585,0.5341],[0.5703,0.5313],[0.5783,0.5345],[0.5767,0.5356],[0.5742,0.5491],[0.5706,0.5533],[0.5692,0.5652],[0.5661,0.5698],[0.5598,0.573],[0.5536,0.5747],[0.5476,0.5802],[0.5382,0.5789],[0.5326,0.5821],[0.4965,0.5783],[0.4874,0.5788],[0.4871,0.5764],[0.496,0.5695],[0.4977,0.5634],[0.5089,0.5547],[0.5074,0.5519],[0.5008,0.5481],[0.4753,0.5415],[0.4606,0.5352],[0.4368,0.5306],[0.4209,0.5228],[0.4089,0.5127],[0.4036,0.5107],[0.4109,0.4941],[0.4109,0.4873],[0.4217,0.4749],[0.4582,0.4701],[0.4773,0.47],[0.4962,0.4772],[0.4967,0.4819]]],"gy":[[[0.4429,0.138],[0.4294,0.128],[0.4348,0.1243],[0.4333,0.1192],[0.451,0.1136],[0.4511,0.1116],[0.4451,0.1108],[0.4434,0.1064],[0.4476,0.1026],[0.4615,0.0967],[0.458,0.0926],[0.4692,0.0966],[0.4901,0.1092],[0.486,0.1219],[0.4914,0.1157],[0.4938,0.1153],[0.5004,0.1165],[0.5169,0.1259],[0.5168,0.1333],[0.5142,0.1362],[0.5165,0.1381],[0.5139,0.1405],[0.5025,0.1424],[0.5032,0.1453],[0.4989,0.152],[0.5074,0.1625],[0.5145,0.1628],[0.5165,0.1684],[0.5258,0.1799],[0.5316,0.1822],[0.5142,0.1819],[0.5095,0.1851],[0.5004,0.1862],[0.4993,0.1879],[0.4929,0.187],[0.4895,0.189],[0.4893,0.1911],[0.4829,0.1923],[0.4743,0.1899],[0.4653,0.1849],[0.4634,0.1828],[0.4634,0.1777],[0.4606,0.1765],[0.4585,0.1721],[0.4619,0.1631],[0.4614,0.1599],[0.4677,0.1552],[0.4638,0.1512],[0.4645,0.1491],[0.4552,0.1471],[0.4585,0.1396],[0.4554,0.1375],[0.4429,0.138]]],"gf":[[[0.5705,0.177],[0.575,0.1752],[0.5793,0.1703],[0.5791,0.166],[0.5835,0.1599],[0.576,0.1536],[0.5735,0.1419],[0.585,0.1303],[0.6063,0.135],[0.6189,0.1415],[0.6182,0.1439],[0.6204,0.1426],[0.6238,0.1446],[0.6258,0.1473],[0.6249,0.1495],[0.6286,0.1457],[0.6322,0.1535],[0.6182,0.1654],[0.6104,0.1765],[0.604,0.179],[0.5882,0.1766],[0.5806,0.1798],[0.5705,0.177]]],"ec":[[[0.1399,0.21],[0.1328,0.2102],[0.1404,0.2165],[0.1406,0.2214],[0.1373,0.2211],[0.1339,0.2293],[0.1231,0.2375],[0.1109,0.2433],[0.0862,0.249],[0.0795,0.254],[0.08,0.2555],[0.0761,0.2546],[0.069,0.2704],[0.0618,0.2759],[0.0556,0.2753],[0.0492,0.2689],[0.0388,0.2668],[0.0317,0.2686],[0.0343,0.2656],[0.0315,0.265],[0.0315,0.2629],[0.0376,0.2615],[0.0369,0.2592],[0.0349,0.2545],[0.0424,0.2513],[0.0473,0.2435],[0.045,0.2366],[0.0432,0.2431],[0.041,0.2432],[0.0415,0.2404],[0.0357,0.2452],[0.0216,0.2382],[0.0256,0.2367],[0.0258,0.2348],[0.0229,0.2232],[0.0301,0.22],[0.0322,0.2165],[0.0358,0.2169],[0.0316,0.2135],[0.0407,0.2064],[0.0409,0.1972],[0.0646,0.1922],[0.0654,0.1888],[0.0796,0.1954],[0.0895,0.1972],[0.0944,0.1999],[0.0959,0.2032],[0.1147,0.2053],[0.1194,0.2026],[0.1399,0.21]],[[0.0389,0.2488],[0.036,0.2491],[0.0386,0.2451],[0.0436,0.2455],[0.0389,0.2488]]],"co":[[[0.2225,0.0477],[0.2092,0.0504],[0.2032,0.0568],[0.194,0.0616],[0.1902,0.0663],[0.1874,0.0758],[0.1799,0.0839],[0.1863,0.083],[0.1917,0.0851],[0.1945,0.0916],[0.2002,0.0962],[0.1985,0.1065],[0.204,0.1086],[0.2082,0.1132],[0.2346,0.1124],[0.2473,0.1143],[0.2619,0.1255],[0.2946,0.1233],[0.3025,0.1248],[0.3026,0.1281],[0.2953,0.1371],[0.2947,0.1474],[0.2987,0.1562],[0.306,0.1622],[0.2946,0.1707],[0.2996,0.1707],[0.3081,0.1761],[0.3151,0.192],[0.3108,0.1925],[0.31,0.1854],[0.3042,0.1798],[0.293,0.1848],[0.2876,0.1816],[0.2863,0.1835],[0.288,0.1852],[0.2532,0.1854],[0.2531,0.1942],[0.2643,0.1943],[0.2674,0.1968],[0.2676,0.1996],[0.261,0.1986],[0.2489,0.2007],[0.2485,0.2104],[0.2576,0.2154],[0.2625,0.2247],[0.2507,0.266],[0.2429,0.2602],[0.2347,0.2598],[0.2487,0.2452],[0.2309,0.2386],[0.2268,0.239],[0.2209,0.2402],[0.2135,0.2377],[0.2038,0.2411],[0.1887,0.241],[0.1843,0.2394],[0.1834,0.2333],[0.1772,0.2315],[0.1766,0.2282],[0.1737,0.2255],[0.1615,0.2217],[0.158,0.2164],[0.15,0.2112],[0.1297,0.2073],[0.1194,0.2026],[0.1147,0.2053],[0.0959,0.2032],[0.0944,0.1999],[0.0895,0.1972],[0.0768,0.1944],[0.062,0.1865],[0.0668,0.1835],[0.0713,0.1845],[0.071,0.1766],[0.0872,0.1717],[0.1026,0.1555],[0.0987,0.1558],[0.0984,0.1535],[0.0967,0.1551],[0.0957,0.151],[0.0933,0.1514],[0.0968,0.1489],[0.0982,0.1445],[0.0964,0.1364],[0.093,0.1335],[0.099,0.1302],[0.0944,0.1248],[0.0965,0.1194],[0.0854,0.1105],[0.0887,0.1064],[0.0883,0.1042],[0.093,0.106],[0.1001,0.1005],[0.0942,0.0933],[0.096,0.0913],[0.1073,0.0989],[0.1063,0.1009],[0.1086,0.101],[0.1089,0.0959],[0.1058,0.0923],[0.1192,0.0867],[0.1244,0.0816],[0.1325,0.0804],[0.1317,0.0766],[0.1346,0.0702],[0.1311,0.071],[0.1365,0.0647],[0.1491,0.0579],[0.1598,0.0595],[0.1559,0.0613],[0.1583,0.0626],[0.1637,0.0551],[0.181,0.0554],[0.2026,0.0474],[0.2055,0.0433],[0.2143,0.0402],[0.2237,0.0413],[0.2263,0.0452],[0.2225,0.0477]]],"cl":[[[0.2413,0.4572],[0.2515,0.4553],[0.2541,0.4524],[0.2531,0.4485],[0.2602,0.4459],[0.2643,0.4518],[0.2689,0.4532],[0.2678,0.4545],[0.2715,0.4657],[0.282,0.472],[0.2771,0.4759],[0.28,0.4792],[0.2759,0.4809],[0.2773,0.4839],[0.2758,0.4853],[0.2816,0.4882],[0.28,0.4919],[0.2876,0.4973],[0.2878,0.5016],[0.2941,0.5135],[0.2942,0.5179],[0.3084,0.5179],[0.3123,0.5204],[0.3051,0.5343],[0.2865,0.5392],[0.28,0.544],[0.2837,0.5487],[0.2793,0.5531],[0.283,0.5631],[0.2793,0.5674],[0.285,0.5742],[0.274,0.5766],[0.2672,0.5871],[0.2571,0.5937],[0.2536,0.6031],[0.2494,0.6061],[0.2515,0.6121],[0.2508,0.6163],[0.2532,0.6176],[0.2509,0.6201],[0.2468,0.6201],[0.2427,0.6275],[0.2436,0.6291],[0.2392,0.6308],[0.2378,0.6365],[0.2406,0.6402],[0.2447,0.6418],[0.2424,0.6435],[0.2495,0.6543],[0.2482,0.6586],[0.2538,0.6597],[0.2522,0.6658],[0.2531,0.6725],[0.2489,0.6735],[0.2418,0.685],[0.2384,0.6864],[0.2413,0.6901],[0.2416,0.6974],[0.228,0.7037],[0.2252,0.708],[0.2267,0.7117],[0.225,0.7142],[0.2257,0.7205],[0.2298,0.7297],[0.2323,0.731],[0.2302,0.7337],[0.2208,0.7364],[0.2179,0.7454],[0.2142,0.7458],[0.2154,0.7511],[0.2121,0.7532],[0.2147,0.7553],[0.2096,0.7615],[0.211,0.7629],[0.2102,0.7732],[0.2135,0.7785],[0.2061,0.7813],[0.2072,0.7843],[0.2053,0.7857],[0.2062,0.7924],[0.2135,0.7947],[0.2103,0.7962],[0.215,0.8041],[0.2122,0.8065],[0.2121,0.8102],[0.2247,0.811],[0.2258,0.8126],[0.2237,0.8154],[0.207,0.8155],[0.2075,0.8173],[0.2167,0.8183],[0.2218,0.8217],[0.2186,0.8255],[0.2136,0.8264],[0.2135,0.83],[0.216,0.8315],[0.2109,0.8343],[0.2146,0.841],[0.2096,0.8434],[0.2103,0.8484],[0.2011,0.8524],[0.1975,0.8576],[0.2022,0.8624],[0.1957,0.8663],[0.1955,0.87],[0.1868,0.873],[0.1847,0.8769],[0.1779,0.8771],[0.1755,0.8807],[0.1777,0.8836],[0.1771,0.8881],[0.1843,0.8964],[0.2012,0.8956],[0.2026,0.8987],[0.2005,0.9012],[0.202,0.904],[0.1998,0.9072],[0.2089,0.913],[0.2508,0.9136],[0.2824,0.9183],[0.2658,0.9163],[0.2579,0.9198],[0.2334,0.9239],[0.2295,0.9321],[0.2293,0.9376],[0.223,0.939],[0.2047,0.9356],[0.1997,0.9318],[0.2095,0.9302],[0.2119,0.9324],[0.2106,0.9341],[0.2127,0.9336],[0.2137,0.9302],[0.2231,0.9275],[0.2258,0.9255],[0.2244,0.9245],[0.2211,0.9238],[0.2025,0.9288],[0.1969,0.9333],[0.1864,0.9303],[0.1893,0.9287],[0.191,0.9246],[0.2088,0.9222],[0.2176,0.9222],[0.2123,0.9208],[0.1992,0.922],[0.1935,0.9207],[0.1849,0.928],[0.1741,0.9248],[0.1825,0.9231],[0.186,0.9207],[0.1849,0.9201],[0.1753,0.9228],[0.1664,0.9221],[0.1659,0.9189],[0.1635,0.9187],[0.1611,0.9149],[0.1701,0.9166],[0.1732,0.9145],[0.1821,0.9156],[0.1918,0.9128],[0.1964,0.9162],[0.1935,0.9183],[0.1974,0.9169],[0.1953,0.9136],[0.198,0.9114],[0.197,0.9095],[0.184,0.9061],[0.1958,0.9107],[0.1767,0.914],[0.1718,0.9107],[0.1626,0.9091],[0.1681,0.9083],[0.1679,0.9035],[0.1497,0.9008],[0.1439,0.8956],[0.1524,0.8953],[0.1505,0.8927],[0.1532,0.8913],[0.1591,0.893],[0.1638,0.8974],[0.1707,0.8991],[0.1721,0.8958],[0.1746,0.8952],[0.1739,0.893],[0.1671,0.8976],[0.1626,0.8946],[0.1628,0.8929],[0.1677,0.8933],[0.1536,0.889],[0.1597,0.886],[0.1675,0.8863],[0.1599,0.8834],[0.1606,0.881],[0.1701,0.8811],[0.1647,0.8786],[0.168,0.8731],[0.1661,0.8732],[0.1621,0.8796],[0.159,0.8782],[0.1596,0.8673],[0.1665,0.8657],[0.1568,0.8655],[0.1545,0.8592],[0.1794,0.8612],[0.1748,0.8592],[0.1726,0.8546],[0.1679,0.8583],[0.1619,0.8588],[0.153,0.8552],[0.1555,0.8534],[0.1616,0.8549],[0.1639,0.8537],[0.1566,0.8515],[0.1634,0.8482],[0.1635,0.8453],[0.1601,0.8428],[0.156,0.8441],[0.1457,0.8422],[0.1462,0.8391],[0.1346,0.8416],[0.1378,0.8438],[0.1369,0.8448],[0.1311,0.8417],[0.1474,0.8343],[0.1444,0.8304],[0.1634,0.829],[0.165,0.8278],[0.1641,0.8253],[0.1676,0.8241],[0.1703,0.8246],[0.1654,0.8314],[0.1663,0.8329],[0.1585,0.8351],[0.1673,0.8342],[0.1692,0.8301],[0.1722,0.8296],[0.1727,0.8331],[0.1677,0.8394],[0.1699,0.8398],[0.1737,0.8362],[0.1752,0.8308],[0.1751,0.8291],[0.1717,0.8281],[0.1723,0.8251],[0.182,0.8233],[0.1889,0.8247],[0.1782,0.8218],[0.1791,0.82],[0.1799,0.8183],[0.1929,0.815],[0.1942,0.8131],[0.1945,0.8109],[0.182,0.8073],[0.1828,0.8036],[0.1861,0.8031],[0.1876,0.8],[0.1859,0.7959],[0.1925,0.792],[0.1907,0.787],[0.1922,0.7848],[0.1952,0.7848],[0.1922,0.7814],[0.1952,0.7806],[0.1997,0.7832],[0.1979,0.7776],[0.1912,0.7767],[0.2008,0.7732],[0.2017,0.7711],[0.197,0.7737],[0.1885,0.7713],[0.1825,0.7749],[0.1722,0.7744],[0.1745,0.7722],[0.1697,0.7704],[0.167,0.764],[0.1735,0.7503],[0.179,0.7479],[0.1828,0.7403],[0.1767,0.7306],[0.1778,0.7242],[0.1737,0.7196],[0.1749,0.7166],[0.1737,0.7147],[0.175,0.7127],[0.183,0.7124],[0.185,0.7059],[0.1874,0.7053],[0.1921,0.6963],[0.1961,0.6933],[0.1953,0.691],[0.2037,0.6843],[0.2083,0.6717],[0.2153,0.6647],[0.2137,0.6572],[0.2197,0.6513],[0.2204,0.6476],[0.2185,0.6452],[0.2144,0.6237],[0.2152,0.6197],[0.2208,0.6172],[0.2226,0.6105],[0.2183,0.6007],[0.2253,0.5932],[0.2365,0.5655],[0.2351,0.5581],[0.2406,0.5509],[0.238,0.5426],[0.2394,0.5323],[0.2418,0.528],[0.2376,0.5238],[0.2383,0.5211],[0.2431,0.5183],[0.2482,0.4999],[0.2459,0.4895],[0.2467,0.4757],[0.2413,0.4572]],[[0.2785,0.9223],[0.2781,0.9522],[0.2607,0.9522],[0.2558,0.9502],[0.2396,0.9516],[0.2104,0.9487],[0.2125,0.9465],[0.2334,0.945],[0.2354,0.9453],[0.2354,0.9472],[0.2435,0.9477],[0.232,0.9421],[0.2319,0.939],[0.2366,0.9382],[0.2355,0.9369],[0.2389,0.9355],[0.2421,0.9404],[0.2369,0.9407],[0.2449,0.9443],[0.2465,0.9457],[0.2554,0.9447],[0.2621,0.9461],[0.2643,0.9483],[0.2699,0.9461],[0.2482,0.9407],[0.2469,0.9373],[0.2634,0.9327],[0.2431,0.9321],[0.2408,0.9282],[0.2473,0.9263],[0.2421,0.9237],[0.2513,0.9246],[0.2622,0.9201],[0.2674,0.9225],[0.2785,0.9223]],[[0.1714,0.7962],[0.1586,0.7946],[0.1623,0.7898],[0.1654,0.7755],[0.1723,0.7762],[0.1765,0.7765],[0.1787,0.7805],[0.1764,0.7822],[0.1777,0.7842],[0.1711,0.7858],[0.1784,0.7906],[0.1719,0.7936],[0.1714,0.7962]],[[0.1567,0.8748],[0.1558,0.8812],[0.1571,0.8822],[0.1548,0.8862],[0.1508,0.8865],[0.1483,0.8826],[0.1516,0.8785],[0.1467,0.88],[0.1445,0.8844],[0.1344,0.8835],[0.135,0.8812],[0.1388,0.8813],[0.1395,0.8795],[0.1361,0.8777],[0.144,0.8765],[0.142,0.8739],[0.1501,0.8688],[0.1553,0.8696],[0.1567,0.8748]],[[0.2562,0.953],[0.2821,0.9536],[0.2833,0.9547],[0.2789,0.9563],[0.2858,0.9576],[0.2849,0.9587],[0.2898,0.9606],[0.2907,0.9629],[0.2722,0.9589],[0.2731,0.9574],[0.2646,0.9564],[0.2633,0.9582],[0.2658,0.9606],[0.2537,0.9573],[0.2503,0.9559],[0.2524,0.9525],[0.2562,0.953]],[[0.1891,0.9336],[0.1983,0.935],[0.2041,0.938],[0.1998,0.9406],[0.1902,0.9423],[0.1884,0.9415],[0.1924,0.9388],[0.1867,0.9383],[0.1858,0.9406],[0.1831,0.9404],[0.1812,0.9398],[0.181,0.9369],[0.1699,0.9344],[0.1782,0.9326],[0.1891,0.9336]],[[0.1722,0.8104],[0.1666,0.813],[0.1703,0.8164],[0.1718,0.8222],[0.1663,0.8233],[0.1646,0.823],[0.1648,0.8212],[0.1538,0.8138],[0.1567,0.8129],[0.1562,0.8114],[0.1646,0.8103],[0.1649,0.8075],[0.1668,0.8069],[0.1728,0.8087],[0.1722,0.8104]],[[0.221,0.941],[0.2287,0.9421],[0.2291,0.9439],[0.2267,0.9456],[0.2152,0.9436],[0.2094,0.9447],[0.2039,0.9412],[0.2053,0.9398],[0.221,0.941]],[[0.3108,0.9562],[0.3071,0.958],[0.3022,0.9565],[0.2971,0.9576],[0.2896,0.9569],[0.2854,0.9539],[0.2894,0.9532],[0.3074,0.9538],[0.3108,0.9562]],[[0.1548,0.8673],[0.1456,0.8665],[0.1407,0.8596],[0.1464,0.8582],[0.1494,0.8572],[0.149,0.8595],[0.1539,0.8639],[0.1548,0.8673]],[[0.1352,0.8696],[0.1329,0.8696],[0.1323,0.8672],[0.135,0.8637],[0.1342,0.8602],[0.1377,0.8595],[0.1426,0.865],[0.1425,0.8677],[0.1352,0.8696]],[[0.1495,0.9085],[0.1504,0.9111],[0.1556,0.9134],[0.1522,0.9173],[0.1489,0.9171],[0.1436,0.9106],[0.1495,0.9085]],[[0.1878,0.8156],[0.1792,0.8155],[0.1782,0.8137],[0.1818,0.8104],[0.1922,0.8119],[0.1878,0.8156]],[[0.2293,0.9524],[0.2413,0.9529],[0.2441,0.955],[0.2401,0.9565],[0.233,0.9552],[0.2203,0.953],[0.2293,0.9524]],[[0.1601,0.828],[0.1525,0.8286],[0.1562,0.8224],[0.1602,0.8209],[0.1619,0.8269],[0.1601,0.828]],[[0.1586,0.926],[0.1781,0.929],[0.1847,0.9318],[0.1754,0.9311],[0.1694,0.9283],[0.161,0.9281],[0.1518,0.9239],[0.1586,0.926]],[[0.1447,0.8904],[0.1365,0.891],[0.139,0.8865],[0.1484,0.8878],[0.1492,0.889],[0.1447,0.8904]],[[0.1436,0.8706],[0.1353,0.8759],[0.1325,0.8755],[0.1357,0.8739],[0.1346,0.8726],[0.1325,0.872],[0.1347,0.8706],[0.1436,0.8706]],[[0.155,0.9037],[0.1537,0.9053],[0.1448,0.9053],[0.1418,0.9076],[0.1396,0.9075],[0.1426,0.9037],[0.155,0.9037]],[[0.1395,0.8956],[0.1367,0.8964],[0.1369,0.8929],[0.1434,0.8933],[0.1395,0.8956]],[[0.3065,0.9647],[0.3008,0.964],[0.3031,0.9628],[0.3047,0.9621],[0.3065,0.9647]],[[0.1435,0.857],[0.1404,0.856],[0.1458,0.8551],[0.1476,0.8559],[0.1435,0.857]],[[0.1743,0.8162],[0.1705,0.8133],[0.1732,0.8124],[0.1743,0.8162]],[[0.1637,0.9125],[0.1578,0.9114],[0.1573,0.9097],[0.1637,0.9125]]],"br":[[[0.3151,0.192],[0.3261,0.1981],[0.34,0.1952],[0.3443,0.1992],[0.352,0.1935],[0.3707,0.1878],[0.3748,0.1824],[0.3868,0.1793],[0.3877,0.1758],[0.374,0.1746],[0.3748,0.1723],[0.3704,0.1651],[0.3704,0.1599],[0.3611,0.1542],[0.3586,0.1506],[0.371,0.1526],[0.3746,0.1553],[0.3888,0.1551],[0.3988,0.1598],[0.4007,0.1587],[0.4018,0.1541],[0.4204,0.1516],[0.4317,0.1473],[0.4374,0.1471],[0.4453,0.1422],[0.4429,0.138],[0.4448,0.1378],[0.4554,0.1375],[0.4585,0.1396],[0.4552,0.1471],[0.4645,0.1491],[0.4638,0.1512],[0.4677,0.1552],[0.4614,0.1599],[0.4619,0.1631],[0.4585,0.1721],[0.4606,0.1765],[0.4634,0.1777],[0.4634,0.1828],[0.4653,0.1849],[0.482,0.1922],[0.4893,0.1911],[0.4895,0.189],[0.4929,0.187],[0.4993,0.1879],[0.5004,0.1862],[0.5084,0.1854],[0.5184,0.1812],[0.5242,0.183],[0.5424,0.1834],[0.5434,0.1809],[0.5388,0.1779],[0.5426,0.1744],[0.5473,0.1759],[0.5629,0.1733],[0.5806,0.1798],[0.5882,0.1766],[0.6049,0.1789],[0.6114,0.1757],[0.6182,0.1654],[0.6362,0.1501],[0.6413,0.153],[0.6518,0.1796],[0.6571,0.1837],[0.6676,0.186],[0.6688,0.1928],[0.6509,0.2055],[0.6399,0.2097],[0.6254,0.2271],[0.6112,0.2296],[0.6261,0.23],[0.648,0.2212],[0.6492,0.2226],[0.6475,0.2237],[0.6523,0.2324],[0.6583,0.2359],[0.681,0.232],[0.6742,0.2446],[0.678,0.2425],[0.6831,0.2345],[0.6877,0.2333],[0.6935,0.2287],[0.6987,0.2304],[0.701,0.2286],[0.6986,0.2274],[0.699,0.2241],[0.7059,0.2185],[0.7176,0.2176],[0.7204,0.2189],[0.72,0.2173],[0.7236,0.2173],[0.7613,0.2269],[0.764,0.2318],[0.7692,0.2284],[0.7766,0.232],[0.7754,0.2329],[0.7781,0.2322],[0.7805,0.2364],[0.7759,0.2392],[0.7779,0.2407],[0.7826,0.2379],[0.7837,0.2406],[0.7794,0.2434],[0.7766,0.252],[0.7826,0.2485],[0.7869,0.242],[0.7895,0.2423],[0.7877,0.2466],[0.8046,0.2407],[0.8281,0.2464],[0.8359,0.2458],[0.8442,0.2481],[0.8757,0.2473],[0.9068,0.2589],[0.9156,0.2657],[0.9339,0.2751],[0.946,0.2776],[0.9677,0.2781],[0.971,0.2797],[0.9826,0.3038],[0.9826,0.3166],[0.9799,0.3225],[0.9759,0.3296],[0.9667,0.3379],[0.9606,0.3399],[0.9607,0.342],[0.95,0.3507],[0.9388,0.3552],[0.9309,0.3628],[0.93,0.3611],[0.9232,0.3726],[0.9117,0.3827],[0.9063,0.3842],[0.9057,0.3815],[0.9023,0.3797],[0.8989,0.3819],[0.9008,0.3835],[0.894,0.3927],[0.8961,0.3931],[0.8948,0.3989],[0.897,0.3987],[0.8946,0.4072],[0.8983,0.4236],[0.8916,0.4414],[0.8926,0.4485],[0.8823,0.456],[0.8795,0.4739],[0.875,0.4762],[0.8668,0.4874],[0.8586,0.4919],[0.8551,0.4964],[0.8532,0.5001],[0.8542,0.5068],[0.8395,0.511],[0.8337,0.5146],[0.8346,0.5175],[0.8325,0.5196],[0.8134,0.5199],[0.8093,0.5166],[0.8075,0.5176],[0.8078,0.5202],[0.7938,0.5217],[0.7984,0.5205],[0.7945,0.5191],[0.7784,0.5211],[0.7776,0.5231],[0.7798,0.524],[0.7641,0.5285],[0.7612,0.5312],[0.7506,0.5311],[0.7319,0.5371],[0.7086,0.5479],[0.7098,0.5497],[0.7041,0.5531],[0.7045,0.5516],[0.6999,0.5511],[0.6984,0.5535],[0.6931,0.5524],[0.7,0.5555],[0.6945,0.5589],[0.6963,0.5601],[0.6954,0.5634],[0.6927,0.5646],[0.6948,0.5665],[0.6942,0.5705],[0.6968,0.5772],[0.6949,0.5821],[0.6954,0.5891],[0.6917,0.5959],[0.6771,0.6027],[0.6511,0.6297],[0.6242,0.6439],[0.6237,0.64],[0.6317,0.6393],[0.6402,0.6353],[0.6425,0.6304],[0.6462,0.6301],[0.6471,0.6275],[0.6523,0.6248],[0.6517,0.621],[0.6545,0.6212],[0.6549,0.6187],[0.6453,0.6202],[0.6396,0.6157],[0.64,0.6185],[0.6426,0.6202],[0.6399,0.6254],[0.6384,0.6244],[0.6353,0.6302],[0.6256,0.634],[0.621,0.6408],[0.6223,0.6446],[0.6114,0.6578],[0.5964,0.666],[0.5934,0.6651],[0.5935,0.6574],[0.6016,0.6523],[0.5916,0.6478],[0.5883,0.6431],[0.5787,0.6404],[0.5711,0.6354],[0.5589,0.6326],[0.5499,0.6268],[0.5416,0.6299],[0.5407,0.6258],[0.5243,0.6167],[0.5183,0.6172],[0.5164,0.6191],[0.5081,0.6178],[0.5221,0.6097],[0.5439,0.5931],[0.5482,0.5933],[0.5474,0.5909],[0.5604,0.5863],[0.5661,0.582],[0.5867,0.5762],[0.5892,0.573],[0.5902,0.5641],[0.5831,0.5553],[0.5705,0.5553],[0.5742,0.5491],[0.5767,0.5356],[0.5783,0.5345],[0.5703,0.5313],[0.5585,0.5341],[0.5538,0.5332],[0.5489,0.5188],[0.5496,0.5159],[0.5458,0.5116],[0.5365,0.5104],[0.5323,0.5078],[0.5221,0.5105],[0.5003,0.5074],[0.5035,0.4932],[0.4967,0.4819],[0.5029,0.4794],[0.4973,0.4762],[0.5059,0.4667],[0.5045,0.4649],[0.5105,0.4555],[0.5035,0.4459],[0.4918,0.4422],[0.49,0.4349],[0.4928,0.4293],[0.4547,0.4291],[0.4533,0.4184],[0.4462,0.4132],[0.4526,0.4131],[0.4521,0.4067],[0.4484,0.4008],[0.4499,0.3986],[0.4478,0.3955],[0.4359,0.3914],[0.421,0.3919],[0.4142,0.3869],[0.4007,0.3847],[0.3944,0.3803],[0.3662,0.3772],[0.3643,0.3746],[0.3543,0.3709],[0.346,0.361],[0.3474,0.358],[0.3449,0.351],[0.3479,0.3461],[0.3459,0.3402],[0.3213,0.3427],[0.2975,0.3534],[0.2902,0.3536],[0.2787,0.3591],[0.2508,0.3567],[0.2429,0.3586],[0.2366,0.3578],[0.2367,0.3417],[0.2387,0.3365],[0.2242,0.3436],[0.2054,0.3442],[0.2004,0.3375],[0.1831,0.3361],[0.188,0.3305],[0.1761,0.3217],[0.1713,0.3161],[0.1725,0.314],[0.1666,0.311],[0.1674,0.3086],[0.1725,0.3076],[0.1707,0.3045],[0.1717,0.3022],[0.1846,0.2962],[0.1826,0.2912],[0.1879,0.2849],[0.1899,0.278],[0.2116,0.2696],[0.2297,0.2675],[0.2333,0.2651],[0.2506,0.2668],[0.2625,0.2247],[0.2576,0.2154],[0.2485,0.2104],[0.2489,0.2007],[0.261,0.1986],[0.2676,0.1996],[0.2674,0.1968],[0.2643,0.1943],[0.2531,0.1942],[0.2532,0.1854],[0.288,0.1852],[0.2863,0.1835],[0.2876,0.1816],[0.293,0.1848],[0.3042,0.1798],[0.31,0.1854],[0.3108,0.1925],[0.3151,0.192]],[[0.6744,0.2116],[0.6851,0.2108],[0.7004,0.2133],[0.6965,0.2178],[0.6964,0.2206],[0.6908,0.2252],[0.691,0.2274],[0.6867,0.2291],[0.6839,0.2277],[0.6826,0.2302],[0.679,0.2296],[0.6769,0.229],[0.6753,0.2318],[0.6707,0.2328],[0.6561,0.2328],[0.6508,0.2253],[0.6515,0.2238],[0.6546,0.224],[0.6501,0.2208],[0.6532,0.2122],[0.6615,0.2101],[0.6744,0.2116]],[[0.6285,0.228],[0.6263,0.2282],[0.6317,0.2233],[0.6317,0.2201],[0.6345,0.2173],[0.6405,0.2159],[0.6425,0.2176],[0.6401,0.2224],[0.6285,0.228]],[[0.6721,0.2049],[0.67,0.2084],[0.6607,0.2081],[0.6595,0.2067],[0.661,0.2054],[0.6721,0.2049]],[[0.6578,0.2066],[0.6574,0.2086],[0.6537,0.2078],[0.6578,0.201],[0.6594,0.2006],[0.6597,0.205],[0.6578,0.2066]],[[0.6783,0.2101],[0.6702,0.2098],[0.675,0.2077],[0.6792,0.2078],[0.6783,0.2101]],[[0.6531,0.2103],[0.6474,0.213],[0.645,0.2116],[0.6459,0.21],[0.6531,0.2103]],[[0.6635,0.2032],[0.6612,0.2037],[0.6608,0.2015],[0.6643,0.2003],[0.6658,0.2014],[0.6635,0.2032]],[[0.6604,0.1823],[0.6572,0.1826],[0.6561,0.181],[0.6579,0.1792],[0.6604,0.1823]],[[0.6982,0.585],[0.6968,0.5856],[0.697,0.5824],[0.6997,0.58],[0.6982,0.585]],[[0.7654,0.5324],[0.7614,0.5325],[0.7645,0.5302],[0.7654,0.5324]]],"bo":[[[0.2602,0.4459],[0.2578,0.4417],[0.2741,0.43],[0.2663,0.4275],[0.2621,0.4206],[0.2672,0.4151],[0.263,0.4114],[0.2633,0.4091],[0.2735,0.4006],[0.2693,0.394],[0.2712,0.3915],[0.2713,0.3831],[0.2774,0.378],[0.2588,0.357],[0.2787,0.3591],[0.2902,0.3536],[0.2975,0.3534],[0.3213,0.3427],[0.3459,0.3402],[0.3479,0.3461],[0.3449,0.351],[0.3472,0.3562],[0.346,0.3602],[0.3475,0.3636],[0.3543,0.3709],[0.3643,0.3746],[0.3662,0.3772],[0.3934,0.38],[0.4007,0.3847],[0.4142,0.3869],[0.421,0.3919],[0.4359,0.3914],[0.4478,0.3955],[0.4499,0.3986],[0.4484,0.4008],[0.4521,0.4067],[0.4526,0.4131],[0.4462,0.4132],[0.4504,0.4162],[0.4533,0.4184],[0.4547,0.4291],[0.4928,0.4293],[0.49,0.4349],[0.4918,0.4422],[0.5035,0.4459],[0.5105,0.4555],[0.5045,0.4649],[0.5059,0.4667],[0.4973,0.4762],[0.5029,0.4794],[0.4967,0.4819],[0.4962,0.4772],[0.4773,0.47],[0.4582,0.4701],[0.4217,0.4749],[0.4109,0.4873],[0.4109,0.4941],[0.4031,0.5099],[0.3991,0.5067],[0.3766,0.5072],[0.3682,0.518],[0.3624,0.5099],[0.3381,0.5081],[0.3287,0.5041],[0.3257,0.5083],[0.3185,0.5097],[0.3084,0.5179],[0.2942,0.5179],[0.2941,0.5135],[0.2878,0.5016],[0.2876,0.4973],[0.28,0.4919],[0.2816,0.4882],[0.2758,0.4853],[0.2773,0.4839],[0.2759,0.4809],[0.28,0.4792],[0.2771,0.4759],[0.282,0.472],[0.2715,0.4657],[0.2678,0.4545],[0.2689,0.4532],[0.2643,0.4518],[0.2602,0.4459]]],"ar":[[[0.5081,0.6178],[0.5027,0.6232],[0.5039,0.6269],[0.4989,0.6355],[0.5002,0.6372],[0.4961,0.6413],[0.4975,0.6457],[0.4954,0.65],[0.4964,0.6553],[0.4912,0.6574],[0.4886,0.6649],[0.4918,0.6721],[0.4891,0.6735],[0.4941,0.6787],[0.5094,0.6833],[0.5173,0.6879],[0.5175,0.6899],[0.5135,0.6928],[0.5138,0.6969],[0.5192,0.7006],[0.5261,0.7013],[0.5277,0.7081],[0.5126,0.7202],[0.5094,0.7248],[0.4963,0.7296],[0.4352,0.7371],[0.4097,0.7345],[0.4105,0.7405],[0.4155,0.7423],[0.4129,0.7424],[0.4151,0.7435],[0.4139,0.7484],[0.4107,0.7494],[0.4083,0.7535],[0.4085,0.757],[0.4115,0.7599],[0.4084,0.7629],[0.3967,0.7658],[0.3829,0.7665],[0.3569,0.7608],[0.3514,0.7627],[0.3545,0.7793],[0.3638,0.7814],[0.3631,0.7835],[0.3662,0.7838],[0.3729,0.7833],[0.3737,0.7815],[0.3702,0.7809],[0.3793,0.7795],[0.3827,0.7817],[0.383,0.7873],[0.3743,0.7899],[0.3648,0.7849],[0.3548,0.7869],[0.3536,0.7882],[0.3684,0.791],[0.3575,0.794],[0.3489,0.7992],[0.3486,0.8088],[0.3407,0.814],[0.3409,0.8187],[0.3294,0.8181],[0.3137,0.8221],[0.3,0.8328],[0.3019,0.8381],[0.3171,0.8458],[0.3364,0.8478],[0.3388,0.8504],[0.338,0.8534],[0.3286,0.8569],[0.3373,0.8584],[0.3028,0.8721],[0.2982,0.8761],[0.2962,0.8844],[0.2935,0.8861],[0.2863,0.8878],[0.2778,0.883],[0.2779,0.8855],[0.2713,0.8864],[0.2792,0.8865],[0.2829,0.8885],[0.2721,0.8915],[0.2676,0.8981],[0.2634,0.9003],[0.2666,0.8998],[0.2696,0.9073],[0.2611,0.9078],[0.2716,0.9091],[0.2824,0.9183],[0.2508,0.9136],[0.21,0.9133],[0.1998,0.9072],[0.202,0.904],[0.2005,0.9012],[0.2026,0.8987],[0.2012,0.8956],[0.1843,0.8964],[0.1771,0.8881],[0.176,0.8791],[0.1779,0.8771],[0.1847,0.8769],[0.1868,0.873],[0.1955,0.87],[0.1957,0.8663],[0.2022,0.8624],[0.1975,0.8576],[0.2011,0.8524],[0.2103,0.8484],[0.2096,0.8434],[0.2146,0.841],[0.2109,0.8343],[0.216,0.8315],[0.2135,0.83],[0.2136,0.8264],[0.2186,0.8255],[0.2218,0.8217],[0.2167,0.8183],[0.2075,0.8173],[0.207,0.8155],[0.2237,0.8154],[0.2258,0.8126],[0.2247,0.811],[0.2121,0.8102],[0.2122,0.8065],[0.215,0.8041],[0.2103,0.7962],[0.2135,0.7947],[0.2053,0.7913],[0.2053,0.7857],[0.2072,0.7843],[0.2061,0.7813],[0.2135,0.7785],[0.2102,0.7732],[0.211,0.7629],[0.2096,0.7615],[0.2147,0.7553],[0.2125,0.7525],[0.2154,0.7511],[0.2142,0.7458],[0.2179,0.7454],[0.2208,0.7364],[0.2302,0.7337],[0.2323,0.731],[0.2298,0.7297],[0.2257,0.7205],[0.225,0.7142],[0.2267,0.7117],[0.2252,0.708],[0.228,0.7037],[0.2416,0.6974],[0.2413,0.6901],[0.2384,0.6864],[0.2418,0.685],[0.2489,0.6735],[0.2531,0.6725],[0.2522,0.6658],[0.2538,0.6597],[0.2482,0.6586],[0.2495,0.6543],[0.2424,0.6435],[0.2447,0.6418],[0.2406,0.6402],[0.2378,0.6365],[0.2392,0.6308],[0.2436,0.6291],[0.2427,0.6275],[0.2465,0.6205],[0.2509,0.6201],[0.2532,0.6176],[0.2508,0.6163],[0.2515,0.6121],[0.2494,0.6061],[0.2536,0.6031],[0.2571,0.5937],[0.2672,0.5871],[0.274,0.5766],[0.285,0.5742],[0.2793,0.5674],[0.283,0.5631],[0.2792,0.554],[0.2804,0.5507],[0.2837,0.5487],[0.28,0.5452],[0.2811,0.5424],[0.2865,0.5392],[0.3051,0.5343],[0.3123,0.5204],[0.3084,0.5179],[0.3185,0.5097],[0.3257,0.5083],[0.3287,0.5041],[0.3381,0.5081],[0.3624,0.5099],[0.3682,0.518],[0.3766,0.5072],[0.3993,0.5068],[0.4122,0.5151],[0.4182,0.5211],[0.4368,0.5306],[0.4606,0.5352],[0.4753,0.5415],[0.5037,0.5493],[0.5089,0.5547],[0.4977,0.5634],[0.496,0.5695],[0.4871,0.5764],[0.4874,0.5788],[0.4965,0.5783],[0.5326,0.5821],[0.5382,0.5789],[0.5476,0.5802],[0.5536,0.5747],[0.5661,0.5698],[0.5692,0.5652],[0.5705,0.5553],[0.5801,0.5545],[0.5856,0.5565],[0.5902,0.5649],[0.5892,0.573],[0.5867,0.5762],[0.5661,0.582],[0.5604,0.5863],[0.5474,0.5909],[0.5482,0.5933],[0.5439,0.5931],[0.5221,0.6097],[0.5081,0.6178]],[[0.2781,0.9522],[0.2785,0.9223],[0.2867,0.9281],[0.2827,0.9278],[0.2815,0.9306],[0.2883,0.9312],[0.2915,0.9347],[0.302,0.9395],[0.3194,0.9448],[0.3335,0.9487],[0.3489,0.9492],[0.3504,0.9498],[0.3489,0.9513],[0.3444,0.953],[0.3227,0.9546],[0.2781,0.9522]],[[0.3636,0.9503],[0.3788,0.9504],[0.3744,0.9513],[0.3617,0.9528],[0.3592,0.9518],[0.3636,0.9503]]]}, c:{"ve":[[0.458,0.0926],[0.4615,0.0967],[0.4476,0.1026],[0.4434,0.1064],[0.4451,0.1108],[0.4511,0.1116],[0.451,0.1136],[0.4434,0.1168],[0.4345,0.1178],[0.4333,0.1192],[0.4348,0.1243],[0.4294,0.128],[0.4443,0.1385],[0.4453,0.1422],[0.4374,0.1471],[0.4317,0.1473],[0.426,0.1504],[0.4018,0.1541],[0.4007,0.1587],[0.3988,0.1598],[0.3888,0.1551],[0.3746,0.1553],[0.371,0.1526],[0.3586,0.1506],[0.3611,0.1542],[0.3704,0.1599],[0.3704,0.1651],[0.3748,0.1723],[0.374,0.1746],[0.3877,0.1758],[0.3876,0.1784],[0.3748,0.1824],[0.3707,0.1878],[0.352,0.1935],[0.3443,0.1992],[0.34,0.1952],[0.3321,0.1979],[0.3244,0.1974],[0.3151,0.192],[0.3081,0.1761],[0.2996,0.1707],[0.2946,0.1707],[0.306,0.1622],[0.2987,0.1562],[0.2947,0.1474],[0.2953,0.1371],[0.3026,0.1281],[0.3025,0.1248],[0.2946,0.1233],[0.2619,0.1255],[0.248,0.1145],[0.2346,0.1124],[0.2082,0.1132],[0.204,0.1086],[0.1985,0.1065],[0.2002,0.0962],[0.1945,0.0916],[0.1917,0.0851],[0.1863,0.083],[0.1799,0.0839],[0.1874,0.0758],[0.1902,0.0663],[0.194,0.0616],[0.2032,0.0568],[0.2092,0.0504],[0.2225,0.0477],[0.2092,0.0517],[0.2118,0.0568],[0.2158,0.0592],[0.2139,0.0595],[0.2168,0.0641],[0.206,0.0755],[0.2133,0.082],[0.2149,0.0855],[0.2241,0.0844],[0.2274,0.0818],[0.2281,0.077],[0.2189,0.0657],[0.2178,0.0624],[0.2194,0.0599],[0.2452,0.0544],[0.248,0.0524],[0.2541,0.053],[0.2538,0.0503],[0.246,0.0509],[0.244,0.0474],[0.2458,0.0445],[0.2499,0.0434],[0.2529,0.0451],[0.2577,0.0529],[0.2744,0.0536],[0.2834,0.0572],[0.286,0.061],[0.2855,0.0636],[0.2888,0.0663],[0.3282,0.0644],[0.3364,0.0695],[0.3515,0.072],[0.3711,0.0668],[0.3806,0.0661],[0.3688,0.0644],[0.4192,0.0629],[0.4088,0.0656],[0.3976,0.0658],[0.4024,0.069],[0.4012,0.0722],[0.4052,0.0703],[0.41,0.0759],[0.4151,0.0733],[0.4222,0.078],[0.4215,0.0755],[0.4252,0.0744],[0.4418,0.0816],[0.437,0.0844],[0.4323,0.0919],[0.4246,0.092],[0.4312,0.0945],[0.4416,0.0921],[0.458,0.0926]],"uy":[[0.5964,0.666],[0.5878,0.6746],[0.5798,0.6785],[0.5645,0.6821],[0.5485,0.68],[0.5365,0.6817],[0.5173,0.6756],[0.5026,0.6755],[0.4917,0.6683],[0.4909,0.6656],[0.4924,0.6584],[0.4981,0.6555],[0.4958,0.6487],[0.4975,0.6457],[0.4961,0.6413],[0.5002,0.6372],[0.4989,0.6355],[0.5039,0.6269],[0.5027,0.6232],[0.5074,0.6183],[0.5164,0.6191],[0.5183,0.6172],[0.5243,0.6167],[0.5407,0.6258],[0.5416,0.6299],[0.5499,0.6268],[0.5589,0.6326],[0.5711,0.6354],[0.5787,0.6404],[0.5883,0.6431],[0.5916,0.6478],[0.6016,0.6523],[0.5931,0.6582],[0.5931,0.6648],[0.5964,0.666]],"fk":[[0.4823,0.9036],[0.4911,0.9043],[0.4894,0.9065],[0.4943,0.9077],[0.4946,0.9056],[0.5016,0.9054],[0.504,0.9069],[0.5008,0.9078],[0.5043,0.9085],[0.5034,0.9095],[0.4955,0.9111],[0.4858,0.9126],[0.4864,0.9148],[0.4751,0.9137],[0.4777,0.9158],[0.4709,0.9176],[0.4681,0.9167],[0.4657,0.9153],[0.4673,0.9125],[0.4779,0.9092],[0.4772,0.9066],[0.4823,0.9036]],"sr":[[0.5801,0.1359],[0.5739,0.1406],[0.574,0.1477],[0.576,0.1536],[0.5835,0.1599],[0.5791,0.166],[0.5793,0.1703],[0.575,0.1752],[0.5695,0.177],[0.5629,0.1733],[0.5473,0.1759],[0.5422,0.1744],[0.5388,0.1779],[0.5434,0.1809],[0.5413,0.1836],[0.527,0.1809],[0.5213,0.1745],[0.5165,0.1695],[0.5145,0.1628],[0.5074,0.1625],[0.4989,0.1529],[0.5032,0.1453],[0.5017,0.1432],[0.506,0.1409],[0.5145,0.1401],[0.5165,0.1378],[0.5142,0.1362],[0.5197,0.128],[0.532,0.128],[0.5438,0.1313],[0.5435,0.1287],[0.5452,0.1277],[0.5759,0.1284],[0.5822,0.1298],[0.5801,0.1359]],"pe":[[0.2507,0.266],[0.2489,0.2673],[0.2416,0.2648],[0.2333,0.2651],[0.2297,0.2675],[0.2116,0.2696],[0.1899,0.278],[0.1879,0.2849],[0.1826,0.2912],[0.1846,0.2962],[0.1717,0.3022],[0.1707,0.3045],[0.1725,0.3076],[0.1674,0.3086],[0.1666,0.311],[0.1725,0.314],[0.1713,0.3161],[0.1761,0.3217],[0.188,0.3305],[0.1831,0.3361],[0.2004,0.3375],[0.2047,0.342],[0.2046,0.3442],[0.2242,0.3436],[0.2387,0.3365],[0.2367,0.3417],[0.2366,0.3578],[0.2588,0.357],[0.2774,0.378],[0.2713,0.3831],[0.2712,0.3915],[0.2693,0.394],[0.2735,0.4006],[0.2633,0.4091],[0.263,0.4114],[0.2672,0.4151],[0.2621,0.4206],[0.2663,0.4275],[0.2741,0.43],[0.2578,0.4417],[0.2602,0.4459],[0.2531,0.4485],[0.2541,0.4524],[0.2515,0.4553],[0.2413,0.4572],[0.2221,0.4482],[0.2201,0.444],[0.1986,0.435],[0.1723,0.4282],[0.1437,0.4175],[0.1347,0.4105],[0.1264,0.4069],[0.119,0.4001],[0.1172,0.3965],[0.1196,0.3957],[0.1203,0.3898],[0.1043,0.3742],[0.101,0.372],[0.0977,0.3649],[0.091,0.3616],[0.0888,0.3554],[0.0795,0.3453],[0.0675,0.3254],[0.0546,0.3148],[0.0466,0.3043],[0.0394,0.2987],[0.0179,0.2906],[0.0174,0.2882],[0.0223,0.2877],[0.0233,0.2849],[0.0138,0.2718],[0.0149,0.2671],[0.025,0.2591],[0.0349,0.2545],[0.0379,0.2611],[0.0315,0.2629],[0.0315,0.265],[0.0343,0.2656],[0.0317,0.2686],[0.0388,0.2668],[0.0492,0.2689],[0.0556,0.2753],[0.0618,0.2759],[0.069,0.2704],[0.0761,0.2546],[0.08,0.2555],[0.0795,0.254],[0.0862,0.249],[0.1109,0.2433],[0.1231,0.2375],[0.1339,0.2293],[0.1373,0.2211],[0.1406,0.2214],[0.1404,0.2165],[0.1328,0.2102],[0.142,0.2091],[0.157,0.2156],[0.1615,0.2217],[0.1737,0.2255],[0.1766,0.2282],[0.1772,0.2315],[0.1834,0.2333],[0.1843,0.2394],[0.1887,0.241],[0.2038,0.2411],[0.2135,0.2377],[0.2209,0.2402],[0.2298,0.2385],[0.248,0.2446],[0.2347,0.2598],[0.2429,0.2602],[0.2507,0.266]],"py":[[0.4967,0.4819],[0.5035,0.4932],[0.5011,0.4999],[0.5009,0.5083],[0.5221,0.5105],[0.5323,0.5078],[0.5365,0.5104],[0.5448,0.5109],[0.5496,0.5159],[0.5489,0.5188],[0.5538,0.5332],[0.5585,0.5341],[0.5703,0.5313],[0.5783,0.5345],[0.5767,0.5356],[0.5742,0.5491],[0.5706,0.5533],[0.5692,0.5652],[0.5661,0.5698],[0.5598,0.573],[0.5536,0.5747],[0.5476,0.5802],[0.5382,0.5789],[0.5326,0.5821],[0.4965,0.5783],[0.4874,0.5788],[0.4871,0.5764],[0.496,0.5695],[0.4977,0.5634],[0.5089,0.5547],[0.5074,0.5519],[0.5008,0.5481],[0.4753,0.5415],[0.4606,0.5352],[0.4368,0.5306],[0.4209,0.5228],[0.4089,0.5127],[0.4036,0.5107],[0.4109,0.4941],[0.4109,0.4873],[0.4217,0.4749],[0.4582,0.4701],[0.4773,0.47],[0.4962,0.4772],[0.4967,0.4819]],"gy":[[0.4429,0.138],[0.4294,0.128],[0.4348,0.1243],[0.4333,0.1192],[0.451,0.1136],[0.4511,0.1116],[0.4451,0.1108],[0.4434,0.1064],[0.4476,0.1026],[0.4615,0.0967],[0.458,0.0926],[0.4692,0.0966],[0.4901,0.1092],[0.486,0.1219],[0.4914,0.1157],[0.4938,0.1153],[0.5004,0.1165],[0.5169,0.1259],[0.5168,0.1333],[0.5142,0.1362],[0.5165,0.1381],[0.5139,0.1405],[0.5025,0.1424],[0.5032,0.1453],[0.4989,0.152],[0.5074,0.1625],[0.5145,0.1628],[0.5165,0.1684],[0.5258,0.1799],[0.5316,0.1822],[0.5142,0.1819],[0.5095,0.1851],[0.5004,0.1862],[0.4993,0.1879],[0.4929,0.187],[0.4895,0.189],[0.4893,0.1911],[0.4829,0.1923],[0.4743,0.1899],[0.4653,0.1849],[0.4634,0.1828],[0.4634,0.1777],[0.4606,0.1765],[0.4585,0.1721],[0.4619,0.1631],[0.4614,0.1599],[0.4677,0.1552],[0.4638,0.1512],[0.4645,0.1491],[0.4552,0.1471],[0.4585,0.1396],[0.4554,0.1375],[0.4429,0.138]],"gf":[[0.5705,0.177],[0.575,0.1752],[0.5793,0.1703],[0.5791,0.166],[0.5835,0.1599],[0.576,0.1536],[0.5735,0.1419],[0.585,0.1303],[0.6063,0.135],[0.6189,0.1415],[0.6182,0.1439],[0.6204,0.1426],[0.6238,0.1446],[0.6258,0.1473],[0.6249,0.1495],[0.6286,0.1457],[0.6322,0.1535],[0.6182,0.1654],[0.6104,0.1765],[0.604,0.179],[0.5882,0.1766],[0.5806,0.1798],[0.5705,0.177]],"ec":[[0.1399,0.21],[0.1328,0.2102],[0.1404,0.2165],[0.1406,0.2214],[0.1373,0.2211],[0.1339,0.2293],[0.1231,0.2375],[0.1109,0.2433],[0.0862,0.249],[0.0795,0.254],[0.08,0.2555],[0.0761,0.2546],[0.069,0.2704],[0.0618,0.2759],[0.0556,0.2753],[0.0492,0.2689],[0.0388,0.2668],[0.0317,0.2686],[0.0343,0.2656],[0.0315,0.265],[0.0315,0.2629],[0.0376,0.2615],[0.0369,0.2592],[0.0349,0.2545],[0.0424,0.2513],[0.0473,0.2435],[0.045,0.2366],[0.0432,0.2431],[0.041,0.2432],[0.0415,0.2404],[0.0357,0.2452],[0.0216,0.2382],[0.0256,0.2367],[0.0258,0.2348],[0.0229,0.2232],[0.0301,0.22],[0.0322,0.2165],[0.0358,0.2169],[0.0316,0.2135],[0.0407,0.2064],[0.0409,0.1972],[0.0646,0.1922],[0.0654,0.1888],[0.0796,0.1954],[0.0895,0.1972],[0.0944,0.1999],[0.0959,0.2032],[0.1147,0.2053],[0.1194,0.2026],[0.1399,0.21]],"co":[[0.2225,0.0477],[0.2092,0.0504],[0.2032,0.0568],[0.194,0.0616],[0.1902,0.0663],[0.1874,0.0758],[0.1799,0.0839],[0.1863,0.083],[0.1917,0.0851],[0.1945,0.0916],[0.2002,0.0962],[0.1985,0.1065],[0.204,0.1086],[0.2082,0.1132],[0.2346,0.1124],[0.2473,0.1143],[0.2619,0.1255],[0.2946,0.1233],[0.3025,0.1248],[0.3026,0.1281],[0.2953,0.1371],[0.2947,0.1474],[0.2987,0.1562],[0.306,0.1622],[0.2946,0.1707],[0.2996,0.1707],[0.3081,0.1761],[0.3151,0.192],[0.3108,0.1925],[0.31,0.1854],[0.3042,0.1798],[0.293,0.1848],[0.2876,0.1816],[0.2863,0.1835],[0.288,0.1852],[0.2532,0.1854],[0.2531,0.1942],[0.2643,0.1943],[0.2674,0.1968],[0.2676,0.1996],[0.261,0.1986],[0.2489,0.2007],[0.2485,0.2104],[0.2576,0.2154],[0.2625,0.2247],[0.2507,0.266],[0.2429,0.2602],[0.2347,0.2598],[0.2487,0.2452],[0.2309,0.2386],[0.2268,0.239],[0.2209,0.2402],[0.2135,0.2377],[0.2038,0.2411],[0.1887,0.241],[0.1843,0.2394],[0.1834,0.2333],[0.1772,0.2315],[0.1766,0.2282],[0.1737,0.2255],[0.1615,0.2217],[0.158,0.2164],[0.15,0.2112],[0.1297,0.2073],[0.1194,0.2026],[0.1147,0.2053],[0.0959,0.2032],[0.0944,0.1999],[0.0895,0.1972],[0.0768,0.1944],[0.062,0.1865],[0.0668,0.1835],[0.0713,0.1845],[0.071,0.1766],[0.0872,0.1717],[0.1026,0.1555],[0.0987,0.1558],[0.0984,0.1535],[0.0967,0.1551],[0.0957,0.151],[0.0933,0.1514],[0.0968,0.1489],[0.0982,0.1445],[0.0964,0.1364],[0.093,0.1335],[0.099,0.1302],[0.0944,0.1248],[0.0965,0.1194],[0.0854,0.1105],[0.0887,0.1064],[0.0883,0.1042],[0.093,0.106],[0.1001,0.1005],[0.0942,0.0933],[0.096,0.0913],[0.1073,0.0989],[0.1063,0.1009],[0.1086,0.101],[0.1089,0.0959],[0.1058,0.0923],[0.1192,0.0867],[0.1244,0.0816],[0.1325,0.0804],[0.1317,0.0766],[0.1346,0.0702],[0.1311,0.071],[0.1365,0.0647],[0.1491,0.0579],[0.1598,0.0595],[0.1559,0.0613],[0.1583,0.0626],[0.1637,0.0551],[0.181,0.0554],[0.2026,0.0474],[0.2055,0.0433],[0.2143,0.0402],[0.2237,0.0413],[0.2263,0.0452],[0.2225,0.0477]],"cl":[[0.2413,0.4572],[0.2515,0.4553],[0.2541,0.4524],[0.2531,0.4485],[0.2602,0.4459],[0.2643,0.4518],[0.2689,0.4532],[0.2678,0.4545],[0.2715,0.4657],[0.282,0.472],[0.2771,0.4759],[0.28,0.4792],[0.2759,0.4809],[0.2773,0.4839],[0.2758,0.4853],[0.2816,0.4882],[0.28,0.4919],[0.2876,0.4973],[0.2878,0.5016],[0.2941,0.5135],[0.2942,0.5179],[0.3084,0.5179],[0.3123,0.5204],[0.3051,0.5343],[0.2865,0.5392],[0.28,0.544],[0.2837,0.5487],[0.2793,0.5531],[0.283,0.5631],[0.2793,0.5674],[0.285,0.5742],[0.274,0.5766],[0.2672,0.5871],[0.2571,0.5937],[0.2536,0.6031],[0.2494,0.6061],[0.2515,0.6121],[0.2508,0.6163],[0.2532,0.6176],[0.2509,0.6201],[0.2468,0.6201],[0.2427,0.6275],[0.2436,0.6291],[0.2392,0.6308],[0.2378,0.6365],[0.2406,0.6402],[0.2447,0.6418],[0.2424,0.6435],[0.2495,0.6543],[0.2482,0.6586],[0.2538,0.6597],[0.2522,0.6658],[0.2531,0.6725],[0.2489,0.6735],[0.2418,0.685],[0.2384,0.6864],[0.2413,0.6901],[0.2416,0.6974],[0.228,0.7037],[0.2252,0.708],[0.2267,0.7117],[0.225,0.7142],[0.2257,0.7205],[0.2298,0.7297],[0.2323,0.731],[0.2302,0.7337],[0.2208,0.7364],[0.2179,0.7454],[0.2142,0.7458],[0.2154,0.7511],[0.2121,0.7532],[0.2147,0.7553],[0.2096,0.7615],[0.211,0.7629],[0.2102,0.7732],[0.2135,0.7785],[0.2061,0.7813],[0.2072,0.7843],[0.2053,0.7857],[0.2062,0.7924],[0.2135,0.7947],[0.2103,0.7962],[0.215,0.8041],[0.2122,0.8065],[0.2121,0.8102],[0.2247,0.811],[0.2258,0.8126],[0.2237,0.8154],[0.207,0.8155],[0.2075,0.8173],[0.2167,0.8183],[0.2218,0.8217],[0.2186,0.8255],[0.2136,0.8264],[0.2135,0.83],[0.216,0.8315],[0.2109,0.8343],[0.2146,0.841],[0.2096,0.8434],[0.2103,0.8484],[0.2011,0.8524],[0.1975,0.8576],[0.2022,0.8624],[0.1957,0.8663],[0.1955,0.87],[0.1868,0.873],[0.1847,0.8769],[0.1779,0.8771],[0.1755,0.8807],[0.1777,0.8836],[0.1771,0.8881],[0.1843,0.8964],[0.2012,0.8956],[0.2026,0.8987],[0.2005,0.9012],[0.202,0.904],[0.1998,0.9072],[0.2089,0.913],[0.2508,0.9136],[0.2824,0.9183],[0.2658,0.9163],[0.2579,0.9198],[0.2334,0.9239],[0.2295,0.9321],[0.2293,0.9376],[0.223,0.939],[0.2047,0.9356],[0.1997,0.9318],[0.2095,0.9302],[0.2119,0.9324],[0.2106,0.9341],[0.2127,0.9336],[0.2137,0.9302],[0.2231,0.9275],[0.2258,0.9255],[0.2244,0.9245],[0.2211,0.9238],[0.2025,0.9288],[0.1969,0.9333],[0.1864,0.9303],[0.1893,0.9287],[0.191,0.9246],[0.2088,0.9222],[0.2176,0.9222],[0.2123,0.9208],[0.1992,0.922],[0.1935,0.9207],[0.1849,0.928],[0.1741,0.9248],[0.1825,0.9231],[0.186,0.9207],[0.1849,0.9201],[0.1753,0.9228],[0.1664,0.9221],[0.1659,0.9189],[0.1635,0.9187],[0.1611,0.9149],[0.1701,0.9166],[0.1732,0.9145],[0.1821,0.9156],[0.1918,0.9128],[0.1964,0.9162],[0.1935,0.9183],[0.1974,0.9169],[0.1953,0.9136],[0.198,0.9114],[0.197,0.9095],[0.184,0.9061],[0.1958,0.9107],[0.1767,0.914],[0.1718,0.9107],[0.1626,0.9091],[0.1681,0.9083],[0.1679,0.9035],[0.1497,0.9008],[0.1439,0.8956],[0.1524,0.8953],[0.1505,0.8927],[0.1532,0.8913],[0.1591,0.893],[0.1638,0.8974],[0.1707,0.8991],[0.1721,0.8958],[0.1746,0.8952],[0.1739,0.893],[0.1671,0.8976],[0.1626,0.8946],[0.1628,0.8929],[0.1677,0.8933],[0.1536,0.889],[0.1597,0.886],[0.1675,0.8863],[0.1599,0.8834],[0.1606,0.881],[0.1701,0.8811],[0.1647,0.8786],[0.168,0.8731],[0.1661,0.8732],[0.1621,0.8796],[0.159,0.8782],[0.1596,0.8673],[0.1665,0.8657],[0.1568,0.8655],[0.1545,0.8592],[0.1794,0.8612],[0.1748,0.8592],[0.1726,0.8546],[0.1679,0.8583],[0.1619,0.8588],[0.153,0.8552],[0.1555,0.8534],[0.1616,0.8549],[0.1639,0.8537],[0.1566,0.8515],[0.1634,0.8482],[0.1635,0.8453],[0.1601,0.8428],[0.156,0.8441],[0.1457,0.8422],[0.1462,0.8391],[0.1346,0.8416],[0.1378,0.8438],[0.1369,0.8448],[0.1311,0.8417],[0.1474,0.8343],[0.1444,0.8304],[0.1634,0.829],[0.165,0.8278],[0.1641,0.8253],[0.1676,0.8241],[0.1703,0.8246],[0.1654,0.8314],[0.1663,0.8329],[0.1585,0.8351],[0.1673,0.8342],[0.1692,0.8301],[0.1722,0.8296],[0.1727,0.8331],[0.1677,0.8394],[0.1699,0.8398],[0.1737,0.8362],[0.1752,0.8308],[0.1751,0.8291],[0.1717,0.8281],[0.1723,0.8251],[0.182,0.8233],[0.1889,0.8247],[0.1782,0.8218],[0.1791,0.82],[0.1799,0.8183],[0.1929,0.815],[0.1942,0.8131],[0.1945,0.8109],[0.182,0.8073],[0.1828,0.8036],[0.1861,0.8031],[0.1876,0.8],[0.1859,0.7959],[0.1925,0.792],[0.1907,0.787],[0.1922,0.7848],[0.1952,0.7848],[0.1922,0.7814],[0.1952,0.7806],[0.1997,0.7832],[0.1979,0.7776],[0.1912,0.7767],[0.2008,0.7732],[0.2017,0.7711],[0.197,0.7737],[0.1885,0.7713],[0.1825,0.7749],[0.1722,0.7744],[0.1745,0.7722],[0.1697,0.7704],[0.167,0.764],[0.1735,0.7503],[0.179,0.7479],[0.1828,0.7403],[0.1767,0.7306],[0.1778,0.7242],[0.1737,0.7196],[0.1749,0.7166],[0.1737,0.7147],[0.175,0.7127],[0.183,0.7124],[0.185,0.7059],[0.1874,0.7053],[0.1921,0.6963],[0.1961,0.6933],[0.1953,0.691],[0.2037,0.6843],[0.2083,0.6717],[0.2153,0.6647],[0.2137,0.6572],[0.2197,0.6513],[0.2204,0.6476],[0.2185,0.6452],[0.2144,0.6237],[0.2152,0.6197],[0.2208,0.6172],[0.2226,0.6105],[0.2183,0.6007],[0.2253,0.5932],[0.2365,0.5655],[0.2351,0.5581],[0.2406,0.5509],[0.238,0.5426],[0.2394,0.5323],[0.2418,0.528],[0.2376,0.5238],[0.2383,0.5211],[0.2431,0.5183],[0.2482,0.4999],[0.2459,0.4895],[0.2467,0.4757],[0.2413,0.4572]],"br":[[0.3151,0.192],[0.3261,0.1981],[0.34,0.1952],[0.3443,0.1992],[0.352,0.1935],[0.3707,0.1878],[0.3748,0.1824],[0.3868,0.1793],[0.3877,0.1758],[0.374,0.1746],[0.3748,0.1723],[0.3704,0.1651],[0.3704,0.1599],[0.3611,0.1542],[0.3586,0.1506],[0.371,0.1526],[0.3746,0.1553],[0.3888,0.1551],[0.3988,0.1598],[0.4007,0.1587],[0.4018,0.1541],[0.4204,0.1516],[0.4317,0.1473],[0.4374,0.1471],[0.4453,0.1422],[0.4429,0.138],[0.4448,0.1378],[0.4554,0.1375],[0.4585,0.1396],[0.4552,0.1471],[0.4645,0.1491],[0.4638,0.1512],[0.4677,0.1552],[0.4614,0.1599],[0.4619,0.1631],[0.4585,0.1721],[0.4606,0.1765],[0.4634,0.1777],[0.4634,0.1828],[0.4653,0.1849],[0.482,0.1922],[0.4893,0.1911],[0.4895,0.189],[0.4929,0.187],[0.4993,0.1879],[0.5004,0.1862],[0.5084,0.1854],[0.5184,0.1812],[0.5242,0.183],[0.5424,0.1834],[0.5434,0.1809],[0.5388,0.1779],[0.5426,0.1744],[0.5473,0.1759],[0.5629,0.1733],[0.5806,0.1798],[0.5882,0.1766],[0.6049,0.1789],[0.6114,0.1757],[0.6182,0.1654],[0.6362,0.1501],[0.6413,0.153],[0.6518,0.1796],[0.6571,0.1837],[0.6676,0.186],[0.6688,0.1928],[0.6509,0.2055],[0.6399,0.2097],[0.6254,0.2271],[0.6112,0.2296],[0.6261,0.23],[0.648,0.2212],[0.6492,0.2226],[0.6475,0.2237],[0.6523,0.2324],[0.6583,0.2359],[0.681,0.232],[0.6742,0.2446],[0.678,0.2425],[0.6831,0.2345],[0.6877,0.2333],[0.6935,0.2287],[0.6987,0.2304],[0.701,0.2286],[0.6986,0.2274],[0.699,0.2241],[0.7059,0.2185],[0.7176,0.2176],[0.7204,0.2189],[0.72,0.2173],[0.7236,0.2173],[0.7613,0.2269],[0.764,0.2318],[0.7692,0.2284],[0.7766,0.232],[0.7754,0.2329],[0.7781,0.2322],[0.7805,0.2364],[0.7759,0.2392],[0.7779,0.2407],[0.7826,0.2379],[0.7837,0.2406],[0.7794,0.2434],[0.7766,0.252],[0.7826,0.2485],[0.7869,0.242],[0.7895,0.2423],[0.7877,0.2466],[0.8046,0.2407],[0.8281,0.2464],[0.8359,0.2458],[0.8442,0.2481],[0.8757,0.2473],[0.9068,0.2589],[0.9156,0.2657],[0.9339,0.2751],[0.946,0.2776],[0.9677,0.2781],[0.971,0.2797],[0.9826,0.3038],[0.9826,0.3166],[0.9799,0.3225],[0.9759,0.3296],[0.9667,0.3379],[0.9606,0.3399],[0.9607,0.342],[0.95,0.3507],[0.9388,0.3552],[0.9309,0.3628],[0.93,0.3611],[0.9232,0.3726],[0.9117,0.3827],[0.9063,0.3842],[0.9057,0.3815],[0.9023,0.3797],[0.8989,0.3819],[0.9008,0.3835],[0.894,0.3927],[0.8961,0.3931],[0.8948,0.3989],[0.897,0.3987],[0.8946,0.4072],[0.8983,0.4236],[0.8916,0.4414],[0.8926,0.4485],[0.8823,0.456],[0.8795,0.4739],[0.875,0.4762],[0.8668,0.4874],[0.8586,0.4919],[0.8551,0.4964],[0.8532,0.5001],[0.8542,0.5068],[0.8395,0.511],[0.8337,0.5146],[0.8346,0.5175],[0.8325,0.5196],[0.8134,0.5199],[0.8093,0.5166],[0.8075,0.5176],[0.8078,0.5202],[0.7938,0.5217],[0.7984,0.5205],[0.7945,0.5191],[0.7784,0.5211],[0.7776,0.5231],[0.7798,0.524],[0.7641,0.5285],[0.7612,0.5312],[0.7506,0.5311],[0.7319,0.5371],[0.7086,0.5479],[0.7098,0.5497],[0.7041,0.5531],[0.7045,0.5516],[0.6999,0.5511],[0.6984,0.5535],[0.6931,0.5524],[0.7,0.5555],[0.6945,0.5589],[0.6963,0.5601],[0.6954,0.5634],[0.6927,0.5646],[0.6948,0.5665],[0.6942,0.5705],[0.6968,0.5772],[0.6949,0.5821],[0.6954,0.5891],[0.6917,0.5959],[0.6771,0.6027],[0.6511,0.6297],[0.6242,0.6439],[0.6237,0.64],[0.6317,0.6393],[0.6402,0.6353],[0.6425,0.6304],[0.6462,0.6301],[0.6471,0.6275],[0.6523,0.6248],[0.6517,0.621],[0.6545,0.6212],[0.6549,0.6187],[0.6453,0.6202],[0.6396,0.6157],[0.64,0.6185],[0.6426,0.6202],[0.6399,0.6254],[0.6384,0.6244],[0.6353,0.6302],[0.6256,0.634],[0.621,0.6408],[0.6223,0.6446],[0.6114,0.6578],[0.5964,0.666],[0.5934,0.6651],[0.5935,0.6574],[0.6016,0.6523],[0.5916,0.6478],[0.5883,0.6431],[0.5787,0.6404],[0.5711,0.6354],[0.5589,0.6326],[0.5499,0.6268],[0.5416,0.6299],[0.5407,0.6258],[0.5243,0.6167],[0.5183,0.6172],[0.5164,0.6191],[0.5081,0.6178],[0.5221,0.6097],[0.5439,0.5931],[0.5482,0.5933],[0.5474,0.5909],[0.5604,0.5863],[0.5661,0.582],[0.5867,0.5762],[0.5892,0.573],[0.5902,0.5641],[0.5831,0.5553],[0.5705,0.5553],[0.5742,0.5491],[0.5767,0.5356],[0.5783,0.5345],[0.5703,0.5313],[0.5585,0.5341],[0.5538,0.5332],[0.5489,0.5188],[0.5496,0.5159],[0.5458,0.5116],[0.5365,0.5104],[0.5323,0.5078],[0.5221,0.5105],[0.5003,0.5074],[0.5035,0.4932],[0.4967,0.4819],[0.5029,0.4794],[0.4973,0.4762],[0.5059,0.4667],[0.5045,0.4649],[0.5105,0.4555],[0.5035,0.4459],[0.4918,0.4422],[0.49,0.4349],[0.4928,0.4293],[0.4547,0.4291],[0.4533,0.4184],[0.4462,0.4132],[0.4526,0.4131],[0.4521,0.4067],[0.4484,0.4008],[0.4499,0.3986],[0.4478,0.3955],[0.4359,0.3914],[0.421,0.3919],[0.4142,0.3869],[0.4007,0.3847],[0.3944,0.3803],[0.3662,0.3772],[0.3643,0.3746],[0.3543,0.3709],[0.346,0.361],[0.3474,0.358],[0.3449,0.351],[0.3479,0.3461],[0.3459,0.3402],[0.3213,0.3427],[0.2975,0.3534],[0.2902,0.3536],[0.2787,0.3591],[0.2508,0.3567],[0.2429,0.3586],[0.2366,0.3578],[0.2367,0.3417],[0.2387,0.3365],[0.2242,0.3436],[0.2054,0.3442],[0.2004,0.3375],[0.1831,0.3361],[0.188,0.3305],[0.1761,0.3217],[0.1713,0.3161],[0.1725,0.314],[0.1666,0.311],[0.1674,0.3086],[0.1725,0.3076],[0.1707,0.3045],[0.1717,0.3022],[0.1846,0.2962],[0.1826,0.2912],[0.1879,0.2849],[0.1899,0.278],[0.2116,0.2696],[0.2297,0.2675],[0.2333,0.2651],[0.2506,0.2668],[0.2625,0.2247],[0.2576,0.2154],[0.2485,0.2104],[0.2489,0.2007],[0.261,0.1986],[0.2676,0.1996],[0.2674,0.1968],[0.2643,0.1943],[0.2531,0.1942],[0.2532,0.1854],[0.288,0.1852],[0.2863,0.1835],[0.2876,0.1816],[0.293,0.1848],[0.3042,0.1798],[0.31,0.1854],[0.3108,0.1925],[0.3151,0.192]],"bo":[[0.2602,0.4459],[0.2578,0.4417],[0.2741,0.43],[0.2663,0.4275],[0.2621,0.4206],[0.2672,0.4151],[0.263,0.4114],[0.2633,0.4091],[0.2735,0.4006],[0.2693,0.394],[0.2712,0.3915],[0.2713,0.3831],[0.2774,0.378],[0.2588,0.357],[0.2787,0.3591],[0.2902,0.3536],[0.2975,0.3534],[0.3213,0.3427],[0.3459,0.3402],[0.3479,0.3461],[0.3449,0.351],[0.3472,0.3562],[0.346,0.3602],[0.3475,0.3636],[0.3543,0.3709],[0.3643,0.3746],[0.3662,0.3772],[0.3934,0.38],[0.4007,0.3847],[0.4142,0.3869],[0.421,0.3919],[0.4359,0.3914],[0.4478,0.3955],[0.4499,0.3986],[0.4484,0.4008],[0.4521,0.4067],[0.4526,0.4131],[0.4462,0.4132],[0.4504,0.4162],[0.4533,0.4184],[0.4547,0.4291],[0.4928,0.4293],[0.49,0.4349],[0.4918,0.4422],[0.5035,0.4459],[0.5105,0.4555],[0.5045,0.4649],[0.5059,0.4667],[0.4973,0.4762],[0.5029,0.4794],[0.4967,0.4819],[0.4962,0.4772],[0.4773,0.47],[0.4582,0.4701],[0.4217,0.4749],[0.4109,0.4873],[0.4109,0.4941],[0.4031,0.5099],[0.3991,0.5067],[0.3766,0.5072],[0.3682,0.518],[0.3624,0.5099],[0.3381,0.5081],[0.3287,0.5041],[0.3257,0.5083],[0.3185,0.5097],[0.3084,0.5179],[0.2942,0.5179],[0.2941,0.5135],[0.2878,0.5016],[0.2876,0.4973],[0.28,0.4919],[0.2816,0.4882],[0.2758,0.4853],[0.2773,0.4839],[0.2759,0.4809],[0.28,0.4792],[0.2771,0.4759],[0.282,0.472],[0.2715,0.4657],[0.2678,0.4545],[0.2689,0.4532],[0.2643,0.4518],[0.2602,0.4459]],"ar":[[0.5081,0.6178],[0.5027,0.6232],[0.5039,0.6269],[0.4989,0.6355],[0.5002,0.6372],[0.4961,0.6413],[0.4975,0.6457],[0.4954,0.65],[0.4964,0.6553],[0.4912,0.6574],[0.4886,0.6649],[0.4918,0.6721],[0.4891,0.6735],[0.4941,0.6787],[0.5094,0.6833],[0.5173,0.6879],[0.5175,0.6899],[0.5135,0.6928],[0.5138,0.6969],[0.5192,0.7006],[0.5261,0.7013],[0.5277,0.7081],[0.5126,0.7202],[0.5094,0.7248],[0.4963,0.7296],[0.4352,0.7371],[0.4097,0.7345],[0.4105,0.7405],[0.4155,0.7423],[0.4129,0.7424],[0.4151,0.7435],[0.4139,0.7484],[0.4107,0.7494],[0.4083,0.7535],[0.4085,0.757],[0.4115,0.7599],[0.4084,0.7629],[0.3967,0.7658],[0.3829,0.7665],[0.3569,0.7608],[0.3514,0.7627],[0.3545,0.7793],[0.3638,0.7814],[0.3631,0.7835],[0.3662,0.7838],[0.3729,0.7833],[0.3737,0.7815],[0.3702,0.7809],[0.3793,0.7795],[0.3827,0.7817],[0.383,0.7873],[0.3743,0.7899],[0.3648,0.7849],[0.3548,0.7869],[0.3536,0.7882],[0.3684,0.791],[0.3575,0.794],[0.3489,0.7992],[0.3486,0.8088],[0.3407,0.814],[0.3409,0.8187],[0.3294,0.8181],[0.3137,0.8221],[0.3,0.8328],[0.3019,0.8381],[0.3171,0.8458],[0.3364,0.8478],[0.3388,0.8504],[0.338,0.8534],[0.3286,0.8569],[0.3373,0.8584],[0.3028,0.8721],[0.2982,0.8761],[0.2962,0.8844],[0.2935,0.8861],[0.2863,0.8878],[0.2778,0.883],[0.2779,0.8855],[0.2713,0.8864],[0.2792,0.8865],[0.2829,0.8885],[0.2721,0.8915],[0.2676,0.8981],[0.2634,0.9003],[0.2666,0.8998],[0.2696,0.9073],[0.2611,0.9078],[0.2716,0.9091],[0.2824,0.9183],[0.2508,0.9136],[0.21,0.9133],[0.1998,0.9072],[0.202,0.904],[0.2005,0.9012],[0.2026,0.8987],[0.2012,0.8956],[0.1843,0.8964],[0.1771,0.8881],[0.176,0.8791],[0.1779,0.8771],[0.1847,0.8769],[0.1868,0.873],[0.1955,0.87],[0.1957,0.8663],[0.2022,0.8624],[0.1975,0.8576],[0.2011,0.8524],[0.2103,0.8484],[0.2096,0.8434],[0.2146,0.841],[0.2109,0.8343],[0.216,0.8315],[0.2135,0.83],[0.2136,0.8264],[0.2186,0.8255],[0.2218,0.8217],[0.2167,0.8183],[0.2075,0.8173],[0.207,0.8155],[0.2237,0.8154],[0.2258,0.8126],[0.2247,0.811],[0.2121,0.8102],[0.2122,0.8065],[0.215,0.8041],[0.2103,0.7962],[0.2135,0.7947],[0.2053,0.7913],[0.2053,0.7857],[0.2072,0.7843],[0.2061,0.7813],[0.2135,0.7785],[0.2102,0.7732],[0.211,0.7629],[0.2096,0.7615],[0.2147,0.7553],[0.2125,0.7525],[0.2154,0.7511],[0.2142,0.7458],[0.2179,0.7454],[0.2208,0.7364],[0.2302,0.7337],[0.2323,0.731],[0.2298,0.7297],[0.2257,0.7205],[0.225,0.7142],[0.2267,0.7117],[0.2252,0.708],[0.228,0.7037],[0.2416,0.6974],[0.2413,0.6901],[0.2384,0.6864],[0.2418,0.685],[0.2489,0.6735],[0.2531,0.6725],[0.2522,0.6658],[0.2538,0.6597],[0.2482,0.6586],[0.2495,0.6543],[0.2424,0.6435],[0.2447,0.6418],[0.2406,0.6402],[0.2378,0.6365],[0.2392,0.6308],[0.2436,0.6291],[0.2427,0.6275],[0.2465,0.6205],[0.2509,0.6201],[0.2532,0.6176],[0.2508,0.6163],[0.2515,0.6121],[0.2494,0.6061],[0.2536,0.6031],[0.2571,0.5937],[0.2672,0.5871],[0.274,0.5766],[0.285,0.5742],[0.2793,0.5674],[0.283,0.5631],[0.2792,0.554],[0.2804,0.5507],[0.2837,0.5487],[0.28,0.5452],[0.2811,0.5424],[0.2865,0.5392],[0.3051,0.5343],[0.3123,0.5204],[0.3084,0.5179],[0.3185,0.5097],[0.3257,0.5083],[0.3287,0.5041],[0.3381,0.5081],[0.3624,0.5099],[0.3682,0.518],[0.3766,0.5072],[0.3993,0.5068],[0.4122,0.5151],[0.4182,0.5211],[0.4368,0.5306],[0.4606,0.5352],[0.4753,0.5415],[0.5037,0.5493],[0.5089,0.5547],[0.4977,0.5634],[0.496,0.5695],[0.4871,0.5764],[0.4874,0.5788],[0.4965,0.5783],[0.5326,0.5821],[0.5382,0.5789],[0.5476,0.5802],[0.5536,0.5747],[0.5661,0.5698],[0.5692,0.5652],[0.5705,0.5553],[0.5801,0.5545],[0.5856,0.5565],[0.5902,0.5649],[0.5892,0.573],[0.5867,0.5762],[0.5661,0.582],[0.5604,0.5863],[0.5474,0.5909],[0.5482,0.5933],[0.5439,0.5931],[0.5221,0.6097],[0.5081,0.6178]]} };
F2MAP.all=Object.values(F2MAP.rings).flat(); F2MAP.p=(lon,lat)=>[((lon+82)*0.906308*10.5743)/460,(25.2+(13-lat)*10.5743)/780]; F2MAP.sa=F2MAP.rings.br[0];
// flag on a shirt (small rectangle on the chest)
function f2flag(c,code,x,y,w,h){ c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); const band=(cols)=>cols.forEach((col,i)=>{ c.fillStyle=col; c.fillRect(x,y+i*h/cols.length,w,h/cols.length+1); });
  if(code==='ar'){ band(['#74acdf','#ffffff','#74acdf']); f2ell(c,x+w/2,y+h/2,h*0.12,h*0.12,'#f6b40e'); } else if(code==='uy'){ c.fillStyle='#ffffff'; c.fillRect(x,y,w,h); c.fillStyle='#0038a8'; for(let i=0;i<4;i++) c.fillRect(x,y+(i*2+1)*h/9,w,h/9); c.fillStyle='#ffffff'; c.fillRect(x,y,w*0.4,h*0.56); f2ell(c,x+w*0.2,y+h*0.28,h*0.14,h*0.14,'#f6b40e'); }
  else if(code==='py'){ band(['#d52b1e','#ffffff','#0038a8']); f2ell(c,x+w/2,y+h/2,h*0.1,h*0.1,'#f6b40e'); } else if(code==='br'){ c.fillStyle='#009c3b'; c.fillRect(x,y,w,h); c.fillStyle='#ffdf00'; c.beginPath(); c.moveTo(x+w/2,y+h*0.1); c.lineTo(x+w*0.92,y+h/2); c.lineTo(x+w/2,y+h*0.9); c.lineTo(x+w*0.08,y+h/2); c.closePath(); c.fill(); f2ell(c,x+w/2,y+h/2,h*0.22,h*0.22,'#002776'); }
  else if(code==='cl'){ c.fillStyle='#ffffff'; c.fillRect(x,y,w,h/2); c.fillStyle='#d52b1e'; c.fillRect(x,y+h/2,w,h/2); c.fillStyle='#0039a6'; c.fillRect(x,y,w*0.34,h/2); f2ell(c,x+w*0.17,y+h*0.25,h*0.1,h*0.1,'#ffffff'); } else if(code==='de') band(['#111111','#dd0000','#ffce00']);
  c.restore(); c.strokeStyle='rgba(0,0,0,0.25)'; c.lineWidth=2; c.strokeRect(x,y,w,h); }
function f2seat(c,x0,x1,y,k,scene){ const pad=118*k, L=x0-pad, Wd=x1-x0+2*pad; const sofa=['living','office','oficina','bano'].includes(scene);
  if(sofa){ const col='#3fa7a0', dk='#2f7f79', lt='#57bdb6'; rr(c,L,y-250*k,Wd,200*k,34*k,dk); const n=Math.max(1,Math.round(Wd/(190*k))); for(let i=0;i<n;i++) rr(c,L+12*k+i*(Wd-24*k)/n,y-236*k,(Wd-24*k)/n-8*k,150*k,26*k,col);
    rr(c,L,y-74*k,Wd,56*k,20*k,lt); rr(c,L-30*k,y-150*k,44*k,132*k,18*k,dk); rr(c,L+Wd-14*k,y-150*k,44*k,132*k,18*k,dk); c.fillStyle='#3a2f2a'; c.fillRect(L+10*k,y-20*k,16*k,20*k); c.fillRect(L+Wd-26*k,y-20*k,16*k,20*k); return; }
  const wd='#8a5a34', wl='#a36d42'; rr(c,L,y-232*k,Wd,30*k,8*k,wd); rr(c,L,y-190*k,Wd,30*k,8*k,wd); c.fillStyle='#3a2f2a'; c.fillRect(L+24*k,y-236*k,14*k,170*k); c.fillRect(L+Wd-38*k,y-236*k,14*k,170*k);
  rr(c,L,y-76*k,Wd,26*k,8*k,wl); c.fillStyle='#3a2f2a'; c.fillRect(L+24*k,y-52*k,16*k,52*k); c.fillRect(L+Wd-40*k,y-52*k,16*k,52*k); }
function drawFlat(c,p,u,t,sh){ c.save(); const z=(sh?.zoom||1)*(1+0.05*u)*(1+0.08*Math.pow(1-clamp(t/0.3),3)); const fc=sh?.c||[0.5,0.55];
  const drift=p.drift??E.tl?.style?.drift??0; let zz=z*(drift?1.05:1);
  if(p.cam){ const cm=p.cam, ck=cm.snap!=null?easeOut(clamp((u-cm.snap)/0.07)):ease(u); zz=Math.max(1.06,lerp(cm.z0,cm.z1,ck))*(1+0.06*Math.pow(1-clamp(t/0.3),3)); const fx=lerp(cm.c0[0],cm.c1[0],ck), fy=lerp(cm.c0[1],cm.c1[1],ck); let cx=clamp(fx,0.5/zz+0.02,1-0.5/zz-0.02), cy=clamp(fy,0.5/zz,1-0.5/zz);
    { const P2=(p.people||[]).filter(q=>!q.back&&(q.s||520)<1200); if(P2.length){ const fits=()=>P2.every(q=>{ const k2=(q.s||520)/520, hw=125*k2/W, top=((q.y??0.8)*H-540*k2)/H; const sx0=((q.x??0.5)-hw-cx)*zz+0.5, sx1=((q.x??0.5)+hw-cx)*zz+0.5, sy=(top-cy)*zz+0.5; return sx0>=-0.005&&sx1<=1.005&&sy*H>=SAFE.top+70; }); let n2=0; while(!fits()&&zz>1.0&&n2<14){ n2++; zz=Math.max(1.0,zz*0.95); cx=clamp(fx,0.5/zz,1-0.5/zz); cy=clamp(fy,0.5/zz,1-0.5/zz); } if(n2) E.guardNote('2d_zoomout',E.tl.shots.indexOf(sh)); } } c.translate(W/2,H/2); c.scale(zz,zz); c.translate(-cx*W,-cy*H); }
  else { c.translate(fc[0]*W,fc[1]*H); c.scale(zz,zz); c.translate(-fc[0]*W,-fc[1]*H); }
  const dir=(Math.round((sh?.start||0)*3)%2)?1:-1, dx=drift*dir*(ease(u)-0.5)*56;
  c.save(); c.translate(dx*0.35,0); f2scene(c,p.scene||'solid',t,p); if(p.details!==false) f2detail(c,p.scene,t,p); c.restore(); if(p.veil){ c.save(); c.setTransform(1,0,0,1,0,0); c.fillStyle='rgba(13,22,38,'+p.veil+')'; c.fillRect(0,0,W,H); c.restore(); } c.translate(dx,0); const dur=sh?.dur||3;
  const defFace=SEGFACE[sh?.segEmo]||'smile'; const emo=sh?.emo||{};
  const ppl=(p.people||[]).map((q,i)=>{ const hit=emo.who==null||emo.who==='all'||emo.who===i||(Array.isArray(emo.who)&&emo.who.includes(i));
    return { skin:F2.skins[(q.who??i)%6], hair:F2.hairs[(q.who??i)%6], hairStyle:F2.styles[(q.who??i)%6], shirt:F2.shirts[(q.who??i)%8], ...q, x:(q.x??0.5)*W, y:(q.y??0.8)*H, face:q.face||(hit&&emo.face)||defFace, carry:p.pass?(p.pass.from===i?(passM(u)<=0.001?true:false):p.pass.to===i?(passM(u)>=0.999?true:false):undefined):undefined, act:p.pass&&p.pass.to===i&&!q.act?'receive':(q.act||(hit?emo.act:null)), dur, delay:q.delay??i*0.08, i }; });
  ppl.filter(q=>q.back).forEach(q=>f2person(c,q,t,u));
  (p.objs||[]).filter(o=>o.back).forEach((o,i)=>f2obj(c,o,u,t,dur,i));
  { const rows={}; ppl.filter(q=>q.sit).forEach(q=>{ const r=Math.round(q.y/40); (rows[r]=rows[r]||[]).push(q); }); if(p.scene!=='living') Object.values(rows).forEach(r=>{ const xs=r.map(q=>q.x); f2seat(c,Math.min(...xs),Math.max(...xs),Math.max(...r.map(q=>q.y)),(r[0].s||520)/520,p.scene); }); }
  const hands=[]; ppl.filter(q=>!q.back).sort((a,b)=>a.y-b.y).forEach(q=>{ hands[q.i]=f2person(c,q,t,u); });
  f2fore(c,p.scene,t,p); (p.objs||[]).filter(o=>!o.back).forEach((o,i)=>f2obj(c,o,u,t,dur,i));
  if(p.pass&&hands[p.pass.from]&&hands[p.pass.to]){ const m=passM(u); if(m>0.001&&m<0.999){ const ha=hands[p.pass.from].R, hb=hands[p.pass.to].R, kk=hands[p.pass.from].k;
    const fa=ppl[p.pass.from].flip?-1:1, fb=ppl[p.pass.to].flip?-1:1, ms=76*kk; // same spot in the hand as when held, short hand-to-hand move
    const ax=ha[0]-fa*0.3*ms, bx2=hb[0]-fb*0.3*ms, x=ax+(bx2-ax)*m, y=ha[1]+(hb[1]-ha[1])*m-Math.sin(m*Math.PI)*12*kk; f2mate(c,x,y+0.36*ms,ms,p.mate||'calabaza',t,{steam:true}); } }
  (p.labels||[]).forEach((l,i)=>f2label(c,l,u,i,E.accent)); c.restore(); }
function f2obj(c,o,u,t,dur,i){ const a=easeOutBack(clamp((u*dur-(o.delay??0.05+i*0.1))/0.3)); if(a<=0.001) return; const x=(o.x??0.5)*W, y=(o.y??0.7)*H, s=o.s||500, bob=o.bob?Math.sin(t*2.2)*12:0;
  c.save(); c.translate(x,y+bob); c.scale(a,a); if(o.spin) c.rotate(Math.sin(t*1.6)*0.06);
  if(o.type==='termo') f2termo(c,0,0,s,o.color); else if(o.type==='pava') f2kettle(c,0,0,s*0.62); else if(o.type==='yerba') f2yerba(c,0,0,s,o.color); else if(o.type==='heart') f2heart(c,0,-s/2,s*(1+0.08*Math.sin(t*7)),o.color);
  else if(o.type==='bombilla'){ c.strokeStyle='#c9d1d9'; c.lineCap='round'; c.lineWidth=s*0.05; c.beginPath(); c.moveTo(0,-s*0.15); c.lineTo(0,-s); c.stroke(); c.strokeStyle='#eef2f5'; c.lineWidth=s*0.015; c.beginPath(); c.moveTo(-s*0.01,-s*0.2); c.lineTo(-s*0.01,-s*0.95); c.stroke(); const g=c.createLinearGradient(-s*0.1,0,s*0.1,0); g.addColorStop(0,'#eef2f5'); g.addColorStop(1,'#8f99a3'); c.fillStyle=g; c.beginPath(); c.ellipse(0,-s*0.1,s*0.09,s*0.14,0,0,Math.PI*2); c.fill(); c.fillStyle='#2a2f36'; for(let k=-2;k<=2;k++) c.fillRect(-s*0.07,-s*0.1+k*s*0.04,s*0.14,s*0.012); rr(c,-s*0.04,-s*1.03,s*0.08,s*0.06,s*0.02,'#b98a2e'); }
  else if(F2T[o.type]) F2T[o.type](c,s,t,o,u);
  else f2mate(c,0,0,s,o.type||'calabaza',t,{steam:o.steam,face:o.face,color:o.color});
  c.restore(); }
const easeInOut=x=>x<0.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2; const passM=u=>easeInOut(clamp((u-0.5)/0.3));
T.flat=(p={})=>{ const s=new THREE.Scene(); s.background=new THREE.Color('#000'); const cam=newCam(40); const cues=[];
  (p.people||[]).forEach((q,i)=>{ cues.push({u:0.04+i*0.03,type:'pop'}); if(q.act==='jump'||q.act==='cheer') cues.push({u:0.2,type:'popBig'}); });
  if(p.pass) cues.push({u:0.3,type:'swish'}); if(p.objs?.length) cues.push({u:0.06,type:'pop'}); (p.labels||[]).forEach((l,i)=>cues.push({u:l.u??(0.15+i*0.12),type:'blip'}));
  return { scene:s, camera:cam, aperture:0, maxblur:0, no3d:true, cues, update(){ return 5; }, overlay:(c,u,t,sh)=>drawFlat(c,p,u,t,sh) }; };

// ---------------- pixel kit (style "pixel8"): pixel-art world drawn at low resolution, cute objects and people with faces, camera moves over the pixels ----------------
// Everything is drawn into a 540x960 world canvas with whole pixels only; the camera crops it and scales it up without smoothing, so zooming makes the pixels bigger.
const PXW=540, PXH=960, PGY=730;
const POUT='#26172f'; const PXP={ink:'#140c1c',moon:'#fff3c4',star:'#fffbe6',gourd:'#b8642e',gourdD:'#6e3618',gourdL:'#e08a48',metal:'#c9ccd6',metalD:'#7d8291',metalL:'#f2f4fa',yerba:'#5fae3a',yerbaD:'#2f6b22',yerbaL:'#a6dc5c',blush:'#f28aa0',white:'#fffaf0',water:'#8fdcff',waterL:'#e6f8ff',steam:'#e8eef8',wood:'#6b4128',woodD:'#45261a',woodL:'#93603a',termo:'#2f7fd1',termoD:'#1b4f8a',termoL:'#6db4f2',red:'#e5483a',kraft:'#ead7ae',kraftD:'#a5835a',green:'#3f9b4a',skin:'#f9dcbc',skinD:'#e8b994',skinL:'#fff0de',sand:'#f1d394',sandD:'#d4ae68',grass:'#4f9b36',grassD:'#2f6b22',grassL:'#86c94a',road:'#3a3442',sky:'#8fd0f5',skyT:'#4f8fe0'};
function pxWorld(){ if(!E._pxw){ const w=document.createElement('canvas'); w.width=PXW; w.height=PXH; E._pxw=w; } const g=E._pxw.getContext('2d'); g.imageSmoothingEnabled=false; g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; return g; }
const prand=i=>{ const x=Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); };
const pr=(g,x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h))); };
function pdisk(g,cx,cy,rx,ry,c,ymin=-1e9,ymax=1e9){ cx=Math.round(cx); cy=Math.round(cy); ry=ry??rx; if(rx<0.5||ry<0.5) return; g.fillStyle=c; const R=Math.round(ry); for(let dy=-R;dy<=R;dy++){ const yy=cy+dy; if(yy<ymin||yy>ymax) continue; const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(dy*dy)/(ry*ry)))+0.35); g.fillRect(cx-w,yy,2*w+1,1); } }
function pball(g,cx,cy,rx,ry,base,shade,hi,ymin=-1e9,ymax=1e9){ cx=Math.round(cx); cy=Math.round(cy); if(rx<1||ry<1) return; const Rr=Math.round(ry), lx=cx-rx*0.1, ly=cy-ry*0.1, lrx=rx*0.97, lry=ry*0.97;
  for(let dy=-Rr;dy<=Rr;dy++){ const yy=cy+dy; if(yy<ymin||yy>ymax) continue; const w=Math.floor(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)))+0.35); g.fillStyle=shade; g.fillRect(cx-w,yy,2*w+1,1); const ddy=yy-ly; if(Math.abs(ddy)<=lry){ const lw=lrx*Math.sqrt(1-ddy*ddy/(lry*lry)); const a=Math.max(cx-w,Math.round(lx-lw)), b=Math.min(cx+w,Math.round(lx+lw)); if(b>=a){ g.fillStyle=base; g.fillRect(a,yy,b-a+1,1); } } }
  if(hi) pdisk(g,cx-rx*0.42,cy-ry*0.46,Math.max(1,rx*0.26),Math.max(1,ry*0.16),hi,ymin,ymax); }
function pmix(a,b,k){ const A=parseInt(a.slice(1,7),16),B=parseInt(b.slice(1,7),16); k=Math.max(0,Math.min(1,k)); const r=Math.round(((A>>16)&255)*(1-k)+((B>>16)&255)*k), gg=Math.round(((A>>8)&255)*(1-k)+((B>>8)&255)*k), bb=Math.round((A&255)*(1-k)+(B&255)*k); return '#'+((1<<24)|(r<<16)|(gg<<8)|bb).toString(16).slice(1); }
function pline(g,x0,y0,x1,y1,c,w=1){ x0=Math.round(x0); y0=Math.round(y0); x1=Math.round(x1); y1=Math.round(y1); g.fillStyle=c; const dx=Math.abs(x1-x0), dy=-Math.abs(y1-y0), sx=x0<x1?1:-1, sy=y0<y1?1:-1; let e=dx+dy; for(let i=0;i<3000;i++){ g.fillRect(x0,y0,w,w); if(x0===x1&&y0===y1) break; const e2=2*e; if(e2>=dy){ e+=dy; x0+=sx; } if(e2<=dx){ e+=dx; y0+=sy; } } }
function psky(g,y0,y1,c0,c1,n=10){ if(E._pxNear) return; const h=(y1-y0)/n; for(let i=0;i<n;i++){ const yy=Math.round(y0+i*h), hh=Math.round(y0+(i+1)*h)-yy; pr(g,0,yy,PXW,hh,pmix(c0,c1,i/(n-1))); if(i<n-1){ g.fillStyle=pmix(c0,c1,(i+1)/(n-1)); for(let x=(i%2);x<PXW;x+=2) g.fillRect(x,yy+hh-1,1,1); for(let x=((i+1)%2);x<PXW;x+=4) g.fillRect(x,yy+hh-2,1,1); } } }
function pcloud(g,x,y,w,c){ if(E._pxNear) return; pdisk(g,x,y,w*0.5,w*0.22,c); pdisk(g,x-w*0.28,y+2,w*0.3,w*0.16,c); pdisk(g,x+w*0.3,y+3,w*0.32,w*0.15,c); }
function prect(g,x,y,w,h,c,cd,cl){ pr(g,x,y,w,h,cd||pmix(c,'#140c1c',0.35)); pr(g,x+1,y+1,w-2,h-2,c); if(cl) pr(g,x+2,y+2,Math.max(1,w*0.18),h-4,cl); }
function pTable(g,y,col){ const W0=col||PXP.wood; pr(g,0,y,PXW,PXH-y,W0); pr(g,0,y,PXW,8,pmix(W0,'#ffffff',0.2)); pr(g,0,y+8,PXW,3,pmix(W0,'#140c1c',0.4)); for(let i=0;i<7;i++) pr(g,0,y+40+i*34,PXW,2,pmix(W0,'#140c1c',0.35)); for(let i=0;i<26;i++){ const x=Math.floor(prand(i+77)*PXW), yy=y+16+Math.floor(prand(i+33)*(PXH-y-20)); pr(g,x,yy,8+Math.floor(prand(i)*22),1,i%3?pmix(W0,'#140c1c',0.35):pmix(W0,'#ffffff',0.2)); } }
function pFloor(g,y,c1,c2,tile=24){ for(let yy=y;yy<PXH;yy+=tile) for(let x=0;x<PXW;x+=tile) pr(g,x,yy,tile,tile,((x+yy)/tile)%2?c1:c2); pr(g,0,y,PXW,3,pmix(c1,'#140c1c',0.4)); }
function pWall(g,c,dot){ pr(g,0,0,PXW,PGY,c); if(dot) for(let y=8;y<PGY;y+=18) for(let x=((y/18)%2)*9;x<PXW;x+=18) pr(g,x,y,2,2,dot); }
function pWindow(g,x,y,w,h,t,night,frame){ pr(g,x-7,y-7,w+14,h+14,frame||PXP.woodD); g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); if(night){ psky(g,y,y+h,'#120c2e','#4a347f',8); pdisk(g,x+w*0.7,y+h*0.3,Math.min(w,h)*0.1,Math.min(w,h)*0.1,PXP.moon); for(let i=0;i<30;i++){ if(Math.sin(t*3+i)>-0.4) pr(g,x+prand(i)*w,y+prand(i+40)*h*0.7,1,1,PXP.star); } } else { psky(g,y,y+h,'#5fa8ec','#c8ecff',6); pdisk(g,x+w*0.75,y+h*0.25,10,10,'#fff2a8'); pcloud(g,x+w*0.3+((t*4)%w),y+h*0.35,34,'#ffffff'); }
  let xx=x; for(let i=0;xx<x+w;i++){ const ww=18+prand(i+5)*26, hh=30+prand(i+6)*h*0.35; pr(g,xx,y+h-hh,ww,hh,night?'#191233':'#9fb6cf'); xx+=ww+2; } g.restore(); pr(g,x+w/2-2,y,4,h,frame||PXP.woodD); pr(g,x,y+h/2-2,w,4,frame||PXP.woodD); }
function pStars(g,n,ymax,t){ if(E._pxNear) return; for(let i=0;i<n;i++){ const x=Math.floor(prand(i)*PXW), y=Math.floor(prand(i+500)*ymax); if(Math.sin(t*2.5+i*1.7)<-0.55) continue; pr(g,x,y,1,1,PXP.star); if(prand(i+900)>0.88){ pr(g,x-1,y,3,1,'#bfb4ff'); pr(g,x,y-1,1,3,'#bfb4ff'); pr(g,x,y,1,1,'#ffffff'); } } }
function pSun(g,x,y,r,sky,col,rings=3){ if(E._pxNear) return; for(let k=rings;k>=1;k--) pdisk(g,x,y,r+k*11,r+k*11,pmix(sky,col,0.1*(4-k))); pdisk(g,x,y,r,r,col); }
function pTree(g,x,y,s,c){ pr(g,x-s*0.08,y-s*0.5,s*0.16,s*0.5,PXP.woodD); pdisk(g,x,y-s*0.72,s*0.45,s*0.36,pmix(c,'#140c1c',0.35)); pdisk(g,x-2,y-s*0.75,s*0.4,s*0.32,c); pdisk(g,x-s*0.15,y-s*0.85,s*0.16,s*0.12,pmix(c,'#ffffff',0.25)); }
const PLIGHT={
  golden:{ sky:['#24206a','#ff8a3a'], sun:[70,250,38], sunC:'#fff1b0', light:'#ffb35a', shade:'#4a3a9a', haze:'#ffb98a', cloud:['#7a4a8a','#ffb07a'], len:1.5 },
  blue:{ sky:['#0b1240','#7a4aa8'], sun:[440,120,22], sunC:'#fff3c4', light:'#ffc870', shade:'#2a2a70', haze:'#5a4aa0', cloud:['#1a1a50','#3a2a70'], lit:true, stars:true, len:0 },
  pastel:{ sky:['#4a6ae8','#ff8fb0'], sun:[90,240,34], sunC:'#fffbe0', light:'#ffc89a', shade:'#6a5ad0', haze:'#ffd0e6', cloud:['#ffffff','#ffd6e6'], len:0.7, fog:true } };
function pDaySky(g,t,y1=PGY){ if(E._pxNear) return; const L=PLIGHT[E._light]; if(L){ psky(g,0,y1,L.sky[0],L.sky[1],16); if(L.stars) pStars(g,140,y1*0.6,t); const [sx,sy,sr]=L.sun; for(let k=6;k>=1;k--) pdisk(g,sx,sy,sr+k*16,sr+k*16,pmix(pmix(L.sky[0],L.sky[1],sy/y1),L.sunC,0.07*(7-k))); pdisk(g,sx,sy,sr,sr,L.sunC); if(E._light==='blue'){ pdisk(g,sx+7,sy-5,5,4,'#e6d8a0'); }
    for(let i=0;i<5;i++){ const span=PXW+160, cx=(((i*167+t*(4+i*2))%span)+span)%span-80, cy=70+i*62; pcloud(g,cx,cy,56+i*8,pmix(L.cloud[0],L.cloud[1],i/5)); pcloud(g,cx-4,cy+4,52+i*8,pmix(pmix(L.cloud[0],L.cloud[1],i/5),L.shade,0.3)); pcloud(g,cx+3,cy-2,40+i*6,pmix(pmix(L.cloud[0],L.cloud[1],i/5),'#ffffff',0.25)); } return; }
  psky(g,0,y1,PXP.skyT,'#c8ecff',10); pSun(g,96,110,26,'#7fbff0','#fff2a8'); for(let i=0;i<4;i++){ const span=PXW+160, cx=(((i*167+t*(5+i*2))%span)+span)%span-80; pcloud(g,cx,80+i*70,50+i*8,'#ffffff'); } }
// places: every place of the scripts has its own pixel set; unknown names fall back to the night terrace
function pxPlace(g,pl,t,p){ let night=!!p.night; const PAR=Math.round((E._par||0)*0.35); const far=fn=>{ if(E._pxNear) return; g.save(); g.translate(PAR,0); fn(); g.restore(); };
  if(pl==='macro'){ pr(g,0,0,PXW,PXH,'#0d2416'); const R=30, dx=R*1.75, dy=R*1.5; let n=0;
    for(let row=-1;row<PXH/dy+1;row++) for(let col=-1;col<PXW/dx+1;col++){ n++; const cx=col*dx+(row%2?dx/2:0), cy=row*dy, pul=Math.round(Math.sin(t*2.2+n*0.7)); const base=pmix('#2f7a2a','#5fae3a',prand(n)*0.8);
      pdisk(g,cx,cy,R-1+pul,R-3+pul,'#163d1c'); pdisk(g,cx,cy,R-4+pul,R-6+pul,base); pdisk(g,cx-6,cy-6,R*0.35,R*0.25,pmix(base,'#a6dc5c',0.45));
      for(let k=0;k<4;k++){ const a=t*0.8+k*1.6+n, rr=R*0.45; pr(g,cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*0.7,3,2,'#a6dc5c'); }
      if(prand(n+9)>0.72){ const e=Math.sin(t*1.7+n)>0.94; pr(g,cx-7,cy-2,3,e?1:4,PXP.ink); pr(g,cx+4,cy-2,3,e?1:4,PXP.ink); pr(g,cx-2,cy+5,4,1,PXP.ink); pr(g,cx-10,cy+3,3,1,PXP.blush); pr(g,cx+7,cy+3,3,1,PXP.blush); } }
    if(p.flavor!==false){ for(let i=0;i<70;i++){ const ph=(t*0.35+prand(i))%1; const x=prand(i+3)*PXW+Math.sin(ph*9+i)*6, y=PXH*(1-ph); pr(g,x,y,2,2,i%3?'#ffd84a':'#ffb347'); } } return; }
  if(pl==='mapa'){ // bird's-eye South America: sea with waves, green land, the Andes, rivers; countries of the script light up one after the other
    pr(g,0,0,PXW,PXH,'#1d5aa6'); for(let y=0;y<PXH;y+=14) for(let x=((y/14)%2)*10;x<PXW;x+=20){ if(Math.sin(t*2+x*0.05+y*0.11)>0.6) pr(g,x,y,6,2,'#3a7cc8'); }
    const X=x=>40+x*460, Y=y=>90+y*780; const path=(r,sh)=>{ g.beginPath(); r.forEach((q,i)=>i?g.lineTo(X(q[0])+(sh||0),Y(q[1])+(sh||0)):g.moveTo(X(q[0])+(sh||0),Y(q[1])+(sh||0))); g.closePath(); };
    g.fillStyle='#14467e'; F2MAP.all.forEach(r=>{ path(r,5); g.fill(); }); g.strokeStyle='#e8d9a0'; g.lineWidth=6; g.lineJoin='round'; F2MAP.all.forEach(r=>{ path(r); g.stroke(); });
    const cs=p.lit||[]; const uu=E._u||0; const shade=k=>pmix('#5f9e3a','#3f7f2a',((k.charCodeAt(0)*7+k.charCodeAt(1)*3)%10)/10);
    Object.entries(F2MAP.rings).forEach(([k,rs])=>{ const L=cs.find(c=>c.c===k); const on=L&&uu>=L.u; g.fillStyle=on?(Math.sin(t*6)>0?'#ffd84a':'#ffb347'):shade(k); rs.forEach(r=>{ path(r); g.fill(); }); });
    g.save(); g.beginPath(); F2MAP.all.forEach(r=>{ r.forEach((q,i)=>i?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1]))); g.closePath(); }); g.clip();
      for(let i=0;i<500;i++) pr(g,prand(i)*PXW,prand(i+3)*PXH,3,2,i%3?'rgba(40,90,30,0.35)':'rgba(140,200,90,0.35)');
      const P=(lon,lat)=>{ const q=F2MAP.p(lon,lat); return [X(q[0]),Y(q[1])]; }; const PA=(lon,lat)=>P(lon+(lat<-17?1.3:0.9),lat);
      const ANDES=[[-73.5,8],[-75.5,5],[-77.5,2],[-78.5,-1],[-78,-5],[-76.5,-9],[-74,-13],[-70.5,-16],[-68.5,-19],[-68,-22],[-68.3,-25],[-69.5,-28],[-70,-31],[-70,-34],[-70.8,-37],[-71.3,-40],[-71.8,-43],[-72.5,-46],[-73,-49]];
      for(let i=0;i<ANDES.length-1;i++) for(let k=0;k<3;k++){ const [x0,y0]=PA(...ANDES[i]), [x1,y1]=PA(...ANDES[i+1]); const xx=lerp(x0,x1,k/3), yy=lerp(y0,y1,k/3); g.fillStyle=(i+k)%2?'#8a7a6a':'#a89a88'; g.beginPath(); g.moveTo(xx-7,yy+5); g.lineTo(xx,yy-8); g.lineTo(xx+7,yy+5); g.fill(); pr(g,xx-2,yy-8,4,3,'#ffffff'); }
      const river=pts=>{ for(let i=0;i<pts.length-1;i++){ const [x0,y0]=P(...pts[i]), [x1,y1]=P(...pts[i+1]); pline(g,x0,y0,x1,y1,'#3a7cc8',3); } };
      river([[-73,-4],[-70,-3.5],[-65,-3.3],[-60,-3.1],[-55,-2.2],[-51,-0.6],[-50,0]]); river([[-47.5,-19],[-51,-21],[-54,-24.5],[-56,-27.3],[-58.6,-27.5],[-59.6,-31],[-58.4,-34]]); river([[-53,-27.5],[-56,-30],[-58.2,-33.6]]); g.restore();
    g.strokeStyle='#1d3a1a'; g.lineWidth=1.6; Object.values(F2MAP.rings).forEach(rs=>rs.forEach(r=>{ path(r); g.stroke(); }));
    Object.entries(F2MAP.c).forEach(([k,pts])=>{ const L=cs.find(c=>c.c===k); if(!(L&&uu>=L.u)) return; const cx=pts.reduce((a,q)=>a+X(q[0]),0)/pts.length, cy=pts.reduce((a,q)=>a+Y(q[1]),0)/pts.length; const k2=clamp((uu-L.u)/0.08); for(let r=0;r<3;r++) pdisk(g,cx,cy,(18+r*10)*k2,(18+r*10)*k2,'rgba(255,220,90,0.12)'); psparkle(g,cx+10,cy-14,t,k.length); });
    for(let i=0;i<4;i++){ const span=PXW+200, cx=(((i*190+t*14)%span)+span)%span-100, cy=150+i*210; pdisk(g,cx+20,cy+30,60,24,'rgba(10,30,60,0.25)'); pcloud(g,cx,cy,90,'#ffffff'); } return; }
  if(pl==='mision'){ pDaySky(g,t); for(let i=0;i<3;i++){ const x=60+i*200; pline(g,x,PGY,x+6,PGY-210,'#7a5a3a',5); for(let k=0;k<6;k++){ const an=k*1.05; pline(g,x+6,PGY-210,x+6+Math.cos(an)*44,PGY-210+Math.sin(an)*14+12,'#3f8a2a',4); } }
    prect(g,170,PGY-260,200,260,'#f2e6cf','#b8a07a'); g.fillStyle='#b5543a'; g.beginPath(); g.moveTo(160,PGY-258); g.lineTo(270,PGY-330); g.lineTo(380,PGY-258); g.closePath(); g.fill(); prect(g,240,PGY-420,60,170,'#f2e6cf','#b8a07a'); g.fillStyle='#b5543a'; g.beginPath(); g.moveTo(232,PGY-418); g.lineTo(270,PGY-470); g.lineTo(308,PGY-418); g.closePath(); g.fill();
    pr(g,266,PGY-500,8,34,'#8a6a3a'); pr(g,256,PGY-490,28,8,'#8a6a3a'); pdisk(g,270,PGY-380,14,16,'#3a2a20'); pdisk(g,270,PGY-384,10,11,'#d9a43a'); const sw=Math.round(Math.sin(t*4)*3); pr(g,268+sw,PGY-372,4,6,'#d9a43a'); prect(g,248,PGY-110,44,110,'#6a4a2a'); for(let i=0;i<3;i++) pr(g,190+i*55,PGY-200,22,34,'#5a4030');
    pr(g,0,PGY,PXW,PXH,'#b5543a'); for(let i=0;i<80;i++) pr(g,prand(i)*PXW,PGY+6+prand(i+1)*220,6,2,'#8a3a28'); return; }
  if(pl==='titulo'){ psky(g,0,PXH,'#4a3a9a','#f2a46a',14); pStars(g,60,300,t); for(let k=5;k>=1;k--) pdisk(g,270,470,60+k*34,60+k*34,pmix('#9a6aa8','#ffd08a',0.1*(6-k))); for(let i=0;i<3;i++){ const span=PXW+160, cx=(((i*167+t*(6+i*2))%span)+span)%span-80; pcloud(g,cx,60+i*50,60,pmix('#8a6ab8','#c08ab0',i/3)); } pr(g,0,PXH-160,PXW,160,'#3a2a6a'); let x=-20,i=0; while(x<PXW+20){ const w=24+Math.floor(prand(i+40)*40), h=30+Math.floor(prand(i+80)*90); pr(g,x,PXH-160-h,w,h,'#3a2a6a'); for(let wy=PXH-150-h;wy<PXH-170;wy+=10) for(let wx=x+4;wx<x+w-4;wx+=7) if(prand(wx*3+wy)>0.65) pr(g,wx,wy,2,3,'#ffc85a'); x+=w+2; i++; } return; }
  if(pl==='poros'){ pr(g,0,0,PXW,PXH,'#7c3e1c'); for(let i=0;i<260;i++){ const x=prand(i)*PXW, y=prand(i+7)*PXH, r=2+prand(i+3)*7; pdisk(g,x,y,r+1,r+1,'#5a2a12'); pdisk(g,x,y,r,r,i%5?'#3a1a0a':'#2f6b22'); } for(let i=0;i<40;i++){ const ph=(t*0.25+prand(i+50))%1; pr(g,prand(i+60)*PXW,PXH*(1-ph),2,2,'#8fdcff'); } return; }
  if(pl==='cocina'){ pWall(g,night?'#2a1d48':'#e9c98f',night?'#36285e':'#dcb878'); for(let y=600;y<PGY;y+=16) for(let x=0;x<PXW;x+=16){ pr(g,x,y,16,16,((x+y)/16)%2?(night?'#3a2d66':'#f4ead2'):(night?'#33285a':'#e6d8b8')); } pr(g,0,598,PXW,3,night?'#4a3a7a':'#c9b48a');
    pWindow(g,160,330,220,190,t,night); pr(g,136,316,34,230,'#c0504d'); pr(g,370,316,34,230,'#c0504d'); for(let i=0;i<4;i++){ pr(g,140+i*8,316,2,230,'#9c3b3c'); pr(g,374+i*8,316,2,230,'#9c3b3c'); }
    pr(g,268,0,4,170,'#2b2b33'); pdisk(g,270,182,24,14,'#2b2b33',-1e9,182); pdisk(g,270,186,10,5,'#fff2b0'); g.fillStyle=night?'rgba(255,214,120,0.10)':'rgba(255,240,190,0.08)'; g.beginPath(); g.moveTo(246,184); g.lineTo(294,184); g.lineTo(380,PGY); g.lineTo(160,PGY); g.closePath(); g.fill();
    pr(g,180,560,180,3,'#9aa3b4'); for(let i=0;i<5;i++){ const ux=196+i*36; pr(g,ux,560,2,18,'#9aa3b4'); if(i%2) pdisk(g,ux+1,584,7,6,'#9aa3b4'); else pr(g,ux-3,578,8,14,'#b9c0cc'); } prect(g,40,420,60,74,'#ffffff','#9aa3b4'); pr(g,40,420,60,16,'#e5483a'); for(let i=0;i<12;i++) pr(g,46+(i%4)*13,442+Math.floor(i/4)*14,8,8,i===5?'#e5483a':'#cfd3da');
    pr(g,16,300,110,7,PXP.woodL); [['#e5483a',24],['#ffd84a',56],['#8fdcff',88]].forEach(([c,x],i)=>{ prect(g,x,270-i%2*8,22,30+i%2*8,c); pr(g,x+2,266-i%2*8,18,6,'#ece6f5'); }); pr(g,100,282,12,18,'#a5683a'); pdisk(g,106,276,12,9,PXP.grass); pline(g,100,290,92,312,PXP.grass,2);
    pdisk(g,450,250,26,26,'#f1ead8'); pdisk(g,450,250,22,22,night?'#2a1d48':'#fff8ea'); pr(g,449,234,2,16,PXP.ink); pr(g,449,249,12,2,PXP.ink);
    prect(g,440,420,90,PGY-420,'#eef1f6','#9aa3b4','#ffffff'); pr(g,446,520,78,2,'#9aa3b4'); pr(g,512,440,4,40,'#9aa3b4'); pr(g,512,540,4,50,'#9aa3b4');
    pTable(g,PGY); return; }
  if(pl==='living'){ pWall(g,night?'#3a2350':'#c96a6a',night?'#4a2d66':'#b85b5b'); pWindow(g,300,190,180,200,t,night); prect(g,60,210,130,96,'#f1d38a','#8a5a2a'); pr(g,70,220,110,76,'#5fa8ec'); pdisk(g,125,270,22,14,PXP.grass);
    pr(g,40,600,460,20,'#7a3b6e'); prect(g,30,540,480,90,'#9a4f8e','#5a2a52','#c27ab6'); prect(g,30,520,40,110,'#8a4380'); prect(g,470,520,40,110,'#8a4380'); pr(g,90,560,130,40,'#b464a4'); pr(g,320,560,130,40,'#b464a4');
    pr(g,470,250,6,340,'#3a2a20'); pdisk(g,473,250,26,18,'#ffd27a'); if(night) pdisk(g,473,262,48,30,'rgba(255,210,122,0.12)'); pFloor(g,PGY-60,'#7a4a2c','#8a5634',30); pTable(g,PGY,'#6b4a8a'); return; }
  if(pl==='oficina'){ pWall(g,'#c9d6e6','#b8c7da'); for(let i=0;i<3;i++){ const x=40+i*170; pr(g,x,140,130,170,'#7fa9d6'); for(let k=0;k<9;k++) pr(g,x,148+k*18,130,6,'#e6eef8'); }
    pr(g,240,40,60,60,'#ffffff'); pr(g,244,44,52,52,'#f4f6fa'); pr(g,269,52,2,20,PXP.ink); pr(g,269,70,14,2,PXP.ink);
    for(let i=0;i<2;i++){ const x=30+i*300; prect(g,x,500,200,14,'#8a6a4a'); prect(g,x+50,420,100,70,'#2b2f3a','#14161c'); pr(g,x+56,426,88,58,i?'#3a7bd5':'#4fae7a'); for(let k=0;k<4;k++) pr(g,x+62,434+k*12,40+prand(k+i)*36,4,'#e6eef8'); pr(g,x+94,490,12,10,'#2b2f3a'); }
    pr(g,470,560,40,40,'#a5683a'); pdisk(g,490,540,30,26,PXP.grass); pdisk(g,484,532,12,10,PXP.grassL); pTable(g,PGY,'#b9a27e'); return; }
  if(pl==='bano'){ pr(g,0,0,PXW,PGY,'#d8eef0'); for(let y=0;y<PGY;y+=26) for(let x=0;x<PXW;x+=26){ pr(g,x,y,26,1,'#b3d4d8'); pr(g,x,y,1,26,'#b3d4d8'); }
    prect(g,170,180,200,220,'#cfe8f4','#8aa6b4','#ffffff'); pr(g,180,190,180,200,'#e8f6fc'); pline(g,200,220,240,180,'#ffffff',3); prect(g,150,560,240,50,'#ffffff','#9ab0bc'); pr(g,262,520,16,40,'#b9c4cc'); pr(g,250,520,40,8,'#b9c4cc');
    prect(g,430,260,60,180,'#ef7a3a','#b8522a'); for(let i=0;i<6;i++){ const ph=(t*0.3+i*0.17)%1; pdisk(g,90+i*60,600-ph*400,6,6,'rgba(255,255,255,0.6)'); } pFloor(g,PGY,'#eaf4f6','#cfe3e8',30); return; }
  if(pl==='super'||pl==='mercado'){ if(pl==='mercado'){ pDaySky(g,t); for(let i=0;i<3;i++){ const x=10+i*180, c=['#e5483a','#2f7fd1','#f2a922'][i]; pr(g,x,330,160,PGY-330,'#8a5634'); for(let k=0;k<8;k++) pr(g,x+k*20,300,20,40,k%2?c:'#ffffff'); for(let k=0;k<5;k++) pdisk(g,x+20+k*28,420,11,9,['#e5483a','#ffd84a','#5fae3a','#ef7a3a','#8a4fd0'][(k+i)%5]); prect(g,x+10,450,140,60,'#c9a77a'); } pFloor(g,PGY-10,'#c9b28a','#b9a27a',30); return; }
    pWall(g,'#f4f1e8'); for(let r=0;r<4;r++){ const y=140+r*130; pr(g,0,y+100,PXW,10,'#9aa3b4'); for(let x=8;x<PXW;x+=30){ const c=['#e5483a','#2f9e44','#ffd84a','#2f7fd1','#ef7a3a','#ffffff'][Math.floor(prand(x+r*99)*6)]; prect(g,x,y+40,24,60,c); pr(g,x+4,y+58,16,10,'#ffffff'); } }
    pFloor(g,PGY-10,'#e6e1d6','#d4cec0',30); return; }
  if(pl==='galpon'){ pr(g,0,0,PXW,PGY,'#5a3a24'); for(let x=0;x<PXW;x+=36){ pr(g,x,0,32,PGY,'#6b4a30'); pr(g,x+31,0,5,PGY,'#3a2414'); } pr(g,0,120,PXW,14,'#3a2414'); pr(g,0,340,PXW,14,'#3a2414');
    for(let i=0;i<6;i++){ const ph=(t*0.12+i*0.17)%1; pdisk(g,120+i*60+Math.sin(ph*6)*10,500-ph*460,14+ph*20,10+ph*14,`rgba(220,210,200,${0.25*(1-ph)})`); }
    for(let r=0;r<3;r++) for(let k=0;k<5-r;k++){ const x=20+k*46+r*23, y=PGY-50-r*40; prect(g,x,y,44,42,'#d8c49a','#8a6a45'); pline(g,x+6,y+20,x+38,y+20,'#8a6a45'); }
    for(let i=0;i<14;i++){ const ph=(t*0.5+prand(i))%1; pr(g,320+prand(i+5)*200,200+ph*400,3,2,PXP.yerba); } pFloor(g,PGY,'#7a5a3a','#6b4f32',30); return; }
  if(pl==='selva'){ const dark=night; psky(g,0,PGY,dark?'#06140c':'#2f6b3a',dark?'#123a20':'#8fd07a',8); if(dark){ pdisk(g,420,120,26,26,PXP.moon); pStars(g,40,200,t); }
    for(let i=0;i<6;i++){ const x=i*100+20; pr(g,x,0,22,PGY,dark?'#0f2416':'#3a2a1a'); pdisk(g,x+10,40+i*20,70,40,dark?'#123a20':'#2f7a2a'); }
    for(let i=0;i<16;i++){ const x=prand(i)*PXW; pline(g,x,0,x+Math.sin(t+i)*6,180+prand(i+3)*200,dark?'#1f4a28':'#3f9b4a',2); }
    for(let i=0;i<10;i++){ const x=prand(i+20)*PXW, y=500+prand(i+30)*200; pdisk(g,x,y,40,18,dark?'#173f22':'#4f9b36'); pdisk(g,x-8,y-4,22,8,dark?'#24603a':'#86c94a'); }
    if(!dark) for(let i=0;i<4;i++) pline(g,120+i*110,0,60+i*110,PGY,'rgba(255,248,200,0.10)',18);
    if(dark) for(let i=0;i<26;i++){ const ph=(t*0.2+prand(i))%1; if(Math.sin(t*4+i)>0) pr(g,prand(i+1)*PXW+Math.sin(ph*8)*10,300+prand(i+2)*400-ph*40,2,2,'#e8ff7a'); }
    pr(g,0,PGY,PXW,PXH-PGY,dark?'#3a1e12':'#a8432a'); for(let i=0;i<60;i++) pr(g,prand(i)*PXW,PGY+6+prand(i+1)*220,6,2,dark?'#2a140c':'#8a3220'); return; }
  if(pl==='costa'){ const HZ=560, L=PLIGHT[E._light]; const night=!!p.night;
    const bands=night?['#0b1430','#13214a','#1d2f5e','#2a3f70','#3a4f80']:['#173d55','#1f5468','#2f6b75','#6f8a7a','#c98a5a','#ef9a52','#f6b25e','#f8c870'];
    if(!E._pxNear){ const bh=Math.ceil(HZ/bands.length); bands.forEach((c,i)=>pr(g,0,i*bh,PXW,bh+1,c)); }
    if(!night) pSun(g,310,HZ-34,40,'#ef9a52','#fff0b0',4); else { pStars(g,140,HZ-80,t); pSun(g,380,200,22,'#13214a','#f4f0dc',3); }
    for(let i=0;i<5;i++){ const cx=((i*150+t*5)%(PXW+200))-100, cy=90+i*55+(i%2)*20; pcloud(g,cx,cy,110-i*8,night?'#3a4a7a':(i<2?'#d98aa0':'#f0b090')); }
    far(()=>{ let x=-10,i=0; while(x<250){ const w=26+Math.floor(prand(i+3)*18), h=40+Math.floor(prand(i+7)*46); const c=night?'#121a36':'#33425f'; pr(g,x,HZ-h,w,h,c); g.fillStyle=c; g.beginPath(); g.moveTo(x-2,HZ-h); g.lineTo(x+w/2,HZ-h-12); g.lineTo(x+w+2,HZ-h); g.fill();
        for(let wy=HZ-h+8;wy<HZ-6;wy+=12) for(let wx=x+4;wx<x+w-4;wx+=9){ const on=prand(wx*3+wy)>0.45; if(on) pr(g,wx,wy,3,4,Math.sin(t*2+wx+wy)>0.92?'#fff6c0':'#ffc85a'); } x+=w+2; i++; }
      pr(g,120,HZ-150,10,150,night?'#121a36':'#33425f'); g.fillStyle=night?'#121a36':'#33425f'; g.beginPath(); g.moveTo(116,HZ-150); g.lineTo(125,HZ-190); g.lineTo(134,HZ-150); g.fill();
      for(let k=0;k<2;k++){ const bx=((k*260+t*8)%(PXW+80))-40; pr(g,bx,HZ-6,26,4,'#26324a'); pr(g,bx+10,HZ-18,2,12,'#26324a'); } });
    // the sea: bands towards the horizon, moving streaks, the sun's glitter column
    for(let y=HZ;y<PXH;y+=6){ const k=(y-HZ)/(PXH-HZ); pr(g,0,y,PXW,6,pmix(night?'#1d2f5e':'#3f7a86',night?'#081024':'#0f2b3c',Math.pow(k,0.6))); }
    for(let i=0;i<90;i++){ const y=HZ+4+Math.floor(prand(i)*(PXH-HZ)); const k=(y-HZ)/(PXH-HZ); const x=((prand(i+1)*PXW+t*(8+k*30))%(PXW+40))-20; pr(g,x,y,6+k*30,2,night?'#2a3f70':'#5f98a2'); }
    const sx=night?380:310; for(let i=0;i<260;i++){ const y=HZ+2+Math.floor(Math.pow(prand(i+40),1.4)*(PXH-HZ)); const k=(y-HZ)/(PXH-HZ); const w=10+k*120; const x=sx+(prand(i+41)-0.5)*w; if(Math.sin(t*9+i*1.7)>0.15) pr(g,x,y,2+Math.round(k*4),2,night?'#c8d8ff':(k<0.15?'#fff6c8':'#ffd27a')); }
    // pier on the left with posts into the water
    if(p.pier!==false){ for(let x=-10;x<300;x+=22){ pr(g,x,PGY-6,20,10,'#7a5232'); pr(g,x,PGY-6,20,2,'#a07048'); } for(let x=10;x<300;x+=66){ pr(g,x,PGY+4,8,PXH,'#4a3020'); } pr(g,0,PGY+4,300,4,'#3a2414'); }
    // lighthouse on a rock
    if(p.faro!==false){ const X=430, top=250; pdisk(g,X,HZ+8,70,22,'#2a2f3a'); pdisk(g,X-10,HZ+2,50,14,'#3a404c');
      for(let y=top+40;y<HZ;y+=4){ const k=(y-top-40)/(HZ-top-40); const w=Math.round(28+k*20); const band=Math.floor((y-top-40)/36)%2; pr(g,X-w/2,y,w,4,band?'#c8302a':'#f2ece0'); pr(g,X+w/2-6,y,6,4,band?'#8a1e1a':'#c8c2b6'); }
      pr(g,X-26,top+34,52,6,'#2a2f3a'); pr(g,X-16,top+10,32,24,'#2a2f3a'); const on=E._lampOn??1; pr(g,X-12,top+14,24,18,on>0.5?'#fff2a0':'#6a6040'); g.fillStyle='#8a1e1a'; g.beginPath(); g.moveTo(X-20,top+10); g.lineTo(X,top-8); g.lineTo(X+20,top+10); g.fill(); pr(g,X-1,top-14,2,8,'#2a2f3a'); }
    return; }
  if(pl==='playa'){ psky(g,0,470,'#3d8fe0','#bfe8ff',8); pSun(g,100,140,30,'#8ccaf5','#fff2a8'); pcloud(g,(t*6)%640-60,110,60,'#ffffff');
    psky(g,470,PGY-90,'#2a8fd0','#5fc0e8',6); for(let i=0;i<40;i++){ const y=480+prand(i)*150; if(Math.sin(t*3+i)>0.2) pr(g,(prand(i+5)*PXW+t*8)%PXW,y,6,1,'#e6f8ff'); }
    for(let k=0;k<PXW;k+=4){ const y=PGY-90+Math.round(Math.sin(k*0.05+t*2)*3); pr(g,k,y,4,6,'#ffffff'); } pr(g,0,PGY-84,PXW,PXH,PXP.sand); for(let i=0;i<80;i++) pr(g,prand(i)*PXW,PGY-80+prand(i+1)*320,2,1,PXP.sandD); return; }
  if(pl==='ruta'){ pDaySky(g,t,560); pr(g,0,560,PXW,PXH,'#5f9b3a'); for(let r=0;r<5;r++){ const y=570+r*14; for(let x=(r%2)*14;x<PXW;x+=28) pdisk(g,x,y,8+r,5+r,pmix('#2f6b22','#5fae3a',r/5)); }
    g.fillStyle=PXP.road; g.beginPath(); g.moveTo(250,560); g.lineTo(290,560); g.lineTo(PXW+80,PXH); g.lineTo(-80,PXH); g.closePath(); g.fill(); for(let i=0;i<8;i++){ const ph=((i/8)+t*0.4)%1, y=560+ph*ph*400, h=4+ph*30; pr(g,268-ph*4,y,4+ph*6,h,'#ffd84a'); } return; }
  if(pl==='plaza'||pl==='patio'||pl==='calle'){ const LM=PLIGHT[E._light]; if(LM&&LM.lit) night=true; if(LM){ pDaySky(g,t); } else if(night){ psky(g,0,PGY,'#110b2b','#3d2c80',10); pStars(g,120,400,t); pdisk(g,420,140,26,26,PXP.moon); } else pDaySky(g,t);
    if(pl==='patio'){ for(let x=0;x<PXW;x+=24){ pr(g,x,430,20,PGY-430,night?'#4a3424':'#b8814a'); pr(g,x,426,20,6,night?'#5a4030':'#d09a5c'); for(let yy=440;yy<PGY-40;yy+=26) pr(g,x+3+((yy/26)%3),yy,1,8,night?'#3a2618':'#9a6a3a'); } for(let y=PGY-60;y<PGY-20;y+=10) for(let x=((y/10)%2)*14;x<PXW;x+=28) prect(g,x,y,26,9,night?'#5a2a20':'#b5543a'); for(let i=0;i<40;i++){ const vx=20+i*13, vy=440+Math.sin(i*0.7)*30; pdisk(g,vx,vy,5,4,night?'#1f4a28':'#3f9b4a'); if(i%5===0) pdisk(g,vx,vy+8,3,3,'#e5483a'); } for(let i=0;i<9;i++){ const x=30+i*60, y=360+Math.round(Math.sin(i)*8); pline(g,x,y,x+60,360+Math.round(Math.sin(i+1)*8),'#2b2b2b'); pdisk(g,x,y+6,4,5,['#ffd84a','#e5483a','#2f9e44','#2f7fd1'][i%4]); }
      pr(g,380,540,120,90,'#6b6b72'); pr(g,384,530,112,12,'#3a3a40'); for(let k=0;k<4;k++) pr(g,390+k*28,520,4,12,'#2b2b2b'); for(let i=0;i<4;i++){ const ph=(t*0.5+i*0.25)%1; pdisk(g,420+i*20,510-ph*90,6+ph*8,5+ph*6,`rgba(230,230,240,${0.5*(1-ph)})`); }
      pr(g,0,PGY-20,PXW,PXH,night?'#1f4a28':PXP.grass); for(let i=0;i<120;i++) pr(g,prand(i)*PXW,PGY-16+prand(i+1)*240,2,4,night?'#173f22':PXP.grassL); for(let i=0;i<24;i++){ const fx=prand(i+300)*PXW, fy=PGY+prand(i+301)*200; pr(g,fx,fy,3,3,['#ffd84a','#ffffff','#e5483a','#c27ab6'][i%4]); pr(g,fx+1,fy+3,1,3,PXP.grassD); } prect(g,24,PGY-60,34,40,'#c0603a'); pdisk(g,41,PGY-70,26,20,PXP.grassD); pdisk(g,36,PGY-76,14,10,PXP.grassL); return; }
    far(()=>{ let x=-60,i=0; while(x<PXW+60){ const w=60+Math.floor(prand(i+40)*50), h=180+Math.floor(prand(i+80)*160), c=['#e9806a','#f2c66d','#8fc7a0','#9ab6e6','#e7a0c0'][i%5]; prect(g,x,PGY-80-h,w,h,night?pmix(c,'#140c1c',0.6):c); { const LM=PLIGHT[E._light]; if(LM&&!LM.lit){ const left=LM.sun[0]<270; pr(g,left?x+1:x+w-5,PGY-80-h+1,4,h-2,pmix(c,LM.light,0.55)); pr(g,left?x+w-10:x+1,PGY-80-h+1,9,h-2,pmix(c,LM.shade,0.35)); } } pr(g,x,PGY-80-h,w,5,night?pmix(c,'#140c1c',0.45):pmix(c,'#ffffff',0.3)); for(let wy=PGY-70-h;wy<PGY-100;wy+=34) for(let wx=x+10;wx<x+w-16;wx+=24){ const lit=night&&prand(wx+wy)>0.5; if(lit){ pdisk(g,wx+6,wy+9,16,18,E._light==='blue'?'rgba(255,190,90,0.16)':'rgba(255,200,90,0.10)'); pdisk(g,wx+6,wy+9,10,12,E._light==='blue'?'rgba(255,210,120,0.22)':'rgba(255,200,90,0.0)'); } pr(g,wx,wy,12,18,night?(lit?'#ffcf5a':'#2a2050'):'#dff3ff'); if(!night) pr(g,wx,wy,4,18,'#ffffff'); } if(!night) { for(let k=0;k<2;k++){ const by=PGY-80-h+40+k*90; if(by<PGY-150){ pr(g,x+6,by,w-12,4,pmix(c,'#140c1c',0.35)); for(let bx=x+8;bx<x+w-8;bx+=6) pr(g,bx,by-10,1,10,pmix(c,'#140c1c',0.35)); } } if(prand(i+9)>0.5) prect(g,x+w-22,PGY-80-h+60,14,10,'#cfd3da'); } const aw=['#e5483a','#2f9e44','#2f7fd1','#f2a922'][i%4]; for(let ax=x+4;ax<x+w-4;ax+=10) pr(g,ax,PGY-104,10,10,(ax/10)%2?aw:'#ffffff'); pr(g,x+4,PGY-94,w-8,14,night?'#2a2040':'#3a3044'); x+=w+4; i++; } }); { const LM=PLIGHT[E._light]; if(LM){ const hz=g.createLinearGradient(0,PGY-360,0,PGY-80); hz.addColorStop(0,'rgba(0,0,0,0)'); hz.addColorStop(1,LM.haze); g.save(); g.globalAlpha=LM.fog?0.4:0.22; g.fillStyle=hz; g.fillRect(0,PGY-360,PXW,280); g.restore(); if(LM.fog){ for(let k=0;k<3;k++){ const fy=PGY-300+k*70, off=(t*6*(k+1))%PXW; g.fillStyle='rgba(255,240,245,0.18)'; for(let x=-PXW;x<PXW*2;x+=180) pdisk(g,x+off,fy,90,10,'rgba(255,240,245,0.18)'); } } } }
    for(let i=0;i<3;i++) prect(g,150+i*26,PGY-170,22,30,['#ffd84a','#e5483a','#2f9e6e'][i]); pr(g,420,PGY-200,4,170,'#2b2b33'); prect(g,396,PGY-212,52,20,'#2f6fd0','#1b3f8a'); pr(g,402,PGY-204,40,3,'#ffffff'); prect(g,232,PGY-62,26,32,'#2f6b3a'); pTree(g,90,PGY-40,150,night?'#1f4a28':'#3f9b4a'); pTree(g,470,PGY-50,130,night?'#1f4a28':'#4fae3a'); pr(g,300,PGY-200,6,170,'#2b2b33'); if(night){ pdisk(g,303,PGY-206,46,40,'rgba(255,210,122,0.10)'); pdisk(g,303,PGY-206,28,24,'rgba(255,210,122,0.16)'); } pdisk(g,303,PGY-206,12,10,night?'#ffd27a':'#e6e6ec');
    pFloor(g,PGY-30,night?'#4a4458':'#d9cdb8',night?'#3f3a4c':'#c8bba4',30); pr(g,0,PGY-32,PXW,4,night?'#5a546a':'#efe6d4'); { const LM=PLIGHT[E._light]; if(LM){ pr(g,0,PGY+110,PXW,PXH,night?'#2a2440':'#7a7088'); for(let x=0;x<PXW;x+=60) pr(g,x+((t*0)|0),PGY+180,30,4,night?'#5a5070':'#e8e0f0'); pr(g,0,PGY+106,PXW,4,night?'#6a6080':'#c8c0d4');
      if(night){ for(let k=0;k<6;k++){ g.fillStyle=`rgba(255,200,110,${0.32-k*0.045})`; g.fillRect(303-10+k*2-((k*7)%5),PGY+118+k*22,20-k*2,14); } } for(let i=0;i<8;i++) prect(g,10+i*70,PGY-14,26,14,i%2?'#5a8a3a':'#4a7a2a'); for(let i=0;i<8;i++) pdisk(g,23+i*70,PGY-18,10,6,['#ff6a8a','#ffd84a','#ffffff','#c27ab6'][i%4]); } } for(let i=0;i<9;i++){ const cx=prand(i+200)*PXW, cy=PGY+prand(i+201)*200; pline(g,cx,cy,cx+8,cy+5,night?'#35304a':'#b4a68e'); } return; }
  if(pl==='campo'||pl==='yerbal'){ const sunset=pl==='campo'||night; psky(g,0,700,sunset?'#2b1d4f':PXP.skyT,sunset?'#f6a35c':'#c8ecff',12); const mx=sunset?270:420, my=sunset?585:130, mr=sunset?60:28; pSun(g,mx,my,mr,sunset?'#e9806a':'#8ccaf5',sunset?'#ffd27a':'#fff2a8');
    for(let i=0;i<4;i++){ const span=PXW+160, cx=(((i*167+t*(5+i*2))%span)+span)%span-80; pcloud(g,cx,80+i*80,50+i*8,sunset?pmix('#7a3b6e','#f08a5d',i/4):'#ffffff'); }
    for(let r=0;r<6;r++){ const y=618+r*20, s=8+r*5, col=pmix('#1f3b22','#4f9b36',r/6), sh=Math.round(PAR*(1-r/6)); for(let x=-60+(r%2)*s*1.1+sh;x<PXW+60;x+=s*2.3){ pdisk(g,x,y,s,s*0.7,col); pdisk(g,x-s*0.3,y-s*0.3,s*0.35,s*0.2,pmix(col,'#c8f08a',0.25)); } }
    pr(g,0,PGY,PXW,PXH,'#a8432a'); for(let i=0;i<70;i++) pr(g,prand(i)*PXW,PGY+6+prand(i+1)*220,6,2,'#8a3220'); return; }
  // default: night terrace over the city
  psky(g,0,700,'#110b2b','#3d2c80',12); pStars(g,170,580,t); pSun(g,400,190,30,'#2a1f5c','#fff3c4'); pdisk(g,409,183,6,5,'#eadca0'); pdisk(g,389,198,4,4,'#eadca0');
  for(let i=0;i<5;i++){ const span=PXW+160, cx=(((i*167+t*(5+i*2)*(i%2?1:-1))%span)+span)%span-80, cy=70+i*86; pcloud(g,cx,cy,44+i*8,pmix('#2a1f5c','#4a3a8f',i/5)); }
  g.save(); g.translate(PAR,0); let x=-60,i=0; while(x<PXW+60){ const w=24+Math.floor(prand(i+40)*42), h=50+Math.floor(prand(i+80)*130); pr(g,x,640-h,w,h,'#1a1336'); if(prand(i+3)>0.6) pr(g,x+w/2-1,640-h-14,2,14,'#1a1336');
    for(let wy=640-h+8;wy<630;wy+=11) for(let wx=x+4;wx<x+w-5;wx+=8){ if(prand(wx*7+wy*13)>0.6) pr(g,wx,wy,3,4,Math.sin(t*0.9+wx*0.3+wy)>0.985?'#fff2b0':'#ffc85a'); } if(prand(i+11)>0.7){ prect(g,x+4,640-h-16,16,16,'#241a46'); pr(g,x+8,640-h-22,8,6,'#241a46'); } if(prand(i+12)>0.75) pline(g,x+w-6,640-h,x+w-6,640-h-26,'#241a46'); x+=w+3; i++; } g.restore();
  pr(g,0,640,PXW,90,'#1d153d'); pTable(g,PGY); }
// night look for any outdoor place: a dark blue veil, the windows and lamps stay bright
function pxLayer(k){ const key='_px'+k; if(!E[key]){ const w=document.createElement('canvas'); w.width=PXW; w.height=PXH; E[key]=w; } const g=E[key].getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.clearRect(0,0,PXW,PXH); g.imageSmoothingEnabled=false; return g; }
function pNight(g){ g.fillStyle='rgba(20,14,60,0.35)'; g.fillRect(0,0,PXW,PXH); }

// ---- faces, steam, emotes ----
function pface(g,cx,cy,s,face,t,seed=0){ if(face==='none') return; const m=s>=95?2:1, e=2*m, gap=Math.round(s*0.15); cx=Math.round(cx); cy=Math.round(cy); const blink=((t+seed*1.37)%3.4)<0.12||face==='bored'||face==='sleep';
  for(const sd of [-1,1]){ const ex=cx+sd*gap; if(blink){ pr(g,ex-e,cy,2*e,m,PXP.ink); }
    else if(face==='surprised'||face==='outraged'){ pr(g,ex-e,cy-e*1.5,2*e,3*e,PXP.ink); pr(g,ex-e+m,cy-e*1.5+m,m,m,PXP.white); }
    else if(face==='happy'||face==='love'||face==='laugh'||face==='proud'){ pr(g,ex-e,cy-m,m,m,PXP.ink); pr(g,ex-e+m,cy-2*m,2*e-2*m,m,PXP.ink); pr(g,ex+e-m,cy-m,m,m,PXP.ink); }
    else if(face==='disgusted'||face==='pain'){ pline(g,ex-e,cy-e,ex+e-m,cy,PXP.ink,m); pline(g,ex-e,cy+e,ex+e-m,cy,PXP.ink,m); }
    else { pr(g,ex-e,cy-e,2*e,2*e+m,PXP.ink); pr(g,ex-e+m,cy-e+m,m,m,PXP.white); }
    if(face==='angry'||face==='outraged') pline(g,ex-e-m,cy-e*2-(sd>0?0:2*m),ex+e,cy-e*2-(sd>0?2*m:0),PXP.ink,m);
    if(face==='sad'||face==='worried'||face==='confused') pline(g,ex-e,cy-e*2-(sd>0?2*m:0),ex+e,cy-e*2-(sd>0?0:2*m),PXP.ink,m);
    if(face==='love'){ pr(g,ex-e,cy-e-m,m*2,m,'#e5483a'); }
    pr(g,ex-e-m+(sd>0?m:-m),cy+e+m,3*m,m,PXP.blush); }
  const my=cy+Math.round(s*0.12);
  if(face==='sip'){ pr(g,cx,my,m,m,PXP.ink); return; }
  if(face==='surprised'||face==='outraged'){ pr(g,cx-m,my-m,2*m,3*m,'#5a1a22'); return; }
  if(face==='laugh'){ pr(g,cx-3*m,my-m,7*m,m,PXP.ink); pr(g,cx-2*m,my,5*m,2*m,'#c2394f'); return; }
  if(face==='happy'||face==='love'||face==='proud'){ pr(g,cx-2*m,my,5*m,m,PXP.ink); pr(g,cx-m,my+m,3*m,m,'#c2394f'); return; }
  if(face==='sad'||face==='worried'||face==='pain'){ pr(g,cx-2*m,my+m,m,m,PXP.ink); pr(g,cx-m,my,3*m,m,PXP.ink); pr(g,cx+2*m,my+m,m,m,PXP.ink); return; }
  if(face==='disgusted'){ pr(g,cx-2*m,my,5*m,m,PXP.ink); pr(g,cx+m,my+m,2*m,2*m,'#6fc24a'); return; }
  if(face==='confused'){ pr(g,cx-2*m,my+m,2*m,m,PXP.ink); pr(g,cx,my,2*m,m,PXP.ink); return; }
  if(face==='angry'||face==='bored'||face==='neutral'){ pr(g,cx-m,my,3*m,m,PXP.ink); return; }
  pr(g,cx-2*m,my,m,m,PXP.ink); pr(g,cx-m,my+m,3*m,m,PXP.ink); pr(g,cx+2*m,my,m,m,PXP.ink); }
function psteam(g,x,y,n,t,col=PXP.steam){ for(let k=0;k<n;k++) for(let j=0;j<6;j++){ const ph=(t*0.9+k*0.37+j/6)%1; const xx=x+(k-(n-1)/2)*7+Math.round(Math.sin(ph*7+k*2)*3), yy=y-ph*46; g.globalAlpha=Math.max(0,1-ph); pr(g,xx,yy,ph<0.5?3:2,ph<0.5?3:2,col); } g.globalAlpha=1; }
// little pixel signs over a head: ! ? sweat, hearts, anger steam, zzz, music notes
function pemote(g,kind,x,y,t){ const b=Math.round(Math.sin(t*6)*1.5); y+=b;
  if(kind==='!'){ pr(g,x-2,y-18,5,12,'#ffd84a'); pr(g,x-2,y-4,5,4,'#ffd84a'); pr(g,x-3,y-19,7,1,PXP.ink); return; }
  if(kind==='?'){ pr(g,x-4,y-18,9,3,'#ffffff'); pr(g,x+3,y-16,3,6,'#ffffff'); pr(g,x-1,y-11,5,3,'#ffffff'); pr(g,x-1,y-8,3,3,'#ffffff'); pr(g,x-1,y-3,3,3,'#ffffff'); return; }
  if(kind==='sweat'){ pdisk(g,x,y-6,3,4,'#8fdcff'); pr(g,x-1,y-12,2,3,'#8fdcff'); return; }
  if(kind==='heart'){ for(let i=0;i<2;i++){ const ph=(t*0.7+i*0.5)%1, xx=x+(i?10:-10), yy=y-ph*30; g.globalAlpha=1-ph; pr(g,xx-4,yy-3,3,3,'#e5483a'); pr(g,xx+1,yy-3,3,3,'#e5483a'); pr(g,xx-4,yy,8,2,'#e5483a'); pr(g,xx-2,yy+2,4,2,'#e5483a'); } g.globalAlpha=1; return; }
  if(kind==='anger'){ for(let i=0;i<2;i++){ const ph=(t*1.2+i*0.5)%1; g.globalAlpha=1-ph; pdisk(g,x+(i?12:-12),y-ph*24,5,4,'#e8e8f0'); } g.globalAlpha=1; pr(g,x+14,y-14,6,2,'#e5483a'); pr(g,x+16,y-16,2,6,'#e5483a'); return; }
  if(kind==='note'){ const ph=(t*0.6)%1; g.globalAlpha=1-ph; pr(g,x+8,y-14-ph*20,2,10,'#ffffff'); pr(g,x+4,y-6-ph*20,5,4,'#ffffff'); g.globalAlpha=1; return; }
  if(kind==='zzz'){ for(let i=0;i<3;i++){ const ph=(t*0.5+i/3)%1; g.globalAlpha=1-ph; pr(g,x+6+i*5,y-10-ph*26-i*6,5,1,'#ffffff'); pr(g,x+6+i*5,y-6-ph*26-i*6,5,1,'#ffffff'); pline(g,x+10+i*5,y-10-ph*26-i*6,x+6+i*5,y-6-ph*26-i*6,'#ffffff'); } g.globalAlpha=1; } }

// ---- objects (heroes and things in hand); every draw function takes (g,x,y,s,o,t,seed) with (x,y) = middle of the bottom ----
const PMATE={ calabaza:[PXP.gourd,PXP.gourdD,PXP.gourdL], madera:['#9a6a3e','#5a3a1e','#c0905a'], acero:['#b9c0cc','#6c7480','#eef2f8'], imperial:['#3a2a20','#1e140e','#6a4a36'], cuia:['#c49a4a','#7a5a22','#e6c27a'], vidrio:['#9fd8e8','#4f8fa8','#e6f8ff'], ceramica:['#e5483a','#8a2a22','#f58a7a'] };
function pmate(g,x,y,s,o,t,seed){ const ty=o.type||'calabaza', C=PMATE[ty]||PMATE.calabaza; const rx=Math.round(s*(ty==='acero'?0.36:0.42)), ry=Math.round(s*(ty==='acero'?0.44:0.39)), cy=y-ry; pdisk(g,x,y+1,rx*0.95,3,'rgba(10,6,20,0.45)');
  if(ty==='acero'){ pr(g,x-rx,cy-ry,2*rx,2*ry,C[1]); pr(g,x-rx+1,cy-ry,2*rx-3,2*ry-1,C[0]); pr(g,x-rx+3,cy-ry+3,3,2*ry-6,C[2]); }
  else { pdisk(g,x,cy,rx+1,ry+1,POUT); pball(g,x,cy,rx,ry,o.col||C[0],C[1],C[2]); pr(g,x-Math.round(rx*0.5),cy-Math.round(ry*0.55),2,2,'#fff2d8'); }
  if(ty==='imperial'){ pr(g,x-rx*0.8,cy+ry*0.35,rx*1.6,3,PXP.metal); pdisk(g,x,y-2,rx*0.55,3,PXP.metalD); }
  if(o.variant==='con_cinta'){ pr(g,x-rx+1,cy-2,2*rx-2,6,'#e5483a'); pr(g,x-6,cy-5,12,12,'#ffd84a'); }
  if(o.variant==='con_moho'){ for(let k=0;k<14;k++) pdisk(g,x-rx*0.7+prand(k+seed)*rx*1.4,cy-ry*0.5+prand(k+5)*ry*1.2,2+prand(k)*3,2+prand(k)*3,k%2?'#7fbf6a':'#cfe8b0'); }
  if(o.variant==='con_arena'){ for(let k=0;k<30;k++) pr(g,x-rx*0.8+prand(k)*rx*1.6,cy+prand(k+2)*ry*0.9,1,1,PXP.sand); }
  const top=cy-ry, rw=Math.round(rx*1.15);
  if(ty!=='cuia'){ pr(g,x-rw/2,top-3,rw,7,PXP.metalD); pr(g,x-rw/2,top-3,rw,2,PXP.metalL); pr(g,x-rw/2+1,top-1,rw-2,3,PXP.metal); }
  const full=o.variant==='lleno_hasta_arriba', mount=o.variant==='con_montanita'; const yh=full?8:mount?6:4;
  pdisk(g,x,top-yh,rw*0.42,yh,PXP.yerbaD,-1e9,top+1); pdisk(g,x-1,top-yh-1,rw*0.36,yh-1,PXP.yerba,-1e9,top); for(let k=0;k<5;k++) pr(g,x-rw*0.3+prand(k+seed)*rw*0.6,top-yh-2+prand(k+3)*3,1,1,PXP.yerbaL);
  if(mount) pdisk(g,x-rw*0.18,top-yh-3,rw*0.2,5,PXP.yerba,-1e9,top-yh+1);
  const bb={}; if(o.bombilla!==false){ const bx0=x+Math.round(rx*0.12), by0=top-5, bx1=x+Math.round(rx*0.5), by1=top-Math.round(s*0.48); pline(g,bx0,by0,bx1,by1,PXP.metalD,2); pline(g,bx0-1,by0,bx1-1,by1,PXP.metalL,1); pr(g,bx1-5,by1-2,7,3,PXP.metal); pr(g,bx1-5,by1-2,7,1,PXP.metalL); bb.tip=[bx1-4,by1-1]; }
  if(o.face!=='none') pface(g,x,cy+Math.round(ry*0.08),s,o.face||'smile',t,seed); if(o.steam) psteam(g,x-2,top-8,o.steam,t);
  return { open:[x-Math.round(rw*0.18),top-5], head:[x,cy], top:[x,top-s*0.5], ...bb }; }
function ptermoDraw(g,x,y,s,o,t,seed){ const w=Math.round(s*0.34), h=s, l=x-Math.round(w/2); const col=o.col||PXP.termo, cd=pmix(col,'#140c1c',0.4), cl=pmix(col,'#ffffff',0.35); pdisk(g,x,y+1,w*0.6,3,'rgba(10,6,20,0.45)');
  pr(g,l-1,y-h+3,w+2,h-4,POUT); pr(g,l,y-h+4,w,h-6,cd); pr(g,l+1,y-h+4,w-3,h-7,col); pr(g,l+3,y-h+8,3,h-16,cl); pr(g,l+1,y-3,w-2,3,cd);
  pr(g,l+1,y-Math.round(h*0.28),w-2,5,cd); const ch=Math.round(h*0.2); pr(g,l,y-h-ch+6,w,ch,PXP.metalD); pr(g,l+1,y-h-ch+6,w-3,ch-1,PXP.metal); pr(g,l+2,y-h-ch+7,2,ch-3,PXP.metalL);
  pr(g,l-6,y-h-ch+9,7,5,PXP.metalD); pr(g,l-6,y-h-ch+9,7,2,PXP.metalL); pr(g,l+w-1,y-h+12,4,h*0.45,PXP.metalD);
  if(o.variant==='abollado'){ pdisk(g,l+w*0.7,y-h*0.5,4,6,cd); pdisk(g,l+w*0.3,y-h*0.25,3,4,cd); }
  if(o.variant==='con_calcomanias'){ [['#ffd84a',0.3,0.35],['#e5483a',0.65,0.5],['#5fae3a',0.4,0.7],['#ffffff',0.7,0.25]].forEach(([c,a,b],i)=>pdisk(g,l+w*a,y-h*b,4,4,c)); }
  if(o.face!=='none') pface(g,x,y-Math.round(h*0.56),s*0.85,o.face||'smile',t,seed); return { spout:[l-6,y-h-ch+11], head:[x,y-h*0.6] }; }
function ppack(g,x,y,s,o,t,seed){ const w=Math.round(s*0.62), h=s, l=x-Math.round(w/2); const band=o.variant==='brasil'?'#2fbf3a':o.col||PXP.green, body=o.variant==='brasil'?'#e8f7d0':PXP.kraft; pdisk(g,x,y+1,w*0.6,3,'rgba(10,6,20,0.45)'); pr(g,l-1,y-h-1,w+2,h+2,POUT); pr(g,l,y-h,w,h,PXP.kraftD); pr(g,l+1,y-h+1,w-3,h-2,body); pr(g,l+3,y-h+4,3,h-8,'#f8ecd0');
  pr(g,l+2,y-h-8,w-4,10,PXP.kraftD); for(let k=0;k<w-6;k+=4) pr(g,l+3+k,y-h-7,2,8,'#c9a77a');
  pr(g,l+1,y-Math.round(h*0.42),w-3,Math.round(h*0.2),band); pdisk(g,x,y-Math.round(h*0.32),6,4,PXP.yerbaL); pline(g,x-5,y-h*0.32+3,x+5,y-h*0.32-3,band,1);
  if(o.face!=='none') pface(g,x,y-Math.round(h*0.66),s*0.9,o.face||'smile',t,seed); return { head:[x,y-h*0.66] }; }
function ppava(g,x,y,s,o,t,seed){ const rx=Math.round(s*0.45), ry=Math.round(s*0.3), cy=y-ry; const el=o.variant==='electrica'; pdisk(g,x,y+1,rx,3,'rgba(10,6,20,0.45)');
  if(el){ prect(g,x-rx*0.7,y-s*0.8,rx*1.4,s*0.8,'#f4f6fa','#9aa3b4','#ffffff'); pr(g,x+rx*0.7,y-s*0.7,8,s*0.5,'#2b2b33'); pr(g,x-rx*0.7,y-s*0.86,rx*1.4,8,'#2b2b33'); pr(g,x-rx*0.6,y-s*0.3,6,6,Math.sin(t*6)>0?'#e5483a':'#7a2a22'); }
  else { pdisk(g,x,cy,rx,ry,PXP.metalD); pdisk(g,x-1,cy-1,rx-2,ry-2,PXP.metal); pdisk(g,x-rx*0.4,cy-ry*0.4,rx*0.25,ry*0.2,PXP.metalL); pline(g,x-rx+2,cy,x-rx-14,cy-16,PXP.metalD,3); pr(g,x-6,cy-ry-5,12,5,PXP.ink); pline(g,x-rx*0.7,cy-ry,x,cy-ry-s*0.35,PXP.ink,2); pline(g,x,cy-ry-s*0.35,x+rx*0.7,cy-ry,PXP.ink,2); }
  if(o.face!=='none') pface(g,x,el?y-s*0.45:cy+2,s*0.8,o.face||'smile',t,seed);
  if(o.anim==='hierve'||o.anim==='burbujas'||o.steam){ psteam(g,el?x:x-rx-14,el?y-s*0.9:cy-20,o.steam||4,t); if(o.anim==='burbujas') for(let i=0;i<8;i++){ const ph=(t*0.8+i/8)%1; pdisk(g,x-rx*0.5+prand(i)*rx,cy-ph*s*0.8,2+ph*3,2+ph*3,'rgba(230,248,255,0.7)'); } }
  if(o.anim==='silba'||o.variant==='silbando') pemote(g,'note',x-rx-10,cy-30,t); return { head:[x,cy], spout:[x-rx-14,cy-16] }; }
function pbombilla(g,x,y,s,o,t,seed){ const k=o.bkind||(o.kind&&o.kind!=='bombilla'?o.kind:'recta'), h=s; const C=k==='alpaca'?'#e8e2d0':k==='cana'?'#c9a24a':PXP.metal, D=pmix(C,'#140c1c',0.45);
  if(k==='cana'){ pr(g,x-3,y-h,6,h,D); pr(g,x-2,y-h,4,h,C); for(let i=1;i<4;i++) pr(g,x-3,y-h+i*h/4,6,2,D); return {}; }
  if(k==='curva'||k==='pico_loro'){ pline(g,x,y,x,y-h*0.7,D,3); pline(g,x,y-h*0.7,x-h*0.18,y-h*0.92,D,3); pline(g,x+1,y,x+1,y-h*0.7,C,1); } else pline(g,x,y,x,y-h,D,3), pline(g,x+1,y,x+1,y-h,C,1);
  if(k==='paleta'){ pr(g,x-7,y-10,15,12,D); pr(g,x-6,y-9,13,10,C); for(let i=0;i<3;i++) pr(g,x-4+i*4,y-8,2,8,D); }
  else if(k==='resorte'){ for(let i=0;i<5;i++) pr(g,x-5,y-14+i*3,11,2,i%2?D:C); }
  else { pdisk(g,x+1,y-4,6,7,D); pdisk(g,x+1,y-4,5,6,C); for(let i=0;i<4;i++) pr(g,x-2+i*2,y-6+(i%2)*3,1,1,D); }
  pr(g,x-3,y-h-2,8,4,C); pr(g,x-3,y-h-2,8,1,'#ffffff'); return {}; }
function pthing(g,kind,x,y,s,o,t,seed){ // small things: in a hand, on a table, or big as a hero
  const K=kind;
  if(K==='celular'){ prect(g,x-s*0.25,y-s,s*0.5,s,'#2b2f3a','#14161c'); pr(g,x-s*0.2,y-s*0.92,s*0.4,s*0.78,'#4fa3e8'); pr(g,x-s*0.15,y-s*0.85,s*0.2,3,'#ffffff'); pr(g,x-s*0.15,y-s*0.75,s*0.28,3,'#ffffff'); return {}; }
  if(K==='facturas'){ for(let i=0;i<3;i++){ pdisk(g,x-s*0.3+i*s*0.3,y-s*0.18,s*0.22,s*0.14,'#c97a2a'); pdisk(g,x-s*0.3+i*s*0.3,y-s*0.22,s*0.18,s*0.08,'#e8a24a'); } return {}; }
  if(K==='bizcochitos'){ for(let i=0;i<6;i++) pdisk(g,x-s*0.35+(i%3)*s*0.35,y-s*0.1-Math.floor(i/3)*s*0.16,s*0.12,s*0.08,'#e8b45a'); return {}; }
  if(K==='azucarera'){ prect(g,x-s*0.3,y-s*0.6,s*0.6,s*0.6,'#ffffff','#9aa3b4'); pr(g,x-s*0.32,y-s*0.66,s*0.64,6,'#e5483a'); pr(g,x-s*0.1,y-s*0.4,s*0.2,s*0.15,'#e6e6ec'); return {}; }
  if(K==='termometro'){ pr(g,x-4,y-s,8,s,'#ffffff'); pr(g,x-2,y-s*0.95,4,s*0.9,'#e6e6ec'); const lv=o.level??(0.4+0.4*Math.abs(Math.sin(t*0.6))); pr(g,x-2,y-s*0.05-s*0.85*lv,4,s*0.85*lv,'#e5483a'); pdisk(g,x,y,7,7,'#e5483a'); return {}; }
  if(K==='jarra_con_hielo'||K==='jarra'){ pr(g,x-s*0.32,y-s,s*0.64,s,'#bfe8f4'); pr(g,x-s*0.3,y-s*0.6,s*0.6,s*0.6,'#8fdcff'); for(let i=0;i<4;i++) prect(g,x-s*0.25+(i%2)*s*0.24,y-s*0.55+Math.floor(i/2)*s*0.22+Math.round(Math.sin(t*2+i)),s*0.18,s*0.16,'#ffffff','#bfe8f4'); pr(g,x+s*0.32,y-s*0.8,8,s*0.5,'#bfe8f4'); return {}; }
  if(K==='heladerita'){ prect(g,x-s*0.5,y-s*0.6,s,s*0.6,'#2f7fd1'); pr(g,x-s*0.5,y-s*0.64,s,8,'#ffffff'); pr(g,x-s*0.2,y-s*0.74,s*0.4,6,'#ffffff'); return {}; }
  if(K==='heladera'){ prect(g,x-s*0.3,y-s,s*0.6,s,'#eef1f6','#9aa3b4','#ffffff'); pr(g,x-s*0.28,y-s*0.62,s*0.56,2,'#9aa3b4'); pr(g,x+s*0.2,y-s*0.9,4,s*0.2,'#9aa3b4'); pr(g,x+s*0.2,y-s*0.5,4,s*0.25,'#9aa3b4'); if(o.face!=='none'&&o.face) pface(g,x,y-s*0.35,s*0.9,o.face,t,seed); return {}; }
  if(K==='bolsa_nylon_yerba'||K==='bolsa_nylon'){ const w=s*0.66, h=s*0.8, cy=y-h*0.42; pdisk(g,x,y+1,w*0.5,3,'rgba(10,6,20,0.4)'); pdisk(g,x,cy,w*0.5+2,h*0.5+2,POUT); pdisk(g,x,cy,w*0.5,h*0.5,'#e4f4fb'); pdisk(g,x,cy+h*0.06,w*0.44,h*0.42,PXP.yerba,cy-h*0.18,1e9); pdisk(g,x,cy+h*0.06,w*0.44,h*0.42,PXP.yerbaL,cy-h*0.18,cy-h*0.12); for(let i=0;i<34;i++) pr(g,x-w*0.36+prand(i)*w*0.72,cy-h*0.12+prand(i+3)*h*0.48,1,1,i%3?PXP.yerbaD:'#c9b36a');
    pr(g,x-s*0.05,y-h*1.04,s*0.1,s*0.16,POUT); pr(g,x-s*0.035,y-h*1.03,s*0.07,s*0.15,'#e4f4fb'); pdisk(g,x-s*0.1,y-h*1.1,s*0.08+1,s*0.055+1,POUT); pdisk(g,x+s*0.1,y-h*1.1,s*0.08+1,s*0.055+1,POUT); pdisk(g,x-s*0.1,y-h*1.1,s*0.08,s*0.055,'#e4f4fb'); pdisk(g,x+s*0.1,y-h*1.1,s*0.08,s*0.055,'#e4f4fb'); pr(g,x-w*0.33,cy-h*0.3,3,h*0.42,'#ffffff'); pr(g,x-w*0.25,cy-h*0.36,2,h*0.12,'#ffffff'); return {}; }
  if(K==='tacuapi'){ pr(g,x-s*0.22,y-s,s*0.44,s,'#c9a24a'); pr(g,x-s*0.2,y-s,s*0.1,s,'#e6c27a'); for(let i=1;i<3;i++) pr(g,x-s*0.22,y-s+i*s/3,s*0.44,3,'#8a6a22'); pdisk(g,x,y-s,s*0.2,4,PXP.yerba); return {}; }
  if(K==='guampa'){ g.fillStyle='#e8dcc0'; g.beginPath(); g.moveTo(Math.round(x-s*0.25),Math.round(y-s)); g.lineTo(Math.round(x+s*0.25),Math.round(y-s)); g.lineTo(Math.round(x+s*0.05),Math.round(y)); g.lineTo(Math.round(x-s*0.08),Math.round(y)); g.closePath(); g.fill(); pr(g,x-s*0.25,y-s,s*0.5,5,'#8a7a5a'); pdisk(g,x,y-s-2,s*0.2,4,PXP.yerba); return {}; }
  if(K==='hoja_yerba'||K==='hoja'){ pdisk(g,x,y-s*0.5,s*0.28,s*0.5,PXP.yerbaD); pdisk(g,x-1,y-s*0.5,s*0.24,s*0.46,PXP.yerba); pline(g,x,y,x,y-s*0.95,PXP.yerbaD,2); if(o.face) pface(g,x,y-s*0.55,s*0.7,o.face,t,seed); return {}; }
  if(K==='planta_yerba'||K==='rama_yerba'||K==='plantas_yerba'){ const gr=o.anim==='brota'?0.4+0.6*clamp((t-0.3)/1.4):1; pr(g,x-3,y-s*0.5*gr,6,s*0.5*gr,'#6b4a2a'); for(let i=0;i<7;i++){ const a=i*0.9, r=s*0.3*gr; pdisk(g,x+Math.cos(a)*r*0.8,y-s*0.6*gr+Math.sin(a)*r*0.5,s*0.14*gr,s*0.09*gr,i%2?PXP.yerba:PXP.yerbaD); } return {}; }
  if(K==='calabaza_planta'||K==='enredadera'||K==='enredadera_calabazas'){ const gr=o.anim==='crece'?0.3+0.7*clamp((t-0.2)/1.8):1; pline(g,x-s*0.6,y,x-s*0.6,y-s*1.1,'#6b4a2a',3); pline(g,x-s*0.6,y-s*0.9,x+s*0.6,y-s*0.9,'#6b4a2a',3); for(let i=0;i<8;i++) pdisk(g,x-s*0.6+i*s*0.17,y-s*0.95+Math.sin(i)*4,s*0.1,s*0.07,PXP.grass); pline(g,x,y-s*0.9,x,y-s*0.6,'#2f6b22',2); pdisk(g,x,y-s*0.45,s*0.18*gr,s*0.2*gr,'#d8a24a'); pdisk(g,x-3,y-s*0.5,s*0.06*gr,s*0.06*gr,'#f2c66d'); return {}; }
  if(K==='mano_con_polvo'||K==='mano'){ pdisk(g,x,y-s*0.3,s*0.4,s*0.25,PXP.skinD); pdisk(g,x-1,y-s*0.32,s*0.37,s*0.22,PXP.skin); for(let i=0;i<30;i++) pr(g,x-s*0.25+prand(i)*s*0.5,y-s*0.42+prand(i+3)*s*0.18,1,1,i%3?PXP.yerbaL:PXP.yerba); for(let i=0;i<8;i++){ const ph=(t*0.6+i/8)%1; g.globalAlpha=1-ph; pr(g,x-s*0.2+prand(i+9)*s*0.4,y-s*0.5-ph*30,2,2,PXP.yerbaL); } g.globalAlpha=1; return {}; }
  if(K==='olla'){ prect(g,x-s*0.45,y-s*0.5,s*0.9,s*0.5,'#8a8f9a'); pr(g,x-s*0.55,y-s*0.42,s*1.1,4,'#5a5f6a'); psteam(g,x,y-s*0.55,3,t); return {}; }
  if(K==='reloj'||K==='reloj_nueve'||K==='reloj_tarde'||K==='reloj_24h'){ pdisk(g,x,y-s*0.5,s*0.5,s*0.5,'#2b2b33'); pdisk(g,x,y-s*0.5,s*0.44,s*0.44,'#fffaf0'); const a=t*1.2; pline(g,x,y-s*0.5,x+Math.cos(a)*s*0.32,y-s*0.5+Math.sin(a)*s*0.32,PXP.ink,2); pline(g,x,y-s*0.5,x,y-s*0.78,PXP.ink,2); return {}; }
  if(K==='calendario'){ prect(g,x-s*0.4,y-s,s*0.8,s,'#ffffff','#9aa3b4'); pr(g,x-s*0.4,y-s,s*0.8,s*0.22,'#e5483a'); for(let i=0;i<12;i++) pr(g,x-s*0.32+(i%4)*s*0.18,y-s*0.7+Math.floor(i/4)*s*0.18,s*0.1,s*0.1,i===Math.floor(t*2)%12?'#e5483a':'#cfd3da'); return {}; }
  if(K==='auto'||K==='camioneta'||K==='colectivo'||K==='camion'){ const L=K==='colectivo'||K==='camion'?s*2.2:s*1.5, c=K==='colectivo'?'#2f9e6e':K==='camion'?'#f4f6f8':K==='camioneta'?'#e5483a':'#2f7fd1'; const hh=K==='auto'?s*0.45:s*0.7;
    prect(g,x-L/2,y-hh-8,L,hh,c); pr(g,x-L/2+6,y-hh-2,K==='auto'?L*0.5:L-20,hh*0.35,'#bfe8ff'); if(K==='camion') pr(g,x-L/2,y-hh-8,L*0.65,hh*0.8,'#2fbf3a'); for(const wx of [x-L*0.32,x+L*0.32]){ pdisk(g,wx,y-6,9,9,PXP.ink); pdisk(g,wx,y-6,4,4,'#9aa3b4'); } return {}; }
  if(K==='mortero'){ pdisk(g,x,y-s*0.25,s*0.35,s*0.25,'#8a8f9a'); pdisk(g,x,y-s*0.42,s*0.3,5,PXP.yerbaD); pline(g,x+s*0.1,y-s*0.4,x+s*0.35,y-s*0.85,'#6b4a2a',4); return {}; }
  return null; }

// ---- people: round head with face, small body with the flag on the shirt, floating ball hands (no arms, no legs) ----
const PFLAG={ ar:['#74acdf','#ffffff','#74acdf','sun'], uy:['#ffffff','#2f6fd0','#ffffff','sun'], py:['#d52b1e','#ffffff','#0038a8'], br:'br', cl:'cl', de:['#111111','#dd0000','#ffce00'] };
function pflag(g,code,x,y,w,h){ const f=PFLAG[code]; if(!f) return; if(f==='br'){ pr(g,x,y,w,h,'#2f9e44'); g.fillStyle='#ffd84a'; g.beginPath(); g.moveTo(x+w/2,y+1); g.lineTo(x+w-1,y+h/2); g.lineTo(x+w/2,y+h-1); g.lineTo(x+1,y+h/2); g.closePath(); g.fill(); pdisk(g,x+w/2,y+h/2,h*0.22,h*0.22,'#1f3f8f'); return; }
  if(f==='cl'){ pr(g,x,y,w,h/2,'#ffffff'); pr(g,x,y+h/2,w,h/2,'#d52b1e'); pr(g,x,y,w*0.35,h/2,'#0039a6'); pr(g,x+w*0.16,y+h*0.22,2,2,'#ffffff'); return; }
  const sh=Math.floor(h/3); pr(g,x,y,w,sh,f[0]); pr(g,x,y+sh,w,h-2*sh,f[1]); pr(g,x,y+h-sh,w,sh,f[2]); if(f[3]==='sun') pdisk(g,code==='uy'?x+4:x+w/2,y+(code==='uy'?3:h/2),2,2,'#f2c230'); }
const PHAIR={ brown:'#4a2c1a', dark:'#2b1a10', grey:'#c9c2b8', blond:'#c9a24a' };
function pperson(g,x,y,s,q,t,seed,pose){ const hc=q.hairColor||PHAIR.brown, rh=Math.round(s*0.3), sit=q.sit?Math.round(s*0.1):0; y+=sit; const by0=y-Math.round(s*0.42), hx=x+(pose.hx||0), hy=y-Math.round(s*0.7)+(pose.hy||0);
  const shirt=q.shirt||'#e5483a', sd=pmix(shirt,'#3a2a5a',0.22), sl=pmix(shirt,'#ffffff',0.3);
  pdisk(g,x,y+1,s*0.3,4,'rgba(10,6,20,0.45)'); if(q.glow) pdisk(g,x,y-s*0.5,s*0.55,s*0.62,'rgba(234,242,255,0.18)');
  if(q.backpack) prect(g,x+s*0.18,by0+4,s*0.14,s*0.3,q.backpack);
  if(q.hair==='long'||q.hair==='bob') pdisk(g,hx,hy+rh*(q.hair==='long'?0.45:0.2),rh*1.08,rh*(q.hair==='long'?1.25:1.0),hc);
  // body
  const bw=Math.round(s*0.5), bh=Math.round(s*0.42); pdisk(g,x,y-bh*0.5,bw*0.5+1,bh*0.55+1,POUT,y-bh-1,y+1); pball(g,x,y-bh*0.5,bw*0.5,bh*0.55,shirt,sd,sl,y-bh,y); pdisk(g,x,y-bh+2,rh*0.55,4,pmix(sd,'#140c1c',0.25),y-bh,y); pr(g,x-3,y-bh+3,7,3,pmix(shirt,'#ffffff',0.15)); pdisk(g,x,y,bw*0.46,2,pmix(sd,'#140c1c',0.3),y-2,y);
  if(q.apron) pr(g,x-bw*0.3,y-bh*0.62,bw*0.6,bh*0.6,q.apron); if(q.robe){ pr(g,x-bw*0.42,y-bh*0.38,bw*0.84,3,'#d9c08a'); pr(g,x-2,y-bh*0.9,4,14,'#e8d080'); pr(g,x-6,y-bh*0.9+4,12,3,'#e8d080'); }
  if(q.flag) pflag(g,q.flag,x-Math.round(bw*0.2),y-Math.round(bh*0.72),Math.round(bw*0.42),Math.round(bh*0.36));
  if(q.tie){ pr(g,x-2,y-bh,5,bh*0.75,q.tie); pr(g,x-3,y-bh*0.3,7,4,q.tie); }
  if(q.camera){ prect(g,x-8,y-bh*0.6,16,11,'#2b2b33'); pdisk(g,x,y-bh*0.6+5,3,3,'#8fdcff'); }
  if(q.necklace) for(let i=0;i<5;i++) pr(g,x-8+i*4,y-bh+3+Math.abs(i-2),2,2,q.necklace);
  if(q.scarf) pr(g,x-bw*0.36,y-bh-1,bw*0.72,6,q.scarf);
  // head
  pdisk(g,hx-rh+1,hy+2,3,5,PXP.skinD); pdisk(g,hx+rh-1,hy+2,3,5,PXP.skinD);
  pdisk(g,hx,hy,rh+1,rh+1,POUT); pball(g,hx,hy,rh,rh,PXP.skin,PXP.skinD,PXP.skinL);
  if(q.headscarf){ pdisk(g,hx,hy-rh*0.2,rh+2,rh*0.9,q.headscarf,-1e9,hy-rh*0.25); pr(g,hx+rh-2,hy-2,5,10,q.headscarf); }
  else if(q.hair!=='none'){ pdisk(g,hx,hy-rh*0.18,rh+2,rh*0.9,POUT,-1e9,hy-rh*0.4); pball(g,hx,hy-rh*0.18,rh+1,rh*0.88,hc,pmix(hc,'#140c1c',0.2),null,-1e9,hy-rh*0.42);  if(q.hair==='side'){ pdisk(g,hx-rh*0.45,hy-rh*0.45,rh*0.55,rh*0.35,hc); } if(q.hair==='bun') pdisk(g,hx,hy-rh-4,rh*0.36,rh*0.3,hc); if(q.hair==='bob'||q.hair==='long'){ pr(g,hx-rh-1,hy-rh*0.4,4,rh*1.1,hc); pr(g,hx+rh-3,hy-rh*0.4,4,rh*1.1,hc); } for(let k=0;k<4;k++) pr(g,hx-rh*0.55+k*3,hy-rh*0.78+Math.abs(k-1.5)*1.2,2,1,pmix(hc,'#ffffff',0.35)); }
  if(q.band){ pr(g,hx-rh,hy-rh*0.55,rh*2,4,q.band); if(q.feather){ pline(g,hx+rh*0.6,hy-rh*0.6,hx+rh*0.9,hy-rh*1.5,q.feather,3); } }
  const hat=q.hat, hcol=q.hatColor||'#2b2b2b';
  if(hat==='boina'){ pdisk(g,hx,hy-rh*0.7,rh*1.05,rh*0.32,hcol); pr(g,hx-1,hy-rh*1.05,3,4,hcol); }
  if(hat==='cap'){ pdisk(g,hx,hy-rh*0.55,rh*0.98,rh*0.55,hcol,-1e9,hy-rh*0.5); pr(g,hx-rh*1.25,hy-rh*0.58,rh*0.9,4,hcol); }
  if(hat==='hardhat'){ pdisk(g,hx,hy-rh*0.55,rh*1.0,rh*0.6,'#ffd84a',-1e9,hy-rh*0.5); pr(g,hx-rh*1.2,hy-rh*0.58,rh*2.4,4,'#e6b82a'); }
  if(hat==='sombrero'){ pr(g,hx-rh*1.6,hy-rh*0.62,rh*3.2,4,hcol); pdisk(g,hx,hy-rh*0.75,rh*0.75,rh*0.4,hcol,-1e9,hy-rh*0.62); pr(g,hx-rh*0.75,hy-rh*0.75,rh*1.5,3,'#8a5a2a'); }
  if(q.moon){ pdisk(g,hx+rh*1.1,hy-rh*1.3,6,6,PXP.moon); pdisk(g,hx+rh*1.1+3,hy-rh*1.3-2,5,5,'#110b2b'); }
  const face=pose.face||q.face||'smile'; pface(g,hx,hy+Math.round(rh*0.15),rh*3.4,face,t,seed);
  if(q.glasses){ const gp=Math.round(rh*3.4*0.15); for(const sd2 of [-1,1]){ const ex=hx+sd2*gp; g.strokeStyle=PXP.ink; pr(g,ex-6,hy+rh*0.15-6,12,2,PXP.ink); pr(g,ex-6,hy+rh*0.15+5,12,2,PXP.ink); pr(g,ex-6,hy+rh*0.15-6,2,12,PXP.ink); pr(g,ex+4,hy+rh*0.15-6,2,12,PXP.ink); } pr(g,hx-2,hy+rh*0.15-4,4,2,PXP.ink); }
  if(q.shades){ pr(g,hx-rh*0.75,hy+rh*0.02,rh*1.5,7,PXP.ink); }
  if(q.mustache) pr(g,hx-7,hy+rh*0.42,14,3,q.hairColor||PHAIR.dark);
  return { head:[hx,hy], mouth:[hx,hy+Math.round(rh*0.15)+Math.round(rh*3.4*0.12)], rh, body:[x,y-bh*0.5], bw, bh, y }; }
function phand(g,x,y,r){ pdisk(g,x,y,r+1,r+1,POUT); pball(g,x,y,r,r,PXP.skin,PXP.skinD,PXP.skinL); }
// a person with a pose: hands, things in hand, drinking (bombilla on the mouth), pouring (termo slanted, spout over the opening of the mate), passing the mate
function pfigure(g,q,i,u,t,ctx){ const s=q.s||110, x=q.x+(q.dx||0), y=q.y; const seed=i*3+1; const act=q.emoAct; let jump=0, shake=0, face=null;
  if(act==='jump'||act==='cheer'||act==='shock') jump=-Math.round(Math.abs(Math.sin(t*(act==='shock'?14:7)))*(act==='shock'&&t>0.5?0:10));
  if(act==='laugh') jump=-Math.round(Math.abs(Math.sin(t*10))*3); if(act==='no') shake=Math.round(Math.sin(t*14)*3); if(act==='nod') jump=Math.round(Math.abs(Math.sin(t*6))*2);
  if(act==='shock') face='surprised'; if(act==='laugh') face='laugh'; if(act==='cheer') face='happy'; if(act==='no') face=q.face==='happy'?'neutral':q.face||'neutral';
  const drink=q.act==='drink', pour=q.act==='pour';
  const dk=drink?ease(clamp((u-0.08)/0.14))*(1-ease(clamp((u-0.8)/0.14))):0; if(drink) face=dk>0.85?'sip':face;
  const P=pperson(g,x,y+jump,s,q,t,seed,{hx:shake,face}); const hr=Math.max(4,Math.round(s*0.075)); const bx=P.body[0], byc=P.body[1], bw=P.bw;
  let L=[bx-bw*0.55,byc+2], R=[bx+bw*0.55,byc+2]; const g0=q.gest, wob=Math.sin(t*5)*3;
  if(g0==='think') L=[P.head[0]-P.rh*0.5,P.head[1]+P.rh*1.05]; if(g0==='point') R=[bx+bw*1.0,byc-s*0.32]; if(g0==='shrug'){ L=[bx-bw*0.85,byc-s*0.12]; R=[bx+bw*0.85,byc-s*0.12]; }
  if(g0==='talk') R=[bx+bw*0.7,byc-4+wob]; if(g0==='whisper') L=[P.head[0]-P.rh*1.0,P.head[1]+P.rh*0.3]; if(g0==='receive'||g0==='offer') R=[bx+bw*0.95*(q.facing||1),byc-6];
  if(act==='cheer'||act==='wave'){ R=[bx+bw*0.85,byc-s*0.4+(act==='wave'?Math.round(Math.sin(t*10)*3):0)]; if(act==='cheer') L=[bx-bw*0.85,byc-s*0.4]; }
  if(g0==='phone') R=[P.head[0]+P.rh*0.9,P.head[1]+P.rh*0.3];
  const hold=q.hold, ms=Math.round(s*0.3); let mateRef=null;
  const drawMateAt=(hx,hy,o2={})=>pmate(g,hx,hy,ms,{type:q.mate,face:'none',bombilla:true,steam:q.steam,...o2},t,seed);
  if(q.passing){ const pk=q.passing; const from=pk.from, to=pk.to; const k=ease(clamp((u-0.22)/0.4)); const mx=lerp(from[0],to[0],k), my=lerp(from[1],to[1],k)-Math.sin(k*Math.PI)*12; if(i===pk.giver){ R=[bx+bw*0.9*pk.dir,byc-6]; } }
  if(drink){ // the mate stays beside the face, only the bombilla goes from the yerba to the mouth
    const M=P.mouth; const rest=[bx+bw*0.55,byc+ms*0.4+8], up=[M[0]-Math.round(ms*0.42*0.25),M[1]+Math.round(P.rh*0.55)+2*Math.round(ms*0.39)+12]; const mx=Math.round(lerp(rest[0],up[0],dk)), my=Math.round(lerp(rest[1],up[1],dk)); mateRef=drawMateAt(mx,my,{bombilla:false});
    const rxm=Math.round(ms*0.42), top=my-2*Math.round(ms*0.39), base=[mx+Math.round(rxm*0.1),top-5], nat=[mx+Math.round(rxm*0.5)-3,top-Math.round(ms*0.48)], tip=[Math.round(lerp(nat[0],M[0]+2,dk)),Math.round(lerp(nat[1],M[1],dk))];
    pline(g,base[0],base[1],tip[0],tip[1],PXP.metalD,2); pline(g,base[0]-1,base[1],tip[0]-1,tip[1],PXP.metalL,1); pr(g,tip[0]-2,tip[1]-1,4,3,PXP.metal); pr(g,tip[0]-2,tip[1]-1,4,1,PXP.metalL); R=[mx+ms*0.3,my-ms*0.3]; }
  else if(pour){ const mx=bx+bw*0.2, my=byc+ms*0.75; L=[mx-ms*0.4,my-ms*0.35]; mateRef=drawMateAt(mx,my); }
  else if(hold==='mate'||hold==='both'){ if(!(q.passing&&i===q.passing.giver&&u>0.25)) { const hx0=(g0==='offer'||g0==='receive')?R[0]:bx+bw*0.55, hy0=(g0==='offer'||g0==='receive')?R[1]+ms*0.5:byc+ms*0.15; mateRef=drawMateAt(hx0,hy0); R=[hx0+ms*0.3,hy0-ms*0.35]; } }
  if(hold==='both'&&!pour){ ptermoDraw(g,bx-bw*0.62,byc+s*0.24,Math.round(s*0.5),{face:'none'},t,seed); L=[bx-bw*0.62+s*0.08,byc+2]; }
  if(hold==='termo_brazo'){ g.save(); g.translate(bx+bw*0.45,byc+2); g.rotate(-1.2); ptermoDraw(g,0,s*0.12,Math.round(s*0.5),{face:'none'},t,seed); g.restore(); const hx0=bx-bw*0.6; mateRef=drawMateAt(hx0,byc+ms*0.6); L=[hx0-ms*0.3,byc+ms*0.6-ms*0.35]; }
  if(hold==='termo'){ ptermoDraw(g,bx+bw*0.62,byc+s*0.26,Math.round(s*0.52),{face:'none'},t,seed); R=[bx+bw*0.62,byc+4]; }
  if(hold==='yerba'){ ppack(g,bx+bw*0.62,byc+s*0.22,Math.round(s*0.42),{face:'none'},t,seed); R=[bx+bw*0.62+s*0.1,byc]; }
  if(hold==='pava'){ ppava(g,bx+bw*0.7,byc+s*0.2,Math.round(s*0.4),{face:'none',steam:2},t,seed); R=[bx+bw*0.62,byc-s*0.05]; }
  if(hold==='bombilla'){ pbombilla(g,R[0],R[1]+s*0.05,Math.round(s*0.4),{kind:q.item||'recta'},t,seed); }
  if(hold==='item'){ const it=q.item||'celular'; if(g0==='phone'){ pthing(g,'celular',R[0],R[1]+s*0.12,Math.round(s*0.22),{},t,seed); } else pthing(g,it,R[0],R[1]+s*0.16,Math.round(s*0.28),{},t,seed); }
  if(hold==='bolsa_nylon') pthing(g,'bolsa_nylon_yerba',R[0],R[1]+s*0.24,Math.round(s*0.34),{},t,seed);
  if(pour){ const tq={x:bx+bw*1.2,y:byc+s*0.3,s:Math.round(s*0.44),face:'none',tilt:1.0}; const k=clamp((u-0.1)/0.3); pTermoPour(g,tq,k,mateRef.open,t,seed,true); }
  phand(g,L[0],L[1],hr); phand(g,R[0],R[1],hr);
  if(q.emote) pemote(g,q.emote,P.head[0]+P.rh*0.9,P.head[1]-P.rh*1.1,t);
  if(act==='shock') pemote(g,'!',P.head[0],P.head[1]-P.rh*1.3,t); if(act==='sigh') pemote(g,'sweat',P.head[0]+P.rh,P.head[1]-P.rh*0.4,t);
  return { head:P.head, hand:R, mate:mateRef, rh:P.rh }; }
function pTermoPour(g,q,k,target,t,seed,noFace){ const s=q.s||90; const SW=Math.round(s*0.9), SH=Math.round(s*1.5); if(!E._pxs){ E._pxs=document.createElement('canvas'); } const sp=E._pxs; sp.width=SW; sp.height=SH; const sg=sp.getContext('2d'); sg.imageSmoothingEnabled=false;
  const bx=Math.round(SW*0.58), by=SH-6; const r=ptermoDraw(sg,bx,by,s,{...q,face:noFace?'none':(k>0.6?'happy':q.face)},t,seed); const lp=[r.spout[0]-SW/2,r.spout[1]-SH/2];
  const amax=-(q.tilt??1.0), a=Math.round(amax*ease(k)/0.13)*0.13; const ca=Math.cos(a), sa=Math.sin(a);
  const rest=[q.x-bx+SW/2, q.y-by+SH/2]; const want=[target[0]+2-(lp[0]*ca-lp[1]*sa), target[1]-10-(lp[0]*sa+lp[1]*ca)];
  const kk=ease(Math.min(1,k*1.15)); const C=[lerp(rest[0],want[0],kk),lerp(rest[1],want[1],kk)];
  g.save(); g.translate(Math.round(C[0]),Math.round(C[1])); g.rotate(a); g.drawImage(sp,-SW/2,-SH/2); g.restore();
  if(k>0.92){ const tip=[C[0]+lp[0]*ca-lp[1]*sa, C[1]+lp[0]*sa+lp[1]*ca]; const n=Math.max(2,Math.round(target[1]-tip[1]));
    for(let j=0;j<n;j++){ const yy=tip[1]+j, xx=lerp(tip[0],target[0],j/n); pr(g,xx,yy,2,1,((j+Math.floor(t*30))%5)===0?PXP.waterL:PXP.water); }
    psteam(g,target[0],target[1]-4,2,t); }
  return { hand:[C[0]+ (SW*0.1)*ca, C[1]+(SW*0.1)*sa] }; }
// a cut through the mate: yerba levels, powder on top or bottom, the wet side, the water stream
function pmateCut(g,x,y,s,o,t,u){ const rx=Math.round(s*0.45), ry=Math.round(s*0.42), cy=y-ry; pdisk(g,x,cy,rx,ry,PXP.gourdD); pdisk(g,x,cy,rx-5,ry-5,'#3a1a0a'); g.save(); g.beginPath(); g.rect(x-rx,cy-ry-40,2*rx,2*ry+40); g.clip();
  const an=o.anim||''; const lvl=an==='nivel_tres_cuartos'?0.75:an==='lleno_hasta_arriba'?1:0.85; const top=cy+ry-(2*ry)*lvl; pdisk(g,x,cy,rx-6,ry-6,PXP.yerbaD,top,1e9);
  for(let i=0;i<200;i++){ const px=x-rx+prand(i)*2*rx, py=top+prand(i+1)*(cy+ry-top); pr(g,px,py,1,1,i%3?PXP.yerba:PXP.yerbaL); }
  if(an==='corte_polvo_arriba') pdisk(g,x,top+6,rx-8,8,'#c8e68a',top,top+12); if(an==='corte_polvo_abajo') pdisk(g,x,cy+ry-14,rx-10,10,'#c8e68a',cy+ry-22,1e9);
  if(an==='corte_un_costado_mojado'||an==='chorrito_fino'){ const k=clamp(u*1.6); pdisk(g,x-rx*0.45,top+ (cy+ry-top)*0.4,rx*0.4*k,(cy+ry-top)*0.45*k,'#2a5a3a'); }
  if(an==='yerba_se_hincha'){ const k=clamp(u*1.4); pdisk(g,x,top,rx*0.7,6+k*12,PXP.yerba,-1e9,top+2); }
  g.restore(); pr(g,x-rx*0.6,cy-ry-2,rx*1.2,6,PXP.metal);
  if(an==='chorrito_fino'||an==='corte_un_costado_mojado'){ for(let j=0;j<60;j++) pr(g,x-rx*0.45,cy-ry-60+j,2,1,(j+Math.floor(t*30))%5?PXP.water:PXP.waterL); }
  if(an==='clavar_bombilla_pulgar'){ const k=ease(clamp((u-0.15)/0.4)); pline(g,x+rx*0.3,cy-ry-50+k*60,x+rx*0.3,cy+ry*0.4-50+k*60,PXP.metal,3); phand(g,x+rx*0.3,cy-ry-56+k*60,9); } }

// ---- props on the ground (any extra the script names) ----
function pprop(g,kind,x,y,s,t){ const K=kind;
  if(K==='banco'){ pr(g,x-s*0.8,y-s*0.42,s*1.6,8,PXP.woodL); pr(g,x-s*0.8,y-s*0.7,s*1.6,6,PXP.woodL); pr(g,x-s*0.7,y-s*0.42,6,s*0.42,'#2b2b33'); pr(g,x+s*0.65,y-s*0.42,6,s*0.42,'#2b2b33'); return; }
  if(K==='silla'||K==='silla_vacia'){ pr(g,x-s*0.25,y-s*0.45,s*0.5,6,PXP.woodL); pr(g,x+s*0.2,y-s*0.95,6,s*0.55,PXP.woodL); pr(g,x-s*0.22,y-s*0.45,4,s*0.45,PXP.woodD); pr(g,x+s*0.2,y-s*0.45,4,s*0.45,PXP.woodD); return; }
  if(K==='fogata'||K==='fuego'||K==='tambor_fuego'||K==='llamas'){ for(let i=0;i<5;i++) pr(g,x-s*0.4+i*s*0.18,y-8,s*0.16,8,PXP.woodD); for(let i=0;i<10;i++){ const ph=(t*1.4+i/10)%1; pdisk(g,x+Math.sin(i*2+t*4)*s*0.12,y-12-ph*s*0.55,(1-ph)*s*0.16,(1-ph)*s*0.2,ph<0.3?'#ffd84a':ph<0.6?'#ff9a3a':'#e5483a'); } pdisk(g,x,y-10,s*0.5,s*0.18,'rgba(255,170,60,0.15)'); return; }
  if(K==='sombrilla'){ pr(g,x-2,y-s*1.4,4,s*1.4,'#f4f6fa'); for(let i=0;i<6;i++){ pdisk(g,x-s*0.7+i*s*0.28,y-s*1.38,s*0.16,s*0.18,i%2?'#e5483a':'#ffffff',-1e9,y-s*1.38); } pdisk(g,x,y-s*1.4,s*0.82,s*0.3,'#e5483a',-1e9,y-s*1.4); return; }
  if(K==='reposera'){ pline(g,x-s*0.5,y,x+s*0.3,y-s*0.6,'#f4f6fa',3); pline(g,x-s*0.4,y-s*0.2,x+s*0.4,y-s*0.2,'#2f7fd1',8); return; }
  if(K==='mesa'||K==='mesa_cocina'||K==='mesa_ratona'||K==='mantel'){ prect(g,x-s*0.9,y-s*0.5,s*1.8,10,K==='mantel'?'#e5483a':PXP.woodL); pr(g,x-s*0.8,y-s*0.5,6,s*0.5,PXP.woodD); pr(g,x+s*0.75,y-s*0.5,6,s*0.5,PXP.woodD); if(K==='mantel') for(let i=0;i<10;i++) pr(g,x-s*0.9+i*s*0.18,y-s*0.5,s*0.09,10,'#ffffff'); return; }
  if(K==='pileta_lona'||K==='pileta_lona_llena_de_mate'||K==='banera'||K==='banera_llena_de_mate'||K==='pileta'){ const tub=K.startsWith('banera'); const W2=s*(tub?1.3:1.8), H2=s*(tub?0.55:0.45); prect(g,x-W2/2,y-H2,W2,H2,tub?'#ffffff':'#2f7fd1',tub?'#9aa3b4':'#1b4f8a'); const fill=K.includes('mate')?PXP.yerba:'#8fdcff'; pr(g,x-W2/2+6,y-H2+4,W2-12,10,fill); for(let i=0;i<10;i++) pr(g,x-W2/2+8+prand(i)*(W2-16),y-H2+4+Math.round(Math.sin(t*3+i)),3,2,K.includes('mate')?PXP.yerbaL:'#ffffff'); if(K.includes('mate')) psteam(g,x,y-H2,4,t); return; }
  if(K==='palomas'){ for(let i=0;i<4;i++){ const hop=Math.abs(Math.sin(t*5+i*2))>0.9?-3:0; const px=x-s*0.6+i*s*0.4; pdisk(g,px,y-6+hop,7,5,'#9aa3b4'); pdisk(g,px+6,y-11+hop,4,4,'#8a92a4'); pr(g,px+9,y-11+hop,3,1,'#f2a922'); } return; }
  if(K==='perro'||K==='gato'){ const cat=K==='gato', c=cat?'#f2a922':'#a5683a'; pdisk(g,x,y-s*0.25,s*0.32,s*0.2,c); pdisk(g,x+s*0.32,y-s*0.45,s*0.18,s*0.16,c); pr(g,x+s*0.24,y-s*0.62,5,8,pmix(c,'#140c1c',0.3)); pr(g,x+s*0.38,y-s*0.62,5,8,pmix(c,'#140c1c',0.3)); pr(g,x-s*0.25,y-s*0.1,5,s*0.1,c); pr(g,x+s*0.2,y-s*0.1,5,s*0.1,c); pline(g,x-s*0.32,y-s*0.3,x-s*0.5,y-s*0.5+Math.round(Math.sin(t*8)*3),c,3); pface(g,x+s*0.34,y-s*0.45,s*0.5,'happy',t,7); return; }
  if(K==='choza'){ pr(g,x-s*0.6,y-s*0.7,s*1.2,s*0.7,'#b5713a'); for(let i=0;i<6;i++) pr(g,x-s*0.6+i*s*0.2,y-s*0.7,3,s*0.7,'#8a5a2a'); g.fillStyle='#c9a24a'; g.beginPath(); g.moveTo(Math.round(x-s*0.85),Math.round(y-s*0.68)); g.lineTo(Math.round(x),Math.round(y-s*1.3)); g.lineTo(Math.round(x+s*0.85),Math.round(y-s*0.68)); g.closePath(); g.fill(); pr(g,x-s*0.15,y-s*0.42,s*0.3,s*0.42,'#3a2414'); return; }
  if(K==='yaguarete'){ pdisk(g,x,y-s*0.3,s*0.45,s*0.22,'#e6a43a'); pdisk(g,x+s*0.45,y-s*0.5,s*0.22,s*0.2,'#e6a43a'); for(let i=0;i<12;i++) pdisk(g,x-s*0.35+prand(i)*s*0.8,y-s*0.42+prand(i+2)*s*0.24,2,2,'#3a2414'); for(const lx of [-0.3,-0.1,0.15,0.3]) pr(g,x+s*lx,y-s*0.15,6,s*0.15,'#e6a43a'); pface(g,x+s*0.47,y-s*0.5,s*0.6,'neutral',t,9); return; }
  if(K==='puesto'||K==='puesto_mercado'){ pr(g,x-s*0.8,y-s*0.6,s*1.6,s*0.6,PXP.woodL); for(let k=0;k<8;k++) pr(g,x-s*0.9+k*s*0.225,y-s*1.25,s*0.225,s*0.2,k%2?'#e5483a':'#ffffff'); pr(g,x-s*0.82,y-s*1.05,4,s*0.45,PXP.woodD); pr(g,x+s*0.78,y-s*1.05,4,s*0.45,PXP.woodD); for(let k=0;k<4;k++) pdisk(g,x-s*0.5+k*s*0.33,y-s*0.64,s*0.12,s*0.08,['#5fae3a','#a6dc5c','#2f6b22','#c8e68a'][k]); return; }
  if(K==='bolsas'||K==='bolsas_arpillera_apiladas'){ for(let r=0;r<2;r++) for(let k=0;k<3-r;k++){ const bx=x-s*0.5+k*s*0.36+r*s*0.18, by=y-r*s*0.3; prect(g,bx,by-s*0.3,s*0.34,s*0.3,'#d8c49a','#8a6a45'); } return; }
  if(K==='canilla'||K==='pileta_cocina'){ prect(g,x-s*0.5,y-s*0.3,s,s*0.3,'#eef1f6','#9aa3b4'); pr(g,x-3,y-s*0.7,6,s*0.4,'#9aa3b4'); pr(g,x-3,y-s*0.7,s*0.25,6,'#9aa3b4'); for(let j=0;j<16;j++) if((j+Math.floor(t*20))%4) pr(g,x+s*0.2,y-s*0.64+j*2,2,1,'#8fdcff'); return; }
  if(K==='tacho'){ prect(g,x-s*0.25,y-s*0.6,s*0.5,s*0.6,'#4a4a52'); pr(g,x-s*0.3,y-s*0.64,s*0.6,6,'#3a3a40'); return; }
  if(K==='sillon'||K==='sofa'){ prect(g,x-s,y-s*0.6,s*2,s*0.6,'#9a4f8e'); prect(g,x-s,y-s*0.9,s*2,s*0.35,'#8a4380'); return; }
  if(K==='luciernagas'){ for(let i=0;i<14;i++) if(Math.sin(t*4+i*2)>0) pr(g,x-s+prand(i)*s*2,y-s*1.5+prand(i+1)*s+Math.sin(t+i)*5,2,2,'#e8ff7a'); return; }
  if(K==='cartel'||K==='cartel_misiones'){ pr(g,x-3,y-s*1.1,6,s*1.1,'#6b4a2a'); prect(g,x-s*0.6,y-s*1.4,s*1.2,s*0.4,'#2f9e6e','#1f6b4a'); return; }
  if(K==='molino'){ pr(g,x-4,y-s*1.6,8,s*1.6,'#9aa3b4'); const a=t*2; for(let i=0;i<4;i++){ const aa=a+i*Math.PI/2; pline(g,x,y-s*1.6,x+Math.cos(aa)*s*0.5,y-s*1.6+Math.sin(aa)*s*0.5,'#e6e6ec',3); } return; }
  if(K==='humo'){ for(let i=0;i<6;i++){ const ph=(t*0.2+i/6)%1; pdisk(g,x+Math.sin(ph*6)*20,y-ph*s*3,10+ph*30,8+ph*20,`rgba(220,210,200,${0.3*(1-ph)})`); } return; }
  if(K==='hojas_volando'||K==='yerba_volando'||K==='viento'){ for(let i=0;i<20;i++){ const ph=(t*0.5+prand(i))%1; pr(g,x-s*1.5+ph*s*3,y-s*1.5+prand(i+4)*s*1.2+Math.sin(ph*12+i)*8,3,2,i%2?PXP.yerba:PXP.yerbaL); } return; }
  const th=pthing(g,K,x,y,s*0.7,{},t,11); if(th) return;
  if(K==='pava'||K==='pava_humeante'||K==='pava_silbando'||K==='pava_electrica') { ppava(g,x,y,s*0.7,{face:'smile',steam:K==='pava'?0:3,variant:K==='pava_electrica'?'electrica':K==='pava_silbando'?'silbando':null},t,5); return; }
  if(K.startsWith('mate')) { pmate(g,x,y,s*0.6,{face:'smile',steam:K.includes('humeante')?3:0,variant:K.includes('rebalsado')?'lleno_hasta_arriba':null},t,5); return; }
  if(K==='paquete_yerba'||K==='yerba_usada') { ppack(g,x,y,s*0.6,{face:'smile'},t,5); return; } }

// light pass on the world canvas: warm key light from the top left, cool shadows at the bottom right, light rays by day, pools of lamp light at night, a dark frame
function plightMood(g,L,t){ const W0=PXW,H0=PXH; g.save(); const [sx,sy]=L.sun;
  if(E._light==='blue'){ g.globalCompositeOperation='multiply'; g.fillStyle='rgba(90,90,190,1)'; g.globalAlpha=0.45; g.fillRect(0,0,W0,H0); g.globalAlpha=1; g.globalCompositeOperation='screen'; for(const [lx,ly,r] of [[303,524,170],[90,PGY-60,120],[470,PGY-60,120]]){ const gr=g.createRadialGradient(lx,ly,6,lx,ly,r); gr.addColorStop(0,'rgba(255,190,100,0.55)'); gr.addColorStop(1,'rgba(255,190,100,0)'); g.fillStyle=gr; g.fillRect(lx-r,ly-r,2*r,2*r); } }
  else { g.globalCompositeOperation='multiply'; let gr=g.createLinearGradient(sx,sy,W0,H0); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(1,L.shade); g.globalAlpha=0.32; g.fillStyle=gr; g.fillRect(0,0,W0,H0); g.globalAlpha=1;
    g.globalCompositeOperation='screen'; gr=g.createRadialGradient(sx,sy,10,sx,sy,620); gr.addColorStop(0,L.light); gr.addColorStop(0.35,L.light+'88'); gr.addColorStop(1,L.light+'00'); g.globalAlpha=0.55; g.fillStyle=gr; g.fillRect(0,0,W0,H0); g.globalAlpha=1;
    for(let i=0;i<6;i++){ const a=-0.15+i*0.22+Math.sin(t*0.3+i)*0.02, len=1100; g.fillStyle=L.light+'14'; g.beginPath(); g.moveTo(sx,sy); g.lineTo(sx+Math.cos(a)*len,sy+Math.sin(a)*len); g.lineTo(sx+Math.cos(a+0.07)*len,sy+Math.sin(a+0.07)*len); g.closePath(); g.fill(); } }
  g.globalCompositeOperation='multiply'; const v=g.createRadialGradient(270,560,280,270,560,660); v.addColorStop(0,'rgba(255,255,255,1)'); v.addColorStop(1,'rgba(60,40,110,1)'); g.globalAlpha=0.35; g.fillStyle=v; g.fillRect(0,0,W0,H0); g.restore(); }
// long shadows of the figures away from the sun, and a rim of light on the sun side (scene light on the figures)
function pshadows(g,cast,L){ if(!L||!L.len) return; const [sx]=L.sun; const dir=sx<270?1:-1; g.save(); g.fillStyle='rgba(40,20,80,0.32)'; cast.forEach(q=>{ const s0=q.s||110, len=s0*L.len; g.beginPath(); g.moveTo(q.x-s0*0.25,q.y); g.lineTo(q.x+s0*0.25,q.y); g.lineTo(q.x+s0*0.25+dir*len,q.y+12); g.lineTo(q.x-s0*0.1+dir*len,q.y+14); g.closePath(); g.fill(); }); g.restore(); }
function prim(g,q,ref,L){ if(!L||!ref||!ref.head) return; const [sx,sy]=L.sun; const col=E._light==='blue'?'#ffd28a':L.light; const rings=[[ref.head[0],ref.head[1],ref.rh||(q.s||110)*0.3]]; if(q.kind==='person') rings.push([q.x,q.y-(q.s||110)*0.21,(q.s||110)*0.25]);
  g.save(); g.globalAlpha=E._light==='blue'?0.5:0.75; g.fillStyle=col; for(const [cx,cy,r] of rings){ const base=Math.atan2(sy-cy,sx-cx); for(let a=-0.9;a<=0.9;a+=0.05){ const an=base+a; g.fillRect(Math.round(cx+Math.cos(an)*(r-1)),Math.round(cy+Math.sin(an)*(r-1)),2,2); } } g.restore(); }
function plight(g,place,night,t){ const LM=PLIGHT[E._light]; if(LM&&['plaza','patio','calle','yerbal','campo','playa','ruta','mercado'].includes(place)) return plightMood(g,LM,t); const W0=PXW,H0=PXH; const ind=['cocina','living','oficina','bano','super','galpon'].includes(place); const day=!night&&!['noche','titulo','macro','poros'].includes(place);
  g.save();
  if(day&&!ind){ g.globalCompositeOperation='soft-light'; let gr=g.createRadialGradient(60,60,20,60,60,760); gr.addColorStop(0,place==='campo'?'rgba(255,170,90,0.7)':'rgba(255,226,160,0.5)'); gr.addColorStop(1,'rgba(255,236,170,0)'); g.fillStyle=gr; g.fillRect(0,0,W0,H0);
    g.globalCompositeOperation='screen'; for(let i=0;i<4;i++){ const o=((t*6+i*140)%700)-120; g.fillStyle='rgba(255,246,210,0.06)'; g.beginPath(); g.moveTo(o,0); g.lineTo(o+40+i*10,0); g.lineTo(o+260+i*30,H0); g.lineTo(o+150,H0); g.closePath(); g.fill(); }
    gr=g.createLinearGradient(0,PGY-260,0,PGY); gr.addColorStop(0,'rgba(220,235,255,0)'); gr.addColorStop(1,'rgba(220,235,255,0.16)'); g.fillStyle=gr; g.fillRect(0,PGY-260,W0,260);
    g.globalCompositeOperation='multiply'; gr=g.createLinearGradient(0,0,W0,H0); gr.addColorStop(0.45,'rgba(255,255,255,1)'); gr.addColorStop(1,'rgba(150,150,215,1)'); g.fillStyle=gr; g.fillRect(0,0,W0,H0); }
  if(ind){ g.globalCompositeOperation='screen'; const gr=g.createRadialGradient(270,380,30,270,420,420); gr.addColorStop(0,night?'rgba(255,200,110,0.30)':'rgba(255,244,214,0.30)'); gr.addColorStop(1,'rgba(255,244,214,0)'); g.fillStyle=gr; g.fillRect(0,0,W0,H0); }
  if(night){ if(!['noche','selva'].includes(place)){ g.globalCompositeOperation='multiply'; g.fillStyle='rgba(150,140,210,0.4)'; g.fillRect(0,0,W0,H0); } g.globalCompositeOperation='screen'; for(const [lx,ly,r] of (place==='plaza'||place==='calle'?[[303,524,150]]:place==='noche'?[[270,640,240]]:place==='cocina'||place==='living'?[[270,190,300]]:[[270,560,220]])){ const gr=g.createRadialGradient(lx,ly,8,lx,ly,r); gr.addColorStop(0,'rgba(255,190,100,0.42)'); gr.addColorStop(1,'rgba(255,190,100,0)'); g.fillStyle=gr; g.fillRect(lx-r,ly-r,2*r,2*r); } }
  g.globalCompositeOperation='multiply'; const v=g.createRadialGradient(270,560,260,270,560,640); v.addColorStop(0,'rgba(255,255,255,1)'); v.addColorStop(1,'rgba(70,50,110,1)'); g.globalAlpha=0.3; g.fillStyle=v; g.fillRect(0,0,W0,H0);
  g.restore(); }
// foreground close to the camera: it moves more than the scene (depth); kept to the edges and darker
function pfore(g,place,night,t){ const FG=-Math.round((E._par||0)*0.45), sh=night?'#120a24':null; g.save(); g.translate(FG,0); const sway=Math.round(Math.sin(t*1.3)*2);
  const leaf=(x,y,r,c)=>{ pdisk(g,x,y,r,r*0.55,sh||pmix(c,'#140c1c',0.45)); pdisk(g,x-2,y-2,r*0.8,r*0.4,sh||c); };
  if(['plaza','patio','calle','yerbal'].includes(place)){ for(let i=0;i<7;i++) leaf(500+sway+Math.cos(i)*40,40+i*18,26-i,'#3f9b4a'); pline(g,PXW+20,0,430+sway,120,sh||'#3a2414',4); for(let i=0;i<6;i++) leaf(-10+i*22,PXH-30-Math.abs(i-2)*12,22,'#2f7a2a'); }
  else if(place==='playa'){ for(let i=0;i<9;i++) pline(g,10+i*7,PXH,30+i*5+sway,PXH-80-prand(i)*60,sh||'#c9a24a',2); for(let i=0;i<9;i++) pline(g,PXW-10-i*7,PXH,PXW-30-i*5+sway,PXH-80-prand(i+9)*60,sh||'#c9a24a',2); }
  else if(place==='selva'||place==='campo'){ for(let i=0;i<5;i++){ leaf(-6+sway,200+i*90,40,'#2f7a2a'); leaf(PXW+6-sway,250+i*90,40,'#2f7a2a'); } }
  else if(['cocina','living','oficina'].includes(place)){ prect(g,-10,PXH-70,PXW+20,90,sh||'#5a3420','#2a160c'); pr(g,0,PXH-70,PXW,4,sh||'#8a5634'); }
  else if(place==='noche'){ for(let x=-20;x<PXW+20;x+=26) pr(g,x,PXH-110,5,110,'#100820'); pr(g,-20,PXH-114,PXW+40,7,'#100820'); }
  g.restore(); }
function pparticles(g,place,night,t){ const outdoor=['plaza','patio','calle','playa','ruta','campo','yerbal','selva','noche'].includes(place);
  if(night&&outdoor){ for(let i=0;i<22;i++){ const ph=(t*0.12+prand(i+70))%1; if(Math.sin(t*3+i*1.7)<-0.2) continue; const x=prand(i+71)*PXW+Math.sin(t*0.8+i)*14, y=PGY-40-prand(i+72)*360-ph*30; pr(g,x,y,2,2,'#f4ff8a'); pr(g,x-1,y,4,2,'rgba(244,255,138,0.25)'); } return; }
  if((place==='patio'||place==='plaza'||place==='yerbal')&&!night){ for(let i=0;i<10;i++){ const ph=(t*0.18+prand(i+30))%1; const x=prand(i+31)*PXW+Math.sin(ph*10+i)*22, y=ph*PGY; pr(g,x,y,3,2,i%2?'#86c94a':'#e6a43a'); } }
  if(['cocina','living','oficina','galpon','super'].includes(place)){ for(let i=0;i<26;i++){ const ph=(t*0.05+prand(i+50))%1; const x=prand(i+51)*PXW+Math.sin(t*0.6+i)*8, y=180+prand(i+52)*480-ph*40; if(Math.sin(t*2+i)>0.3) pr(g,x,y,1,1,'rgba(255,248,220,0.9)'); } }
  if(place==='playa'){ for(let i=0;i<12;i++){ const ph=(t*0.4+prand(i+90))%1; pr(g,prand(i+91)*PXW+ph*40,PGY-70+prand(i+92)*40,2,1,'rgba(255,255,255,0.8)'); } } }
function psparkle(g,x,y,t,seed){ const ph=(t*1.3+prand(seed)*3)%1.6; if(ph>1) return; const r=Math.round(Math.sin(ph*Math.PI)*4); if(r<1) return; pr(g,x-r,y,2*r+1,1,'#fff6c8'); pr(g,x,y-r,1,2*r+1,'#fff6c8'); pr(g,x,y,1,1,'#ffffff'); }
function pmosaic(k){ if(k<=1) return; const w=Math.ceil(PXW/k), h=Math.ceil(PXH/k); if(!E._pxmo) E._pxmo=document.createElement('canvas'); const m=E._pxmo; m.width=w; m.height=h; const mg=m.getContext('2d'); mg.imageSmoothingEnabled=false; mg.drawImage(E._pxw,0,0,w,h); const g=E._pxw.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(m,0,0,w,h,0,0,w*k,h*k); }
// a pixel box with stepped corners (buttons, banners, panels)
function pxBox(c,x,y,w,h,fill,border,u=6){ x=Math.round(x); y=Math.round(y); w=Math.round(w); h=Math.round(h); if(border){ c.fillStyle=border; c.fillRect(x-u,y,w+2*u,h); c.fillRect(x,y-u,w,h+2*u); } c.fillStyle=fill; c.fillRect(x,y+u,w,h-2*u); c.fillRect(x+u,y,w-2*u,h); }
// boards drawn as pixel panels: big rows instead of small cards
function pxBoard(c,b,u,t){ return branded(c,()=>pxBoard0(c,b,u,t)); }
function pxBoard0(c,b,u,t){ const k=b.kind, acc=E.accent, ink='#140c1c', W2=W/2; const appear=(i,n)=>clamp((u-0.04-i*Math.min(0.14,0.5/Math.max(1,n)))/0.06);
  if(k==='cards'||k==='checklist'){ const it=k==='cards'?(b.items||[]):(b.rows||[]).map(r=>({title:r.text,ok:r.ok})); const n=it.length, rh=Math.min(190,900/Math.max(1,n)), y0=880-n*rh/2;
    it.forEach((q,i)=>{ const a=appear(i,n); if(a<=0) return; const y=y0+i*rh, x=100, w=W-230, h=rh-28, dx=Math.round((1-easeOut(a))*-60); pxBox(c,x+dx,y,w,h,'#fff6e0',ink,8);
      const bs=h-28; const badge=q.ok===false?'#e5483a':q.ok===true?'#2f9e44':acc; pxBox(c,x+dx+20,y+14,bs,bs,badge,null,6); ptext(c,q.ok===false?'✗':q.ok===true?'✓':String(q.n??i+1),x+dx+20+bs/2,y+14+bs/2,Math.round(bs*0.6),q.ok==null?ink:'#ffffff');
      c.save(); c.font='700 '+Math.round(h*0.38)+'px "Pixelify Sans"'; c.textAlign='left'; c.textBaseline='middle'; let fs=Math.round(h*0.38); const tx=String(q.title||'').toUpperCase(); while(c.measureText(tx).width>w-bs-80&&fs>26){ fs-=2; c.font='700 '+fs+'px "Pixelify Sans"'; } c.fillStyle=ink; c.fillText(tx,x+dx+bs+48,y+h*(q.sub?0.38:0.5)); if(q.sub){ c.font='700 '+Math.round(h*0.22)+'px "Pixelify Sans"'; c.fillStyle='#8a6a45'; c.fillText(String(q.sub).toUpperCase(),x+dx+bs+48,y+h*0.72); } c.restore(); }); return true; }
  if(k==='timeline'){ const it=b.items||[], n=it.length, top=640, step=Math.min(300,900/Math.max(1,n)); const prog=clamp((u-0.03)/0.5); c.fillStyle='#fff6e0'; c.fillRect(W2-6,top,12,Math.round(step*(n-1)*prog)+4);
    it.forEach((q,i)=>{ if(prog*(n-1)+0.01<i) return; const y=top+i*step; pxBox(c,W2-30,y-30,60,60,acc,ink,6); const left=i%2===0; const lx=left?W2-230:W2+230; ptext(c,String(q.label||'').toUpperCase(),lx,y-22,82,acc,400); ptext(c,String(q.text||'').toUpperCase(),lx,y+50,54,'#fffaf0',400); }); return true; }
  if(k==='dots'){ const total=b.total||100, cols=b.cols||10, on=b.on||0, rows=Math.ceil(total/cols), cell=Math.min(62,760/cols, 640/Math.ceil(total/cols)), x0=W2-10-cols*cell/2, y0=480; const lit=Math.round(on*clamp((u-0.08)/0.45));
    for(let i=0;i<total;i++){ const x=x0+(i%cols)*cell, y=y0+Math.floor(i/cols)*cell; pxBox(c,x+4,y+4,cell-8,cell-8,i<lit?acc:'rgba(255,255,255,0.18)',null,4); }
    ptext(c,b.label||(lit+' / '+total),W2,y0+rows*cell+90,110,acc,900); if(b.sub) ptext(c,String(b.sub).toUpperCase(),W2,y0+rows*cell+180,50,'#fffaf0',900); return true; }
  if(k==='poll'){ const op=b.options||[]; ptext(c,String(b.question||''),W2-10,480,70,'#fffaf0',800); op.forEach((o,i)=>{ const a=appear(i,op.length); if(a<=0) return; const y=580+i*138; const hot=i===0&&u>0.6; pxBox(c,140,y,W-310,112,hot?acc:'#fff6e0',ink,8); pxBox(c,176,y+20,72,72,'#2f7fd1',null,6); ptext(c,'ABCD'[i]||'',212,y+56,52,'#ffffff'); c.save(); c.font='700 60px "Pixelify Sans"'; c.textAlign='left'; c.textBaseline='middle'; let fs=60; while(c.measureText(o).width>W-300-170&&fs>28){ fs-=2; c.font='700 '+fs+'px "Pixelify Sans"'; } c.fillStyle=ink; c.fillText(o,280,y+58); c.restore(); }); return true; }
  return false; }
function drawPix(c,p,u,t,sh){ const gA=pxWorld(); let g=gA; const place=p.place||'noche'; E._u=u; E._light=p.light||E.tl?.style?.light||null;
  const cm=p.cam||{}; const csp=cm.sp??0.55, cq=clamp(u/csp); const ck=cm.snap!=null?easeOut(clamp((u-cm.snap)/0.08)):(cq<0.5?4*cq*cq*cq:1-Math.pow(-2*cq+2,3)/2); E._par=0; const layered=!['titulo','macro','poros','mapa'].includes(place); const nightOn=p.night&&!['noche','selva','macro','poros','cocina','living','oficina','bano','super','galpon'].includes(place); const nightL=!!p.night||place==='noche';
  pxPlace(gA,place,t,p); if(nightOn) pNight(gA);
  if(layered){ if(!['titulo','macro','poros'].includes(place)) plight(gA,place,nightL,t);
    g=pxLayer('n'); E._pxNear=true; try{ pxPlace(g,place,t,p); } finally{ E._pxNear=false; } if(nightOn){ g.save(); g.globalCompositeOperation='source-atop'; pNight(g); g.restore(); }
    const pre=pxLayer('t'); pre.drawImage(E._pxn,0,0); plight(g,place,nightL,t); g.save(); g.globalCompositeOperation='destination-in'; g.drawImage(E._pxt,0,0); g.restore();
    // far layer = full picture minus the near pass; the holes are filled from the neighbours (sideways, then downwards)
    const F=pxLayer('f'); F.drawImage(E._pxw,0,0); F.globalCompositeOperation='destination-out'; F.drawImage(E._pxn,0,0); F.globalCompositeOperation='destination-over'; { const HZ0=place==='costa'||place==='ruta'?560:place==='playa'?470:PGY-80; for(const dy of [3,10,24]) F.drawImage(E._pxn,0,HZ0+dy,PXW,3,0,HZ0,PXW,PXH-HZ0); }
    for(const d of [4,-4,10,-10,22,-22,46,-46,90,-90]) F.drawImage(E._pxf,d,0); for(const d of [6,14,30,60,120,240]) F.drawImage(E._pxf,0,d); F.globalCompositeOperation='source-over'; }
  (p.props||[]).forEach((pp,i)=>{ const q=typeof pp==='string'?{type:pp}:pp; const side=i%2?1:-1; pprop(g,q.type,q.x??(side>0?470-Math.floor(i/2)*40:70+Math.floor(i/2)*40),q.y??PGY+6,q.s??90,t); });
  if(layered) pparticles(g,place,nightL,t); else { pparticles(g,place,nightL,t); if(!['titulo','macro','poros','mapa'].includes(place)) plight(g,place,nightL,t); }
  const cast=p.cast||[]; const refs=[]; const LMs=PLIGHT[E._light]&&['plaza','patio','calle','yerbal','campo','playa','ruta','mercado'].includes(place)?PLIGHT[E._light]:null; pshadows(g,cast,LMs);
  /* no disk behind objects: it read as a stain (review 2026-11-23) */ // soft light behind the object, no hard ring (user 2026-11-20)
  const order=cast.map((q,i)=>i).sort((a,b)=>cast[a].y-cast[b].y);
  let pourK=-1; if(p.pour){ const [a0,a1]=p.pour.at||[0.12,0.45]; pourK=clamp((u-a0)/(a1-a0)); }
  for(const i of order){ const q=cast[i]; if(p.pour&&i===p.pour.from) continue; const pop=q.delay?clamp((t-q.delay-0.02)/0.18):1; if(pop<=0) continue;
    if(q.kind==='person'){ refs[i]=pfigure(g,q,i,u,t); continue; }
    const bob=(q.bob!==false&&Math.sin(t*3.2+i*1.9)>0.55)?-1:0; const ss=Math.round((q.s||90)*(pop<1?Math.min(1.15,0.4+pop*0.75):1));
    if(q.kind==='cut'){ pmateCut(g,q.x,q.y,ss,q,t,u); continue; }
    const f=q.kind==='mate'?pmate:q.kind==='termo'?ptermoDraw:q.kind==='yerba'?ppack:q.kind==='pava'?ppava:q.kind==='bombilla'?pbombilla:null;
    if(f) refs[i]=f(g,q.x,q.y+bob,ss,q,t,i*3+1); else if(q.kind==='bombillas'){ const ks=q.kinds||['recta','curva','pico_loro','resorte','paleta','cana']; ks.forEach((k,j)=>pbombilla(g,q.x-(ks.length-1)*16+j*32,q.y+bob,ss,{kind:k},t,j)); } else { if(!pthing(g,q.kind,q.x,q.y+bob,ss,q,t,i*3+1)) pprop(g,q.kind,q.x,q.y,ss,t); } }
  // the mate goes from hand to hand
  if(p.pass){ const [a,b]=p.pass; const A=refs[a], B=refs[b]; if(A&&B){ const k=ease(clamp((u-0.25)/0.35)); const fx=A.hand[0], fy=A.hand[1]+14, tx=B.hand[0], ty=B.hand[1]+14; if(k<1) pmate(g,lerp(fx,tx,k),lerp(fy,ty,k)-Math.sin(k*Math.PI)*14,Math.round((cast[a].s||110)*0.3),{face:'none'},t,3); else pmate(g,tx,ty,Math.round((cast[b].s||110)*0.3),{face:'none'},t,3); } }
  if(p.pour){ const q=cast[p.pour.from], m=refs[p.pour.to]; if(q&&m&&m.open) pTermoPour(g,q,pourK,m.open,t,p.pour.from*3+1); }
  if(p.emote){ const r=refs[p.emote.who||0]; if(r) pemote(g,p.emote.kind,r.head[0]+(r.rh||20),r.head[1]-(r.rh||20)*1.2,t); }
  cast.forEach((q,i)=>{ if(q.kind==='person'||!q.glow) return; const S=q.s||120; for(let k=0;k<6;k++) psparkle(g,q.x+Math.cos(k*1.05+0.4)*S*0.78,q.y-S*0.5+Math.sin(k*1.05+0.4)*S*0.7,t,k+i*7); });
  const gF=pxLayer('g'); if(!['titulo','macro','poros','mapa'].includes(place)){ pfore(gF,place,nightL,t); }
  const TR=Math.floor(((sh&&sh.start)||0)*7.31)%4, tk=clamp(t/0.2); const trS=TR===3&&tk<1?Math.round((1-easeOut(tk))*80/4)*4:0;
  cast.forEach((q,i)=>{ if(q.kind==='person'||!q.glow||t>0.45) return; const S=q.s||120, k=t/0.45; for(let a=0;a<16;a++){ const an=a/16*Math.PI*2, r=S*(0.35+k*0.9); if((a+Math.floor(t*20))%2) continue; pr(g,q.x+Math.cos(an)*r,q.y-S*0.5+Math.sin(an)*r,3,3,a%3?'#fff6c8':E.accent); } });
  cast.forEach((q,i)=>{ if(q.kind!=='person'||!(q.emoAct==='cheer'||q.emoAct==='jump')) return; for(let k=0;k<24;k++){ const ph=(t*0.6+prand(k+i*30))%1; pr(g,q.x-q.s*0.6+prand(k+i*31)*q.s*1.2+Math.sin(ph*9+k)*6,q.y-q.s*1.3+ph*q.s*1.1,3,2,['#ffd84a','#e5483a','#2f9e44','#2f7fd1','#ffffff'][k%5]); } });
  const k=ck; const z=lerp(cm.z0??1,cm.z1??1.12,k)*(1+0.05*Math.max(0,u-csp)); const cFrom=place==='mapa'&&cm.from&&F2MAP.c[cm.from]?(pts=>[40+pts.reduce((a,q)=>a+q[0],0)/pts.length*460,90+pts.reduce((a,q)=>a+q[1],0)/pts.length*780])(F2MAP.c[cm.from]):null; const c0=cFrom||cm.c0||[270,560], c1=cm.c1||c0; let cx=lerp(c0[0],c1[0],k), cy=lerp(c0[1],c1[1],k);
  const vw=Math.min(PXW,(W/4)/z), vh=Math.min(PXH,(H/4)/z); cx=clamp(cx,vw/2,PXW-vw/2); cy=clamp(cy,vh/2,PXH-vh/2); const pxs=W/vw; const shock=cast.some(q=>q.emoAct==='shock'||q.emoAct==='angry')&&t<0.5?Math.round(Math.sin(t*60)*2*(1-t/0.5)):0; const sx=Math.round((cx-vw/2)*4)/4+shock, sy=Math.round((cy-vh/2)*4)/4;
  // put the layers together: far moves and zooms about half as much, the front about one and a half times
  const LT={}; const HZ=place==='costa'||place==='ruta'?560:place==='playa'?470:PGY-80;
  const nearT=(()=>{ const lvw=Math.min(PXW,(W/4)/z), lvh=Math.min(PXH,(H/4)/z); const lx=clamp(cx,lvw/2,PXW-lvw/2), ly=clamp(cy,lvh/2,PXH-lvh/2); return { ox:lx-lvw/2, oy:ly-lvh/2, lvw, lvh, sc:W/lvw }; })();
  const lay=(cv,f,zf,cl)=>{ let T; if(f===1) T=nearT;
    else if(f<1){ const zz=Math.max(0.45,1+(z-1)*zf)*(1+(cm.dz||0)*ck); const lvw=Math.min(PXW,(W/4)/zz), lvh=Math.min(PXH,(H/4)/zz), sc=W/lvw;
      const ax=(cx-nearT.ox)*nearT.sc, fx=270+(cx-270)*f; const yS=(HZ-nearT.oy)*nearT.sc; T={ ox:clamp(fx-ax/sc,0,PXW-lvw), oy:clamp(HZ-yS/sc,0,PXH-lvh), lvw, lvh, sc }; }
    else { const zz=Math.max(0.45,1+(z-1)*zf); const lvw=(W/4)/zz, lvh=(H/4)/zz; const ax=(cx-nearT.ox)*nearT.sc, ay=(cy-nearT.oy)*nearT.sc; T={ ox:270+(cx-270)*f-ax/(W/lvw), oy:560+(cy-560)*f-ay/(W/lvw), lvw, lvh, sc:W/lvw }; }
    const ox=Math.round(T.ox*4)/4+shock-trS, oy=Math.round(T.oy*4)/4; LT[f]={ox,oy,sc:T.sc}; c.drawImage(cv,ox,oy,T.lvw,T.lvh,0,0,W,H); };
  c.save(); c.imageSmoothingEnabled=false; c.fillStyle='#1a1238'; c.fillRect(0,0,W,H);
  if(layered){ lay(E._pxf,0.45,0.4,true); lay(E._pxn,1,1,true); } else c.drawImage(E._pxw,sx-trS,sy,vw,vh,0,0,W,H); lay(E._pxg,1.5,1.45,false);
  if(p.fx&&layered){ const FX=p.fx; if(!E._pxL){ E._pxL=document.createElement('canvas'); E._pxL.width=W/4; E._pxL.height=H/4; } const lg=E._pxL.getContext('2d'); lg.setTransform(1,0,0,1,0,0); lg.clearRect(0,0,W/4,H/4); lg.imageSmoothingEnabled=false;
    const toL=(f,wx,wy)=>{ const T=LT[f]||LT[1]; return [(wx-T.ox)*T.sc/4,(wy-T.oy)*T.sc/4]; };
    const RS=FX.rays==='sun'?(PLIGHT[E._light]&&PLIGHT[E._light].sun&&!PLIGHT[E._light].lit?PLIGHT[E._light].sun:null):FX.rays;
    if(RS){ const [sx2,sy2]=toL(0.45,RS[0],RS[1]); for(let i=0;i<9;i++){ const a=Math.PI*0.5+(i-4)*0.16+Math.sin(t*0.6+i)*0.02, a2=a+0.05+((i*7)%3)*0.02; const L2=700; lg.fillStyle='rgba(255,225,150,'+(0.07+0.05*Math.sin(t*1.3+i*2))+')'; lg.beginPath(); lg.moveTo(sx2,sy2); lg.lineTo(sx2+Math.cos(a)*L2,sy2+Math.sin(a)*L2); lg.lineTo(sx2+Math.cos(a2)*L2,sy2+Math.sin(a2)*L2); lg.closePath(); lg.fill(); }
      for(let r=60;r>=12;r-=12){ lg.fillStyle='rgba(255,220,140,0.06)'; lg.beginPath(); lg.arc(Math.round(sx2),Math.round(sy2),r,0,7); lg.fill(); } }
    if(FX.lamp){ const on=clamp((u-(FX.lamp.on??-1))/0.05); E._lampOn=on; if(on>0){ const [lx2,ly2]=toL(1,FX.lamp.x,FX.lamp.y); const fl=Math.max(0,1-(u-FX.lamp.on)*sh.dur/0.5);
        for(let r=40;r>=6;r-=6){ lg.fillStyle='rgba(255,240,170,'+(0.07*on+0.12*fl)+')'; lg.beginPath(); lg.arc(Math.round(lx2),Math.round(ly2),r,0,7); lg.fill(); }
        if(FX.lamp.beam!==false){ const ang=(FX.lamp.a0??Math.PI)+Math.sin(t*0.9)*1.1; for(const w of [0.18,0.1]){ lg.fillStyle='rgba(255,245,190,'+(0.24*on)+')'; lg.beginPath(); lg.moveTo(lx2,ly2); lg.lineTo(lx2+Math.cos(ang-w)*420,ly2+Math.sin(ang-w)*420); lg.lineTo(lx2+Math.cos(ang+w)*420,ly2+Math.sin(ang+w)*420); lg.closePath(); lg.fill(); } }
        if(fl>0){ lg.fillStyle='rgba(255,250,220,'+(0.5*fl)+')'; lg.fillRect(0,0,W/4,H/4); } } else E._lampOn=0; }
    if(FX.glow) FX.glow.forEach(q=>{ const [gx,gy]=toL(q.f??1,q.x,q.y); const pul=0.8+0.2*Math.sin(t*(q.flick?14:2)+gx); for(let r=q.r||24;r>=4;r-=4){ lg.fillStyle='rgba('+(q.rgb||'255,200,120')+','+(0.06*pul)+')'; lg.beginPath(); lg.arc(Math.round(gx),Math.round(gy),r,0,7); lg.fill(); } });
    c.save(); c.imageSmoothingEnabled=false; c.globalCompositeOperation='screen'; c.drawImage(E._pxL,0,0,W,H); c.restore(); }
  if(trS){ c.fillStyle='#1a1238'; c.fillRect(0,0,trS*pxs,H); }
  if(tk<1){ if(TR===0){ const b=Math.max(1,Math.round((1+Math.round((1-tk)*7))*pxs)); if(b>2){ if(!E._pxmo2) E._pxmo2=document.createElement('canvas'); const m=E._pxmo2; m.width=Math.ceil(W/b); m.height=Math.ceil(H/b); const mg=m.getContext('2d'); mg.imageSmoothingEnabled=false; mg.drawImage(c.canvas,0,0,m.width,m.height); c.drawImage(m,0,0,m.width,m.height,0,0,m.width*b,m.height*b); } }
    else if(TR===1){ const edge=Math.round(easeOut(tk)*(W+480))-240; for(let y=0;y<H;y+=48){ const off=((y/48)%3)*48; c.fillStyle='#1a1238'; c.fillRect(edge+off,y,W,48); c.fillStyle=E.accent; c.fillRect(edge+off,y,24,48); } }
    else if(TR===2){ const r=Math.round(easeOut(tk)*2480/32)*32; c.fillStyle='#1a1238'; c.beginPath(); c.rect(0,0,W,H); for(let a=0;a<64;a++){ const an=a/64*Math.PI*2; const x=W/2+Math.round(Math.cos(an)*r/32)*32, y=H*0.54+Math.round(Math.sin(an)*r/32)*32; a?c.lineTo(x,y):c.moveTo(x,y); } c.closePath(); c.fill('evenodd'); } }
  c.restore();
  if(cm.snap!=null){ const d=u-cm.snap; const dur=sh?.dur||3; const dt=d*dur; if(dt>=0&&dt<0.22){ const a=1-dt/0.22; c.fillStyle=`rgba(255,250,235,${0.55*a*a})`; c.fillRect(0,0,W,H); c.fillStyle=`rgba(255,255,255,${0.8*a})`; for(let i=0;i<26;i++){ const an=i/26*Math.PI*2+prand(i)*0.2, r0=380+prand(i+3)*120, r1=r0+160+prand(i+5)*160; for(let r=r0;r<r1;r+=24){ c.fillRect(Math.round(W/2+Math.cos(an)*r/12)*12,Math.round(H*0.42+Math.sin(an)*r/12)*12,12,12); } } } }
  const toS=(wx,wy)=>[(wx-sx)*pxs,(wy-sy)*pxs];
  if(p.dim){ c.fillStyle=`rgba(14,10,30,${p.dim})`; c.fillRect(0,0,W,H); }
  (p.tags||[]).forEach((tg,i)=>{ const a=clamp((u-(tg.u??0.15))/0.06); if(a<=0) return; let [X,Y]=tg.screen?[tg.x,tg.y]:toS(tg.x,tg.y); const sz=tg.size||50, mw=SAFE.right-SAFE.left-40; c.save(); c.font='700 '+sz+'px "Pixelify Sans"'; const tw=Math.min(mw,c.measureText(tg.text).width); c.restore(); X=clamp(X,SAFE.left+tw/2+10,SAFE.right-tw/2-10); Y=clamp(Y,SAFE.top+50,SAFE.bottom-50); ptext(c,tg.text,X,Y,sz,tg.color||'#fffaf0',mw); /* labels stay inside the safe zone (asked 2026-11-16, found again 11-24) */ });
  if(p.big){ const b=p.big, a=clamp(u/0.06); if(a>0){ const sz=b.size||(String(b.text).length>10?110:String(b.text).length>6?150:200); ptext(c,b.text,W/2,b.y||(WIDE?H*0.42:900),Math.round(sz*(a<1?0.6+0.4*a:1)),b.color||E.accent,860); if(b.sub) ptext(c,b.sub,W/2,(b.y||(WIDE?H*0.42:900))+sz*0.62+30,54,'#fffaf0',900); } }
  if(p.count){ const ct=p.count, kk=clamp((u-(ct.u0??0.1))/((ct.u1??0.6)-(ct.u0??0.1))); const v=Math.round(lerp(ct.from??0,ct.to,1-Math.pow(1-kk,3))); if(u>=(ct.u0??0.1)-0.05) ptext(c,(ct.prefix||'')+v+(ct.suffix||''),W/2-10,Math.min(ct.y||1300,1330),ct.size||170,ct.color||E.accent,800); if(ct.sub) ptext(c,ct.sub,W/2-10,Math.min(ct.y||1300,1330)+(ct.size||170)*0.72,54,'#fffaf0',800); }
  if(p.vs){ ptext(c,'VS',W/2,p.vs.y||980,120,E.accent); }
  if(p.map){ pxMap(c,p.map,u,t); }
  if(p.board){ const b=p.board, a=easeOut(clamp(u*12)); c.save(); c.globalAlpha=a; if(!['cards','checklist','timeline','dots','poll'].includes(b.kind)){ const y0=520, h=980; pxBox(c,60,y0,W-120,h,'rgba(20,12,40,0.9)','#fffaf0',8); const bs0=b.scale??E.tl?.style?.boardScale??1; c.translate(W/2,H*0.5); c.scale(bs0,bs0); c.translate(-W/2,-H*0.5); } if(!pxBoard(c,b,u,t)) drawBoard(c,b,u,t); c.restore(); }
}
// a pixel map of South America: the countries of the script light up one after the other
function pxMap(c,m,u,t){ const LW=180, LH=240; if(!E._pxm){ E._pxm=document.createElement('canvas'); E._pxm.width=LW; E._pxm.height=LH; } const g=E._pxm.getContext('2d'); g.clearRect(0,0,LW,LH); g.imageSmoothingEnabled=false;
  const X=x=>Math.round(10+x*160), Y=y=>Math.round(10+y*220); const poly=(pts,col)=>{ g.fillStyle=col; g.beginPath(); pts.forEach((q,i)=>i?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1]))); g.closePath(); g.fill(); };
  const cs=m.countries||[]; Object.entries(F2MAP.rings).forEach(([k,rs])=>{ const on=cs.indexOf(k); const lit=on>=0&&u>0.1+on*0.18; rs.forEach(r=>poly(r,lit?(Math.sin(t*6)>0?'#ffd84a':'#ffb347'):(on>=0?'#4f9b36':'#3f7f2a'))); });
  const d=g.getImageData(0,0,LW,LH); for(let i=3;i<d.data.length;i+=4) d.data[i]=d.data[i]>110?255:0; g.putImageData(d,0,0);
  c.save(); c.imageSmoothingEnabled=false; const S=4; c.drawImage(E._pxm,W/2-10-LW*S/2,380,LW*S,LH*S); c.restore(); if(m.text) ptext(c,m.text,W/2-10,1360,86,E.accent,800); if(m.sub) ptext(c,m.sub,W/2-10,1440,48,'#fffaf0',800); }
function ptext(c,txt,x,y,size,col,maxW){ c.save(); c.font='700 '+size+'px "Pixelify Sans"'; if(maxW){ const w=c.measureText(txt).width; if(w>maxW){ size=Math.floor(size*maxW/w); c.font='700 '+size+'px "Pixelify Sans"'; } } c.textAlign='center'; c.textBaseline='middle'; const o=Math.max(4,Math.round(size/11)); c.fillStyle='#140c1c'; for(const [dx,dy] of [[o,o],[-o/2,0],[o/2,0],[0,-o/2],[0,o/2],[o,0],[0,o],[o/2,o]]) c.fillText(txt,Math.round(x+dx),Math.round(y+dy)); c.fillStyle=col; c.fillText(txt,Math.round(x),Math.round(y)); c.restore(); }
T.pix=(p={})=>{ const s=new THREE.Scene(); const cam=newCam(40); const cues=[]; (p.cast||[]).forEach((q,i)=>cues.push({u:0.02+(q.delay||0)*0.2+i*0.03,type:'blip',n:i})); if(p.pour) cues.push({u:(p.pour.at||[0.12,0.45])[1],type:'swish'}); if(p.pass) cues.push({u:0.3,type:'swish'}); if(p.cam&&p.cam.snap!=null) cues.push({u:p.cam.snap,type:'pop'}); if(p.big||p.board) cues.push({u:0.05,type:'pop'});
  return { scene:s, camera:cam, aperture:0, maxblur:0, no3d:true, cues, update(){ return 5; }, overlay:(c,u,t,sh)=>drawPix(c,p,u,t,sh) }; };

// ---------------- low-poly kit (reference styles "24h", "diorama", "POV") ----------------
const fm=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:o.r??0.85,metalness:o.m??0,flatShading:o.flat??true,emissive:o.e||'#000000',emissiveIntensity:o.ei??1,transparent:o.op!=null,opacity:o.op??1});
function bx(w,h,d,m){ return mesh(new THREE.BoxGeometry(w,h,d),typeof m==='string'?fm(m):m); }
function lpMate(s=1,o={}){ const g=new THREE.Group(); const b=put(g,mesh(new THREE.IcosahedronGeometry(0.5,1),fm(o.color||'#9a5a2c',{flat:!o.smooth})),0,0.45,0); b.scale.set(1,0.92,1);
  put(g,mesh(new THREE.CylinderGeometry(0.3,0.33,0.09,o.smooth?24:8),fm('#c9ced4',{m:0.4,r:0.4,flat:!o.smooth})),0,0.88,0); put(g,mesh(new THREE.CylinderGeometry(0.27,0.27,0.02,o.smooth?24:8),fm('#5f9a2e',{flat:!o.smooth})),0,0.925,0);
  const bb=put(g,mesh(new THREE.CylinderGeometry(0.03,0.03,0.85,6),fm('#d6dbe0',{m:0.5,r:0.35})),0.12,1.2,0); bb.rotation.z=-0.28; g.scale.setScalar(s); return g; }
function lpTermo(s=1,c='#2c6e9e',smooth=false){ const g=new THREE.Group(); const sg=smooth?24:8; put(g,mesh(new THREE.CylinderGeometry(0.22,0.22,1.1,sg),fm(c,{r:0.5,flat:!smooth})),0,0.55,0); put(g,mesh(new THREE.CylinderGeometry(0.17,0.2,0.22,sg),fm('#23272e',{flat:!smooth})),0,1.21,0); const sp=put(g,bx(0.08,0.06,0.2,'#23272e'),0,1.22,0.2); g.scale.setScalar(s); return g; }
function lpPava(s=1){ const g=new THREE.Group(); put(g,mesh(new THREE.CylinderGeometry(0.3,0.38,0.45,8),fm('#b8bec6',{m:0.5,r:0.35})),0,0.23,0); put(g,mesh(new THREE.CylinderGeometry(0.05,0.08,0.4,6),fm('#b8bec6',{m:0.5})),0.38,0.4,0).rotation.z=-0.9; const h=put(g,mesh(new THREE.TorusGeometry(0.2,0.03,4,8,Math.PI),fm('#2a2a2a')),0,0.5,0); g.scale.setScalar(s); return g; }
function lpTree(s=1,c='#3f8a3a'){ const g=new THREE.Group(); put(g,bx(0.16,0.5,0.16,'#6b4428'),0,0.25,0); put(g,mesh(new THREE.ConeGeometry(0.62,1.5,6),fm(c)),0,1.15,0); g.scale.setScalar(s); return g; }
function lpHouse(w,h,d,wall,roof){ const g=new THREE.Group(); put(g,bx(w,h,d,wall),0,h/2,0); const r=put(g,mesh(new THREE.ConeGeometry(Math.max(w,d)*0.74,h*0.55,4),fm(roof)),0,h+h*0.27,0); r.rotation.y=Math.PI/4; r.scale.z=d/w;
  for(const x of [-w*0.25,w*0.25]) put(g,bx(w*0.18,h*0.22,0.02,fm('#ffe2a8',{e:'#ffcf7a',ei:0.35})),x,h*0.6,d/2+0.01); put(g,bx(w*0.2,h*0.4,0.02,'#5a3a22'),0,h*0.2,d/2+0.01); return g; }
// blocky character (box head, mustache) like the "24h" and POV references
function makeBlocky(o={}){ const g=new THREE.Group(); const skin=fm(o.skin||'#c98a5e'), shirt=fm(o.shirt||'#2a5bd7'), pants=fm(o.pants||'#1d2433'), hair=fm(o.hair||'#2b1d16'), dark=fm('#141414');
  const legs=[]; for(const sx of [-1,1]){ const lp=put(g,new THREE.Group(),sx*0.11,0.86,0); put(lp,bx(0.17,0.8,0.2,o.dress?skin:pants),0,-0.4,0); put(lp,bx(0.19,0.1,0.3,dark),0,-0.83,0.04); legs.push(lp); }
  const torso=put(g,new THREE.Group(),0,0.86,0); put(torso,bx(0.5,0.64,0.28,shirt),0,0.32,0);
  if(o.dress) put(torso,mesh(new THREE.CylinderGeometry(0.26,0.42,0.6,6),shirt),0,-0.18,0);
  if(o.vest){ put(torso,bx(0.52,0.52,0.3,'#ff7a1a'),0,0.3,0); for(const y of [0.18,0.36]) put(torso,bx(0.53,0.05,0.31,fm('#e8f0f0')),0,y,0); }
  const head=put(torso,new THREE.Group(),0,0.66,0); put(head,bx(0.12,0.08,0.12,skin),0,0.02,0); put(head,bx(0.38,0.42,0.36,skin),0,0.27,0);
  if(!o.bald){ put(head,bx(0.4,0.13,0.38,hair),0,0.49,-0.01); put(head,bx(0.4,0.32,0.08,hair),0,0.34,-0.16); if(o.longHair){ put(head,bx(0.42,0.6,0.1,hair),0,0.16,-0.17); for(const sx of [-1,1]) put(head,bx(0.06,0.42,0.3,hair),sx*0.21,0.24,-0.02); } }
  for(const sx of [-1,1]){ put(head,bx(0.06,0.07,0.02,dark),sx*0.09,0.32,0.185); if(o.brows!==false) put(head,bx(0.09,0.025,0.02,hair),sx*0.09,0.385,0.185); }
  put(head,bx(0.07,0.1,0.08,fm(f2shade(o.skin||'#c98a5e',-0.08))),0,0.25,0.2); if(o.mustache!==false&&!o.longHair) put(head,bx(0.2,0.05,0.04,hair),0,0.18,0.19);
  if(o.hat==='hardhat'){ put(head,mesh(new THREE.SphereGeometry(0.25,8,4,0,Math.PI*2,0,Math.PI/2),fm('#ffc21a',{r:0.4})),0,0.48,0); put(head,mesh(new THREE.CylinderGeometry(0.3,0.3,0.03,10),fm('#ffc21a',{r:0.4})),0,0.48,0.03); }
  if(o.hat==='fedora'){ put(head,mesh(new THREE.CylinderGeometry(0.33,0.33,0.03,10),dark),0,0.53,0); put(head,mesh(new THREE.CylinderGeometry(0.19,0.22,0.24,10),dark),0,0.66,0); }
  const arms=[]; for(const sx of [-1,1]){ const piv=put(torso,new THREE.Group(),sx*0.32,0.6,0); put(piv,bx(0.13,0.56,0.15,shirt),0,-0.27,0); const hand=put(piv,new THREE.Group(),0,-0.6,0); put(hand,bx(0.12,0.12,0.12,skin),0,0,0); piv.rotation.z=sx*0.06; arms.push({piv,hand}); }
  if(o.scale) g.scale.setScalar(o.scale);
  return {g,torso,head,legs,armL:arms[0].piv,armR:arms[1].piv,handL:arms[0].hand,handR:arms[1].hand}; }
function blockyAct(b,act,t,u,o={}){ const s=Math.sin(t*7);
  b.legs.forEach((l,i)=>l.rotation.x=0); b.armL.rotation.set(0,0,-0.06); b.armR.rotation.set(0,0,0.06); b.torso.rotation.set(0,0,0); b.head.rotation.set(0,0,0); b.torso.position.y=0.86;
  if(act==='walk'){ b.legs[0].rotation.x=s*0.55; b.legs[1].rotation.x=-s*0.55; b.armL.rotation.x=-s*0.45; if(!o.holdR) b.armR.rotation.x=s*0.45; b.torso.position.y=0.86+Math.abs(s)*0.03; }
  if(act==='sip'){ const k=0.5+0.5*Math.sin(t*1.6); b.armR.rotation.x=-1.3-0.9*k; b.armR.rotation.z=-0.35; b.head.rotation.x=-0.1*k; }
  if(act==='hold') { b.armR.rotation.x=-1.2; b.armR.rotation.z=-0.2; }
  if(act==='offer'){ b.armR.rotation.x=-1.45; b.armR.rotation.z=-0.05; }
  if(act==='laugh'){ b.torso.rotation.x=0.35+0.08*Math.sin(t*14); b.head.rotation.x=-0.3; }
  if(act==='wave'){ b.armR.rotation.z=2.6+0.3*Math.sin(t*9); }
  if(act==='stare'){ b.head.rotation.y=Math.sin(t*0.6)*0.06; }
  if(act==='sit'||o.sit){ b.legs.forEach(l=>l.rotation.x=-Math.PI/2); }
  if(act==='type'){ b.armL.rotation.x=-1.2+0.08*Math.sin(t*18); b.armR.rotation.x=-1.2+0.08*Math.cos(t*18); }
  b.head.rotation.y+=o.look||0; }
function lpLights(s,o){ s.add(new THREE.HemisphereLight(o.sky||'#ffffff',o.gnd||'#444444',o.hemi??0.7)); const d=sun(s,o.sun||'#ffffff',o.si??2.2,o.dir||V(-3,6,4),o.half||7); return d; }
// ---- 24h template: low-poly scene in the top half, info panel drawn by the composer ----
// p.set: kitchen|street|office|park|night|sleep ; p.act ; p.hud {value, where, desc}
T.lp24=(p={})=>{ const set=p.set||'kitchen'; const sky={kitchen:'#f2d3a0',street:'#87c8ee',office:'#cfd8e3',park:'#ee8a5c',night:'#0e1630',sleep:'#0b1124',dinner:'#2a1a12'}[set]||'#888';
  const s=new THREE.Scene(); s.background=new THREE.Color(sky); const cam=newCam(44); const ppl=[]; let scroll=null, tv=null, fire=null;
  const P1=()=>makeBlocky({skin:'#c98a5e',shirt:'#2a5bd7',pants:'#1d2433',hair:'#2b1d16'});
  if(set==='kitchen'||set==='dinner'){ const night=set==='dinner'; lpLights(s,{sky:night?'#ffcf9a':'#fff4e0',gnd:'#6a4a30',hemi:night?0.35:0.75,sun:night?'#ffb070':'#fff1d6',si:night?1.2:2.4,dir:V(-4,5,3)});
    put(s,bx(14,0.2,10,'#8a5a3a'),0,-0.1,0); put(s,bx(14,8,0.2,night?'#7a4f3a':'#e8c78f'),0,4,-3); const win=put(s,bx(2.2,1.6,0.05,fm(night?'#1b2a52':'#dff3ff',{e:night?'#22335f':'#cfeeff',ei:night?0.6:0.9})),-2.2,2.6,-2.88);
    put(s,bx(5,1.0,1.2,'#e9e4da'),1.4,0.5,-2.3); put(s,bx(5.1,0.08,1.3,'#9aa0a6'),1.4,1.04,-2.3); put(s,bx(1.1,2.4,1.1,'#f4f4f2'),-4,1.2,-2.3);
    put(s,lpPava(0.7),2.4,1.08,-2.3); put(s,lpTermo(0.55,'#c0392b'),0.6,1.08,-2.2);
    if(night){ put(s,bx(3,0.12,1.6,'#6b4428'),0,1.0,0.4); for(const x of [-1.1,1.1]) put(s,bx(0.12,1,0.12,'#5a3a22'),x,0.5,0.4); const lamp=new THREE.PointLight('#ffb36b',18,9); lamp.position.set(0,3,0.4); s.add(lamp); put(s,mesh(new THREE.ConeGeometry(0.45,0.4,8,1,true),fm('#ffcf8a',{e:'#ffb060',ei:1})),0,3.1,0.4);
      const a=P1(); a.g.position.set(-1.2,0,0.4); a.g.rotation.y=0.8; ppl.push({b:a,act:'sit',sit:true}); a.g.position.y=-0.35; const gm=makeBlocky({shirt:'#7a3b8f',dress:true,longHair:true,hair:'#d0ccc5',skin:'#e0a879',mustache:false}); gm.g.position.set(0.9,0,-0.3); gm.g.rotation.y=-0.4; gm.handR.add(lpMate(0.22)); ppl.push({b:gm,act:'offer'}); s.add(a.g,gm.g); }
    else { const a=P1(); a.g.position.set(0,0,-1.1); a.g.rotation.y=0.25; a.handR.add(lpMate(0.24)).position.set(0,-0.05,0.12); ppl.push({b:a,act:p.act||'sip'}); s.add(a.g); }
    cam.position.set(0.6,2.0,4.6); cam.lookAt(0,1.45,-1); }
  if(set==='street'){ lpLights(s,{sky:'#dff2ff',gnd:'#7a8a5a',hemi:0.8,sun:'#fff3dc',si:2.4,dir:V(5,7,3),half:12}); scroll=put(s,new THREE.Group(),0,0,0);
    put(s,bx(60,0.1,3,'#3b3f46'),0,-0.05,2.2); put(s,bx(60,0.16,1.6,'#9aa0a6'),0,0.02,0); put(s,bx(60,0.1,8,'#5f9a45'),0,-0.06,-4.6);
    for(let i=-6;i<8;i++){ put(scroll,bx(0.9,0.02,0.12,'#f2f2f2'),i*2.4,0.01,2.2); const cols=[['#e98a3a','#a0412b'],['#f2c94c','#7a4b2a'],['#d9534f','#5a2b20'],['#5bb5a2','#2f4f5a']][(i+12)%4]; put(scroll,lpHouse(2.2,2.0,1.8,cols[0],cols[1]),i*3.1,0,-3.4); put(scroll,lpTree(1.1+((i+12)%3)*0.15,'#3f9a46'),i*3.1+1.55,0,-1.6); }
    const a=P1(); a.g.position.set(0,0.1,0); a.g.rotation.y=Math.PI/2; const tm=lpTermo(0.42,'#2c6e9e'); a.torso.add(tm); tm.position.set(-0.36,0.05,0.05); tm.rotation.z=0.25; a.handR.add(lpMate(0.2)).position.set(0,-0.05,0.1); ppl.push({b:a,act:'walk',holdR:true}); s.add(a.g);
    cam.position.set(0,1.9,6.4); cam.lookAt(0,1.4,0); }
  if(set==='office'){ lpLights(s,{sky:'#ffffff',gnd:'#8a8f99',hemi:0.85,sun:'#f4f8ff',si:1.8,dir:V(-3,6,4)}); put(s,bx(14,0.2,10,'#9aa3ad'),0,-0.1,0); put(s,bx(14,8,0.2,'#cfd8e3'),0,4,-3);
    for(const x of [-1.5,1.5]){ put(s,bx(2.2,0.1,1.1,'#8a5a3a'),x,1.05,-1.2); for(const lx of [-0.95,0.95]) put(s,bx(0.08,1.05,1,'#3a3f46'),x+lx,0.52,-1.2); put(s,bx(0.9,0.6,0.06,'#22252b'),x,1.5,-1.55); put(s,bx(0.82,0.52,0.02,fm('#6fb1ff',{e:'#4a8fe8',ei:0.6})),x,1.5,-1.51); }
    const a=P1(); a.g.position.set(-1.5,-0.3,-0.4); a.g.rotation.y=Math.PI; ppl.push({b:a,act:'type',sit:true}); const b=makeBlocky({shirt:'#e5483a',hair:'#5a3a22',mustache:false,skin:'#e0b08a'}); b.g.position.set(0.4,0,0.1); b.g.rotation.y=-0.9; b.handR.add(lpMate(0.22)).position.set(0,-0.05,0.12); ppl.push({b,act:'offer'});
    put(s,lpTermo(0.5,'#2f9e44'),1.1,1.1,-1.2); s.add(a.g,b.g); cam.position.set(0.2,2.3,4.4); cam.lookAt(0,1.4,-0.8); }
  if(set==='park'){ lpLights(s,{sky:'#ffb58a',gnd:'#4a5a2a',hemi:0.6,sun:'#ffb070',si:2.6,dir:V(-2,2.2,-6),half:9}); put(s,bx(40,0.1,30,'#6f8f3a'),0,-0.05,0); put(s,bx(3,0.04,30,'#c9a27a'),0,0.0,0).rotation.y=0.25;
    put(s,mesh(new THREE.CircleGeometry(2.6,10),fm('#ffd27a',{e:'#ffcf6a',ei:1})),0,3.2,-16); for(const [x,z,sc,c] of [[-4,-6,1.6,'#2f6b3a'],[-2.6,-8,2.1,'#2a5f34'],[3.4,-7,1.9,'#2f6b3a'],[5,-5,1.4,'#356f3a'],[-6,-4,1.3,'#2a5f34'],[1.5,-10,2.4,'#24512d']]) put(s,lpTree(sc,c),x,0,z);
    put(s,mesh(new THREE.IcosahedronGeometry(6,1),fm('#5a6a2e')),-8,-3.6,-14).scale.y=0.6; put(s,mesh(new THREE.IcosahedronGeometry(7,1),fm('#4f5f2a')),9,-4,-16).scale.y=0.6;
    const n=p.people||3; const looks=[{shirt:'#2f9e44',dress:true,longHair:true,mustache:false,hair:'#2b1d16',skin:'#d9a273'},{shirt:'#2a5bd7'},{shirt:'#f2c94c',hair:'#8a5a2b',skin:'#e0b08a'},{shirt:'#7c3aed',hair:'#151515',skin:'#8a573a',mustache:false}];
    for(let i=0;i<n;i++){ const a=makeBlocky(looks[i%4]); const ang=(i/(n))*Math.PI*1.2-Math.PI*0.6; a.g.position.set(Math.sin(ang)*1.3,0,-Math.cos(ang)*0.9-0.6); a.g.rotation.y=Math.PI+ang*0.9; if(i===0){ a.handR.add(lpMate(0.22)).position.set(0,-0.05,0.12); } ppl.push({b:a,act:i===0?'offer':i===1?'laugh':null}); s.add(a.g); }
    put(s,lpTermo(0.5,'#c0392b'),0.2,0,0.2); cam.position.set(0.3,2.1,4.6); cam.lookAt(0,1.4,-0.8); }
  if(set==='night'||set==='sleep'){ lpLights(s,{sky:'#3a4f9a',gnd:'#10142a',hemi:0.45,sun:'#7f9cff',si:0.8,dir:V(3,5,4)}); put(s,bx(14,0.2,10,'#5a1f2a'),0,-0.1,0); put(s,bx(14,8,0.2,'#1d2b5a'),0,4,-3);
    put(s,bx(3.2,0.5,1.1,'#2a43a8'),0,0.35,-2.2); put(s,bx(3.2,1.0,0.3,'#2a43a8'),0,0.95,-2.65); for(const x of [-1.7,1.7]) put(s,bx(0.3,0.75,1.1,'#2a43a8'),x,0.5,-2.2); put(s,bx(1.2,0.08,0.7,'#7a5a3a'),1.2,0.5,-0.6);
    put(s,lpTermo(0.45,'#c0392b'),1.0,0.54,-0.6); put(s,lpMate(0.2),1.45,0.54,-0.5);
    const a=P1(); if(set==='sleep'){ a.g.rotation.z=Math.PI/2; a.g.position.set(0.9,0.62,-2.1); ppl.push({b:a,act:null}); } else { a.g.position.set(-0.4,0.22,-2.0); a.handR.add(lpMate(0.22)).position.set(0,-0.05,0.12); ppl.push({b:a,act:'sip',sit:true}); } s.add(a.g);
    tv=new THREE.PointLight('#8fb4ff',6,8); tv.position.set(0,1.6,1.5); s.add(tv); const lamp=new THREE.PointLight('#ffb36b',5,6); lamp.position.set(2.2,1.6,-1.5); s.add(lamp);
    cam.position.set(0.5,2.2,4.2); cam.lookAt(0,1.0,-1.6); }
  // frame the scene in the top half (the info panel covers the bottom)
  { const fwd=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion); cam.position.addScaledVector(fwd,-(p.back??1.6)); cam.position.y+=0.25; }
  cam.setViewOffset(W,H,0,H*0.16,W,H); const base=cam.position.clone(), q=cam.quaternion.clone();
  const cues=[{u:0.05,type:'pop'}];
  return { scene:s, camera:cam, aperture:0, maxblur:0, cues, update(u,t){ cam.position.copy(base).add(V(0.25*u,0,-0.5*u)); cam.quaternion.copy(q);
      if(scroll) scroll.position.x=-t*1.6; if(tv) tv.intensity=5+2*Math.sin(t*13)*Math.sin(t*3.1);
      ppl.forEach(pp=>blockyAct(pp.b,pp.act,t,u,pp)); return 5; } }; };
// ---- diorama template: fixed farm set in Misiones, a barbacua is built stage by stage ----
// p.stage 0..6, p.time day|night|sunset, p.act (worker), p.labels [[text,x,y,z]], p.family
T.dio=(p={})=>{ const st=p.stage||0, time=p.time||'day'; const bg=time==='night'?'#1b2440':time==='sunset'?'#f0a073':'#bfe0f0';
  const s=newScene(bg,22,60); const cam=newCam(30); const sm={flat:false};
  s.add(new THREE.HemisphereLight(time==='night'?'#55618f':'#fff2dc',time==='night'?'#1a1420':'#8a5a3a',time==='night'?0.35:0.75));
  const sn=sun(s,time==='night'?'#8fa2ff':time==='sunset'?'#ffb070':'#fff1d6',time==='night'?0.5:time==='sunset'?2.2:2.8,time==='sunset'?V(-6,4,2):V(-4,8,5),9);
  const M=(c)=>fm(c,{flat:false,r:0.75});
  put(s,mesh(new THREE.PlaneGeometry(80,80),M('#b5532f'),false,true),0,0,0).rotation.x=-Math.PI/2;
  for(const [x,z,r] of [[-5,3,2.2],[5,2,2.6],[-3,-2,1.6],[6,-3,2]]){ const g=put(s,mesh(new THREE.CircleGeometry(r,24),M('#8aa04a'),false,true),x,0.01,z); g.rotation.x=-Math.PI/2; }
  for(const [x,z,sx,sy,c] of [[-14,-22,14,5,'#b98a5a'],[6,-26,18,6,'#c49866'],[20,-20,12,4,'#a9925a'],[-26,-18,10,4,'#9aa05a']]){ const h=put(s,mesh(new THREE.SphereGeometry(1,24,16),M(c),false,true),x,0,z); h.scale.set(sx,sy,sx*0.5); }
  if(time!=='night') for(const [x,y,z] of [[-6,7.5,-14],[4,8.5,-18],[11,7,-12]]){ const c=put(s,new THREE.Group(),x,y,z); for(const [a,b,r] of [[0,0,1],[1.1,0.2,1.2],[2.2,0,0.9],[1.1,-0.3,0.9]]) put(c,mesh(new THREE.SphereGeometry(r,16,12),M('#fbf6ee'),false,false),a,b,0).scale.y=0.55; c.userData.cloud=1; }
  // house
  const hs=put(s,new THREE.Group(),-1.8,0,-4.2); put(hs,mesh(new THREE.BoxGeometry(6,2.4,3),M('#efe6d6')),0,1.2,0);
  for(let i=0;i<2;i++){ const r=put(hs,mesh(new THREE.BoxGeometry(6.6,0.16,2.1),M('#c4532e')),0,2.85,i?-0.78:0.78); r.rotation.x=i?-0.5:0.5; for(let k=0;k<11;k++) put(r,mesh(new THREE.CylinderGeometry(0.07,0.07,2.05,8),M('#b4482a')),-3.1+k*0.62,0.1,0).rotation.x=Math.PI/2; }
  put(hs,mesh(new THREE.BoxGeometry(0.9,1.7,0.08),M('#6b4428')),-0.6,0.85,1.52); for(const x of [-2.1,1.4]){ put(hs,mesh(new THREE.BoxGeometry(0.95,0.85,0.06),M('#24324f')),x,1.4,1.52); put(hs,mesh(new THREE.BoxGeometry(1.1,0.1,0.12),M('#f6f1e6')),x,0.92,1.55); }
  for(const [x,y] of [[2.4,0.5],[2.6,1.8],[-2.6,1.9]]) put(hs,mesh(new THREE.BoxGeometry(0.5,0.25,0.05),M('#b06a4a')),x,y,1.52);
  const wp=put(s,new THREE.Group(),-4.6,0,-2.4); for(let r=0;r<3;r++) for(let k=0;k<4-r;k++) put(wp,mesh(new THREE.CylinderGeometry(0.17,0.17,1.2,10),M('#8a5a34')),(k-(3-r)/2)*0.36,0.18+r*0.31,0).rotation.x=Math.PI/2;
  for(let i=0;i<7;i++) for(let j=0;j<2;j++) put(s,mesh(new THREE.SphereGeometry(0.42,14,10),M(i%2?'#2f6b2a':'#3a7a30')),3.4+i*0.95,0.35,-3.2+j*1.4).scale.y=0.85;
  // barbacua at the front
  const bb=put(s,new THREE.Group(),0.6,0,0.6); const wood=M('#7a4a26'), leaf=M(st>=5?'#7d8a3a':'#3f7d2a'); let flames=[], smoke=[], glow=null;
  if(st===0){ for(let k=0;k<6;k++) put(bb,mesh(new THREE.CylinderGeometry(0.07,0.07,2.2,8),wood),-0.5+k*0.12,0.08+(k%2)*0.1,0.8).rotation.z=Math.PI/2; }
  if(st>=1) for(const [x,z] of [[-1,-0.6],[1,-0.6],[-1,0.6],[1,0.6]]) put(bb,mesh(new THREE.CylinderGeometry(0.08,0.09,1.7,10),wood),x,0.85,z);
  if(st>=2){ for(const z of [-0.6,0.6]) put(bb,mesh(new THREE.BoxGeometry(2.3,0.12,0.12),wood),0,1.6,z); for(let k=0;k<9;k++) put(bb,mesh(new THREE.CylinderGeometry(0.035,0.035,1.4,6),M('#9a6a3a')),-1+k*0.25,1.68,0).rotation.x=Math.PI/2; }
  if(st>=3){ const r=rng(7); for(let k=0;k<26;k++){ const l=put(bb,mesh(new THREE.SphereGeometry(0.2+r()*0.1,10,8),leaf),-0.95+r()*1.9,1.8+r()*0.25,-0.5+r()*1.0); l.scale.set(1.3,0.55,1); } }
  if(st>=4&&st<5||p.fire){ put(bb,mesh(new THREE.BoxGeometry(0.7,0.3,1.6),M('#3a2a20')),0,0.15,0); for(let k=0;k<5;k++){ const f=put(bb,mesh(new THREE.ConeGeometry(0.12,0.45,8),new THREE.MeshStandardMaterial({color:'#ff8a2a',emissive:'#ff6a10',emissiveIntensity:2})),-0.2+k*0.1,0.45,-0.3+k*0.15); flames.push(f); }
    glow=new THREE.PointLight('#ff8a3a',time==='night'?14:6,5); glow.position.set(0.6,0.8,0.6); s.add(glow); for(let k=0;k<10;k++){ const sp=put(s,mesh(new THREE.SphereGeometry(0.25,10,8),new THREE.MeshStandardMaterial({color:'#d9d4cc',transparent:true,opacity:0.5,roughness:1})),0.6,2,0.6); smoke.push(sp); } }
  if(st>=5) for(const [x,z] of [[2.0,0.2],[2.5,0.6],[2.2,1.1]]) put(s,mesh(new THREE.CapsuleGeometry(0.3,0.4,6,12),M('#e8dcc0')),x,0.5,z);
  // worker + family
  const people=[]; const wk=makePerson({skin:P.skin2,shirt:'#2f6fd0',pants:'#3a3f55',hair:'short',hairColor:'#3a2a20'}); wk.g.position.set(p.wx??-1.4,0,p.wz??1.6); wk.g.rotation.y=p.wr??0.35;
  put(wk.head,mesh(new THREE.SphereGeometry(0.3,24,12,0,Math.PI*2,0,Math.PI/2),fm('#ffc21a',{flat:false,r:0.35})),0,0.08,0); put(wk.head,mesh(new THREE.CylinderGeometry(0.36,0.36,0.03,28),fm('#ffc21a',{flat:false,r:0.35})),0,0.08,0.03);
  const vest=put(wk.g,mesh(new THREE.CylinderGeometry(0.3,0.31,0.5,24,1,true),fm('#ff7a1a',{flat:false})),0,0.86,0); vest.material.side=THREE.DoubleSide; for(const y of [0.74,0.94]) put(wk.g,mesh(new THREE.CylinderGeometry(0.312,0.312,0.05,24,1,true),fm('#e8f0f0',{flat:false})),0,y,0);
  put(wk.head,mesh(new THREE.SphereGeometry(0.2,16,10,0,Math.PI*2,Math.PI*0.55,Math.PI*0.45),matte('#3a2a20')),0,-0.02,0.08);
  if(p.carry==='log') put(wk.armR,mesh(new THREE.CylinderGeometry(0.08,0.08,1.4,10),wood),0,-0.5,0.1).rotation.z=Math.PI/2; if(p.carry==='mate') wk.hold(lpMate(0.2,{smooth:true}));
  if(p.carry==='sack') put(wk.armR,mesh(new THREE.CapsuleGeometry(0.22,0.3,6,12),M('#e8dcc0')),0,-0.5,0.15);
  if(p.carry==='stick') put(wk.armR,mesh(new THREE.CylinderGeometry(0.04,0.04,1.3,8),wood),0,-0.55,0.3).rotation.x=1.2;
  s.add(wk.g); people.push(wk);
  if(p.family){ const F=[{skin:P.skin1,shirt:'#c0392b',hair:'bun',hairColor:'#6b4a32'},{skin:P.skin3,shirt:'#2f9e44',hair:'curly',hairColor:'#2b211c',scale:0.8},{skin:P.skin1,shirt:P.beige,hair:'bob',hairColor:'#c9c2b8'}];
    F.forEach((o,i)=>{ const a=makePerson(o); a.g.position.set(-0.2+i*1.1,0,2.2+(i%2)*0.3); a.g.rotation.y=-0.2-i*0.25; if(i===2) a.hold(lpTermo(0.35,'#2c6e9e',true)); s.add(a.g); people.push(a); }); }
  cam.fov=46; cam.updateProjectionMatrix(); cam.position.set(4.6,5.6,12.5); cam.lookAt(-0.3,1.6,-0.5); const base=cam.position.clone();
  const cues=[{u:0.08,type:st>=4?'crackle':'clank'}]; if(p.act==='hammer') cues.push({u:0.3,type:'clank'},{u:0.6,type:'clank'});
  const labels=(p.labels||[]).map(l=>({text:l[0],v:V(l[1],l[2],l[3])}));
  return { scene:s, camera:cam, aperture:0, maxblur:0, people, cues, labels:()=>labels, update(u,t){
      cam.position.copy(base).add(V(-0.3*u,0,-0.6*u)); cam.lookAt(-0.3,1.6,-0.5);
      s.children.forEach(c=>{ if(c.userData.cloud) c.position.x+=0.004; });
      flames.forEach((f,i)=>{ f.scale.y=0.8+0.4*Math.abs(Math.sin(t*9+i*1.7)); }); if(glow) glow.intensity=(time==='night'?13:6)+3*Math.sin(t*11);
      smoke.forEach((sp,i)=>{ const ph=(t*0.25+i/smoke.length)%1; sp.position.set(0.6+Math.sin(ph*6+i)*0.4,1.6+ph*3.2,0.6+Math.cos(ph*5+i)*0.3); sp.scale.setScalar(0.6+ph*1.6); sp.material.opacity=0.45*(1-ph); });
      if(p.act==='hammer'){ wk.armR.rotation.x=-1.6+Math.abs(Math.sin(t*6))*1.3; }
      return 5; } }; };
// ---- POV template: dark low-poly rooms, first person camera, warm lamps ----
// p.set: street|door|dining|suegra|mate ; p.phone {from,msg} ; p.note {title,sub,rows[[n,text]],hi} ; p.choice {q,options[{n,title,sub}],cta,foot}
T.pov=(p={})=>{ const set=p.set||'dining'; const s=new THREE.Scene(); s.background=new THREE.Color('#07070a'); s.fog=new THREE.Fog('#07070a',6,16); const cam=newCam(48);
  s.add(new THREE.HemisphereLight('#6a5a4a','#050505',0.25)); const warm=(x,y,z,i=14,d=7)=>{ const l=new THREE.PointLight('#ffb36b',i,d,1.6); l.position.set(x,y,z); s.add(l); return l; };
  let path=[V(0,1.6,4),V(0,1.6,2.6)], look=V(0,1.5,0); const ppl=[]; let mateG=null, flick=[];
  const room=(wall='#2b211b',floor='#1c1410')=>{ put(s,bx(12,0.2,14,floor),0,-0.1,0); put(s,bx(12,6,0.2,wall),0,3,-4); put(s,bx(0.2,6,14,wall),-4.5,3,0); put(s,bx(0.2,6,14,wall),4.5,3,0); };
  if(set==='street'){ put(s,bx(30,0.1,30,'#15120f'),0,-0.05,0); put(s,bx(30,0.2,3,'#2a2622'),0,0.05,-1); const f=put(s,bx(9,5,0.4,'#3a2d26'),0,2.5,-3); put(s,bx(1.1,2.1,0.1,'#4a2f1e'),0,1.05,-2.78);
    put(s,bx(0.06,2.1,0.11,fm('#ffb766',{e:'#ff9a3d',ei:1.4})),0.56,1.05,-2.76); for(const x of [-2.6,2.6]) put(s,bx(1.3,1.1,0.05,fm('#ffb766',{e:'#ff9a3d',ei:0.9})),x,2.2,-2.78);
    warm(0,2.6,-2,10,6); put(s,bx(0.12,4,0.12,'#222'),3.8,2,-0.5); warm(3.4,3.9,-0.5,8,6); path=[V(0.3,1.6,6.5),V(0,1.6,2.2)]; look=V(0,1.3,-3); }
  if(set==='door'||set==='suegra'){ room('#2e231c','#1a120d'); put(s,bx(1.4,2.4,0.1,'#120d0a'),0,1.2,-3.85); const sg=makeBlocky({shirt:'#3b2a4a',dress:true,longHair:true,hair:'#c9c2b8',skin:'#d9a273',mustache:false}); sg.g.position.set(0,0,set==='door'?-3.2:-1.4);
    const tm=lpTermo(0.5,'#5b2a2a'); sg.armL.add(tm); tm.position.set(0,-0.75,0.1); sg.handR.add(lpMate(0.22)).position.set(0,-0.05,0.1); s.add(sg.g); ppl.push({b:sg,act:'hold'}); warm(0,3.2,set==='door'?-2.2:-0.6,set==='door'?10:16,6);
    if(set==='door'){ path=[V(0,1.6,1.5),V(0,1.6,0.2)]; look=V(0,1.5,-3.2); } else { path=[V(0,1.62,1.8),V(0,1.65,0.2)]; look=V(0,2.0,-1.4); } }
  if(set==='dining'){ room(); put(s,bx(1.6,0.12,4.2,'#5a3a22'),0,1.0,-1.2); for(const [x,z] of [[-0.7,0.7],[0.7,0.7],[-0.7,-3],[0.7,-3]]) put(s,bx(0.1,1,0.1,'#3a2414'),x,0.5,z);
    const L=put(s,mesh(new THREE.ConeGeometry(0.5,0.45,8,1,true),fm('#ffcf8a',{e:'#ffb060',ei:1.2})),0,3.6,-1.2); L.material.side=THREE.DoubleSide; warm(0,2.6,-1.2,22,7);
    const seats=[[-0.95,-0.4,Math.PI/2,{shirt:'#4a5a3a',hair:'#2b1d16'}],[0.95,-0.7,-Math.PI/2,{shirt:'#7a2f2f',hair:'#151515',mustache:false,longHair:true,skin:'#e0b08a'}],[-0.95,-1.9,Math.PI/2,{shirt:'#2a3a5a',hair:'#5a3a22',mustache:false}],[0,-3.6,0,{shirt:'#3b2a4a',dress:true,longHair:true,hair:'#c9c2b8',skin:'#d9a273',mustache:false}]];
    seats.forEach(([x,z,ry,o],i)=>{ const b=makeBlocky(o); b.g.position.set(x,-0.33,z); b.g.rotation.y=ry; if(i===3){ b.g.position.y=0; b.handR.add(lpMate(0.22)).position.set(0,-0.05,0.1); ppl.push({b,act:p.sip?'sip':'hold'}); } else ppl.push({b,act:'stare',sit:true,look:(i%2?0.5:-0.5)}); s.add(b.g); });
    if(p.paper) put(s,bx(0.32,0.01,0.42,fm('#efe6cf',{e:'#3a3020',ei:0.3})),0.1,1.07,-0.5).rotation.y=0.15;
    path=p.down?[V(0,1.9,1.6),V(0,1.75,0.9)]:[V(0.15,1.6,2.6),V(-0.1,1.6,2.0)]; look=p.down?V(0,1.0,-0.4):V(0,1.35,-2.2); }
  if(set==='mate'){ room('#21180f','#1a120d'); put(s,bx(3,0.12,3,'#5a3a22'),0,1.0,-0.6); warm(0.2,2.3,-0.4,16,5);
    const arm=put(s,new THREE.Group(),0.35,1.15,0.6); put(arm,bx(0.18,0.18,1.2,'#2a3a5a'),0,0,0.3); put(arm,bx(0.2,0.16,0.22,'#d9a273'),0,0.02,-0.35); mateG=put(arm,lpMate(0.28),0,0.05,-0.42);
    for(let k=0;k<6;k++){ const sp=put(s,mesh(new THREE.SphereGeometry(0.022,8,6),new THREE.MeshBasicMaterial({color:'#f2efe8',transparent:true,opacity:0.4,depthWrite:false})),0.35,1.6,0.2); flick.push(sp); }
    path=[V(0,1.85,1.7),V(0.05,1.8,1.3)]; look=V(0.3,1.35,0.05); }
  const cues=[{u:0.05,type:set==='street'?'hum':'tick'}]; if(p.phone) cues.push({u:0.12,type:'buzz'},{u:0.3,type:'beep'}); if(p.choice) cues.push({u:0.1,type:'rise'});
  return { scene:s, camera:cam, aperture:0, maxblur:0, cues, update(u,t){ const k=ease(u); cam.position.lerpVectors(path[0],path[1],k); cam.position.y+=Math.sin(t*3.2)*0.015; cam.lookAt(look);
      ppl.forEach(pp=>blockyAct(pp.b,pp.act,t,u,pp)); flick.forEach((sp,i)=>{ const ph=(t*0.5+i/flick.length)%1; sp.position.set(0.35+Math.sin(ph*7+i)*0.06,1.62+ph*0.7,0.2); sp.scale.setScalar(0.8+ph*1.6); sp.material.opacity=0.28*(1-ph); }); return 5; },
    overlay:(c,u,t,sh)=>drawPovOverlay(c,p,u,t) }; };
function wrapText(c,txt,maxW){ const out=[]; let line=''; for(const w of txt.split(' ')){ const tst=line?line+' '+w:w; if(c.measureText(tst).width>maxW&&line){ out.push(line); line=w; } else line=tst; } if(line) out.push(line); return out; }
function drawPovOverlay(c,p,u,t){ const W2=W/2;
  if(p.note){ const a=easeOut(clamp(u*4)); c.save(); c.globalAlpha=a; c.translate(W2,H*0.55+(1-a)*80); c.rotate(-0.04); const w=820,h=760; c.shadowColor='rgba(0,0,0,0.6)'; c.shadowBlur=40; c.fillStyle='#efe6cf'; c.fillRect(-w/2,-h/2,w,h); c.shadowBlur=0;
    c.strokeStyle='rgba(60,80,140,0.25)'; c.lineWidth=2; for(let y=-h/2+170;y<h/2;y+=110){ c.beginPath(); c.moveTo(-w/2+30,y+40); c.lineTo(w/2-30,y+40); c.stroke(); }
    c.fillStyle='#1d1a16'; c.textAlign='left'; c.font='900 54px Montserrat'; c.fillText(p.note.title,-w/2+50,-h/2+90); c.font='600 30px Montserrat'; c.fillStyle='#5a5246'; c.fillText(p.note.sub||'',-w/2+50,-h/2+135);
    (p.note.rows||[]).forEach(([n,tx],i)=>{ const y=-h/2+250+i*110; const hi=p.note.hi===i&&u>0.35; if(hi){ c.fillStyle='rgba(255,138,61,0.35)'; c.fillRect(-w/2+36,y-50,w-72,80); } c.fillStyle='#1d1a16'; c.font='italic 600 58px "Cormorant Garamond", serif'; c.fillText(String(n),-w/2+50,y+10); c.font='500 36px "Courier New", monospace'; c.fillText(tx,-w/2+130,y+6); });
    c.restore(); }
  if(p.phone){ const a=easeOutBack(clamp(u*3.5)); c.save(); c.translate(W2,H*0.56); c.scale(a,a); const w=560,h=1000; c.fillStyle='#0b0b0d'; c.beginPath(); c.roundRect(-w/2,-h/2,w,h,70); c.fill(); c.strokeStyle='#2a2a2e'; c.lineWidth=10; c.stroke();
    c.fillStyle='#16161a'; c.beginPath(); c.roundRect(-w/2+22,-h/2+22,w-44,h-44,52); c.fill(); c.fillStyle='#fff'; c.textAlign='center'; c.font='800 28px Montserrat'; c.fillText('22:47',0,-h/2+80); c.font='800 46px Montserrat'; c.fillText(p.phone.from,0,-h/2+190); c.font='600 26px Montserrat'; c.fillStyle='#8a8a92'; c.fillText('escribiendo...',0,-h/2+232);
    const b=easeOutBack(clamp((u-0.2)*4)); if(b>0.01){ c.save(); c.translate(0,0); c.scale(b,b); c.font='900 46px Montserrat'; const lines=wrapText(c,p.phone.msg,400); const bw=Math.max(...lines.map(l=>c.measureText(l).width))+70, bh=lines.length*58+44; c.fillStyle='#ff6a2b'; c.beginPath(); c.roundRect(-bw/2,-bh/2,bw,bh,30); c.fill(); c.fillStyle='#fff'; lines.forEach((l,i)=>c.fillText(l,0,-bh/2+56+i*58)); c.restore(); } c.restore(); }
  if(p.choice){ const a=easeOut(clamp(u*3)); c.save(); c.fillStyle=`rgba(0,0,0,${0.82*a})`; c.fillRect(0,0,W,H); c.globalAlpha=a; c.textAlign='center'; c.fillStyle='#fff'; c.font='900 92px Montserrat'; c.fillText(p.choice.q,W2,700);
    (p.choice.options||[]).forEach((o,i)=>{ const d=easeOutBack(clamp((u-0.12-i*0.1)*4)); if(d<=0.01) return; const y=860+i*230; c.save(); c.translate(W2,y); c.scale(d,d); c.fillStyle=i?'#ffb066':'#ff6a2b'; c.beginPath(); c.roundRect(-430,-90,860,180,34); c.fill();
      c.fillStyle='#fff'; c.beginPath(); c.arc(-340,0,50,0,Math.PI*2); c.fill(); c.fillStyle=i?'#ffb066':'#ff6a2b'; c.font='900 60px Montserrat'; c.fillText(String(o.n),-340,22); c.fillStyle='#fff'; c.textAlign='left'; c.font='900 62px Montserrat'; c.fillText(o.title,-250,10); c.font='700 30px Montserrat'; c.fillText(o.sub||'',-250,56); c.textAlign='center'; c.restore(); });
    c.fillStyle='#fff'; c.font='800 54px Montserrat'; c.fillText(p.choice.cta||'',W2,1400); c.font='600 34px Montserrat'; c.fillStyle='rgba(255,255,255,0.85)'; c.fillText(p.choice.foot||'',W2,1470); c.restore(); } }
// ---- composer extras: 24h info panel, part badge, rewind / fade cuts ----
function drawPanel24(T_){ const st=E.tl.style.panel24, sh=E.curShot, hud=sh?.p?.hud||{}; const L=76, C2=470;
  const g=ctx.createLinearGradient(0,760,0,1060); g.addColorStop(0,'rgba(12,10,14,0)'); g.addColorStop(1,'rgba(12,10,14,0.96)'); ctx.fillStyle=g; ctx.fillRect(0,760,W,300); ctx.fillStyle='rgba(12,10,14,0.96)'; ctx.fillRect(0,1060,W,H-1060);
  const ga=ctx.createLinearGradient(0,1060,0,H); ga.addColorStop(0,'rgba(40,60,30,0)'); ga.addColorStop(1,'rgba(40,60,30,0.25)'); ctx.fillStyle=ga; ctx.fillRect(0,1060,W,H-1060);
  ctx.save(); ctx.textAlign='left'; ctx.textBaseline='alphabetic'; const lab=(tx,x,y)=>{ ctx.font='800 26px Montserrat'; ctx.fillStyle='rgba(255,255,255,0.82)'; ctx.letterSpacing='4px'; ctx.fillText(tx,x,y); ctx.letterSpacing='0px'; };
  const showTitle=T_<(st.titleUntil||3.2)||T_>E.tl.total-(st.titleEnd||2.4);
  if(showTitle){ const k=easeOut(clamp(T_<5?T_/0.5:(T_-(E.tl.total-(st.titleEnd||2.4)))/0.5)); ctx.globalAlpha=k; ctx.textAlign='center'; ctx.font='600 84px "Cormorant Garamond", serif'; ctx.fillStyle='#fff'; ctx.shadowColor='rgba(0,0,0,0.7)'; ctx.shadowBlur=20; ctx.fillText(st.title[0],W/2,690);
    ctx.font='italic 600 84px "Cormorant Garamond", serif'; ctx.fillStyle='#f0a35e'; ctx.fillText(st.title[1],W/2,780); ctx.shadowBlur=0; ctx.globalAlpha=1; ctx.textAlign='left'; }
  lab(st.label1||'HORAS',L,1150); if(hud.where) lab(st.label2||'DÓNDE',C2,1150);
  const pop=easeOutBack(clamp((T_-(sh?.start||0))/0.25)); ctx.save(); ctx.translate(L,1250); ctx.scale(pop,pop); ctx.font='600 104px "Cormorant Garamond", serif'; ctx.fillStyle='#fff'; ctx.fillText(hud.value||'',0,0); ctx.restore();
  if(hud.where){ ctx.font='italic 500 64px "Cormorant Garamond", serif'; ctx.fillStyle='#f0a35e'; ctx.fillText(hud.where,C2,1240); }
  if(hud.desc){ ctx.font='italic 500 54px "Cormorant Garamond", serif'; ctx.fillStyle='#fff'; wrapText(ctx,hud.desc,900).forEach((l,i)=>ctx.fillText(l,L,1330+i*58)); }
  lab(st.funLabel||'DATO',L,1500); ctx.font='italic 500 44px "Cormorant Garamond", serif'; ctx.fillStyle='rgba(255,255,255,0.92)'; wrapText(ctx,st.fun||'',920).forEach((l,i)=>ctx.fillText(l,L,1560+i*50)); ctx.restore(); }
function drawBadge(T_){ const b=E.tl.style.partBadge; if(T_>(b.until||3.4)) return; const a=easeOutBack(clamp((T_-0.15)/0.3))*clamp(((b.until||3.4)-T_)/0.25); if(a<=0.01) return; ctx.save(); ctx.translate(W/2,b.y||480); ctx.scale(a,a); ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font='900 50px Montserrat'; const w=ctx.measureText(b.text).width+70; ctx.fillStyle='#ff8a3d'; ctx.beginPath(); ctx.roundRect(-w/2,-38,w,76,38); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillText(b.text,0,3); if(b.sub){ ctx.font='800 26px Montserrat'; ctx.letterSpacing='4px'; ctx.fillStyle='rgba(255,255,255,0.85)'; ctx.fillText(b.sub,0,72); ctx.letterSpacing='0px'; } ctx.restore(); }
function drawCutFx(T_){ const mode=E.tl.style.cut; for(const cut of E.tl.cuts){ const d=T_-cut;
    if(mode==='fade'&&Math.abs(d)<0.2){ ctx.fillStyle=`rgba(0,0,0,${1-Math.abs(d)/0.2})`; ctx.fillRect(0,0,W,H); }
    if(mode==='rewind'&&d>=0&&d<0.55){ const a=1-d/0.55; ctx.save(); ctx.globalAlpha=0.35*a; ctx.fillStyle='#fff'; for(let y=(d*900)%70;y<H;y+=70) ctx.fillRect(0,y,W,3); ctx.globalAlpha=0.9*a; ctx.translate(W/2,330);
      for(const x of [-70,10]){ ctx.beginPath(); ctx.moveTo(x+60,-50); ctx.lineTo(x,0); ctx.lineTo(x+60,50); ctx.closePath(); ctx.fill(); } ctx.restore(); } } }
function drawCaptionWord(T_,ch){ const w=ch.words.find((x,i)=>T_>=x.t-0.02&&(i===ch.words.length-1||T_<ch.words[i+1].t-0.02))||ch.words[0]; const txt=w.w.replace(/[.,!?:;«»]/g,''); const pop=easeOutBack(clamp((T_-w.t)/0.08));
  ctx.save(); ctx.translate(W/2,E.tl.style.captionY||800); ctx.scale(0.85+0.15*pop,0.85+0.15*pop); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=`900 ${E.tl.style.captionSize||70}px Montserrat`; ctx.shadowColor='rgba(0,0,0,0.75)'; ctx.shadowBlur=16; ctx.shadowOffsetY=4; const T2=txt.charAt(0).toUpperCase()+txt.slice(1); if(E.tl.style.wordStroke){ ctx.lineJoin='round'; ctx.lineWidth=Math.round((E.tl.style.captionSize||70)*0.16); ctx.strokeStyle='#14100c'; ctx.strokeText(T2,0,0); ctx.shadowBlur=0; ctx.shadowOffsetY=0; } ctx.fillStyle='#fff'; ctx.fillText(T2,0,0); ctx.restore(); }

// ---- island template: premium low-poly floating island (key + fill + rim light, warm glow, fog, gradient sky) ----
// p.title [small, line1, line2], p.sub [line1, line2], p.sign, p.glow (0..1 or 'ramp'), p.sky ('twilight'|'day')
function skyTex(top,bot){ const c=document.createElement('canvas'); c.width=4; c.height=256; const g=c.getContext('2d'); const gr=g.createLinearGradient(0,0,0,256); gr.addColorStop(0,top); gr.addColorStop(1,bot); g.fillStyle=gr; g.fillRect(0,0,4,256); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function signTex(text){ const c=document.createElement('canvas'); c.width=512; c.height=128; const g=c.getContext('2d'); g.fillStyle='#2a1d1a'; g.fillRect(0,0,512,128); g.strokeStyle='#f3c35b'; g.lineWidth=8; g.strokeRect(10,10,492,108); g.fillStyle='#ffe2a0'; g.font='900 68px Montserrat'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,256,68); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
T.island=(p={})=>{ const tw=(p.sky||'twilight')==='twilight'; const s=new THREE.Scene(); s.background=skyTex(tw?'#3d3a86':'#cfd3da',tw?'#f0a77e':'#c9ccd2'); s.fog=new THREE.Fog(tw?'#c58f9e':'#c9ccd2',38,62);
  const cam=newCam(20); const F=(c,o={})=>fm(c,o);
  s.add(new THREE.HemisphereLight(tw?'#8fa0ff':'#ffffff',tw?'#5a3a3a':'#888888',tw?0.55:0.9));
  const key=sun(s,tw?'#ffcf9e':'#ffffff',tw?2.6:2.2,V(6,9,5),6); key.shadow.radius=4; key.shadow.mapSize.set(4096,4096);
  const rim=new THREE.DirectionalLight(tw?'#9fb6ff':'#ffffff',tw?1.6:0.3); rim.position.set(-6,4,-7); s.add(rim);
  const isl=put(s,new THREE.Group(),0,0,0);
  put(isl,bx(5,0.28,5,'#7cbf4a'),0,-0.14,0); put(isl,bx(5,0.7,5,'#9a5a32'),0,-0.63,0); put(isl,bx(5.02,0.06,5.02,'#6aa83e'),0,-0.29,0);
  const und=put(isl,mesh(new THREE.ConeGeometry(3.6,2.6,4,1),F('#6a5a86')),0,-2.28,0); und.rotation.y=Math.PI/4; und.rotation.x=Math.PI; und.scale.set(1,1,1);
  // building (almacen)
  const b=put(isl,new THREE.Group(),0.35,0,-0.6); put(b,bx(2.6,1.7,2.0,'#f1e4d0'),0,0.85,0); put(b,bx(2.7,0.12,2.1,'#d8c8b0'),0,0.06,0);
  for(const sgn of [-1,1]){ const r=put(b,bx(3.0,0.14,1.35,'#d63a32'),0,2.05,sgn*0.52); r.rotation.x=sgn*0.62; } put(b,bx(3.0,0.5,0.06,'#c4302a'),0,1.75,1.03).visible=false;
  const gable=put(b,mesh(new THREE.ConeGeometry(1.12,0.75,3),F('#f1e4d0')),0,2.04,0); gable.rotation.set(0,0,0); gable.scale.set(1,1,0.01); gable.rotation.y=Math.PI/2; gable.scale.set(1.0,1,1); gable.visible=false;
  for(const x of [-1.3,1.3]){ const tri=new THREE.Shape(); tri.moveTo(-1,0); tri.lineTo(1,0); tri.lineTo(0,0.62); tri.closePath(); const g=put(b,mesh(new THREE.ShapeGeometry(tri),F('#efe0c8',{})),x,1.7,0); g.rotation.y=Math.PI/2*Math.sign(x); g.material.side=THREE.DoubleSide; }
  const sign=put(b,mesh(new THREE.PlaneGeometry(1.3,0.32),new THREE.MeshStandardMaterial({map:signTex(p.sign||'ALMACÉN'),emissive:'#ffffff',emissiveMap:signTex(p.sign||'ALMACÉN'),emissiveIntensity:0.0,roughness:0.8})),0,1.78,1.02); sign.rotation.x=-0.25; sign.position.set(-0.2,1.95,0.86);
  // striped awning
  for(let i=0;i<8;i++){ const a=put(b,bx(0.3,0.06,0.62,i%2?'#ffffff':'#d63a32'),-1.05+i*0.3,1.32,1.27); a.rotation.x=0.42; }
  const winM=F('#ffcf7a',{e:'#ffb347',ei:0}); const winMeshes=[]; for(const x of [-0.75,0.75]){ winMeshes.push(put(b,bx(0.6,0.62,0.04,winM),x,0.85,1.01)); put(b,bx(0.7,0.08,0.08,'#5a3a22'),x,0.5,1.03); }
  put(b,bx(0.5,0.95,0.04,'#5a3a22'),0,0.48,1.01); for(const x of [-0.95,0.95]) put(b,bx(0.08,1.7,0.08,'#7a4a2a'),x,0.85,1.02);
  const lampIn=new THREE.PointLight('#ffb05a',0,4,1.6); lampIn.position.set(0.35,0.9,1.0); isl.add(lampIn);
  for(const x of [-0.9,0.9]){ const pl=put(b,mesh(new THREE.SphereGeometry(0.1,6,4),F('#ff6a3a',{e:'#ff5a2a',ei:0})),x,1.28,1.5); winMeshes.push(pl); }
  // trees
  const tree=(x,z,sc)=>{ const t=put(isl,new THREE.Group(),x,0,z); put(t,bx(0.16,0.7,0.16,'#6b4428'),0,0.35,0); for(const [a,y,c,r] of [[0,0.95,'#5aa83e',0.55],[0.25,1.25,'#6bbd4a',0.42],[-0.2,1.2,'#4f9a38',0.38]]) put(t,mesh(new THREE.IcosahedronGeometry(r,0),F(c)),a,y,0); t.scale.setScalar(sc); };
  tree(-1.9,-1.5,1.15); tree(-2.0,-0.2,0.85); tree(2.0,0.6,0.95);
  // stone path
  const rr2=rng(3); for(let i=0;i<7;i++){ const st=put(isl,bx(0.5,0.06,0.36,'#d7d2c8'),-0.4-i*0.22+rr2()*0.1,0.03,0.9+i*0.24); st.rotation.y=0.5+rr2()*0.3; }
  for(const [x,z] of [[-1.6,1.2],[1.7,1.8],[-0.9,2.0]]) put(isl,mesh(new THREE.IcosahedronGeometry(0.14,0),F('#8a8494')),x,0.08,z);
  // lamp post + bench + giant termo + mate barrel
  const post=put(isl,new THREE.Group(),0.6,0,1.7); put(post,bx(0.07,1.4,0.07,'#26222e'),0,0.7,0); const head=put(post,bx(0.2,0.2,0.2,F('#ffe0a0',{e:'#ffc560',ei:0})),0,1.48,0); put(post,bx(0.26,0.05,0.26,'#26222e'),0,1.6,0);
  const lampOut=new THREE.PointLight('#ffc070',0,3.5,1.8); lampOut.position.set(0.6,1.5,1.7); isl.add(lampOut);
  const bench=put(isl,new THREE.Group(),1.1,0,1.25); put(bench,bx(0.8,0.06,0.28,'#8a5a34'),0,0.32,0); for(const x of [-0.32,0.32]) put(bench,bx(0.06,0.32,0.26,'#5a3a22'),x,0.16,0);
  const termo=put(isl,lpTermo(1.25,'#2f6fd0'),1.75,0,-0.3); const mt=put(isl,lpMate(0.55),1.95,0,0.9);
  // floating rocks + clouds
  const rocks=[]; for(const [x,y,z,r] of [[-0.8,-1.7,2.2,0.46],[-0.2,-2.2,2.7,0.34],[-1.3,-2.3,2.6,0.28],[-0.6,-2.7,3.0,0.2]]) rocks.push(put(s,mesh(new THREE.IcosahedronGeometry(r,0),F(tw?'#ecc2cf':'#d9d4dc')),x,y,z));
  cam.position.set(18.5,15.8,22.5); const look=V(0,-0.7,0); cam.lookAt(look); cam.setViewOffset(W,H,0,-H*0.13,W,H); const base=cam.position.clone();
  const cues=[{u:0.05,type:'sparkle'}];
  return { scene:s, camera:cam, aperture:0, maxblur:0, cues, update(u,t){
      const ang=-0.12+0.18*u; const r=Math.hypot(base.x,base.z); cam.position.set(Math.sin(Math.atan2(base.x,base.z)+ang)*r,base.y,Math.cos(Math.atan2(base.x,base.z)+ang)*r); cam.lookAt(look);
      isl.position.y=Math.sin(t*1.1)*0.06; rocks.forEach((k,i)=>{ k.position.y+=Math.sin(t*1.3+i)*0.002; k.rotation.y=t*0.2+i; });
      const gl=p.glow==='ramp'?clamp((u-0.15)/0.35):(p.glow??1); s.userData.bloom=0.1+0.45*gl; winM.emissiveIntensity=2.0*gl; head.material.emissiveIntensity=3.2*gl; lampIn.intensity=6*gl; lampOut.intensity=5*gl; sign.material.emissiveIntensity=0.6*gl; winMeshes.slice(2).forEach(m=>m.material.emissiveIntensity=1.5*gl);
      return 12; }, overlay:(c,u,t,sh)=>{ const ti=p.title||[]; c.save(); c.textAlign='center'; c.textBaseline='middle';
      if(ti[0]){ c.font='800 30px Montserrat'; c.letterSpacing='8px'; c.fillStyle='#ff9a3d'; c.fillText(ti[0],W/2,230); c.letterSpacing='0px'; }
      c.font='900 100px Montserrat'; c.fillStyle=tw?'#ffffff':'#1f2440'; c.shadowColor='rgba(0,0,0,0.18)'; c.shadowBlur=10; if(ti[1]) c.fillText(ti[1],W/2,340); if(ti[2]) c.fillText(ti[2],W/2,455); c.shadowBlur=0;
      if(p.badge){ c.font='800 44px Montserrat'; const w=c.measureText(p.badge).width+130; c.fillStyle='rgba(255,255,255,0.22)'; c.beginPath(); c.roundRect(W/2-w/2,560,w,84,42); c.fill(); c.fillStyle='#ff9a3d'; c.beginPath(); c.arc(W/2-w/2+48,602,26,0,Math.PI*2); c.fill(); c.fillStyle='#1f2440'; c.font='900 34px Montserrat'; c.fillText(String(p.badgeN||4),W/2-w/2+48,604); c.fillStyle='#fff'; c.font='800 44px Montserrat'; c.fillText(p.badge,W/2+24,604); }
      if(p.sub){ c.font='800 50px Montserrat'; c.fillStyle='#fff'; c.shadowColor='rgba(0,0,0,0.35)'; c.shadowBlur=12; p.sub.forEach((l,i)=>c.fillText(l,W/2,1690+i*64)); }
      c.restore(); } }; };

function flowFade(u,a,b,dur){ const d1=(u-a)*dur, d2=(b-u)*dur; return clamp(Math.min(d1/0.35,d2/0.3)); }
function drawMeadowBox(c,box,a){ if(!box||a<=0.01) return; c.save(); c.globalAlpha=a; c.font='600 54px "Cormorant Garamond", serif'; c.letterSpacing='3px'; const lines=box.lines.map(l=>l.toUpperCase()); const w=Math.max(...lines.map(l=>c.measureText(l).width))+90, h=lines.length*64+50;
  const bot=box.pos==='bottom'; const x=bot?W/2-w/2:W-w-40, y=(bot?1560:280)+(1-a)*14; c.fillStyle='rgba(28,24,20,0.86)'; c.fillRect(x,y,w,h); c.strokeStyle='rgba(232,201,122,0.35)'; c.lineWidth=2; c.strokeRect(x+8,y+8,w-16,h-16); c.fillStyle='#f4efe4'; c.textAlign='center'; c.textBaseline='middle'; lines.forEach((l,i)=>c.fillText(l,x+w/2,y+57+i*64)); c.restore(); }
function drawMeadowTag(c,tag,lead,cam,a){ if(a<=0.01) return; const v=lead.g.position.clone().add(V(0,2.5,0)).project(cam); const x=(v.x*0.5+0.5)*W, y=(-v.y*0.5+0.5)*H; c.save(); c.translate(x,y-30); c.scale(a,a); c.textAlign='center'; c.textBaseline='middle';
  c.font='600 46px "Cormorant Garamond", serif'; c.letterSpacing='5px'; const t1=tag.title.toUpperCase(); const w1=c.measureText(t1).width; c.font='500 32px Montserrat'; c.letterSpacing='0px'; const w2=tag.sub?c.measureText(tag.sub).width:0; const w=Math.max(w1,w2)+64, h=tag.sub?120:76;
  c.fillStyle='rgba(28,24,20,0.86)'; c.beginPath(); c.roundRect(-w/2,-h/2,w,h,8); c.fill(); c.font='600 46px "Cormorant Garamond", serif'; c.letterSpacing='5px'; c.fillStyle='#e8c97a'; c.fillText(t1,0,tag.sub?-22:2); c.letterSpacing='0px'; if(tag.sub){ c.font='500 32px Montserrat'; c.fillStyle='#f2ede4'; c.fillText(tag.sub,0,26); } c.restore(); }
// ---- meadow template: cozy misty meadow, a line of toy villagers, name tag over the lead, serif caption boxes ----
// p.shot: 'line' (wide, sideways drift) | 'lead' (push in on the lead) ; p.tag {title, sub} ; p.box {lines[], pos:'top'|'bottom'}
function grassTex(){ const c=document.createElement('canvas'); c.width=c.height=1024; const g=c.getContext('2d'); g.fillStyle='#6fa04a'; g.fillRect(0,0,1024,1024); const r=rng(5);
  for(let i=0;i<260;i++){ const x=r()*1024,y=r()*1024,rad=30+r()*140; const gr=g.createRadialGradient(x,y,0,x,y,rad); const col=r()<0.5?'rgba(130,180,80,0.22)':'rgba(70,120,45,0.20)'; gr.addColorStop(0,col); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x-rad,y-rad,rad*2,rad*2); }
  for(let i=0;i<9000;i++){ g.fillStyle=r()<0.5?'rgba(150,200,90,0.35)':'rgba(55,95,35,0.3)'; g.fillRect(r()*1024,r()*1024,2,5); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(10,10); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
T.meadow=(p={})=>{ const s=newScene('#dfe6e2',p.shot==='lead'?9:17,p.shot==='lead'?34:52); const cam=newCam(p.shot==='lead'?26:40);
  s.add(new THREE.HemisphereLight('#eef3ff','#6a7f3e',1.05)); const k=sun(s,'#fff1d8',2.1,V(-5,7,4),7); k.shadow.mapSize.set(4096,4096); k.shadow.bias=-0.0002; k.shadow.normalBias=0.03;
  const fill=new THREE.DirectionalLight('#cfe0ff',0.55); fill.position.set(6,3,6); s.add(fill); const rim=new THREE.DirectionalLight('#ffe6c4',0.7); rim.position.set(2,4,-8); s.add(rim);
  const g=put(s,mesh(new THREE.PlaneGeometry(120,120,1,1),new THREE.MeshStandardMaterial({map:grassTex(),roughness:0.95}),false,true),0,0,0); g.rotation.x=-Math.PI/2;
  const R2=rng(21); const flowerCols=['#ffffff','#ffd94a','#f28bb0','#b9a3ff','#ff8a5a'];
  const fl=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06,0),matte('#ffffff'),420); const stemG=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008,0.008,0.18,4),matte('#4f8a34'),420); const m4=new THREE.Matrix4(), col=new THREE.Color();
  for(let i=0;i<420;i++){ const x=-14+R2()*28, z=-9+R2()*16; if(Math.abs(z)<0.9&&Math.abs(x)<4.6) { i--; continue; } m4.makeTranslation(x,0.18,z); fl.setMatrixAt(i,m4); fl.setColorAt(i,col.set(flowerCols[(R2()*5)|0])); m4.makeTranslation(x,0.09,z); stemG.setMatrixAt(i,m4); }
  fl.castShadow=false; s.add(fl,stemG);
  const tuft=new THREE.InstancedMesh(new THREE.ConeGeometry(0.05,0.32,4),matte('#5d9440'),900); for(let i=0;i<900;i++){ const x=-14+R2()*28, z=-9+R2()*16; m4.makeRotationFromEuler(new THREE.Euler((R2()-0.5)*0.5,R2()*3,(R2()-0.5)*0.5)); m4.setPosition(x,0.14,z); tuft.setMatrixAt(i,m4); } s.add(tuft);
  for(let i=0;i<9;i++){ const x=-9+i*1.4; put(s,mesh(new THREE.BoxGeometry(0.1,0.7,0.1),matte('#8a6a48')),x,0.35,-4.5); if(i<8) for(const y of [0.25,0.55]) put(s,mesh(new THREE.BoxGeometry(1.42,0.06,0.04),matte('#a07a52')),x+0.7,y,-4.5); }
  const ran=put(s,new THREE.Group(),7.5,0,-8.5); put(ran,mesh(new THREE.BoxGeometry(3,1.6,2),matte('#efe3cc')),0,0.8,0); const rf=put(ran,mesh(new THREE.ConeGeometry(2.3,1.1,4),matte('#b85a3a')),0,2.15,0); rf.rotation.y=Math.PI/4; rf.scale.z=0.75;
  put(ran,mesh(new THREE.BoxGeometry(0.5,0.9,0.05),matte('#6b4428')),-0.6,0.45,1.01); put(ran,mesh(new THREE.BoxGeometry(0.5,0.4,0.05),new THREE.MeshStandardMaterial({color:'#ffd79a',emissive:'#ffb050',emissiveIntensity:0.5})),0.7,0.95,1.01); put(ran,mesh(new THREE.BoxGeometry(0.3,0.8,0.3),matte('#9a7a6a')),0.8,2.3,-0.3);
  const smoke=[]; for(let i=0;i<8;i++){ const sp=put(s,mesh(new THREE.SphereGeometry(0.25,12,10),new THREE.MeshStandardMaterial({color:'#f2f0ec',transparent:true,opacity:0.5,roughness:1,depthWrite:false})),8.3,2.9,-8.8); smoke.push(sp); }
  for(const [x,z,r] of [[-2.2,1.6,0.22],[3.4,1.2,0.18],[-5.5,-1.5,0.3],[5.8,-2.2,0.26]]) put(s,mesh(new THREE.IcosahedronGeometry(r,1),matte('#a8a49c')),x,r*0.5,z).scale.y=0.6;
  const flies=[]; for(let i=0;i<4;i++){ const b=put(s,new THREE.Group(),0,1,0); for(const sd of [-1,1]){ const w=put(b,mesh(new THREE.PlaneGeometry(0.12,0.09),new THREE.MeshStandardMaterial({color:['#ffd94a','#ffffff','#ff9a5a','#b9a3ff'][i],side:THREE.DoubleSide})),sd*0.06,0,0); w.userData.sd=sd; } b.visible=AMBIENT; flies.push(b); }
  const motes=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:600},()=>[(R2()-0.5)*16,R2()*4,(R2()-0.5)*10]).flat(),3)),new THREE.PointsMaterial({color:'#fff6dc',size:0.035,transparent:true,opacity:0.7,depthWrite:false})); motes.visible=AMBIENT; s.add(motes);
  const R=rng(11); for(let i=0;i<26;i++){ const x=-16+i*1.3+R()*0.8, z=-10-R()*6; const tr=put(s,new THREE.Group(),x,0,z); put(tr,mesh(new THREE.CylinderGeometry(0.14,0.18,1.4,8),matte('#6b4a32')),0,0.7,0);
    const col=R()<0.25?['#e0894a','#d9733a']:['#7fae5a','#6a9a4a']; for(const [a,b,c,r] of [[0,1.9,0,0.95],[0.6,1.6,0.2,0.7],[-0.6,1.7,0.1,0.72],[0,2.5,0,0.6]]) put(tr,mesh(new THREE.SphereGeometry(r,18,14),matte(col[(a>0)|0])),a,b,c); tr.scale.setScalar(0.9+R()*0.5); }
  const looks=[{skin:P.skin1,shirt:'#8a4a8a',hair:'bob',hat:'band',hatColor:'#5a3a5a'},{skin:P.skin2,shirt:'#4a4a4a',hair:'short',hat:'hat',hatColor:'#3a3a3a'},{skin:P.skin3,shirt:'#6a5a3a',hair:'curly',hairColor:'#2b211c'},
    {skin:P.skin1,shirt:'#c98a3a',hair:'short',hat:'cap',hatColor:'#a86a2a',lead:true},{skin:P.skin2,shirt:'#5a8a4a',hair:'bun',hairColor:'#6b4a32'},{skin:P.skin3,shirt:'#b0663a',hair:'short',hat:'band',hatColor:'#7a3a2a'}];
  const scarfC=['#d9483a','#3a6ad9','#e8c34a','#c0392b','#2f9e44','#7c3aed']; const ppl=[]; let lead=null; looks.forEach((o,i)=>{ const a=makePerson({...o,scale:o.lead?1.08:0.95}); a.g.position.set(-3.75+i*1.5,0,0); a.g.rotation.y=0.35; s.add(a.g); ppl.push(a);
    const belt=put(a.g,mesh(new THREE.TorusGeometry(0.285,0.03,8,28),matte('#3a2a1e')),0,0.66,0); belt.rotation.x=Math.PI/2; put(a.g,mesh(new THREE.BoxGeometry(0.09,0.07,0.03),new THREE.MeshStandardMaterial({color:'#d8b45a',metalness:0.7,roughness:0.35})),0,0.66,0.29);
    for(const y of [0.84,0.98]) put(a.g,mesh(new THREE.SphereGeometry(0.022,8,6),matte('#f2ead8')),0,y,0.275);
    const sc=put(a.g,mesh(new THREE.TorusGeometry(0.17,0.045,8,20),matte(scarfC[i])),0,1.13,0.02); sc.rotation.x=Math.PI/2; const knot=put(a.g,mesh(new THREE.ConeGeometry(0.07,0.16,4),matte(scarfC[i])),0,1.03,0.17); knot.rotation.x=Math.PI;
    if(i%2===0) a.hold(lpMate(0.2,{smooth:true})); else { const tm=lpTermo(0.36,['#2c6e9e','#c0392b','#2f9e44'][i%3],true); put(a.armL,tm,0,-0.62,0.05); }
    if(o.lead){ lead=a; const pole=put(a.g,new THREE.Group(),0,0,0); put(pole,mesh(new THREE.CylinderGeometry(0.02,0.02,0.36,6),matte('#3a2a20')),0,1.93,-0.05); const fl=put(pole,mesh(new THREE.PlaneGeometry(0.26,0.16),matte('#f4efe4')),0.13,2.03,-0.05); fl.material.side=THREE.DoubleSide; pole.userData.flag=fl; a.flag=fl; } });
  const flow=p.shot==='flow'; let A,B,L; if(flow){ A=V(-5.5,3.6,17.5); B=V(0.6,1.8,6.4); L=V(0,0.6,0); } else if(p.shot==='lead'){ A=V(0.2,1.9,8.2); B=V(0.6,1.8,6.4); L=V(0.75,1.55,0); } else { A=V(-5.5,3.6,17.5); B=V(-2.5,3.4,17); L=V(0,0.6,0); }
  const cues=[{u:0.04,type:'birds'}];
  return { scene:s, camera:cam, aperture:p.shot==='lead'?0.0016:0.0012, maxblur:0.01, people:ppl, cues, update(u,t){ let l;
      if(flow){ const sw=p.switchU??0.45; const k1=clamp(u/sw), k2=ease(clamp((u-sw+0.08)/(1-sw+0.04)));
        const wide=V(-5.5+3*ease(k1),3.6-0.2*k1,17.5-0.5*k1), close=V(0.2+0.4*k2,1.9-0.1*k2,8.2-1.8*k2); cam.position.lerpVectors(wide,close,k2); l=V(0,0.6,0).lerp(V(0.75,1.55,0),k2); cam.fov=40-14*k2; cam.updateProjectionMatrix(); s.fog.near=17-8*k2; s.fog.far=52-18*k2; }
      else { const e=ease(u); cam.position.lerpVectors(A,B,e); l=L.clone(); } cam.lookAt(l);
      smoke.forEach((sp,i)=>{ const ph=(t*0.12+i/smoke.length)%1; sp.position.set(8.3+ph*0.8+Math.sin(ph*6+i)*0.2,2.9+ph*2.4,-8.8); sp.scale.setScalar(0.5+ph*1.6); sp.material.opacity=0.5*(1-ph); });
      flies.forEach((b,i)=>{ const a=t*0.5+i*1.7; b.position.set(Math.sin(a)*3+(i-1.5)*2,0.9+Math.sin(a*2.3)*0.3,1.2+Math.cos(a*0.8)*1.2); b.rotation.y=-a; b.children.forEach(w=>w.rotation.y=w.userData.sd*(0.3+0.9*Math.abs(Math.sin(t*18+i)))); });
      motes.rotation.y=t*0.02; motes.position.y=Math.sin(t*0.5)*0.05;
      ppl.forEach((a,i)=>{ a.g.position.y=Math.abs(Math.sin(t*2.2+i))*0.015; a.head.rotation.y=Math.sin(t*0.8+i*1.3)*0.15; }); if(lead) lead.flag.rotation.y=Math.sin(t*4)*0.25;
      return cam.position.distanceTo((p.shot==='lead'||flow)?lead.g.position.clone().add(V(0,1.3,0)):l); },
    overlay:(c,u,t,sh)=>{ c.save(); const dur=sh?.dur||3; let sw=p.switchU??0.45; if(p.switchWord&&E.tl){ const w=E.tl.words.find(w=>w.t>=sh.start&&new RegExp(p.switchWord,'i').test(w.w)); if(w) sw=(w.t-sh.start)/dur; }
      const boxA=p.box, boxB=p.box2; const fadeA=flowFade(u,0,sw,dur), fadeB=flowFade(u,sw,1.2,dur);
      if(p.shot==='flow'){ drawMeadowBox(c,boxA,fadeA); if(boxB) drawMeadowBox(c,boxB,fadeB); if(p.tag&&lead&&u>sw) drawMeadowTag(c,p.tag,lead,cam,easeOutBack(clamp((u-sw)*dur/0.3-0.4))); c.restore(); return; }
      if(p.tag&&lead){ const v=lead.g.position.clone().add(V(0,2.5,0)).project(cam); const x=(v.x*0.5+0.5)*W, y=(-v.y*0.5+0.5)*H; const a=easeOutBack(clamp((u*(sh?.dur||3)-0.3)/0.25)); if(a>0.01){ c.translate(x,y-30); c.scale(a,a); c.textAlign='center'; c.textBaseline='middle';
        c.font='600 46px "Cormorant Garamond", serif'; c.letterSpacing='5px'; const t1=p.tag.title.toUpperCase(); const w1=c.measureText(t1).width; c.font='500 32px Montserrat'; c.letterSpacing='0px'; const w2=p.tag.sub?c.measureText(p.tag.sub).width:0; const w=Math.max(w1,w2)+64, h=p.tag.sub?120:76;
        c.fillStyle='rgba(28,24,20,0.86)'; c.beginPath(); c.roundRect(-w/2,-h/2,w,h,8); c.fill(); c.font='600 46px "Cormorant Garamond", serif'; c.letterSpacing='5px'; c.fillStyle='#e8c97a'; c.fillText(t1,0,p.tag.sub?-22:2); c.letterSpacing='0px'; if(p.tag.sub){ c.font='500 32px Montserrat'; c.fillStyle='#f2ede4'; c.fillText(p.tag.sub,0,26); } c.setTransform(1,0,0,1,0,0); } }
      if(p.box){ const a=easeOut(clamp((u*(sh?.dur||3)-0.15)/0.3)); c.globalAlpha=a; c.font='600 54px "Cormorant Garamond", serif'; c.letterSpacing='3px'; const lines=p.box.lines.map(l=>l.toUpperCase()); const w=Math.max(...lines.map(l=>c.measureText(l).width))+90, h=lines.length*64+50;
        const top=p.box.pos==='bottom'; const x=top?W/2-w/2:W-w-40, y=top?1560:280; c.fillStyle='rgba(28,24,20,0.86)'; c.fillRect(x,y,w,h); c.strokeStyle='rgba(232,201,122,0.35)'; c.lineWidth=2; c.strokeRect(x+8,y+8,w-16,h-16); c.fillStyle='#f4efe4'; c.textAlign='center'; c.textBaseline='middle'; lines.forEach((l,i)=>c.fillText(l,x+w/2,y+25+32+i*64)); c.letterSpacing='0px'; c.globalAlpha=1; }
      c.restore(); } }; };

// ---- prado template: sunny meadow, toy figures with floating ball hands (no arms), props sit in the hand ----
// p.people:[{shirt,pants,hair:'short'|'side'|'bob'|'bun'|'bald',hairColor,glasses,scale,hold:'mate'|'termo'|'yerba'|'both',mate,face,turn}]
// p.place: prado | cocina | oficina | plaza | patio | playa | living | selva | super | mercado | yerbal | galpon | bano | ruta ; p.night
// p.props: auto camioneta colectivo camion mesa banco fogata pileta_lona banera changuito yaguarete perro palomas bolsas sombrilla heladerita reposera enredadera choza puesto sofa heladera jarra
// p.hero {item,kind,type,variant,animate,face} | p.compare [{item,label},{item,label}] | p.sign {kind:'text'|'map',text,sub,countries}; people: sit, gest (think|point|shrug|talk|whisper|receive|offer|phone|blow|shake), p.pass [from,to] (hand-over)
// p.shot: camera plan (see `plans` in T.prado: 14 set-ups and 15 moves), p.focus (index), p.pair [i,j] (face each other), p.props [{type,x,z,rot,color,drive}], p.hero {item,kind,type,face}
const toyCache=new Map(); const toy=(c,r=0.6)=>{ const k=c+'|'+r; if(!toyCache.has(k)) toyCache.set(k,new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:0})); return toyCache.get(k); };
const BALL={skins:['#f6cfb4','#f8d9c4','#f4c9ac'],hair:'#3a2416',shirts:['#e5483a','#2f6fd0','#f2a922','#2f9e6e','#8a4fd0','#ef7a3a'],pants:['#34425a','#5a4636','#3f4a3a']};
function yerbaLabelTex(){ const c=document.createElement('canvas'); c.width=256; c.height=320; const g=c.getContext('2d'); g.fillStyle='#fbf3df'; g.fillRect(0,0,256,320); g.strokeStyle='#2f7d3a'; g.lineWidth=10; g.strokeRect(12,12,232,296);
  g.fillStyle='#2f7d3a'; g.textAlign='center'; g.textBaseline='middle'; g.font='900 62px Montserrat'; g.fillText('YERBA',128,92); g.font='800 44px Montserrat'; g.fillText('MATE',128,146);
  g.save(); g.translate(128,232); for(const a of [-0.6,0,0.6]){ g.save(); g.rotate(a); g.beginPath(); g.ellipse(0,-26,16,36,0,0,Math.PI*2); g.fill(); g.restore(); } g.restore(); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
function ballYerba(){ const g=new THREE.Group(); put(g,mesh(new THREE.BoxGeometry(0.5,0.7,0.3),toy('#35a04a',0.75)),0,0.35,0); put(g,mesh(new THREE.BoxGeometry(0.5,0.05,0.3),toy('#f2c230',0.75)),0,0.62,0);
  const top=put(g,mesh(new THREE.BoxGeometry(0.5,0.1,0.12),toy('#2b8a3e',0.75)),0,0.74,0); put(g,mesh(new THREE.BoxGeometry(0.2,0.04,0.14),toy('#f4efe4',0.7)),0,0.76,0);
  const lb=put(g,mesh(new THREE.PlaneGeometry(0.36,0.45),new THREE.MeshStandardMaterial({map:yerbaLabelTex(),roughness:0.8}),false,true),0,0.32,0.152); return g; }
// ---- toy3d kit: flags for shirts, bombilla kinds, small things to hold, table and bench, cars ----
const flagCache=new Map();
function flagTex(code){ if(flagCache.has(code)) return flagCache.get(code); const c=document.createElement('canvas'); c.width=300; c.height=200; const g=c.getContext('2d'); const FW=300,FH=200;
  const bands=cols=>cols.forEach((col,i)=>{ g.fillStyle=col; g.fillRect(0,i*FH/cols.length,FW,FH/cols.length+1); });
  const sunD=(x,y,r)=>{ g.fillStyle='#f6b40e'; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); for(let i=0;i<12;i++){ const a=i*Math.PI/6; g.beginPath(); g.moveTo(x+Math.cos(a-0.14)*r,y+Math.sin(a-0.14)*r); g.lineTo(x+Math.cos(a)*r*1.75,y+Math.sin(a)*r*1.75); g.lineTo(x+Math.cos(a+0.14)*r,y+Math.sin(a+0.14)*r); g.fill(); } };
  const star=(x,y,r)=>{ g.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, q=i%2?r*0.42:r; g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } g.closePath(); g.fill(); };
  if(code==='ar'){ bands(['#74acdf','#ffffff','#74acdf']); sunD(150,100,17); }
  else if(code==='uy'){ g.fillStyle='#ffffff'; g.fillRect(0,0,FW,FH); g.fillStyle='#0038a8'; for(let i=0;i<4;i++) g.fillRect(0,(i*2+1)*FH/9,FW,FH/9); g.fillStyle='#ffffff'; g.fillRect(0,0,112,112); sunD(56,56,20); }
  else if(code==='py'){ bands(['#d52b1e','#ffffff','#0038a8']); g.strokeStyle='#2a2a2a'; g.lineWidth=4; g.beginPath(); g.arc(150,100,21,0,7); g.stroke(); g.fillStyle='#f6b40e'; star(150,100,12); }
  else if(code==='br'){ g.fillStyle='#009c3b'; g.fillRect(0,0,FW,FH); g.fillStyle='#ffdf00'; g.beginPath(); g.moveTo(150,18); g.lineTo(276,100); g.lineTo(150,182); g.lineTo(24,100); g.closePath(); g.fill(); g.fillStyle='#002776'; g.beginPath(); g.arc(150,100,46,0,7); g.fill(); g.strokeStyle='#ffffff'; g.lineWidth=7; g.beginPath(); g.arc(150,152,72,-2.3,-0.85); g.stroke(); }
  else if(code==='cl'){ g.fillStyle='#ffffff'; g.fillRect(0,0,FW,100); g.fillStyle='#d52b1e'; g.fillRect(0,100,FW,100); g.fillStyle='#0039a6'; g.fillRect(0,0,100,100); g.fillStyle='#ffffff'; star(50,50,30); }
  else if(code==='de'){ bands(['#111111','#dd0000','#ffce00']); }
  else { g.fillStyle='#ffffff'; g.fillRect(0,0,FW,FH); }
  g.strokeStyle='rgba(0,0,0,0.28)'; g.lineWidth=8; g.strokeRect(0,0,FW,FH); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; flagCache.set(code,t); return t; }
// bombilla kinds: recta | curva | pico_loro | resorte | paleta | cana | alpaca
function ballBombilla(kind='recta',L=0.6){ const g=new THREE.Group(); const gold=kind==='alpaca', cane=kind==='cana'; const tubeM=cane?toy('#c9a56a',0.8):new THREE.MeshStandardMaterial({color:gold?'#d8b04a':'#cfd3d8',roughness:0.3,metalness:0.8}); const dk=toy('#3a3a3a',0.5);
  const r=cane?0.017:0.012; const bent=kind==='curva'||kind==='pico_loro'; const L1=bent?L*0.72:L; put(g,mesh(new THREE.CylinderGeometry(r,r,L1,10),tubeM),0,L1/2+0.03,0);
  if(bent){ const j=put(g,new THREE.Group(),0,L1+0.03,0); j.rotation.z=kind==='curva'?-0.55:-0.3; put(j,mesh(new THREE.SphereGeometry(r*1.05,10,8),tubeM),0,0,0); const L2=L-L1; put(j,mesh(new THREE.CylinderGeometry(r,r,L2,10),tubeM),0,L2/2,0);
    const mp=put(j,mesh(new THREE.CylinderGeometry(r*1.5,r*1.2,0.05,10),tubeM),0,L2+0.02,0); mp.scale.z=0.55; if(kind==='pico_loro'){ const b=put(j,mesh(new THREE.ConeGeometry(r*1.9,0.09,10),tubeM),0.02,L2+0.075,0); b.rotation.z=-0.7; b.scale.z=0.5; } }
  else { const mp=put(g,mesh(new THREE.CylinderGeometry(r*1.6,r*1.2,0.055,10),tubeM),0,L+0.05,0); mp.scale.z=0.55; }
  if(kind==='resorte'){ for(let i=0;i<7;i++){ const q=put(g,mesh(new THREE.TorusGeometry(0.026,0.006,6,16),tubeM),0,0.012+i*0.013,0); q.rotation.x=Math.PI/2; } }
  else if(kind==='paleta'){ const f=put(g,mesh(new THREE.SphereGeometry(0.034,14,10),tubeM),0,0.05,0); f.scale.set(1.45,1.9,0.32); for(const [x,y] of [[-0.02,0.07],[0.02,0.07],[0,0.05],[-0.02,0.03],[0.02,0.03]]) put(g,mesh(new THREE.SphereGeometry(0.005,6,5),dk,false,false),x,y,0.011); }
  else if(cane){ for(const y of [0.14,0.3,0.46]) put(g,mesh(new THREE.TorusGeometry(r*1.05,0.004,6,14),toy('#8a6a3a',0.8)),0,y*L/0.6,0).rotation.x=Math.PI/2; put(g,mesh(new THREE.CylinderGeometry(r,r*0.7,0.04,10),toy('#8a6a3a',0.8)),0,0.02,0); }
  else { const f=put(g,mesh(new THREE.SphereGeometry(0.03,14,10),tubeM),0,0.045,0); f.scale.set(1,1.7,0.5); }
  if(gold){ for(const y of [0.2,0.36]) put(g,mesh(new THREE.SphereGeometry(0.022,12,10),tubeM),0,y*L/0.6,0).scale.y=0.7; put(g,mesh(new THREE.SphereGeometry(0.012,8,6),toy('#c0392b',0.3)),0,0.28*L/0.6,0.014); }
  return g; }
function ballBombillaRack(kinds){ const g=new THREE.Group(); const n=kinds.length, w=0.16*n+0.1; put(g,mesh(new THREE.BoxGeometry(w,0.07,0.2),toy('#9a6a42',0.85)),0,0.035,0);
  kinds.forEach((k,i)=>{ const b=put(g,ballBombilla(k,0.62),(i-(n-1)/2)*0.16,0.04,0); b.rotation.set(-0.1,0.25,(i-(n-1)/2)*-0.05); }); return g; }
// small things a figure can hold or that stand on the table: celular | facturas | azucarera | bizcochitos | matera | termometro
function ballItem(kind){ const g=new THREE.Group();
  if(kind==='celular'){ const b=put(g,mesh(new THREE.BoxGeometry(0.1,0.19,0.016),toy('#22262c',0.4)),0,0.1,0); put(g,mesh(new THREE.PlaneGeometry(0.085,0.165),new THREE.MeshStandardMaterial({color:'#8fd6ff',emissive:'#5fbfff',emissiveIntensity:0.6,roughness:0.3}),false,false),0,0.1,0.0086); g.rotation.x=-0.2; }
  else if(kind==='facturas'){ put(g,mesh(new THREE.CylinderGeometry(0.17,0.15,0.018,28),toy('#fbf7ee',0.5)),0,0.009,0); const tan=toy('#d99a4e',0.75); for(const [x,z,a] of [[-0.06,0.03,0.3],[0.06,0.04,2.2],[0,-0.06,4.1]]){ const m=put(g,mesh(new THREE.TorusGeometry(0.05,0.022,8,16,Math.PI*1.25),tan),x,0.04,z); m.rotation.set(Math.PI/2,0,a); } }
  else if(kind==='azucarera'){ put(g,mesh(new THREE.CylinderGeometry(0.075,0.07,0.13,24),toy('#fbf7ee',0.4)),0,0.065,0); put(g,mesh(new THREE.CylinderGeometry(0.078,0.078,0.02,24),toy('#d94a3a',0.5)),0,0.14,0); put(g,mesh(new THREE.SphereGeometry(0.02,10,8),toy('#d94a3a',0.5)),0,0.165,0); put(g,mesh(new THREE.BoxGeometry(0.09,0.05,0.004),toy('#d94a3a',0.6),false,false),0,0.07,0.074); }
  else if(kind==='bizcochitos'){ put(g,mesh(new THREE.BoxGeometry(0.17,0.22,0.07),toy('#f2b632',0.7)),0,0.11,0); put(g,mesh(new THREE.BoxGeometry(0.172,0.07,0.072),toy('#c0392b',0.7)),0,0.12,0); put(g,mesh(new THREE.BoxGeometry(0.17,0.025,0.03),toy('#e0a020',0.7)),0,0.232,0); }
  else if(kind==='matera'){ put(g,mesh(new THREE.BoxGeometry(0.28,0.2,0.15),toy('#8a5a36',0.85)),0,0.1,0); put(g,mesh(new THREE.BoxGeometry(0.285,0.03,0.155),toy('#6b4428',0.85)),0,0.185,0); const h=put(g,mesh(new THREE.TorusGeometry(0.09,0.012,8,20,Math.PI),toy('#6b4428',0.85)),0,0.2,0);
    put(g,mesh(new THREE.CylinderGeometry(0.045,0.045,0.16,16),toy('#2c6e9e',0.5)),0.07,0.26,0); put(g,mesh(new THREE.CylinderGeometry(0.03,0.045,0.04,16),steelM),0.07,0.36,0); const m=makeMate('calabaza',{bombilla:true}).g; m.scale.setScalar(0.14); put(g,m,-0.07,0.2,0); }
  else if(kind==='termometro'){ put(g,mesh(new THREE.CylinderGeometry(0.008,0.004,0.22,8),steelM),0,0.11,0); put(g,mesh(new THREE.BoxGeometry(0.07,0.07,0.022),toy('#f4f6f8',0.4)),0,0.25,0); put(g,mesh(new THREE.PlaneGeometry(0.05,0.035),new THREE.MeshStandardMaterial({color:'#bfe8c0',emissive:'#7fd08a',emissiveIntensity:0.5}),false,false),0,0.255,0.0115); }
  else return null; return g; }
const BALL_ITEMS=['celular','facturas','azucarera','bizcochitos','matera','termometro'];
function ballTable(){ const g=new THREE.Group(); const w=toy('#b9824f',0.8), d=toy('#8f5f38',0.85); put(g,mesh(new THREE.CylinderGeometry(0.62,0.62,0.06,36),w),0,0.47,0); put(g,mesh(new THREE.CylinderGeometry(0.09,0.12,0.44,16),d),0,0.22,0); put(g,mesh(new THREE.CylinderGeometry(0.34,0.36,0.04,24),d),0,0.02,0); return g; }
function ballPicnic(){ const g=new THREE.Group(); const w=toy('#b9824f',0.8), d=toy('#8f5f38',0.85); put(g,mesh(new THREE.BoxGeometry(1.5,0.06,0.7),w),0,0.5,0); for(const sz of [-1,1]){ put(g,mesh(new THREE.BoxGeometry(1.5,0.05,0.24),w),0,0.27,sz*0.62); for(const sx of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.07,0.5,0.07),d),sx*0.6,0.25,sz*0.26); for(const sx of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.06,0.27,0.06),d),sx*0.6,0.135,sz*0.62); } return g; }
function ballBench(){ const g=new THREE.Group(); const w=toy('#b9824f',0.8), d=toy('#3f4a55',0.6); put(g,mesh(new THREE.BoxGeometry(1.3,0.06,0.36),w),0,0.36,0); const b=put(g,mesh(new THREE.BoxGeometry(1.3,0.3,0.05),w),0,0.62,-0.17); b.rotation.x=-0.12; for(const sx of [-1,1]){ put(g,mesh(new THREE.BoxGeometry(0.06,0.36,0.34),d),sx*0.55,0.18,0); put(g,mesh(new THREE.BoxGeometry(0.05,0.4,0.05),d),sx*0.55,0.56,-0.17); } return g; }
// toy cars: auto | camioneta | colectivo (nose points to +x); userData.wheels spin while driving
function ballCar(type='auto',color){ const g=new THREE.Group(); const wheels=[]; const tyre=toy('#2a2a2e',0.8), hub=toy('#d9dde2',0.4), glass=new THREE.MeshStandardMaterial({color:'#9fd4f2',roughness:0.15,metalness:0.2}), lamp=new THREE.MeshStandardMaterial({color:'#fff6c8',emissive:'#ffe9a0',emissiveIntensity:0.7});
  const wheel=(x,z,r)=>{ const w=put(g,new THREE.Group(),x,r,z); const t=put(w,mesh(new THREE.CylinderGeometry(r,r,r*0.7,20),tyre),0,0,0); t.rotation.x=Math.PI/2; const h=put(w,mesh(new THREE.CylinderGeometry(r*0.5,r*0.5,r*0.72,12),hub),0,0,0); h.rotation.x=Math.PI/2; put(w,mesh(new THREE.BoxGeometry(r*0.9,r*0.16,r*0.74),tyre),0,0,0); wheels.push(w); };
  if(type==='camion'){ const c=toy(color||'#d94a3a',0.5); put(g,mesh(new THREE.BoxGeometry(3.7,0.16,0.95),toy('#3a3f47',0.6)),0,0.36,0); put(g,mesh(new THREE.BoxGeometry(1.0,1.0,1.12),c),1.35,0.94,0); put(g,mesh(new THREE.BoxGeometry(0.04,0.45,0.96),glass),1.86,1.1,0); for(const sz of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.5,0.4,0.04),glass),1.4,1.12,sz*0.565);
    put(g,mesh(new THREE.BoxGeometry(2.5,1.5,1.2),toy('#f4f6f8',0.6)),-0.5,1.19,0); put(g,mesh(new THREE.BoxGeometry(2.52,0.45,1.22),toy('#35a04a',0.6)),-0.5,1.15,0); for(const sz of [-1,1]) put(g,mesh(new THREE.SphereGeometry(0.07,10,8),lamp,false,false),1.86,0.62,sz*0.4); for(const x of [-1.35,-0.6,1.3]) for(const sz of [-1,1]) wheel(x,sz*0.52,0.27); }
  else if(type==='colectivo'){ const c=toy(color||'#3f8fd8',0.5); put(g,mesh(new THREE.BoxGeometry(3.4,1.15,1.15),c),0,0.88,0); put(g,mesh(new THREE.BoxGeometry(3.42,0.2,1.17),toy('#f4f6f8',0.5)),0,0.52,0); put(g,mesh(new THREE.BoxGeometry(2.9,0.42,1.17),glass),-0.12,1.08,0); put(g,mesh(new THREE.BoxGeometry(0.04,0.55,0.98),glass),1.71,1.02,0);
    put(g,mesh(new THREE.BoxGeometry(3.3,0.06,1.05),toy('#f4f6f8',0.5)),0,1.48,0); put(g,mesh(new THREE.BoxGeometry(0.03,0.16,0.6),toy('#1d1d1d',0.5)),1.715,1.38,0); for(const sz of [-1,1]) put(g,mesh(new THREE.SphereGeometry(0.07,10,8),lamp,false,false),1.7,0.5,sz*0.4); for(const x of [-1.05,1.05]) for(const sz of [-1,1]) wheel(x,sz*0.56,0.27); }
  else { const c=toy(color||(type==='camioneta'?'#d94a3a':'#f2a922'),0.45); const len=type==='camioneta'?2.3:1.95; put(g,mesh(new THREE.BoxGeometry(len,0.42,0.98),c),0,0.44,0); for(const sx of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.1,0.14,1.0),toy('#d9dde2',0.4)),sx*(len/2),0.3,0);
    if(type==='camioneta'){ put(g,mesh(new THREE.BoxGeometry(0.85,0.44,0.9),glass),0.25,0.86,0); put(g,mesh(new THREE.BoxGeometry(0.9,0.05,0.94),c),0.25,1.1,0); for(const sz of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.95,0.22,0.05),c),-0.66,0.74,sz*0.465); put(g,mesh(new THREE.BoxGeometry(0.05,0.22,0.98),c),-1.13,0.74,0); }
    else { put(g,mesh(new THREE.BoxGeometry(1.05,0.4,0.88),glass),-0.1,0.84,0); put(g,mesh(new THREE.BoxGeometry(0.95,0.05,0.9),c),-0.1,1.06,0); for(const x of [-0.6,0.4]) put(g,mesh(new THREE.BoxGeometry(0.06,0.4,0.9),c),x,0.84,0); }
    for(const sz of [-1,1]){ put(g,mesh(new THREE.SphereGeometry(0.065,10,8),lamp,false,false),len/2,0.5,sz*0.34); put(g,mesh(new THREE.SphereGeometry(0.05,8,6),toy('#d43a3a',0.4),false,false),-len/2,0.5,sz*0.36); } for(const x of [-len*0.32,len*0.32]) for(const sz of [-1,1]) wheel(x,sz*0.5,0.21); }
  g.userData.wheels=wheels; return g; }
// ---- toy3d kit 2: yerba heaps, plants, jug, bag, fridge, cut-open mate, signs with text or a map ----
function ballYerbaHeap(kind='con_palo'){ const g=new THREE.Group(); put(g,mesh(new THREE.CylinderGeometry(0.42,0.3,0.2,28),toy('#a8733f',0.8)),0,0.1,0); const c=kind==='brasil'?'#7fe04a':kind==='sin_palo'?'#6f9440':'#8aa955';
  const h=put(g,mesh(new THREE.SphereGeometry(0.39,28,16,0,Math.PI*2,0,Math.PI/2),toy(c,0.95)),0,0.19,0); h.scale.y=kind==='brasil'?0.5:0.7; const r=rng(kind.length*7+3);
  if(kind==='con_palo') for(let i=0;i<26;i++){ const a=r()*6.28, d=r()*0.3; const st=put(g,mesh(new THREE.CylinderGeometry(0.012,0.012,0.11,5),toy('#d9c08f',0.8)),Math.cos(a)*d,0.21+(0.33-d)*0.62,Math.sin(a)*d); st.rotation.set(r()*3,r()*3,r()*3); }
  if(kind!=='brasil') for(let i=0;i<30;i++){ const a=r()*6.28, d=r()*0.33; put(g,mesh(new THREE.SphereGeometry(0.03,6,5),toy(i%2?'#5f8436':'#a3bf6a',0.95)),Math.cos(a)*d,0.2+(0.36-d)*0.6,Math.sin(a)*d).scale.set(1.4,0.4,1); } return g; }
function ballLeaf(s=1,c='#3f8a3a'){ const l=mesh(new THREE.SphereGeometry(0.1*s,12,8),toy(c,0.8)); l.scale.set(0.55,0.14,1.25); return l; }
function ballBranch(n=7){ const g=new THREE.Group(); const st=put(g,mesh(new THREE.CylinderGeometry(0.014,0.02,0.9,6),toy('#7a5334',0.9)),0,0.45,0); st.rotation.z=0.12; for(let i=0;i<n;i++){ const y=0.12+i*0.11, sx=i%2?1:-1; const l=put(g,ballLeaf(1.25,i%3?'#3f8a3a':'#56a247'),sx*0.13-y*0.12,y+0.05,0.02*sx); l.rotation.set(0.3,sx*1.1,sx*0.5); } put(g,ballLeaf(1.3,'#56a247'),-0.12,0.95,0).rotation.set(0.2,0,0.2); return g; }
function ballShrub(){ const g=new THREE.Group(); put(g,mesh(new THREE.SphereGeometry(0.42,20,10,0,Math.PI*2,0,Math.PI/2),toy('#b5563c',0.95)),0,0,0).scale.y=0.25; put(g,mesh(new THREE.CylinderGeometry(0.03,0.045,0.5,8),toy('#7a5334',0.9)),0,0.3,0); const r=rng(17); for(let i=0;i<34;i++){ const a=r()*6.28, e=0.2+r()*1.1; const l=put(g,ballLeaf(1.15,['#3f8a3a','#56a247','#2f7a34'][i%3]),Math.cos(a)*Math.sin(e)*0.32,0.62+Math.cos(e)*0.3,Math.sin(a)*Math.sin(e)*0.32); l.rotation.set(r()*1.2-0.6,a,r()*1.2-0.6); } return g; }
function ballGourdVine(){ const g=new THREE.Group(); const w=toy('#8f5f38',0.85); for(const sx of [-1,1]) put(g,mesh(new THREE.CylinderGeometry(0.035,0.04,1.3,8),w),sx*0.55,0.65,0); put(g,mesh(new THREE.CylinderGeometry(0.03,0.03,1.2,8),w),0,1.3,0).rotation.z=Math.PI/2;
  const prof=[[0.001,0],[0.2,0.01],[0.33,0.08],[0.42,0.2],[0.45,0.34],[0.42,0.48],[0.35,0.6],[0.2,0.72],[0.1,0.86],[0.07,1.0]].map(q=>new THREE.Vector2(q[0],q[1])); [[-0.3,'#8fb85a',0.26],[0.05,'#c9a56a',0.3],[0.36,'#a9c26a',0.22]].forEach(([x,c,sc])=>{ const go=put(g,mesh(new THREE.LatheGeometry(prof,24),toy(c,0.8)),x,1.27-sc,0); go.scale.setScalar(sc); go.userData.gourd=true; });
  for(let i=0;i<9;i++){ const l=put(g,ballLeaf(1.5,i%2?'#3f8a3a':'#56a247'),-0.5+i*0.125,1.36+Math.sin(i*1.7)*0.05,Math.cos(i*2.3)*0.07); l.rotation.set(i,i*1.3,0.3); } return g; }
function ballJug(){ const g=new THREE.Group(); const gl=new THREE.MeshStandardMaterial({color:'#dff3ff',transparent:true,opacity:0.38,roughness:0.08,side:THREE.DoubleSide,depthWrite:false}); put(g,mesh(new THREE.CylinderGeometry(0.24,0.2,0.62,28,1,true),gl,false,true),0,0.31,0); put(g,mesh(new THREE.CylinderGeometry(0.2,0.2,0.02,28),toy('#cfe9f7',0.2)),0,0.01,0);
  put(g,mesh(new THREE.CylinderGeometry(0.225,0.195,0.46,28),new THREE.MeshStandardMaterial({color:'#8fd0f5',transparent:true,opacity:0.6,roughness:0.1})),0,0.25,0); const h=put(g,mesh(new THREE.TorusGeometry(0.15,0.022,8,20,Math.PI),toy('#cfe9f7',0.2)),0.27,0.34,0); h.rotation.z=-Math.PI/2;
  for(let i=0;i<7;i++){ const c=put(g,mesh(new THREE.BoxGeometry(0.1,0.1,0.1),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0.85,roughness:0.15}),false),Math.cos(i*1.9)*0.1,0.36+((i*37)%9)*0.014,Math.sin(i*1.9)*0.1); c.rotation.set(i,i*0.7,i*0.4); } for(let i=0;i<5;i++) put(g,ballLeaf(0.7,'#3f8a3a'),Math.cos(i*2.4)*0.12,0.2+i*0.04,Math.sin(i*2.4)*0.12).rotation.set(i,i,i); return g; }
function ballNylonBag(){ const g=new THREE.Group(); const b=put(g,mesh(new THREE.SphereGeometry(0.3,24,16),new THREE.MeshStandardMaterial({color:'#f4f8fb',transparent:true,opacity:0.45,roughness:0.15,depthWrite:false}),false,true),0,0.27,0); b.scale.set(1,0.9,0.85); const y=put(g,mesh(new THREE.SphereGeometry(0.25,20,14),toy('#8aa955',0.95)),0,0.22,0); y.scale.set(1,0.72,0.82);
  put(g,mesh(new THREE.ConeGeometry(0.09,0.2,10),toy('#f4f8fb',0.3)),0,0.6,0).rotation.x=Math.PI; put(g,mesh(new THREE.TorusGeometry(0.05,0.022,8,14),toy('#f4f8fb',0.3)),0,0.52,0).rotation.x=Math.PI/2; for(const sx of [-1,1]) put(g,mesh(new THREE.ConeGeometry(0.05,0.2,6),toy('#f4f8fb',0.3)),sx*0.09,0.68,0).rotation.z=-sx*0.6; return g; }
function ballFridge(){ const g=new THREE.Group(); put(g,mesh(new THREE.BoxGeometry(0.6,1.15,0.55),toy('#f4f6f8',0.35)),0,0.575,0); put(g,mesh(new THREE.BoxGeometry(0.61,0.015,0.56),toy('#c9ced4',0.4)),0,0.78,0); for(const y of [0.5,0.95]) put(g,mesh(new THREE.BoxGeometry(0.035,0.24,0.04),toy('#c9ced4',0.3)),0.23,y,0.29); return g; }
function ballTermoVar(kind){ const g=makeTermo(kind==='abollado'?'#5f7f8f':'#2c6e9e'); const r=rng(9); if(kind==='abollado') for(let i=0;i<7;i++){ const a=r()*6.28; put(g,mesh(new THREE.SphereGeometry(0.07,10,8),toy('#3f5661',0.6),false),Math.cos(a)*0.2,0.2+r()*0.85,Math.sin(a)*0.2).scale.set(1,1,0.35); }
  const cols=['#e5483a','#f2c230','#2f9e6e','#ffffff','#ef7a3a','#8a4fd0']; for(let i=0;i<(kind==='abollado'?3:8);i++){ const a=-1.2+i*0.42+(i%2)*0.2, y=0.25+((i*53)%8)*0.1; const st=put(g,mesh(new THREE.CircleGeometry(0.075,5+(i%3)*3),toy(cols[i%6],0.5),false),Math.sin(a)*0.203,y,Math.cos(a)*0.203); st.rotation.y=a; } return g; }
// mate cut open (the half facing the camera is removed): shows yerba level, dust, wet side, pores
function ballMateCut(o={}){ const g=new THREE.Group(); const pr=[[0,0],[0.2,0.01],[0.33,0.08],[0.42,0.2],[0.45,0.34],[0.42,0.48],[0.35,0.6],[0.29,0.69],[0.28,0.76]]; const rAt=y=>{ for(let i=1;i<pr.length;i++) if(y<=pr[i][1]){ const a=pr[i-1], b=pr[i], k=(y-a[1])/Math.max(1e-6,b[1]-a[1]); return a[0]+(b[0]-a[0])*k; } return pr[pr.length-1][0]; };
  const shape=(y0,y1,inset,half)=>{ const sh=new THREE.Shape(), N=18; const pts=[]; for(let i=0;i<=N;i++){ const y=y0+(y1-y0)*i/N; pts.push([Math.max(0.005,rAt(y)-inset),y]); } if(half){ sh.moveTo(0,y0); pts.forEach(q=>sh.lineTo(-q[0],q[1])); sh.lineTo(0,y1); } else { sh.moveTo(pts[0][0],y0); pts.forEach(q=>sh.lineTo(q[0],q[1])); for(let i=N;i>=0;i--) sh.lineTo(-pts[i][0],pts[i][1]); } sh.closePath(); return new THREE.ShapeGeometry(sh); };
  const layer=(geo,c,z)=>put(g,mesh(geo,new THREE.MeshStandardMaterial({color:c,roughness:0.9,side:THREE.DoubleSide}),false,false),0,0,z);
  put(g,mesh(new THREE.LatheGeometry(pr.map(q=>new THREE.Vector2(Math.max(0.001,q[0]),q[1])),28,Math.PI/2,Math.PI),new THREE.MeshStandardMaterial({color:P.terra,roughness:0.85,side:THREE.DoubleSide})),0,0,0);
  layer(shape(0,0.76,0,false),'#a9563c',0.001); layer(shape(0.045,0.76,0.04,false),'#f3e3c8',0.004); const top=0.045+0.68*(o.level??0.75);
  const levels=[]; for(let i=0;i<=22;i++){ const t1=0.045+0.68*(0.1+i*0.05); const m=layer(shape(0.045,Math.min(t1,0.9),t1>0.76?-0.0:0.04,false),'#8aa955',0.007); m.visible=false; levels.push({t:0.1+i*0.05,m}); } g.userData.levels=levels; const show=lv=>levels.forEach((q,i)=>q.m.visible=Math.abs(q.t-lv)<0.026); show(o.level??0.75);
  if(o.dust==='top') layer(shape(top-0.09,top,0.04,false),'#d3dfa6',0.01); if(o.dust==='bottom') layer(shape(0.045,0.15,0.04,false),'#d3dfa6',0.01); if(o.wet) layer(shape(0.045,top,0.04,true),'#4f6b33',0.012);
  if(o.pores){ const r=rng(5); for(let i=0;i<46;i++){ const y=0.03+r()*0.72, sx=r()<0.5?-1:1; put(g,mesh(new THREE.CircleGeometry(0.008+r()*0.008,8),toy('#6b3423',0.9),false,false),sx*(rAt(y)-0.02),y,0.016); } for(let i=0;i<16;i++){ const y=0.1+r()*0.6; put(g,mesh(new THREE.PlaneGeometry(0.006,0.12),toy('#d9b48a',0.9),false,false),(r()-0.5)*rAt(y)*1.5,y,0.014).rotation.z=(r()-0.5)*0.8; } }
  if(o.mark){ put(g,mesh(new THREE.BoxGeometry(0.98,0.014,0.01),new THREE.MeshStandardMaterial({color:'#ffd84a',emissive:'#ffd84a',emissiveIntensity:0.6}),false,false),0,0.045+0.68*0.75,0.02); }
  const rim=put(g,mesh(new THREE.TorusGeometry(0.28,0.03,12,32,Math.PI),metalM),0,0.765,0); rim.rotation.set(Math.PI/2,0,Math.PI); if(o.bombilla!==false){ const b=put(g,new THREE.Group(),0.1,0.07,0.03); b.rotation.z=-0.2; put(b,mesh(new THREE.CylinderGeometry(0.02,0.02,1.1,10),metalM),0,0.55,0); put(b,mesh(new THREE.SphereGeometry(0.045,12,8),metalM),0,0,0).scale.set(1,1.5,0.5); put(b,mesh(new THREE.CylinderGeometry(0.03,0.025,0.06,10),metalM),0,1.12,0).scale.x=1.4; }
  g.userData.show=show; return g; }
function signTex2(o){ const c=document.createElement('canvas'); c.width=c.height=768; const g=c.getContext('2d'); g.fillStyle='#fbf3df'; g.fillRect(0,0,768,768); g.strokeStyle='#8f5f38'; g.lineWidth=14; g.strokeRect(20,20,728,728); g.textAlign='center'; g.textBaseline='middle';
  const fit=(txt,size,maxW,weight=900)=>{ g.font=weight+' '+size+'px Montserrat'; const w=g.measureText(txt).width; if(w>maxW){ size=Math.floor(size*maxW/w); g.font=weight+' '+size+'px Montserrat'; } return size; };
  if(o.kind==='map'){ const X=x=>170+x*430, Y=y=>150+y*560; const poly=(pts,fill,stroke,lw)=>{ g.beginPath(); pts.forEach((q,i)=>i?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1]))); g.closePath(); if(fill){ g.fillStyle=fill; g.fill(); } if(stroke){ g.strokeStyle=stroke; g.lineWidth=lw||4; g.lineJoin='round'; g.stroke(); } };
    const SA=[[0.22,0.02],[0.36,0],[0.5,0.04],[0.62,0.06],[0.7,0.12],[0.86,0.2],[0.98,0.27],[1,0.33],[0.93,0.42],[0.88,0.52],[0.8,0.6],[0.72,0.66],[0.66,0.74],[0.58,0.8],[0.52,0.88],[0.46,0.97],[0.4,1],[0.36,0.93],[0.34,0.82],[0.33,0.7],[0.31,0.58],[0.28,0.48],[0.2,0.4],[0.1,0.3],[0.06,0.2],[0.12,0.1]];
    const C={ br:[[0.5,0.1],[0.7,0.12],[0.86,0.2],[0.98,0.27],[1,0.33],[0.93,0.42],[0.88,0.52],[0.8,0.6],[0.72,0.66],[0.66,0.7],[0.62,0.62],[0.6,0.54],[0.52,0.5],[0.48,0.4],[0.4,0.34],[0.36,0.24],[0.44,0.18]], ar:[[0.4,0.56],[0.48,0.55],[0.56,0.58],[0.62,0.62],[0.6,0.68],[0.58,0.72],[0.58,0.8],[0.52,0.88],[0.46,0.97],[0.4,1],[0.4,0.9],[0.38,0.78],[0.37,0.66]],
      uy:[[0.6,0.68],[0.66,0.7],[0.66,0.74],[0.62,0.77],[0.58,0.74],[0.58,0.72]], py:[[0.48,0.5],[0.52,0.5],[0.6,0.54],[0.62,0.62],[0.56,0.58],[0.48,0.55]], cl:[[0.33,0.56],[0.37,0.58],[0.37,0.66],[0.38,0.78],[0.4,0.9],[0.4,1],[0.36,0.93],[0.34,0.82],[0.33,0.7]] };
    poly(SA,'#cfe6b8','#7fa866',6); Object.keys(C).forEach(k=>poly(C[k],null,'#9cc084',3)); (o.countries||[]).forEach(k=>{ if(C[k]) poly(C[k],'#f2a922','#b5661a',6); });
    g.fillStyle='#2a2320'; fit(o.text||'',86,640); g.fillText(o.text||'',384,84); if(o.sub){ g.fillStyle='#2f7d3a'; fit(o.sub,40,660,800); g.fillText(o.sub,384,722); } }
  else { const lines=(()=>{ const t=String(o.text||''); if(/\n/.test(t)) return t.split(/\n/); const ws=t.split(' '); if(t.length<=9||ws.length<2) return [t]; const out=[]; let cur=''; ws.forEach(w=>{ if(cur&&(cur+' '+w).length>10){ out.push(cur); cur=w; } else cur=cur?cur+' '+w:w; }); out.push(cur); return out.slice(0,3); })(); g.fillStyle='#2a2320'; const big=fit(lines.reduce((a,b)=>a.length>b.length?a:b,''),o.sub?190:220,650); lines.forEach((l,i)=>g.fillText(l,384,(o.sub?330:384)+(i-(lines.length-1)/2)*big*1.05));
    if(o.sub){ g.fillStyle='#2f7d3a'; const ws=String(o.sub).split(' '); const rows=[]; let cur=''; ws.forEach(w=>{ if((cur+' '+w).trim().length>20){ rows.push(cur.trim()); cur=w; } else cur+=' '+w; }); rows.push(cur.trim()); const ss=fit(rows.reduce((a,b)=>a.length>b.length?a:b,''),64,640,800); rows.forEach((rw,i)=>g.fillText(rw,384,520+i*ss*1.2)); } }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
function ballSign(o){ const g=new THREE.Group(); const w=toy('#8f5f38',0.85); for(const sx of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.09,1.0,0.09),w),sx*0.55,0.5,-0.06); put(g,mesh(new THREE.BoxGeometry(1.56,1.56,0.07),w),0,1.0,0); put(g,mesh(new THREE.PlaneGeometry(1.46,1.46),new THREE.MeshStandardMaterial({map:signTex2(o),roughness:0.85}),false,true),0,1.0,0.037); return g; }
function plaqueTex(text){ const c=document.createElement('canvas'); c.width=512; c.height=128; const g=c.getContext('2d'); g.fillStyle='#fbf3df'; g.fillRect(0,0,512,128); g.strokeStyle='#8f5f38'; g.lineWidth=10; g.strokeRect(8,8,496,112); g.fillStyle='#2a2320'; g.textAlign='center'; g.textBaseline='middle'; let size=64; g.font='900 '+size+'px Montserrat'; const w=g.measureText(text).width; if(w>450){ size=Math.floor(size*450/w); g.font='900 '+size+'px Montserrat'; } g.fillText(text,256,68); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
// one hero object from its description {item, kind, type, variant, animate, face, color}: returns {o, sc, spin, tick}
function ballHero(h){ const it=h.item||'mate', v=h.variant, an=h.animate; let o, sc=1, spin=true, tick=null;
  if(['auto','camioneta','colectivo'].includes(it)){ o=ballCar(it,h.color); sc=it==='colectivo'?0.34:0.52; }
  else if(it==='termo'||it==='termo_abollado'){ o=(v||it==='termo_abollado')?ballTermoVar(it==='termo_abollado'?'abollado':'calcomanias'):makeTermo(h.color||'#2c6e9e'); sc=0.62; }
  else if(it==='yerba'){ o=ballYerba(); sc=1.05; } else if(/^yerba_(con_palo|sin_palo|brasil)$/.test(it)){ o=ballYerbaHeap(it.slice(6)); sc=1.15; }
  else if(it==='pava'){ o=lpPava(1.25); if(an){ const pf=[]; for(let i=0;i<(an==='hierve'?9:4);i++) pf.push(put(o,mesh(new THREE.SphereGeometry(0.07,8,6),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0.6,roughness:1,depthWrite:false}),false,false),0.5,0.6,0)); spin=false; tick=(t,u)=>{ o.rotation.z=an==='hierve'?Math.sin(t*38)*0.03:0; o.rotation.y=-0.4; pf.forEach((q,i)=>{ const ph=(t*(an==='hierve'?1.1:0.5)+i/pf.length)%1; q.position.set(0.52+ph*0.25,0.55+ph*(an==='hierve'?1.1:0.6),0); q.scale.setScalar(0.5+ph*(an==='hierve'?2.6:1.3)); q.material.opacity=0.6*(1-ph); }); }; } }
  else if(it==='bombillas'){ o=ballBombillaRack(h.kinds||['recta','curva','pico_loro','resorte','paleta','cana']); sc=0.92; } else if(it==='bombilla'||it==='tacuapi'){ const k=it==='tacuapi'?'cana':(h.kind==='torcida'?'curva':h.kind||'recta'); o=ballBombillaRack([k]); sc=1.5; if(h.kind==='torcida') o.children[1].rotation.z=0.5; }
  else if(it==='rama_yerba'||it==='hoja_yerba'){ o=it==='hoja_yerba'?(()=>{ const q=new THREE.Group(); const l=put(q,ballLeaf(4.2,'#3f8a3a'),0,0.45,0); l.rotation.set(1.2,0,0.3); put(q,mesh(new THREE.CylinderGeometry(0.012,0.012,0.5,5),toy('#56a247',0.8),false),0,0.45,0.035).rotation.z=0.3; return q; })():ballBranch(); sc=1.0; }
  else if(it==='planta_yerba'){ o=ballShrub(); sc=1.0; } else if(it==='calabaza_planta'){ o=ballGourdVine(); sc=0.62; spin=false; }
  else if(it==='jarra_con_hielo'){ o=ballJug(); sc=1.25; } else if(it==='bolsa_nylon_yerba'){ o=ballNylonBag(); sc=1.25; } else if(it==='heladera'){ o=ballFridge(); sc=0.78; }
  else if(it==='mano_con_polvo'){ o=new THREE.Group(); put(o,mesh(new THREE.SphereGeometry(0.36,28,20),toy(BALL.skins[0],0.7)),0,0.36,0); const r=rng(3); for(let i=0;i<60;i++){ const a=r()*6.28, e=r()*1.2; put(o,mesh(new THREE.SphereGeometry(0.012+r()*0.014,6,5),toy(i%2?'#8aa955':'#b9cf7a',0.95),false),Math.cos(a)*Math.sin(e)*0.365,0.36+Math.cos(e)*0.365,Math.sin(a)*Math.sin(e)*0.365); } }
  else if(BALL_ITEMS.includes(it)){ o=ballItem(it); sc=it==='matera'?1.9:it==='termometro'?3.2:2.2; }
  else { const type=h.type||(it==='cuia'||it==='guampa'?it:'calabaza'); const cutA={ corte_polvo_arriba:{dust:'top'}, corte_polvo_abajo:{dust:'bottom'}, corte_un_costado_mojado:{wet:true}, corte_interior:{pores:true,level:0.0001,bombilla:false}, zoom_poros:{pores:true,level:0.0001,bombilla:false}, nivel_tres_cuartos:{mark:true,anim:'level'}, yerba_se_hincha:{mark:true,anim:'swell'} }[an];
    if(cutA&&type==='calabaza'){ o=ballMateCut(cutA); spin=false; sc=1.0; if(cutA.anim) tick=(t,u)=>o.userData.show(cutA.anim==='level'?0.1+0.65*ease(clamp(u/0.7)):0.75+0.35*ease(clamp((u-0.15)/0.7))); }
    else { const M=makeMate(type,{face:h.face?'smile':null,mound:v!=='lleno_hasta_arriba'}); o=M.g; sc=type==='cuia'?0.8:0.95; if(h.face) spin='sway';
      if(v==='lleno_hasta_arriba'){ const dm=put(o,mesh(new THREE.SphereGeometry(M.rimR*1.02,24,14,0,Math.PI*2,0,Math.PI/2),matte(P.yerba)),0,M.rimY,0); dm.scale.y=0.85; }
      if(v==='con_cinta'){ const tp=put(o,mesh(new THREE.TorusGeometry(0.44,0.05,8,36),toy('#b9bec4',0.5)),0,0.36,0); tp.rotation.set(Math.PI/2+0.25,0.2,0); tp.scale.z=0.35; put(o,mesh(new THREE.BoxGeometry(0.012,0.5,0.02),toy('#3a2420',0.9),false),0.05,0.4,0.452).rotation.z=0.3; }
      if(v==='con_arena'||v==='con_moho'){ const r=rng(v.length); const cs=v==='con_arena'?['#e8cf9a','#f3e0b3']:['#7f9a78','#a9b8a0','#5f7a5a']; for(let i=0;i<(v==='con_arena'?90:26);i++){ const y=v==='con_arena'?0.72+r()*0.14:0.12+r()*0.5, a=r()*6.28, rr=v==='con_arena'?r()*M.rimR:0.44*Math.sin(Math.acos((y-0.34)/0.45||0))+0.005; put(o,mesh(new THREE.SphereGeometry(v==='con_arena'?0.014+r()*0.012:0.03+r()*0.04,6,5),toy(cs[i%cs.length],0.95),false),Math.cos(a)*rr,y,Math.sin(a)*rr).scale.y=v==='con_moho'?0.5:1; } }
      const pf=[]; for(let i=0;i<(an==='humo_fuerte'?10:3);i++) pf.push(put(o,mesh(new THREE.SphereGeometry(0.08,10,8),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0.5,roughness:1,depthWrite:false}),false,false),0,0.9,0));
      let st=null, tm=null; if(an==='chorrito_fino'){ st=put(o,mesh(new THREE.CylinderGeometry(0.012,0.01,0.75,8),new THREE.MeshStandardMaterial({color:'#cfeeff',transparent:true,opacity:0.85,roughness:0.2}),false,false),-0.06,1.16,0); tm=put(o,makeTermo('#2c6e9e'),-0.62,1.72,0); tm.scale.setScalar(0.5); tm.rotation.z=-1.85; spin=false; }
      tick=(t,u)=>{ pf.forEach((q,i)=>{ const ph=(t*(an==='humo_fuerte'?0.8:0.45)+i/pf.length)%1; q.position.set(Math.sin(ph*5+i)*0.09,0.86+ph*(an==='humo_fuerte'?1.3:0.7),0); q.scale.setScalar(0.6+ph*(an==='humo_fuerte'?3.2:1.6)); q.material.opacity=0.5*Math.sin(ph*Math.PI); }); if(st) st.scale.x=st.scale.z=1+Math.sin(t*21)*0.2; }; } }
  if(an==='crece'||an==='brota'){ const t0=tick; tick=(t,u)=>{ if(t0) t0(t,u); const k=0.25+0.75*easeOut(clamp(u/0.75)); o.scale.setScalar(sc*k); }; }
  o.scale.setScalar(sc); return {o,sc,spin,tick}; }
// ---- toy3d kit 3: props for scenes (fire, pool, tub, cart, animals, sacks, beach things, hut, market stall, sofa) ----
function ballFire(){ const g=new THREE.Group(); for(let i=0;i<8;i++){ const a=i*Math.PI/4; put(g,mesh(new THREE.IcosahedronGeometry(0.09,1),toy('#a8a49c',0.9)),Math.cos(a)*0.34,0.05,Math.sin(a)*0.34).scale.y=0.7; }
  for(let i=0;i<3;i++){ const l=put(g,mesh(new THREE.CylinderGeometry(0.045,0.05,0.56,8),toy('#6b4428',0.9)),0,0.08,0); l.rotation.set(Math.PI/2-0.2,i*Math.PI/3,0); }
  const fl=[]; [['#ff7a2a',0.2,0.5],['#ffb030',0.14,0.38],['#ffe27a',0.08,0.26]].forEach(([c,r,h],i)=>fl.push(put(g,mesh(new THREE.ConeGeometry(r,h,10),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.3,roughness:0.6}),false,false),0,0.12+h/2,0)));
  const li=new THREE.PointLight('#ff9a4a',2.2,7,1.6); li.position.set(0,0.6,0); g.add(li); g.userData.tick=t=>{ fl.forEach((f,i)=>{ f.scale.set(1+Math.sin(t*9+i*2)*0.12,1+Math.sin(t*13+i)*0.18,1+Math.cos(t*8+i)*0.12); f.rotation.y=t*(1+i); }); li.intensity=2.0+Math.sin(t*11)*0.4; }; return g; }
function ballPool(){ const g=new THREE.Group(); put(g,mesh(new THREE.CylinderGeometry(1.25,1.25,0.5,36,1,true),new THREE.MeshStandardMaterial({color:'#2f8fd8',roughness:0.6,side:THREE.DoubleSide})),0,0.25,0); put(g,mesh(new THREE.TorusGeometry(1.25,0.05,8,40),toy('#f4f6f8',0.5)),0,0.5,0).rotation.x=Math.PI/2;
  put(g,mesh(new THREE.CylinderGeometry(1.22,1.22,0.02,36),new THREE.MeshStandardMaterial({color:'#8fb04f',roughness:0.25}),false,true),0,0.42,0); for(const sx of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.04,0.8,0.04),toy('#cfd3d8',0.4)),1.32,0.4,sx*0.14); for(const y of [0.2,0.45,0.7]) put(g,mesh(new THREE.BoxGeometry(0.04,0.04,0.3),toy('#cfd3d8',0.4)),1.32,y,0); return g; }
function ballTub(){ const g=new THREE.Group(); const w=toy('#f8f9fb',0.3); put(g,mesh(new THREE.BoxGeometry(1.5,0.5,0.72),w),0,0.3,0); put(g,mesh(new THREE.BoxGeometry(1.36,0.02,0.58),new THREE.MeshStandardMaterial({color:'#8fb04f',roughness:0.25}),false,true),0,0.555,0); for(const [x,z] of [[-0.6,-0.26],[0.6,-0.26],[-0.6,0.26],[0.6,0.26]]) put(g,mesh(new THREE.SphereGeometry(0.06,10,8),toy('#d8b45a',0.4)),x,0.05,z); put(g,mesh(new THREE.CylinderGeometry(0.02,0.02,0.24,8),toy('#cfd3d8',0.3)),0.68,0.68,0); return g; }
function ballCart(){ const g=new THREE.Group(); const m=toy('#cfd3d8',0.35); for(const y of [0.42,0.62,0.82]){ for(const sz of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.8,0.02,0.02),m),0,y,sz*0.25); for(const sx of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.02,0.02,0.5),m),sx*0.4,y,0); } for(let i=0;i<7;i++){ for(const sz of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.015,0.42,0.015),m),-0.4+i*0.133,0.62,sz*0.25); }
  put(g,mesh(new THREE.BoxGeometry(0.8,0.02,0.5),m),0,0.42,0); for(const [x,z] of [[-0.3,-0.2],[0.3,-0.2],[-0.3,0.2],[0.3,0.2]]){ put(g,mesh(new THREE.CylinderGeometry(0.012,0.012,0.36,6),m),x,0.24,z); put(g,mesh(new THREE.SphereGeometry(0.06,10,8),toy('#2a2a2e',0.7)),x,0.06,z); } const h=put(g,mesh(new THREE.BoxGeometry(0.03,0.03,0.52),toy('#e5483a',0.5)),-0.5,0.92,0); put(g,mesh(new THREE.BoxGeometry(0.14,0.03,0.03),m),-0.44,0.9,0.25); put(g,mesh(new THREE.BoxGeometry(0.14,0.03,0.03),m),-0.44,0.9,-0.25);
  for(const [x,z,r] of [[-0.15,0,0.2],[0.18,0.05,-0.3]]){ const y=put(g,ballYerba(),x,0.44,z); y.scale.setScalar(0.42); y.rotation.y=r; } return g; }
function ballCat(kind='yaguarete'){ const g=new THREE.Group(); const jag=kind==='yaguarete'; const c=toy(jag?'#e0a23a':'#a8733f',0.8), d=toy(jag?'#3a2a1e':'#6b4428',0.8); const L=jag?1.0:0.6, H=jag?0.42:0.3;
  put(g,mesh(new THREE.CapsuleGeometry(H*0.42,L*0.55,6,14),c),0,H,0).rotation.z=Math.PI/2; const hd=put(g,mesh(new THREE.SphereGeometry(H*0.48,18,14),c),L*0.5,H*1.25,0); for(const sz of [-1,1]){ const e=put(g,mesh(new THREE.SphereGeometry(H*0.16,10,8),jag?c:d),L*0.5-0.02,H*1.25+H*0.42,sz*H*0.3); if(!jag){ e.scale.set(0.6,1.5,0.9); e.position.y-=H*0.3; } put(g,mesh(new THREE.SphereGeometry(H*0.07,8,6),toy('#1d1715',0.3),false),L*0.5+H*0.4,H*1.32,sz*H*0.18); }
  put(g,mesh(new THREE.SphereGeometry(H*0.2,10,8),toy('#f4e6cb',0.8),false),L*0.5+H*0.42,H*1.14,0).scale.set(1,0.7,1.2); put(g,mesh(new THREE.SphereGeometry(H*0.07,8,6),toy('#2a1a14',0.4),false),L*0.5+H*0.6,H*1.2,0);
  for(const [x,z] of [[-L*0.3,-1],[-L*0.3,1],[L*0.3,-1],[L*0.3,1]]) put(g,mesh(new THREE.CylinderGeometry(H*0.13,H*0.15,H*0.75,8),c),x,H*0.38,z*H*0.26); const tl=put(g,mesh(new THREE.CylinderGeometry(H*0.06,H*0.08,L*0.6,8),c),-L*0.6,H*1.25,0); tl.rotation.z=-0.9; g.userData.tail=tl;
  if(jag){ const r=rng(7); for(let i=0;i<34;i++){ const a=r()*6.28, x=(r()-0.5)*L*0.8; put(g,mesh(new THREE.SphereGeometry(H*0.07,6,5),d,false),x,H+Math.cos(a)*H*0.42,Math.sin(a)*H*0.42).scale.set(1,0.4,1); } } g.userData.tick=t=>{ tl.rotation.x=Math.sin(t*3)*0.4; }; return g; }
function ballPigeons(){ const g=new THREE.Group(); const birds=[]; for(const [x,z,a] of [[0,0,0.3],[0.42,0.2,1.4],[-0.36,0.3,-0.6],[0.2,-0.3,2.4]]){ const b=put(g,new THREE.Group(),x,0,z); b.rotation.y=a; put(b,mesh(new THREE.SphereGeometry(0.09,12,10),toy('#9aa5b1',0.8)),0,0.1,0).scale.set(1.4,1,1); put(b,mesh(new THREE.SphereGeometry(0.055,10,8),toy('#7f8ea3',0.8)),0.1,0.2,0); put(b,mesh(new THREE.ConeGeometry(0.018,0.05,6),toy('#f2a922',0.6)),0.16,0.19,0).rotation.z=-Math.PI/2; birds.push(b); }
  g.userData.tick=t=>birds.forEach((b,i)=>{ b.children[1].position.y=0.2-Math.max(0,Math.sin(t*5+i*1.9))*0.07; }); return g; }
function ballSacks(){ const g=new THREE.Group(); const m=toy('#c9a56a',0.95); for(let y=0;y<3;y++) for(let x=0;x<3-y;x++) for(let z=0;z<2;z++){ const b=put(g,mesh(new THREE.SphereGeometry(0.3,14,10),m),(x-(2-y)/2)*0.72,0.17+y*0.3,(z-0.5)*0.5); b.scale.set(1.2,0.55,0.85); } return g; }
function ballBeach(kind){ const g=new THREE.Group();
  if(kind==='sombrilla'){ put(g,mesh(new THREE.CylinderGeometry(0.03,0.03,2.2,8),toy('#f4f6f8',0.4)),0,1.1,0); const c=document.createElement('canvas'); c.width=256; c.height=8; const q=c.getContext('2d'); for(let i=0;i<16;i++){ q.fillStyle=i%2?'#ffffff':'#f2a922'; q.fillRect(i*16,0,17,8); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; put(g,mesh(new THREE.ConeGeometry(1.3,0.5,16,1,true),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,roughness:0.8})),0,2.3,0); }
  if(kind==='heladerita'){ put(g,mesh(new THREE.BoxGeometry(0.5,0.3,0.32),toy('#e5483a',0.5)),0,0.15,0); put(g,mesh(new THREE.BoxGeometry(0.52,0.08,0.34),toy('#f8f9fb',0.5)),0,0.34,0); put(g,mesh(new THREE.TorusGeometry(0.18,0.015,6,16,Math.PI),toy('#f8f9fb',0.5)),0,0.38,0); }
  if(kind==='reposera'){ const fr=toy('#f4f6f8',0.5), fb=toy('#2f6fd0',0.85); const s1=put(g,mesh(new THREE.BoxGeometry(0.6,0.03,0.9),fb),0,0.3,0.1); s1.rotation.x=0.18; const s2=put(g,mesh(new THREE.BoxGeometry(0.6,0.03,0.75),fb),0,0.62,-0.5); s2.rotation.x=1.1; for(const sx of [-1,1]){ put(g,mesh(new THREE.BoxGeometry(0.04,0.04,1.2),fr),sx*0.32,0.16,0.05); put(g,mesh(new THREE.BoxGeometry(0.04,0.32,0.04),fr),sx*0.32,0.14,0.45); put(g,mesh(new THREE.BoxGeometry(0.04,0.3,0.04),fr),sx*0.32,0.14,-0.35); } }
  return g; }
function ballHut(){ const g=new THREE.Group(); put(g,mesh(new THREE.CylinderGeometry(1.1,1.15,1.2,18),toy('#c9a56a',0.95)),0,0.6,0); put(g,mesh(new THREE.ConeGeometry(1.55,1.3,18),toy('#a8873f',0.95)),0,1.85,0); put(g,mesh(new THREE.BoxGeometry(0.5,0.8,0.06),toy('#3a2a1e',0.9)),0,0.4,1.12); for(let i=0;i<10;i++){ const a=i*0.63; put(g,mesh(new THREE.CylinderGeometry(0.03,0.03,1.2,6),toy('#8f6a3a',0.9)),Math.sin(a)*1.14,0.6,Math.cos(a)*1.14); } return g; }
function ballStall(){ const g=new THREE.Group(); const w=toy('#8f5f38',0.85); put(g,mesh(new THREE.BoxGeometry(1.7,0.06,0.7),toy('#b9824f',0.8)),0,0.5,0); for(const [x,z] of [[-0.8,-0.3],[0.8,-0.3],[-0.8,0.3],[0.8,0.3]]) put(g,mesh(new THREE.BoxGeometry(0.06,z<0?1.7:0.5,0.06),w),x,z<0?0.85:0.25,z);
  const c=document.createElement('canvas'); c.width=256; c.height=8; const q=c.getContext('2d'); for(let i=0;i<10;i++){ q.fillStyle=i%2?'#ffffff':'#2f9e6e'; q.fillRect(i*25.6,0,26.6,8); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const aw=put(g,mesh(new THREE.BoxGeometry(1.9,0.04,1.0),new THREE.MeshStandardMaterial({map:t,roughness:0.85})),0,1.62,0.12); aw.rotation.x=0.28;
  for(let i=0;i<4;i++){ const x=-0.6+i*0.4; put(g,mesh(new THREE.BoxGeometry(0.32,0.12,0.4),toy('#c9925a',0.9)),x,0.59,0); for(let k=0;k<5;k++) put(g,mesh(new THREE.SphereGeometry(0.07,8,6),toy(['#3f8a3a','#56a247','#7fbf4d','#2f7a34'][(i+k)%4],0.9)),x-0.1+(k%3)*0.1,0.69+(k%2)*0.03,-0.1+(k>2?0.16:0)); }
  put(g,mesh(new THREE.CylinderGeometry(0.11,0.08,0.14,14),toy('#9a8a7a',0.8)),0.2,0.6,0.25); const pe=put(g,mesh(new THREE.CylinderGeometry(0.02,0.03,0.24,8),toy('#8f5f38',0.8)),0.24,0.72,0.25); pe.rotation.z=-0.4; return g; }
function ballSofa(w=2.6,c='#3fa7a0'){ const g=new THREE.Group(); const m=toy(c,0.9), d=toy('#2f7f79',0.9); put(g,mesh(new THREE.BoxGeometry(w,0.3,0.8),m),0,0.21,0); put(g,mesh(new THREE.BoxGeometry(w,0.62,0.22),m),0,0.5,-0.38); for(const sx of [-1,1]) put(g,mesh(new THREE.BoxGeometry(0.22,0.5,0.84),d),sx*(w/2+0.08),0.31,0); for(let i=0;i<Math.round(w/0.85);i++) put(g,mesh(new THREE.BoxGeometry(0.78,0.1,0.66),d),(i-(Math.round(w/0.85)-1)/2)*0.84,0.39,0.04); for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]) put(g,mesh(new THREE.CylinderGeometry(0.03,0.03,0.08,6),toy('#5a4636',0.8)),x*(w/2-0.1),0.04,z*0.32); return g; }
function makeBall(o={}){ const g=new THREE.Group(); const i=o.i||0; const skinC=o.skin||BALL.skins[i%3], hairC=o.hairColor||BALL.hair;
  const skin=toy(skinC,0.7), shirt=toy(o.shirt||BALL.shirts[i%6]), pants=toy(o.pants||BALL.pants[i%3],0.8), hairM=toy(hairC,0.85);
  const dsM=m=>{ const c=m.clone(); c.side=THREE.DoubleSide; return c; };
  // one soft body standing on the ground (no legs, no neck); the head rests directly on the shoulders
  put(g,lathe([[0.001,0],[0.17,0],[0.25,0.035],[0.285,0.13],[0.29,0.26],[0.268,0.44],[0.215,0.6],[0.13,0.71],[0.001,0.74]],dsM(shirt)),0,0,0);
  put(g,lathe([[0.001,-0.001],[0.175,-0.001],[0.257,0.034],[0.292,0.13],[0.296,0.215]],dsM(pants)),0,0,0);
  const HY=0.94, SH=0.56; const head=put(g,new THREE.Group(),0,HY,0); head.scale.setScalar(1.1); head.add(mesh(new THREE.SphereGeometry(0.26,36,26),skin));
  const dark=new THREE.Color(skinC).offsetHSL(0,0.02,-0.07); const skinD=toy('#'+dark.getHexString(),0.7);
  for(const sx of [-1,1]) put(head,mesh(new THREE.SphereGeometry(0.05,12,10),skinD),sx*0.252,-0.01,0).scale.set(0.6,1,0.8);
  put(head,mesh(new THREE.SphereGeometry(0.03,12,10),skinD,false),0,-0.012,0.258);
  const eyeG=new THREE.SphereGeometry(0.036,14,10); eyeG.scale(1,1.3,0.5); const eyeM=toy('#1d1715',0.35);
  const eyes=[-1,1].map(sx=>{ const e=put(head,mesh(eyeG,eyeM,false),sx*0.095,0.035,0.236); put(e,mesh(new THREE.SphereGeometry(0.011,8,6),toy('#ffffff',0.3),false),0.012,0.02,0.016); return e; });
  const face=makeFace(head,eyes,skinC,{brow:hairC,oTilt:0.41,oScale:0.55}); const setFace=face.set; let baseFace=o.face||'smile', sipping=false; face.set=n=>{ baseFace=n; setFace(sipping?'sip':n); }; face.set(baseFace);
  const hs=o.hair||['short','side','bob','short','bun','side'][i%6];
  if(hs!=='bald'){ const cap=put(head,mesh(new THREE.SphereGeometry(0.273,36,18,0,Math.PI*2,0,1.22),hairM),0,0.012,-0.008); cap.rotation.x=-0.42;
    if(hs==='side'){ const f=put(head,mesh(new THREE.SphereGeometry(0.11,18,14),hairM),0.05,0.205,0.115); f.scale.set(1.55,0.42,1.0); f.rotation.set(0.6,0,-0.22); }
    if(hs==='bob'){ put(head,mesh(new THREE.SphereGeometry(0.283,32,18,Math.PI,Math.PI,0,2.2),hairM),0,0.005,-0.01); }
    if(hs==='bun'){ put(head,mesh(new THREE.SphereGeometry(0.11,16,12),hairM),0,0.21,-0.2); }
    if(hs==='long'){ const l=put(head,mesh(new THREE.SphereGeometry(0.283,32,18),hairM),0,-0.1,-0.135); l.scale.set(1.03,1.25,0.78); } }
  if(o.flag){ put(g,mesh(new THREE.LatheGeometry([[0.2925,0.29],[0.2835,0.35],[0.2745,0.44],[0.2385,0.55],[0.2215,0.6]].map(q=>new THREE.Vector2(q[0],q[1])),18,-0.95,1.5),new THREE.MeshStandardMaterial({map:flagTex(o.flag),roughness:0.7,side:THREE.DoubleSide}),false,true),0,0,0); }
  const hatM=toy(o.hatColor||'#2f3a4a',0.8);
  if(o.hat==='boina'){ const b=put(head,mesh(new THREE.SphereGeometry(0.24,24,14),hatM),0.03,0.215,-0.01); b.scale.set(1.2,0.36,1.2); b.rotation.z=-0.18; put(head,mesh(new THREE.SphereGeometry(0.018,8,6),hatM),0.03,0.31,-0.01); }
  if(o.hat==='cap'||o.hat==='hardhat'){ const hm=o.hat==='hardhat'?toy('#ffc21a',0.4):hatM; const c=put(head,mesh(new THREE.SphereGeometry(0.283,32,16,0,Math.PI*2,0,1.2),hm),0,0.02,0); c.rotation.x=-0.3; const v=put(head,mesh(new THREE.CylinderGeometry(0.19,0.19,0.022,24,1,false,-0.9,1.8),hm),0,0.105,0.17); v.rotation.x=0.22; v.scale.z=1.15; }
  if(o.hat==='sombrero'){ put(head,mesh(new THREE.CylinderGeometry(0.42,0.42,0.025,32),hatM),0,0.2,0); put(head,mesh(new THREE.CylinderGeometry(0.2,0.235,0.17,28),hatM),0,0.29,0); }
  if(o.band){ const b=put(head,mesh(new THREE.TorusGeometry(0.268,0.026,8,36),toy(o.band,0.8)),0,0.135,-0.01); b.rotation.x=Math.PI/2+0.22; if(o.feather){ const fe=put(head,mesh(new THREE.SphereGeometry(0.06,10,8),toy(o.feather,0.7)),-0.12,0.3,-0.16); fe.scale.set(0.45,2.1,0.2); fe.rotation.z=0.25; } }
  if(o.headscarf){ const c=put(head,mesh(new THREE.SphereGeometry(0.284,32,16,0,Math.PI*2,0,1.35),toy(o.headscarf,0.85)),0,0.015,-0.01); c.rotation.x=-0.5; put(head,mesh(new THREE.ConeGeometry(0.07,0.2,4),toy(o.headscarf,0.85)),0,-0.12,-0.27).rotation.x=2.4; }
  if(o.shades){ for(const sx of [-1,1]) put(head,mesh(new THREE.BoxGeometry(0.115,0.075,0.02),toy('#16181c',0.25),false),sx*0.095,0.04,0.248); put(head,mesh(new THREE.BoxGeometry(0.08,0.014,0.014),toy('#16181c',0.25),false),0,0.05,0.256); }
  if(o.moon){ const mn=put(head,mesh(new THREE.TorusGeometry(0.11,0.028,8,20,Math.PI*1.25),new THREE.MeshStandardMaterial({color:'#fff6c8',emissive:'#ffe9a0',emissiveIntensity:1.0}),false,false),0,0.36,0); mn.rotation.z=0.9; }
  if(o.necklace){ for(let i=0;i<9;i++){ const a=-1.0+i*0.25; put(g,mesh(new THREE.SphereGeometry(0.022,8,6),toy(o.necklace,0.3),false),Math.sin(a)*0.2,0.665-Math.cos(a)*0.05,Math.cos(a)*0.2); } }
  if(o.apron){ put(g,mesh(new THREE.LatheGeometry([[0.297,0.1],[0.298,0.26],[0.277,0.44],[0.245,0.54]].map(q=>new THREE.Vector2(q[0],q[1])),16,-0.75,1.5),new THREE.MeshStandardMaterial({color:o.apron,roughness:0.85,side:THREE.DoubleSide}),false,true),0,0,0); }
  if(o.glow){ const gm=new THREE.MeshStandardMaterial({color:o.glow,emissive:o.glow,emissiveIntensity:0.55,roughness:0.6,side:THREE.DoubleSide}); put(g,lathe([[0.001,0.01],[0.2,0.01],[0.3,0.06],[0.31,0.2],[0.3,0.3],[0.273,0.45],[0.22,0.6],[0.135,0.712],[0.001,0.745]],gm),0,0,0); }
  if(o.mustache){ const m=put(head,mesh(new THREE.SphereGeometry(0.05,12,8),hairM,false),0,-0.047,0.247); m.scale.set(1.5,0.3,0.4); }
  if(o.scarf){ const sc=put(g,mesh(new THREE.TorusGeometry(0.17,0.05,10,24),toy(o.scarf,0.8)),0,0.7,0.01); sc.rotation.x=Math.PI/2; const k=put(g,mesh(new THREE.ConeGeometry(0.07,0.17,4),toy(o.scarf,0.8)),0.03,0.6,0.2); k.rotation.x=Math.PI-0.25; }
  if(o.tie){ const t=put(g,mesh(new THREE.BoxGeometry(0.055,0.24,0.02),toy(o.tie,0.6)),0,0.51,0.262); t.rotation.x=-0.2; put(g,mesh(new THREE.BoxGeometry(0.07,0.05,0.03),toy(o.tie,0.6)),0,0.645,0.215); }
  if(o.backpack){ put(g,mesh(new THREE.BoxGeometry(0.36,0.36,0.17),toy(o.backpack,0.8)),0,0.42,-0.31); put(g,mesh(new THREE.BoxGeometry(0.24,0.12,0.04),toy('#2f3a4a',0.8)),0,0.36,-0.4); }
  if(o.camera){ put(g,mesh(new THREE.BoxGeometry(0.15,0.1,0.07),toy('#2a2a2e',0.5)),0,0.46,0.3); const l=put(g,mesh(new THREE.CylinderGeometry(0.035,0.04,0.06,14),toy('#4a4f57',0.4)),0,0.46,0.355); l.rotation.x=Math.PI/2; const st=put(g,mesh(new THREE.TorusGeometry(0.2,0.012,6,24),toy('#2a2a2e',0.8)),0,0.62,0.06); st.rotation.x=Math.PI/2-0.45; }
  if(o.glasses){ for(const sx of [-1,1]) put(head,mesh(new THREE.TorusGeometry(0.062,0.011,8,24),toy('#2a2a2a',0.4),false),sx*0.095,0.035,0.25); put(head,mesh(new THREE.BoxGeometry(0.07,0.012,0.012),toy('#2a2a2a',0.4),false),0,0.04,0.262); }
  // ball hands float freely: each hand follows a target point in body space (an invisible shoulder pivot carries it, so arm actions still work)
  const arms=[]; for(const sx of [-1,1]){ const piv=put(g,new THREE.Group(),sx*0.36,SH,0); const hand=put(piv,mesh(new THREE.SphereGeometry(0.095,20,16),skin),0,-0.36,0); const holder=put(piv,new THREE.Group(),0,-0.36,0);
    arms.push({piv,hand,holder,sx,rest:V(sx*0.42,0.22,0.03),idle:true}); }
  const place=(A,P)=>{ const r=P.clone().sub(A.piv.position), len=Math.max(0.05,r.length()); A.hand.position.y=A.holder.position.y=-len; A.piv.rotation.set(Math.atan2(-r.z,-r.y),0,Math.asin(clamp(r.x/len,-1,1))); A.holder.quaternion.copy(A.piv.quaternion).invert(); };
  if(o.scale) g.scale.setScalar(o.scale);
  const steam=[]; const TL=1.35*0.4; const stream=put(g,mesh(new THREE.CylinderGeometry(0.011,0.008,1,10),new THREE.MeshStandardMaterial({color:'#cfeeff',transparent:true,opacity:0.85,roughness:0.2}),false,false),0,0,0); stream.visible=false;
  const api={g,head,face,eyes,arms,armL:arms[0].piv,armR:arms[1].piv,handL:arms[0].hand,handR:arms[1].hand,steam,act:o.act||null,gest:o.gest||null,reach:null,
    // the prop is fixed to the hand: the ball grips the gourd / flask at its side, a pack is carried between both hands
    give(kind,side='R',type){ const A=arms[side==='R'?1:0], sx=A.sx; A.idle=false;
      if(kind==='mate'){ const pr=makeMate(type||'calabaza').g; pr.scale.setScalar(0.36); const tip=put(pr.userData.bombilla,new THREE.Object3D(),0,0.76*0.65+0.42+0.035,0); pr.updateMatrixWorld(true); const tipLocal=pr.worldToLocal(tip.getWorldPosition(V(0,0,0)));
        if(api.act==='drink'&&sx>0) pr.rotation.y=Math.PI; A.rest=V(sx*0.3,0.42,0.3); const off=V(-sx*0.12,-0.085,0.09); put(A.holder,pr,off.x,off.y,off.z); api.mate={arm:A,pr,off,tipLocal};
        for(let k=0;k<3;k++){ const sp=put(pr,mesh(new THREE.SphereGeometry(0.08,10,8),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0.5,roughness:1,depthWrite:false}),false,false),0,0.9,0); sp.userData={k}; steam.push(sp); } }
      if(kind==='pava'){ const pr=lpPava(0.42); A.rest=V(sx*0.34,0.3,0.3); const off=V(-sx*0.15,-0.1,0.09); put(A.holder,pr,off.x,off.y,off.z); api.pava={arm:A,pr,off}; }
      if(kind==='termo'){ const pr=makeTermo(type||'#2c6e9e'); pr.scale.setScalar(0.4); A.rest=V(sx*0.33,0.36,0.27); const off=V(-sx*0.125,-0.25,0.09); put(A.holder,pr,off.x,off.y,off.z); api.termo={arm:A,pr,off}; }
      if(kind==='termo_brazo'){ const pr=makeTermo(type||'#2c6e9e'); pr.scale.setScalar(0.4); pr.rotation.x=Math.PI/2; A.rest=V(sx*0.4,0.47,0.16); const off=V(-sx*0.115,-0.01,-0.34); put(A.holder,pr,off.x,off.y,off.z); api.termoBrazo={arm:A,pr,off}; }
      if(kind==='prop'){ const pr=type; A.rest=V(sx*0.3,0.42,0.32); const off=V(-sx*0.11,-0.1,0.08); put(A.holder,pr,off.x,off.y,off.z); api.item={arm:A,pr,off}; }
      if(kind==='item'){ const pr=ballItem(type)||ballItem('celular'); pr.scale.setScalar(type==='matera'?0.9:type==='celular'||type==='termometro'?1.15:1); A.rest=V(sx*0.3,0.4,0.33); const big=type==='facturas'||type==='matera'; const off=big?V(-sx*0.07,0.07,0.06):V(-sx*0.1,-0.03,0.08); put(A.holder,pr,off.x,off.y,off.z); api.item={arm:A,pr,off}; }
      if(kind==='bombilla'){ const pr=ballBombilla(type||'recta',0.5); A.rest=V(sx*0.3,0.42,0.33); const off=V(-sx*0.07,-0.1,0.07); put(A.holder,pr,off.x,off.y,off.z); pr.rotation.z=sx*0.25; api.item={arm:A,pr,off}; }
      if(kind==='yerba'){ const pr=ballYerba(); pr.scale.setScalar(0.56); arms.forEach(a=>{ a.rest=V(a.sx*0.215,0.4,0.36); a.idle=false; }); api.pack=put(g,pr,0,0.2,0.44); }
      return api; },
    tick(t,ph=0,u=0){ const act=api.act, M=api.mate, Tm=api.termo; const w=(act==='drink'||act==='pour')?ease(clamp((u-0.08)/0.22)):0; const P=arms.map((a,k)=>a.rest.clone().add(V(0,Math.sin(t*1.6+ph+k)*(a.idle?0.02:0.008),a.idle?Math.sin(t*1.1+ph+k*2)*0.02:0)));
      stream.visible=false; let sip=false; if(M){ M.pr.rotation.x=0; M.pr.rotation.z=0; } g.rotation.z=0;
      if(act==='drink'&&M){ // the hand goes where the bombilla tip meets the mouth; the gourd leans towards the face
        head.rotation.set(0.1*w,0,0); const mouth=V(0,-0.105*1.1,0.242*1.1+0.012).applyEuler(head.rotation).add(head.position); M.pr.rotation.x=-0.35*w+Math.sin(t*5)*0.012*w; M.pr.updateMatrix();
        const d=M.tipLocal.clone().applyMatrix4(M.pr.matrix); const k=arms.indexOf(M.arm); P[k].lerp(mouth.sub(d),w); sip=w>0.9; }
      if(act==='pour'&&M&&Tm){ // flask tilted, its spout right above the opening of the gourd, water falls into the yerba
        const km=arms.indexOf(M.arm), kt=arms.indexOf(Tm.arm), sx=Tm.arm.sx; P[km].lerp(V(M.arm.sx*0.36,0.2,0.34),w); const open=P[km].clone().add(M.off).add(V(0,0.76*0.36,0));
        const th=1.85*w+Math.sin(t*3)*0.02*w, dir=V(-sx*Math.sin(th),Math.cos(th),0); const tipT=open.clone().add(V(sx*0.035,0.1,0)); const B=Tm.arm.rest.clone().add(Tm.off).lerp(tipT.clone().sub(dir.clone().multiplyScalar(TL)),w);
        const hOff=Tm.off.clone().negate().lerp(dir.clone().multiplyScalar(TL*0.36).add(V(0,0.05,-0.11)),w); P[kt]=B.clone().add(hOff); Tm.pr.position.copy(hOff).negate(); Tm.pr.rotation.z=sx*th;
        if(w>0.98){ const tp=B.clone().add(dir.clone().multiplyScalar(TL)).add(V(-sx*0.012,-0.02,0)); const y1=open.y-0.012, len=Math.max(0.02,tp.y-y1); stream.visible=true; stream.position.set(tp.x,(tp.y+y1)/2,tp.z); stream.scale.set(1+Math.sin(t*23)*0.15,len,1+Math.cos(t*19)*0.15); } }
      // gestures use the free hand(s); a hand that holds something keeps holding it
      const gs=api.gest; if(gs){ const fr=arms.map((a,k)=>a.idle?k:-1).filter(k=>k>=0), one=fr.length?fr[fr.length-1]:-1; const gw=ease(clamp((u-0.04)/0.2));
        if(gs==='think'&&one>=0){ const a=arms[one]; P[one].lerp(V(a.sx*0.13,0.71+Math.sin(t*1.3)*0.01,0.3),gw); head.rotation.z+=a.sx*-0.1*gw; head.rotation.x+=-0.06*gw; }
        if(gs==='point'&&one>=0){ const a=arms[one]; P[one].lerp(V(a.sx*0.46,0.74+Math.sin(t*6)*0.015,0.6+Math.abs(Math.sin(t*3))*0.06),gw); }
        if(gs==='shrug') fr.forEach(k=>{ const a=arms[k]; P[k].lerp(V(a.sx*0.64,0.56+Math.sin(t*2.2)*0.02,0.14),gw); });
        if(gs==='talk'&&one>=0){ const a=arms[one]; P[one].lerp(V(a.sx*0.36+Math.sin(t*4.4)*0.05,0.5+Math.sin(t*5.2)*0.06,0.4),gw); }
        if(gs==='whisper'&&one>=0){ const a=arms[one]; P[one].lerp(V(a.sx*0.24,0.84,0.3),gw); g.rotation.z=-a.sx*0.1*gw; }
        if(gs==='receive'&&one>=0){ const a=arms[one]; P[one].lerp(V(a.sx*0.26,0.46+Math.sin(t*2)*0.01,0.52),gw); }
        if(gs==='offer'&&(M||api.item)){ const a=(M||api.item).arm, k=arms.indexOf(a); P[k].lerp(V(a.sx*0.34,0.52+Math.sin(t*2)*0.012,0.62),gw); }
        if(gs==='phone'&&api.item){ const a=api.item.arm, k=arms.indexOf(a); P[k].lerp(V(a.sx*0.2,0.62,0.36),gw); head.rotation.x+=0.16*gw; }
        if(gs==='blow'&&M){ const k=arms.indexOf(M.arm); P[k].lerp(V(M.arm.sx*0.2,0.56,0.4),gw); if(gw>0.8) sip=true; }
        if(gs==='shake'&&M){ const k=arms.indexOf(M.arm); P[k].add(V(0,Math.sin(t*16)*0.05*gw,0)); M.pr.rotation.z=Math.PI*gw; } }
      // reaching for a hand-over: the scene gives a target point in body space for one hand
      if(api.reach){ const rc=api.reach; P[rc.k].lerp(rc.to,rc.w); if(rc.rest) P[rc.k].lerp(rc.rest,rc.w2||0); if(rc.pr){ rc.pr.position.copy(rc.off0).lerp(rc.off1,rc.wo); } }
      arms.forEach((a,k)=>place(a,P[k])); if(api.pack) api.pack.position.y=0.2+Math.sin(t*1.6+ph)*0.006;
      if(sip!==sipping){ sipping=sip; setFace(sip?'sip':baseFace); }
      const bl=(t*0.31+ph*0.37)%1; const by=bl>0.965?0.15:1; eyes.forEach(e=>e.scale.y=(e.userData.sy??1)*by);
      steam.forEach(sp=>{ const q=(t*0.45+sp.userData.k/3)%1; sp.position.set(Math.sin(q*5+sp.userData.k)*0.07,0.86+q*0.7,0); sp.scale.setScalar(0.6+q*1.6); sp.material.opacity=0.5*Math.sin(q*Math.PI); }); } };
  return api; }
function pradoGrass(){ const c=document.createElement('canvas'); c.width=c.height=1024; const g=c.getContext('2d'); g.fillStyle='#7fbf4d'; g.fillRect(0,0,1024,1024); const r=rng(8);
  for(let i=0;i<240;i++){ const x=r()*1024,y=r()*1024,rad=40+r()*150; const cc=r()<0.5?'rgba(160,215,95,0.25)':'rgba(85,150,55,0.2)'; for(const ox of [-1024,0,1024]) for(const oy of [-1024,0,1024]){ const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,rad); q.addColorStop(0,cc); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.fillRect(x+ox-rad,y+oy-rad,rad*2,rad*2); } }
  for(let i=0;i<8000;i++){ g.fillStyle=r()<0.5?'rgba(175,225,105,0.35)':'rgba(70,125,45,0.28)'; g.fillRect(r()*1024,r()*1024,2,5); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(10,10); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
// detailed toy places (prado, cocina, oficina, plaza, patio, playa, living, selva, super, mercado, yerbal, galpon, bano, ruta) and props around the figures;
// used by T.prado and T.build. L = the lights {hemi,k,fill,rim} of the scene (indoor places and night change them).
function toyPlace(s,p,Lt){ const {hemi,k,fill,rim}=Lt;
  // ---- places: prado (meadow) | cocina | oficina | plaza | patio | playa. The figures stand around the origin, cameras work in front of them (z > 0). ----
  const place=p.place||'prado'; const R=rng(31), d=new THREE.Object3D(), col=new THREE.Color(); const free=(x,z)=>!(Math.abs(z)<0.75&&Math.abs(x)<3.4);
  const clouds=[], flies=[], ticks=[]; let motes=null;
  const B=(w,h,dd,c,x,y,z,r)=>put(s,mesh(new THREE.BoxGeometry(w,h,dd),toy(c,r??0.8)),x,y,z), C=(rt,rb,h,c,x,y,z,r,seg)=>put(s,mesh(new THREE.CylinderGeometry(rt,rb,h,seg||20),toy(c,r??0.8)),x,y,z), Sp=(r,c,x,y,z,ro)=>put(s,mesh(new THREE.SphereGeometry(r,20,14),toy(c,ro??0.9)),x,y,z);
  const glow=(c,i=0.7)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:0.6});
  const flat=(w,dd,mat,x,y,z)=>{ const g=put(s,mesh(new THREE.PlaneGeometry(w,dd),typeof mat==='string'?toy(mat,0.9):mat,false,true),x,y,z); g.rotation.x=-Math.PI/2; return g; };
  const tiles=(c1,c2,line,rep)=>{ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'); g.fillStyle=c1; g.fillRect(0,0,256,256); g.fillStyle=c2; g.fillRect(0,0,128,128); g.fillRect(128,128,128,128); g.strokeStyle=line; g.lineWidth=4; for(const q of [0,128,256]){ g.beginPath(); g.moveTo(q,0); g.lineTo(q,256); g.moveTo(0,q); g.lineTo(256,q); g.stroke(); }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; };
  const stripes=(a,b,n)=>{ const c=document.createElement('canvas'); c.width=256; c.height=8; const g=c.getContext('2d'); for(let i=0;i<n;i++){ g.fillStyle=i%2?b:a; g.fillRect(i*256/n,0,256/n+1,8); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; };
  const floor=tex=>flat(160,160,new THREE.MeshStandardMaterial({map:tex,roughness:0.92}),0,0,0);
  const addClouds=()=>{ const cloudM=new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:0.85,roughness:1,fog:false});
    for(const [x,y,z,sc] of [[-9,12.5,-42,1.5],[5,15,-48,1.9],[15,10.5,-40,1.2],[-20,9.5,-44,1.3],[-1,9.2,-46,1.0]]){ const c=put(s,new THREE.Group(),x,y,z); for(const [a,b,r] of [[0,0,1.6],[1.7,-0.2,1.2],[-1.7,-0.25,1.25],[0.8,0.6,1.1],[-0.8,0.5,1.0],[3,-0.45,0.8],[-3,-0.5,0.8]]) put(c,mesh(new THREE.SphereGeometry(r,18,12),cloudM,false,false),a,b,0).scale.y=0.7; c.scale.setScalar(sc); c.userData.x0=x; clouds.push(c); } };
  const tree=(x,z,sc=1,cc=['#84c755','#70b548'])=>{ const tr=put(s,new THREE.Group(),x,0,z); put(tr,mesh(new THREE.CylinderGeometry(0.13,0.19,1.5,10),toy('#7a5334',0.9)),0,0.75,0); for(const [a,b,c2,r] of [[0,2.0,0,1.0],[0.65,1.7,0.2,0.72],[-0.65,1.75,0.1,0.75],[0,2.65,0,0.62],[0.1,1.9,0.6,0.6]]) put(tr,mesh(new THREE.SphereGeometry(r,20,14),toy(cc[(a>0)|0],0.9)),a,b,c2); tr.scale.setScalar(sc); return tr; };
  const bush=(x,z,r,c='#5fa53c')=>{ Sp(r,c,x,r*0.55,z).scale.y=0.8; Sp(r*0.6,'#74bb46',x+r*0.55,r*0.4,z+0.15); };
  // an open room: back wall and two side walls, no front wall and no ceiling (the sun comes in from the front)
  const room=(wall,base)=>{ B(22,7,0.3,wall,0,3.5,-2.35,0.95); for(const sx of [-1,1]) B(0.3,7,17,wall,sx*9.6,3.5,6,0.95); B(22,0.14,0.34,base,0,0.07,-2.3); s.fog=null; s.background.set(wall); hemi.groundColor.set('#e9d2b0'); hemi.intensity=1.3; };
  const windowAt=(x,y,w,h,z=-2.19)=>{ B(w+0.16,h+0.16,0.06,'#ffffff',x,y,z,0.5); put(s,mesh(new THREE.BoxGeometry(w,h,0.03),glow('#a9dcff',0.75),false,false),x,y,z+0.03); B(0.05,h,0.05,'#ffffff',x,y,z+0.05,0.5); B(w,0.05,0.05,'#ffffff',x,y,z+0.05,0.5); };
  const clock=(x,y,z=-2.18)=>{ const c=C(0.2,0.2,0.04,'#ffffff',x,y,z,0.5,28); c.rotation.x=Math.PI/2; const r=C(0.215,0.215,0.03,'#2f3a4a',x,y,z-0.005,0.5,28); r.rotation.x=Math.PI/2; B(0.02,0.13,0.01,'#2a2a2e',x,y+0.05,z+0.03); const m=B(0.11,0.018,0.01,'#2a2a2e',x+0.045,y+0.01,z+0.03); m.rotation.z=0.2; };
  const PL={
    prado(){
      const gr=put(s,mesh(new THREE.PlaneGeometry(160,160),new THREE.MeshStandardMaterial({map:pradoGrass(),roughness:0.95}),false,true),0,0,0); gr.rotation.x=-Math.PI/2;
      for(const [x,z,r,c] of [[-16,-40,17,'#86c25a'],[10,-46,22,'#79b852'],[30,-38,15,'#8cc860'],[-36,-34,14,'#7dbb55']]){ const h=put(s,mesh(new THREE.SphereGeometry(r,40,20),toy(c,0.95),false,true),x,-r*0.62,z); h.scale.y=0.75; }
      // grass tufts in two greens
      const tuft=new THREE.InstancedMesh(new THREE.ConeGeometry(0.03,0.2,4),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:0.9}),2600); tuft.receiveShadow=true;
      for(let i=0;i<2600;i++){ const x=-13+R()*26, z=-10+R()*16.5; const sc=0.6+R()*0.8; d.position.set(x,0.09*sc,z); d.rotation.set((R()-0.5)*0.6,R()*3,(R()-0.5)*0.6); d.scale.setScalar(sc); d.updateMatrix(); tuft.setMatrixAt(i,d.matrix); tuft.setColorAt(i,col.set(['#5fa53c','#74bb46','#8ccc55','#4f9636'][(R()*4)|0])); } s.add(tuft);
      // flowers with five petals, a yellow heart and a stem
      const NF=430, petal=new THREE.InstancedMesh((()=>{ const g=new THREE.SphereGeometry(0.036,8,6); g.scale(1,0.38,0.62); return g; })(),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:0.7}),NF*5);
      const heart=new THREE.InstancedMesh(new THREE.SphereGeometry(0.022,8,6),toy('#ffd23a',0.6),NF), stem=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.007,0.009,1,5),toy('#4c9a36',0.9),NF);
      const fc=['#ffffff','#ffd94a','#ff8fb5','#b8a2ff','#ff7d52','#ffffff','#ff5d73'];
      for(let i=0;i<NF;i++){ let x,z; do{ x=-11+R()*22; z=-8.5+R()*17; }while(!free(x,z)); const h=0.14+R()*0.14, sc=0.85+R()*0.9, c=fc[(R()*fc.length)|0], a0=R()*6, tilt=(R()-0.5)*0.5;
        for(let q=0;q<5;q++){ const a=a0+q*Math.PI*2/5; d.position.set(x+Math.cos(a)*0.04*sc,h,z-Math.sin(a)*0.04*sc); d.rotation.set(tilt,a,0); d.scale.setScalar(sc); d.updateMatrix(); petal.setMatrixAt(i*5+q,d.matrix); petal.setColorAt(i*5+q,col.set(c)); }
        d.position.set(x,h+0.008,z); d.rotation.set(0,0,0); d.scale.setScalar(sc); d.updateMatrix(); heart.setMatrixAt(i,d.matrix); d.position.set(x,h/2,z); d.scale.set(1,h,1); d.updateMatrix(); stem.setMatrixAt(i,d.matrix); }
      petal.castShadow=heart.castShadow=stem.castShadow=false; s.add(petal,heart,stem);
      // trees with round crowns (some in blossom), bushes, fence, little house, rocks, clouds
      for(let i=0;i<22;i++){ const x=-17+i*1.6+R()*0.9, z=-10.5-R()*7; const tr=put(s,new THREE.Group(),x,0,z); put(tr,mesh(new THREE.CylinderGeometry(0.13,0.19,1.5,10),toy('#7a5334',0.9)),0,0.75,0);
        const cc=R()<0.22?['#ffb7cf','#ff9dbd']:R()<0.5?['#6fb648','#5fa53c']:['#84c755','#70b548']; for(const [a,b,c2,r] of [[0,2.0,0,1.0],[0.65,1.7,0.2,0.72],[-0.65,1.75,0.1,0.75],[0,2.65,0,0.62],[0.1,1.9,0.6,0.6]]) put(tr,mesh(new THREE.SphereGeometry(r,20,14),toy(cc[(a>0)|0],0.9)),a,b,c2); tr.scale.setScalar(0.9+R()*0.6); }
      for(const [x,z,r] of [[-4.6,-3.6,0.55],[-3.7,-3.9,0.4],[4.4,-3.2,0.5],[5.2,-3.6,0.36],[-6.5,1.5,0.45],[6.6,2.2,0.4]]){ const b=put(s,mesh(new THREE.SphereGeometry(r,18,14),toy('#5fa53c',0.9)),x,r*0.55,z); b.scale.y=0.8; put(s,mesh(new THREE.SphereGeometry(r*0.6,14,10),toy('#74bb46',0.9)),x+r*0.55,r*0.4,z+0.15); }
      for(let i=0;i<13;i++){ const x=-9+i*1.5; put(s,mesh(new THREE.BoxGeometry(0.11,0.75,0.11),toy('#f4efe6',0.8)),x,0.37,-5.2); if(i<12) for(const y of [0.27,0.58]) put(s,mesh(new THREE.BoxGeometry(1.5,0.07,0.05),toy('#f4efe6',0.8)),x+0.75,y,-5.2); }
      const ran=put(s,new THREE.Group(),6.2,0,-9.5); put(ran,mesh(new THREE.BoxGeometry(3,1.7,2.2),toy('#fbf4e4',0.85)),0,0.85,0); const rf=put(ran,mesh(new THREE.ConeGeometry(2.4,1.2,4),toy('#d2553a',0.8)),0,2.3,0); rf.rotation.y=Math.PI/4; rf.scale.z=0.8;
      put(ran,mesh(new THREE.BoxGeometry(0.55,0.95,0.05),toy('#7a4a2a',0.8)),-0.6,0.48,1.11); for(const x of [0.7]) put(ran,mesh(new THREE.BoxGeometry(0.55,0.45,0.05),toy('#9fd4f2',0.3)),x,1.0,1.11); put(ran,mesh(new THREE.BoxGeometry(0.32,0.8,0.32),toy('#c9b29a',0.9)),0.8,2.5,-0.3);
      for(const [x,z,r] of [[-2.6,1.9,0.22],[3.3,1.5,0.18],[-5.2,-1.7,0.3],[5.6,-2.2,0.26]]) put(s,mesh(new THREE.IcosahedronGeometry(r,2),toy('#b9b5ad',0.9)),x,r*0.45,z).scale.y=0.6;
      addClouds();
      for(let i=0;i<4;i++){ const b=put(s,new THREE.Group(),0,1,0); for(const sd of [-1,1]){ const w=put(b,mesh(new THREE.CircleGeometry(0.04,10),new THREE.MeshStandardMaterial({color:['#ffd94a','#ffffff','#ff9a5a','#b9a3ff'][i],side:THREE.DoubleSide}),false,false),sd*0.032,0,0); w.userData.sd=sd; } b.visible=AMBIENT; flies.push(b); }
      motes=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:400},()=>[(R()-0.5)*16,0.3+R()*3.5,(R()-0.5)*12]).flat(),3)),new THREE.PointsMaterial({color:'#fffbe6',size:0.03,transparent:true,opacity:0.6,depthWrite:false})); motes.visible=AMBIENT; s.add(motes);
    },
    cocina(){ floor(tiles('#f4e6cb','#e6d0aa','#cdb38a',44)); room('#f8eedb','#c9a67a'); B(13,0.8,0.04,'#bfe3df',0,0.92,-2.18,0.4);
      for(let i=0;i<8;i++){ const x=-4.8+i*1.2; if(i===3){ B(1.16,0.5,0.62,'#f4f6f8',x,0.25,-1.86,0.4); B(0.82,0.26,0.02,'#2a2f36',x,0.22,-1.545,0.3); B(0.7,0.025,0.03,'#cfd3d8',x,0.4,-1.53,0.3); for(const [a,b] of [[-0.24,-0.13],[0.24,-0.13],[-0.24,0.14],[0.24,0.14]]) C(0.1,0.1,0.02,'#2a2a2e',x+a,0.515,-1.86+b,0.5); put(s,lpPava(0.46),x+0.24,0.52,-1.72); continue; }
        B(1.16,0.46,0.62,'#3fa7a0',x,0.23,-1.86); for(const sx of [-1,1]){ B(0.5,0.34,0.02,'#57bdb6',x+sx*0.28,0.23,-1.545); Sp(0.02,'#f4efe6',x+sx*0.07,0.33,-1.53,0.4); } }
      B(4.76,0.05,0.68,'#c9925a',-3.0,0.485,-1.86,0.6); B(4.76,0.05,0.68,'#c9925a',2.4,0.485,-1.86,0.6);
      B(0.62,0.02,0.4,'#cfd3d8',1.5,0.515,-1.86,0.3); C(0.018,0.018,0.26,'#cfd3d8',1.5,0.64,-2.02,0.3); const fa=C(0.018,0.018,0.16,'#cfd3d8',1.5,0.76,-1.95,0.3); fa.rotation.x=Math.PI/2;
      { const y=put(s,ballYerba(),3.2,0.51,-1.9); y.scale.setScalar(0.42); y.rotation.y=-0.3; const m=makeMate('calabaza').g; m.scale.setScalar(0.27); put(s,m,2.6,0.51,-1.8); const t=makeTermo('#d94a3a'); t.scale.setScalar(0.3); put(s,t,-2.2,0.51,-1.9); const az=put(s,ballItem('azucarera'),3.9,0.51,-1.85); az.scale.setScalar(1.2); }
      for(const [x,c] of [[-3.9,'#e5483a'],[-3.55,'#f2b632'],[-3.2,'#6fb3d9']]){ C(0.11,0.11,0.24,c,x,0.63,-1.95,0.4); C(0.115,0.115,0.04,'#f4efe6',x,0.77,-1.95,0.4); }
      B(1.25,1.5,0.72,'#f4f6f8',-6.2,0.75,-1.84,0.35); B(1.26,0.02,0.73,'#c9ced4',-6.2,0.95,-1.84,0.4); for(const y of [0.6,1.2]) B(0.04,0.3,0.04,'#c9ced4',-5.72,y,-1.46,0.3);
      for(const x of [-4.4,-3.2,3.4,4.6]){ B(1.16,0.5,0.38,'#3fa7a0',x,1.6,-2.0); for(const sx of [-1,1]) B(0.5,0.4,0.02,'#57bdb6',x+sx*0.28,1.6,-1.8); }
      B(2.3,0.05,0.3,'#c9925a',-1.3,1.45,-2.03,0.6); for(const [x,c,h] of [[-2.1,'#8cc084',0.2],[-1.75,'#f2a65a',0.26],[-1.4,'#e8747c',0.18],[-1.0,'#6fb3d9',0.24],[-0.6,'#f2d36b',0.2]]) C(0.09,0.09,h,c,x,1.475+h/2,-2.03,0.5);
      windowAt(1.5,1.62,1.5,0.9); for(const sx of [-1,1]) B(0.3,1.1,0.05,'#f2b632',1.5+sx*0.95,1.62,-2.12,0.9); B(2.3,0.05,0.08,'#8f5f38',1.5,2.2,-2.12);
      clock(5.9,1.75); { const r=C(1.7,1.7,0.012,'#d9604a',0,0.006,0.5,0.95,44); r.scale.x=1.5; const r2=C(1.45,1.45,0.014,'#f2b632',0,0.008,0.5,0.95,44); r2.scale.x=1.5; const r3=C(1.3,1.3,0.016,'#d9604a',0,0.01,0.5,0.95,44); r3.scale.x=1.5; }
      { const pl=C(0.2,0.15,0.3,'#c9774f',7.6,0.15,-1.6); Sp(0.36,'#5fa53c',7.6,0.62,-1.6); Sp(0.26,'#74bb46',7.8,0.9,-1.55); } },
    oficina(){ floor(tiles('#8a98ab','#8493a7','#7b8a9e',60)); room('#eef1f5','#9aa5b1');
      put(s,mesh(new THREE.BoxGeometry(10,1.25,0.03),glow('#a9dcff',0.75),false,false),0.6,1.75,-2.17); for(const [x,w,h,c] of [[-3.6,0.9,0.5,'#6f8fb8'],[-2.6,0.7,0.85,'#7fa0c6'],[-1.7,1.0,0.4,'#6485ad'],[-0.6,0.8,0.95,'#7696bd'],[0.4,1.1,0.6,'#6f8fb8'],[1.6,0.7,1.05,'#7fa0c6'],[2.6,1.0,0.45,'#6485ad'],[3.7,0.9,0.8,'#7696bd'],[4.9,1.0,0.55,'#6f8fb8']]) B(w,h,0.02,c,x,1.125+h/2,-2.15,0.6);
      B(10.2,0.1,0.1,'#ffffff',0.6,2.42,-2.12,0.5); B(10.2,0.1,0.14,'#ffffff',0.6,1.09,-2.1,0.5); for(let i=0;i<=5;i++) B(0.08,1.3,0.08,'#ffffff',-4.4+i*2,1.75,-2.12,0.5);
      for(const x of [-2.6,2.6]){ B(2.0,0.05,0.85,'#d9c2a0',x,0.5,-1.5,0.6); for(const sx of [-1,1]) B(0.06,0.48,0.75,'#9aa5b1',x+sx*0.92,0.24,-1.5,0.5); B(0.62,0.38,0.03,'#22262c',x-0.2,0.84,-1.7,0.4); put(s,mesh(new THREE.BoxGeometry(0.56,0.32,0.01),glow('#8fd6ff',0.6),false,false),x-0.2,0.84,-1.68); B(0.08,0.14,0.05,'#22262c',x-0.2,0.6,-1.7,0.4); B(0.3,0.02,0.16,'#22262c',x-0.2,0.535,-1.7,0.4);
        B(0.5,0.02,0.18,'#3a3f47',x-0.2,0.535,-1.38,0.5); C(0.05,0.045,0.11,'#f4f6f8',x+0.55,0.58,-1.45,0.4); B(0.3,0.03,0.4,'#f4f6f8',x+0.5,0.54,-1.75,0.6);
        B(0.46,0.06,0.44,'#34425a',x-0.2,0.34,-0.82); B(0.46,0.5,0.06,'#34425a',x-0.2,0.62,-0.62); C(0.03,0.03,0.3,'#3a3f47',x-0.2,0.17,-0.82,0.4); C(0.2,0.22,0.03,'#3a3f47',x-0.2,0.02,-0.82,0.4); }
      B(2.4,1.25,0.05,'#ffffff',-6.6,1.75,-2.16,0.4); B(2.5,0.05,0.07,'#9aa5b1',-6.6,1.1,-2.14,0.4); for(const [x,h,c] of [[-7.3,0.3,'#e5483a'],[-6.9,0.5,'#f2b632'],[-6.5,0.42,'#2f9e6e'],[-6.1,0.72,'#2f6fd0']]) B(0.26,h,0.02,c,x,1.3+h/2,-2.12,0.5);
      B(1.5,1.5,0.4,'#d9c2a0',7.2,0.75,-1.98,0.6); for(let r=0;r<3;r++) for(let i=0;i<7;i++) B(0.14,0.36,0.26,['#e5483a','#2f6fd0','#f2b632','#2f9e6e','#8a4fd0'][(i+r*2)%5],6.62+i*0.19,0.28+r*0.47,-1.9,0.6);
      clock(6.2,2.75); { C(0.24,0.18,0.34,'#f4f6f8',-8.4,0.17,-1.6,0.5); Sp(0.42,'#5fa53c',-8.4,0.7,-1.6); Sp(0.3,'#74bb46',-8.2,1.05,-1.55); }
      { B(0.4,0.9,0.4,'#f4f6f8',5.3,0.45,-1.95,0.4); const w=put(s,mesh(new THREE.CylinderGeometry(0.17,0.17,0.42,20),new THREE.MeshStandardMaterial({color:'#8fd0f5',transparent:true,opacity:0.7,roughness:0.15})),5.3,1.12,-1.95); } },
    plaza(){ floor(tiles('#ecdfc6','#e2d2b3','#cdb996',52)); addClouds();
      for(const sx of [-1,1]){ const g=C(3.4,3.4,0.05,'#7fbf4d',sx*6.6,0.025,-3.2,0.95,44); C(3.5,3.5,0.1,'#d9d2c4',sx*6.6,0.03,-3.2,0.9,44).scale.set(1,0.6,1); tree(sx*6.8,-3.6,1.15,sx<0?['#ffb7cf','#ff9dbd']:['#84c755','#70b548']); bush(sx*5.2,-1.8,0.4); bush(sx*7.9,-2.0,0.34); }
      C(2.3,2.4,0.42,'#d9d2c4',0,0.21,-7,0.85,40); put(s,mesh(new THREE.CylinderGeometry(2.05,2.05,0.05,40),new THREE.MeshStandardMaterial({color:'#6fc3ee',roughness:0.15,metalness:0.1}),false,true),0,0.4,-7); C(0.26,0.38,1.25,'#d9d2c4',0,0.95,-7,0.85); C(0.95,0.3,0.22,'#d9d2c4',0,1.62,-7,0.85,28); put(s,mesh(new THREE.CylinderGeometry(0.85,0.85,0.03,28),new THREE.MeshStandardMaterial({color:'#6fc3ee',roughness:0.15}),false,true),0,1.72,-7); Sp(0.2,'#d9d2c4',0,1.95,-7,0.8);
      { const drops=[]; for(let i=0;i<14;i++) drops.push(put(s,mesh(new THREE.SphereGeometry(0.05,8,6),new THREE.MeshStandardMaterial({color:'#dff4ff',transparent:true,opacity:0.8,roughness:0.2}),false,false),0,1.9,-7)); ticks.push(t=>drops.forEach((dr,i)=>{ const q=(t*0.7+i/14)%1, a=i*2.4; dr.position.set(Math.cos(a)*q*1.3,2.05+q*1.1-q*q*2.7,-7+Math.sin(a)*q*1.3); })); }
      for(const sx of [-1,1]){ C(0.05,0.08,2.7,'#2f3a4a',sx*3.7,1.35,-3.4,0.5); B(0.5,0.05,0.05,'#2f3a4a',sx*3.7,2.68,-3.4,0.5); for(const q of [-1,1]) put(s,mesh(new THREE.SphereGeometry(0.14,14,10),glow('#fff3c8',0.8),false,false),sx*3.7+q*0.25,2.58,-3.4); const b=put(s,ballBench(),sx*2.9,0,-2.5); b.rotation.y=-sx*0.3; }
      const cols=['#f2a65a','#6fb3d9','#e8747c','#f2d36b','#8cc084','#c9a0dc','#f4efe6']; for(let i=0;i<9;i++){ const w=3.4, h=3.2+((i*37)%5)*0.7, x=-13.6+i*3.4, c=cols[i%cols.length]; B(w-0.06,h,3,c,x,h/2,-15,0.9); B(w+0.1,0.16,3.1,'#f4efe6',x,h+0.08,-15,0.9);
        for(let fy=0;fy<Math.floor(h/1.25);fy++) for(const fx of [-0.85,0.85]){ if(fy===0&&fx<0){ B(0.7,1.2,0.06,'#7a4a2a',x+fx,0.6,-13.48,0.8); continue; } B(0.72,0.72,0.05,'#ffffff',x+fx,0.95+fy*1.25,-13.49,0.6); put(s,mesh(new THREE.BoxGeometry(0.6,0.6,0.03),glow('#9fd4f2',0.35),false,false),x+fx,0.95+fy*1.25,-13.46); } }
      for(const [x,z,sc] of [[-11,-10.5,1.3],[11,-10.5,1.4],[-4.2,-11.5,1.2],[4.4,-11.2,1.25]]) tree(x,z,sc);
      { C(0.045,0.06,4.4,'#d9dde2',4.9,2.2,-5.4,0.4); Sp(0.08,'#f2c230',4.9,4.45,-5.4,0.4); const fl=put(s,mesh(new THREE.PlaneGeometry(1.3,0.86,8,1),new THREE.MeshStandardMaterial({map:flagTex('ar'),side:THREE.DoubleSide,roughness:0.8}),false,false),5.58,3.9,-5.4); ticks.push(t=>{ fl.rotation.y=Math.sin(t*2.2)*0.22; }); } },
    patio(){ floor(pradoGrass()); addClouds(); flat(10,6.4,new THREE.MeshStandardMaterial({map:tiles('#cf8257','#c4764c','#a9603c',7),roughness:0.9}),0,0.012,-0.7);
      B(20,2.2,0.3,'#f6efe2',0,1.1,-4.3,0.95); B(20,0.1,0.42,'#c9774f',0,2.25,-4.3,0.9); for(const [x,r] of [[-7.5,0.5],[-6.4,0.38],[-0.6,0.42],[0.4,0.34],[6.6,0.5],[7.6,0.4]]) bush(x,-3.85,r);
      B(0.3,3.2,9,'#fbf4e4',-9.2,1.6,-0.4,0.95); B(0.08,1.5,0.8,'#7a4a2a',-9.02,0.75,-2.4,0.8); B(0.08,0.9,1.1,'#ffffff',-9.02,1.5,0.2,0.5); put(s,mesh(new THREE.BoxGeometry(0.03,0.78,0.98),glow('#a9dcff',0.6),false,false),-8.97,1.5,0.2);
      // parrilla: brick grill with embers, chorizos and smoke
      { const x=3.1, z=-3.55; B(1.7,0.7,0.85,'#b5563c',x,0.35,z,0.95); B(1.3,0.42,0.05,'#2a2020',x,0.38,z+0.43,0.9); put(s,mesh(new THREE.BoxGeometry(1.15,0.14,0.03),glow('#ff7a2a',1.1),false,false),x,0.27,z+0.46); B(1.74,0.06,0.9,'#8f4330',x,0.73,z,0.95); for(let i=0;i<9;i++) B(0.02,0.02,0.8,'#3a3a3a',x-0.64+i*0.16,0.78,z,0.4);
        for(let i=0;i<5;i++){ const ch=put(s,mesh(new THREE.CapsuleGeometry(0.045,0.2,4,8),toy(i<3?'#9a4a2c':'#7a5334',0.7)),x-0.5+i*0.24,0.83,z+0.05); ch.rotation.x=Math.PI/2; } B(0.5,0.25,0.3,'#8a5a36',x+0.3,0.89,z-0.2,0.8);
        B(0.3,2.2,0.85,'#b5563c',x-0.85,1.1,z,0.95); B(0.3,2.2,0.85,'#b5563c',x+0.85,1.1,z,0.95); B(1.7,0.3,0.85,'#b5563c',x,2.05,z,0.95); B(0.6,0.9,0.6,'#b5563c',x,2.65,z-0.05,0.95); B(0.74,0.08,0.74,'#8f4330',x,3.13,z-0.05,0.95);
        const sm=[]; for(let i=0;i<7;i++) sm.push(put(s,mesh(new THREE.SphereGeometry(0.2,10,8),new THREE.MeshStandardMaterial({color:'#f2f0ec',transparent:true,opacity:0.45,roughness:1,depthWrite:false}),false,false),x,3.2,z)); ticks.push(t=>sm.forEach((q,i)=>{ const ph=(t*0.14+i/7)%1; q.position.set(x+ph*0.9+Math.sin(ph*6+i)*0.18,3.2+ph*2.4,z-0.05); q.scale.setScalar(0.5+ph*1.7); q.material.opacity=0.45*(1-ph); })); }
      { const tb=put(s,ballPicnic(),-3.3,0,-2.4); tb.rotation.y=0.18; const fx=put(s,ballItem('facturas'),-3.6,0.53,-2.4); const m=makeMate('calabaza').g; m.scale.setScalar(0.27); put(s,m,-2.9,0.53,-2.3); const t=makeTermo('#2c6e9e'); t.scale.setScalar(0.3); put(s,t,-2.6,0.53,-2.5); }
      for(let i=0;i<17;i++){ const x=-8+i, y=3.05-0.55*Math.sin((i/16)*Math.PI); put(s,mesh(new THREE.SphereGeometry(0.07,10,8),glow(['#fff3c8','#ffd27a','#ffb0a0','#bfe8ff'][i%4],0.9),false,false),x,y,-3.2); }
      C(0.04,0.04,3.2,'#8f5f38',-8.3,1.6,-3.2,0.8); C(0.04,0.04,3.2,'#8f5f38',8.3,1.6,-3.2,0.8); tree(-5.4,-6.8,1.5); tree(6.2,-7.2,1.35,['#ffb7cf','#ff9dbd']); tree(0.6,-8,1.6,['#6fb648','#5fa53c']);
      for(const [x,z] of [[-4.6,0.9],[4.7,0.7],[7.4,-2.2]]){ C(0.2,0.14,0.28,'#c9774f',x,0.14,z); Sp(0.3,'#5fa53c',x,0.55,z); for(const q of [0,2.1,4.2]) Sp(0.07,['#ff8fb5','#ffd94a','#ffffff'][q|0%3]||'#ff8fb5',x+Math.cos(q)*0.2,0.72,z+Math.sin(q)*0.2,0.6); } },
    playa(){ { const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'); g.fillStyle='#f3e0b3'; g.fillRect(0,0,512,512); const r=rng(4); for(let i=0;i<5000;i++){ g.fillStyle=r()<0.5?'rgba(255,245,215,0.5)':'rgba(205,175,125,0.35)'; g.fillRect(r()*512,r()*512,2,2); } const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(30,30); t.colorSpace=THREE.SRGBColorSpace; floor(t); } addClouds();
      flat(220,2.6,'#dcc18d',0,0.012,-6.2); flat(220,70,new THREE.MeshStandardMaterial({color:'#2a9be0',roughness:0.25,metalness:0.1}),0,0.02,-43); flat(220,3.4,new THREE.MeshStandardMaterial({color:'#7fd3f4',roughness:0.25}),0,0.028,-9.2);
      const foam=[flat(220,0.5,'#ffffff',0,0.035,-7.4),flat(220,0.3,'#ffffff',0,0.036,-10.4),flat(220,0.25,'#ffffff',0,0.036,-14)]; ticks.push(t=>foam.forEach((f,i)=>{ f.position.z=[-7.4,-10.4,-14][i]+Math.sin(t*0.8+i*1.7)*0.45; }));
      for(const [x,z,r] of [[-15,-2,6],[16,-1,7],[-24,4,8],[25,5,8]]){ const du=Sp(r,'#f0dcab',x,-r*0.72,z,0.95); du.scale.set(1.6,1,1); }
      // umbrella, deck chair, towel, ball, sandcastle
      { const pole=C(0.03,0.03,2.3,'#f4f6f8',-3.3,1.15,-2.3,0.4); pole.rotation.z=0.12; const top=put(s,mesh(new THREE.ConeGeometry(1.45,0.55,16,1,true),new THREE.MeshStandardMaterial({map:stripes('#e5483a','#ffffff',16),side:THREE.DoubleSide,roughness:0.8})),-3.44,2.42,-2.3); top.rotation.z=0.12; Sp(0.06,'#e5483a',-3.48,2.72,-2.3,0.5);
        const ch=put(s,new THREE.Group(),-2.6,0,-1.5); ch.rotation.y=0.5; const fr=toy('#f4f6f8',0.5); const seat=put(ch,mesh(new THREE.BoxGeometry(0.62,0.03,1.0),new THREE.MeshStandardMaterial({map:stripes('#2f6fd0','#ffffff',8),roughness:0.85})),0,0.3,0.1); seat.rotation.x=0.18; const back=put(ch,mesh(new THREE.BoxGeometry(0.62,0.03,0.8),new THREE.MeshStandardMaterial({map:stripes('#2f6fd0','#ffffff',8),roughness:0.85})),0,0.62,-0.55); back.rotation.x=1.1; for(const sx of [-1,1]){ put(ch,mesh(new THREE.BoxGeometry(0.04,0.04,1.3),fr),sx*0.33,0.16,0.05); put(ch,mesh(new THREE.BoxGeometry(0.04,0.34,0.04),fr),sx*0.33,0.14,0.5); put(ch,mesh(new THREE.BoxGeometry(0.04,0.3,0.04),fr),sx*0.33,0.14,-0.35); } }
      { const tw=put(s,mesh(new THREE.BoxGeometry(1.0,0.02,1.9),new THREE.MeshStandardMaterial({map:stripes('#3fa7a0','#f2d36b',6),roughness:0.9}),false,true),3.1,0.012,-1.7); tw.rotation.y=-0.25; const ball=put(s,mesh(new THREE.SphereGeometry(0.24,20,14),new THREE.MeshStandardMaterial({map:stripes('#e5483a','#ffffff',6),roughness:0.5})),2.2,0.24,-0.95); ball.rotation.z=0.5;
        C(0.5,0.6,0.35,'#e8cf9a',4.4,0.175,-2.9,0.95); C(0.2,0.2,0.3,'#e8cf9a',4.15,0.5,-2.9,0.95); C(0.2,0.2,0.3,'#e8cf9a',4.65,0.5,-2.9,0.95); C(0.24,0.26,0.42,'#e8cf9a',4.4,0.56,-2.9,0.95); for(const [x,y] of [[4.15,0.75],[4.65,0.75],[4.4,0.9]]) put(s,mesh(new THREE.ConeGeometry(0.2,0.24,12),toy('#e8cf9a',0.95)),x,y,-2.9); C(0.14,0.11,0.2,'#e5483a',3.7,0.1,-2.4,0.5); }
      // lighthouse, sailing boat, seagulls
      { const x=12, z=-11; C(0.6,0.85,5,'#f4f6f8',x,2.5,z,0.7,24); for(const y of [1.0,2.6,4.2]) C(0.77-y*0.05,0.8-y*0.05,0.7,'#e5483a',x,y,z,0.7,24); C(0.8,0.8,0.12,'#2f3a4a',x,5.05,z,0.6,24); put(s,mesh(new THREE.CylinderGeometry(0.42,0.42,0.6,16),glow('#fff3c8',1.0),false,false),x,5.4,z); put(s,mesh(new THREE.ConeGeometry(0.6,0.5,16),toy('#e5483a',0.7)),x,5.95,z); Sp(8,'#b9a57c',x+1,-5.6,z-1,0.95).scale.set(1.5,1,1); }
      { const bo=put(s,new THREE.Group(),-9,0.1,-24); put(bo,mesh(new THREE.BoxGeometry(2.2,0.4,0.7),toy('#f4f6f8',0.6)),0,0.2,0); put(bo,mesh(new THREE.CylinderGeometry(0.04,0.04,2.4,8),toy('#8f5f38',0.8)),0,1.5,0); const sl=put(bo,mesh(new THREE.ConeGeometry(0.9,2.0,3),toy('#ffffff',0.8)),0.35,1.6,0); sl.scale.z=0.08; ticks.push(t=>{ bo.position.x=-9+t*0.25; bo.position.y=0.1+Math.sin(t*1.3)*0.06; bo.rotation.z=Math.sin(t*1.1)*0.05; }); }
      { const gulls=[]; for(let i=0;i<3;i++){ const b=put(s,new THREE.Group(),0,6,-12); const ws=[-1,1].map(sd=>put(b,mesh(new THREE.BoxGeometry(0.5,0.03,0.14),toy('#ffffff',0.7),false,false),sd*0.24,0,0)); b.userData.ws=ws; gulls.push(b); } ticks.push(t=>gulls.forEach((b,i)=>{ const a=t*0.25+i*2.1; b.position.set(Math.sin(a)*7+(i-1)*3,5.5+i*0.8+Math.sin(a*2)*0.3,-11+Math.cos(a)*3); b.rotation.y=-a+Math.PI/2; b.userData.ws.forEach((w,k)=>w.rotation.z=(k?-1:1)*(0.25+0.35*Math.sin(t*6+i))); })); } } };
  // ---- more places: living | selva | super | mercado | yerbal | galpon | bano | ruta ----
  const hills=()=>{ for(const [x,z,r,c] of [[-16,-40,17,'#86c25a'],[10,-46,22,'#79b852'],[30,-38,15,'#8cc860'],[-36,-34,14,'#7dbb55']]){ const h=put(s,mesh(new THREE.SphereGeometry(r,40,20),toy(c,0.95),false,true),x,-r*0.62,z); h.scale.y=0.75; } };
  const shrub=(x,z,sc=1)=>{ const b=put(s,new THREE.Group(),x,0,z); put(b,mesh(new THREE.CylinderGeometry(0.05,0.07,0.4,6),toy('#7a5334',0.9)),0,0.2,0); const cr=put(b,mesh(new THREE.SphereGeometry(0.55,14,10),toy(['#3f8a3a','#4c9a36','#2f7a34'][Math.abs(Math.round(x*3+z))%3],0.9)),0,0.7,0); cr.scale.y=0.8; put(b,mesh(new THREE.SphereGeometry(0.34,12,8),toy('#56a247',0.9)),0.25,0.95,0.1); b.scale.setScalar(sc); return b; };
  Object.assign(PL,{
    living(){ floor(tiles('#c99a6a','#c2915f','#a87a4c',70)); room('#f3e6d8','#b9824f'); put(s,ballSofa(3.2),0,0,-1.75);
      B(1.5,0.06,0.7,'#b9824f',0,0.3,-0.85,0.6); for(const [x,z] of [[-0.65,-0.28],[0.65,-0.28],[-0.65,0.28],[0.65,0.28]]) B(0.06,0.3,0.06,'#8f5f38',x,0.15,-0.85+z); put(s,ballItem('facturas'),-0.35,0.33,-0.85); put(s,lpPava(0.4),0.35,0.33,-0.85);
      { const r=C(2.2,2.2,0.012,'#c2507a',0,0.006,0.3,0.95,44); r.scale.x=1.45; const r2=C(1.9,1.9,0.014,'#f2d36b',0,0.008,0.3,0.95,44); r2.scale.x=1.45; }
      for(const sx of [-1,1]){ const a=put(s,ballSofa(0.9,'#e0894a'),sx*3.7,0,-1.2); a.rotation.y=-sx*0.6; }
      for(const [x,y,w,h,c] of [[-2.2,2.0,0.7,0.9,'#6fb3d9'],[-1.3,2.15,0.5,0.5,'#f2a65a'],[2.9,2.05,0.9,0.65,'#8cc084']]){ B(w+0.1,h+0.1,0.05,'#8f5f38',x,y,-2.18,0.6); B(w,h,0.03,c,x,y,-2.15,0.7); }
      windowAt(0.8,1.9,1.4,1.0); for(const sx of [-1,1]) B(0.28,1.25,0.05,'#c2507a',0.8+sx*0.9,1.9,-2.12,0.9);
      C(0.03,0.03,1.7,'#3a3f47',-5.4,0.85,-1.6,0.4); C(0.3,0.2,0.36,'#fff3c8',-5.4,1.8,-1.6,0.5); put(s,mesh(new THREE.SphereGeometry(0.12,12,10),glow('#fff3c8',1.0),false,false),-5.4,1.7,-1.6); C(0.22,0.24,0.04,'#3a3f47',-5.4,0.02,-1.6,0.4);
      B(1.6,0.5,0.4,'#8f5f38',5.8,0.25,-1.95,0.7); B(1.3,0.78,0.06,'#22262c',5.8,0.95,-2.0,0.4); put(s,mesh(new THREE.BoxGeometry(1.2,0.68,0.01),glow('#6fb3d9',0.5),false,false),5.8,0.95,-1.965);
      C(0.22,0.16,0.32,'#c9774f',7.8,0.16,-1.5); Sp(0.42,'#5fa53c',7.8,0.7,-1.5); Sp(0.3,'#74bb46',8.0,1.05,-1.45); clock(-4.2,2.5); },
    selva(){ { const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'); g.fillStyle='#4f8a3a'; g.fillRect(0,0,512,512); const r=rng(6); for(let i=0;i<140;i++){ const x=r()*512,y=r()*512,rad=20+r()*70; const cc=r()<0.5?'rgba(110,170,70,0.3)':'rgba(40,90,35,0.3)'; for(const ox of [-512,0,512]) for(const oy of [-512,0,512]){ const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,rad); q.addColorStop(0,cc); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.fillRect(x+ox-rad,y+oy-rad,rad*2,rad*2); } }
        const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(14,14); t.colorSpace=THREE.SRGBColorSpace; floor(t); } addClouds(); s.fog.color.set('#bfe3c8'); s.fog.near=13; s.fog.far=44;
      const Rj=rng(77); const greens=[['#3f8a3a','#2f7a34'],['#56a247','#3f8a3a'],['#6fb648','#4c9a36']]; for(let i=0;i<38;i++){ const x=-16+Rj()*32, z=-3.4-Rj()*12; if(Math.abs(x)<1.6&&z>-5) continue; tree(x,z,1.3+Rj()*1.4,greens[i%3]); }
      for(const [x,z,sc] of [[-5.6,-1.3,1.8],[5.9,-1.7,1.9],[-7.6,2.6,1.6],[7.9,2.9,1.7]]) tree(x,z,sc,['#2f7a34','#3f8a3a']);
      for(let i=0;i<54;i++){ const x=-9+Rj()*18, z=-7+Rj()*10.5; if(!free(x,z)||(z>0.9&&Math.abs(x)<2.6)||(Math.abs(x)<3.2&&z>-1.4&&z<0.9)) continue; const pl=put(s,new THREE.Group(),x,0,z); const n=5+((Rj()*4)|0), sc=0.7+Rj()*1.2; for(let k=0;k<n;k++){ const a=k/n*6.28+Rj(); const lg=put(pl,new THREE.Group(),0,0.06,0); lg.rotation.y=Math.PI/2-a; const l=put(lg,ballLeaf(3.0*sc,['#2f7a34','#3f8a3a','#56a247'][k%3]),0,0.26*sc,0.3*sc); l.rotation.x=-0.75; } if(i%5===0) put(pl,mesh(new THREE.SphereGeometry(0.09,10,8),toy(['#ff5d73','#ffd94a','#ff8fb5'][i%3],0.6)),0,0.42*sc,0); }
      put(s,ballHut(),-4.3,0,-4.4); },
    super(){ floor(tiles('#f1f3f5','#e6e9ed','#d5dae0',60)); room('#f6f7f9','#c9ced4'); const cols=['#e5483a','#f2c230','#2f9e6e','#2f6fd0','#ef7a3a','#8a4fd0','#35a04a','#f4efe6'];
      [-3.3,0,3.3].forEach((gx,gi)=>{ B(3.0,2.0,0.5,'#e9ecef',gx,1.0,-1.95,0.6); for(let r=0;r<4;r++){ B(3.0,0.04,0.56,'#c9ced4',gx,0.22+r*0.48,-1.9,0.5); for(let i=0;i<11;i++){ if(gi===1&&r<2){ if(i%2) continue; const y=put(s,ballYerba(),gx-1.3+i*0.26,0.24+r*0.48,-1.66); y.scale.setScalar(0.42); continue; } B(0.22,0.34,0.14,cols[(i*3+r*5+gi*2)%8],gx-1.3+i*0.26,0.41+r*0.48,-1.66,0.7); } } });
      { put(s,mesh(new THREE.PlaneGeometry(1.6,0.4),new THREE.MeshStandardMaterial({map:plaqueTex('¡OFERTA!'),roughness:0.8}),false,false),0,2.75,-1.4); for(const x of [-0.65,0.65]) C(0.01,0.01,1.4,'#9aa5b1',x,3.65,-1.4); }
      B(1.8,0.6,0.8,'#f8f9fb',-6.8,0.3,-1.2,0.3); put(s,mesh(new THREE.BoxGeometry(1.7,0.04,0.7),glow('#bfe8ff',0.4),false,false),-6.8,0.61,-1.2); B(1.6,0.6,0.6,'#34425a',6.9,0.3,-0.9,0.6); B(0.4,0.3,0.3,'#22262c',6.6,0.75,-0.9,0.4); },
    mercado(){ PL.plaza(); for(const [x,r] of [[-3.5,0.4],[3.6,-0.4]]){ const st=put(s,ballStall(),x,0,-1.2); st.rotation.y=r; } },
    yerbal(){ floor(tiles('#b5563c','#ad5038','#a04a33',40)); addClouds(); hills(); for(let row=0;row<6;row++) for(let i=0;i<10;i++){ const x=-9+i*2+(row%2), z=-1.7-row*1.7; if(Math.abs(x)<1.1&&z>-2.6) continue; shrub(x,z,1); }
      for(const [x,z] of [[-3.3,0.7],[3.5,0.9],[-4.8,-0.5],[5.0,-0.3]]) shrub(x,z,1.05); for(const [x,z] of [[2.5,-1.3],[3.2,-1.0],[-2.6,-1.2]]) Sp(0.42,'#f4efe6',x,0.28,z,0.95).scale.set(1.25,0.7,1); for(const [x,z,sc] of [[-12,-14,1.9],[13,-13.5,1.8],[-4,-15,1.6],[6,-15.5,1.7]]) tree(x,z,sc); },
    galpon(){ floor(tiles('#b9b5ad','#b2aea6','#a39f97',50)); room('#d9d2c4','#8f8a80'); for(let i=0;i<22;i++) B(0.06,7,0.04,'#c9c2b4',-10.5+i,3.5,-2.18,0.9);
      put(s,ballSacks(),-4.9,0,-1.6); const sk2=put(s,ballSacks(),-7.0,0,-1.2); sk2.rotation.y=0.4; B(4.2,0.08,0.6,'#3a3f47',3.3,0.5,-1.5,0.5); for(const x of [1.4,5.2]) B(0.1,0.5,0.5,'#6f7e93',x,0.25,-1.5,0.5);
      { const packs=[]; for(let i=0;i<5;i++){ const y=put(s,ballYerba(),1.5+i*0.8,0.54,-1.5); y.scale.setScalar(0.42); packs.push(y); } ticks.push(t=>packs.forEach((q,i)=>{ q.position.x=1.4+((t*0.5+i*0.78)%3.9); })); }
      B(1.2,1.6,1.0,'#6f7e93',6.1,0.8,-1.5,0.5); C(0.5,0.3,0.6,'#8a98ab',6.1,1.9,-1.5,0.5);
      { const dr=C(0.62,0.62,1.5,'#5a5f66',-2.4,1.0,-1.55,0.5,24); dr.rotation.z=Math.PI/2; const f=put(s,ballFire(),-2.4,0,-1.55); f.scale.setScalar(1.15); ticks.push(f.userData.tick); for(const x of [-3.05,-1.75]) B(0.1,1.0,0.8,'#3a3f47',x,0.5,-1.55,0.5); }
      B(0.6,0.8,0.03,'#ffffff',-2.0,2.3,-2.17,0.6); B(0.6,0.18,0.035,'#e5483a',-2.0,2.61,-2.165,0.6); for(let i=0;i<12;i++) B(0.07,0.07,0.02,'#c9ced4',-2.2+(i%4)*0.13,2.42-((i/4)|0)*0.14,-2.15,0.6);
      for(const x of [-4,0,4]){ C(0.012,0.012,1.6,'#3a3f47',x,5.4,-0.4); put(s,mesh(new THREE.ConeGeometry(0.42,0.3,16,1,true),new THREE.MeshStandardMaterial({color:'#3a3f47',side:THREE.DoubleSide})),x,4.5,-0.4); } },
    bano(){ floor(tiles('#dff0f5','#cfe6ee','#b5d3de',70)); room('#e6f3f7','#9fc3cf'); B(22,1.3,0.04,'#bfe3df',0,0.65,-2.18,0.4); B(0.9,1.1,0.04,'#cfe9f7',0,2.0,-2.17,0.15); B(1.0,0.5,0.45,'#f8f9fb',0,0.6,-1.95,0.3); windowAt(5.2,2.0,1.0,0.8); for(const [x,c] of [[-5,'#f2a922'],[-4.4,'#e5483a']]) B(0.4,0.8,0.05,c,x,1.5,-2.15,0.95); },
    ruta(){ floor(pradoGrass()); addClouds(); hills(); B(70,0.06,3.0,'#5a5f66',0,0.03,-3.0,0.9); for(let i=-16;i<17;i++) B(1.0,0.07,0.12,'#f4efe6',i*2.1,0.035,-3.0,0.8); for(const z of [-1.55,-4.45]) B(70,0.065,0.1,'#f4efe6',0,0.034,z,0.8);
      for(const [x,z,sc] of [[-7,-7.5,1.4],[2,-8,1.6],[8.5,-7.2,1.3],[-12,-9,1.7],[13,-9.5,1.5]]) tree(x,z,sc); bush(-4,0.9,0.4); bush(4.6,1.1,0.36); bush(-6.5,-0.6,0.5);
      C(0.04,0.04,1.7,'#9aa5b1',4.3,0.85,-1.15,0.4); put(s,mesh(new THREE.PlaneGeometry(1.5,0.375),new THREE.MeshStandardMaterial({map:plaqueTex(p.signText||'MISIONES'),roughness:0.8}),false,true),4.3,1.75,-1.14); } });
  (PL[place]||PL.prado)();
  // night (legend scenes): moonlight, dark sky, moon, stars and fireflies
  if(p.night){ hemi.intensity=1.0; hemi.color.set('#b4c6ff'); hemi.groundColor.set('#2f5a3f'); k.intensity=2.0; k.color.set('#d3e0ff'); fill.intensity=0.4; rim.intensity=0.6; s.background.set('#101c40'); if(s.fog) s.fog.color.set('#17264d'); if(s.userData.dome) s.userData.dome.material.color.set('#2a4488'); clouds.forEach(c=>c.visible=false);
    put(s,mesh(new THREE.SphereGeometry(2.4,24,18),new THREE.MeshBasicMaterial({color:'#fff6d8',fog:false}),false,false),-9,17,-46); const Rn=rng(5); const st=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:260},()=>[(Rn()-0.5)*120,8+Rn()*34,-50-Rn()*20]).flat(),3)),new THREE.PointsMaterial({color:'#ffffff',size:0.22,fog:false})); s.add(st);
    const ff=[]; for(let i=0;i<26;i++) ff.push(put(s,mesh(new THREE.SphereGeometry(0.03,6,5),new THREE.MeshBasicMaterial({color:'#e9ff8a'}),false,false),(Rn()-0.5)*9,0.4+Rn()*1.8,-4+Rn()*5)); ticks.push(t=>ff.forEach((q,i)=>{ q.position.y+=Math.sin(t*1.3+i)*0.002; q.position.x+=Math.cos(t*0.9+i*1.7)*0.003; q.visible=Math.sin(t*2.2+i*2.3)>-0.3; })); }
  // props around the figures (never in the camera corridor in front of them): vehicles (parked or driving), furniture, fire, pool, animals ...
  const cars=[]; const PB={ auto:q=>ballCar('auto',q.color), camioneta:q=>ballCar('camioneta',q.color), colectivo:q=>ballCar('colectivo',q.color), camion:q=>ballCar('camion',q.color), mesa:()=>ballPicnic(), banco:()=>ballBench(), fogata:()=>ballFire(), pileta_lona:()=>ballPool(), banera:()=>ballTub(), changuito:()=>ballCart(),
    yaguarete:()=>ballCat('yaguarete'), perro:()=>ballCat('perro'), palomas:()=>ballPigeons(), bolsas:()=>ballSacks(), sombrilla:()=>ballBeach('sombrilla'), heladerita:()=>ballBeach('heladerita'), reposera:()=>ballBeach('reposera'), enredadera:()=>{ const v=ballGourdVine(); v.scale.setScalar(1.7); return v; }, choza:()=>ballHut(), puesto:()=>ballStall(),
    sofa:()=>ballSofa(2.2), heladera:()=>ballFridge(), jarra:()=>{ const q=new THREE.Group(); const t=put(q,ballTable(),0,0,0); t.scale.setScalar(0.6); const j=put(q,ballJug(),0,0.3,0); j.scale.setScalar(0.8); return q; } };
  const SPOT={auto:[3.3,-2.7,-0.35],camioneta:[-3.6,-2.9,0.3],colectivo:[-3.4,-3.6,0.08],camion:[3.4,-3.3,0.1],mesa:[2.5,-1.7,0.25],banco:[-2.7,-1.9,0.35],fogata:[1.95,-1.0,0],pileta_lona:[-2.9,-2.4,0],banera:[1.95,-1.35,0.12],changuito:[2.1,-0.9,0.6],yaguarete:[2.7,-1.2,2.75],perro:[2.0,0.3,2.6],palomas:[-2.3,0.8,0],
    bolsas:[3.2,-1.6,-0.3],sombrilla:[-3.0,-1.7,0],heladerita:[2.4,-0.7,-0.3],reposera:[-2.5,-1.0,0.5],enredadera:[2.9,-2.2,-0.3],choza:[-3.9,-3.7,0.3],puesto:[3.5,-1.8,-0.35],sofa:[0,-1.5,0],heladera:[3.4,-1.3,-0.3],jarra:[2.1,-0.8,0]};
  { const seen={}; (p.props||[]).forEach(q0=>{ const q=typeof q0==='string'?{type:q0}:q0; const sp=SPOT[q.type]; if(!sp||!PB[q.type]) return; const k=seen[q.type]=(seen[q.type]||0)+1; if(k>2) return; const o=PB[q.type](q); const mir=k===2?-1:1;
      put(s,o,(q.x??sp[0])*mir,0,q.z??sp[1]); o.rotation.y=(q.rot??sp[2])*mir; if(o.userData.tick) ticks.push(o.userData.tick); if(q.drive&&o.userData.wheels){ o.position.z=q.z??(place==='ruta'?-3.0:-3.4); o.rotation.y=0; cars.push(o); } }); }
  return {place,R,d,col,free,clouds,flies,ticks,motes,cars}; }
T.prado=(p={})=>{ const s=new THREE.Scene(); s.background=new THREE.Color('#cfe9fb'); s.fog=new THREE.Fog('#cfe9fb',24,78);
  { const c=document.createElement('canvas'); c.width=4; c.height=512; const g=c.getContext('2d'); const q=g.createLinearGradient(0,0,0,512); q.addColorStop(0,'#1672dc'); q.addColorStop(0.36,'#2f8fe8'); q.addColorStop(0.455,'#5fb0f2'); q.addColorStop(0.495,'#cfeaff'); q.addColorStop(1,'#cfeaff'); g.fillStyle=q; g.fillRect(0,0,4,512); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
    s.userData.dome=put(s,mesh(new THREE.SphereGeometry(150,32,24),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false}),false,false),0,0,0); } s.userData.bloom=0.2; const cam=newCam(40);
  const hemi=new THREE.HemisphereLight('#e6f3ff','#9ccf62',1.15); s.add(hemi); const k=sun(s,'#fff1d2',3.5,V(-6,9.5,6.5),8); { const sm=(typeof SOFT!=='undefined'&&SOFT)?2048:4096; k.shadow.mapSize.set(sm,sm); } k.shadow.bias=-0.0002; k.shadow.normalBias=0.03; k.shadow.radius=3;
  const fill=new THREE.DirectionalLight('#d6e8ff',0.4); fill.position.set(7,3,6); s.add(fill); const rim=new THREE.DirectionalLight('#fff0c8',0.9); rim.position.set(4,5,-8); s.add(rim);
  const TP=toyPlace(s,p,{hemi,k,fill,rim}); const {place,R,d,col,free,clouds,flies,ticks,cars}=TP; let motes=TP.motes;
  // a hero object big on a small table, two things to compare on two tables, or a sign with text / a map
  let hero=null; const heroTicks=[];
  if(p.hero){ hero=put(s,new THREE.Group(),0,0,0); hero.add(ballTable()); const H=ballHero(p.hero); hero.userData.obj=put(hero,H.o,0,0.5,0); hero.userData.spin=H.spin; if(H.tick) heroTicks.push(H.tick); }
  if(p.compare){ hero=put(s,new THREE.Group(),0,0,0); p.compare.slice(0,2).forEach((h,i)=>{ const sx=i?1:-1; const tb=put(hero,ballTable(),sx*0.68,0,0); tb.scale.setScalar(0.62); const H=ballHero({...h,animate:null}); H.o.scale.multiplyScalar(0.62); put(hero,H.o,sx*0.68,0.31,0); H.o.rotation.y=-0.3;
      if(h.label){ const pl=put(hero,mesh(new THREE.PlaneGeometry(0.66,0.165),new THREE.MeshStandardMaterial({map:plaqueTex(h.label),roughness:0.8}),false,true),sx*0.68,0.13,0.43); pl.rotation.x=-0.22; } }); }
  if(p.sign){ hero=put(s,new THREE.Group(),0,0,-0.2); hero.add(ballSign(p.sign)); }
  if(p.board){ hero=put(s,new THREE.Group(),0,0,0); }
  // people in a gentle arc, turned a little towards the middle
  const defs=hero?[]:(p.people&&p.people.length?p.people:((p.props||[]).length?[]:[{hold:'mate'}])); const n=defs.length, sp=n>4?1.05:1.2; const ppl=defs.map((o,i)=>{ const a=makeBall({...o,i:o.who??i}); const off=i-(n-1)/2; a.g.position.set(off*sp,0,-Math.abs(off)*0.12); a.g.rotation.y=-off*0.13+(o.turn||0); a.g.userData.y0=0; s.add(a.g);
    if(o.hold==='mate'||o.hold==='both') a.give('mate','R',o.mate); if(o.hold==='termo') a.give('termo','R',o.color); if(o.hold==='both') a.give('termo','L',o.color); if(o.hold==='yerba') a.give('yerba'); if(o.hold==='pava') a.give('pava'); if(o.hold==='item') a.give('item','R',o.item); if(o.hold==='bombilla') a.give('bombilla','R',o.item); if(o.hold==='termo_brazo'){ a.give('termo_brazo','L',o.color); if(o.mate!==false) a.give('mate','R',typeof o.mate==='string'?o.mate:null); } return a; });
  // sitting: the figure rests on a seat (bench outdoors, the sofa of the place indoors)
  { const sit=ppl.map((a,i)=>defs[i].sit?i:-1).filter(i=>i>=0); if(sit.length){ const sy=0.36; sit.forEach(i=>{ ppl[i].g.position.y=sy; ppl[i].g.position.z-=0.1; ppl[i].g.userData.y0=sy; }); if(p.seat!==false){ const xs=sit.map(i=>ppl[i].g.position.x), x0s=Math.min(...xs), x1s=Math.max(...xs); const sofa=place==='living'; const b=put(s,sofa?ballSofa(Math.max(1.3,x1s-x0s+1.2),'#3fa7a0'):ballBench(),(x0s+x1s)/2,0,sofa?-0.2:-0.16); if(!sofa) b.scale.x=Math.max(1,(x1s-x0s+1.1)/1.3); } } }
  // hand-over: the giver stretches the mate out, the receiver reaches, the mate changes hands in the middle of the shot
  let pass=null; if(p.pass&&ppl[p.pass[0]]&&ppl[p.pass[1]]&&ppl[p.pass[0]].mate){ const A=ppl[p.pass[0]], Bf=ppl[p.pass[1]]; if(!p.pair){ const k=0.62; A.g.rotation.y=Math.atan2(Bf.g.position.x-A.g.position.x,Bf.g.position.z-A.g.position.z)*k; Bf.g.rotation.y=Math.atan2(A.g.position.x-Bf.g.position.x,A.g.position.z-Bf.g.position.z)*k; }
    s.updateMatrixWorld(true); const pa=A.g.position, pb=Bf.g.position, dir=pb.clone().sub(pa).setY(0).normalize(), mid=pa.clone().add(pb).multiplyScalar(0.5).add(V(0,(pa.y+pb.y)/2*0+0.5,0)).add(V(0,0,0.3)); mid.y=Math.max(pa.y,pb.y)*0.5+0.5;
    const loc=(fig,w)=>fig.g.worldToLocal(w.clone()), ldir=(fig,w)=>w.clone().applyQuaternion(fig.g.quaternion.clone().invert());
    const kb=(()=>{ const fr=Bf.arms.map((a,k)=>a.idle?k:-1).filter(k=>k>=0); if(!fr.length) return 0; const side=ldir(Bf,dir.clone().negate()).x; return fr.sort((x,y)=>(Bf.arms[y].sx*side)-(Bf.arms[x].sx*side))[0]; })();
    const M=A.mate, ka=A.arms.indexOf(M.arm); pass={A,Bf,M,ka,kb,toA:loc(A,mid.clone().sub(dir.clone().multiplyScalar(0.16))),toB:loc(Bf,mid.clone().add(dir.clone().multiplyScalar(0.16))),offA0:M.off.clone(),offA1:ldir(A,dir).multiplyScalar(0.16).add(V(0,-0.1,0)),offB1:ldir(Bf,dir.clone().negate()).multiplyScalar(0.16).add(V(0,-0.1,0)),holdB:V(Bf.arms[kb].sx*0.3,0.42,0.3),offB0:V(-Bf.arms[kb].sx*0.12,-0.085,0.09),owner:'A'}; }
  if(p.pair&&ppl[p.pair[0]]&&ppl[p.pair[1]]){ const A=ppl[p.pair[0]].g, B=ppl[p.pair[1]].g, k=p.turnK??0.7; A.rotation.y=Math.atan2(B.position.x-A.position.x,B.position.z-A.position.z)*k; B.rotation.y=Math.atan2(A.position.x-B.position.x,A.position.z-B.position.z)*k; }
  const fi=clamp(p.focus??Math.floor((n-1)/2),0,Math.max(0,n-1)), fa=ppl[fi], F=fa?fa.g.position.clone():V(0,0,0), S=fa?fa.g.scale.y:(p.sign?1.35:1); const dist=(p.compare?5.8:5.3)+Math.max(0,n-2)*1.1;
  // camera plans: every one is a start and an end (position, look-at, lens, roll); set-ups drift a little, moves travel
  const hx=hero?0:(fa&&fa.mate?fa.mate.arm.sx*0.18:fa&&fa.item?fa.item.arm.sx*0.2:0.1), oy=hero?0.92:0.47, oz=hero?0:0.36;
  const P=(x,y,z)=>V(F.x+x*S,F.y+y*S,F.z+z*S), LK=P(0,0.88,0), LF=P(0,0.93,0), LH=P(hx,oy,oz), WL=V(0,0.82,0);
  const st=(pos,look,fov,drift,roll=0)=>({a:{p:pos,l:look,f:fov},b:{p:pos.clone().add(drift||V(-0.22,-0.03,-0.3)),l:look,f:fov},roll,ez:u=>u});
  const mv=(p0,l0,f0,p1,l1,f1,ez)=>({a:{p:p0,l:l0,f:f0},b:{p:p1,l:l1,f:f1},roll:0,ez:ez||ease});
  const orb=(r,a0,a1,h,l,f)=>({orbit:{r,a0,a1,h},a:{l,f},b:{l,f},roll:0,ez:ease});
  const x0=ppl.length?ppl[0].g.position.x:-1, x1=ppl.length?ppl[ppl.length-1].g.position.x:1;
  const pq=p.pair||p.pass, pr2=pq&&ppl[pq[0]]&&ppl[pq[1]]?[ppl[pq[0]].g.position,ppl[pq[1]].g.position]:null, pm=pr2?pr2[0].clone().add(pr2[1]).multiplyScalar(0.5):F.clone();
  const plans={
    // set-ups
    wide:()=>mv(V(-1.1,1.6,dist+0.55),WL,40,V(-0.3,1.5,dist),WL,40), far:()=>st(V(-3.2,3.0,dist+5.5),V(0,0.7,-1.5),36,V(0.6,-0.15,-0.6)), widelow:()=>st(V(-0.8,0.3,dist-1.3+Math.max(0,n-2)*1.0),V(0,0.7,0),38,V(0.5,0,-0.25)),
    close:()=>mv(P(0.7,1.2,4.9),LK,30,P(0.32,1.12,4.2),LK,30), face:()=>st(P(0.3,1.02,2.75),LF,28,V(-0.12,0,-0.25)), sideL:()=>st(P(-2.5,1.12,3.3),LK,30,V(0.3,0,0.1)), sideR:()=>st(P(2.5,1.12,3.3),LK,30,V(-0.3,0,0.1)),
    low:()=>st(P(0.55,0.24,3.1),P(0,0.9,0),36,V(-0.2,0,-0.25)), high:()=>st(P(0.7,3.1,3.5),P(0,0.6,0),30,V(-0.25,-0.1,-0.2)), top:()=>st(P(hx+0.05,3.7,oz+1.7),LH,26,V(0,-0.25,0)), hands:()=>st(P(hx+0.9,oy+0.4,oz+2.5),LH,26,V(-0.3,0,-0.2)),
    dutch:()=>st(P(0.55,1.0,3.6),LK,30,V(-0.2,0,-0.3),0.13),
    duo:()=>st(V(pm.x+0.35,1.08,pm.z+5.7),V(pm.x,0.8,pm.z),30,V(-0.3,0,-0.3)),
    ots:()=>{ if(!pr2) return plans.close(); const f=ppl[fi].g.position, o=(pr2[0]===f?pr2[1]:pr2[0]), d=f.clone().sub(o).setY(0).normalize(), side=V(d.z,0,-d.x); if(side.z<0) side.negate(); const pos=o.clone().sub(d.clone().multiplyScalar(1.6)).add(side.multiplyScalar(0.8)).setY(1.15); return st(pos,V(f.x,0.9,f.z),34,side.clone().multiplyScalar(0.25)); },
    // moves
    pushin:()=>mv(P(0.55,1.18,5.6),LK,32,P(0.15,1.02,2.8),LF,28), pullout:()=>mv(P(0.15,1.02,2.8),LF,28,V(F.x*0.5-0.5,1.5,dist+0.4),V(F.x*0.5,0.82,0),38), crash:()=>mv(P(0.6,1.25,5.8),LK,38,P(0.2,1.02,3.0),LF,24,u=>easeOut(clamp(u/0.28))),
    dollyL:()=>mv(P(-1.7,1.1,4.3),LK,30,P(1.7,1.1,4.3),LK,30), dollyR:()=>mv(P(1.7,1.1,4.3),LK,30,P(-1.7,1.1,4.3),LK,30),
    craneUp:()=>mv(P(0.45,0.3,3.3),P(0,0.85,0),34,P(0.45,2.5,4.3),P(0,0.7,0),32), craneDown:()=>mv(P(0.45,2.5,4.3),P(0,0.7,0),32,P(0.45,0.3,3.3),P(0,0.85,0),34),
    tiltUp:()=>mv(P(hx+0.6,0.85,2.9),LH,26,P(hx+0.45,0.98,3.0),LF,28), tiltDown:()=>mv(P(hx+0.45,0.98,3.0),LF,28,P(hx+0.6,0.85,2.9),LH,26),
    pan:()=>mv(V(0,1.15,dist-0.9),V(x0,0.85,0),27,V(0,1.15,dist-0.9),V(x1,0.85,0),27), lowpush:()=>mv(P(0.9,0.28,4.6),P(0,0.85,0),36,P(0.3,0.34,2.5),P(0,0.92,0),34),
    orbitL:()=>orb(4.0,-0.95,0.45,1.12,LK,30), orbitR:()=>orb(4.0,0.95,-0.45,1.12,LK,30), arcTop:()=>orb(3.4,-0.7,0.7,2.7,P(0,0.65,0),30) };
  const shot=p.shot||'wide'; const pl=shot==='flow'?null:(plans[shot]||plans.wide)(); const cues=[{u:0.04,type:'birds'}];
  if(p.board){ const bk=p.board.kind||'title', bn=bk==='cards'?(p.board.items||[]).length:bk==='checklist'?(p.board.rows||[]).length:bk==='poll'?(p.board.options||[]).length:bk==='timeline'?(p.board.items||[]).length:0; for(let i=0;i<bn;i++) cues.push({u:0.1+i*(0.75/Math.max(1,bn)),type:bk==='checklist'?((p.board.rows[i].ok)?'ding':'buzz'):'pop'}); if(bk==='dots') cues.push({u:0.1,type:'tick'},{u:0.55,type:'ding'}); }
  const wideA=V(-1.1,1.6,dist+0.55), wideB=V(-0.3,1.5,dist), closeA=P(0.7,1.2,4.9), closeB=P(0.32,1.12,4.2);
  return { scene:s, camera:cam, aperture:0.0011, maxblur:0.008, exposure:1.12, keepFaces:true, people:ppl, cues, update(u,t){ let l, pos, roll=0;
      if(!pl){ const sw=p.switchU??0.42; const k1=clamp(u/sw), k2=ease(clamp((u-sw+0.06)/0.34)); pos=wideA.clone().lerp(wideB,ease(k1)).lerp(closeA.clone().lerp(closeB,clamp((u-sw)/(1-sw))),k2); l=WL.clone().lerp(LK,k2); cam.fov=40-10*k2; }
      else { const k=pl.ez(clamp(u)); if(pl.orbit){ const o=pl.orbit, a=lerp(o.a0,o.a1,k); pos=V(F.x+Math.sin(a)*o.r*S,o.h*S,F.z+Math.cos(a)*o.r*S); } else pos=pl.a.p.clone().lerp(pl.b.p,k); l=pl.a.l.clone().lerp(pl.b.l,k); cam.fov=lerp(pl.a.f,pl.b.f,k); roll=pl.roll; }
      cam.position.copy(pos); cam.updateProjectionMatrix(); cam.lookAt(l); if(roll) cam.rotateZ(roll);
      ppl.forEach((a,i)=>{ a.g.position.y=Math.abs(Math.sin(t*2.1+i*1.4))*0.012; a.head.rotation.set(Math.sin(t*0.9+i)*0.03,Math.sin(t*0.7+i*1.3)*0.14,Math.sin(t*1.2+i*2)*0.03); a.tick(t,i*1.7,u); });
      if(pass){ const q=pass, w1=ease(clamp((u-0.1)/0.24)), give=u>=0.5, w3=ease(clamp((u-0.6)/0.26));
        if(give&&q.owner==='A'){ q.Bf.arms[q.kb].holder.add(q.M.pr); q.owner='B'; q.Bf.arms[q.kb].idle=false; } if(!give&&q.owner==='B'){ q.M.arm.holder.add(q.M.pr); q.owner='A'; q.Bf.arms[q.kb].idle=true; }
        q.A.reach={k:q.ka,to:q.toA,w:w1,rest:q.A.arms[q.ka].rest.clone().set(q.A.arms[q.ka].sx*0.42,0.22,0.03),w2:w3,pr:give?null:q.M.pr,off0:q.offA0,off1:q.offA1,wo:w1};
        q.Bf.reach={k:q.kb,to:q.toB,w:ease(clamp((u-0.18)/0.24)),rest:q.holdB,w2:w3,pr:give?q.M.pr:null,off0:q.offB1,off1:q.offB0,wo:w3}; q.A.tick(t,0,u); q.Bf.tick(t,1.7,u); }
      if(hero&&hero.userData.obj){ const sp=hero.userData.spin; if(sp==='sway') hero.userData.obj.rotation.y=Math.sin(t*0.9)*0.22; else if(sp) hero.userData.obj.rotation.y=-0.35+t*0.22; } heroTicks.forEach(fn=>fn(t,u)); cars.forEach((c,i)=>{ const dir=i%2?-1:1; c.position.x=dir*(-9+18*((u*0.9+i*0.37)%1)); c.rotation.y=dir>0?0:Math.PI; c.userData.wheels.forEach(w=>w.rotation.z=-t*9); });
      flies.forEach((b,i)=>{ const a=t*0.5+i*1.7; b.position.set(Math.sin(a)*2.4+(i-1.5)*2.2,0.75+Math.sin(a*2.3)*0.3,-2.6+Math.cos(a*0.8)*0.9); b.rotation.y=-a; b.children.forEach(w=>w.rotation.y=w.userData.sd*(0.3+0.9*Math.abs(Math.sin(t*18+i)))); });
      clouds.forEach((c,i)=>c.position.x=c.userData.x0+t*0.12*(1+i*0.2)); if(motes) motes.rotation.y=t*0.02; ticks.forEach(fn=>fn(t));
      return cam.position.distanceTo(l); },
    overlay:(c,u,t)=>{ if(!p.board) return; const b=p.board, a=easeOut(clamp(u*12)); c.save(); c.globalAlpha=a; const y0=b.kind==='poll'?470:b.kind==='dots'?500:520, h=b.kind==='poll'?760:b.kind==='cards'?880:b.kind==='timeline'?900:980; rr(c,44,y0,W-88,h,56,'rgba(17,29,48,0.84)'); c.strokeStyle='rgba(255,255,255,0.16)'; c.lineWidth=4; c.stroke();
      const bs0=b.scale??E.tl?.style?.boardScale??1, bs=b.kind==='cards'?Math.min(bs0,1.12):b.kind==='timeline'?1:b.kind==='checklist'?Math.min(bs0,1.08):Math.min(bs0,1.2); c.translate(W/2,H*0.5); c.scale(bs,bs); c.translate(-W/2,-H*0.5); drawBoard(c,b,u,t); c.restore(); } }; };

// ---------------- build3d kit (style "build3d", model: the "how X becomes Y" reels): sunny garden with striped lawn, olive trees and small houses,
// a cross-section block that shows the soil, cartoon people with big heads, arms and legs, an object that is improved stage by stage, fast cameras ----------------
function canvasTex(w,h,draw,rep){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; if(rep){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep[0],rep[1]); } return t; }
const BTEX={};
function bStarTex(){ return BTEX.star||(BTEX.star=canvasTex(128,128,(g,w,h)=>{ g.fillStyle='#ffd84a'; g.strokeStyle='#b8860b'; g.lineWidth=6; g.beginPath(); for(let i=0;i<10;i++){ const r=i%2?24:58, a=-Math.PI/2+i*Math.PI/5; g.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle='#fff7c0'; g.beginPath(); g.arc(52,50,10,0,7); g.fill(); })); }
function bHeartTex(){ return BTEX.heart||(BTEX.heart=canvasTex(128,128,(g,w,h)=>{ g.fillStyle='#ff3a5a'; g.strokeStyle='#a0102a'; g.lineWidth=6; g.beginPath(); g.moveTo(64,108); g.bezierCurveTo(4,64,22,10,64,40); g.bezierCurveTo(106,10,124,64,64,108); g.fill(); g.stroke(); g.fillStyle='#ffb0c0'; g.beginPath(); g.arc(44,44,10,0,7); g.fill(); })); }
function bPuffTex(){ return BTEX.puff||(BTEX.puff=canvasTex(128,128,(g,w,h)=>{ const gr=g.createRadialGradient(64,64,0,64,64,60); gr.addColorStop(0,'rgba(255,255,255,0.95)'); gr.addColorStop(0.6,'rgba(245,245,245,0.6)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); })); }
function bLawn(){ return BTEX.lawn||(BTEX.lawn=canvasTex(512,512,(g,w,h)=>{ for(let i=0;i<8;i++){ g.fillStyle=i%2?'#5fae3c':'#4f9c30'; g.fillRect(i*64,0,64,h); } const R=rng(5); for(let i=0;i<5000;i++){ g.fillStyle=R()<0.5?'rgba(30,70,10,0.18)':'rgba(170,220,90,0.16)'; g.fillRect(R()*w,R()*h,2,3+R()*4); } },[14,14])); }
function bSoil(){ return BTEX.soil||(BTEX.soil=canvasTex(512,512,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#8a5a32'); gr.addColorStop(0.08,'#9a6438'); gr.addColorStop(0.5,'#a8703e'); gr.addColorStop(1,'#7a4a26'); g.fillStyle=gr; g.fillRect(0,0,w,h); const R=rng(9);
  for(let i=0;i<2600;i++){ const x=R()*w, y=R()*h; g.strokeStyle=R()<0.5?'rgba(60,30,10,0.35)':'rgba(200,150,100,0.25)'; g.lineWidth=1+R()*1.5; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(R()-0.5)*6,y+6+R()*14); g.stroke(); }
  for(let i=0;i<90;i++){ g.fillStyle=R()<0.5?'#6a6058':'#8a8076'; g.beginPath(); g.ellipse(R()*w,0.15*h+R()*0.85*h,3+R()*7,2+R()*5,R()*3,0,7); g.fill(); } g.fillStyle='#3f8a28'; g.fillRect(0,0,w,10); for(let x=0;x<w;x+=3){ g.fillStyle='#4f9c30'; g.fillRect(x,8,2,6+R()*8); } },[3,1.5])); }
function bCloud(){ return BTEX.cloud||(BTEX.cloud=canvasTex(512,256,(g,w,h)=>{ const R=rng(21); for(let i=0;i<26;i++){ const x=w*0.18+R()*w*0.64, y=h*0.4+R()*h*0.3, r=26+R()*52; const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(255,255,255,0.95)'); gr.addColorStop(0.65,'rgba(248,251,255,0.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } })); }
function bWood(){ return BTEX.wood||(BTEX.wood=canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#b07a44'; g.fillRect(0,0,w,h); const R=rng(3); for(let i=0;i<60;i++){ g.strokeStyle=R()<0.5?'rgba(90,50,20,0.35)':'rgba(220,170,110,0.3)'; g.lineWidth=1+R()*2; g.beginPath(); const y=R()*h; g.moveTo(0,y); g.bezierCurveTo(w*0.3,y+(R()-0.5)*10,w*0.7,y+(R()-0.5)*10,w,y+(R()-0.5)*6); g.stroke(); } },[1,1])); }
function oliveTree(R,s=1){ const g=new THREE.Group(); const bark=toy('#6b5a46',0.95); let y=0; for(let k=0;k<3;k++){ const h=0.9*s, c=put(g,mesh(new THREE.CylinderGeometry(0.16*s*(1-k*0.2),0.22*s*(1-k*0.2),h,8),bark),(R()-0.5)*0.2*s,y+h/2,(R()-0.5)*0.2*s); c.rotation.z=(R()-0.5)*0.5; y+=h*0.8; }
  const leafA=toy('#7a915a',0.95), leafB=toy('#62804a',0.95), leafC=toy('#94a86e',0.95); for(let i=0;i<14;i++){ const r=(0.55+R()*0.5)*s, a=R()*6.28, d=R()*1.1*s; const m=put(g,mesh(new THREE.IcosahedronGeometry(r,1),[leafA,leafB,leafC][i%3]),Math.cos(a)*d,y+0.2*s+R()*1.0*s,Math.sin(a)*d); m.scale.y=0.75; } return g; }
function bHouse(R,wall='#f2efe6',roof='#c8643a'){ const g=new THREE.Group(); const W0=3, D0=2.6, H0=2; put(g,mesh(new THREE.BoxGeometry(W0,H0,D0),toy(wall,0.9)),0,H0/2,0);
  const sh=new THREE.Shape(); sh.moveTo(-W0/2-0.18,0); sh.lineTo(W0/2+0.18,0); sh.lineTo(0,1.15); sh.closePath(); const rg=new THREE.ExtrudeGeometry(sh,{depth:D0+0.3,bevelEnabled:false}); rg.translate(0,0,-(D0+0.3)/2); put(g,mesh(rg,toy(roof,0.85)),0,H0,0);
  const gab=new THREE.Shape(); gab.moveTo(-W0/2,0); gab.lineTo(W0/2,0); gab.lineTo(0,1.0); gab.closePath(); const gg=new THREE.ExtrudeGeometry(gab,{depth:D0-0.02,bevelEnabled:false}); gg.translate(0,0,-(D0-0.02)/2); put(g,mesh(gg,toy(wall,0.9)),0,H0,0);
  put(g,mesh(new THREE.BoxGeometry(0.35,0.7,0.35),toy('#a0563a',0.9)),0.8,H0+0.75,-0.4);
  const frame=toy('#ffffff',0.6), glass=new THREE.MeshStandardMaterial({color:'#9fd0f0',roughness:0.15,metalness:0.1});
  for(const x of [-0.85]){ put(g,mesh(new THREE.BoxGeometry(0.7,0.65,0.05),frame),x,1.25,D0/2+0.01); put(g,mesh(new THREE.BoxGeometry(0.56,0.52,0.06),glass),x,1.25,D0/2+0.02); put(g,mesh(new THREE.BoxGeometry(0.04,0.52,0.07),frame),x,1.25,D0/2+0.03); }
  put(g,mesh(new THREE.BoxGeometry(0.78,1.25,0.05),frame),0.55,0.64,D0/2+0.01); put(g,mesh(new THREE.BoxGeometry(0.64,1.15,0.06),toy('#2f6fa8',0.6)),0.55,0.6,D0/2+0.02); put(g,mesh(new THREE.SphereGeometry(0.035,8,6),toy('#d9c04a',0.3)),0.78,0.6,D0/2+0.06);
  put(g,mesh(new THREE.BoxGeometry(1.0,0.12,0.4),toy('#c9c2b0',0.9)),0.55,0.06,D0/2+0.2); put(g,mesh(new THREE.BoxGeometry(W0+0.1,0.16,D0+0.1),toy('#c9c2b0',0.9)),0,0.08,0);
  return g; }
function bGourd(stage,o={}){ // the gourd on its way to a mate: planta | entera | cortada | vacia | seca | curada | mate
  const g=new THREE.Group(); const st=stage||'entera'; const col=st==='planta'||st==='entera'?'#9cb84a':st==='cortada'||st==='vacia'?'#c8b45a':st==='seca'?'#c89a4a':'#8a5228'; const pts=[]; for(let i=0;i<=24;i++){ const a=i/24; let r; if(a<0.72){ const b=a/0.72; r=0.34*Math.sqrt(Math.max(0,1-Math.pow(2*b-1,2)))*(b<0.5?1:1)+0.005; if(b>0.85) r=Math.max(r,0.16+0.05*(1-b)); } else { const b=(a-0.72)/0.28; r=0.17-0.035*Math.sin(b*Math.PI*0.9); } pts.push(new THREE.Vector2(Math.max(0.006,r),a*0.86)); }
  const cutH=st==='entera'||st==='planta'?0.86:0.66; const body=pts.filter(p=>p.y<=cutH+0.001); const mat=new THREE.MeshStandardMaterial({color:col,roughness:0.55,metalness:0}); const b=put(g,mesh(new THREE.LatheGeometry(body,32),mat),0,0,0); g.userData.mat=mat; g.userData.cutH=cutH;
  if(cutH<0.86){ const inner=new THREE.MeshStandardMaterial({color:st==='curada'||st==='mate'?'#4a2a14':'#e8d9a0',roughness:0.9,side:THREE.BackSide}); const ib=put(g,mesh(new THREE.LatheGeometry(body.map(p=>new THREE.Vector2(p.x*0.93,p.y)),32),inner),0,0.01,0);
    if(st==='cortada'){ const cap=put(g,mesh(new THREE.LatheGeometry(pts.filter(p=>p.y>=cutH-0.001).map(p=>new THREE.Vector2(p.x,p.y-cutH)),32),mat),o.capOn?0:0.45,o.capOn?cutH:cutH+0.15,0); if(!o.capOn) cap.rotation.z=-0.9; g.userData.cap=cap; }
    if(st==='curada'||st==='mate'){ const ring=put(g,mesh(new THREE.TorusGeometry(body[body.length-1].x*1.0,0.025,10,40),new THREE.MeshStandardMaterial({color:'#d9dde6',metalness:0.85,roughness:0.25})),0,cutH,0); ring.rotation.x=Math.PI/2; }
    if(st==='mate'){ const top=body[body.length-1].x*0.92; const y1=put(g,mesh(new THREE.SphereGeometry(top,24,12,0,Math.PI*2,0,Math.PI/2),toy('#6fae3a',0.95)),0,cutH-0.02,0); y1.scale.y=0.55; g.userData.yerba=y1; const bm=new THREE.MeshStandardMaterial({color:'#d4d8e0',metalness:0.9,roughness:0.2});
      const bb=put(g,mesh(new THREE.CylinderGeometry(0.016,0.016,0.5,10),bm),0.045,cutH+0.17,0); bb.rotation.z=-0.13; const tip=put(g,mesh(new THREE.CylinderGeometry(0.022,0.022,0.05,10),bm),0.078,cutH+0.42,0); tip.rotation.z=-1.2; g.userData.tip=tip; g.userData.bomb=[bb,tip]; } }
  if(st==='planta'){ const vine=new THREE.MeshStandardMaterial({color:'#4f8a2a',roughness:0.9}); const stem=put(g,mesh(new THREE.CylinderGeometry(0.02,0.02,0.4,8),vine),0,0.95,0); for(let i=0;i<5;i++){ const l=put(g,mesh(new THREE.SphereGeometry(0.16,12,8),toy('#5f9e34',0.9)),Math.cos(i*1.3)*0.3,1.05+Math.sin(i)*0.08,Math.sin(i*1.3)*0.3); l.scale.set(1,0.25,1); } }
  return g; }
function bTool(kind){ const g=new THREE.Group(); const metal=new THREE.MeshStandardMaterial({color:'#c9ced8',metalness:0.85,roughness:0.3}), handle=toy('#3a6ad0',0.6);
  if(kind==='serrucho'){ put(g,mesh(new THREE.BoxGeometry(0.55,0.16,0.01),metal),0.32,0,0); put(g,mesh(new THREE.BoxGeometry(0.16,0.2,0.05),handle),0,0,0); }
  else if(kind==='cuchara'){ put(g,mesh(new THREE.CylinderGeometry(0.012,0.012,0.36,8),metal),0,0.18,0); const b=put(g,mesh(new THREE.SphereGeometry(0.05,12,8),metal),0,0,0); b.scale.y=0.4; }
  else if(kind==='pava'){ const b=put(g,mesh(new THREE.SphereGeometry(0.2,20,14),metal),0,0.17,0); b.scale.y=0.8; const sp=put(g,mesh(new THREE.CylinderGeometry(0.02,0.04,0.22,10),metal),-0.22,0.25,0); sp.rotation.z=0.9; put(g,mesh(new THREE.TorusGeometry(0.12,0.015,8,24,Math.PI),toy('#222',0.5)),0,0.34,0); }
  else if(kind==='termo'){ put(g,mesh(new THREE.CylinderGeometry(0.1,0.1,0.62,20),toy('#2f7fd1',0.35)),0,0.31,0); put(g,mesh(new THREE.CylinderGeometry(0.1,0.1,0.14,20),metal),0,0.69,0); put(g,mesh(new THREE.CylinderGeometry(0.03,0.04,0.06,10),metal),0,0.79,0); }
  else if(kind==='libro'){ put(g,mesh(new THREE.BoxGeometry(0.32,0.44,0.09),toy('#3a2014',0.6)),0,0.22,0); put(g,mesh(new THREE.BoxGeometry(0.3,0.42,0.07),toy('#f4ecd6',0.9)),0.012,0.22,0); put(g,mesh(new THREE.BoxGeometry(0.05,0.2,0.012),toy('#e0b84a',0.3)),0,0.26,0.05); put(g,mesh(new THREE.BoxGeometry(0.14,0.05,0.012),toy('#e0b84a',0.3)),0,0.3,0.05); }
  else if(kind==='lata'){ put(g,mesh(new THREE.CylinderGeometry(0.07,0.07,0.24,20),toy('#e8b23a',0.35)),0,0.12,0); put(g,mesh(new THREE.CylinderGeometry(0.071,0.071,0.07,20),toy('#c8302a',0.4)),0,0.13,0); put(g,mesh(new THREE.CylinderGeometry(0.062,0.07,0.02,20),metal),0,0.25,0); const tp=put(g,new THREE.Group(),0.04,0.26,0); g.userData.tip=tp; }
  else if(kind==='celular'){ put(g,mesh(new THREE.BoxGeometry(0.16,0.3,0.02),toy('#1a1a22',0.3)),0,0.15,0); put(g,mesh(new THREE.BoxGeometry(0.14,0.26,0.005),new THREE.MeshStandardMaterial({color:'#7fc4ff',emissive:'#4a8ad0',emissiveIntensity:0.8})),0,0.15,0.012); }
  else if(kind==='yerba'){ put(g,mesh(new THREE.BoxGeometry(0.28,0.42,0.16),toy('#f1e6c8',0.8)),0,0.21,0); put(g,mesh(new THREE.BoxGeometry(0.285,0.12,0.165),toy('#2f9e44',0.7)),0,0.2,0); }
  else if(kind==='olla'){ put(g,mesh(new THREE.CylinderGeometry(0.22,0.19,0.26,24),metal),0,0.13,0); for(const sd of [-1,1]) put(g,mesh(new THREE.TorusGeometry(0.05,0.015,6,12),metal),sd*0.24,0.2,0); put(g,mesh(new THREE.CylinderGeometry(0.2,0.2,0.01,24),toy('#9ad8f6',0.2)),0,0.24,0); }
  else if(kind==='mortero'){ put(g,mesh(new THREE.CylinderGeometry(0.2,0.14,0.22,20),toy('#8a5a36',0.8)),0,0.11,0); put(g,mesh(new THREE.CylinderGeometry(0.16,0.16,0.01,20),toy('#3f8a3a',0.9)),0,0.215,0); const pl=put(g,mesh(new THREE.CylinderGeometry(0.04,0.05,0.42,10),toy('#a87a4c',0.8)),0.05,0.38,0); pl.rotation.z=0.25; g.userData.pestle=pl; }
  else if(kind==='laptop'){ put(g,mesh(new THREE.BoxGeometry(0.5,0.025,0.34),toy('#c9ced8',0.4)),0,0.012,0); const sc2=put(g,mesh(new THREE.BoxGeometry(0.5,0.32,0.02),toy('#c9ced8',0.4)),0,0.17,-0.17); sc2.rotation.x=-0.25; put(g,mesh(new THREE.PlaneGeometry(0.44,0.27),new THREE.MeshStandardMaterial({color:'#8fd6ff',emissive:'#4a8ad0',emissiveIntensity:0.7})),0,0.17,-0.155).rotation.x=-0.25; }
  else if(kind==='bolsa'){ const b=put(g,mesh(new THREE.SphereGeometry(0.17,16,12),new THREE.MeshStandardMaterial({color:'#f4f6f8',roughness:0.3,transparent:true,opacity:0.8})),0,0.17,0); b.scale.set(1,1.25,0.8); put(g,mesh(new THREE.SphereGeometry(0.14,14,10),toy('#5f9a3a',0.9)),0,0.14,0).scale.set(1,1.1,0.75); put(g,mesh(new THREE.TorusGeometry(0.05,0.012,6,12),new THREE.MeshStandardMaterial({color:'#f4f6f8',roughness:0.3})),0,0.39,0); }
  else if(kind==='guampa'){ const h=put(g,mesh(new THREE.CylinderGeometry(0.1,0.075,0.34,18),toy('#e6d6b8',0.6)),0,0.17,0); put(g,mesh(new THREE.CylinderGeometry(0.102,0.102,0.04,18),toy('#8a5a36',0.6)),0,0.32,0); put(g,mesh(new THREE.CylinderGeometry(0.008,0.008,0.3,6),metal),0.03,0.42,0).rotation.z=-0.15; }
  else if(kind==='cuia'){ const b=put(g,mesh(new THREE.SphereGeometry(0.17,20,14),toy('#4f8a30',0.7)),0,0.17,0); b.scale.y=1.15; put(g,mesh(new THREE.CylinderGeometry(0.11,0.11,0.03,18),toy('#7fd04a',0.8)),0,0.36,0); put(g,mesh(new THREE.CylinderGeometry(0.008,0.008,0.3,6),metal),0.03,0.46,0).rotation.z=-0.15; }
  else if(kind==='bombilla'){ put(g,mesh(new THREE.CylinderGeometry(0.008,0.008,0.36,8),metal),0,0.18,0); const fi=put(g,mesh(new THREE.SphereGeometry(0.03,10,8),metal),0,0.0,0); fi.scale.y=0.6; }
  else if(kind==='pava_electrica'){ put(g,mesh(new THREE.CylinderGeometry(0.15,0.18,0.34,22),toy('#f4f6f8',0.4)),0,0.17,0); put(g,mesh(new THREE.BoxGeometry(0.05,0.24,0.08),toy('#2b2b2b',0.5)),-0.2,0.2,0); put(g,mesh(new THREE.CylinderGeometry(0.2,0.2,0.03,22),toy('#2b2b2b',0.5)),0,0.015,0); put(g,mesh(new THREE.SphereGeometry(0.02,8,6),new THREE.MeshStandardMaterial({color:'#ff4a3a',emissive:'#ff2a1a',emissiveIntensity:1.5})),-0.2,0.08,0.05); }
  else if(kind==='machete'){ put(g,mesh(new THREE.BoxGeometry(0.06,0.5,0.01),metal),0,0.3,0); put(g,mesh(new THREE.BoxGeometry(0.05,0.14,0.04),toy('#5a3a22',0.7)),0,0.0,0); }
  else if(kind==='facturas'||kind==='azucarera'||kind==='matera'||kind==='termometro'){ const it=ballItem(kind); if(it) g.add(it); }
  return g; }
// cartoon person: big head, big eyes and nose, eyebrows, mouth, arms and legs; faces and poses are set every frame
const TOONSKIN=['#f5d2b0','#f0c8a4','#f7dcc2'];
const FACETEX=new Map();
function toonFaceTex(face,blink){ const key=face+'|'+(blink?1:0); if(FACETEX.has(key)) return FACETEX.get(key); const t=canvasTex(512,384,(g,w,h)=>{ const ink='#2a1a14';
  const ex=[w*0.355,w*0.645], ey=h*0.36; const wide=face==='shock'||face==='surprised'||face==='scream', happyEye=['happy','laugh','love','proud','sip'].includes(face)&&face!=='sip', sleepy=face==='bored';
  // blush
  g.fillStyle='rgba(240,120,120,0.28)'; for(const x of ex){ g.beginPath(); g.ellipse(x+(x<w/2?-18:18),ey+62,30,16,0,0,7); g.fill(); }
  // eyes
  for(const x of ex){ if(blink||happyEye&&face!=='proud'){ g.strokeStyle=ink; g.lineWidth=9; g.lineCap='round'; g.beginPath(); if(blink) { g.moveTo(x-30,ey+4); g.lineTo(x+30,ey+4); } else g.arc(x,ey+14,28,Math.PI*1.15,Math.PI*1.85); g.stroke(); continue; }
    const rx=wide?40:34, ry=wide?50:42; g.fillStyle='#ffffff'; g.strokeStyle=ink; g.lineWidth=6; g.beginPath(); g.ellipse(x,ey,rx,ry,0,0,7); g.fill(); g.stroke();
    const pr=wide?13:face==='love'?22:19; g.fillStyle=face==='love'?'#d23a4a':ink; g.beginPath(); g.ellipse(x+(x<w/2?4:-4),ey+6,pr,pr*1.15,0,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(x+(x<w/2?10:2),ey-4,6,0,7); g.fill();
    if(sleepy||face==='angry'||face==='outraged'){ g.fillStyle=TOONSKIN[0]; g.beginPath(); g.ellipse(x,ey-ry*0.55,rx+4,ry*0.6,0,Math.PI,0); g.fill(); g.strokeStyle=ink; g.lineWidth=6; g.beginPath(); g.moveTo(x-rx,ey-ry*0.1); g.lineTo(x+rx,ey-ry*0.1); g.stroke(); } }
  // brows
  const bt={ happy:[0,-6], smile:[0,-4], proud:[6,-8], surprised:[0,-26], shock:[0,-34], scream:[0,-34], angry:[22,6], outraged:[26,8], sad:[-18,-10], worried:[-16,-14], bored:[0,4], neutral:[0,0], sip:[0,-4], laugh:[0,-10], confused:[-14,-14], disgusted:[16,0], pain:[18,0], love:[0,-12] }[face]||[0,0];
  g.strokeStyle=ink; g.lineWidth=11; g.lineCap='round'; for(const x of ex){ const sd=x<w/2?-1:1; g.beginPath(); g.moveTo(x-26*sd*-1+0,ey-62+bt[1]+(face==='confused'&&sd>0?-10:0)-(sd<0?0:0)); g.moveTo(x-28,ey-60+bt[1]+(sd<0?-bt[0]*0.5:bt[0]*0.5)); g.lineTo(x+28,ey-60+bt[1]+(sd<0?bt[0]*0.5:-bt[0]*0.5)); g.stroke(); }
  // mouth
  const mx=w*0.5, my=h*0.76; g.lineCap='round'; g.lineJoin='round';
  if(['shock','surprised','scream','outraged'].includes(face)){ g.fillStyle='#5a1414'; g.strokeStyle=ink; g.lineWidth=6; g.beginPath(); g.ellipse(mx,my,face==='surprised'?20:32,face==='surprised'?26:40,0,0,7); g.fill(); g.stroke(); g.fillStyle='#e06a6a'; g.beginPath(); g.ellipse(mx,my+(face==='surprised'?12:20),face==='surprised'?12:20,face==='surprised'?8:14,0,0,Math.PI); g.fill(); }
  else if(face==='laugh'||face==='happy'||face==='love'||face==='proud'){ g.fillStyle='#5a1414'; g.strokeStyle=ink; g.lineWidth=6; g.beginPath(); g.moveTo(mx-58,my-14); g.quadraticCurveTo(mx,my+(face==='laugh'?70:52),mx+58,my-14); g.closePath(); g.fill(); g.stroke(); g.fillStyle='#ffffff'; g.fillRect(mx-44,my-12,88,12); g.fillStyle='#e06a6a'; g.beginPath(); g.ellipse(mx,my+(face==='laugh'?32:22),22,10,0,0,7); g.fill(); }
  else if(face==='smile'){ g.strokeStyle=ink; g.lineWidth=9; g.beginPath(); g.arc(mx,my-40,48,Math.PI*0.25,Math.PI*0.75); g.stroke(); }
  else if(face==='sad'||face==='worried'||face==='pain'){ g.strokeStyle=ink; g.lineWidth=9; g.beginPath(); g.arc(mx,my+40,40,Math.PI*1.25,Math.PI*1.75); g.stroke(); }
  else if(face==='sip'){ g.fillStyle='#5a1414'; g.beginPath(); g.arc(mx,my,9,0,7); g.fill(); }
  else if(face==='disgusted'){ g.strokeStyle=ink; g.lineWidth=9; g.beginPath(); g.moveTo(mx-40,my); for(let i=1;i<=8;i++) g.lineTo(mx-40+i*10,my+(i%2?-8:8)); g.stroke(); }
  else { g.strokeStyle=ink; g.lineWidth=9; g.beginPath(); g.moveTo(mx-34,my); g.lineTo(mx+34,my+(face==='confused'?-8:0)); g.stroke(); } }); FACETEX.set(key,t); return t; }
// cartoon person (model: the "how X becomes Y" reels): big head with a painted face (eyes with heavy lids, thick brows, blush with little strokes, a small mouth
// under a big round 3D nose, painted moustache), soft body with collar and buttons, shoulders, elbows, wrists, hips and knees, mitten hands with a thumb.
// The face is drawn live for each person: expression, blinking, where the eyes look, the mouth while talking.
const TFACE={ // lid: 0 open .. 1 shut, slant: + angry (inner corners down), - sad; brow: lift, tilt; mouth shape
  neutral:{lid:0.18,slant:0,brow:0,tilt:0,m:'flat'}, smile:{lid:0.22,slant:0,brow:0.05,tilt:0,m:'smile'}, happy:{lid:0,arc:true,brow:0.12,tilt:0,m:'grin'}, laugh:{lid:0,arc:true,brow:0.2,tilt:0,m:'laugh'},
  proud:{lid:0.45,slant:0.1,brow:0.05,tilt:0.1,m:'smirk'}, sly:{lid:0.55,slant:0.15,brow:0,tilt:0.25,m:'smirk'}, surprised:{lid:0,slant:0,brow:0.35,tilt:0,m:'o',pupil:0.75}, shock:{lid:0,slant:0,brow:0.45,tilt:-0.1,m:'O',pupil:0.5},
  scream:{lid:0,brow:0.45,tilt:-0.1,m:'O',pupil:0.45}, angry:{lid:0.3,slant:0.55,brow:-0.15,tilt:0.55,m:'frown'}, outraged:{lid:0.1,slant:0.6,brow:-0.1,tilt:0.6,m:'O'}, sad:{lid:0.35,slant:-0.45,brow:0.1,tilt:-0.5,m:'frown'},
  worried:{lid:0.15,slant:-0.35,brow:0.2,tilt:-0.45,m:'wavy'}, bored:{lid:0.62,slant:0,brow:-0.05,tilt:0,m:'flat'}, sip:{lid:0.4,slant:0,brow:0.05,tilt:0,m:'dot'}, disgusted:{lid:0.4,slant:0.3,brow:-0.05,tilt:0.35,m:'tongue'},
  pain:{lid:0,squeeze:true,brow:-0.05,tilt:0.4,m:'teeth'}, love:{lid:0.1,brow:0.15,tilt:-0.1,m:'grin',heart:true}, confused:{lid:0.2,brow:0.1,tilt:0,m:'wavy',oneUp:true}, wink:{lid:0,wink:true,brow:0.1,tilt:0,m:'grin'},
  crazy:{lid:0,brow:0.3,tilt:-0.3,m:'tongue',oneBig:true,pupil:0.6}, dizzy:{lid:0,brow:0.15,tilt:-0.2,m:'wavy',spiral:true}, starstruck:{lid:0,brow:0.35,tilt:0,m:'laugh',starEyes:true}, derp:{lid:0.2,brow:0.1,tilt:0.2,m:'tongue',cross:true}, rage:{lid:0.2,slant:0.7,brow:-0.2,tilt:0.75,m:'teeth',pupil:0.45}, scared:{lid:0,slant:-0.3,brow:0.4,tilt:-0.5,m:'wavy',pupil:0.35}, crylaugh:{lid:0,arc:true,brow:0.2,tilt:-0.3,m:'laugh',tears:true}, mindblown:{lid:0,brow:0.5,tilt:0,m:'O',pupil:0.3},
  determined:{lid:0.3,slant:0.35,brow:-0.08,tilt:0.35,m:'flat'}, cry:{lid:0.3,slant:-0.5,brow:0.12,tilt:-0.55,m:'O',tears:true}, sleepy:{lid:0.8,brow:-0.05,tilt:0,m:'o'}, suck:{lid:0.05,brow:0.35,tilt:-0.15,m:'puff',pupil:0.6} };
function drawToonFace(g,w,h,st){ const F=TFACE[st.face]||TFACE.neutral, ink='#2a1712', skin=st.skin; g.clearRect(0,0,w,h); g.lineCap='round'; g.lineJoin='round';
  const ex=[w*0.325,w*0.675], ey=h*0.34, rx=40, ry=48; const lid=st.blink?1:F.lid;
  // blush with little strokes
  for(const x of ex){ const bx=x+(x<w/2?-22:22), by=h*0.6; g.fillStyle='rgba(240,110,110,0.32)'; g.beginPath(); g.ellipse(bx,by,30,15,0,0,7); g.fill(); g.strokeStyle='rgba(220,70,70,0.55)'; g.lineWidth=3; for(let k=-1;k<=1;k++){ g.beginPath(); g.moveTo(bx+k*10-4,by+5); g.lineTo(bx+k*10+4,by-5); g.stroke(); } }
  ex.forEach((x,ii)=>{ const sd=ii?1:-1; const closed=F.arc||(F.wink&&ii===1)||F.squeeze;
    if(closed){ g.strokeStyle=ink; g.lineWidth=9; g.beginPath(); if(F.squeeze){ g.moveTo(x-26,ey-12); g.lineTo(x+22*sd*-1+ (sd>0?44:0),ey+2); g.moveTo(x-26+(sd>0?0:0),ey+14); } if(F.squeeze){ g.beginPath(); g.moveTo(x-sd*24,ey-14); g.lineTo(x+sd*18,ey); g.lineTo(x-sd*24,ey+14); g.stroke(); } else { g.arc(x,ey+12,26,Math.PI*1.12,Math.PI*1.88); g.stroke(); } return; }
    const big=F.oneBig?(ii?1.35:0.75):1; g.save(); g.translate(x,ey); g.scale(big,big); g.translate(-x,-ey);
    g.fillStyle='#ffffff'; g.beginPath(); g.ellipse(x,ey,rx,ry,0,0,7); g.fill();
    if(F.spiral||F.starEyes){ if(F.spiral){ g.strokeStyle=ink; g.lineWidth=5; g.beginPath(); for(let a=0;a<6*Math.PI;a+=0.2){ const r=2+a*1.6, an=a+(st.t||0)*6*(ii?1:-1); g.lineTo(x+Math.cos(an)*r,ey+Math.sin(an)*r*1.1); } g.stroke(); } else { g.fillStyle='#ffc400'; g.beginPath(); for(let i=0;i<10;i++){ const r=i%2?12:30, an=-Math.PI/2+i*Math.PI/5; g.lineTo(x+Math.cos(an)*r,ey+Math.sin(an)*r); } g.closePath(); g.fill(); }
      g.strokeStyle=ink; g.lineWidth=5; g.beginPath(); g.ellipse(x,ey,rx,ry,0,0,7); g.stroke(); g.restore(); return; }
    const pr=17*(F.pupil||1), px=x+(F.cross?(ii?-14:14):st.gx*12), py=ey+4+st.gy*10;
    if(F.heart){ g.fillStyle='#e0304a'; g.beginPath(); g.moveTo(px,py+14); g.bezierCurveTo(px-26,py-4,px-12,py-22,px,py-8); g.bezierCurveTo(px+12,py-22,px+26,py-4,px,py+14); g.fill(); }
    else { g.fillStyle='#5a3a26'; g.beginPath(); g.arc(px,py,pr+5,0,7); g.fill(); g.fillStyle='#120a08'; g.beginPath(); g.arc(px,py,pr,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(px+6,py-7,5,0,7); g.fill(); g.beginPath(); g.arc(px-5,py+6,2.5,0,7); g.fill(); }
    // heavy upper lid (skin colour) with a dark lash line; slant for angry / sad
    if(lid>0.02){ const sl=(F.slant||0)*sd*-1; g.fillStyle=skin; g.beginPath(); const ly=ey-ry+2*ry*lid; g.moveTo(x-rx-3,ey-ry-6); g.lineTo(x+rx+3,ey-ry-6); g.lineTo(x+rx+3,ly-sl*18*sd*-1); g.lineTo(x-rx-3,ly+sl*18*sd*-1); g.closePath(); g.save(); g.beginPath(); g.ellipse(x,ey,rx+2,ry+2,0,0,7); g.clip(); g.fillStyle=skin; g.fillRect(x-rx-4,ey-ry-6,2*rx+8,(ly-(ey-ry-6))); g.restore(); g.strokeStyle=ink; g.lineWidth=7; g.beginPath(); g.moveTo(x-rx+2,ly+sl*14*sd*-1); g.lineTo(x+rx-2,ly-sl*14*sd*-1); g.stroke(); }
    g.strokeStyle=ink; g.lineWidth=5; g.beginPath(); g.ellipse(x,ey,rx,ry,0,0,7); g.stroke(); g.restore();
    if(F.tears&&ii===0||F.tears&&ii===1){ g.fillStyle='rgba(120,200,255,0.85)'; g.beginPath(); g.ellipse(x+sd*20,ey+ry+20+((st.t||0)*80)%40,7,11,0,0,7); g.fill(); } });
  // thick brows
  ex.forEach((x,ii)=>{ const sd=ii?1:-1; const lift=(F.brow||0)*60+(F.oneUp&&ii===1?24:0)+(st.bro||0)*46*(ii?1:0.8); const tilt=(F.tilt||0)*sd; g.strokeStyle=st.brow||ink; g.lineWidth=19; g.beginPath(); g.moveTo(x-38,h*0.12-lift*1.3+tilt*22); g.quadraticCurveTo(x,h*0.085-lift*1.3-8,x+38,h*0.12-lift*1.3-tilt*22); g.stroke(); });
  // painted moustache
  if(st.mustache){ g.fillStyle=st.brow||'#3a2416'; for(const sd of [-1,1]){ g.beginPath(); g.ellipse(w/2+sd*38,h*0.8,40,15,sd*-0.3,0,7); g.fill(); } }
  // mouth (talking opens it)
  const mx=w/2, my=h*(st.mustache?0.9:0.84); const open=st.talk||0; g.save(); g.translate(mx,my); g.scale(1.7*(st.mk||1),1.7*(st.mk||1)); g.translate(-mx,-my); let m=F.m; if(open>0.15&&!['O','laugh','dot'].includes(m)) m='talk';
  g.strokeStyle=ink; g.lineWidth=7; g.fillStyle='#5a1a1a';
  if(m==='flat'){ g.beginPath(); g.moveTo(mx-24,my); g.lineTo(mx+24,my); g.stroke(); }
  else if(m==='smile'){ g.beginPath(); g.arc(mx,my-26,32,Math.PI*0.22,Math.PI*0.78); g.stroke(); }
  else if(m==='smirk'){ g.beginPath(); g.moveTo(mx-22,my+2); g.quadraticCurveTo(mx+6,my+10,mx+26,my-8); g.stroke(); }
  else if(m==='grin'||m==='laugh'){ const H2=m==='laugh'?40:26; g.beginPath(); g.moveTo(mx-36,my-6); g.quadraticCurveTo(mx,my+H2*1.6,mx+36,my-6); g.closePath(); g.fill(); g.stroke(); g.fillStyle='#fff'; g.fillRect(mx-26,my-5,52,8); g.fillStyle='#e06a6a'; g.beginPath(); g.ellipse(mx,my+H2*0.55,14,7,0,0,7); g.fill(); }
  else if(m==='o'){ g.beginPath(); g.ellipse(mx,my+4,10,13,0,0,7); g.fill(); g.stroke(); }
  else if(m==='puff'){ g.fillStyle='rgba(225,70,70,0.55)'; for(const sd of [-1,1]){ g.beginPath(); g.ellipse(mx+sd*58,my-12,30,24,0,0,7); g.fill(); } g.fillStyle='#5a1a1a'; g.beginPath(); g.ellipse(mx,my+2,7,8,0,0,7); g.fill(); g.stroke(); }
  else if(m==='O'){ g.beginPath(); g.ellipse(mx,my+8,22,30,0,0,7); g.fill(); g.stroke(); g.fillStyle='#e06a6a'; g.beginPath(); g.ellipse(mx,my+24,13,8,0,0,7); g.fill(); }
  else if(m==='frown'){ g.beginPath(); g.arc(mx,my+30,28,Math.PI*1.22,Math.PI*1.78); g.stroke(); }
  else if(m==='wavy'){ g.beginPath(); g.moveTo(mx-26,my); for(let i=1;i<=6;i++) g.lineTo(mx-26+i*9,my+(i%2?-6:6)); g.stroke(); }
  else if(m==='dot'){ g.beginPath(); g.arc(mx,my,7,0,7); g.fill(); }
  else if(m==='tongue'){ g.beginPath(); g.moveTo(mx-24,my); g.lineTo(mx+24,my-4); g.stroke(); g.fillStyle='#e06a6a'; g.beginPath(); g.ellipse(mx+8,my+10,10,12,0,0,7); g.fill(); }
  else if(m==='teeth'){ g.fillStyle='#fff'; g.beginPath(); g.rect(mx-26,my-8,52,18); g.fill(); g.stroke(); g.beginPath(); g.moveTo(mx-26,my+1); g.lineTo(mx+26,my+1); g.stroke(); }
  else if(m==='talk'){ const sh2=Math.floor((st.t||0)*7)%3; if(sh2===0){ g.beginPath(); g.ellipse(mx,my+4,20,5+open*18,0,0,7); g.fill(); g.stroke(); g.fillStyle='#e06a6a'; g.beginPath(); g.ellipse(mx,my+8+open*8,10,5,0,0,Math.PI); g.fill(); } else if(sh2===1){ g.beginPath(); g.ellipse(mx,my+4,12,6+open*12,0,0,7); g.fill(); g.stroke(); } else { g.beginPath(); g.moveTo(mx-28,my); g.quadraticCurveTo(mx,my+10+open*20,mx+28,my); g.closePath(); g.fill(); g.stroke(); g.fillStyle='#fff'; g.fillRect(mx-18,my,36,6); } }
  g.restore();
  // marks: anger vein, sweat drop, love blush lines, shock lines
  const fx=st.face; if(fx==='angry'||fx==='outraged'){ g.strokeStyle='#d92a2a'; g.lineWidth=8; const vx=w*0.84, vy=h*0.08; for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ g.beginPath(); g.moveTo(vx+a*6,vy+b*6); g.quadraticCurveTo(vx+a*20,vy+b*4,vx+a*22,vy+b*22); g.stroke(); } }
  if(['worried','shock','scream','pain','confused'].includes(fx)){ g.fillStyle='rgba(140,210,255,0.95)'; g.strokeStyle='#3a7fc0'; g.lineWidth=3; const sx=w*0.13, sy=h*0.12+((st.t||0)*60%30); g.beginPath(); g.moveTo(sx,sy-22); g.quadraticCurveTo(sx+16,sy+6,sx,sy+12); g.quadraticCurveTo(sx-16,sy+6,sx,sy-22); g.fill(); g.stroke(); }
  if(fx==='love'||fx==='happy'||fx==='laugh'){ g.fillStyle='rgba(240,90,110,0.35)'; for(const x of [w*0.24,w*0.76]){ g.beginPath(); g.ellipse(x,h*0.6,40,20,0,0,7); g.fill(); } }
  if(fx==='shock'||fx==='scream'||fx==='surprised'){ g.strokeStyle=ink; g.lineWidth=5; for(let k=0;k<3;k++){ g.beginPath(); g.moveTo(w*0.02+k*14,h*0.3+k*10); g.lineTo(w*0.06+k*14,h*0.36+k*10); g.stroke(); g.beginPath(); g.moveTo(w*0.98-k*14,h*0.3+k*10); g.lineTo(w*0.94-k*14,h*0.36+k*10); g.stroke(); } } }
const TOONSKIN2=['#f6d4b4','#f2cba6','#f8dcc4'];
const FABRIC={}; function toonFabric(hex,kind){ const k=hex+kind; if(FABRIC[k]) return FABRIC[k]; const t=canvasTex(128,128,(g,w,h)=>{ g.fillStyle='#ffffff'; g.fillRect(0,0,w,h); const R=rng(kind==='denim'?7:3);
    if(kind==='denim'){ for(let i=0;i<w;i+=2){ g.fillStyle='rgba(0,0,0,'+(0.04+R()*0.06)+')'; g.fillRect(i,0,1,h); } for(let i=0;i<260;i++){ g.fillStyle='rgba(255,255,255,'+(R()*0.25)+')'; g.fillRect(R()*w,R()*h,1,3); } }
    else { for(let y=0;y<h;y+=2) for(let x=0;x<w;x+=2){ g.fillStyle='rgba(0,0,0,'+(((x+y)%4?0.03:0.07)+R()*0.03)+')'; g.fillRect(x,y,2,1); } }
    for(let i=0;i<10;i++){ const x=R()*w, y=R()*h; const gr=g.createRadialGradient(x,y,0,x,y,18); gr.addColorStop(0,'rgba(0,0,0,0.06)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x-18,y-18,36,36); } });
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(3,3); return (FABRIC[k]=new THREE.MeshStandardMaterial({color:hex,map:t,roughness:kind==='denim'?0.9:0.8})); }
function makeToon(o={}){ const g=new THREE.Group(); const sc=o.scale||1; const skinHex=o.skin||TOONSKIN2[(o.i||0)%3];
  const skin=toy(skinHex,0.72), shirtHex=o.shirt||'#e5483a', shirt=toy(shirtHex,0.78), shirtL=toy(pmixHex(shirtHex,'#ffffff',0.22),0.78), pants=toy(o.pants||'#2f4a7a',0.82), shoe=toy('#3a2a20',0.55), hairHex=o.hairColor||'#4a2c1a', hair=toy(hairHex,0.85);
  const root=put(g,new THREE.Group(),0,0,0); root.scale.setScalar(sc);
  const pelvis=put(root,mesh(new THREE.CapsuleGeometry(0.15,0.12,6,14),pants),0,0.53,0); pelvis.rotation.z=Math.PI/2; pelvis.scale.set(0.95,1,0.85);
  const legs=[-1,1].map(sd=>{ const p=put(root,new THREE.Group(),sd*0.095,0.52,0); put(p,mesh(new THREE.SphereGeometry(0.078,16,12),pants),0,0,0); put(p,mesh(new THREE.CapsuleGeometry(0.078,0.12,6,14),pants),0,-0.13,0); const knee=put(p,new THREE.Group(),0,-0.26,0); put(knee,mesh(new THREE.SphereGeometry(0.076,16,12),pants),0,0,0); put(knee,mesh(new THREE.CapsuleGeometry(0.076,0.1,6,14),pants),0,-0.11,0); const sh=put(knee,mesh(new THREE.SphereGeometry(0.1,16,10),shoe),0,-0.24,0.05); sh.scale.set(0.85,0.55,1.35); p.userData.knee=knee; return p; });
  const torso=put(root,new THREE.Group(),0,0.48,0); const body=put(torso,mesh(new THREE.CapsuleGeometry(0.2,0.24,6,16),shirt),0,0.3,0); body.scale.set(1.05,1,0.82);
  if(o.belly) body.scale.set(1.2,1,0.98); const collar=put(torso,mesh(new THREE.TorusGeometry(0.1,0.035,8,20),shirtL),0,0.6,0); collar.rotation.x=Math.PI/2; put(torso,mesh(new THREE.CylinderGeometry(0.07,0.08,0.1,12),skin),0,0.63,0);
  for(let k=0;k<3;k++) put(torso,mesh(new THREE.SphereGeometry(0.012,10,8),toy('#f4f1ea',0.4)),0,0.5-k*0.11,0.166-(k===2?0.004:0));
  if(o.apron){ const ac=pmixHex(o.apron,shirtHex,0.35); put(torso,mesh(new THREE.BoxGeometry(0.28,0.32,0.02),toy(ac,0.85)),0,0.2,0.165); put(torso,mesh(new THREE.BoxGeometry(0.12,0.07,0.012),toy(pmixHex(ac,'#000000',0.12),0.85)),0,0.13,0.177); put(torso,mesh(new THREE.TorusGeometry(0.1,0.012,6,16,Math.PI),toy(ac,0.85)),0,0.43,0.14); } if(o.scarf) put(torso,mesh(new THREE.TorusGeometry(0.13,0.045,8,20),toy(o.scarf,0.8)),0,0.6,0).rotation.x=Math.PI/2;
  // characters: tie, necklace, flag on the shirt, backpack, camera, dress, belt
  if(o.tie){ put(torso,mesh(new THREE.BoxGeometry(0.06,0.26,0.02),toy(o.tie,0.6)),0,0.42,0.172); put(torso,mesh(new THREE.BoxGeometry(0.08,0.05,0.025),toy(o.tie,0.6)),0,0.56,0.168); }
  if(o.necklace){ const nk=put(torso,mesh(new THREE.TorusGeometry(0.12,0.014,6,24),toy(o.necklace,0.3)),0,0.55,0.05); nk.rotation.x=Math.PI/2-0.45; }
  if(o.flag){ const FL={ar:['#74acdf','#ffffff','#74acdf'],uy:['#ffffff','#0038a8','#ffffff'],py:['#d52b1e','#ffffff','#0038a8'],br:['#009c3b','#ffdf00','#009c3b'],cl:['#0039a6','#ffffff','#d52b1e'],de:['#000000','#dd0000','#ffce00']}[o.flag]; if(FL) FL.forEach((c,k)=>put(torso,mesh(new THREE.BoxGeometry(0.15,0.034,0.012),toy(c,0.6)),-0.075,0.47-k*0.034,0.172)); }
  if(o.backpack){ put(torso,mesh(new THREE.BoxGeometry(0.3,0.34,0.14),toy(o.backpack,0.8)),0,0.3,-0.22); for(const sd of [-1,1]) put(torso,mesh(new THREE.BoxGeometry(0.04,0.3,0.02),toy(o.backpack,0.8)),sd*0.12,0.38,0.16); }
  if(o.camera){ put(torso,mesh(new THREE.BoxGeometry(0.16,0.1,0.07),toy('#2b2b2b',0.4)),0,0.3,0.2); put(torso,mesh(new THREE.CylinderGeometry(0.035,0.035,0.05,14),toy('#555555',0.3)),0,0.3,0.25).rotation.x=Math.PI/2; }
  if(o.dress){ const dr=put(root,mesh(new THREE.CylinderGeometry(0.19,0.3,0.34,22,1,true),toy(o.dress===true?shirtHex:o.dress,0.8)),0,0.4,0); dr.material.side=THREE.DoubleSide; }
  if(o.belt) put(torso,mesh(new THREE.TorusGeometry(0.205,0.025,6,24),toy(o.belt,0.5)),0,0.1,0).rotation.x=Math.PI/2;
  // arms: shoulder, upper arm, elbow, forearm, wrist, mitten hand (palm, thumb, curled fingers)
  const arms=[-1,1].map(sd=>{ const p=put(torso,new THREE.Group(),sd*0.185,0.5,0); put(p,mesh(new THREE.SphereGeometry(0.062,16,12),shirt),0,0,0); put(p,mesh(new THREE.CapsuleGeometry(0.058,0.14,6,14),shirt),0,-0.12,0);
    const el=put(p,new THREE.Group(),0,-0.25,0); put(el,mesh(new THREE.SphereGeometry(0.055,16,12),shirt),0,0,0); put(el,mesh(new THREE.CapsuleGeometry(0.05,0.13,6,14),shirt),0,-0.11,0);
    const wr=put(el,new THREE.Group(),0,-0.23,0); const hand=put(wr,new THREE.Group(),0,-0.03,0); const palm=put(hand,mesh(new THREE.SphereGeometry(0.062,20,16),skin),0,0,0); palm.scale.set(0.92,1.05,0.8);
    const th=put(hand,new THREE.Group(),-sd*0.04,0.015,0.045); th.visible=false;
    const fing=put(hand,new THREE.Group(),sd*0.005,-0.05,0.02); fing.visible=false; return {p,el,wr,hand,fing,th,sd}; });
  arms.forEach(A=>{ A.p.children.forEach((c,j)=>{ if(c.isMesh) c.visible=j===0; }); A.el.children.forEach(c=>{ if(c.isMesh) c.visible=false; }); });
  legs.forEach(L=>{ L.children.forEach(c=>{ if(c.isMesh) c.visible=false; }); L.userData.knee.children.forEach((c,j)=>{ if(c.isMesh&&j<2) c.visible=false; }); L.userData.shoe=L.userData.knee.children[2]; });
  const tubes=[...arms.map(()=>({mat:shirt,r:0.058})),...legs.map(()=>({mat:pants,r:0.077}))]; tubes.forEach(T2=>{ T2.mesh=put(root,mesh(new THREE.BufferGeometry(),T2.mat),0,0,0); T2.mesh.frustumCulled=false; });
  const V3=()=>new THREE.Vector3(); const limbTube=(T2,a,b,c)=>{ const f=Math.min(0.05,a.distanceTo(b)*0.4,b.distanceTo(c)*0.4); const p1=b.clone().add(a.clone().sub(b).normalize().multiplyScalar(f)), p2=b.clone().add(c.clone().sub(b).normalize().multiplyScalar(f)); const cv=new THREE.CurvePath(); cv.add(new THREE.LineCurve3(a,p1)); cv.add(new THREE.QuadraticBezierCurve3(p1,b,p2)); cv.add(new THREE.LineCurve3(p2,c)); const geo=new THREE.TubeGeometry(cv,24,T2.r,12,false); T2.mesh.geometry.dispose(); T2.mesh.geometry=geo; };
  const updateLimbs=()=>{ g.updateMatrixWorld(true); const L2=w=>root.worldToLocal(w);
    arms.forEach((A,i)=>{ const a=L2(A.p.getWorldPosition(V3())), b=L2(A.el.getWorldPosition(V3())), c=L2(A.wr.getWorldPosition(V3())); limbTube(tubes[i],a,b,c); });
    legs.forEach((Lg,i)=>{ const a=L2(Lg.getWorldPosition(V3())).add(new THREE.Vector3(0,0.03,0)), b=L2(Lg.userData.knee.getWorldPosition(V3())), c=L2(Lg.userData.shoe.getWorldPosition(V3())).add(new THREE.Vector3(0,0.03,-0.04)); limbTube(tubes[2+i],a,b,c); }); };
  const neck=put(torso,new THREE.Group(),0,0.66,0); const head=put(neck,new THREE.Group(),0,0.3,0); const skull=put(head,mesh(new THREE.SphereGeometry(0.33,32,24),skin),0,0,0); skull.scale.set(1,1.02,0.95);
  for(const sd of [-1,1]) put(head,mesh(new THREE.SphereGeometry(0.07,12,8),skin),sd*0.32,-0.02,0).scale.set(0.5,1,0.8);
  const hs=o.hair||'short'; if(hs!=='none'&&!o.hat){ const hm=put(head,mesh(new THREE.SphereGeometry(0.345,28,16,0,Math.PI*2,0,hs==='bun'||hs==='long'?1.35:1.15),hair),0,0.02,-0.02); hm.rotation.x=-0.25; if(hs==='bun') put(head,mesh(new THREE.SphereGeometry(0.12,16,12),hair),0,0.36,-0.12); if(hs==='long'){ const lh=put(head,mesh(new THREE.CapsuleGeometry(0.21,0.22,6,14),hair),0,-0.16,-0.2); lh.scale.set(1.25,1,0.7); } }
  if(o.hat==='cap'){ put(head,mesh(new THREE.SphereGeometry(0.35,24,12,0,Math.PI*2,0,1.2),toy(o.hatColor||'#2f6fd0',0.7)),0,0.03,0); put(head,mesh(new THREE.CylinderGeometry(0.2,0.2,0.03,20,1,false,-1.3,2.6),toy(o.hatColor||'#2f6fd0',0.7)),0,0.17,0.22); }
  if(o.hat==='boina'){ const b=put(head,mesh(new THREE.SphereGeometry(0.37,24,12),toy(o.hatColor||'#2b2b2b',0.85)),0,0.22,-0.02); b.scale.set(1,0.32,1); put(head,mesh(new THREE.CylinderGeometry(0.015,0.015,0.05,6),toy(o.hatColor||'#2b2b2b',0.85)),0,0.33,-0.02); }
  if(o.hat==='sombrero'){ put(head,mesh(new THREE.CylinderGeometry(0.6,0.6,0.03,32),toy(o.hatColor||'#d9c08a',0.85)),0,0.2,0); put(head,mesh(new THREE.CylinderGeometry(0.28,0.32,0.22,24),toy(o.hatColor||'#d9c08a',0.85)),0,0.32,0); }
  if(o.hat==='hardhat'){ put(head,mesh(new THREE.SphereGeometry(0.36,24,12,0,Math.PI*2,0,1.3),toy(o.hatColor||'#f2c230',0.5)),0,0.05,0); put(head,mesh(new THREE.CylinderGeometry(0.42,0.42,0.03,24),toy(o.hatColor||'#f2c230',0.5)),0,0.1,0.02); }
  if(o.headscarf) put(head,mesh(new THREE.SphereGeometry(0.355,24,14,0,Math.PI*2,0,1.25),toy(o.headscarf,0.85)),0,0.03,-0.02).rotation.x=-0.3;
  if(o.band){ put(head,mesh(new THREE.TorusGeometry(0.27,0.024,8,32),toy(o.band,0.7)),0,0.2,-0.01).rotation.x=Math.PI/2; if(o.feather){ const fe=put(head,mesh(new THREE.ConeGeometry(0.045,0.32,8),toy(o.feather,0.7)),0.12,0.38,-0.25); fe.rotation.z=-0.3; } }
  if(o.shades){ for(const sd of [-1,1]) put(head,mesh(new THREE.BoxGeometry(0.17,0.09,0.03),toy('#141414',0.15)),sd*0.11,0.05,0.31); put(head,mesh(new THREE.BoxGeometry(0.08,0.02,0.02),toy('#141414',0.15)),0,0.07,0.32); }
  if(o.beard){ const bd=put(head,mesh(new THREE.SphereGeometry(0.3,22,14,0,Math.PI*2,Math.PI*0.66,Math.PI*0.34),toy(o.beard===true?hairHex:o.beard,0.9)),0,0.0,0.02); bd.scale.set(1.04,1.05,1.02); }
  if(!o.hat&&hs==='curly') for(let k=0;k<11;k++){ const a=k/11*Math.PI*2; put(head,mesh(new THREE.SphereGeometry(0.11,12,10),hair),Math.cos(a)*0.27,0.2+Math.sin(k*1.7)*0.04,Math.sin(a)*0.22-0.06); }
  if(!o.hat&&hs==='ponytail'){ const pt=put(head,mesh(new THREE.CapsuleGeometry(0.07,0.22,6,12),hair),0,0.05,-0.38); pt.rotation.x=0.5; }
  // ===== figure detail pass (2026-12-06): fabric texture, collar points, button placket, chest pocket, belt with buckle, cuffs, shoe soles and laces, hair tufts, a watch =====
  if(!o.plain){ const fabS=toonFabric(shirtHex,'shirt'), fabP=toonFabric(o.pants||'#2f4a7a','denim');
    root.traverse(m=>{ if(m.isMesh){ if(m.material===shirt) m.material=fabS; else if(m.material===pants) m.material=fabP; } }); tubes.forEach(T2=>{ if(T2.mat===shirt) T2.mesh.material=fabS; else if(T2.mat===pants) T2.mesh.material=fabP; });
    const dk=toy(pmixHex(shirtHex,'#000000',0.18),0.8);
    if(!o.dress&&!o.apron){ put(torso,mesh(new THREE.BoxGeometry(0.028,0.4,0.006),dk),0,0.38,0.168); const pk=put(torso,mesh(new THREE.BoxGeometry(0.085,0.09,0.008),dk),-0.1,0.45,0.163); pk.rotation.y=-0.25; const fl=put(torso,mesh(new THREE.BoxGeometry(0.09,0.025,0.012),shirtL),-0.1,0.495,0.166); fl.rotation.y=-0.25; }
    if(!o.dress&&!o.apron&&o.belt!==false&&!o.belt){ const bt=put(torso,mesh(new THREE.TorusGeometry(0.2,0.022,6,28),toy('#4a2e1e',0.6)),0,0.08,0); bt.rotation.x=Math.PI/2; bt.scale.set(1.05,0.82,1); put(torso,mesh(new THREE.BoxGeometry(0.06,0.045,0.02),steelM),0,0.08,0.172); put(torso,mesh(new THREE.BoxGeometry(0.035,0.025,0.022),toy('#4a2e1e',0.6)),0,0.08,0.173); }
    arms.forEach(A=>{ const cf=put(A.wr,mesh(new THREE.TorusGeometry(0.05,0.016,8,18),shirtL),0,0.03,0); cf.rotation.x=Math.PI/2; });
    if(!o.dress){ const sole=toy('#2a1d16',0.8), lace=toy('#f4f1ea',0.6); legs.forEach(L=>{ const kn=L.userData.knee; put(kn,mesh(new THREE.BoxGeometry(0.17,0.03,0.27),sole),0,-0.285,0.05); for(let i=0;i<3;i++) put(kn,mesh(new THREE.BoxGeometry(0.07,0.008,0.01),lace),0,-0.205+i*0.004,0.1+i*0.03); }); }
    if(!o.hat&&(hs==='short'||hs==='curly'||hs==='ponytail')){ for(const sd of [-1,1]) put(head,mesh(new THREE.BoxGeometry(0.03,0.09,0.06),hair),sd*0.3,0.05,0.06); }
    if(!o.noWatch){ const w=put(arms[0].wr,new THREE.Group(),0,0.05,0); const band=put(w,mesh(new THREE.TorusGeometry(0.047,0.01,6,16),toy('#2a2826',0.5)),0,0,0); band.rotation.x=Math.PI/2; const fc2=put(w,mesh(new THREE.CylinderGeometry(0.02,0.02,0.012,16),steelM),0,0,0.05); fc2.rotation.x=Math.PI/2; } }
  // the live face
  const fc=document.createElement('canvas'); fc.width=512; fc.height=384; const fctx=fc.getContext('2d'); const ftex=new THREE.CanvasTexture(fc); ftex.colorSpace=THREE.SRGBColorSpace; ftex.anisotropy=8;
  const faceMat=new THREE.MeshStandardMaterial({map:ftex,transparent:true,roughness:0.7,polygonOffset:true,polygonOffsetFactor:-2}); const plate=put(head,mesh(new THREE.SphereGeometry(0.334,40,30,Math.PI/2-0.95,1.9,0.72,1.45),faceMat,false,false),0,0,0); plate.scale.set(1,1.02,0.95);
  const nose=put(head,mesh(new THREE.SphereGeometry(o.bigNose?0.07:0.055,18,14),toy(pmixHex(skinHex,'#d9826a',0.4),0.55)),0,-0.03,0.33); nose.scale.set(1,0.9,1.05);
  if(o.glasses) for(const sd of [-1,1]) put(head,mesh(new THREE.TorusGeometry(0.085,0.012,8,20),toy('#1a1210',0.4)),sd*0.11,0.08,0.33);
  const mouth=put(head,new THREE.Group(),0,o.mustache?-0.15:-0.13,0.3);
  const api={ g, head, neck, torso, arms, legs, root, sc, face:o.face||'happy', pose:'idle', held:null, mouthAt:()=>mouth.getWorldPosition(new THREE.Vector3()) };
  const fs0={face:api.face,blink:false,gx:0,gy:0,talk:0}; let lastKey='';
  const redraw=(t)=>{ const key=[fs0.face,fs0.blink?1:0,Math.round(fs0.gx*6),Math.round(fs0.gy*6),Math.round((fs0.bro||0)*10),Math.round(((fs0.mk||1)-1)*25),Math.round(fs0.talk*3),fs0.talk>0.15?Math.floor(t*7)%3:0,(TFACE[fs0.face]&&TFACE[fs0.face].tears)||['worried','shock','scream','pain','confused','dizzy','crylaugh'].includes(fs0.face)?Math.floor(t*12):0].join('|'); if(key===lastKey) return; lastKey=key; drawToonFace(fctx,512,384,{...fs0,t,skin:skinHex,brow:pmixHex(hairHex,'#1a100c',0.4),mustache:!!o.mustache}); ftex.needsUpdate=true; };
  api.setFace=(f)=>{ api.face=f; fs0.face=f; }; api.talk=!!o.talk;
  // inverse kinematics for one arm: shoulder (x,z) and elbow (x) so that the hand reaches a point in the world
  const ikTmp=new THREE.Vector3(); const reach=(ai,target,iters=18)=>{ const A=arms[ai]; const P=[A.p.rotation,'x',A.p.rotation,'z',A.el.rotation,'x']; const err=()=>{ g.updateMatrixWorld(true); return A.hand.getWorldPosition(ikTmp).distanceTo(target); }; let e=err(), step=0.25;
    for(let it=0;it<iters;it++){ for(let j=0;j<3;j++){ const obj=P[j*2], ax=P[j*2+1]; const v0=obj[ax]; obj[ax]=v0+step; const e1=err(); if(e1<e){ e=e1; continue; } obj[ax]=v0-step; const e2=err(); if(e2<e){ e=e2; continue; } obj[ax]=v0; } step*=0.75; } A.el.rotation.x=Math.min(0.05,A.el.rotation.x); return e; };
  api.tick=(t,u)=>{ const P=api.pose, A=arms, Lg=legs; const i0=o.i||0; let bob=0, lean=0, jump=0;
    A.forEach(a=>{ a.p.rotation.set(0,0,0); a.el.rotation.set(0,0,0); a.wr.rotation.set(0,0,0); a.fing.rotation.set(0,0,0); }); Lg.forEach(l=>{ l.rotation.set(0,0,0); l.userData.knee.rotation.set(0,0,0); }); head.rotation.set(0,0,0); neck.rotation.set(0,0,0); root.position.set(0,0,0); root.rotation.set(0,0,0); torso.rotation.set(0,0,0);
    const SH=(i,x,y,z)=>A[i].p.rotation.set(x,y,z), EL=(i,x)=>{ A[i].el.rotation.x=x; };
    // life: breathing, weight shift, small head turns, arms that never hang still
    const br=Math.sin(t*2.3+i0); body.scale.y=1+br*0.018; root.position.x=Math.sin(t*0.9+i0)*0.012; root.rotation.z=Math.sin(t*0.9+i0)*0.02; head.rotation.y=Math.sin(t*0.55+i0*2)*0.12; head.rotation.x=Math.sin(t*1.3+i0)*0.04; head.rotation.z=Math.sin(t*0.8+i0)*0.04;
    SH(0,Math.sin(t*1.1+i0)*0.05+0.04,0,-0.13); SH(1,-Math.sin(t*1.1+i0)*0.05+0.04,0,0.13); EL(0,-0.18); EL(1,-0.18); Lg.forEach(l=>{ l.rotation.x=-0.08; l.userData.knee.rotation.x=0.16; }); root.position.y-=0.006;
    if(P==='wave'){ SH(1,0,0,2.3); EL(1,-0.4-Math.abs(Math.sin(t*10))*0.6); A[1].el.rotation.z=Math.sin(t*10)*0.4; head.rotation.z=0.1; }
    if(P==='point'){ SH(1,-1.45,0,0.2); EL(1,-0.05); head.rotation.y=0.35; A[1].fing.rotation.x=0.3; }
    if(P==='cheer'){ SH(0,0,0,-2.6+Math.sin(t*10)*0.15); SH(1,0,0,2.6-Math.sin(t*10)*0.15); EL(0,-0.3); EL(1,-0.3); jump=Math.abs(Math.sin(t*7))*0.14; const kb=jump>0.03?0:0.35; Lg.forEach(l=>{ l.rotation.x=-kb; l.userData.knee.rotation.x=kb*2; }); head.rotation.x=-0.15; }
    if(P==='shock'){ SH(0,-0.7,0,-0.55); SH(1,-0.7,0,0.55); EL(0,-2.1); EL(1,-2.1); if(api.held){ SH(1,-0.45,0,0.6); EL(1,-0.95); } jump=t<0.4?Math.sin(t/0.4*Math.PI)*0.18:0; lean=-0.12; head.rotation.x=-0.12; root.position.x+=Math.sin(t*40)*0.01*(t<0.6?1:0); }
    if(P==='think'){ SH(1,-0.5,0,0.25); EL(1,-2.25); head.rotation.z=0.18; head.rotation.y=-0.25; SH(0,-0.4,0,-0.1); EL(0,-1.4); }
    if(P==='shrug'){ SH(0,-0.2,0,-0.75); SH(1,-0.2,0,0.75); EL(0,-1.5); EL(1,-1.5); A[0].el.rotation.z=-0.6; A[1].el.rotation.z=0.6; head.rotation.z=Math.sin(t*2)*0.12; torso.rotation.z=Math.sin(t*2)*0.03; }
    if(P==='preach'){ const k=Math.sin(t*6.5); SH(1,-2.75+k*0.12,0,0.3); EL(1,-0.25); SH(0,-1.0+k*0.35,0,-0.55); EL(0,-1.1-k*0.3); lean=-0.18; bob=Math.abs(Math.sin(t*6.5))*0.03; head.rotation.x=-0.22; head.rotation.z=k*0.08; }
    if(P==='brawl'){ const k=Math.sin(t*11+i0*2); SH(0,-1.35+k*0.5,0,-0.25); SH(1,-1.35-k*0.5,0,0.25); EL(0,-0.4-Math.max(0,k)*0.8); EL(1,-0.4-Math.max(0,-k)*0.8); lean=0.22; root.position.x+=k*0.04; Lg[0].rotation.x=-0.45; Lg[0].userData.knee.rotation.x=0.5; Lg[1].rotation.x=0.3; }
    if(P==='hold'){ SH(0,-0.55,0,0.1); SH(1,-0.55,0,-0.1); EL(0,-1.0); EL(1,-1.0); }
    if(P==='carry'){ SH(0,-1.15,0,-0.42); SH(1,-1.15,0,0.42); EL(0,-0.55); EL(1,-0.55); lean=-0.12; }
    if(P==='present'){ SH(1,-0.95,0,-0.05); EL(1,-0.55); SH(0,-0.1,0,-0.2); EL(0,-0.4); head.rotation.y=0.25; }
    if(P==='film'){ SH(1,-1.55,0,-0.25); EL(1,-0.5); SH(0,-1.4,0,0.3); EL(0,-0.75); head.rotation.x=0.08; }
    if(P==='saw'){ const k=Math.sin(t*14); SH(1,-0.6+k*0.3,0,-0.1); EL(1,-1.1-k*0.4); SH(0,-0.6,0,0.3); EL(0,-1.0); lean=0.14; torso.rotation.y=k*0.08; head.rotation.x=0.15; }
    if(P==='push'){ SH(0,-1.3,0,0.1); SH(1,-1.3,0,-0.1); EL(0,-0.3); EL(1,-0.3); lean=0.28; Lg[0].rotation.x=-0.55; Lg[0].userData.knee.rotation.x=0.65; Lg[1].rotation.x=0.4; }
    if(P==='dance'){ const k=Math.sin(t*7), k2=Math.sin(t*14); root.position.x=k*0.07; root.rotation.z=k*0.12; root.rotation.y=Math.sin(t*3.5)*0.35; torso.rotation.z=-k*0.15; SH(0,-0.4-k*0.6,0,-0.6-k*0.5); SH(1,-0.4+k*0.6,0,0.6-k*0.5); EL(0,-1.2); EL(1,-1.2); Lg.forEach((l,j)=>{ const kk=Math.max(0,(j?k:-k)); l.rotation.x=-kk*0.5; l.userData.knee.rotation.x=kk*1.0; }); bob=Math.abs(k2)*0.05; head.rotation.z=-k*0.2; }
    if(P==='fly'){ lean=0.95; SH(0,0,0,-1.45+Math.sin(t*8)*0.25); SH(1,0,0,1.45-Math.sin(t*8)*0.25); EL(0,-0.2); EL(1,-0.2); Lg.forEach((l,j)=>{ l.rotation.x=0.55+Math.sin(t*6+j*3)*0.15; l.userData.knee.rotation.x=0.35; }); root.position.y=0.25+Math.sin(t*3)*0.06; head.rotation.x=-0.7; }
    if(P==='lie'){ const e=Math.max(0,api._lieT??1), tw=Math.exp(-e*2.5); SH(0,-0.4+Math.sin(t*14)*0.25*tw,0,-1.35); SH(1,-0.4-Math.sin(t*14)*0.25*tw,0,1.35); EL(0,-0.3); EL(1,-0.3); Lg[0].rotation.x=-0.55+Math.sin(t*16)*0.35*tw; Lg[1].rotation.x=-0.25-Math.sin(t*16)*0.35*tw; Lg.forEach(l=>l.userData.knee.rotation.x=0.7); head.rotation.x=0.2; }
    if(P==='fall'){ const k=Math.sin(t*18); SH(0,-2.2+k*0.5,0,-0.6); SH(1,-2.2-k*0.5,0,0.6); EL(0,-0.5+k*0.3); EL(1,-0.5-k*0.3); Lg[0].rotation.x=-0.6+k*0.5; Lg[1].rotation.x=-0.6-k*0.5; Lg.forEach(l=>l.userData.knee.rotation.x=0.6); root.rotation.z=k*0.06; }
    if(P==='run'){ const k=Math.sin(t*15); root.rotation.y=k*0.14; torso.rotation.y=-k*0.22; Lg[0].rotation.x=k*0.9; Lg[1].rotation.x=-k*0.9; Lg[0].userData.knee.rotation.x=Math.max(0,-k)*1.4; Lg[1].userData.knee.rotation.x=Math.max(0,k)*1.4; SH(0,-k*0.9,0,-0.15); SH(1,k*0.9,0,0.15); EL(0,-1.4); EL(1,-1.4); bob=Math.abs(k)*0.06; lean=0.22; head.rotation.x=-0.1; }
    if(P==='walk'){ const k=Math.sin(t*9); root.rotation.y=k*0.09; root.rotation.z=Math.sin(t*4.5)*0.04; torso.rotation.y=-k*0.12; Lg[0].rotation.x=k*0.55; Lg[1].rotation.x=-k*0.55; Lg[0].userData.knee.rotation.x=Math.max(0,-k)*0.9; Lg[1].userData.knee.rotation.x=Math.max(0,k)*0.9; SH(0,-k*0.45,0,-0.18); SH(1,k*0.45,0,0.18); EL(0,-0.4); EL(1,-0.4); bob=Math.abs(k)*0.03; torso.rotation.y=k*0.06; }
    if(P==='laugh'){ bob=Math.abs(Math.sin(t*12))*0.035; SH(0,-0.4,0,0.15); SH(1,-0.4,0,-0.15); EL(0,-1.3); EL(1,-1.3); head.rotation.x=-0.2; lean=-0.06; }
    if(P==='sit'){ Lg.forEach(l=>{ l.rotation.x=-1.5; l.userData.knee.rotation.x=1.5; }); root.position.y=-0.25; }
    if(P==='talk'){ SH(1,-0.6+Math.sin(t*3)*0.15,0,-0.05); EL(1,-1.1+Math.sin(t*5)*0.2); A[1].wr.rotation.z=Math.sin(t*4)*0.3; }
    { const f0=api.face; const t0=(t%4); skull.scale.set(1,1.02,0.95); head.position.y=0.3;
      if(f0==='shock'||f0==='scream'||f0==='surprised'){ const k=Math.max(0,1-t/0.5); skull.scale.set(1-0.08*k,1.02+0.16*k,0.95); head.position.y=0.3+0.05*k; }
      if(f0==='angry'||f0==='outraged'){ head.rotation.y+=Math.sin(t*28)*0.05; torso.rotation.z=Math.sin(t*20)*0.02; lean+=0.06; }
      if(f0==='laugh'){ head.rotation.x-=0.12+Math.abs(Math.sin(t*12))*0.12; bob+=Math.abs(Math.sin(t*12))*0.02; }
      if(f0==='sad'||f0==='cry'||f0==='bored'){ head.rotation.x+=0.22; lean+=0.05; SH(0,0,0,-0.06); SH(1,0,0,0.06); }
      if(f0==='confused'){ head.rotation.z+=0.28; }
      if(f0==='love'){ head.rotation.z+=Math.sin(t*3)*0.15; }
      if(f0==='proud'||f0==='sly'){ head.rotation.x-=0.12; lean-=0.05; } }
    torso.rotation.x=lean; root.position.y+=bob+jump;
    // squash and stretch on jumps
    root.scale.set(sc*(1+Math.max(0,-jump)*0),sc*(1+jump*0.35),sc*(1-jump*0.15));
    // hands close around what they hold
    if(api.held) A[1].fing.rotation.x=0.9;
    // drinking: the hand itself brings the mate up until the bombilla ends in the mouth
    const dk=P==='drink'?ease(clamp((u-0.06)/0.16))*(1-ease(clamp((u-0.84)/0.12))):0;
    if(P==='drink'){ SH(1,lerp(-0.45,-0.78,dk),0,lerp(0.05,-0.42,dk)); EL(1,lerp(-1.25,-1.95,dk)); A[1].wr.rotation.x=lerp(0,0.5,dk); SH(0,-0.1,0,-0.2); head.rotation.x=0.14*dk; }
    if(api.held){ g.updateMatrixWorld(true); const hq=A[1].hand.getWorldQuaternion(new THREE.Quaternion()), gq=g.getWorldQuaternion(new THREE.Quaternion()); api.held.quaternion.copy(hq.invert().multiply(gq)); }
    if(api.held){ if(!api.held.userData.base) api.held.userData.base=api.held.position.clone(); api.held.position.copy(api.held.userData.base); }
    const keepUp=()=>{ g.updateMatrixWorld(true); const hq=A[1].hand.getWorldQuaternion(new THREE.Quaternion()), gq=g.getWorldQuaternion(new THREE.Quaternion()); api.held.quaternion.copy(hq.invert().multiply(gq)); api.held.updateMatrixWorld(true); };
    if(dk>0&&api.held&&api.held.userData.tip){ const lips=mouth.localToWorld(new THREE.Vector3(0,0.005,0.04)); const rest=A[1].hand.getWorldPosition(new THREE.Vector3());
      keepUp(); const tip0=api.held.userData.tip.getWorldPosition(new THREE.Vector3()), want=tip0.clone().lerp(lips,dk); const goal=rest.clone().add(want.clone().sub(tip0));
      for(let it=0;it<8;it++){ api.ikArm(1,goal); keepUp(); const err=want.clone().sub(api.held.userData.tip.getWorldPosition(new THREE.Vector3())); if(err.length()<0.004) break; goal.add(err); } }
    // hands on given points (carrying, pushing): set from outside every frame
    api.ik.forEach((Tw,ai)=>{ if(Tw){ api.ikArm(ai,Tw); api.ik[ai]=null; } });
    // the face: blinking, eyes that wander and follow the action, the mouth while talking
    let f=api.face; if(P==='drink') f=dk>0.8?'sip':(api.baseFace||api.face); if(P==='shock'&&!['shock','scream','surprised','disgusted'].includes(f)) f='shock'; fs0.face=f;
    if(api._carryArms){ SH(0,-1.15,0,-0.42); SH(1,-1.15,0,0.42); EL(0,-0.55); EL(1,-0.55); api._carryArms=false; }
    { const bp=1.6+((i0*0.61)%1)*0.9, tt=t+i0*0.77, cyc=Math.floor(tt/bp), ph=tt-cyc*bp, dbl=Math.abs(Math.sin(cyc*12.9898+i0*4.1)*43758.5453)%1>0.62; fs0.blink=(ph<0.09||(dbl&&ph>0.17&&ph<0.26))&&!TFACE[f].arc&&!api.noBlink; }
    { const sp=0.42+((i0*0.37)%1)*0.3, gz=Math.floor(t/sp+i0*3.1), r1=Math.abs(Math.sin(gz*7.31+i0)*43758.5453)%1, r2=Math.abs(Math.sin(gz*3.17+i0*2)*24634.6345)%1; const cam=r1<0.3; fs0.gx=P==='point'?0.8:cam?0:(r1-0.5)*1.5; fs0.gy=cam?0:(r2-0.5)*0.8; }
    { const ac=Math.max(0,Math.sin(t*4.6+i0*1.7)), ac2=Math.max(0,Math.sin(t*2.3+i0)); fs0.bro=Math.pow(ac,6)*0.45+(['surprised','shock','scream','mindblown','starstruck','scared'].includes(f)?0.12*Math.sin(t*9):0); fs0.mk=1+Math.sin(t*3.1+i0)*0.06+Math.pow(ac2,8)*0.12; head.rotation.x+=-fs0.bro*0.18; head.rotation.z+=Math.sin(t*1.7+i0)*0.05; } fs0.talk=api.talk?Math.max(0,Math.sin(t*14)*0.5+Math.sin(t*9.3)*0.5):0; redraw(t); updateLimbs(); };
  const ikQ=new THREE.Quaternion(), ikQ2=new THREE.Quaternion();
  api.ikArm=(ai,Tw)=>{ const A=arms[ai]; g.updateMatrixWorld(true); const L1=0.2, L2=0.235; const T=torso.worldToLocal(Tw.clone()).sub(A.p.position);
    const d=clamp(T.length(),0.1,L1+L2-0.004); const inner=Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1)), b=-(Math.PI-inner);
    const h0=new THREE.Vector3(0,-L1-L2*Math.cos(b),-L2*Math.sin(b)).normalize(), Tn=T.clone().normalize(); ikQ.setFromUnitVectors(h0,Tn);
    let best=null, bs=1e9; for(let k=0;k<36;k++){ ikQ2.setFromAxisAngle(Tn,k/36*Math.PI*2).multiply(ikQ); const e=new THREE.Vector3(0,-L1,0).applyQuaternion(ikQ2); const sc2=e.y-0.6*A.sd*e.x+0.15*e.z; if(sc2<bs){ bs=sc2; best=ikQ2.clone(); } }
    A.p.quaternion.copy(best); A.el.rotation.set(b,0,0); A.wr.rotation.set(0,0,0); g.updateMatrixWorld(true); };
  api.ik=[null,null]; api.updateLimbs=()=>updateLimbs();
  api.attach=(obj,side=1)=>{ const h=arms[side>0?1:0].hand; if(api.held) api.held.parent.remove(api.held); h.add(obj); api.held=obj; return obj; };
  return api; }

// ---- stunts: short silent hook clips (p.stunt = {kind, pov}) ----
// kinds: roof (pushed off a high-rise), mob (a gang runs at you), bus (a bus nearly hits someone, the picture freezes before the hit),
// laugh (everybody laughs at one person), sky (jump out of a plane), storm (struck by lightning). pov:true = the camera is the person.
// The stunt builds its own world, moves the people itself and owns the camera (cam(t) -> {pos, look, fov, roll}).
function stuntFacade(c1,c2){ return canvasTex(256,512,(g,w,h)=>{ g.fillStyle=c1; g.fillRect(0,0,w,h); for(let y=10;y<h-8;y+=36) for(let x=12;x<w-20;x+=42){ g.fillStyle=c2; g.fillRect(x,y,28,24); g.fillStyle='rgba(255,255,255,0.35)'; g.fillRect(x+2,y+2,10,8); } },[1,1]); }
function stuntTower(s,x,z,w,d,y0,h,col,face){ const R=STUNT_TEX[col]||(STUNT_TEX[col]=stuntFacade(col,'#9fc6e4')); const t=R.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(Math.max(1,Math.round(w/3)),Math.max(1,Math.round(h/6)));
  const side=new THREE.MeshStandardMaterial({map:t,roughness:0.8}), top=toy(pmixHex(col,'#000000',0.18),0.9); const b=mesh(new THREE.BoxGeometry(w,h,d),[side,side,top,top,side,side],false,true); b.position.set(x,y0+h/2,z); s.add(b);
  const r=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5)%1, yt=y0+h; // rooftop: a water tank on legs, air-con boxes, an antenna
  if(r<0.45){ const tk=put(s,mesh(new THREE.CylinderGeometry(0.75,0.75,1.5,14),toy('#8a5a3a',0.8),false,false),x+w*0.22,yt+1.55,z-d*0.18); for(const [a,c] of [[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]]) put(s,mesh(new THREE.BoxGeometry(0.08,0.8,0.08),toy('#4a4d55',0.6),false,false),tk.position.x+a,yt+0.4,tk.position.z+c); put(s,mesh(new THREE.ConeGeometry(0.8,0.45,14),toy('#6a4430',0.8),false,false),tk.position.x,yt+2.5,tk.position.z); }
  else { for(let k=0;k<2;k++) put(s,mesh(new THREE.BoxGeometry(1.0,0.6,0.8),toy('#c4c8ce',0.5),false,false),x-w*0.25+k*1.3,yt+0.3,z+d*0.15); }
  if(r>0.7) put(s,mesh(new THREE.CylinderGeometry(0.03,0.03,3,6),toy('#5a5f6b',0.5),false,false),x-w*0.3,yt+1.5,z-d*0.3);
  if(face){ const [fx,fz]=face; const ax=fx!==0; const fw=(ax?d:w)*0.86, px=x+fx*((ax?w:d)/2+0.03), pz=z+fz*((ax?w:d)/2+0.03); const awC=['#d9452f','#2f9e6e','#2f7fd1','#f2a922','#8a4fc8'][Math.floor(r*5)];
    const gl=mesh(new THREE.BoxGeometry(ax?0.06:fw,2.5,ax?fw:0.06),new THREE.MeshStandardMaterial({color:'#2c3a48',roughness:0.15,metalness:0.3}),false,false); gl.position.set(px,y0+1.35,pz); s.add(gl);
    const aw=mesh(new THREE.BoxGeometry(ax?1.1:fw+0.2,0.14,ax?fw+0.2:1.1),toy(awC,0.7),false,false); aw.position.set(px+fx*0.55,y0+3.0,pz+fz*0.55); if(ax) aw.rotation.z=-fx*0.25; else aw.rotation.x=fz*0.25; s.add(aw);
    const sg=mesh(new THREE.BoxGeometry(ax?0.08:fw*0.6,0.5,ax?fw*0.6:0.08),toy('#f4efe4',0.7),false,false); sg.position.set(px+fx*0.04,y0+3.6,pz+fz*0.04); s.add(sg); }
  return b; }
function stuntTreeS(s,x,y,z,sc,R){ const g=new THREE.Group(); put(g,mesh(new THREE.CylinderGeometry(0.11*sc,0.16*sc,2.2*sc,8),toy('#6b5a46',0.95)),0,1.1*sc,0); const cols=['#4f8a30','#5f9a3a','#6aa040'];
  for(let k=0;k<4;k++){ const bb=mesh(new THREE.SphereGeometry((0.8+R()*0.4)*sc,12,10),toy(cols[k%3],0.95)); bb.position.set((R()-0.5)*0.9*sc,(2.5+R()*0.8)*sc,(R()-0.5)*0.9*sc); g.add(bb); } g.position.set(x,y,z); s.add(g); return g; }
function stuntStreet(s,yG,alongX,wid,len,R,o={}){ const half=wid/2, P=(a,off)=>alongX?[a,off]:[off,a]; const pole=toy('#3a3f47',0.5), lampM=new THREE.MeshBasicMaterial({color:'#fff3c8'});
  for(let a=-len/2;a<len/2;a+=9) for(const sd of [-1,1]){ if(o.skip&&o.skip(a,sd)) continue;
    const [tx,tz]=P(a+(R()-0.5)*1.5,sd*(half+2.3)); stuntTreeS(s,tx,yG+0.16,tz,0.75+R()*0.3,R);
    const [lx,lz]=P(a+4.5,sd*(half+0.45)); put(s,mesh(new THREE.CylinderGeometry(0.06,0.08,4.6,8),pole,false,false),lx,yG+2.3,lz); const ox=alongX?0:-sd*0.4, oz=alongX?-sd*0.4:0; put(s,mesh(new THREE.BoxGeometry(alongX?0.08:0.9,0.08,alongX?0.9:0.08),pole,false,false),lx+ox,yG+4.55,lz+oz); put(s,mesh(new THREE.SphereGeometry(0.14,10,8),lampM,false,false),lx+ox*2,yG+4.45,lz+oz*2);
    if(!o.noCars&&R()<0.4){ const c=ballCar(R()<0.6?'auto':'camioneta',['#e5483a','#2f7fd1','#f2a922','#f4f6f8','#2f9e6e','#3a3f47'][Math.floor(R()*6)]); c.scale.setScalar(1.6); const [cx,cz]=P(a+2,sd*(half-0.95)); c.position.set(cx,yG,cz); c.rotation.y=alongX?(sd>0?0:Math.PI):(sd>0?-Math.PI/2:Math.PI/2); s.add(c); }
    if(R()<0.3){ const [bx2,bz2]=P(a+6.5,sd*(half+2.6)); const bn=put(s,new THREE.Group(),bx2,yG+0.16,bz2); put(bn,mesh(new THREE.BoxGeometry(alongX?1.6:0.45,0.08,alongX?0.45:1.6),toy('#8f5f38',0.8),false,false),0,0.45,0); put(bn,mesh(new THREE.BoxGeometry(alongX?1.6:0.06,0.4,alongX?0.06:1.6),toy('#8f5f38',0.8),false,false),alongX?0:sd*0.2,0.7,alongX?sd*0.2:0); for(const e of [-0.7,0.7]) put(bn,mesh(new THREE.BoxGeometry(0.06,0.45,0.4),pole,false,false),alongX?e:0,0.22,alongX?0:e); }
    if(R()<0.25){ const [qx,qz]=P(a+1.2,sd*(half+0.6)); put(s,mesh(new THREE.CylinderGeometry(0.22,0.2,0.75,12),toy('#2f6f4a',0.6),false,false),qx,yG+0.53,qz); } } }

const STUNT_TEX={};
function stuntRoad(s,y,alongX,len,wid){ const g=new THREE.Group(); const road=mesh(new THREE.PlaneGeometry(alongX?len:wid,alongX?wid:len),toy('#4a4d55',0.95),false,true); road.rotation.x=-Math.PI/2; g.add(road);
  const walk=toy('#c9c2b4',0.9); for(const sd of [-1,1]){ const w=mesh(new THREE.BoxGeometry(alongX?len:3,0.16,alongX?3:len),walk,false,true); w.position.set(alongX?0:sd*(wid/2+1.5),0.08,alongX?sd*(wid/2+1.5):0); g.add(w); }
  const ln=toy('#f2f2ee',0.7); for(let k=-len/2;k<len/2;k+=4){ const m=mesh(new THREE.BoxGeometry(alongX?2:0.14,0.012,alongX?0.14:2),ln,false,true); m.position.set(alongX?k:0,0.01,alongX?0:k); g.add(m); } g.position.y=y; s.add(g); return g; }
function stuntHands(s,shirt,skin){ const g=new THREE.Group(); const sl=toy(shirt||'#2f7fd1',0.8), sk=toy(skin||'#f2c9a8',0.7); const H=[-1,1].map(sd=>{ const a=new THREE.Group(); const sv=mesh(new THREE.CylinderGeometry(0.032,0.04,0.42,14),sl,false,false); sv.rotation.x=Math.PI/2; sv.position.z=0.23; a.add(sv); const hd=mesh(new THREE.SphereGeometry(0.038,14,10),sk,false,false); a.add(hd); const th=mesh(new THREE.SphereGeometry(0.022,8,6),sk,false,false); th.position.set(-sd*0.04,0.02,0.0); a.add(th); g.add(a); return a; }); s.add(g); return {g,H}; }
function stuntPlane(){ const g=new THREE.Group(); const wh=new THREE.MeshStandardMaterial({color:'#f4f6f8',roughness:0.5,side:THREE.DoubleSide}), red=toy('#d9452f',0.5), dark=toy('#3a3f47',0.7), glass=new THREE.MeshStandardMaterial({color:'#7fb6e0',roughness:0.15,metalness:0.2});
  const L=9, Hh=2.2, Wd=2.2; const bx=(w,h,d,x,y,z,m)=>{ const b=mesh(new THREE.BoxGeometry(w,h,d),m||wh,false,true); b.position.set(x,y,z); g.add(b); return b; };
  bx(L,0.12,Wd,0,-Hh/2,0); bx(L,0.12,Wd,0,Hh/2,0); bx(L,Hh,0.12,0,0,-Wd/2); // floor, roof, back wall
  const dx0=-0.65, dx1=0.65, dy0=-1.0, dy1=0.75; bx(L/2+dx0,Hh,0.12,(-L/2+dx0)/2,0,Wd/2); bx(L/2-dx1,Hh,0.12,(L/2+dx1)/2,0,Wd/2); bx(dx1-dx0,Hh/2-dy1,0.12,0,(dy1+Hh/2)/2,Wd/2); // front wall with the open door
  bx(L/2+dx0-0.1,0.28,0.14,(-L/2+dx0)/2,0.15,Wd/2+0.01,red); bx(L/2-dx1-0.1,0.28,0.14,(L/2+dx1)/2,0.15,Wd/2+0.01,red); for(const x of [-3.2,-2.2,2.2,3.2]) bx(0.5,0.4,0.05,x,0.45,Wd/2+0.04,glass);
  const nose=mesh(new THREE.SphereGeometry(1.15,24,16),wh,false,true); nose.scale.set(1.6,0.95,0.95); nose.position.set(L/2,0,0); g.add(nose); const tail=mesh(new THREE.ConeGeometry(1.1,3,20),wh,false,true); tail.rotation.z=Math.PI/2; tail.position.set(-L/2-1.4,0.2,0); g.add(tail);
  bx(1.6,2.2,0.1,-L/2-2.2,1.3,0,red); bx(1.2,0.08,4.2,-L/2-2.2,0.4,0); bx(2.2,0.14,14,1.2,Hh/2-0.05,0); for(const sd of [-1,1]){ const p=mesh(new THREE.CylinderGeometry(0.32,0.32,1.0,14),dark,false,true); p.rotation.z=Math.PI/2; p.position.set(1.9,Hh/2-0.25,sd*3.4); g.add(p); }
  const inner=toy('#8a9099',0.9); bx(7.5,0.12,0.6,0,-0.65,-0.75,toy('#3a5a8a',0.7)); bx(7.5,0.7,0.1,0,-0.3,-1.02,toy('#3a5a8a',0.7)); for(let x=-3.4;x<=3.4;x+=1.7) bx(0.06,0.45,0.5,x,-0.85,-0.75,inner);
  const ylw=toy('#f2c23a',0.5); bx(0.1,Hh*0.8,0.18,dx0-0.04,-0.12,Wd/2+0.02,ylw); bx(0.1,Hh*0.8,0.18,dx1+0.04,-0.12,Wd/2+0.02,ylw); bx(dx1-dx0+0.2,0.1,0.18,0,dy1+0.04,Wd/2+0.02,ylw);
  for(const sd of [-1,1]){ const pr=new THREE.Group(); pr.position.set(2.45,Hh/2-0.25,sd*3.4); for(const a of [0,Math.PI/2]){ const bl=mesh(new THREE.BoxGeometry(0.04,1.5,0.14),dark,false,false); bl.rotation.x=a; pr.add(bl); } g.add(pr); (g.userData.props=g.userData.props||[]).push(pr); }
  for(const [x,z] of [[2.6,0],[-1.5,-0.9],[-1.5,0.9]]){ put(g,mesh(new THREE.BoxGeometry(0.08,0.5,0.08),dark,false,false),x,-Hh/2-0.3,z); const wl=put(g,mesh(new THREE.CylinderGeometry(0.22,0.22,0.14,14),toy('#2a2a2e',0.8),false,false),x,-Hh/2-0.55,z); wl.rotation.x=Math.PI/2; } const lamp=new THREE.PointLight('#fff2d6',6,6); lamp.position.set(0,0.8,0); g.add(lamp); return g; }
function stuntBolt(from,to,seed){ const g=new THREE.Group(); const R=rng(seed||3); const pts=[from.clone()]; const n=12; for(let i=1;i<n;i++){ const k=i/n; const p=from.clone().lerp(to,k); p.x+=(R()-0.5)*2.2*(1-k*0.6); p.z+=(R()-0.5)*1.0; pts.push(p); } pts.push(to.clone());
  const m1=new THREE.MeshBasicMaterial({color:'#ffffff',fog:false}), m2=new THREE.MeshBasicMaterial({color:'#9fd0ff',transparent:true,opacity:0.45,fog:false,depthWrite:false});
  for(let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1], len=a.distanceTo(b); for(const [r,m] of [[0.06,m1],[0.22,m2]]){ const c=mesh(new THREE.CylinderGeometry(r,r,len,6),m,false,false); c.position.copy(a).lerp(b,0.5); c.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize()); g.add(c); } } return g; }

function makeStunt(p,s,L){ const st=p.stunt, kind=st.kind, pov=!!st.pov, D=p.dur||4, R=rng(91+(p.seed||0)); const api={freeze:st.freeze??null};
  const clear=(keepDome)=>{ [...s.children].forEach(o=>{ if(o.isLight||(o.isObject3D&&o.type==='Object3D'&&o.children.length===0)) return; if(keepDome&&o===s.userData.dome) return; s.remove(o); }); };
  const sky=(top,bot,fogC,f0,f1)=>{ const d=s.userData.dome; if(d){ if(!d.parent) s.add(d); d.visible=true; d.material.map=canvasTex(8,256,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,top); gr.addColorStop(0.5,bot); gr.addColorStop(1,bot); g.fillStyle=gr; g.fillRect(0,0,w,h); }); d.material.needsUpdate=true; } s.background=new THREE.Color(bot); s.fog=new THREE.Fog(fogC,f0,f1); };
  const cloud=(x,y,z,sz,op)=>{ const g=new THREE.Group(); const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:1,transparent:op<1,opacity:op??1,depthWrite:op>=1}); for(let k=0;k<7;k++){ const b=mesh(new THREE.SphereGeometry(sz*(0.4+R()*0.35),14,10),m,false,false); b.position.set((R()-0.5)*sz*1.8,(R()-0.3)*sz*0.35,(R()-0.5)*sz*0.9); b.scale.y=0.6; g.add(b); } g.position.set(x,y,z); s.add(g); return g; };
  if(['roof','mob','bus','sky'].includes(kind)) L.hemi.groundColor.set('#bdb5aa'); const ppl=()=>L.ppl; let hands=null; const wantHands=pov&&['roof','sky','bus'].includes(kind); api.cam=()=>null; api.frame=()=>{}; api.after=()=>{}; api.overlay=null;
  const shake=(t,a)=>V(Math.sin(t*37)*a+Math.sin(t*23)*a*0.6,Math.sin(t*41)*a*0.8,0);
  const city=(yG,opts={})=>{ stuntRoad(s,yG,opts.alongX!==false,opts.len||220,opts.wid||9); const cols=['#e7d7c1','#c9d6e0','#e2c4a8','#d8d0c4','#bfc9d3','#ead9b5'];
    for(let i=0;i<70;i++){ const ax=opts.alongX!==false; const sd=i%2?1:-1; const a=-110+(i>>1)*6.8+R()*2; const off=(opts.wid||9)/2+3+4+R()*3; const w=4+R()*3, d=4+R()*3, h=(opts.hMin||12)+R()*(opts.hVar||40); if(opts.skip&&opts.skip(ax?a:sd*off,ax?sd*off:a)) continue; stuntTower(s,ax?a:sd*off,ax?sd*off:a,w,d,yG,h,cols[i%cols.length]); } };
  if(kind==='roof'){ // the roof at y=0 (z from -9 to 1, edge at z=1), the street 70 m below along x
    clear(true); const yG=-70; s.fog=new THREE.Fog('#d6ebfa',60,260); stuntTower(s,0,-4,12,10,yG,70,'#d8d0c4'); const roof=mesh(new THREE.BoxGeometry(12.2,0.22,10.2),toy('#9a9690',0.9),false,true); roof.position.set(0,-0.11,-4); s.add(roof);
    put(s,mesh(new THREE.BoxGeometry(12.2,0.12,0.25),toy('#c2bcb2',0.8),true,true),0,0.06,0.9); for(const [x,z,w,h,d] of [[-3.5,-5,1.6,1.1,1.2],[-1.5,-6.5,1.2,0.9,1.0],[3.6,-6,1.0,2.4,1.0]]) put(s,mesh(new THREE.BoxGeometry(w,h,d),toy('#b8bcc4',0.5),true,true),x,h/2,z);
    put(s,mesh(new THREE.CylinderGeometry(0.03,0.03,4,6),toy('#5a5f6b',0.5)),4.5,2,-7.5);
    { const tk=put(s,mesh(new THREE.CylinderGeometry(0.9,0.9,1.8,16),toy('#8a5a3a',0.8)),-4.2,2.0,-7.6); put(s,mesh(new THREE.ConeGeometry(0.95,0.5,16),toy('#6a4430',0.8)),-4.2,3.15,-7.6); for(const [a,c] of [[-0.6,-0.6],[0.6,-0.6],[-0.6,0.6],[0.6,0.6]]) put(s,mesh(new THREE.BoxGeometry(0.09,1.1,0.09),toy('#4a4d55',0.6)),-4.2+a,0.55,-7.6+c);
      put(s,mesh(new THREE.BoxGeometry(2.2,2.5,2.0),toy('#d9d2c6',0.85)),2.2,1.25,-8.0); put(s,mesh(new THREE.BoxGeometry(0.9,1.9,0.06),toy('#7a5236',0.7)),2.2,0.95,-6.98);
      for(let i=0;i<3;i++){ const pn=put(s,mesh(new THREE.BoxGeometry(1.6,0.05,1.0),new THREE.MeshStandardMaterial({color:'#2a3f6a',roughness:0.25,metalness:0.4})),-4.0+i*1.8,0.45,-3.6); pn.rotation.x=-0.45; put(s,mesh(new THREE.BoxGeometry(0.06,0.45,0.06),toy('#9aa0a8',0.5)),-4.0+i*1.8,0.22,-3.3); }
      for(const x of [-5.4,5.4]) put(s,mesh(new THREE.CylinderGeometry(0.03,0.03,1.8,6),toy('#9aa0a8',0.5)),x,0.9,-5.4); put(s,mesh(new THREE.CylinderGeometry(0.008,0.008,10.8,4),toy('#e8e8e8',0.5)),0,1.75,-5.4).rotation.z=Math.PI/2;
      ['#e5483a','#2f7fd1','#f2c23a','#f4f6f8','#2f9e6e','#e88a3a'].forEach((c,i)=>{ const cl=put(s,mesh(new THREE.BoxGeometry(0.55,0.7,0.03),toy(c,0.9)),-4.6+i*1.6+(i>2?1.2:0),1.38,-5.4); cl.rotation.z=(R()-0.5)*0.15; });
      for(const [x,z] of [[-5.5,-1.2],[-5.5,-0.2],[5.4,-1.0],[5.4,0.1]]){ put(s,mesh(new THREE.CylinderGeometry(0.28,0.22,0.5,12),toy('#b8643a',0.8)),x,0.25,z); put(s,mesh(new THREE.SphereGeometry(0.38,12,10),toy('#4f8a30',0.95)),x,0.72,z); }
      const tb=put(s,new THREE.Group(),4.1,0,-2.6); put(tb,mesh(new THREE.CylinderGeometry(0.45,0.45,0.05,18),toy('#f4f6f8',0.5)),0,0.72,0); put(tb,mesh(new THREE.CylinderGeometry(0.04,0.04,0.72,8),toy('#9aa0a8',0.5)),0,0.36,0); const mt=bGourd('mate'); mt.scale.setScalar(0.26); mt.position.set(-0.12,0.75,0.05); tb.add(mt); const tm=bTool('termo'); tm.scale.setScalar(0.55); tm.position.set(0.16,0.75,-0.05); tb.add(tm);
      for(const a of [0,Math.PI]){ const ch=put(tb,new THREE.Group(),Math.cos(a)*0.75,0,0); put(ch,mesh(new THREE.BoxGeometry(0.45,0.05,0.45),toy('#2f7fd1',0.6)),0,0.45,0); put(ch,mesh(new THREE.BoxGeometry(0.05,0.5,0.45),toy('#2f7fd1',0.6)),(a?-1:1)*0.22,0.7,0); for(const [lx,lz] of [[-0.18,-0.18],[0.18,-0.18],[-0.18,0.18],[0.18,0.18]]) put(ch,mesh(new THREE.BoxGeometry(0.04,0.45,0.04),toy('#9aa0a8',0.5)),lx,0.22,lz); } }
    stuntStreet(s,yG,true,10,200,R); { const pk=mesh(new THREE.PlaneGeometry(34,12),toy('#6aa040',0.95),false,true); pk.rotation.x=-Math.PI/2; pk.position.set(-24,yG+0.17,15.5); s.add(pk); const pond=mesh(new THREE.CircleGeometry(3.2,28),new THREE.MeshStandardMaterial({color:'#5a9fd0',roughness:0.2}),false,false); pond.rotation.x=-Math.PI/2; pond.position.set(-30,yG+0.2,15); s.add(pond);
      const path=mesh(new THREE.PlaneGeometry(34,1.2),toy('#d9c9a4',0.9),false,true); path.rotation.x=-Math.PI/2; path.position.set(-24,yG+0.19,18.5); s.add(path); for(let i=0;i<26;i++){ const tx=-40+R()*32, tz=10.5+R()*10; if(Math.hypot(tx+30,tz-15)>3.6) stuntTreeS(s,tx,yG+0.17,tz,0.8+R()*0.5,R); } }
    stuntRoad(s,yG,true,260,10); for(const [x,c] of [[-30,'#f2a922'],[-8,'#2f7fd1'],[14,'#e5483a'],[36,'#2f9e6e']]){ const cr=ballCar('auto',c); cr.position.set(x,yG,4+(x>0?-2:2)); cr.scale.setScalar(1.3); s.add(cr); }
    const cols=['#e7d7c1','#c9d6e0','#e2c4a8','#bfc9d3','#ead9b5']; for(let i=0;i<26;i++){ const x=-90+i*7+R()*2; if(x>-6||x<-42) stuntTower(s,x,26+R()*6,5+R()*2,6,yG,30+R()*70,cols[i%5],[0,-1]); if(Math.abs(x)>9) stuntTower(s,x,-8-R()*10,5+R()*2,6,yG,20+R()*45,cols[(i+2)%5]); }
    if(!pov){ const tp=1.3, tf=1.55;
      api.frame=(t)=>{ const v=ppl()[0], b=ppl()[1]; if(b){ const k=ease(clamp((t-0.15)/0.95)); b.g.position.set(-0.1,0,lerp(-3.2,-0.35,k)); b.g.rotation.y=0; b.pose=k<1?'walk':t<tp+0.35?'push':'point'; b.setFace(t<tp?'sly':'laugh'); }
        v.g.rotation.set(0,0,0); v.g.position.set(0,0,0.45); v.pose=t<tp?'idle':'fall'; v.setFace(t<tp?'happy':'scream');
        if(t>=tp){ const d=t-tp; const lean=Math.min(0.9,d*2.4); v.g.position.z=0.45+d*1.6; v.g.rotation.x=lean; if(t>=tf){ const e=t-tf; v.g.position.y=-4.9*e*e; v.g.position.z=0.45+(tf-tp)*1.6+e*0.35; v.g.rotation.x=lean+e*2.4; v.g.rotation.z=Math.sin(e*5)*0.4; } } };
      api.cam=(t)=>{ const v=ppl()[0]; const vp=v.g.position.clone().add(V(0,0.9,0)); const A={pos:V(1.5,1.9,-4.6),look:V(0,0.7,0.6)}; const k=ease(clamp((t-1.5)/0.7)); const B={pos:V(0.15,2.6,4.6),look:vp}; return {pos:A.pos.clone().lerp(B.pos,k),look:A.look.clone().lerp(B.look,k),fov:lerp(56,62,k)}; }; }
    else { const tp=1.35;
      api.frame=(t)=>{ const b=ppl()[0]; const k=ease(clamp((t-0.1)/1.0)); b.g.position.set(0.05,0,lerp(-3.4,-0.6,k)); b.g.rotation.y=0; b.pose=k<1?'walk':t<tp+0.3?'push':'point'; b.setFace(t<tp?'outraged':'laugh'); if(t>tp+0.55){ b.g.position.z=0.25; b.g.rotation.x=0.35; } };
      api.cam=(t)=>{ let pos=V(0,1.6,0.6), a=0, yaw=0; if(t<tp){ pos.add(shake(t,0.006)); return {pos,look:V(0,1.45,-3),fov:70}; } const d=t-tp; pos=V(0,1.6-4.9*Math.max(0,d-0.12)**2,0.6+Math.min(1,d)*2.2);
        a=Math.min(1.15,d*2.4); if(t>2.75) a=lerp(1.15,-1.35,ease(clamp((t-2.75)/0.55))); const dir=V(0,Math.sin(a),-Math.cos(a)); api._roll=Math.sin(d*3)*0.25; pos.add(shake(t,0.02)); return {pos,look:pos.clone().add(dir),fov:76}; }; }
  }
  if(kind==='mob'){ clear(false); sky('#f08a5a','#ffd6a0','#f3b88a',20,120); L.hemi.color.set('#ffd9b8'); L.hemi.intensity=0.8; L.k.color.set('#ffb070'); L.k.intensity=2.4; L.k.position.set(-6,5,-10);
    stuntRoad(s,0,false,240,8).traverse(o=>{ if(o.isMesh) o.receiveShadow=false; }); for(let i=0;i<60;i++){ const sd=i%2?1:-1; const z=-120+(i>>1)*8+R()*2; stuntTower(s,sd*(4+3+3.5+R()*2),z,5+R()*2,6+R()*2,0,8+R()*22,['#c9a98a','#b9a7a0','#d9b890','#a99a8e'][i%4],[-sd,0]); }
    stuntStreet(s,0,false,8,200,R,{skip:(a)=>a>-3});
    const start=[[-1.6,-15],[-0.5,-14],[0.7,-15.5],[1.8,-14.6],[-1.1,-17],[1.2,-17.4],[0.1,-18.5]];
    api.frame=(t)=>{ ppl().forEach((P,i)=>{ const [x,z]=start[i%start.length]; const t0=i===0?0.7:0.75+i*0.06; const d=Math.max(0,t-t0); const sp=4.6+(i%3)*0.3; P.g.position.set(x*(1-Math.min(1,d/4)*0.45),0,z+sp*d); P.g.rotation.y=0; P.g.rotation.x=d>0?0.12:0; P.pose=t<t0?(i===0?'point':'brawl'):'run'; P.setFace(i%2?'outraged':'angry'); }); };
    api.cam=(t)=>{ const back=t>0.5?Math.min(0.35,(t-0.5)*0.9):0; const pos=V(0,1.6,2.0+back).add(shake(t,0.004+Math.min(0.02,t*0.006))); const look=V(Math.sin(t*0.7)*0.15,1.35,-10); return {pos,look,fov:66}; }; }
  if(kind==='bus'){ clear(false); s.fog=new THREE.Fog('#d6ebfa',40,160); if(s.userData.dome) { s.userData.dome.visible=true; s.add(s.userData.dome); }
    stuntRoad(s,0,true,240,7); const zeb=toy('#f6f6f2',0.7); for(let z=-3.2;z<=3.2;z+=0.8){ put(s,mesh(new THREE.BoxGeometry(2.2,0.014,0.45),zeb,false,true),0,0.012,z); }
    for(let i=0;i<60;i++){ const sd=i%2?1:-1; const x=-110+(i>>1)*7.5+R()*2; stuntTower(s,x,sd*(3.5+3+3.5+R()*2),5+R()*2,5+R()*2,0,8+R()*26,['#e7d7c1','#c9d6e0','#e2c4a8','#d8d0c4'][i%4],[0,-sd]); }
    stuntStreet(s,0,true,7,200,R,{noCars:true,skip:(a)=>Math.abs(a)<7}); for(const [x,z] of [[-14,-2.4],[12,-2.4],[26,-2.4]]){ const c=ballCar('auto',['#2f7fd1','#e5483a','#f4f6f8'][Math.abs(x)%3]); c.scale.setScalar(1.6); c.position.set(x,0,z); c.rotation.y=Math.PI; s.add(c); }
    for(const [tx,sd] of [[1.8,-1],[-2.4,1]]){ const tp=put(s,new THREE.Group(),tx,0,sd*3.9); put(tp,mesh(new THREE.CylinderGeometry(0.06,0.07,3.2,8),toy('#3a3f47',0.5)),0,1.6,0); const hd=put(tp,mesh(new THREE.BoxGeometry(0.3,0.85,0.3),toy('#2a2d33',0.5)),0,3.5,0); ['#e5483a','#f2a922','#2f9e44'].forEach((c,i)=>put(tp,mesh(new THREE.SphereGeometry(0.08,10,8),new THREE.MeshBasicMaterial({color:i===2?c:pmixHex(c,'#000000',0.6)}),false,false),0,3.78-i*0.26,-sd*0.16)); }
    const bus=ballCar('colectivo','#f2a922'); bus.scale.setScalar(2.1); s.add(bus); const lamp=new THREE.MeshBasicMaterial({color:'#fffbe0'}); for(const sd of [-1,1]){ const h=mesh(new THREE.SphereGeometry(0.11,12,8),lamp,false,false); h.position.set(1.72,0.5,sd*0.4); bus.add(h); }
    const tf=D; api.freeze=null; const laneZ=1.2; const busX=(t)=>(pov?-2.6:-0.75)-(tf-t)*17; // the front of the bus just before the person at the freeze
    if(!pov){ api.frame=(t)=>{ const P=ppl()[0]; const k=t/tf; P.g.position.set(0.1,0,lerp(-3.4,laneZ-0.15,k)); P.g.rotation.y=0; P.pose='walk'; P.setFace('happy'); ppl().slice(1).forEach((B,j)=>{ B.g.position.set(j?2.4:-2.6,0.16,-5.0); B.g.rotation.y=j?-0.5:0.4; const late=t>D-0.9; B.pose=late?(j?'shock':'point'):'idle'; B.setFace(late?'scream':'neutral'); }); bus.position.set(busX(t)-3.6,0,laneZ); bus.userData.wheels&&bus.userData.wheels.forEach(w=>w.rotation.z=-t*20); };
      api.cam=(t)=>{ const k=t/D; return {pos:V(lerp(2.5,2.2,k),0.9,lerp(6.6,6.2,k)),look:V(-0.9,1.2,0.4),fov:62}; }; }
    else { api.frame=()=>{}; api.cam=(t,tr)=>{ const zc=lerp(-3.2,laneZ-0.05,t/tf); const pos=V(0.05,1.6+Math.abs(Math.sin(t*5.2))*0.03,zc); const turn=ease(clamp((t-1.55)/0.35)); const yaw=lerp(0,1.35,turn), pitch=lerp(-0.62,0.08,turn); const dir=V(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
        bus.position.set(busX(t)-3.6,0,laneZ); bus.userData.wheels&&bus.userData.wheels.forEach(w=>w.rotation.z=-t*20);  return {pos,look:pos.clone().add(dir),fov:72}; };
      const ph=new THREE.Group(); put(ph,mesh(new THREE.BoxGeometry(0.075,0.15,0.01),toy('#1d1d1f',0.4),false,false),0,0,0); put(ph,mesh(new THREE.PlaneGeometry(0.066,0.136),new THREE.MeshBasicMaterial({color:'#8fd0ff'}),false,false),0,0,0.0055); api._phone=ph; s.add(ph); }
  }
  if(kind==='laugh'){ // the default park stays
    const n=()=>ppl().length; const ring=(i)=>{ const m=n()-(pov?0:1); const k=pov?i:i-1; const an=pov?(-1.3+k*(2.6/Math.max(1,m-1))):(Math.PI*0.12+k*(Math.PI*0.76/Math.max(1,m-1))); const r=pov?2.1:1.35; return pov?[Math.sin(an)*r,2.6-Math.cos(an)*r]:[Math.cos(an)*r,-Math.sin(an)*r+0.2]; };
    api.frame=(t)=>{ ppl().forEach((P,i)=>{ if(!pov&&i===0){ P.g.position.set(0,0,0.25); P.g.rotation.y=0; const sh=lerp(1,0.78,ease(clamp((t-0.8)/2.6))); P.g.scale.setScalar(sh); P.pose=t<1.2?'idle':'sad'; P.setFace(t<1.2?'worried':'sad'); return; }
        const [x,z]=ring(i); P.g.position.set(x,0,z); const tx=pov?0:0, tz=pov?2.6:0.25; P.g.rotation.y=Math.atan2(tx-x,tz-z); const ph=(i*0.37)%1; P.pose=(t+ph)%1.6<0.9?'point':'laugh'; P.setFace(i%3===1?'crylaugh':'laugh'); if(P.pose==='laugh') P.g.rotation.x=Math.sin(t*9+i)*0.05; }); };
    api.cam=(t)=>{ if(pov){ const yaw=lerp(-0.55,0.6,ease(clamp(t/(D-0.9)))), pitch=t>D-1.0?lerp(-0.08,-0.75,ease(clamp((t-(D-1.0))/0.7))):-0.08; const pos=V(0,1.55,2.6).add(shake(t,0.003)); return {pos,look:pos.clone().add(V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))),fov:74}; }
      const k=ease(clamp(t/D)); return {pos:V(lerp(1.2,0.12,k),lerp(1.9,1.25,k),lerp(6.4,2.0,k)),look:V(0,lerp(0.95,1.05,k),lerp(-0.3,0.25,k)),fov:lerp(56,48,k)}; }; }
  if(kind==='sky'){ clear(true); s.fog=new THREE.Fog('#c4dcf2',250,2600); const fields=canvasTex(4096,4096,(g,w,h)=>{ const C=['#7fae5a','#a8c070','#c9b878','#6f9a4a','#b6a35e','#8fb868','#9cb860','#d2c07e'];
      g.fillStyle='#86ad5c'; g.fillRect(0,0,w,h); for(let i=0;i<2600;i++){ const x=R()*w, y=R()*h, a=(R()-0.5)*0.5, fw=40+R()*150, fh=30+R()*110; g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=C[Math.floor(R()*C.length)]; g.fillRect(-fw/2,-fh/2,fw,fh); g.strokeStyle='rgba(70,95,45,0.55)'; g.lineWidth=2; g.strokeRect(-fw/2,-fh/2,fw,fh); if(R()<0.4){ g.strokeStyle='rgba(255,255,255,0.12)'; for(let k=-fw/2;k<fw/2;k+=7){ g.beginPath(); g.moveTo(k,-fh/2); g.lineTo(k,fh/2); g.stroke(); } } g.restore(); }
      const blob=(cx,cy,rad,n,cols,rmin,rmax)=>{ for(let k=0;k<n;k++){ const an=R()*7, rr=Math.sqrt(R())*rad; g.fillStyle=cols[k%cols.length]; g.beginPath(); g.arc(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr*0.8,rmin+R()*(rmax-rmin),0,7); g.fill(); } };
      g.strokeStyle='#6f9fc8'; g.lineWidth=46; g.lineCap='round'; g.beginPath(); g.moveTo(0,h*0.62); g.bezierCurveTo(w*0.3,h*0.4,w*0.45,h*0.75,w*0.62,h*0.55); g.bezierCurveTo(w*0.8,h*0.36,w*0.9,h*0.6,w,h*0.48); g.stroke(); g.strokeStyle='#4f88bc'; g.lineWidth=30; g.stroke();
      g.fillStyle='#4f88bc'; g.beginPath(); g.ellipse(w*0.62,h*0.36,150,95,0.4,0,7); g.fill(); g.strokeStyle='#d8cfa0'; g.lineWidth=8; g.stroke();
      for(let i=0;i<70;i++) blob(R()*w,R()*h,40+R()*150,90+Math.floor(R()*120),['#3f6f2a','#2f5f22','#4a7a30'],5,13);
      blob(w*0.47,h*0.43,140,260,['#3f6f2a','#2f5f22','#4a7a30'],6,13); blob(w*0.56,h*0.6,110,180,['#3f6f2a','#2f5f22'],6,12);
      g.strokeStyle='#c8c0aa'; g.lineWidth=9; for(let i=0;i<9;i++){ g.beginPath(); const y0=R()*h; g.moveTo(0,y0); g.bezierCurveTo(w*0.33,y0+(R()-0.5)*900,w*0.66,y0+(R()-0.5)*900,w,y0+(R()-0.5)*600); g.stroke(); }
      g.beginPath(); g.moveTo(w*0.5,0); g.bezierCurveTo(w*0.46,h*0.3,w*0.54,h*0.6,w*0.5,h); g.stroke();
      const village=(cx,cy,n,sp)=>{ for(let k=0;k<n;k++){ const x=cx+(R()-0.5)*sp, y=cy+(R()-0.5)*sp*0.7; g.fillStyle=['#f2efe6','#f4e2c8','#eef2f6'][k%3]; g.fillRect(x-6,y-5,12,10); g.fillStyle=['#c8643a','#b84a32','#d9773f','#8a4a3a'][k%4]; g.fillRect(x-6,y-5,12,5); g.fillStyle='rgba(0,0,0,0.18)'; g.fillRect(x+6,y-3,3,8); } };
      village(w*0.515,h*0.5,90,260); for(let i=0;i<14;i++) village(R()*w,R()*h,25+Math.floor(R()*50),120+R()*160); },null);
    const gr=mesh(new THREE.PlaneGeometry(9000,9000),new THREE.MeshStandardMaterial({map:fields,roughness:1}),false,false); gr.rotation.x=-Math.PI/2; gr.position.y=-420; s.add(gr); if(s.userData.dome) s.userData.dome.scale.setScalar(22); L.cam.far=6000; L.cam.updateProjectionMatrix();
    for(let i=0;i<34;i++) cloud((R()-0.5)*(i%2?50:130)-25,-24-R()*24,(R()-0.5)*90,5+R()*7,1); for(let i=0;i<10;i++) cloud((R()-0.5)*120-20,-10-R()*10,(R()-0.5)*70,3+R()*3,0.6);
    const plane=stuntPlane(); s.add(plane); const tj=pov?1.25:1.05; api.plane=plane;
    if(!pov){ api.frame=(t)=>{ const P=ppl()[0]; plane.position.set(0,0,0); plane.rotation.z=Math.sin(t*1.3)*0.02; (plane.userData.props||[]).forEach(pr=>pr.rotation.x=t*40); const Bd=ppl()[1]; if(Bd){ Bd.g.position.set(-1.25,-1.04,0.15); Bd.g.rotation.set(0,0.7,0); Bd.pose=t<tj+0.2?'point':'cheer'; Bd.setFace('laugh'); } if(t<tj){ P.g.position.set(0,-1.1,1.0); P.g.rotation.set(0,0,0); P.pose=t<0.5?'idle':'cheer'; P.setFace('scream'); return; } const d=t-tj; P.g.position.set(-22*d,-1.1-(d<2.2?4.4*d*d:4.4*4.84+19.4*(d-2.2)),1.0+Math.min(d,0.6)*3);
        P.g.rotation.set(lerp(0,1.45,ease(clamp(d/0.7))),0,Math.sin(d*2)*0.15); P.pose='fly'; P.setFace(d<1.2?'scream':'laugh'); plane.position.x=0; };
      api.cam=(t)=>{ const P=ppl()[0]; const J=P.g.position.clone(); const A=V(-1.7,-0.45,5.6), LA=V(0,-0.45,1.0); if(t<tj){ return {pos:A,look:LA,fov:56}; } const d=t-tj; const k=ease(clamp(d/0.8)); const B=J.clone().add(V(0.6,2.6,-2.2)); return {pos:A.clone().lerp(B,k),look:LA.clone().lerp(J.clone().add(V(0,-1.4,1.0)),k),fov:lerp(56,64,k)}; }; }
    else { const H2=stuntHands(s,'#e5483a',null); hands=H2;
      api.frame=(t)=>{ plane.rotation.z=Math.sin(t*1.3)*0.015; (plane.userData.props||[]).forEach(pr=>pr.rotation.x=t*40); const Bd=ppl()[0]; if(Bd){ const t0=0.3; if(t<t0){ Bd.g.position.set(0.6,-1.06,1.05); Bd.g.rotation.set(0,Math.PI,0); Bd.pose='cheer'; Bd.setFace('laugh'); } else { const d=t-t0; Bd.g.position.set(0.55-12*d*d*0.5,-1.06-(d<2.2?4.4*d*d:21.3+19.4*(d-2.2)),0.95+Math.min(d,0.7)*3.2); Bd.g.rotation.set(lerp(0,1.45,ease(clamp(d/0.6))),Math.PI*(1-clamp(d/0.4)),0); Bd.pose='fly'; Bd.setFace('laugh'); } } };
      api.cam=(t)=>{ let pos, look; if(t<tj){ pos=V(0,0.35,-0.35).add(shake(t,0.006)); look=V(0.05,-0.15,3); return {pos,look,fov:74}; } const d=t-tj; const out=ease(clamp(d/0.45)); pos=V(-14*d*d*0.5,0.35-4.6*d*d,lerp(-0.35,2.4,out)+d*1.2); const pitch=lerp(-0.05,-1.35,ease(clamp(d/0.8))); look=pos.clone().add(V(0,Math.sin(pitch),Math.cos(pitch))); api._roll=Math.sin(d*1.6)*0.12; return {pos:pos.add(shake(t,0.012)),look,fov:80}; }; }
  }
  if(kind==='storm'){ sky('#2e3440','#59626f','#4a525e',8,55); L.hemi.color.set('#aab6c8'); L.hemi.intensity=0.55; L.k.intensity=0.6; L.fill.intensity=0.2; L.rim.intensity=0.3;
    const tb=st.strike??1.45; const drops=[]; const dm=new THREE.MeshBasicMaterial({color:'#c8d4e4',transparent:true,opacity:0.5}); for(let i=0;i<260;i++){ const m=mesh(new THREE.BoxGeometry(0.008,0.32,0.008),dm,false,false); m.userData.r=[R(),R(),R()]; s.add(m); drops.push(m); }
    let bolt=null; const flashL=new THREE.PointLight('#dfeaff',0,40); s.add(flashL); let mats=null;
    api.frame=(t)=>{ const P=ppl()[0]; drops.forEach(m=>{ const [a,b,c]=m.userData.r; m.position.set((a-0.5)*9,(((b*6-t*9)%6)+6)%6,(c-0.5)*8+1); }); P.g.position.set(0,0,0.2); P.g.rotation.set(0,0,0); P.pose=t<tb?'idle':'shock'; P.setFace(t<tb-0.3?'worried':t<tb?'shock':'scream');
      if(!bolt){ const hd=V(0,2.05,0.2); bolt=stuntBolt(V(5,22,-3),hd,7); s.add(bolt); }
      bolt.visible=t>=tb&&t<tb+0.5&&Math.floor((t-tb)*30)%6!==4; const fl=t>=tb?Math.max(0,1-(t-tb)/0.5):0; flashL.intensity=fl*60; flashL.position.set(0,4,2); L.hemi.intensity=0.55+fl*1.6;
      if(t>=tb&&t<tb+0.6){ P.g.position.x=Math.sin(t*90)*0.03; P.g.position.y=Math.abs(Math.sin(t*70))*0.04; }
      if(t>=tb){ if(!mats){ mats=[]; P.g.traverse(o=>{ if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.color&&!o.material.map){ o.material=o.material.clone(); mats.push([o.material,o.material.color.clone()]); } }); } const k=clamp((t-tb)/0.25); mats.forEach(([m,c])=>m.color.copy(c).lerp(new THREE.Color('#2a2622'),k*0.72)); }
      const tfall=tb+0.75; if(t>=tfall){ const d=t-tfall, k=clamp(d/0.55), kk=k*k; P.g.rotation.x=-1.5*kk+(k>=1?Math.exp(-(d-0.55)*8)*Math.sin((d-0.55)*26)*0.12:0); P.g.position.y=0.15*kk; P.pose=k<1?'shock':'lie'; P.setFace('dizzy'); } };
    api.cam=(t)=>{ const k=ease(clamp(t/D)); let pos=V(lerp(0.9,0.5,k),lerp(1.6,1.35,k),lerp(5.6,4.2,k)); const fl=t>=tb?Math.max(0,1-(t-tb)/0.7):0; pos.add(shake(t,0.05*fl)); return {pos,look:V(0,lerp(1.25,0.85,clamp((t-tb-0.7)/0.6)),0.2),fov:58}; };
    api.overlay=(c,t)=>{ const fl=t>=tb?Math.max(0,1-(t-tb)/0.12):0; const pre=t>=tb-0.1&&t<tb?0.3:0; const a=Math.max(fl,pre); if(a>0.01){ c.fillStyle='rgba(235,242,255,'+(0.85*a)+')'; c.fillRect(0,0,W,H); } }; }
  if(kind==='window'){ clear(false); if(s.userData.dome) s.userData.dome.visible=false; s.background=new THREE.Color('#03050a'); s.fog=new THREE.Fog('#03050a',900,5200); s.userData.bloom=0.55;
    L.hemi.color.set('#6f7f9f'); L.hemi.groundColor.set('#0a0d12'); L.hemi.intensity=0.05; L.k.intensity=0.06; L.k.color.set('#8fa6d8'); L.fill.intensity=0.02; L.rim.intensity=0.02; L.cam.far=7000; L.cam.updateProjectionMatrix();
    const GY=-620, SX=-180, SZ=-2500, tb=st.strike??2.55; // ground height, strike point, strike time
    const gr=mesh(new THREE.PlaneGeometry(9000,9000),new THREE.MeshStandardMaterial({color:'#0d1a10',roughness:1}),false,false); gr.rotation.x=-Math.PI/2; gr.position.y=GY; s.add(gr);
    // the forest: thousands of trees (instanced), a river cutting through
    const NT=5200, cone=new THREE.ConeGeometry(14,46,6), crown=new THREE.SphereGeometry(16,8,6); const mC=new THREE.MeshStandardMaterial({color:'#1f4a26',roughness:0.95}), mS=new THREE.MeshStandardMaterial({color:'#2a5a2a',roughness:0.95});
    const iC=new THREE.InstancedMesh(cone,mC,NT), iS=new THREE.InstancedMesh(crown,mS,NT); const M=new THREE.Matrix4(), Qn=new THREE.Quaternion(), Sc=new THREE.Vector3(); let nc=0, ns=0;
    for(let i=0;i<NT*2;i++){ const x=(R()-0.5)*3600, z=-900-R()*4200; if(Math.abs((x-SX*0.4)-(z+2500)*0.35)<70) continue; const k=0.7+R()*0.9; Sc.set(k,k*(0.8+R()*0.5),k); M.compose(V(x,GY+20*k,z),Qn,Sc); if(R()<0.6){ if(nc<NT) iC.setMatrixAt(nc++,M); } else if(ns<NT) iS.setMatrixAt(ns++,M); }
    iC.count=nc; iS.count=ns; s.add(iC); s.add(iS);
    const river=mesh(new THREE.PlaneGeometry(90,6000),new THREE.MeshStandardMaterial({color:'#1a2a3a',roughness:0.2,metalness:0.3}),false,false); river.rotation.x=-Math.PI/2; river.rotation.z=0.35; river.position.set(SX*0.4,GY+1,-2500); s.add(river);
    // dark clouds below the plane (they light up too)
    for(let i=0;i<14;i++){ const c=cloud((R()-0.5)*3000,480+R()*120,-2100-R()*900,140+R()*120,1); c.children.forEach(m=>{ m.material=new THREE.MeshStandardMaterial({color:'#262b36',roughness:1}); }); } for(let i=0;i<18;i++){ const c=cloud((R()-0.5)*2600,-160-R()*140,-700-R()*3400,60+R()*90,1); c.children.forEach(m=>{ m.material=new THREE.MeshStandardMaterial({color:'#2a2f3a',roughness:1}); }); }
    // the bolt: cloud base down to the forest, jagged, two side branches
    const boltG=new THREE.Group(); s.add(boltG); const m1=new THREE.MeshBasicMaterial({color:'#ffffff',fog:false}), m2=new THREE.MeshBasicMaterial({color:'#a9ccff',transparent:true,opacity:0.5,fog:false,depthWrite:false});
    const seg=(a,b,r)=>{ const len=a.distanceTo(b); for(const [rr,mm] of [[r,m1],[r*3.2,m2]]){ const c=mesh(new THREE.CylinderGeometry(rr,rr,len,6),mm,false,false); c.position.copy(a).lerp(b,0.5); c.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize()); boltG.add(c); } };
    const path=(from,to,n,jit,r)=>{ const pts=[from.clone()]; for(let i=1;i<n;i++){ const p=from.clone().lerp(to,i/n); p.x+=(R()-0.5)*jit; p.z+=(R()-0.5)*jit*0.5; pts.push(p); } pts.push(to.clone()); for(let i=0;i<pts.length-1;i++) seg(pts[i],pts[i+1],r); return pts; };
    const main=path(V(SX+90,520,SZ-120),V(SX,GY+30,SZ),22,110,3.4); path(main[8],main[8].clone().add(V(-220,-260,40)),7,60,1.8); path(main[13],main[13].clone().add(V(200,-200,-30)),6,50,1.5); path(main[4],main[4].clone().add(V(160,-140,0)),5,40,1.3); boltG.visible=false;
    const flash=new THREE.PointLight('#d6e6ff',0,3200,0); flash.position.set(SX,GY+260,SZ); s.add(flash); const cl=new THREE.PointLight('#b9cfff',0,1600,0); cl.position.set(SX,-120,SZ); s.add(cl);
    // the wing with a blinking red light
    const wing=new THREE.Group(); s.add(wing); const wm=new THREE.MeshStandardMaterial({color:'#5a5f69',roughness:0.6,metalness:0.4}); const wr=V(-22,-13,-26), wt=V(-7,-16.5,-62); const wl=wr.distanceTo(wt); const w1=mesh(new THREE.BoxGeometry(7,wl,0.9),wm,false,false); w1.position.copy(wr).lerp(wt,0.5); w1.quaternion.setFromUnitVectors(V(0,1,0),wt.clone().sub(wr).normalize()); w1.rotateY(1.2); wing.add(w1);
    const nav=mesh(new THREE.SphereGeometry(0.9,10,8),new THREE.MeshBasicMaterial({color:'#ff2a2a'}),false,false); nav.position.set(-6.6,-16.4,-63); wing.add(nav); const navL=new THREE.PointLight('#ff3030',0,40,1); navL.position.copy(nav.position); wing.add(navL);
    // light curve: a faint flicker in the clouds first, then the strike, a restrike, the forest glows and goes dark again
    const lt=t=>{ const f=(t0,d,a)=>t>=t0&&t<t0+d?a*(1-(t-t0)/d):0; return { pre:f(tb-0.9,0.12,0.35)+f(tb-0.62,0.08,0.25), main:f(tb,0.55,1)+f(tb+0.42,0.3,0.75)+f(tb+0.8,0.2,0.4) }; };
    api.frame=(t)=>{ const L2=lt(t); boltG.visible=(t>=tb&&t<tb+0.22)||(t>=tb+0.42&&t<tb+0.55)||(t>=tb+0.8&&t<tb+0.86); flash.intensity=L2.main*9; cl.intensity=L2.main*5+L2.pre*4; L.hemi.intensity=0.05+L2.main*0.35+L2.pre*0.12;
      const blink=(t%1.2)<0.12; nav.visible=blink; navL.intensity=blink?6:0; api._lt=L2; };
    api.cam=(t)=>{ const pos=V(0,0,0).add(shake(t,0.0015)).add(V(0,Math.sin(t*0.8)*0.02,0)); const look=V(Math.sin(t*0.15)*0.02,-0.17,-1).add(pos); return {pos,look,fov:50}; };
    // the plane window: an oval in the dark cabin wall, a thick rim, a pulled-up blind, a faint reflection; the wall catches the flash
    api.overlay=(c,t)=>{ const L2=api._lt||{main:0,pre:0}; const fl=Math.min(1,L2.main*0.45+L2.pre*0.25); const cx=W/2, cy=H*0.47, rx=W*0.36, ry=H*0.26;
      c.save(); c.beginPath(); c.rect(0,0,W,H); c.ellipse(cx,cy,rx+34,ry+34,0,0,Math.PI*2,true); const g=c.createLinearGradient(0,0,W,0); const b0=Math.round(28+fl*70), b1=Math.round(40+fl*80); g.addColorStop(0,'rgb('+b0+','+(b0+2)+','+(b0+8)+')'); g.addColorStop(0.5,'rgb('+b1+','+(b1+2)+','+(b1+8)+')'); g.addColorStop(1,'rgb('+b0+','+(b0+2)+','+(b0+8)+')'); c.fillStyle=g; c.fill('evenodd');
      c.lineWidth=36; c.strokeStyle='rgb('+Math.round(58+fl*90)+','+Math.round(60+fl*90)+','+Math.round(68+fl*95)+')'; c.beginPath(); c.ellipse(cx,cy,rx+16,ry+16,0,0,Math.PI*2); c.stroke(); c.lineWidth=6; c.strokeStyle='rgba(0,0,0,0.55)'; c.beginPath(); c.ellipse(cx,cy,rx-1,ry-1,0,0,Math.PI*2); c.stroke();
      c.save(); c.beginPath(); c.ellipse(cx,cy,rx,ry,0,0,Math.PI*2); c.clip(); c.fillStyle='rgb('+Math.round(70+fl*80)+','+Math.round(72+fl*80)+','+Math.round(80+fl*85)+')'; c.fillRect(cx-rx,cy-ry,rx*2,ry*0.16); c.fillStyle='rgba(0,0,0,0.35)'; c.fillRect(cx-rx,cy-ry+ry*0.16,rx*2,6);
      c.strokeStyle='rgba(255,255,255,'+(0.05+fl*0.12)+')'; c.lineWidth=26; c.beginPath(); c.moveTo(cx-rx*0.75,cy+ry*0.15); c.lineTo(cx-rx*0.2,cy-ry*0.7); c.stroke(); c.lineWidth=10; c.beginPath(); c.moveTo(cx-rx*0.6,cy+ry*0.35); c.lineTo(cx-rx*0.05,cy-ry*0.5); c.stroke(); c.restore();
      const v=c.createRadialGradient(cx,cy,ry*0.6,cx,cy,H*0.75); v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'rgba(0,0,0,0.55)'); c.fillStyle=v; c.fillRect(0,0,W,H); c.restore(); }; }
  // own hands in POV (falling and skydiving: spread and shaking; on the roof: up in front when pushed; on the crosswalk: holding the phone)
  if(wantHands&&!hands) hands=stuntHands(s,(L.youShirt)||'#2f7fd1',null);
  api.after=(cam,t,tr)=>{ if(!hands) return; const C=cam; let l, r; if(kind==='sky'){ const d=Math.max(0,t-(1.25)); const sp=clamp(d/0.6); l=V(lerp(-0.1,-0.19,sp),lerp(-0.3,-0.16,sp)+Math.sin(t*9)*0.012,-0.5); r=V(lerp(0.1,0.19,sp),lerp(-0.3,-0.16,sp)+Math.sin(t*8)*0.012,-0.5); if(t<1.25){ hands.g.visible=false; return; } }
      else if(kind==='roof'){ const d=Math.max(0,t-1.35); const w=d>0?1:0; l=V(-0.16+Math.sin(t*13)*0.05*w,-0.32+0.2*clamp(d/0.3)+Math.sin(t*11)*0.07*w,-0.55); r=V(0.16+Math.sin(t*12)*0.05*w,-0.32+0.2*clamp(d/0.3)+Math.cos(t*10)*0.07*w,-0.55); if(t<1.0){ hands.g.visible=false; return; } }
      else if(kind==='bus'){ const turn=clamp((t-1.55)/0.35); l=V(-0.06,-0.24-turn*0.3,-0.52); r=V(0.06,-0.24-turn*0.3,-0.52); if(api._phone){ api._phone.position.copy(C.localToWorld(V(0,-0.17-turn*0.3,-0.5))); api._phone.quaternion.copy(C.quaternion); api._phone.rotateX(-0.35); api._phone.visible=turn<0.9; } }
      hands.g.visible=true; hands.H.forEach((a,i)=>{ const lp=i?r:l; a.position.copy(C.localToWorld(lp.clone())); a.quaternion.copy(C.quaternion); a.rotateY((i?1:-1)*0.3); a.rotateX(kind==='bus'?1.25:0.85); }); };
  return api; }

function pmixHex(a,b,k){ const A=new THREE.Color(a), B=new THREE.Color(b); return '#'+A.lerp(B,k).getHexString(); }
// ---- the template ----
// p.stage {obj:'calabaza', st:'entera'|...} the object of this step, on the table or on the cut block; p.people [{i,shirt,hair,hat,mustache,glasses,face,pose,holds}]
// p.view 'garden' | 'cut' (the ground is cut open in front) ; p.cam 'drone' | 'push' | 'orbit' | 'low' | 'face' | 'whip' | 'cutfront' | 'crash' | 'pov'
T.build=(p={})=>{ const s=new THREE.Scene(); s.background=new THREE.Color('#bfe0ff'); s.fog=new THREE.Fog('#d6ebfa',26,95);
  { const t=canvasTex(2048,1024,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#2a78dc'); gr.addColorStop(0.42,'#4f9cec'); gr.addColorStop(0.49,'#a8d2f6'); gr.addColorStop(0.5,'#d6ebfa'); gr.addColorStop(1,'#d6ebfa'); g.fillStyle=gr; g.fillRect(0,0,w,h); const Rc=rng(44);
    for(let c=0;c<11;c++){ const cx=Rc()*w, cy=h*(0.3+Rc()*0.16), sz=26+Rc()*50; for(let k=0;k<14;k++){ const x=cx+(Rc()-0.5)*sz*2.4, y=cy+(Rc()-0.5)*sz*0.5, r=sz*(0.35+Rc()*0.45); const rg=g.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,'rgba(255,255,255,0.9)'); rg.addColorStop(0.7,'rgba(244,248,255,0.5)'); rg.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=rg; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } const sh=g.createRadialGradient(cx,cy+sz*0.35,0,cx,cy+sz*0.35,sz*1.4); sh.addColorStop(0,'rgba(170,185,210,0.25)'); sh.addColorStop(1,'rgba(170,185,210,0)'); g.fillStyle=sh; g.beginPath(); g.arc(cx,cy+sz*0.35,sz*1.4,0,7); g.fill(); } });
    s.userData.dome=put(s,mesh(new THREE.SphereGeometry(150,48,32),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false}),false,false),0,0,0); } s.userData.bloom=0.18;
  const cam=newCam(42); const hemi=new THREE.HemisphereLight('#eaf4ff','#7fae5a',1.05); s.add(hemi); const k=sun(s,'#fff2d6',3.3,V(-7,11,7),9); { const sm=(typeof SOFT!=='undefined'&&SOFT)?2048:4096; k.shadow.mapSize.set(sm,sm); } k.shadow.bias=-0.0002; k.shadow.normalBias=0.03; k.shadow.radius=3;
  const fill=new THREE.DirectionalLight('#d6e8ff',0.45); fill.position.set(8,4,6); s.add(fill); const rim=new THREE.DirectionalLight('#fff0c8',0.8); rim.position.set(3,5,-9); s.add(rim);
  const R=rng(17+(p.seed||0)); const cut=p.view==='cut';
  // ground: striped lawn; with the cut view the ground ends at z=1.6 and a block shows the soil underneath
  const subte=p.world==='subte'; let tunnel=[]; if(subte){ s.remove(s.userData.dome); s.background=new THREE.Color('#0d0f16'); s.fog=new THREE.Fog('#0d0f16',9,26); hemi.intensity=0.8; k.position.set(0,9,5); k.intensity=2.4; s.userData.bloom=0.35;
    const SL=16, wall=toy('#d9dce2',0.6), dark=toy('#14161e',0.9), steel=new THREE.MeshStandardMaterial({color:'#c9ced8',metalness:0.85,roughness:0.25});
    put(s,mesh(new THREE.BoxGeometry(SL,0.1,3.0),toy('#5a5f6b',0.85)),0,-0.05,0); put(s,mesh(new THREE.BoxGeometry(SL,0.012,0.08),toy('#f2c23a',0.5)),0,0.005,1.05);
    put(s,mesh(new THREE.BoxGeometry(SL,0.1,3.0),toy('#e6e8ee',0.7),false,false),0,2.75,0);
    for(const z of [-0.2,0.6]) put(s,mesh(new THREE.BoxGeometry(SL,0.05,0.35),new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#f4f8ff',emissiveIntensity:1.6}),false,false),0,2.69,z);
    const wy0=1.05, wy1=1.85; for(let x=-SL/2;x<SL/2;x+=2.2){ put(s,mesh(new THREE.BoxGeometry(0.7,wy1-wy0,0.12),wall),x+0.35,(wy0+wy1)/2,-1.25); put(s,mesh(new THREE.BoxGeometry(1.5,0.06,0.16),steel),x+1.45,wy0,-1.22); put(s,mesh(new THREE.BoxGeometry(1.5,0.06,0.16),steel),x+1.45,wy1,-1.22); }
    put(s,mesh(new THREE.BoxGeometry(SL,wy0,0.12),wall),0,wy0/2,-1.25); put(s,mesh(new THREE.BoxGeometry(SL,2.75-wy1,0.12),wall),0,(wy1+2.75)/2,-1.25);
    for(let x=-SL/2+0.6,i=0;x<SL/2;x+=2.2,i++) put(s,mesh(new THREE.BoxGeometry(1.2,0.32,0.02),toy(['#e5483a','#2f7fd1','#2f9e44','#f2c23a'][i%4],0.6)),x+0.85,2.25,-1.18);
    put(s,mesh(new THREE.BoxGeometry(SL+4,4,0.2),dark),0,1.5,-2.6); for(let i=0;i<14;i++){ const l=put(s,mesh(new THREE.BoxGeometry(0.9,0.08,0.05),new THREE.MeshStandardMaterial({color:'#ffd88a',emissive:'#ffc860',emissiveIntensity:2.2}),false,false),0,1.2+(i%3)*0.28,-2.45); l.userData.off=i*1.37; tunnel.push(l); }
    for(const x of [-5.5,5.5]) for(const sd of [-1,1]){ put(s,mesh(new THREE.BoxGeometry(0.62,2.2,0.08),toy('#b8bec9',0.45)),x+sd*0.32,1.1,-1.17); put(s,mesh(new THREE.BoxGeometry(0.4,0.8,0.09),dark),x+sd*0.32,1.55,-1.16); }
    for(const x0 of [-3.2,0,3.2]){ put(s,mesh(new THREE.BoxGeometry(2.6,0.1,0.5),toy('#2f6fd0',0.5)),x0,0.44,-0.92); put(s,mesh(new THREE.BoxGeometry(2.6,0.45,0.08),toy('#2f6fd0',0.5)),x0,0.72,-1.15); put(s,mesh(new THREE.BoxGeometry(2.6,0.4,0.4),toy('#8a909c',0.6)),x0,0.2,-0.95); }
    for(const x of [-4.7,-1.6,1.6,4.7]) put(s,mesh(new THREE.CylinderGeometry(0.035,0.035,2.75,12),steel),x,1.375,0.25);
    put(s,mesh(new THREE.CylinderGeometry(0.025,0.025,SL,10),steel),0,2.25,0.25).rotation.z=Math.PI/2; for(let x=-7;x<=7;x+=0.7){ put(s,mesh(new THREE.CylinderGeometry(0.008,0.008,0.22,6),steel),x,2.12,0.25); put(s,mesh(new THREE.TorusGeometry(0.06,0.012,6,16),toy('#f2f2f2',0.4)),x,1.97,0.25); } }
  const TPB=(p.place&&!subte)?toyPlace(s,{place:p.place,props:p.props||[]},{hemi,k,fill,rim}):null; if(TPB&&['cocina','oficina','living','super','galpon','bano'].includes(TPB.place)){ if(s.userData.dome) s.userData.dome.visible=false; s.background=new THREE.Color('#e8e2d8'); } const lawn=new THREE.MeshStandardMaterial({map:bLawn(),roughness:0.95}); if(!subte&&!TPB){ const gp=put(s,mesh(new THREE.PlaneGeometry(160,160),lawn,false,true),0,0,cut?-78.4:0); gp.rotation.x=-Math.PI/2; }
  if(cut){ const soil=new THREE.MeshStandardMaterial({map:bSoil(),roughness:1}); const top=new THREE.MeshStandardMaterial({map:bLawn(),roughness:0.95}); put(s,mesh(new THREE.BoxGeometry(14,5,3.2),[soil,soil,top,soil,soil,soil],false,true),0,-2.5,0); }
  // the world around: olive trees, houses, a hedge, clouds
  if(!subte&&!TPB) for(let i=0;i<16;i++){ const a=R()*Math.PI*2, d=7+R()*16; const x=Math.cos(a)*d, z=-Math.abs(Math.sin(a)*d)-3; put(s,oliveTree(R,0.9+R()*0.5),x,0,z); }
  if(!subte&&!TPB) for(const [x,z,c] of [[-9,-22,'#f2efe6'],[6,-26,'#f4e2c8'],[16,-18,'#eef2f6'],[-18,-14,'#f2e8da']]){ const h=put(s,bHouse(R,c),x,0,z); h.rotation.y=(R()-0.5)*0.6; }
  if(!subte&&!TPB) for(let i=0;i<30;i++){ const hb=put(s,mesh(new THREE.SphereGeometry(0.6,12,8),toy(['#4f8a30','#5f9a3a'][i%2],0.95)),-24+i*1.6,0.35,-12); hb.scale.set(1.2,0.7,0.9); }
  const clouds=[]; const STL={hemi,k,fill,rim,cam,ppl:null}; const STN=p.stunt?makeStunt(p,s,STL):null;
  // the table and the object of this step
  const stageG=put(s,new THREE.Group(),0,0,0); let hero=null, heroTop=0.9;
  if(p.stage){ const onTable=p.stage.table!==false&&!cut; if(onTable){ const wood=new THREE.MeshStandardMaterial({map:bWood(),roughness:0.7}); put(stageG,mesh(new THREE.BoxGeometry(1.8,0.08,1.0),wood),0,0.82,0.3); for(const [x,z] of [[-0.8,-0.15],[0.8,-0.15],[-0.8,0.75],[0.8,0.75]]) put(stageG,mesh(new THREE.BoxGeometry(0.07,0.82,0.07),wood),x,0.41,z); }
    const base=onTable?0.86:0; const o=p.stage.obj||'calabaza'; hero=o==='calabaza'||o==='mate'?bGourd(p.stage.st,{capOn:p.stage.capOn}):bTool(o); if(o==='bombilla'){ hero.rotation.z=Math.PI/2; hero.rotation.y=0.5; } hero.scale.setScalar(p.stage.size||(o==='calabaza'||o==='mate'?0.62:1.15)); put(stageG,hero,0,base,0.3); heroTop=base+0.8;
    (p.stage.tools||[]).forEach((tl,i)=>{ const t2=put(stageG,bTool(tl),-0.55+i*1.1,base,0.35); t2.rotation.y=0.4; }); if(p.stage.vine) put(stageG,bGourd('planta'),0.9,0,0.2); }
  // people
  const ppl=(p.people||[]).map((q,i)=>{ const P=makeToon({...q,i}); const n=(p.people||[]).length; const x=q.x??(p.stage?(n===1?-0.78:-Math.min(2.4,Math.max(1.2,0.95*(n-1)))/2+i*Math.min(2.4,Math.max(1.2,0.95*(n-1)))/Math.max(1,n-1)):(n===1?0:(i-(n-1)/2)*(n>=4?1.08:1.18))); P.g.position.set(x,0,q.z??(p.stage&&p.stage.table!==false?-0.4:0.2+(n>2&&i%2?-0.3:0))); P.g.rotation.y=q.ry??(p.stage?(x<0?0.3:-0.3):(n>1?-Math.sign(x)*0.42:0)); P.pose=q.pose||'idle'; P.baseFace=q.face||'happy'; P.setFace(P.baseFace); s.add(P.g);
    if(q.holds){ const ob=q.holds==='calabaza'||q.holds==='mate'?bGourd(q.holds==='mate'?'mate':q.st||'entera'):bTool(q.holds); ob.scale.setScalar(q.holds==='mate'?0.32:0.35); if(q.holds==='mate'||q.holds==='calabaza') ob.position.set(0,-0.02,0.1); if(q.holds==='mate'){ ob.scale.setScalar(0.37); ob.position.set(0,-0.14,0.06); } if(q.holds==='libro'){ ob.scale.setScalar(0.55); ob.position.set(0,-0.12,0.04); } if(q.holds==='lata'){ ob.scale.setScalar(0.6); ob.position.set(0,-0.12,0.05); } if(q.holds==='celular'){ ob.scale.setScalar(0.6); ob.position.set(0,-0.08,0.05); ob.rotation.x=-0.5; } if(['bolsa','guampa','cuia','olla','pava_electrica','mortero','laptop'].includes(q.holds)){ ob.scale.setScalar(q.holds==='olla'||q.holds==='laptop'?0.55:0.7); ob.position.set(0,-0.12,0.06); } if(['bombilla','machete','cuchara'].includes(q.holds)){ ob.scale.setScalar(0.8); ob.position.set(0,-0.04,0.05); } P.attach(ob); }
    if(q.holdsL){ const ol=q.holdsL==='mate'?bGourd('mate'):bTool(q.holdsL); ol.scale.setScalar(q.holdsL==='mate'?0.37:0.42); ol.position.set(0,q.holdsL==='mate'?-0.14:-0.3,0.06); P.arms[0].hand.add(ol); P.heldL=ol; } if(q.talk) P.talk=true; P.y0=q.y||0; return P; });
  const extras=(p.extras||[]).map((q,i)=>{ const P=makeToon({...q,i:i+7}); P.g.position.set(q.x??(i%2?2.4:-2.4),0,q.z??(-2.2-i*0.6)); P.g.rotation.y=q.ry??(q.walk?Math.sign(q.walk[1]-q.walk[0])*1.4:(q.x??0)>0?-0.5:0.5); P.pose=q.walk?'walk':(q.pose||'idle'); P.baseFace=q.face||'happy'; P.setFace(P.baseFace); s.add(P.g);
    if(q.holds){ const ob=q.holds==='mate'?bGourd('mate'):bTool(q.holds); ob.scale.setScalar(q.holds==='mate'?0.37:0.4); ob.position.set(0,q.holds==='mate'?-0.14:-0.1,0.06); P.attach(ob); } P.ex=q; return P; });
  STL.ppl=ppl; const acts=p.acts||[]; const fxs=[]; const heroBase=hero?hero.scale.x:1; const pm=(c,o=1,e)=>new THREE.MeshStandardMaterial({color:c,roughness:0.6,transparent:o<1,opacity:o,emissive:e||'#000000',emissiveIntensity:e?0.7:0});
  const PCOUNT={dust:16,seeds:18,spit:36,stars:10,hearts:6,leak:12,confetti:40,steam:12,shards:10,pour:1,splash:16};
  acts.forEach((a,ai)=>{ if(!a.fx) return; const n=PCOUNT[a.fx]||10, ms=[]; for(let k=0;k<n;k++){ let m;
      if(a.fx==='dust'||a.fx==='steam') m=mesh(new THREE.SphereGeometry(0.06,12,8),new THREE.MeshStandardMaterial({color:a.fx==='steam'?'#ffffff':'#ece2c8',roughness:1,transparent:true,opacity:a.fx==='steam'?0.32:0.6,depthWrite:false}),false,false);
      else if(a.fx==='seeds') m=mesh(new THREE.SphereGeometry(0.022,8,6),pm('#f4ead0')); else if(a.fx==='spit'||a.fx==='leak'||a.fx==='splash') m=mesh(new THREE.SphereGeometry(a.fx==='spit'?0.009:0.02,6,4),new THREE.MeshStandardMaterial({color:'#bfe6ff',roughness:0.1,transparent:true,opacity:0.85}),false,false);
      else if(a.fx==='stars') m=mesh(new THREE.PlaneGeometry(0.13,0.13),new THREE.MeshBasicMaterial({map:bStarTex(),transparent:true,depthWrite:false}),false,false); else if(a.fx==='hearts') m=mesh(new THREE.PlaneGeometry(0.14,0.14),new THREE.MeshBasicMaterial({map:bHeartTex(),transparent:true,depthWrite:false}),false,false);
      else if(a.fx==='confetti') m=mesh(new THREE.BoxGeometry(0.05,0.05,0.006),pm(['#ffd84a','#e5483a','#2f9e44','#2f7fd1','#ffffff'][k%5]),false,false); else if(a.fx==='shards') m=mesh(new THREE.TetrahedronGeometry(0.05),pm('#9cb84a'));
      else if(a.fx==='pour') m=mesh(new THREE.CylinderGeometry(0.014,0.014,1,8),pm('#9ad8f6',0.85),false,false); else m=mesh(new THREE.SphereGeometry(0.03,6,4),pm('#ffffff'));
      m.visible=false; s.add(m); ms.push(m); } fxs.push({a,ms,ai}); });
  let ring=null, termoP=null; acts.forEach(a=>{ if(a.obj==='ring'&&hero){ ring=put(s,mesh(new THREE.TorusGeometry(0.15*heroBase,0.025,10,40),new THREE.MeshStandardMaterial({color:'#d9dde6',metalness:0.85,roughness:0.25})),hero.position.x,3,hero.position.z); ring.rotation.x=Math.PI/2; ring.visible=false; }
    if(a.fx==='pour'&&hero){ termoP=put(s,new THREE.Group(),0,0,0); const tm=bTool('termo'); tm.scale.setScalar(1.3); tm.position.set(0,-0.82*1.3,0); termoP.add(tm); termoP.visible=false; } });
  const rr=(k,j)=>{ const x=Math.sin(k*127.1+j*311.7)*43758.5453; return x-Math.floor(x); };
  const heroTopW=()=>{ if(!hero) return V(0,1,0.3); return V(hero.position.x,hero.position.y+(hero.userData.cutH||0.8)*hero.scale.y,hero.position.z); };
  if(!p.stunt&&ppl.length>1){ let moved=false; for(let it=0;it<6;it++){ let any=false; for(let a=0;a<ppl.length;a++) for(let b=a+1;b<ppl.length;b++){ const A=ppl[a].g.position, B=ppl[b].g.position, dx=B.x-A.x, dz=B.z-A.z, d=Math.hypot(dx,dz); if(d<0.85){ const push=(0.85-d)/2+0.01, sx=dx===0?(b>a?1:-1):Math.sign(dx); A.x-=sx*push; B.x+=sx*push; any=true; moved=true; } } if(!any) break; } if(moved) p._spread=true; }
  const pplBase=ppl.map(P=>({x:P.g.position.x,z:P.g.position.z,ry:P.g.rotation.y,pose:P.pose,face:P.baseFace})); const hero0=hero?hero.position.clone():null; let carrier=null;
  // ---- POV (p.cam 'pov1'): the camera is "vos" at eye height, own hands in the lower frame; the people look into the lens and hand things to the camera
  // p.pov {act: hold|drink|blow|receive|give|shock|walk|phone|look, holds, holdsL, from, to, at, burn, shirt, skin}
  const POVX=p.cam==='pov1'?(()=>{ const o=p.pov||{}; const n=ppl.length; const skinM=toy(o.skin||'#f2cba6',0.55), slM=toy(o.shirt||'#f4f1ea',0.8), cuffM=toy(o.cuff||'#d9d2c3',0.8);
    let cx=0, hy=1.3; s.updateMatrixWorld(true); if(n){ cx=ppl.reduce((a,P)=>a+P.g.position.x,0)/n; hy=ppl.reduce((a,P)=>a+P.head.getWorldPosition(new THREE.Vector3()).y,0)/n; }
    const zf=n?Math.max(...ppl.map(P=>P.g.position.z)):0.2, eye0=V(cx,hy+0.04,zf+(n>2?2.6:2.15)), look0=V(cx,hy-0.12,zf);
    ppl.forEach((P,i)=>{ if((p.people[i]||{}).ry==null){ P.g.rotation.y=Math.atan2(eye0.x-P.g.position.x,eye0.z-P.g.position.z); pplBase[i].ry=P.g.rotation.y; } });
    const C=new THREE.PerspectiveCamera(); // a camera object: lookAt points its -z at the target like the real camera
    const arm=()=>{ const g=put(s,new THREE.Group(),0,0,0); const sl=mesh(new THREE.CylinderGeometry(0.03,0.042,1,18),slM,false,false); const cf=mesh(new THREE.CylinderGeometry(0.033,0.033,0.03,18),cuffM,false,false); const h=mesh(new THREE.SphereGeometry(0.034,22,18),skinM,false,false); const th=mesh(new THREE.SphereGeometry(0.015,14,12),skinM,false,false); g.add(sl,cf,h,th); const hold=new THREE.Group(); g.add(hold); return {g,sl,cf,h,th,hold}; };
    const AR=arm(), AL=arm();
    const mk=k=>{ if(!k) return null; const ob=k==='mate'?bGourd('mate'):bTool(k); ob.scale.setScalar(k==='mate'?0.15:k==='celular'?0.3:0.18); ob.position.set(-0.032,k==='mate'?-0.035:-0.05,-0.012); if(k==='celular') ob.rotation.x=0.25; return ob; };
    const sc=Math.min(1,(p.dur||3)/2.6), act=o.act||'hold', at=(o.at??1.25)*sc; let held=mk(o.holds||(act==='drink'||act==='blow'||act==='give'?'mate':null)); if(held) AR.hold.add(held); const heldL=mk(o.holdsL); if(heldL) AL.hold.add(heldL);
    let given=null; const RR=V(0.115,-0.2,-0.5), SR=V(0.34,-0.6,-0.12), RL=V(-0.13,-0.23,-0.5), SL=V(-0.36,-0.6,-0.12), RLo=V(-0.2,-0.52,-0.42), RRo=V(0.2,-0.5,-0.42), Q=V(0.04,-0.27,-0.66);
    const place=(A,hl,sh,tilt)=>{ const hw=C.localToWorld(hl.clone()), sw=C.localToWorld(sh.clone()); const d=hw.clone().sub(sw), L=d.length(); d.normalize(); const end=sw.clone().addScaledVector(d,L-0.04);
      A.sl.position.copy(sw.clone().lerp(end,0.5)); A.sl.scale.set(1,L-0.04,1); A.sl.quaternion.setFromUnitVectors(V(0,1,0),d); A.cf.position.copy(end); A.cf.quaternion.copy(A.sl.quaternion); A.h.position.copy(hw); A.h.scale.set(1,0.92,1.08);
      A.th.position.copy(C.localToWorld(hl.clone().add(V(-Math.sign(hl.x||1)*0.028,0.014,-0.012)))); A.hold.position.copy(hw); A.hold.quaternion.copy(C.quaternion); A.hold.rotateX(tilt||0); };
    const api={ pos:eye0.clone(), look:look0.clone(), shake:0, flash:0,
      tip(){ const ob=held||given; return ob?ob.getWorldPosition(new THREE.Vector3()).add(V(0,0.12,0)):C.localToWorld(V(0,-0.1,-0.5)); },
      frame(t,u){ const e=ease(u); let pos=eye0.clone(), look=look0.clone(); pos.x+=Math.sin(t*1.1)*0.012+Math.sin(t*2.7)*0.004; pos.y+=Math.sin(t*1.7)*0.009; look.x+=Math.sin(t*0.8)*0.025; pos.z+=lerp(0.18,0,e); // breathing handheld + a slow step in
        let hr=RR.clone(), hl=heldL?RL.clone():RLo.clone(), tilt=0, showR=!!held||['receive','give','phone','hold'].includes(act); api.flash=0;
        if(act==='walk'){ const k=ease(clamp(t/1.3)); pos.z+=lerp(1.5,0,k); pos.y+=Math.abs(Math.sin(t*8))*0.03*(1-k); }
        let drinkK=0, sip=0;
        if(act==='blow'){ const k=ease(clamp((t-0.3*sc)/(0.55*sc))); hr.lerp(V(0.02,-0.17,-0.42),k); tilt=0.35*k; }
        if(act==='drink'){ const D=p.dur||3; const up=ease(clamp((t-0.25*sc)/(0.5*sc))); const down=o.burn?ease(clamp((t-sc)/0.3)):ease(clamp((t-(D-0.35))/0.3)); drinkK=up*(1-down);
          hr.lerp(V(0.02,-0.2,-0.32),drinkK); look.y-=0.04*drinkK; if(t>0.75*sc&&!o.burn) sip=Math.max(0,Math.sin((t-0.75*sc)*10))*0.012*drinkK; // short pulls on the bombilla
          if(o.burn&&t>=sc){ const d=t-sc, env=Math.max(0,1-d/0.9); pos.x+=Math.sin(t*61)*0.035*env; pos.y+=Math.sin(t*47)*0.02*env; api.flash=env; } }
        if(act==='shock'&&t>=0.45){ const d=t-0.45, env=Math.max(0,1-d/0.5); pos.z+=Math.sin(Math.min(1,d/0.25)*Math.PI)*0.22; pos.y+=Math.sin(t*40)*0.015*env; }
        const F=ppl[o.from], G=ppl[o.to];
        if(act==='receive'){ const k1=ease(clamp((t-(at-0.55))/0.5)), k2=ease(clamp((t-at)/0.5)); hr=RRo.clone().lerp(Q,k1).lerp(RR,k2); if(F) look.lerp(V(F.g.position.x,hy-0.05,F.g.position.z),0.25*clamp((t-0.2)/0.8)); }
        if(act==='give'){ const k1=ease(clamp((t-(at-0.6))/0.55)), k2=ease(clamp((t-at)/0.45)); hr=RR.clone().lerp(Q,k1).lerp(RRo,k2); if(G) look.lerp(V(G.g.position.x,hy-0.05,G.g.position.z),0.25*clamp((t-0.2)/0.8)); if(t>=at+0.4) showR=false; }
        if(act==='phone') hr=V(0.03,-0.13,-0.42);
        if(act==='look') showR=!!held;
        api.pos=pos; api.look=look; C.position.copy(pos); C.lookAt(look); C.updateMatrixWorld(true);
        AR.g.visible=showR; place(AR,hr,SR,tilt);
        // drinking: the mate turns so its bombilla points at the mouth (just below the lens) and moves until the tip is in the mouth
        if(drinkK>0.001&&held){ const mouth=C.localToWorld(V(0.005,-0.078,-0.15+sip)); /* the mouth sits just under the lens: the bombilla leaves the frame at the bottom edge, the mate stays in view */ const qRest=AR.hold.quaternion.clone(); const aim=(()=>{ const up=mouth.clone().sub(AR.hold.position).normalize(); return new THREE.Quaternion().setFromUnitVectors(V(0,1,0),up); })();
          const qq=qRest.clone().slerp(aim,drinkK*0.85); AR.hold.quaternion.copy(qq); AR.hold.updateMatrixWorld(true); const tipO=held.userData&&held.userData.tip;
          if(tipO){ const tw=tipO.getWorldPosition(new THREE.Vector3()); const np=AR.hold.position.clone().add(mouth.clone().sub(tw).multiplyScalar(drinkK)); place(AR,C.worldToLocal(np.clone()),SR,0); AR.hold.quaternion.copy(qq); } }
        const lrec=act==='receive'&&!heldL; AL.g.visible=!!heldL||lrec; place(AL,lrec?RLo.clone().lerp(V(-0.08,-0.3,-0.6),ease(clamp((t-(at-0.5))/0.5))*(1-ease(clamp((t-at)/0.5)))):hl,SL,0);
        // the giver walks up to the lens and reaches out; the receiver comes to take it
        const W0=C.localToWorld(V(0.12,0,-1.7)); W0.y=0; const W1=C.localToWorld(V(0.04,0,-1.7)); W1.y=0;
        const walkTo=(P,i,Wt)=>{ const B=pplBase[i]; const k=ease(clamp((t-0.15)/Math.max(0.3,at-0.75))); P.g.position.x=lerp(B.x,Wt.x,k); P.g.position.z=lerp(B.z,Wt.z,k); P.g.rotation.y=Math.atan2(pos.x-P.g.position.x,pos.z-P.g.position.z);
          if(k>0&&k<0.85) P.pose='walk'; else if(k>=0.85&&t<at+0.4) P.pose='present'; else if(t>=at+0.4&&P.pose!=='laugh'&&P.pose!=='cheer') P.pose='idle'; if(t>=at-0.6&&t<at+0.25) P.ik[1]=C.localToWorld(Q.clone().add(V(0.02,0.03,0.02))); };
        if(act==='receive'&&F){ walkTo(F,o.from,W0); if(t>=at){ if(F.held){ F.held.parent.remove(F.held); F.held=null; } if(!held){ held=mk(o.holds||'mate'); AR.hold.add(held); } } else if(held&&!o.holds){ AR.hold.remove(held); held=null; } }
        if(act==='give'&&G){ walkTo(G,o.to,W1); if(t>=at){ if(held){ AR.hold.remove(held); held=null; } if(!given){ given=bGourd('mate'); given.scale.setScalar(0.37); given.position.set(0,-0.14,0.06); G.attach(given); } } } },
      overlay(c,u,t){ if(api.flash>0.01){ const g=c.createRadialGradient(W/2,H*0.55,H*0.18,W/2,H*0.55,H*0.75); g.addColorStop(0,'rgba(255,90,40,0)'); g.addColorStop(1,'rgba(200,40,20,'+(0.3*api.flash)+')'); c.fillStyle=g; c.fillRect(0,0,W,H); } } };
    return api; })():null;
  const applyActs=(t,u)=>{ carrier=null; if(hero){ hero.position.copy(hero0); hero.rotation.x=0; acts.forEach(a=>{ if(a.slide){ const k=clamp((t-a.slide[2])/(a.slide[3]-a.slide[2])); hero.position.x=lerp(a.slide[0],a.slide[1],a.ease==='in'?k*k:ease(k)); if(k>0&&k<1){ hero.position.y=hero0.y+Math.abs(Math.sin(t*22))*0.03; hero.rotation.x=Math.sin(t*17)*0.04; } } }); }
    ppl.forEach((P,i)=>{ const B=pplBase[i]; P.g.position.x=B.x; P.g.position.z=B.z; P.g.rotation.y=B.ry; P.g.rotation.x=0; P.g.rotation.z=0; P.g.position.y=P.y0||0; let pose=B.pose, face=B.face;
      acts.filter(a=>a.who===i).sort((a,b)=>(a.at??a.t0??0)-(b.at??b.t0??0)).forEach(a=>{
        if(a.walk){ const t0=a.t0??0, t1=a.t1??1; if(t>=t0){ const k=clamp((t-t0)/(t1-t0)); P.g.position.x=lerp(a.walk[0],a.walk[1],a.run?k:ease(k)); B.x2=a.walk[1]; if(k<1){ pose=a.run?'run':'walk'; P.g.rotation.y=Math.sign(a.walk[1]-a.walk[0])*1.35; } else { pose=a.then||'idle'; P.g.rotation.y=a.ry??B.ry; } } }
        if(a.pose&&t>=(a.at??0)){ pose=a.pose; if(a.face) face=a.face; }
        if(a.face&&!a.pose&&t>=(a.at??0)) face=a.face;
        if(a.fall!=null&&t>=a.fall){ // stumble (arms wave, a little lean forward), then gravity (accelerating), impact with a bounce, lying flat
          const d=t-a.fall, A0=0.16, T1=0.38, y0=P.y0||0; if(d<A0){ const w=d/A0; P.g.rotation.x=0.16*Math.sin(w*Math.PI); P.g.rotation.z=Math.sin(w*Math.PI*3)*0.06; pose='fall'; face='scared'; }
          else { const k=clamp((d-A0)/T1), kk=k*k; let bo=0; const e=d-A0-T1; if(k>=1) bo=Math.exp(-e*8)*Math.sin(e*26)*0.2; P.g.rotation.x=-1.52*kk+bo; P.g.rotation.z=(1-k)*0.12; P.g.position.y=y0*(1-kk)+0.17*kk+(k>=1?Math.max(0,bo)*0.4:0)-(k<1?Math.sin(k*Math.PI)*0.05:0);
            P._lieT=k>=1?e:-1; pose=k<1?'fall':'lie'; face=k<1?'scared':(e<0.5?'pain':'dizzy'); } }
        if(a.hop!=null&&t>=a.hop&&t<a.hop+0.45){ P.g.position.y=Math.sin((t-a.hop)/0.45*Math.PI)*0.35; }
        if(a.ride&&hero&&!(a.launch!=null&&t>=a.launch)&&t>=(a.at??0)){ P.g.position.set(hero.position.x+(a.dx||0),hero.position.y+(a.rideY??0.35),hero.position.z+(a.dz||0)); P.g.rotation.y=a.ry??B.ry; pose=a.pose||'cheer'; if(a.face) face=a.face; }
        if(a.launch!=null&&t>=a.launch){ const d=t-a.launch, T1=a.dur||0.9, k=clamp(d/T1); const sx=hero&&a.ride?hero.position.x:B.x, sy=a.ride?(a.rideY??0.35)+(hero?hero.position.y:0):0, sz=hero&&a.ride?hero.position.z:B.z; const to=a.to||[sx+2.5,sz];
          if(a._s==null){ a._s=[sx,sy,sz]; } const S0=a._s; P.g.position.set(lerp(S0[0],to[0],k),lerp(S0[1],0.12,k)+Math.sin(k*Math.PI)*(a.h||1.8),lerp(S0[2],to[1],k)); P.g.rotation.x=-k*(Math.PI*2*(a.spins??1)+1.45); P.g.rotation.z=Math.sin(k*Math.PI)*0.4;
          if(k<1){ pose='fall'; face='scared'; } else { P.g.rotation.x=-1.45; P.g.position.y=0.12+Math.max(0,Math.sin((d-T1)*16)*0.08*Math.max(0,1-(d-T1)*3)); pose='shock'; face=a.land||'dizzy'; } }
        if(a.carry&&hero&&t>=a.carry[0]&&t<a.carry[1]){ carrier=P; if(pose!=='walk'&&pose!=='run') pose='carry'; } });
      if(P.pose!==pose) P.pose=pose; if(P._face!==face){ P._face=face; P.baseFace=face; P.setFace(face); } });
    // give: the giver steps to the receiver, both reach out, the thing changes hands at "at"; look: a figure turns to another
    acts.forEach(a=>{ if(a.tilt&&ppl[a.who]&&ppl[a.who].held){ const k=easeOut(clamp((t-a.tilt[0])/Math.max(0.05,a.tilt[1]-a.tilt[0]))); ppl[a.who].held.rotation.z=(a.ang??2.6)*k; }
      if(a.pound&&hero&&hero.userData.pestle){ hero.userData.pestle.position.y=0.38+Math.abs(Math.sin(t*9))*0.12*(t>=a.pound[0]&&t<a.pound[1]?1:0); }
      if(a.look&&t>=(a.at??0)){ const P=ppl[a.look[0]], Q=ppl[a.look[1]]; if(P&&Q){ const k=easeOut(clamp((t-(a.at??0))/0.25)); P.g.rotation.y=lerp(P.g.rotation.y,Math.sign(Q.g.position.x-P.g.position.x)*0.95,k); } }
      if(!a.give) return; const F=ppl[a.give[0]], G=ppl[a.give[1]]; if(!F||!G) return; if(a._ob===undefined) a._ob=F.held||null; const at=a.at??0.5, d0=at-(a.dur??0.9);
      const bx=pplBase[a.give[0]].x, gx=pplBase[a.give[1]].x, dir=Math.sign(gx-bx)||1, k=clamp((t-d0)/(at-d0));
      if(t>=d0){ F.g.position.x=lerp(bx,gx-dir*0.92,easeOut(k)); const kt=easeOut(clamp((t-d0)/0.3)); F.g.rotation.y=lerp(pplBase[a.give[0]].ry,dir*1.15,kt); G.g.rotation.y=lerp(pplBase[a.give[1]].ry,-dir*1.15,kt); F.pose=k<0.6?'walk':'present'; if(t>=at+0.35) F.pose='idle'; }
      if(t>=d0+(at-d0)*0.45&&t<at+0.35){ const mid=F.g.position.clone().lerp(G.g.position,0.5); mid.y=0.86; mid.z+=0.12; if(t<at) F.ik[1]=mid.clone(); G.ik[1]=mid.clone(); }
      const ob=a._ob; if(ob){ const owner=t>=at?G:F, other=owner===F?G:F; if(ob.parent!==owner.arms[1].hand){ if(other.held===ob) other.held=null; owner.attach(ob); } } });
    if(hero&&carrier){ const ry=carrier.g.rotation.y, sc2=carrier.sc||1; hero.position.set(carrier.g.position.x+Math.sin(ry)*0.4*sc2,carrier.g.position.y+0.62*sc2,carrier.g.position.z+Math.cos(ry)*0.4*sc2); hero.rotation.y=ry;
      const hs=hero.scale.x, c=hero.position.clone().add(V(0,0.3*hs,0)), right=V(Math.cos(ry),0,-Math.sin(ry)), r=0.34*hs+0.05; carrier.ik[0]=c.clone().addScaledVector(right,-r); carrier.ik[1]=c.clone().addScaledVector(right,r); }
    if(hero){ let sc=heroBase; acts.forEach(a=>{ if(a.grow){ const k=clamp((t-a.grow[0])/(a.grow[1]-a.grow[0])); sc=heroBase*lerp(0.12,1,easeOutBack(k)); }
        if(a.color&&hero.userData.mat){ const k=clamp((t-a.color[2])/(a.color[3]-a.color[2])); hero.userData.mat.color.set(a.color[0]).lerp(new THREE.Color(a.color[1]),k); }
        if(a.shake&&t>=a.shake[0]&&t<a.shake[1]) hero.rotation.z=Math.sin(t*45)*0.09; else if(a.shake) hero.rotation.z=0;
        if(a.capoff!=null&&hero.userData.cap){ const c=hero.userData.cap, d=Math.max(0,t-a.capoff), ch=hero.userData.cutH; if(d>0){ c.position.set(d*1.6,ch+d*2.6-4.9*d*d,d*0.6); c.rotation.z=-d*7; } else { c.position.set(0,ch,0); c.rotation.z=0; } }
        if(a.fill&&hero.userData.yerba){ const k=clamp((t-a.fill[0])/(a.fill[1]-a.fill[0])); hero.userData.yerba.scale.set(Math.max(0.01,k),0.55*Math.max(0.01,k),Math.max(0.01,k)); }
        if(a.insert&&hero.userData.bomb){ const k=easeOut(clamp((t-a.insert[0])/(a.insert[1]-a.insert[0]))); hero.userData.bomb.forEach((b,j)=>{ if(b.userData.y0==null) b.userData.y0=b.position.y; b.position.y=b.userData.y0+(1-k)*0.9; b.visible=t>=a.insert[0]-0.05; }); } });
      hero.scale.setScalar(sc); }
    if(ring){ const a=acts.find(x=>x.obj==='ring'); const k=clamp((t-a.drop[0])/(a.drop[1]-a.drop[0])); ring.visible=t>=a.drop[0]; const top=heroTopW(); const bounce=k<1?0:Math.abs(Math.sin((t-a.drop[1])*14))*Math.max(0,0.06-(t-a.drop[1])*0.12); ring.position.y=lerp(top.y+1.6,top.y,k*k)+bounce; ring.rotation.z=(1-k)*3; }
    fxs.forEach(({a,ms,ai})=>{ const n=ms.length; const t0=a.at??a.t0??0, t1=a.t1??(t0+0.01); let origin;
      if(a.pos) origin=V(...a.pos); else if(a.from==='hand'&&ppl[a.who||0]) origin=ppl[a.who||0].arms[1].hand.getWorldPosition(new THREE.Vector3()).add(V(0,0.08,0.05)); else if(a.from==='mouth'&&ppl[a.who||0]) origin=ppl[a.who||0].mouthAt(); else if(a.from==='feet'&&ppl[a.who||0]) origin=ppl[a.who||0].g.position.clone().add(V(0,0.05,0)); else if(a.from==='head'&&ppl[a.who||0]) origin=ppl[a.who||0].head.getWorldPosition(new THREE.Vector3()).add(V(0,0.42*(ppl[a.who||0].sc||1),0)); else if(a.from==='bottom'&&hero) origin=V(hero.position.x,hero.position.y+0.05,hero.position.z+0.1); else if(a.from==='pov'&&POVX) origin=POVX.tip(); else origin=heroTopW();
      ms.forEach((m,k)=>{ const r1=rr(k,ai+1), r2=rr(k,ai+7), r3=rr(k,ai+13); let st=t0, life=0.8; if(['seeds','leak','confetti','steam'].includes(a.fx)) st=t0+(k/n)*Math.max(0.01,t1-t0); const d=t-st; m.visible=false;
        if(a.fx==='pour'&&a.who!=null&&ppl[a.who]&&hero) return;
        if(a.fx==='pour'){ if(t>=t0&&t<t1&&termoP){ const top=heroTopW(); const spout=top.clone().add(V(0.05,0.32,0)); termoP.visible=true; termoP.position.copy(spout); termoP.rotation.z=lerp(0.2,1.05,easeOut(clamp((t-t0)/0.3))); const len=spout.y-top.y; m.visible=t>t0+0.3; m.position.set((spout.x+top.x)/2,(spout.y+top.y)/2,top.z); m.scale.set(1,len,1); } else if(termoP&&(t<t0||t>=t1)) termoP.visible=false; return; }
        if(d<0) return;
        if(a.fx==='dust'){ life=0.55; if(d>life) return; const an=k/n*Math.PI*2, q=easeOut(d/life); m.visible=true; m.position.copy(origin).add(V(Math.cos(an)*q*0.55,0.04+q*0.22*r1,Math.sin(an)*q*0.4)); m.scale.setScalar(0.8+q*1.4); m.material.opacity=0.65*(1-d/life); }
        if(a.fx==='seeds'||a.fx==='shards'){ life=1.1; if(d>life) return; m.visible=true; m.position.copy(origin).add(V((r1-0.5)*2.2*d,(2.6+r2)*d-4.9*d*d,(r3-0.3)*1.2*d)); m.rotation.set(d*9,d*7,0); }
        if(a.fx==='spit'){ life=0.6; if(d>life) return; m.visible=true; m.position.copy(origin).add(V((r1-0.5)*0.9*d,(0.4+r2*0.5)*d-3*d*d,(1.6+r3*1.2)*d)); }
        if(a.fx==='leak'){ life=0.45; if(d>life) return; m.visible=true; m.position.copy(origin).add(V((r1-0.5)*0.05,-0.6*d-4.9*d*d,0)); }
        if(a.fx==='stars'){ life=0.7; if(d>life) return; const an=k/n*Math.PI*2+d*3; m.visible=true; m.position.copy(origin).add(V(Math.cos(an)*(0.15+d*0.6),Math.sin(an)*(0.15+d*0.6)*0.6+0.1,0.15)); m.rotation.set(d*8,d*6,0); m.scale.setScalar(1-d/life*0.6); }
        if(a.fx==='hearts'){ life=1.3; if(d>life) return; m.visible=true; m.position.copy(origin).add(V((k-n/2)*0.12+Math.sin(d*6+k)*0.05,d*0.7,0.1)); m.scale.set(1,0.85,0.5); }
        if(a.fx==='confetti'){ life=1.6; if(d>life) return; m.visible=true; m.position.copy(origin).add(V((r1-0.5)*2.6+Math.sin(d*5+k)*0.15,1.6-d*1.3,(r2-0.5)*1.2)); m.rotation.set(d*8+k,d*6,d*4); }
        if(a.fx==='steam'){ life=1.4; if(d>life) return; m.visible=true; const pv=a.from==='pov'; m.position.copy(origin).add(V(Math.sin(d*3+k)*(pv?0.02:0.05),d*(pv?0.22:0.45),pv?-d*0.25:0)); m.scale.setScalar(pv?0.1+d*0.22:0.5+d*1.2); m.material.opacity=(pv?0.35:0.6)*(1-d/life); }
        if(a.fx==='splash'){ life=0.6; if(d>life) return; const an=k/n*Math.PI*2; m.visible=true; m.position.copy(origin).add(V(Math.cos(an)*d*0.7,(1.6+r1)*d-4.9*d*d,Math.sin(an)*d*0.7)); } }); });
    fxs.forEach(({ms})=>ms.forEach(m=>{ if(m.geometry.type==='PlaneGeometry') m.quaternion.copy(cam.quaternion); }));
    const tl2=acts.find(a=>a.timelapse); if(tl2){ const k=clamp((t-tl2.timelapse[0])/(tl2.timelapse[1]-tl2.timelapse[0])); const an=-1.2+k*Math.PI*2*(tl2.turns||1); k2.position.set(Math.cos(an)*12,9+Math.sin(an*0.5)*2,Math.sin(an)*12); if(s.userData.dome) s.userData.dome.rotation.y=k*2.5; } };
  const k2=k;
  const pourAfter=(t)=>{ fxs.forEach(({a,ms,ai})=>{ if(a.fx!=='pour'||a.who==null||!ppl[a.who]||!hero) return; const m=ms[0]; const t0=a.t0??0, t1=a.t1??1; const P=ppl[a.who];
      if(!P._termo){ const tm=bTool('termo'); tm.scale.setScalar(0.8); const grip=new THREE.Group(); tm.position.set(0,-0.38,0); grip.add(tm); P.attach(grip); P._termo=grip; P._tm=tm; }
      const on=t>=t0-0.45&&t<t1+0.3; P._termo.visible=on; if(!on){ m.visible=false; return; } const kk=easeOut(clamp((t-t0+0.45)/0.45)); const side=Math.sign(P.g.position.x-hero.position.x)||1; const A=P.arms[1];
      // stand beside the mate, turned to it; the arm reaches forward, the termo tilts with the spout towards the mate
      P.g.position.set(lerp(P.g.position.x,hero.position.x+side*0.62,kk),0,lerp(P.g.position.z,hero.position.z-0.05,kk)); P.g.rotation.y=lerp(P.g.rotation.y,-side*1.3,kk);
      // the hand holds the termo; the arm (IK) brings the hand so far that the spout sits just over the mate
      const top=heroTopW(); const want=top.clone().add(V(side*0.035,0.06,0)); const tilt=lerp(0,0.82,kk)*side;
      const orient=()=>{ P.g.updateMatrixWorld(true); const hq=A.hand.getWorldQuaternion(new THREE.Quaternion()); const tq=new THREE.Quaternion().setFromAxisAngle(V(0,0,1),tilt); P._termo.quaternion.copy(hq.invert().multiply(tq)); P._termo.position.set(0,0,0.04); P.g.updateMatrixWorld(true); };
      A.p.rotation.set(-0.3,0,0); A.el.rotation.x=-0.3; orient(); const rest=A.hand.getWorldPosition(new THREE.Vector3()); const sp0=P._tm.localToWorld(V(0,0.82,0)); const wantK=sp0.clone().lerp(want,kk); const goal=rest.clone().add(wantK.clone().sub(sp0));
      for(let it=0;it<8;it++){ P.ikArm(1,goal); orient(); const err=wantK.clone().sub(P._tm.localToWorld(V(0,0.82,0))); if(err.length()<0.004) break; goal.add(err); }
      A.fing.rotation.x=0.9; P.updateLimbs(); let sp=P._tm.localToWorld(V(0,0.82,0));
      if(t>t0+0.1&&t<t1){ const len=Math.max(0.02,sp.y-top.y); m.visible=true; m.position.set((sp.x+top.x)/2,(sp.y+top.y)/2,(sp.z+top.z)/2); m.scale.set(1,len,1); } else m.visible=false;
    }); };
  const AP=ppl.map(()=>Array.from({length:14},()=>{ const m=mesh(new THREE.SphereGeometry(0.035,8,6),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:0.6,transparent:true,opacity:0.9}),false,false); m.visible=false; s.add(m); return m; }));
  const amb=[]; for(let i=0;i<46;i++){ const m=mesh(new THREE.SphereGeometry(0.011,6,4),new THREE.MeshBasicMaterial({color:'#fff6c8',transparent:true,opacity:0.85}),false,false); s.add(m); amb.push(m); }
  const leaves=[]; for(let i=0;i<9;i++){ const m=mesh(new THREE.PlaneGeometry(0.09,0.05),new THREE.MeshStandardMaterial({color:i%2?'#7a915a':'#b8c070',side:THREE.DoubleSide}),false,false); s.add(m); leaves.push(m); }
  const flies=[]; for(let i=0;i<2;i++){ const b=new THREE.Group(); for(const sd of [-1,1]){ const w=mesh(new THREE.CircleGeometry(0.05,10),new THREE.MeshStandardMaterial({color:i?'#ffd84a':'#ff8a3a',side:THREE.DoubleSide}),false,false); w.position.x=sd*0.045; b.add(w); } s.add(b); b.visible=AMBIENT; flies.push(b); }
  const autoFx=(t)=>{ const cp=cam.position; [...amb,...leaves].forEach(m=>m.visible=false); flies.forEach(b=>b.visible=false); if(false) amb.forEach((m,i)=>{ const r1=rr(i,91),r2=rr(i,92),r3=rr(i,93); m.position.set(cp.x+(r1-0.5)*4+Math.sin(t*0.6+i)*0.3,0.3+r2*2.6+Math.sin(t*0.8+i*1.3)*0.15,cp.z-1.4-r3*4.5); m.material.opacity=0.5+0.4*Math.sin(t*3+i); });
    if(false) leaves.forEach((m,i)=>{ const ph=((t*0.25+rr(i,61))%1); m.position.set(cp.x+(rr(i,62)-0.5)*4+Math.sin(ph*12+i)*0.4,3.2-ph*3.3,cp.z-1.8-rr(i,63)*3); m.rotation.set(ph*9+i,ph*7,ph*5); });
    if(false) flies.forEach((b,i)=>{ const a=t*(0.9+i*0.3)+i*2; b.position.set(focusP.x+Math.cos(a)*(1.2+i*0.4),0.9+Math.sin(a*2.3)*0.25+i*0.3,focusP.z+Math.sin(a)*0.8-0.3); b.rotation.y=-a; b.children.forEach((w,j)=>{ w.rotation.y=(j?1:-1)*(0.3+Math.abs(Math.sin(t*28))*1.1); }); });
    ppl.forEach((P,i)=>{ const ms=AP[i]; ms.forEach(m=>m.visible=false); const f=P.face, ps=P.pose; const hd=P.g.position.clone().add(V(0,1.95*(P.sc||1)+P.g.position.y,0)); const ft=P.g.position.clone().add(V(0,0.04,0.05)); let n=0; const put2=(pos,col,sc2,op)=>{ if(n>=ms.length) return; const m=ms[n++]; m.visible=true; m.position.copy(pos); m.scale.setScalar(sc2); m.material.color.set(col); m.material.opacity=op; };
      if(f==='angry'||f==='outraged') for(let k=0;k<2;k++){ const ph=(t*1.1+k/2)%1; put2(hd.clone().add(V((k%2?0.2:-0.2)+Math.sin(ph*6)*0.03,ph*0.4,0)),'#e8e8ec',0.8+ph*1.6,0.45*(1-ph)); }
      if((f==='shock'||f==='surprised'||f==='scream')&&t<0.9) for(let k=0;k<6;k++){ const an=k/6*Math.PI*2+t*4, r=0.3+t*0.5; put2(hd.clone().add(V(Math.cos(an)*r,Math.sin(an)*r*0.5-0.1,0.1)),'#ffd84a',0.9,1-t/0.9); }
      if(f==='love') for(let k=0;k<4;k++){ const ph=(t*0.6+k/4)%1; put2(hd.clone().add(V((k-1.5)*0.15+Math.sin(ph*7+k)*0.05,ph*0.6-0.1,0.15)),'#ff4a6a',1.3,1-ph); }
      if(f==='laugh'||ps==='cheer') for(let k=0;k<5;k++){ const ph=(t*1.1+k/5)%1, an=k*1.3; put2(hd.clone().add(V(Math.cos(an)*0.38,Math.sin(an)*0.2+ph*0.25-0.15,0.12)),'#fff3a0',0.6*(1-ph)+0.2,1-ph); }
      if(ps==='run'||ps==='walk') for(let k=0;k<5;k++){ const ph=(t*(ps==='run'?2.8:1.8)+k/5)%1; put2(ft.clone().add(V(-Math.sin(P.g.rotation.y)*ph*0.4,ph*0.18,-Math.cos(P.g.rotation.y)*ph*0.1)),'#e2d2b0',1+ph*2.5,0.7*(1-ph)); }
      if(ps==='saw'&&hero) for(let k=0;k<7;k++){ const ph=(t*1.6+k/7)%1; const tp=heroTopW(); put2(tp.clone().add(V((rr(k,41)-0.5)*0.6*ph,0.05+ph*0.3-ph*ph*0.6,0.1+ph*0.2)),'#f0dca8',0.6,1-ph*0.5); }
      if(false&&ps==='drink'&&P.held) for(let k=0;k<3;k++){ const ph=(t*0.9+k/3)%1; const mp=P.held.getWorldPosition(new THREE.Vector3()); put2(mp.add(V(Math.sin(ph*6+k)*0.03,0.2+ph*0.3,0)),'#ffffff',0.8+ph*1.6,0.55*(1-ph)); } }); };
  // camera: target = the object, a face or the middle
  const tgtObj=V(0,heroTop-0.25,0.3), face=i=>{ const P=ppl[i]; return P?V(P.g.position.x,1.55*(P.sc||1),P.g.position.z):tgtObj; };
  const focusP=p.focus==='face'||p.cam==='face'?face(p.who||0):p.stage?tgtObj:ppl.length?V(0,1.2,0.2):V(0,1,0);
  const cues=[]; if(['drone','whip','crash','orbit'].includes(p.cam)) cues.push({u:0.02,type:'whoosh'}); if(p.cam==='crash') cues.push({u:0.6,type:'swish'}); const D=p.dur||3, cu=(tt,type)=>cues.push({u:clamp(tt/D),type});
  acts.forEach(a=>{ if(a.fall!=null){ cu(a.fall+0.54,'boomSoft'); } if(a.capoff!=null){ cu(a.capoff,'hit'); cu(a.capoff+0.02,'crackle'); } if(a.fx==='seeds') cu(a.t0||0,'rustle'); if(a.fx==='pour') cu((a.t0||0)+0.3,'pour'); if(a.obj==='ring') cu(a.drop[1],'clink'); if(a.shake) cu(a.shake[0],'shake'); if(a.fx==='stars') cu(a.at||0,'pop'); if(a.fx==='confetti') cu(a.t0||a.at||0,'popBig'); if(a.fx==='hearts') cu(a.at||0,'sparkle'); if(a.grow) cu(a.grow[0],'rise'); if(a.fx==='spit') cu(a.at||0,'hiss'); if(a.walk&&a.run) cu(a.t0||0,'swish'); if(a.fx==='dust') cu(a.at||0,'snap'); if(a.insert) cu(a.insert[1],'clank'); if(a.fill) cu(a.fill[0],'bag'); if(a.timelapse) cu(a.timelapse[0],'clock'); });
  if(p.board){ const b=p.board, bk=b.kind||'title'; const nb=bk==='cards'?(b.items||[]).length:bk==='checklist'?(b.rows||[]).length:bk==='poll'?(b.options||[]).length:bk==='timeline'?(b.items||[]).length:0; for(let i=0;i<nb;i++) cues.push({u:0.1+i*(0.75/Math.max(1,nb)),type:bk==='checklist'?((b.rows[i].ok)?'ding':'buzz'):'pop'}); }
  const boardOv=p.board?(c,u,t)=>{ const b=p.board; c.fillStyle='rgba(13,22,38,'+(p.dim??0.42)+')'; c.fillRect(0,0,W,H); const bs0=b.scale??E.tl?.style?.boardScale??1, bs=b.kind==='cards'?Math.min(bs0,1.18):b.kind==='timeline'?Math.min(bs0,1):b.kind==='checklist'?Math.min(bs0,1.12):b.kind==='poll'?Math.min(bs0,1.12):bs0; c.save(); c.translate(W/2,H*0.5); c.scale(bs,bs); c.translate(-W/2,-H*0.5); drawBoard(c,b,u,t); c.restore(); }:null;
  return { scene:s, camera:cam, aperture:0.0008, maxblur:0.006, exposure:1.08, keepFaces:true, people:[], _ppl:ppl, overlay:STN&&STN.overlay?(c,u,t)=>{ STN.overlay(c,u*D); }:POVX?(c,u,t)=>{ if(boardOv) boardOv(c,u,t); POVX.overlay(c,u,t); }:boardOv, cues, update(u,t){ const tr=t; if(STN&&STN.freeze!=null&&t>STN.freeze){ t=STN.freeze; u=t/D; } const f=focusP; let pos, look=f.clone(); const e=ease(u), q=easeOut(u);
      clouds.forEach((c,i)=>{ c.position.x+=0.004*(1+i%3); });
      applyActs(t,u); if(POVX) POVX.frame(t,u); if(STN) STN.frame(t,tr); ppl.forEach(P=>P.tick(t,u)); extras.forEach(P=>{ const q=P.ex; if(q.walk){ const span=q.walk[1]-q.walk[0], sp=q.speed||0.7; P.g.position.x=q.walk[0]+((t*sp)%Math.abs(span))*Math.sign(span); } P.tick(t+(q.ph||0),u); }); pourAfter(t); autoFx(t); if(hero&&p.stage.spin) hero.rotation.y=t*0.8;
      if(hero&&hero.userData.cap&&p.stage.pop){ const k=easeOut(clamp(u/0.3)); hero.userData.cap.position.y=0.66+0.15+k*0.4; }
      switch(p.cam){
        case 'drone': pos=V(lerp(-6,-1.5,e),lerp(9,3.2,e),lerp(11,5.2,e)); break;
        case 'push': pos=f.clone().add(V(lerp(0.9,0.35,e),lerp(0.9,0.35,e),lerp(5.2,2.2,q))); break;
        case 'orbit': { const a=lerp(-0.9,0.5,e), r=lerp(3.6,2.8,e); pos=V(f.x+Math.sin(a)*r,f.y+lerp(1.2,0.7,e),f.z+Math.cos(a)*r); break; }
        case 'low': pos=V(f.x+lerp(0.6,-0.4,e),0.7,f.z+lerp(6.4,5.6,e)); look=f.clone().add(V(0,0.45,0)); break;
        case 'face': pos=f.clone().add(V(lerp(0.3,0.08,e),0.05,lerp(2.3,1.75,q))); break;
        case 'whip': { const k2=easeOut(clamp(u/0.25)); pos=V(lerp(6,1.6,k2),1.6,lerp(1.5,4.2,k2)+f.z); break; }
        case 'crash': { const k2=u<0.55?0:easeOut(clamp((u-0.55)/0.12)); pos=f.clone().add(V(0.6-0.4*k2,0.8-0.4*k2,4.6-2.8*k2)); break; }
        case 'diorama': pos=V(lerp(0.15,0,e),lerp(1.95,1.8,e),lerp(5.4,4.8,e)); look=V(0,1.05,0); break;
        case 'follow': { const P=ppl[p.who||0]; const x=P?P.g.position.x:0, z=P?P.g.position.z:0; pos=V(x+1.1,1.25,z+1.9); look=V(x+0.15,1.05,z); break; }
        case 'cutfront': pos=V(lerp(0.3,0,e),lerp(1.6,1.25,e),lerp(6.4,5.2,e)); look=V(0,lerp(-0.2,0.2,e),0.3); break;
        case 'pov': pos=V(0,1.9,1.5); look=tgtObj.clone(); break;
        case 'pov1': pos=POVX.pos.clone(); look=POVX.look.clone(); break;
        case 'chase': { const P=ppl[p.who||0]; const o=hero&&(!P||acts.some(a=>a.ride&&a.who===(p.who||0)))?hero.position:P?P.g.position:V(0,0,0); pos=V(o.x-1.5,1.5,o.z+2.4); look=V(o.x+0.4,1.15,o.z); break; }
        default: pos=V(lerp(-0.5,0.5,e),1.8,6.2); }
      // big objects: the camera steps back with the object size so nobody gets cut (not for face, chase, follow)
      const osz=(p.stage&&p.stage.size)||1; if(osz>1.05&&!['face','chase','follow','pov','pov1'].includes(p.cam)){ const hb=V(0,(osz-1)*0.45,0); look=look.clone().add(hb); pos=look.clone().add(pos.clone().sub(look).multiplyScalar(0.55+osz*0.45)); }
      // people next to the object: look between them so they stay in the frame
      if(p.stage&&ppl.length&&!['face','chase','follow','pov','pov1'].includes(p.cam)&&p.focus!=='face'){ const px=ppl.reduce((a,P)=>a+P.g.position.x,0)/ppl.length; const sh2=V((px-(hero?hero.position.x:0))*0.4,0,0); look.add(sh2); pos.add(sh2); }
      // somebody flies away: the camera turns with the flight and backs off a little
      const fly=acts.find(a=>a.launch!=null&&t>=a.launch&&ppl[a.who]); if(fly&&p.cam!=='face'&&p.cam!=='pov1'){ const k=ease(clamp((t-fly.launch)/0.6)); const pp=ppl[fly.who].g.position; const mid=look.clone().lerp(V(pp.x,Math.max(0.7,pp.y+0.5),pp.z),0.6*k); const sh3=mid.clone().sub(look); look=mid; pos=pos.clone().add(sh3).add(pos.clone().sub(look).normalize().multiplyScalar(1.2*k)); }
      // lens like a phone: 0.5x ultra-wide close to the person (face, low, follow, crash, pov), ~1x for wide shots.
      // The camera moves closer by the same factor, so the subject keeps its size and the background gets wide and curved.
      if(p.lift&&p.cam!=='pov1'){ look=look.clone(); look.y+=p.lift; pos=pos.clone(); pos.y+=p.lift; }
      const LENS={pov1:70,chase:84,face:78,low:82,follow:78,crash:80,pov:90,whip:74,push:68,orbit:62,drone:58,diorama:56,cutfront:58}, fov=p.lens||LENS[p.cam]||62;
      const kd=p.cam==='chase'||p.cam==='follow'||p.cam==='pov1'?1:Math.pow(Math.tan(21*Math.PI/180)/Math.tan(fov/2*Math.PI/180),0.62); const dv=pos.clone().sub(look); pos=look.clone().add(dv.multiplyScalar(kd)); if(pos.y<0.12) pos.y=0.12;
      // groups: the camera centres on all people and backs off until nobody is cut at the sides
      if(ppl.length>1&&!p.stage&&!p.board&&!['face','follow','chase','pov','pov1'].includes(p.cam)&&p.focus!=='face'){ let x0=1e9,x1=-1e9; ppl.forEach(P=>{ x0=Math.min(x0,P.g.position.x); x1=Math.max(x1,P.g.position.x); }); const sh=V((x0+x1)/2-look.x,0,0); look=look.clone().add(sh); pos=pos.clone().add(sh);
        const half=(x1-x0)/2+0.5, hf=Math.atan(Math.tan(fov/2*Math.PI/180)*W/H), need=half/Math.tan(hf), dv2=pos.clone().sub(look), dh=Math.hypot(dv2.x,dv2.z); if(dh<need) pos=look.clone().add(dv2.multiplyScalar(need/dh)); }
      if(cam.fov!==fov){ cam.fov=fov; cam.updateProjectionMatrix(); }
      if(STN){ STN._roll=0; const cv=STN.cam(t,tr); if(cv){ pos=cv.pos; look=cv.look; if(cv.fov&&cam.fov!==cv.fov){ cam.fov=cv.fov; cam.updateProjectionMatrix(); } } }
      if(TPB){ TPB.clouds.forEach((c,i)=>c.position.x=c.userData.x0+t*0.12*(1+i*0.2)); if(TPB.motes) TPB.motes.rotation.y=t*0.02; TPB.ticks.forEach(fn=>fn(t)); }
      if(subte){ tunnel.forEach(l=>{ l.position.x=((l.userData.off*3.1-t*14)%20+30)%20-10; }); pos.y+=Math.sin(t*1.9)*0.012+Math.sin(t*5.3)*0.004; pos.x+=Math.sin(t*1.3)*0.01; if(p.brake!=null&&t>=p.brake){ const d=t-p.brake, kk=Math.exp(-d*5)*Math.sin(d*22)*0.12; pos.x+=kk; look=look.clone(); look.x+=kk*1.4; } }
      if(!STN&&!p.board&&ppl.length&&!['pov1','pov','face','chase'].includes(p.cam)&&p.focus!=='face'){ const TOPY=1-2*(SAFE.top+90)/H; const pts=[]; ppl.forEach(P=>{ const sc0=P.sc||1, gp=P.g.position; pts.push(V(gp.x-0.34*sc0,gp.y+1.0*sc0,gp.z),V(gp.x+0.34*sc0,gp.y+1.0*sc0,gp.z),V(gp.x,gp.y+1.95*sc0,gp.z)); });
        const bad=()=>{ cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld(true); let side=false, top=false; for(let i=0;i<pts.length;i++){ const q=pts[i].clone().project(cam); if(q.z>1) continue; if(i%3!==2&&Math.abs(q.x)>0.95) side=true; if(i%3===2&&q.y>TOPY) top=true; } return side?'edge':top?'subtitle':null; };
        let why=bad(); if(why){ const dv=pos.clone().sub(look); let k=0; while(why&&k<10){ k++; pos=look.clone().add(dv.clone().multiplyScalar(1+0.07*k)); why=bad(); } E.guardNote(why?'3d_unfixed':'3d_backoff',E.curShot?E.tl.shots.indexOf(E.curShot):null); } if(p._spread) E.guardNote('3d_spread',E.curShot?E.tl.shots.indexOf(E.curShot):null); }
      cam.position.copy(pos); cam.lookAt(look); if(STN){ if(STN._roll) cam.rotateZ(STN._roll); cam.updateMatrixWorld(true); STN.after(cam,t,tr); } return cam.position.distanceTo(look); } }; };

// ---- brand colours for everything written on the screen (style.brand:false keeps the old colours) ----
const BRANDC={'#fff':'#f3e9db','#ffffff':'#f3e9db','#fffaf2':'#f3e9db','#fff3e0':'#f3e9db','#fffaf0':'#f3e9db','#ffd84a':'#c8703a','#ffcc00':'#c8703a','#f2c230':'#c8703a','#ffd23f':'#c8703a','#e5483a':'#c8703a','#c96a4b':'#c8703a','#ff3b30':'#c8703a','#d63c2f':'#a8452a',
  '#1b120e':'#1f1e1d','#14100c':'#1f1e1d','#140c1c':'#1f1e1d','#10161f':'#1f1e1d','#14101e':'#1f1e1d','#8a6a55':'#8a6f5a','#2f9e44':'#6f8a4a','#9fe07a':'#d9b48a','#9fd3f2':'#c8703a'};
function brandMap(v){ if(typeof v!=='string') return v; const k=v.toLowerCase().replace(/\s/g,''); if(BRANDC[k]) return BRANDC[k]; if(k.startsWith('rgba(13,22,38,')) return 'rgba(31,30,29,'+k.slice(14); if(k.startsWith('rgba(20,12,40,')) return 'rgba(31,30,29,'+k.slice(14); return v; }
function branded(c,fn){ if(!E.tl||E.tl.style?.brand===false) return fn(); const P=Object.getPrototypeOf(c), dF=Object.getOwnPropertyDescriptor(P,'fillStyle'), dS=Object.getOwnPropertyDescriptor(P,'strokeStyle');
  Object.defineProperty(c,'fillStyle',{configurable:true,get(){ return dF.get.call(c); },set(v){ dF.set.call(c,brandMap(v)); }}); Object.defineProperty(c,'strokeStyle',{configurable:true,get(){ return dS.get.call(c); },set(v){ dS.set.call(c,brandMap(v)); }});
  try{ return fn(); } finally { delete c.fillStyle; delete c.strokeStyle; } }
function drawCaption(T_){ return branded(ctx,()=>drawCaption0(T_)); }
function drawCallouts(T_){ return branded(ctx,()=>drawCallouts0(T_)); }
function drawBoard(c,p,u,t){ return branded(c,()=>drawBoard0(c,p,u,t)); }
function drawLabels(inst,sh,zoomRect,T_){ return branded(ctx,()=>drawLabels0(inst,sh,zoomRect,T_)); }
// ---------------- renderer ----------------
const canvas=document.getElementById('c'); canvas.width=W; canvas.height=H;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true}); renderer.setPixelRatio(1); renderer.setSize(W,H,false);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.toneMapping=THREE.ACESFilmicToneMapping;
const SOFT=(()=>{ try{ const gl=renderer.getContext(); const ext=gl.getExtension('WEBGL_debug_renderer_info'); return /SwiftShader|llvmpipe|Software/i.test(gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)); }catch(e){ return false; } })();
const composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:SOFT?2:4}));
const dummyS=new THREE.Scene(), dummyC=newCam(40);
const renderPass=new RenderPass(dummyS,dummyC), bokeh=new BokehPass(dummyS,dummyC,{focus:3,aperture:0.002,maxblur:0.008});
const bloom=new UnrealBloomPass(new THREE.Vector2(W/2,H/2),0,0.45,0.97); bloom.enabled=false;
// high quality mode (style.hq): ambient occlusion, bloom, colour grade, vignette, film grain
const gtao=new GTAOPass(dummyS,dummyC,W,H); gtao.enabled=false; { const ro=gtao.renderOverride.bind(gtao); gtao.renderOverride=(r,m,rt,cc,ca)=>{ const hid=[]; gtao.scene.traverse(o=>{ if(o.visible&&(o.isSprite||o.isPoints||(o.isMesh&&o.material&&o.material.transparent))){ hid.push(o); o.visible=false; } }); ro(r,m,rt,cc,ca); hid.forEach(o=>o.visible=true); }; } /* sprites and soft effects are not solid: keep them out of the AO normal pass (they showed as dark squares) */ gtao.updateGtaoMaterial({radius:0.45,distanceExponent:1.4,thickness:1.2,scale:1.15,samples:16}); gtao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:16}); gtao.blendIntensity=0.85;
const GradeShader={uniforms:{tDiffuse:{value:null},time:{value:0},vig:{value:0.32},grain:{value:0.028},sat:{value:1.1},warm:{value:0.035},contrast:{value:1.07}},
  vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader:'uniform sampler2D tDiffuse; uniform float time,vig,grain,sat,warm,contrast; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } '+
  'void main(){ vec4 c=texture2D(tDiffuse,vUv); vec3 col=c.rgb; float l=dot(col,vec3(0.299,0.587,0.114)); col=mix(vec3(l),col,sat); col=(col-0.5)*contrast+0.5; col+=vec3(warm,warm*0.35,-warm*0.5)*(1.0-l)*0.8; col+=vec3(-warm*0.2,0.0,warm*0.3)*l*0.5; '+
  ' vec2 d=vUv-0.5; d.x*=0.5625; float v=smoothstep(0.75,0.18,length(d)); col*=mix(1.0-vig,1.0,v); col+=(h(vUv*vec2(1080.0,1920.0)+time)-0.5)*grain; gl_FragColor=vec4(clamp(col,0.0,1.0),c.a); }'};
const grade=new ShaderPass(GradeShader); grade.enabled=false;
// INK + TOON (2026-12-07, studied on the Ricks Clips Shorts): the 3D world and props are cel-shaded (3 flat light bands) with dark ink lines on
// silhouettes and creases. Lines come from a normal+depth pass; the 2D figure cards are masked out (they carry their own outline).
const inkRT=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType}); inkRT.depthTexture=new THREE.DepthTexture(W,H); inkRT.depthTexture.type=THREE.UnsignedIntType;
const inkNormalM=new THREE.MeshNormalMaterial(), inkNormalD=new THREE.MeshNormalMaterial({side:THREE.DoubleSide});
const InkShader={uniforms:{tDiffuse:{value:null},tN:{value:inkRT.texture},tD:{value:inkRT.depthTexture},px:{value:new THREE.Vector2(1/W,1/H)},cn:{value:0.1},cf:{value:100},ink:{value:new THREE.Color('#241814')},wd:{value:4.0}},
  vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader:'uniform sampler2D tDiffuse,tN,tD; uniform vec2 px; uniform float cn,cf,wd; uniform vec3 ink; varying vec2 vUv;'+
  ' float lz(vec2 u){ float d=texture2D(tD,u).x; return cn*cf/(cf-d*(cf-cn)); } bool mk(vec2 u){ return length(texture2D(tN,u).rgb)<0.03; }'+
  ' void main(){ vec4 c=texture2D(tDiffuse,vUv); if(mk(vUv)){ gl_FragColor=c; return; } vec3 n0=texture2D(tN,vUv).rgb; float z0=lz(vUv), en=0.0, ez=0.0, em=0.0;'+
  ' for(int i=0;i<8;i++){ float a=float(i)*0.7853982; vec2 u=vUv+vec2(cos(a),sin(a))*px*wd; if(mk(u)){ em=1.0; continue; } en=max(en,length(texture2D(tN,u).rgb-n0)); ez=max(ez,(lz(u)-z0)/max(z0,0.1)); }'+
  ' float e=max(max(smoothstep(0.35,0.6,en), smoothstep(0.03,0.07,ez)), em); e*=1.0-smoothstep(14.0,60.0,z0);'+
  ' gl_FragColor=vec4(mix(c.rgb,ink,e*0.92),c.a); }'};
const inkPass=new ShaderPass(InkShader); inkPass.enabled=false; inkPass.uniforms.tN.value=inkRT.texture; inkPass.uniforms.tD.value=inkRT.depthTexture; // ShaderPass clones its uniforms: point them back at the real targets
const inkGrad=(()=>{ const d=new Uint8Array([105,105,105,255, 185,185,185,255, 255,255,255,255]); const t=new THREE.DataTexture(d,3,1); t.minFilter=t.magFilter=THREE.NearestFilter; t.needsUpdate=true; return t; })();
const TOONC=new WeakMap();
function toonify(scene){ scene.traverse(o=>{ if(!o.isMesh||!o.material||Array.isArray(o.material)) return; const m=o.material; if(m.userData.fig||m.userData.keep) return; if(!(m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial)) return;
  let t=TOONC.get(m); if(!t){ t=new THREE.MeshToonMaterial({color:m.color,map:m.map,gradientMap:inkGrad,emissive:m.emissive,emissiveMap:m.emissiveMap,emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,side:m.side,depthWrite:m.depthWrite,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,wireframe:m.wireframe,vertexColors:m.vertexColors}); t.userData.src=m; TOONC.set(m,t); }
  t.opacity=m.opacity; t.emissiveIntensity=m.emissiveIntensity; t.visible=m.visible; o.material=t; }); }
const INKM=new WeakMap();
function inkPrepass(inst){ const sc=inst.scene, saved=[]; sc.traverse(o=>{ if(o.isScene) return; if(o.isMesh&&o.material&&!Array.isArray(o.material)){ const m=o.material; saved.push([o,m,o.visible]);
    if(m.userData.fig){ let k=INKM.get(m); if(!k){ k=new THREE.MeshBasicMaterial({color:0x000000,map:m.map,alphaTest:0.5,side:THREE.DoubleSide}); INKM.set(m,k); } o.material=k; }
    else if(m.transparent||m.wireframe||m.userData.noInk) o.visible=false; else o.material=m.side===THREE.DoubleSide?inkNormalD:inkNormalM; }
    else if(o.isSprite||o.isPoints||o.isLine){ saved.push([o,null,o.visible]); o.visible=false; } });
  const bg=sc.background, fog=sc.fog; sc.background=null; sc.fog=null; const cc=renderer.getClearColor(new THREE.Color()), ca=renderer.getClearAlpha(); renderer.setClearColor(0x8080ff,1);
  renderer.setRenderTarget(inkRT); renderer.clear(); renderer.render(sc,inst.camera); renderer.setRenderTarget(null); renderer.setClearColor(cc,ca); sc.background=bg; sc.fog=fog;
  saved.forEach(([o,m,v])=>{ if(m) o.material=m; o.visible=v; }); inkPass.uniforms.cn.value=inst.camera.near; inkPass.uniforms.cf.value=inst.camera.far; }
composer.addPass(renderPass); composer.addPass(inkPass); composer.addPass(gtao); composer.addPass(bokeh); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(grade);
const SEGFACE={excited:'happy',surprised:'surprised',warm:'smile',nostalgic:'smile',proud:'proud',tense:'surprised',funny:'laugh',sad:'sad',angry:'angry',love:'love'};
function applyEmo(inst,sh,u,t){ if(!sh) return; const emo={...(inst.emo||{}),...(sh.emo||{})}; const face=emo.face||(inst.keepFaces?null:SEGFACE[sh.segEmo])||null;
  const who=emo.who; (inst.people||[]).forEach((pp,i)=>{ const hit=who==null||who==='all'||who===i||(Array.isArray(who)&&who.includes(i));
    if(face&&hit) pp.face.set(face); applyAct(pp,hit?emo.act:null,t,u); });
  (inst.mates||[]).forEach(M=>{ if(M.face&&(emo.mateFace||face)) M.face.set(emo.mateFace||face); }); }
function render3D(inst,u,t){ if(inst.no3d){ inst.update(u,t); return; } bokeh.enabled=inst.aperture>0&&inst.maxblur>0; renderPass.scene=bokeh.scene=inst.scene; renderPass.camera=bokeh.camera=inst.camera; bokeh.uniforms.aperture.value=inst.aperture; bokeh.uniforms.maxblur.value=inst.maxblur;
  const f=inst.update(u,t); applyEmo(inst,E.curShot,u,t); bokeh.uniforms.focus.value=f; const hq=!!E.tl?.style?.hq; let bs=inst.scene.userData.bloom||0; bloom.threshold=0.97; if(hq){ bs=Math.max(bs,0.32); bloom.threshold=inst.scene.userData.bloomTh||Math.min(bloom.threshold,inst.scene.userData.bloom?0.97:0.8); } bloom.enabled=bs>0; bloom.strength=bs;
  gtao.enabled=hq&&inst.scene.userData.ao!==false; if(gtao.enabled){ gtao.scene=inst.scene; gtao.camera=inst.camera; } grade.enabled=hq; grade.uniforms.time.value=(t*37.13)%100; renderer.toneMappingExposure=inst.exposure||1; const ink=!!inst.scene.userData.ink; if(ink){ toonify(inst.scene); inkPrepass(inst); } inkPass.enabled=ink; composer.render(); return f; }

// ---------------- composer ----------------
const E={};
// no particles in the air without a reason (asked 2026-11-17, seen again 11-24): butterflies and motes blur into glowing balls; effects on actions stay
const AMBIENT=false;
const SAFE=WIDE?{top:70,bottom:1010,left:120,right:1800}:{top:260,bottom:1460,left:70,right:950}; // text stays inside; pictures may use the whole frame
const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const ctx=cv.getContext('2d');
const easeOutBack=x=>{const c1=2.2,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2);};
function strokeText(txt,x,y,fill,stroke,lw){ if(E.fontSwap){ const o=Math.max(4,Math.round(lw/2.4)); ctx.save(); ctx.shadowBlur=0; ctx.shadowOffsetY=0; ctx.fillStyle=stroke; for(const [dx,dy] of [[-o,0],[o,0],[0,-o],[0,o],[o,o],[-o,-o],[o,-o],[-o,o],[o*1.6,o*1.6]]) ctx.fillText(txt,Math.round(x+dx),Math.round(y+dy)); ctx.fillStyle=fill; ctx.fillText(txt,Math.round(x),Math.round(y)); ctx.restore(); return; } ctx.lineJoin='round'; ctx.miterLimit=2; ctx.strokeStyle=stroke; ctx.lineWidth=lw; ctx.strokeText(txt,x,y); ctx.fillStyle=fill; ctx.fillText(txt,x,y); }
const fmtNum=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',');
function fitFont(weight,size,txt,maxW){ ctx.font=`${weight} ${size}px Montserrat`; const w=ctx.measureText(txt).width; if(w>maxW){ size=Math.floor(size*maxW/w); ctx.font=`${weight} ${size}px Montserrat`; } return size; }

// flat vector look: every lit material becomes a 3-tone toon material, depth of field off, softer contrast
const toonGrad=(()=>{ const d=new Uint8Array([90,170,255]); const t=new THREE.DataTexture(d,3,1,THREE.RedFormat); t.minFilter=t.magFilter=THREE.NearestFilter; t.needsUpdate=true; return t; })();
const toonCache=new Map();
function toToon(m){ if(!m||!m.isMeshStandardMaterial) return m; if(toonCache.has(m)) return toonCache.get(m);
  const t=new THREE.MeshToonMaterial({color:m.color.clone(),gradientMap:toonGrad,emissive:m.emissive.clone(),emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity,side:m.side,depthWrite:m.depthWrite});
  if(m.metalness>0.5) t.color.offsetHSL(0,0,0.08); toonCache.set(m,t); return t; }
function flatten(inst){ inst.aperture=0; inst.maxblur=0; inst.scene.traverse(o=>{ if(o.isMesh||o.isInstancedMesh){ o.material=Array.isArray(o.material)?o.material.map(toToon):toToon(o.material); } if(o.isLight&&o.shadow){ o.shadow.radius=1; } }); }

{ const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'font'); Object.defineProperty(CanvasRenderingContext2D.prototype,'font',{ configurable:true, get(){ return d.get.call(this); }, set(v){ d.set.call(this, E.fontSwap&&typeof v==='string'&&v.includes('Montserrat') ? v.replace(/\b(900|800|600)\b/,'700').replace(/Montserrat/g,'"'+E.fontSwap+'"') : v); } }); }
E.init=async(tl)=>{
  E.fontSwap=tl.style?.font||null; if(E.fontSwap){ await document.fonts.load('700 80px "'+E.fontSwap+'"'); await document.fonts.load('700 80px "'+E.fontSwap+'"','áéíóúñ¿¡'); }
  E.tl=tl; E.accent=tl.style?.brand===false?(tl.style?.accent||'#ffd84a'):'#c8703a'; E.capY=Math.max(SAFE.top+40,Math.min(SAFE.bottom-60,tl.style?.captionY||1190)); E.capCase=tl.style?.captionCase||'upper';
  await document.fonts.load('900 90px Montserrat'); await document.fonts.load('800 50px Montserrat'); for(const q of ['600 80px "Cormorant Garamond"','italic 500 60px "Cormorant Garamond"','italic 600 80px "Cormorant Garamond"','500 60px "Cormorant Garamond"']) await document.fonts.load(q);
  E.inst=tl.shots.map(sh=>{ const f=T[sh.tpl]; if(!f) throw new Error('unknown template '+sh.tpl); return f(sh.p||{}); });
  if(tl.style?.render==='flat') E.inst.forEach(flatten);
  // caption chunks
  const ws=tl.words; const chunks=[]; let cur=[]; const maxW=tl.style?.wordsPerCaption||3;
  // a line never ends on a small word (la, de, que, a ...) and no word stands alone (asked 2026-11-24): the line grows by up to two words instead
  ws.forEach((w,i)=>{ cur.push(w); const nx=ws[i+1]; const hard=w.end||/[.,!?:;]$/.test(w.w)||!nx||nx.seg!==w.seg; const weak=CAPEND.has(capNorm(w.w)); if(!hard&&weak&&cur.length>=maxW+2){ let k=cur.length; while(k>1&&CAPEND.has(capNorm(cur[k-1].w))) k--; chunks.push(cur.slice(0,k)); cur=cur.slice(k); return; } if(hard||(cur.length>=maxW&&!weak)||cur.length>=maxW+2||(w.w.length>12&&!weak)){ chunks.push(cur); cur=[]; } });
  for(let i=chunks.length-1;i>0;i--){ const c=chunks[i], p=chunks[i-1]; if(c.length===1&&p[p.length-1].seg===c[0].seg&&p.length<=maxW+2&&!/[.!?]$/.test(p[p.length-1].w)){ p.push(c[0]); chunks.splice(i,1); } }
  E.chunks=chunks.map((c,i)=>{ const nx=chunks[i+1]; const l=c[c.length-1]; let t1=l.t+l.d+0.25; if(nx&&nx[0].seg===l.seg) t1=Math.min(t1,nx[0].t); return {words:c,t0:c[0].t,t1}; });
  // template cues -> global
  const cues=[]; tl.shots.forEach((sh,k)=>{ for(const c of E.inst[k].cues||[]){ cues.push({...c,t:sh.start+c.u*sh.dur,d:(c.d||0)*sh.dur}); }
    for(const a of E.inst[k].ambient||[]) cues.push({type:a,t:sh.start,d:sh.dur}); });
  E.events={flash:[...(tl.events?.flash||[])],shake:[...(tl.events?.shake||[])]}; cues.filter(c=>c.impact).forEach(c=>{ E.events.flash.push(c.t+0.05); E.events.shake.push(c.t+0.05); });
  return {total:tl.total,cues};
};
function shotIndex(T_){ const s=E.tl.shots; for(let i=0;i<s.length;i++) if(T_<s[i].start+s[i].dur) return i; return s.length-1; }
const CAPEND=new Set(["el","la","lo","los","las","un","una","de","del","en","con","por","para","y","o","a","al","que","se","te","me","tu","mi","su","le","les","como","si","sin","ni","pero","porque","es","hasta","entre","sobre","muy","mas","cada","este","esta","ese","esa"]);
const CAPSTOP=new Set(["como","una","uno","que","vos","los","las","del","con","por","para","el","la","lo","tu","te","un","de","en","y","es","al","se","mi","me","si","no","ya","mas","muy"]);
const capNorm=w=>String(w).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ]/g,'');
function capFocus(ch){ const out=new Set(); if(!E.tl||!E.tl.callouts) return out; const t0=ch.t0, t1=ch.t1;
  E.tl.callouts.forEach(c=>{ if(c.type!=='big'||c.keep||c.size||!mergeHead()) return; if(c.t1<t0-0.05||c.t0>t1+0.6) return; const toks=new Set(String(c.text).split(/\s+/).map(capNorm).filter(x=>x.length>1&&!CAPSTOP.has(x))); let at=capNorm(c.at||''); if(at.length<3||CAPSTOP.has(at)||CAPEND.has(at)) at='';
    let hit=false; ch.words.forEach((w,i)=>{ const n=capNorm(w.w); if(toks.has(n)){ out.add(i); hit=true; } }); if(at){ let one=false; ch.words.forEach((w,i)=>{ if(!one&&capNorm(w.w).startsWith(at)){ out.add(i); one=true; } }); } });
  return out; }
function mergeHead(){ const st=E.tl&&E.tl.style||{}; return st.look==='explainer'&&st.captionBox===true&&st.brand!==false&&st.mergeHeadlines!==false; }
function drawCaptionExplainer(T_,ch){
  const pop=easeOutBack(clamp((T_-ch.t0)/0.1)); let size=E.tl.style?.captionSize||66; ctx.font=`800 ${size}px Montserrat`;
  const words=ch.words.map(w=>w.w.replace(/[.,!?:;]$/,'')); const sp=22; let widths=words.map(w=>ctx.measureText(w).width), tw=widths.reduce((a,b)=>a+b,0)+sp*(words.length-1);
  if(tw>900){ size=Math.floor(size*900/tw); ctx.font=`800 ${size}px Montserrat`; widths=words.map(w=>ctx.measureText(w).width); tw=widths.reduce((a,b)=>a+b,0)+sp*(words.length-1); }
  const foc0=capFocus(ch); if(foc0.size&&E.tl.style?.captionBox===true){ widths=widths.map((w,i)=>foc0.has(i)?w+(foc0.has(i-1)?0:17)+(foc0.has(i+1)?0:17):w); tw=widths.reduce((a,b)=>a+b,0)+sp*(words.length-1); }
  ctx.save(); ctx.translate(W/2,E.tl.style?.captionY||(E.tl.style?.viewfinder?420:300)); ctx.scale(0.9+0.1*pop,0.9+0.1*pop); ctx.textBaseline='middle'; ctx.textAlign='center'; let x=-tw/2;
  const calm=E.tl.style?.captionBox===true&&E.tl.style?.brand!==false; if(E.tl.style?.captionBox&&!calm){ ctx.save(); if(calm){ ctx.shadowColor='rgba(31,30,29,0.28)'; ctx.shadowBlur=18; ctx.shadowOffsetY=6; } ctx.fillStyle=calm?'rgba(31,30,29,0.9)':E.tl.style.captionBox===true?'rgba(14,20,30,0.62)':E.tl.style.captionBox; ctx.beginPath(); ctx.roundRect(-tw/2-36,-size*0.82,tw+72,size*1.64,size*0.82); ctx.fill(); ctx.restore(); }
  const foc=calm?foc0:new Set(); if(foc.size){ let xx=-tw/2; const xs=widths.map((w,i)=>{ const a=xx; xx+=w+sp; return a; }); let i=0; while(i<words.length){ if(!foc.has(i)){ i++; continue; } let j=i; while(foc.has(j+1)) j++; const on=T_>=ch.words[i].t-0.05; const k=easeOutBack(clamp((T_-ch.words[i].t+0.05)/0.18)); const L=xs[i]+1, Rr=xs[j]+widths[j]-1, hh=size*1.34;
      ctx.save(); const sc=on?0.92+0.08*k:0.92; ctx.translate((L+Rr)/2,0); ctx.scale(sc,sc); ctx.beginPath(); ctx.roundRect(-(Rr-L)/2,-hh/2,Rr-L,hh,16); if(on){ ctx.fillStyle='#c8703a'; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='rgba(243,233,219,0.9)'; ctx.stroke(); } else { ctx.lineWidth=4; ctx.strokeStyle='#c8703a'; ctx.stroke(); } ctx.restore(); i=j+1; } }
  ch.words.forEach((w,i)=>{ const active=T_>=w.t-0.02&&(i===ch.words.length-1||T_<ch.words[i+1].t-0.02); const cx=x+widths[i]/2;
    if(calm){ ctx.lineJoin='round'; ctx.lineWidth=Math.round(size*0.17); ctx.strokeStyle='#1f1e1d'; ctx.shadowColor='rgba(31,30,29,0.45)'; ctx.shadowBlur=10; ctx.shadowOffsetY=3; }
    if(calm&&foc.has(i)){ ctx.font=`900 ${size}px Montserrat`; ctx.fillStyle='#f3e9db'; }
    else if(calm){ ctx.font=`800 ${size}px Montserrat`; ctx.fillStyle=active?'#e8935a':'#f3e9db'; }
    else if(active){ const st=E.tl.style||{}; ctx.fillStyle=st.hiBg||E.accent; ctx.beginPath(); ctx.roundRect(cx-widths[i]/2-14,-size*0.62,widths[i]+28,size*1.24,14); ctx.fill(); if(st.hiBorder){ ctx.lineWidth=4; ctx.strokeStyle=st.hiBorder; ctx.stroke(); } ctx.fillStyle=st.hiFg||'#10161f'; ctx.font=`900 ${size}px Montserrat`; }
    else { ctx.shadowColor='rgba(0,0,0,0.6)'; ctx.shadowBlur=12; ctx.fillStyle='rgba(255,255,255,0.92)'; ctx.font=`800 ${size}px Montserrat`; }
    if(calm&&!foc.has(i)) ctx.strokeText(words[i],cx,3); ctx.fillText(words[i],cx,3); ctx.shadowBlur=0; ctx.shadowOffsetY=0; x+=widths[i]+sp; });
  ctx.restore();
}
function drawCaptionPixel(T_,ch){ const st=E.tl.style||{}; let size=st.captionSize||64; /* one line: shrink to fit before wrapping (2026-11-24) */ { ctx.save(); ctx.font='700 '+size+'px "'+(E.fontSwap||'Pixelify Sans')+'"'; const ww=ch.words.map(w=>ctx.measureText(String(w.w).toUpperCase()).width); const tw=ww.reduce((x,y)=>x+y,0)+size*0.4*(ww.length-1); const lim=WIDE?1480:740; if(tw>lim) size=Math.max(40,Math.floor(size*lim/tw)); ctx.restore(); } const words=ch.words.map(w=>{ const x=w.w.replace(/[.,!?:;]+$/,''); return st.capCase==='as is'?x:x.toUpperCase(); });
  ctx.save(); ctx.font='700 '+size+'px "'+(E.fontSwap||'Pixelify Sans')+'"'; ctx.textBaseline='middle'; ctx.textAlign='left'; const sp=size*0.4; const ws=words.map(w=>ctx.measureText(w).width);
  const lines=[[]]; let lw=0; words.forEach((w,i)=>{ if(lw+ws[i]>(WIDE?1500:780)&&lines[lines.length-1].length){ lines.push([]); lw=0; } lines[lines.length-1].push(i); lw+=ws[i]+sp; });
  const lh=size*1.2, y0=E.capY-(lines.length-1)*lh/2, o=Math.max(4,Math.round(size/11));
  lines.forEach((ln,li)=>{ const tw=ln.reduce((a,i)=>a+ws[i],0)+sp*(ln.length-1); let x=Math.round(W/2-10-tw/2);
    ln.forEach(i=>{ const w=ch.words[i]; const active=T_>=w.t-0.02&&(i===ch.words.length-1||T_<ch.words[i+1].t-0.02); const future=T_<w.t-0.08; const yy=Math.round(y0+li*lh); ctx.globalAlpha=future?0.72:1;
      ctx.fillStyle='#140c1c'; for(const [dx,dy] of [[o,o],[-o/2,0],[o/2,0],[0,-o/2],[0,o/2],[o,0],[0,o],[o/2,o]]) ctx.fillText(words[i],x+dx,yy+dy);
      const jb=active?Math.round(8*Math.max(0,1-(T_-w.t)/0.14)):0; if(jb){ ctx.fillStyle='#140c1c'; ctx.fillText(words[i],x+o,yy+o-jb); } ctx.fillStyle=active?'#f2a35e':'#fffaf0'; ctx.fillText(words[i],x,yy-jb); ctx.globalAlpha=1; x+=ws[i]+sp; }); });
  ctx.restore(); }
function drawCaption0(T_){
  if(E.tl.style?.noCaptions) return; const ch=E.chunks.find(c=>T_>=c.t0&&T_<c.t1); if(!ch) return; if(E.tl.style?.look==='word'){ const sp=E.curShot&&E.curShot.p; if(E.curShot&&(E.curShot.tpl==='board'||(sp&&sp.board))) return; return drawCaptionWord(T_,ch); }
  if(E.tl.style?.look==='explainer') return drawCaptionExplainer(T_,ch); if(E.tl.style?.look==='pixel'){ const sp=E.curShot&&E.curShot.p; if(sp&&(sp.big||sp.board||sp.map)) return; return drawCaptionPixel(T_,ch); }
  const pop=easeOutBack(clamp((T_-ch.t0)/0.12)); let size=E.tl.style?.captionSize||96; ctx.font=`900 ${size}px Montserrat`;
  const words=ch.words.map(w=>{ const x=w.w.replace(/[.,!?]$/,''); return E.capCase==='upper'?x.toUpperCase():x; }); const sp=46;
  let widths=words.map(w=>ctx.measureText(w).width), tw=widths.reduce((a,b)=>a+b,0)+sp*(words.length-1);
  if(tw>860){ size=Math.floor(size*860/tw); ctx.font=`900 ${size}px Montserrat`; widths=words.map(w=>ctx.measureText(w).width); tw=widths.reduce((a,b)=>a+b,0)+sp*(words.length-1); }
  const clean=(E.tl.style?.look||'clean')==='clean';
  ctx.save(); ctx.translate(W/2,E.capY); ctx.scale(0.75+0.25*pop,0.75+0.25*pop); ctx.textBaseline='middle'; ctx.shadowColor='rgba(0,0,0,0.45)'; ctx.shadowBlur=18; ctx.shadowOffsetY=6;
  let x=-tw/2; ch.words.forEach((w,i)=>{ const active=T_>=w.t-0.02&&(i===ch.words.length-1||T_<ch.words[i+1].t-0.02); const s=active?1.08:1;
    ctx.save(); ctx.translate(x+widths[i]/2,0); ctx.scale(s,s); ctx.textAlign='center';
    if(clean){ if(active){ ctx.save(); ctx.shadowBlur=14; ctx.fillStyle=E.accent; ctx.beginPath(); ctx.roundRect(-widths[i]/2-18,-size*0.62,widths[i]+36,size*1.22,size*0.3); ctx.fill(); ctx.restore(); ctx.shadowBlur=0; ctx.fillStyle='#1b120e'; ctx.fillText(words[i],0,4); }
      else { ctx.lineJoin='round'; ctx.lineWidth=9; ctx.strokeStyle='rgba(27,18,14,0.85)'; ctx.strokeText(words[i],0,0); ctx.shadowBlur=0; ctx.fillStyle='#ffffff'; ctx.fillText(words[i],0,0); } }
    else strokeText(words[i],0,0,active?E.accent:'#ffffff','#1b120e',16);
    ctx.restore(); x+=widths[i]+sp; });
  ctx.restore();
}
// nothing over the action (asked 4x, 2026-11-16..24): on a shot with people or a scene, headline tiles, ✓/✗ tiles and pills are not drawn; the words are in the subtitle line already. Boards, title cards and kept callouts stay.
function pictureShot(){ const sh=E.curShot; if(!sh) return false; const sp=sh.p||{}; return sh.tpl!=='board'&&!sp.board&&!sp.big&&!sp.map; }
const OVER_ACTION=new Set(['big','check','cross','pill']);
function drawCallouts0(T_){ const pic=pictureShot();
  for(const c of E.tl.callouts){ if(T_<c.t0||T_>=c.t1) continue; if(pic&&OVER_ACTION.has(c.type)&&!c.keep){ E.guardNote('text_over_picture',E.tl.shots.indexOf(E.curShot)); continue; }
    const a=clamp((T_-c.t0)/0.22), out=clamp((c.t1-T_)/0.1), sc=Math.max(0.01,easeOutBack(a))*out;
    ctx.save(); { const y0=c.y||(c.type!=='pill'&&E.tl.style?.calloutY)||(E.tl.style?.look==='explainer'?(c.type==='pill'?1320:1250):(c.type==='pill'?560:440)); const lim=c.type==='pill'?(c.sub?SAFE.bottom-200:SAFE.bottom-90):c.sub?SAFE.bottom-150:SAFE.bottom-100; ctx.translate(W/2-10,Math.max(SAFE.top+90,Math.min(lim,y0))); } ctx.rotate((c.rot||0)*Math.PI/180*(1-0.3*a)); ctx.scale(sc,sc);
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.shadowColor='rgba(0,0,0,0.4)'; ctx.shadowBlur=E.fontSwap?0:24; ctx.shadowOffsetY=E.fontSwap?0:8;
    const col=c.color||E.accent;
    const cleanC=(E.tl.style?.look||'clean')==='clean';
    const card=(main,sub,mainCol)=>{ const ms=fitFont(900,150,main,820); const mw=ctx.measureText(main).width; let sw=0, ss=0; if(sub){ ss=fitFont(800,50,sub,820); sw=ctx.measureText(sub).width; }
      const w=Math.max(mw,sw)+110, h=ms*1.05+(sub?ss*1.5:0)+70; ctx.save(); ctx.shadowColor='rgba(40,20,10,0.35)'; ctx.shadowBlur=36; ctx.shadowOffsetY=14; ctx.fillStyle='#fffaf2'; ctx.beginPath(); ctx.roundRect(-w/2,-h/2,w,h,46); ctx.fill(); ctx.restore();
      ctx.fillStyle=col; ctx.beginPath(); ctx.roundRect(-w/2+40,h/2-16,w-80,8,4); ctx.fill();
      const y0=-h/2+35+ms*0.52; ctx.font=`900 ${ms}px Montserrat`; ctx.shadowBlur=0; ctx.fillStyle=mainCol||'#1b120e'; ctx.fillText(main,0,y0);
      if(sub){ ctx.font=`800 ${ss}px Montserrat`; ctx.fillStyle='#8a6a55'; ctx.fillText(sub,0,y0+ms*0.55+ss*0.75); } };
    if(c.type==='big'&&!c.keep&&!c.size&&mergeHead()){ ctx.restore(); continue; }
    if(c.type==='big'){ if(cleanC) card(c.text,c.sub,c.color&&c.color!==E.accent?c.color:'#1b120e'); else if(E.tl.style?.look==='explainer'&&!E.fontSwap&&E.tl.style?.brand!==false){ const cs=Math.round((c.size||E.tl.style?.calloutSize||170)*0.82); const fs0=fitFont(900,cs,c.text,800); const bw=ctx.measureText(c.text).width+76, bh=fs0*1.36;
      ctx.save(); ctx.shadowColor='rgba(31,30,29,0.3)'; ctx.shadowBlur=22; ctx.shadowOffsetY=8; ctx.fillStyle=c.color&&c.color!==E.accent?c.color:'#c8703a'; ctx.beginPath(); ctx.roundRect(-bw/2,-bh/2,bw,bh,22); ctx.fill(); ctx.restore(); ctx.shadowBlur=0; ctx.shadowOffsetY=0; ctx.fillStyle='#f3e9db'; ctx.fillText(c.text,0,fs0*0.05);
      if(c.sub){ fitFont(800,44,c.sub,760); const sw=ctx.measureText(c.sub).width+48; ctx.fillStyle='rgba(31,30,29,0.9)'; ctx.beginPath(); ctx.roundRect(-sw/2,bh/2+14,sw,62,31); ctx.fill(); ctx.fillStyle='#f3e9db'; ctx.fillText(c.sub,0,bh/2+46); } }
    else { const cs=c.size||E.tl.style?.calloutSize||170; fitFont(900,cs,c.text,940); if(E.fontSwap){ fitFont(900,cs,c.text,780); const bw=Math.min(860,ctx.measureText(c.text).width+90), bh=cs*1.25+(c.sub?90:0); pxBox(ctx,-bw/2,-cs*0.66,bw,bh,'rgba(20,12,40,0.92)',E.accent,8); fitFont(900,cs,c.text,780); } strokeText(c.text,0,0,col,'#1b120e',Math.round(22*cs/170)); if(c.sub){ fitFont(800,54,c.sub,940); strokeText(c.sub,0,118,'#ffffff','#1b120e',12); } } }
    if(c.type==='counter'){ const k=clamp((T_-c.count[0])/Math.max(0.1,c.count[1]-c.count[0])); const v=c.from+(c.to-c.from)*(1-Math.pow(1-k,3)); const dec=c.decimals||0;
      const final=(c.prefix||'')+(dec?c.to.toFixed(dec):fmtNum(c.to))+(c.suffix||''); const s=fitFont(900,130,final,880); ctx.font=`900 ${s}px Montserrat`;
      if(cleanC){ card((c.prefix||'')+(dec?v.toFixed(dec):fmtNum(v))+(c.suffix||''),c.sub); } else { strokeText((c.prefix||'')+(dec?v.toFixed(dec):fmtNum(v))+(c.suffix||''),0,0,col,'#1b120e',20); if(c.sub){ fitFont(800,54,c.sub,940); strokeText(c.sub,0,110,'#ffffff','#1b120e',12); } } }
    if(c.type==='ratio'){ ctx.font='900 140px Montserrat'; const showB=T_>=c.tb; const bA=easeOutBack(clamp((T_-c.tb)/0.2));
      if(!showB) strokeText(c.a,0,0,c.colorA||'#9fe07a','#1b120e',20); else { strokeText(c.a,-260,0,c.colorA||'#9fe07a','#1b120e',20); ctx.save(); ctx.scale(bA,bA); strokeText('→',0,-6,'#ffffff','#1b120e',18); ctx.restore(); ctx.save(); ctx.translate(270,0); ctx.scale(bA,bA); strokeText(c.b,0,0,col,'#1b120e',20); ctx.restore(); }
      if(c.sub){ fitFont(800,54,c.sub,940); strokeText(c.sub,0,112,'#ffffff','#1b120e',12); } }
    if(c.type==='check'||c.type==='cross'){ const ok=c.type==='check'; const fs2=fitFont(900,120,(ok?'✓ ':'✗ ')+c.text,720); const w=Math.max(ctx.measureText((ok?'✓ ':'✗ ')+c.text).width+120,400);
      ctx.fillStyle=ok?'#2f9e44':'#d63c2f'; ctx.beginPath(); ctx.roundRect(-w/2,-95,w,190,40); ctx.fill(); ctx.shadowBlur=0; ctx.fillStyle='#fff'; ctx.fillText((ok?'✓ ':'✗ ')+c.text,0,6); if(c.sub){ ctx.shadowBlur=18; fitFont(800,54,c.sub,940); strokeText(c.sub,0,150,'#ffffff','#1b120e',12); } }
    if(c.type==='xmark'){ ctx.restore(); ctx.save(); ctx.translate(W/2,c.y||900); const sz=c.size||380; const a=clamp((T_-c.t0)/0.25), b=clamp((T_-c.t0-0.15)/0.25)*out; ctx.lineCap='round'; ctx.lineWidth=46; ctx.strokeStyle=c.color||'#e5483a'; ctx.shadowColor='rgba(0,0,0,0.35)'; ctx.shadowBlur=20;
      ctx.beginPath(); ctx.moveTo(-sz/2,-sz/2); ctx.lineTo(-sz/2+sz*a*out,-sz/2+sz*a*out); ctx.stroke(); if(b>0){ ctx.beginPath(); ctx.moveTo(sz/2,-sz/2); ctx.lineTo(sz/2-sz*b,-sz/2+sz*b); ctx.stroke(); }
      if(c.text){ ctx.shadowBlur=0; ctx.font='900 '+(c.textSize||130)+'px Montserrat'; ctx.textAlign='center'; ctx.textBaseline='middle'; strokeText(c.text,0,-sz/2-110,c.textColor||'#e5483a','#10161f',10); } }
    if(c.type==='pill'){ const pulse=E.fontSwap?1:1+0.04*Math.sin((T_-c.t0)*10); ctx.scale(pulse,pulse); ctx.font='900 78px Montserrat'; const w=ctx.measureText(c.text).width+110, h=150;
      if(E.fontSwap){ pxBox(ctx,-w/2,-h/2+(Math.floor((T_-c.t0)*4)%2?0:-6),w,h,c.bg||'#e5483a','#140c1c',10); ctx.shadowBlur=0; ctx.fillStyle='#fff'; ctx.fillText(c.text,0,4+(Math.floor((T_-c.t0)*4)%2?0:-6)); } else if(E.tl.style?.look==='explainer'&&E.tl.style?.brand!==false){ ctx.font='900 66px Montserrat'; const w2=ctx.measureText(c.text).width+96, h2=124; ctx.shadowColor='rgba(31,30,29,0.3)'; ctx.shadowBlur=20; ctx.shadowOffsetY=8; ctx.fillStyle='rgba(31,30,29,0.92)'; ctx.beginPath(); ctx.roundRect(-w2/2,-h2/2,w2,h2,h2/2); ctx.fill(); ctx.shadowBlur=0; ctx.shadowOffsetY=0; ctx.lineWidth=5; ctx.strokeStyle='#c8703a'; ctx.stroke(); ctx.fillStyle='#f3e9db'; ctx.fillText(c.text,0,3); } else { ctx.fillStyle=c.bg||'#c96a4b'; ctx.beginPath(); ctx.roundRect(-w/2,-h/2,w,h,h/2); ctx.fill(); ctx.shadowBlur=0; ctx.lineWidth=8; ctx.strokeStyle='#fff3e0'; ctx.stroke(); ctx.fillStyle='#fff'; ctx.fillText(c.text,0,4); }
      if(c.sub){ ctx.font='800 50px Montserrat'; ctx.shadowBlur=18; strokeText(c.sub,0,140,E.accent,'#1b120e',12); } }
    ctx.restore(); }
}
const proj=new THREE.Vector3();
function drawLabels0(inst,sh,zoomRect,T_){ if(!inst.labels) return; const L=inst.labels(); if(!L.length) return; const [x0,y0,sw,shh]=zoomRect;
  L.forEach((l,k)=>{ proj.copy(l.v).project(inst.camera); let x=(proj.x*0.5+0.5)*W, y=(-proj.y*0.5+0.5)*H; x=(x-x0)*W/sw; y=(y-y0)*H/shh; if(l.side) x+=l.side*260;
    const a=easeOutBack(clamp((T_-sh.start-0.25-k*0.12)/0.2)); if(a<=0) return; ctx.save(); ctx.translate(clamp(x,SAFE.left+130,SAFE.right-130),clamp(y,SAFE.top+60,SAFE.bottom-60)); ctx.scale(a,a); ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.font='900 46px Montserrat'; const tw=ctx.measureText(l.text).width+50; ctx.fillStyle=E.tl.style?.labelBg||'rgba(27,18,14,0.82)'; ctx.beginPath(); ctx.roundRect(-tw/2,-38,tw,76,38); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillText(l.text,0,3);
    if(l.value){ ctx.font='900 64px Montserrat'; ctx.shadowColor='rgba(0,0,0,0.4)'; ctx.shadowBlur=14; strokeText(l.value,0,-90,E.accent,'#1b120e',14); } ctx.restore(); });
}
E.frame=(T_)=>{
  const tl=E.tl, k=shotIndex(T_), sh=tl.shots[k], inst=E.inst[k]; const L=T_-sh.start, u=clamp(L/sh.dur); E.curShot=sh;
  const dis=tl.style?.cut==='dissolve'&&k>0&&L<0.45; let prevImg=null;
  if(dis){ const ps=tl.shots[k-1], pi=E.inst[k-1]; E.curShot=ps; render3D(pi,1,ps.dur+L+(ps.tOffset||0)); if(!E._dc){ E._dc=document.createElement('canvas'); E._dc.width=W; E._dc.height=H; } const dc=E._dc.getContext('2d'); dc.drawImage(canvas,0,0,W,H); if(pi.overlay) pi.overlay(dc,1,ps.dur+L,ps); prevImg=E._dc; E.curShot=sh; }
  const tt3=L+(sh.tOffset||0), foc3=render3D(inst,u,tt3); let src3=canvas;
  // motion blur like a real camera shutter (only when the camera moves fast, so still shots cost nothing): average sub-frames over half a frame
  if(tl.style?.mblur!==false&&!SOFT&&!E._thumb&&!inst.no3d&&inst.camera){ const cp=inst.camera.position, cq=inst.camera.quaternion, pv=E._pc; let mv=0;
    if(pv&&pv.k===k&&Math.abs(T_-pv.T-1/(tl.fps||30))<1e-3) mv=cp.distanceTo(pv.p)/Math.max(0.6,foc3||2)+2*Math.acos(Math.min(1,Math.abs(cq.dot(pv.q))));
    E._pc={k,T:T_,p:cp.clone(),q:cq.clone()};
    if(mv>0.012){ const span=Math.min(1,mv/0.012)*0.5/(tl.fps||30), n=Math.max(3,Math.min(16,Math.ceil(mv*span*(tl.fps||30)*1500/3))); if(!E._mb){ E._mb=document.createElement("canvas"); E._mb.width=W; E._mb.height=H; } if(!E._mb0){ E._mb0=document.createElement("canvas"); E._mb0.width=W; E._mb0.height=H; } E._mb0.getContext("2d").drawImage(canvas,0,0); const mb=E._mb.getContext("2d"); mb.globalAlpha=1; mb.drawImage(canvas,0,0); const cps=[cp.clone()];
      for(let i=1;i<n;i++){ const ts=tt3-span*i/(n-1); render3D(inst,clamp((L-span*i/(n-1))/sh.dur),ts); cps.push(inst.camera.position.clone()); mb.globalAlpha=1/(i+1); mb.drawImage(canvas,0,0); } mb.globalAlpha=1; inst.update(u,tt3);
      // a jump (a snap of the tracked point, a key without easing) is not motion: blending it would show a double image, so keep the sharp frame
      const st=cps.slice(1).map((q,i)=>q.distanceTo(cps[i])), avg=st.reduce((a2,b2)=>a2+b2,0)/st.length; src3=Math.max(...st)>3*avg+1e-4?E._mb0:E._mb; } }
  let z=(sh.zoom||1)*(1+0.05*u)*(1+0.1*Math.pow(1-clamp(L/0.28),3)); let sx=0,sy=0;
  for(const e of E.events.shake){ const d=T_-e; if(d>=0&&d<0.35){ const a=(1-d/0.35)*22; sx+=Math.sin(d*90)*a; sy+=Math.cos(d*77)*a; } }
  const sw=W/z, shh=H/z, c=sh.c||[0.5,0.5]; const x0=clamp(c[0]*W-sw/2,0,W-sw), y0=clamp(c[1]*H-shh/2,0,H-shh);
  ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  let whip=0,dir=0; if(!tl.style?.cut) for(const cut of tl.cuts){ const d=T_-cut; if(Math.abs(d)<0.13){ whip=1-Math.abs(d)/0.13; dir=d<0?-1:1; } }
  if(whip>0){ const off=dir*whip*whip*420; ctx.drawImage(src3,x0,y0,sw,shh,sx,sy,W,H); for(let i=-4;i<=4;i++){ if(!i) continue; ctx.globalAlpha=0.16*whip; ctx.drawImage(src3,x0,y0,sw,shh,off*0.4+i*whip*44+sx,sy,W,H); } ctx.globalAlpha=1; }
  else { if(prevImg){ ctx.drawImage(prevImg,0,0); ctx.globalAlpha=ease(clamp(L/0.45)); } ctx.drawImage(src3,x0,y0,sw,shh,sx,sy,W,H); }
  if(inst.overlay) inst.overlay(ctx,u,L,sh); ctx.globalAlpha=1;
  const g=ctx.createRadialGradient(W/2,H*0.48,H*0.3,W/2,H*0.5,H*0.75); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,`rgba(20,10,5,${tl.style?.look==='explainer'?0.12:tl.style?.look==='pixel'?0.16:(tl.style?.look||'clean')==='clean'?0.28:0.45})`); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  for(const e of E.events.flash){ const d=T_-e; if(d>=0&&d<0.18){ ctx.fillStyle=`rgba(255,248,230,${0.55*(1-d/0.18)})`; ctx.fillRect(0,0,W,H); } }
  if(tl.style?.viewfinder){ const m=70, L=120, th=10; ctx.save(); ctx.strokeStyle='rgba(255,255,255,0.92)'; ctx.lineWidth=th; ctx.lineCap='round';
    for(const [cx,cy,dx,dy] of [[m,m+200,1,1],[W-m,m+200,-1,1],[m,H-m-260,1,-1],[W-m,H-m-260,-1,-1]]){ ctx.beginPath(); ctx.moveTo(cx,cy+dy*L); ctx.lineTo(cx,cy); ctx.lineTo(cx+dx*L,cy); ctx.stroke(); }
    if(Math.floor(T_*2)%2===0){ ctx.fillStyle='#ff3b30'; ctx.beginPath(); ctx.arc(m+50,m+260,16,0,Math.PI*2); ctx.fill(); } ctx.font='800 34px Montserrat'; ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.fillText('REC',m+80,m+272);
    const sec=Math.floor(T_); ctx.textAlign='right'; ctx.fillText('00:'+String(sec).padStart(2,'0'),W-m-30,m+272); ctx.restore(); }
  if(tl.style?.panel24) drawPanel24(T_);
  if(E._thumb) return; drawLabels(inst,sh,[x0,y0,sw,shh],T_); drawCallouts(T_); drawCaption(T_); if(tl.style?.partBadge) drawBadge(T_); if(tl.style?.cut) drawCutFx(T_);
  ctx.fillStyle='rgba(255,255,255,0.25)'; ctx.fillRect(0,0,W,12); ctx.fillStyle=tl.style?.brand===false?(tl.style?.barColor||'#9fd3f2'):'#c8703a'; ctx.fillRect(0,0,W*clamp(T_/tl.total),12);
};
E.thumb=(T_,lines,o={})=>{ E._thumb=true; try{ E.frame(T_); } finally { E._thumb=false; }
  // colour scheme: background #1f1e1d / #2b2724, cream #f3e9db, terracotta #c8703a; poppy through glow and size, not through colours
  const st=E.tl.style||{}, px=st.look==='pixel', font=px?'"Pixelify Sans"':'Montserrat', CREAM='#f3e9db', TERRA='#c8703a';
  const L=(lines||[]).filter(Boolean).slice(0,3).map(x=>String(x).toUpperCase()); const top=L.length>1?L.slice(0,-1):L, bottom=L.length>1?L[L.length-1]:null;
  const cx=W/2, maxW=W-(WIDE?240:150), fit=(t,sz,wt)=>{ ctx.font=wt+' '+sz+'px '+font; const w=ctx.measureText(t).width; if(w>maxW){ sz=Math.floor(sz*maxW/w); ctx.font=wt+' '+sz+'px '+font; } return sz; };
  // warm dark wash at the top and the bottom (the scene stays visible in the middle), a soft vignette
  const gt=ctx.createLinearGradient(0,0,0,H*0.5); gt.addColorStop(0,'rgba(31,30,29,0.92)'); gt.addColorStop(0.6,'rgba(31,30,29,0.55)'); gt.addColorStop(1,'rgba(31,30,29,0)'); ctx.fillStyle=gt; ctx.fillRect(0,0,W,H*0.5);
  if(bottom){ const gb=ctx.createLinearGradient(0,H*0.5,0,H); gb.addColorStop(0,'rgba(31,30,29,0)'); gb.addColorStop(0.55,'rgba(31,30,29,0.6)'); gb.addColorStop(1,'rgba(31,30,29,0.92)'); ctx.fillStyle=gb; ctx.fillRect(0,H*0.5,W,H*0.5); }
  const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.35,W/2,H/2,Math.max(W,H)*0.75); vg.addColorStop(0,'rgba(20,16,12,0)'); vg.addColorStop(1,'rgba(20,16,12,0.55)'); ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
  const glowText=(t,x,y,sz,col,glow)=>{ ctx.save(); ctx.shadowColor='rgba(0,0,0,0.6)'; ctx.shadowBlur=30; ctx.shadowOffsetY=8; ctx.fillStyle=col; ctx.fillText(t,x,y); ctx.shadowOffsetY=0; ctx.shadowColor=glow; ctx.shadowBlur=sz*0.32; ctx.fillText(t,x,y); ctx.shadowBlur=sz*0.12; ctx.fillText(t,x,y); ctx.restore(); };
  ctx.save(); ctx.textAlign='center'; ctx.textBaseline='top';
  // kicker: small spaced mono line in terracotta
  let y=SAFE.top+30; { const k=o.kicker||'TODO DE MATE'; ctx.font='500 '+(WIDE?34:40)+'px "DejaVu Sans Mono", Consolas, monospace'; if('letterSpacing' in ctx) ctx.letterSpacing='12px'; ctx.fillStyle=TERRA; ctx.fillText(k,cx+6,y); if('letterSpacing' in ctx) ctx.letterSpacing='0px'; y+=WIDE?70:84; }
  top.forEach((ln,i)=>{ const sz=fit(ln,o.size||(WIDE?170:210),px?'700':'900'); glowText(ln,cx,y,sz,CREAM,'rgba(255,236,205,0.55)'); y+=sz*1.0; });
  // last line: terracotta, big, bottom centre
  if(bottom){ const sz=fit(bottom,o.size||(WIDE?190:230),px?'700':'900'); const yb=(WIDE?H-90:1665)-sz; // under the people, still inside the 3:4 crop of the profile grid (y 240-1680) ctx.save(); const hl=ctx.createRadialGradient(cx,yb+sz/2,10,cx,yb+sz/2,maxW*0.6); hl.addColorStop(0,'rgba(200,112,58,0.28)'); hl.addColorStop(1,'rgba(200,112,58,0)'); ctx.fillStyle=hl; ctx.fillRect(0,yb-sz,W,sz*3); ctx.restore();
    glowText(bottom,cx,yb,sz,TERRA,'rgba(232,140,80,0.6)'); }
  ctx.restore(); return cv.toDataURL('image/jpeg',0.93); };
E.jpeg=(T_,q=0.92)=>{ E.frame(T_); return cv.toDataURL('image/jpeg',q); };
E.sheet=(times,cols=5)=>{ const cw=216,chh=384; const sc=document.createElement('canvas'); sc.width=cw*cols; sc.height=chh*Math.ceil(times.length/cols); const g2=sc.getContext('2d');
  times.forEach((t,k)=>{ E.frame(t); g2.drawImage(cv,(k%cols)*cw,Math.floor(k/cols)*chh,cw,chh); }); return sc.toDataURL('image/png'); };
E.templates=Object.keys(T);
E.guard={}; E.guardNote=(kind,shot)=>{ const k=E.guard[kind]=E.guard[kind]||new Set(); k.add(shot??-1); }; E.guardReport=()=>Object.fromEntries(Object.entries(E.guard).map(([k,v])=>[k,[...v].sort((a,b)=>a-b)]));
// ---------------- stage2d: 2D stage that plays a shooting script (docs/DIRECTING.md) ----------------
// p = { set:{elements:[...]}, light, people:[{id, look:{...}, keys:[{u, x,y,s,flip, lean,tilt, L,R, act,hold,item,face, sit}]}],
//       props:[{id, kind, keys:[{u, x,y,s,rot, at:'id.L|id.R', state}]}], fx:[{u0,u1,kind,...}], cam:[{u,z,c:[x,y]}], cut, poll }
// All x/y are fractions of the frame (feet / bottom centre), sizes in px at 1080x1920. Keys tween numbers (eased) and switch words at their time.
const ST_NUM=['ak','ab','tz','x','y','s','lean','tilt','rot','z','foam','dx','dy','open','px','pz','a','r','h','ax','ay','az','turn','py','bow','pour'];
function stKeys(keys,u){ if(!keys||!keys.length) return {}; const out={}; let prev=null;
  for(const k of keys){ if(k.u<=u+1e-6){ for(const [a,b] of Object.entries(k)) if(a!=='u') out[a]=b; prev=k; } }
  // numbers and arm targets tween from the last key to the next one
  const nx=keys.find(k=>k.u>u+1e-6); if(prev&&nx){ const span=Math.max(0.001,(nx.dur??(nx.u-prev.u))); const t0=nx.u-span; const r=ease(clamp((u-t0)/span));
    if(r>0){ for(const a of ST_NUM) if(typeof nx[a]==='number'&&typeof out[a]==='number') out[a]=out[a]+(nx[a]-out[a])*r;
      for(const a of ['L','R']) if(Array.isArray(nx[a])&&Array.isArray(out[a])) out[a]=[out[a][0]+(nx[a][0]-out[a][0])*r,out[a][1]+(nx[a][1]-out[a][1])*r]; } }
  if(!prev){ for(const [a,b] of Object.entries(keys[0])) if(a!=='u') out[a]=b; }
  return out; }
// ---- faces built from parts: {eyes, brows, mouth, blush, tears} ----
function stFace(c,F,k,t,hx,hy){ if(typeof F==='string') return f2face(c,F,k,t,hx,hy); const ink='#2a1a12', ex=27*k, ey=hy+1*k; c.save(); c.fillStyle=ink; c.strokeStyle=ink; c.lineCap='round'; c.lineJoin='round';
  const e=F.eyes||'dot', b=F.brows||'none', m=F.mouth||'smile';
  const blink=(e==='dot'||e==='big')&&(t+hx*0.013)%3.7<0.11;
  for(const sd of [-1,1]){ const x=hx+sd*ex; c.lineWidth=5.5*k;
    if(blink||e==='closed'){ c.beginPath(); c.moveTo(x-9*k,ey+2*k); c.quadraticCurveTo(x,ey+7*k,x+9*k,ey+2*k); c.stroke(); }
    else if(e==='dot'){ f2ell(c,x,ey,9*k,11*k,ink); f2ell(c,x-2.5*k,ey-3.5*k,2.8*k,2.8*k,'#fff'); }
    else if(e==='big'){ f2ell(c,x,ey,13*k,15*k,'#fff'); c.lineWidth=3*k; c.beginPath(); c.ellipse(x,ey,13*k,15*k,0,0,Math.PI*2); c.stroke(); f2ell(c,x,ey+1*k,6.5*k,7.5*k,ink); f2ell(c,x-2*k,ey-3*k,2.2*k,2.2*k,'#fff'); }
    else if(e==='happy'){ c.beginPath(); c.arc(x,ey+4*k,9*k,1.15*Math.PI,1.85*Math.PI); c.stroke(); }
    else if(e==='half'){ f2ell(c,x,ey+3*k,8*k,4.5*k,ink); c.beginPath(); c.moveTo(x-10*k,ey-1*k); c.lineTo(x+10*k,ey-1*k); c.stroke(); }
    else if(e==='squeeze'){ c.beginPath(); c.moveTo(x-11*k,ey+1*k); c.quadraticCurveTo(x,ey-6*k,x+11*k,ey+1*k); c.stroke(); c.lineWidth=3*k; c.beginPath(); c.moveTo(x+sd*12*k,ey-2*k); c.lineTo(x+sd*17*k,ey-6*k); c.moveTo(x+sd*12*k,ey+3*k); c.lineTo(x+sd*18*k,ey+4*k); c.stroke(); c.lineWidth=5.5*k; }
    else if(e==='crossed') f2ell(c,x-sd*5*k,ey+1*k,6.5*k,8*k,ink);
    else if(e==='up') f2ell(c,x,ey-6*k,6.5*k,8*k,ink);
    else if(e==='side') f2ell(c,x-6*k,ey,6.5*k,8*k,ink);
    else if(e==='sideR') f2ell(c,x+6*k,ey,6.5*k,8*k,ink);
    else if(e==='wink'){ if(sd<0){ c.beginPath(); c.moveTo(x-9*k,ey+2*k); c.lineTo(x+9*k,ey+2*k); c.stroke(); } else f2ell(c,x,ey,7.5*k,9*k,ink); }
    else if(e==='shine'){ f2ell(c,x,ey,9*k,11*k,ink); f2ell(c,x-3*k,ey-4*k,3.4*k,3.4*k,'#fff'); f2ell(c,x+3*k,ey+3*k,1.6*k,1.6*k,'#fff'); }
    // brows
    c.lineWidth=5*k; c.beginPath();
    if(b==='up'){ c.moveTo(x-10*k,ey-26*k); c.quadraticCurveTo(x,ey-32*k,x+10*k,ey-26*k); }
    if(b==='high'){ c.moveTo(x-10*k,ey-34*k); c.quadraticCurveTo(x,ey-40*k,x+10*k,ey-34*k); }
    if(b==='down'){ c.moveTo(x-sd*12*k,ey-22*k); c.lineTo(x+sd*10*k,ey-14*k); }
    if(b==='worried'){ c.moveTo(x-sd*10*k,ey-16*k); c.lineTo(x+sd*10*k,ey-24*k); }
    if(b==='flat'){ c.moveTo(x-11*k,ey-17*k); c.lineTo(x+11*k,ey-17*k); }
    if(b==='one'&&sd>0){ c.moveTo(x-10*k,ey-30*k); c.quadraticCurveTo(x,ey-36*k,x+10*k,ey-30*k); }
    if(b==='one'&&sd<0){ c.moveTo(x-11*k,ey-18*k); c.lineTo(x+11*k,ey-18*k); }
    c.stroke(); }
  { const nk=F.nose==='wrinkle'; c.fillStyle='#e3a985'; c.beginPath(); c.ellipse(hx,hy+16*k,8*k,(nk?5:6.5)*k,0,0,Math.PI*2); c.fill(); f2ell(c,hx-2.5*k,hy+13.5*k,2.6*k,2*k,'rgba(255,240,225,0.8)'); c.fillStyle=ink; c.strokeStyle=ink; }
  const my=hy+31*k; c.lineWidth=6*k; const red='#5a1f14';
  if(m==='smile'){ c.beginPath(); c.arc(hx,my-6*k,15*k,0.2*Math.PI,0.8*Math.PI); c.stroke(); }
  else if(m==='closedSmile'){ c.beginPath(); c.moveTo(hx-22*k,my); c.quadraticCurveTo(hx,my+16*k,hx+22*k,my); c.stroke(); }
  else if(m==='grin'){ c.beginPath(); c.moveTo(hx-22*k,my-4*k); c.quadraticCurveTo(hx,my+28*k,hx+22*k,my-4*k); c.closePath(); c.fillStyle=red; c.fill(); c.fillStyle='#fff'; c.fillRect(hx-14*k,my-3*k,28*k,6*k); }
  else if(m==='o') f2ell(c,hx,my+4*k,8*k,10*k,red);
  else if(m==='bigO'||m==='scream'){ f2ell(c,hx,my+8*k,(m==='scream'?18:13)*k,(m==='scream'?26:18)*k,red); f2ell(c,hx,my+(m==='scream'?22:16)*k,(m==='scream'?10:7)*k,5*k,'#e56b6b'); }
  else if(m==='line'){ c.beginPath(); c.moveTo(hx-12*k,my+3*k); c.lineTo(hx+12*k,my+3*k); c.stroke(); }
  else if(m==='side'){ c.beginPath(); c.moveTo(hx-16*k,my+6*k); c.quadraticCurveTo(hx-6*k,my,hx+4*k,my+10*k); c.stroke(); }
  else if(m==='frown'){ c.beginPath(); c.arc(hx,my+16*k,13*k,1.2*Math.PI,1.8*Math.PI); c.stroke(); }
  else if(m==='teeth'){ rr(c,hx-18*k,my-4*k,36*k,14*k,5*k,'#fff'); c.lineWidth=3*k; c.strokeRect(hx-18*k,my-4*k,36*k,14*k); c.beginPath(); c.moveTo(hx-18*k,my+3*k); c.lineTo(hx+18*k,my+3*k); c.stroke(); }
  else if(m==='tongueTip'){ c.beginPath(); c.moveTo(hx-12*k,my+3*k); c.lineTo(hx+10*k,my+3*k); c.stroke(); f2ell(c,hx+12*k,my+8*k,6*k,6*k,'#e56b6b'); }
  else if(m==='tongue'){ c.beginPath(); c.moveTo(hx-16*k,my+2*k); c.quadraticCurveTo(hx,my+10*k,hx+16*k,my+2*k); c.stroke(); rr(c,hx-2*k,my+4*k,18*k,30*k,9*k,'#e56b6b'); c.strokeStyle='#c04848'; c.lineWidth=2*k; c.beginPath(); c.moveTo(hx+7*k,my+8*k); c.lineTo(hx+7*k,my+26*k); c.stroke(); }
  else if(m==='whistle'){ f2ell(c,hx+4*k,my+4*k,7*k,7*k,red); c.lineWidth=4*k; c.beginPath(); c.arc(hx+4*k,my+4*k,10*k,0,Math.PI*2); c.stroke(); }
  else if(m==='yawn'){ f2ell(c,hx,my+10*k,15*k,22*k,red); f2ell(c,hx,my+22*k,9*k,6*k,'#e56b6b'); }
  else if(m==='sip') f2ell(c,hx,my+2*k,9*k,9*k,red);
  else if(m==='puff'){ f2ell(c,hx,my+4*k,7*k,6*k,red); f2ell(c,hx-30*k,my-2*k,10*k,9*k,'rgba(240,150,140,0.5)'); f2ell(c,hx+30*k,my-2*k,10*k,9*k,'rgba(240,150,140,0.5)'); }
  if(F.blush!==false){ f2ell(c,hx-40*k,hy+14*k,11*k,7*k,'rgba(240,110,100,'+(F.blush==='red'?0.7:0.35)+')'); f2ell(c,hx+40*k,hy+14*k,11*k,7*k,'rgba(240,110,100,'+(F.blush==='red'?0.7:0.35)+')'); }
  if(F.nose==='wrinkle'){ c.strokeStyle=ink; c.lineWidth=3*k; for(const d of [-1,1]){ c.beginPath(); c.moveTo(hx+d*6*k,hy-2*k); c.lineTo(hx+d*12*k,hy+4*k); c.stroke(); } }
  if(F.mark){ c.strokeStyle='rgba(220,80,80,0.6)'; c.lineWidth=3*k; c.beginPath(); c.moveTo(hx-50*k,hy+2*k); c.lineTo(hx-30*k,hy+12*k); c.moveTo(hx-48*k,hy+12*k); c.lineTo(hx-32*k,hy+20*k); c.stroke(); }
  c.restore(); }

// ---- set elements, drawn by kind; x,y = bottom centre (fractions), w,h in px ----
const STE={
  uppers(c,e){ const y=e.y*H, x0=e.x0*W, x1=e.x1*W, h=e.h||300; const n=Math.max(1,Math.round((x1-x0)/240)), w=(x1-x0)/n; c.fillStyle='#f4efe6'; c.fillRect(x0,y-h,x1-x0,h); c.strokeStyle='#ddd3c2'; c.lineWidth=5; for(let i=0;i<n;i++){ const x=x0+i*w; c.strokeRect(x+8,y-h+8,w-16,h-16); f2ell(c,x+w-30,y-30,7,7,'#c9a24a'); } c.fillStyle='rgba(0,0,0,0.08)'; c.fillRect(x0,y,x1-x0,14); },
  rail(c,e){ const x=e.x*W, y=e.y*H, w=e.w||260; rr(c,x-w/2,y,w,10,5,'#b8bec6'); [['ladle',-0.35],['spatula',-0.1],['whisk',0.15],['spoon',0.38]].forEach(([n,f])=>{ const hx=x+f*w; c.strokeStyle='#8f99a3'; c.lineWidth=4; c.beginPath(); c.moveTo(hx,y+10); c.lineTo(hx,y+24); c.stroke(); c.strokeStyle=n==='spoon'?'#c89a5a':'#c9ced4'; c.lineWidth=9; c.lineCap='round'; c.beginPath(); c.moveTo(hx,y+24); c.lineTo(hx,y+110); c.stroke(); if(n==='ladle') f2ell(c,hx,y+122,22,16,'#c9ced4'); if(n==='spatula') rr(c,hx-16,y+104,32,40,6,'#2f2a36'); if(n==='whisk'){ c.lineWidth=3; for(const d of [-10,0,10]){ c.beginPath(); c.ellipse(hx+d*0.3,y+128,8+Math.abs(d),26,0,0,Math.PI*2); c.stroke(); } } if(n==='spoon') f2ell(c,hx,y+120,14,20,'#c89a5a'); }); },
  calendar(c,e){ const x=e.x*W, y=e.y*H; rr(c,x-60,y-150,120,150,6,'#fff'); c.fillStyle='#e5483a'; c.fillRect(x-60,y-150,120,34); c.fillStyle='#fff'; c.font='800 22px Montserrat'; c.textAlign='center'; c.textBaseline='alphabetic'; c.fillText(e.month||'NOV',x,y-126); c.fillStyle='#c9c2b5'; for(let r=0;r<4;r++) for(let q=0;q<5;q++) c.fillRect(x-48+q*20,y-104+r*24,12,12); c.strokeStyle='#e5483a'; c.lineWidth=3; c.beginPath(); c.arc(x+18,y-50,11,0,Math.PI*2); c.stroke(); f2ell(c,x,y-158,5,5,'#8f99a3'); },
  socket(c,e){ const x=e.x*W, y=e.y*H; rr(c,x-26,y-36,52,72,8,'#fafafa'); c.strokeStyle='#ddd'; c.lineWidth=2; c.strokeRect(x-26,y-36,52,72); f2ell(c,x-7,y,3,5,'#8a8a8a'); f2ell(c,x+7,y,3,5,'#8a8a8a'); },
  stove(c,e,t){ const x=e.x*W, y=e.y*H, w=e.w||300; rr(c,x-w/2,y-12,w,16,6,'#3a3440'); for(const d of [-0.25,0.25]){ f2ell(c,x+d*w,y-10,46,10,'#2a2430'); c.strokeStyle='#6f7882'; c.lineWidth=3; c.beginPath(); c.ellipse(x+d*w,y-12,34,7,0,0,Math.PI*2); c.stroke(); } if(e.pava!==false){ c.save(); c.translate(x-0.25*w,y-12); f2kettle(c,0,0,stPx(22)*0.9); c.restore(); if(e.steam){ for(let i=0;i<3;i++){ const ph=(t*0.7+i/3)%1; f2ell(c,x-0.25*w+40+ph*20,y-150-ph*90,12+ph*10,9+ph*8,'rgba(255,255,255,'+(0.5*(1-ph))+')'); } } } },
  fruit(c,e){ const x=e.x*W, y=e.y*H; f2ell(c,x,y-4,64,8,'rgba(60,40,20,0.2)'); [[-34,-38,'#ffd83a'],[0,-46,'#ffd83a'],[32,-38,'#7fb04a'],[-14,-58,'#e5483a'],[18,-62,'#ffd83a']].forEach(([dx,dy,col])=>f2ell(c,x+dx,y+dy,22,19,col)); c.fillStyle='#d9b07a'; c.beginPath(); c.ellipse(x,y-26,74,30,0,0,Math.PI); c.fill(); },
  roll(c,e){ const x=e.x*W, y=e.y*H; f2ell(c,x,y-4,40,6,'rgba(60,40,20,0.2)'); rr(c,x-6,y-150,12,150,4,'#8f99a3'); rr(c,x-34,y-140,68,120,20,'#fffdf8'); c.strokeStyle='#e8e2d6'; c.lineWidth=2; c.beginPath(); c.moveTo(x-34,y-80); c.lineTo(x+34,y-80); c.stroke(); },
  radio(c,e){ const x=e.x*W, y=e.y*H; rr(c,x-60,y-80,120,80,14,'#e5483a'); f2ell(c,x-24,y-38,22,22,'#3a3440'); c.fillStyle='#fffaf0'; c.fillRect(x+6,y-60,40,14); c.strokeStyle='#3a3440'; c.lineWidth=4; c.beginPath(); c.moveTo(x+40,y-80); c.lineTo(x+70,y-150); c.stroke(); },
  floor(c,e){ const y=e.y*H; c.fillStyle='#d8c3a0'; c.fillRect(0,y,W,H-y); c.strokeStyle='rgba(140,110,70,0.25)'; c.lineWidth=3; for(let x=-H;x<W;x+=90){ c.beginPath(); c.moveTo(x,H); c.lineTo(x+(H-y)*0.6,y); c.stroke(); } },
  frame(c,e){ const x=e.x*W, y=e.y*H, w=e.w||130, h=e.h||100; rr(c,x-w/2,y-h,w,h,6,'#8a5a34'); c.fillStyle='#bfe0f0'; c.fillRect(x-w/2+12,y-h+12,w-24,h-24); f2ell(c,x-10,y-30,26,14,'#4f9a45'); f2ell(c,x+22,y-h+34,12,12,'#ffd83a'); },
  wall(c,e){ c.fillStyle=e.paint||'#cfe3c6'; c.fillRect(0,0,W,H); const ty=(e.tileTop??0.42)*H; c.fillStyle=e.tile||'#f3ead6'; c.fillRect(0,ty,W,H-ty); c.strokeStyle=e.joint||'rgba(150,140,120,0.35)'; c.lineWidth=2; for(let x=0;x<W;x+=54){ c.beginPath(); c.moveTo(x,ty); c.lineTo(x,H); c.stroke(); } for(let y=ty;y<H;y+=54){ c.beginPath(); c.moveTo(0,y); c.lineTo(W,y); c.stroke(); } c.fillStyle='rgba(0,0,0,0.06)'; c.fillRect(0,ty-6,W,6); },
  window(c,e,t,S){ const w=e.w||330, h=e.h||300, x=e.x*W-w/2, y=e.y*H-h; const sky=S.light==='early'?['#cfe0ef','#f3d3c8']:['#7fc3ef','#cfeaf8'];
    const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,sky[0]); g.addColorStop(1,sky[1]); c.fillStyle=g; c.fillRect(x,y,w,h);
    if(e.cloud!==false){ const cx=x+w*0.25+((t*6)%(w*0.6)); f2ell(c,cx,y+h*0.22,34,13,'rgba(255,255,255,0.9)'); f2ell(c,cx+22,y+h*0.19,22,12,'rgba(255,255,255,0.9)'); }
    if(e.tree){ const tc=S.light==='early'?'#3d6b3a':'#4f9a45'; f2ell(c,x+w*0.62,y+h*0.72,w*0.42,h*0.34,tc); f2ell(c,x+w*0.3,y+h*0.85,w*0.3,h*0.26,f2shade(tc,-0.1)); for(let i=0;i<5;i++) f2ell(c,x+w*(0.35+0.11*i),y+h*(0.66+0.07*Math.sin(i*2)),11,13,S.light==='early'?'#d9c860':'#ffd83a'); }
    c.strokeStyle='#fafafa'; c.lineWidth=16; c.strokeRect(x,y,w,h); c.lineWidth=9; c.beginPath(); c.moveTo(x+w/2,y); c.lineTo(x+w/2,y+h); c.stroke();
    const sway=Math.sin(t*3.1)*(e.wind??1)*8; for(const sd of [-1,1]){ c.fillStyle=e.curtain||'#f2c53d'; c.beginPath(); const cx=sd<0?x-18:x+w+18; c.moveTo(cx-sd*0,y-14); c.lineTo(cx+sd*(-70),y-14); c.quadraticCurveTo(cx+sd*(-60)+sway,y+h*0.45,cx+sd*(-40)+sway*1.4,y+h*0.62); c.lineTo(cx,y+h*0.62); c.closePath(); c.fill(); c.strokeStyle='#fff'; c.lineWidth=4; c.stroke(); }
    rr(c,x-40,y-26,w+80,14,7,'#8a5a34'); },
  sun(c,e,t,S){ if(S.light!=='sun'&&S.light!=='morning') return; c.save(); c.globalCompositeOperation='lighter'; const x=e.x*W, y=e.y*H; const g=c.createRadialGradient(x,y,10,x,y,e.r||360); g.addColorStop(0,'rgba(255,214,150,'+(S.light==='sun'?0.28:0.18)+')'); g.addColorStop(1,'rgba(255,214,150,0)'); c.fillStyle=g; c.fillRect(x-(e.r||360),y-(e.r||360),2*(e.r||360),2*(e.r||360)); c.restore(); },
  shelf(c,e){ const x=e.x*W, y=e.y*H, w=e.w||260; rr(c,x-w/2,y,w,14,4,'#8a5a34'); const J=e.jars||[['#f4f1ea','#fff'],['#5b3a22','#8a5a34'],['#6f9440','#8aa955']]; J.forEach((j,i)=>{ const jx=x-w/2+40+i*62; rr(c,jx-22,y-62,44,62,10,'rgba(230,240,245,0.7)'); rr(c,jx-20,y-40,40,38,8,j[0]); rr(c,jx-24,y-70,48,12,4,'#c9ced4'); }); if(e.plant!==false){ const px=x+w/2-36; rr(c,px-20,y-44,40,44,8,'#fff'); f2ell(c,px,y-62,26,22,'#4f9a45'); f2ell(c,px-14,y-74,14,12,'#62b257'); } },
  clock(c,e){ const x=e.x*W, y=e.y*H, r=e.r||52; f2ell(c,x,y,r+6,r+6,'#2f2a36'); f2ell(c,x,y,r,r,'#fffaf0'); c.fillStyle='#2f2a36'; for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; c.fillRect(x+Math.sin(a)*(r-10)-2,y-Math.cos(a)*(r-10)-2,4,4); }
    const [hh,mm]=String(e.time||'8:00').split(':').map(Number); const ah=((hh%12)+mm/60)/12*Math.PI*2, am=mm/60*Math.PI*2; c.strokeStyle='#2f2a36'; c.lineCap='round'; c.lineWidth=7; c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.sin(ah)*r*0.5,y-Math.cos(ah)*r*0.5); c.stroke(); c.lineWidth=5; c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.sin(am)*r*0.78,y-Math.cos(am)*r*0.78); c.stroke(); const as=(E._T||0)%60/60*Math.PI*2; c.strokeStyle='#e5483a'; c.lineWidth=2; c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.sin(as)*r*0.85,y-Math.cos(as)*r*0.85); c.stroke(); },
  fridge(c,e){ const w=e.w||300, h=e.h||820, x=e.x*W-w/2, y=e.y*H-h; rr(c,x,y,w,h,26,'#f4f6f8'); c.strokeStyle='#cfd5db'; c.lineWidth=4; c.beginPath(); c.moveTo(x+8,y+h*0.34); c.lineTo(x+w-8,y+h*0.34); c.stroke(); rr(c,x+18,y+h*0.12,12,90,6,'#b8c0c8'); rr(c,x+18,y+h*0.42,12,140,6,'#b8c0c8');
    if(e.drawing!==false){ rr(c,x+w*0.38,y+h*0.42,w*0.44,w*0.34,4,'#fff'); f2ell(c,x+w*0.6,y+h*0.42+w*0.12,w*0.07,w*0.07,'#ffc21a'); c.strokeStyle='#4f9a45'; c.lineWidth=5; c.beginPath(); c.moveTo(x+w*0.42,y+h*0.42+w*0.3); c.lineTo(x+w*0.78,y+h*0.42+w*0.3); c.stroke(); }
    [['#e5483a',0.5,0.16],['#ffc21a',0.7,0.2],['#3b82f6',0.62,0.27]].forEach(([col,fx,fy])=>f2ell(c,x+w*fx,y+h*fy,14,14,col));
    if(e.top) e.top.forEach(o=>{ if(o==='onions'){ rr(c,x+w*0.25,y-46,110,46,10,'#b98a4e'); f2ell(c,x+w*0.25+32,y-48,20,18,'#d9a35b'); f2ell(c,x+w*0.25+70,y-50,22,20,'#c98f4b'); } if(o==='bottle') STP.bottle(c,x+w*0.75,y,1,{}); }); },
  door(c,e){ const w=e.w||230, h=e.h||760, x=e.x*W-w/2, y=e.y*H-h; c.fillStyle='#2f2a36'; c.fillRect(x,y,w,h); const op=e.open??0.6; c.fillStyle='#f7f3ea'; c.beginPath(); c.moveTo(x,y); c.lineTo(x+w*(1-op*0.7),y+22); c.lineTo(x+w*(1-op*0.7),y+h-6); c.lineTo(x,y+h); c.closePath(); c.fill(); c.strokeStyle='#d8d0c0'; c.lineWidth=4; c.stroke(); f2ell(c,x+w*(1-op*0.7)-24,y+h*0.52,9,9,'#c9a24a'); c.strokeStyle='#e7dcc8'; c.lineWidth=14; c.strokeRect(x-7,y-7,w+14,h+7); },
  lamp(c,e){ if(e.on===undefined) return; const x=e.x*W; c.strokeStyle='#2f2a36'; c.lineWidth=4; c.beginPath(); c.moveTo(x,0); c.lineTo(x,(e.y||0.1)*H); c.stroke(); const y=(e.y||0.1)*H; c.fillStyle='#fffaf0'; c.beginPath(); c.ellipse(x,y+20,70,34,0,Math.PI,0); c.fill(); if(e.on){ c.save(); c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(x,y+40,10,x,y+400,520); g.addColorStop(0,'rgba(255,220,150,0.35)'); g.addColorStop(1,'rgba(255,220,150,0)'); c.fillStyle=g; c.fillRect(x-560,y,1120,900); c.restore(); } },
  chair(c,e){ const x=e.x*W, y=e.y*H, s=(e.s||1); c.fillStyle='#9a6a3e'; c.fillRect(x-110*s,y-420*s,18*s,420*s); c.fillRect(x+92*s,y-420*s,18*s,420*s); rr(c,x-120*s,y-420*s,240*s,24*s,8*s,'#8a5a34'); rr(c,x-120*s,y-340*s,240*s,18*s,8*s,'#8a5a34'); rr(c,x-130*s,y-200*s,260*s,30*s,10*s,'#d9b56b'); c.fillRect(x-110*s,y-170*s,18*s,170*s); c.fillRect(x+92*s,y-170*s,18*s,170*s); if(e.towel!==false){ rr(c,x+20*s,y-430*s,80*s,110*s,6*s,'#fff'); c.fillStyle='#e5483a'; c.fillRect(x+20*s,y-400*s,80*s,8*s); c.fillRect(x+20*s,y-370*s,80*s,8*s); } },
  counter(c,e,t,S){ const y=e.y*H, x0=(e.x0??0)*W, x1=(e.x1??1)*W; rr(c,x0-20,y,x1-x0+40,30,8,'#d9b07a'); c.fillStyle='#b98a52'; c.fillRect(x0-20,y+22,x1-x0+40,8); c.fillStyle='#f7f4ee'; c.fillRect(x0,y+30,x1-x0,H-y); c.strokeStyle='#ddd6ca'; c.lineWidth=5; for(let x=x0;x<x1;x+=260){ c.strokeRect(x+10,y+50,240,H-y-40); f2ell(c,x+130+(x/260%2?-90:90),y+110,9,9,'#c9a24a'); }
    if(S.sunPatch){ c.save(); c.globalCompositeOperation='lighter'; c.fillStyle='rgba(255,200,120,0.18)'; c.beginPath(); c.moveTo(S.sunPatch[0]*W,y); c.lineTo(S.sunPatch[1]*W,y); c.lineTo(S.sunPatch[1]*W+120,y+30); c.lineTo(S.sunPatch[0]*W+120,y+30); c.closePath(); c.fill(); c.restore(); } },
  sink(c,e){ const x=e.x*W, y=e.y*H, w=e.w||330; rr(c,x-w/2,y-6,w,22,8,'#c9ced4'); c.fillStyle='#8f99a3'; c.beginPath(); c.ellipse(x,y+4,w/2-16,12,0,0,Math.PI*2); c.fill();
    // tap
    c.strokeStyle='#dfe4ea'; c.lineWidth=16; c.lineCap='round'; c.beginPath(); c.lineWidth=12; c.moveTo(x+w*0.36,y-4); c.lineTo(x+w*0.36,y-62); c.quadraticCurveTo(x+w*0.36,y-86,x+w*0.2,y-86); c.lineTo(x+w*0.16,y-72); c.stroke(); f2ell(c,x+w*0.42,y-34,12,8,'#aab1b9');
    if(e.foam){ const f=e.foam; for(let row=0;row<3;row++) for(let i=0;i<9;i++){ const a=(i+0.5*row)/9, dome=Math.sin(Math.PI*clamp(a,0,1)); const r=(16+prand(i*7+row)*14)*f*(1-row*0.18); f2ell(c,x-w*0.4+a*w*0.8,y+2-row*16*f-dome*18*f,r*1.25,r,row%2?'#ffffff':'#eef6ff'); } c.strokeStyle='rgba(180,200,220,0.5)'; c.lineWidth=2; }
    if(e.yerba) f2ell(c,x-30,y-2,34,12,'#4f6e2e'); },
  sinkLip(c,e){ const x=e.x*W, y=e.y*H, w=e.w||330; rr(c,x-w/2,y+2,w,20,6,'#c9ced4'); c.fillStyle='rgba(255,255,255,0.5)'; c.fillRect(x-w/2+10,y+4,w-20,4); },
  water(c,e,t){ if(!e.on) return; const x=e.x*W, y0=e.y0*H, y1=e.y1*H; c.strokeStyle='rgba(170,220,255,0.9)'; c.lineWidth=12+Math.sin(t*30)*2; c.lineCap='round'; c.beginPath(); c.moveTo(x,y0); c.lineTo(x,y1); c.stroke(); for(let q=0;q<4;q++){ const ph=(t*2.6+q/4)%1; f2ell(c,x+(q-1.5)*16,y1-6+ph*18,5,6,'rgba(170,220,255,'+(0.8*(1-ph))+')'); } },
  rack(c,e){ const x=e.x*W, y=e.y*H; c.strokeStyle='#e8e8ea'; c.lineWidth=6; c.strokeRect(x-90,y-40,180,40); for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(x-80+i*40,y-40); c.lineTo(x-80+i*40,y-62); c.stroke(); } if(e.plates!==false){ f2ell(c,x-50,y-44,10,40,'#fff'); f2ell(c,x-28,y-44,10,40,'#f4f1ea'); } if(e.cup!==false){ rr(c,x+16,y-46,40,40,10,'#3b82f6'); } (e.on||[]).forEach(o=>{ if(o==='mate') f2mate(c,x+60,y-80,74,'calabaza',0,{rot:Math.PI,empty:true,nobomb:true}); if(o==='bombilla'){ c.strokeStyle='#c9d1d9'; c.lineWidth=7; c.beginPath(); c.moveTo(x-70,y-14); c.lineTo(x+40,y-34); c.stroke(); } }); },
  pot(c,e){ const x=e.x*W, y=e.y*H, s=e.s||1; rr(c,x-90*s,y-120*s,180*s,120*s,20*s,'#b8bec6'); c.fillStyle='#2a2420'; c.beginPath(); c.ellipse(x,y-118*s,86*s,18*s,0,0,Math.PI*2); c.fill(); for(let i=0;i<9;i++) f2ell(c,x-60*s+i*15*s,y-118*s+Math.sin(i*2)*5*s,9*s,5*s,'#463a2c'); rr(c,x-112*s,y-104*s,26*s,14*s,6*s,'#8f99a3'); rr(c,x+86*s,y-104*s,26*s,14*s,6*s,'#8f99a3'); c.save(); c.translate(x+22*s,y-120*s); c.rotate(0.18); rr(c,-7*s,-120*s,14*s,130*s,6*s,'#c89a5a'); f2ell(c,0,-124*s,14*s,20*s,'#c89a5a'); c.restore(); },
  plate(c,e){ const x=e.x*W, y=e.y*H; f2ell(c,x,y-6,80,16,'#fff'); if(e.medialunas!==false){ for(const d of [-28,22]){ c.save(); c.translate(x+d,y-22); c.fillStyle='#d99a46'; c.beginPath(); c.arc(0,0,26,Math.PI*1.05,Math.PI*1.95); c.lineTo(20,6); c.arc(0,6,18,Math.PI*1.9,Math.PI*1.1,true); c.closePath(); c.fill(); c.restore(); } } if(e.napkin) rr(c,x-60,y-46,120,40,8,'rgba(255,255,255,0.85)'); },
  sill(c,e){ const x=e.x*W, y=e.y*H, w=e.w||380; rr(c,x-w/2,y,w,22,6,'#fafafa'); if(e.basil!==false){ rr(c,x-w/2+20,y-50,50,50,8,'#c66a3a'); f2ell(c,x-w/2+45,y-66,30,24,'#4f9a45'); f2ell(c,x-w/2+34,y-82,14,12,'#62b257'); } (e.on||[]).forEach(o=>{ if(o==='mate'){ f2mate(c,x+40,y-76,78,'calabaza',0,{rot:Math.PI,empty:true,nobomb:true}); } if(o==='bombilla'){ c.strokeStyle='#c9d1d9'; c.lineWidth=7; c.beginPath(); c.moveTo(x+90,y-6); c.lineTo(x+170,y-6); c.stroke(); } }); },
  under(c,e){ if(!e.open) return; const x=e.x*W, y=e.y*H; c.fillStyle='#3a3440'; c.fillRect(x-120,y,240,260); rr(c,x-60,y+90,120,150,14,'#8f99a3'); c.fillStyle='#6f7882'; c.fillRect(x-60,y+90,120,16); }
};
// ---- props: bottom centre at (0,0), scale k ----
const stPx=cm=>3.4*(cm+12);
const STP={
  bottle(c,x,y,k,o){ k*=stPx(25)/186; c.save(); c.translate(x,y); if(o.rot) c.rotate(o.rot); const dent=o.dent?10:0; c.fillStyle='#3fae54'; c.beginPath(); c.moveTo(-34*k,0); c.lineTo(34*k,0); c.lineTo(34*k,-110*k); c.quadraticCurveTo((34-dent)*k,-140*k,22*k,-160*k); c.lineTo(-22*k,-160*k); c.quadraticCurveTo((-34+dent)*k,-140*k,-34*k,-110*k); c.closePath(); c.fill(); rr(c,-14*k,-186*k,28*k,28*k,6*k,'#fff'); rr(c,-26*k,-110*k,52*k,64*k,8*k,'#fffaf0'); f2ell(c,0,-80*k,15*k,13*k,'#ffd83a'); f2ell(c,10*k,-92*k,6*k,4*k,'#4f9a45'); c.restore(); },
  sponge(c,x,y,k,o){ c.save(); c.translate(x,y); if(o.rot) c.rotate(o.rot); const sq=o.wiggle?1+0.06*Math.sin((E._T||0)*28):1; c.scale(1/sq,sq); rr(c,-40*k,-44*k,80*k,44*k,12*k,'#ffd84a'); rr(c,-40*k,-56*k,80*k,16*k,7*k,'#3a9e4a'); c.fillStyle='rgba(255,255,255,0.35)'; c.fillRect(-36*k,-40*k,72*k,5*k); for(let i=0;i<9;i++) f2ell(c,(-30+(i%5)*15)*k,(-30+Math.floor(i/5)*14+(i%2)*3)*k,3.4*k,2.8*k,'#d9a91a'); c.restore(); },
  bigsponge(c,x,y,k,o){ c.save(); c.translate(x,y); rr(c,-120*k,-150*k,240*k,150*k,20*k,'#ffd84a'); for(let i=0;i<26;i++) f2ell(c,(-100+prand(i)*200)*k,(-130+prand(i+9)*110)*k,(5+prand(i+3)*9)*k,(5+prand(i+3)*9)*k,'#d9a91a'); c.restore(); },
  termo(c,x,y,k,o){ k*=stPx(32)/128; f2termo(c,x,y,128*k,o.color||'#2f9e44',{rot:o.rot}); if(o.stickers!==false){ f2ell(c,x-6*k,y-60*k,9*k,9*k,'#fff'); f2ell(c,x+6*k,y-88*k,8*k,8*k,'#3b82f6'); } },
  yerba(c,x,y,k,o){ f2yerba(c,x,y,stPx(25),'#e5483a'); },
  mate(c,x,y,k,o){ if(o.rot&&Math.abs(o.rot-Math.PI)<0.2) y-=78*k; f2mate(c,x,y,76*k,'calabaza',E._T||0,{rot:o.rot||0,steam:o.steam,empty:o.empty,nobomb:o.nobomb}); if(o.foam){ const f=o.foam; for(let i=0;i<9;i++) f2ell(c,x+(-26+i*6.5)*k,y-(60+Math.sin(i*1.7)*6)*k-f*34*k*Math.sin(i/8*Math.PI),(14+4*Math.sin(i))*k*(0.6+f*0.6),(12+3*Math.cos(i))*k*(0.6+f*0.6),i%2?'#fff':'#eef6ff'); if(f>0.6){ for(let i=0;i<3;i++) rr(c,x+(-30+i*24)*k,y-60*k,10*k,(30+i*14)*f*k,5*k,'#fff'); } } },
  bombilla(c,x,y,k,o){ c.save(); c.translate(x,y); if(o.rot) c.rotate(o.rot); c.strokeStyle='#c9d1d9'; c.lineCap='round'; c.lineWidth=7*k; c.beginPath(); c.moveTo(0,0); c.lineTo(0,-120*k); c.stroke(); f2ell(c,0,-4*k,8*k,11*k,'#aab1b9'); c.restore(); }
};
// ---- effects ----
function stFx(c,f,u,t,S){ const a=clamp((u-f.u0)/Math.max(0.001,(f.u1??f.u0+0.3)-f.u0)); if(u<f.u0||u>(f.u1??f.u0+0.3)+(f.hold??0)) return; const P=f.at?S.anchor(f.at):[f.x*W,f.y*H];
  if(f.kind==='stream'){ const Q0=f.to?S.anchor(f.to):[f.tx*W,f.ty*H], Q=[Q0[0]+(f.toDx||0),Q0[1]+(f.toDy||0)]; const g=Math.min(1,a*4); const ex=P[0]+(Q[0]-P[0])*g, ey=P[1]+(Q[1]-P[1])*g; c.strokeStyle=f.color||'#4fc25e'; c.lineWidth=(f.w||12)+Math.sin(t*30)*1.5; c.lineCap='round'; c.beginPath(); c.moveTo(P[0],P[1]); c.quadraticCurveTo(P[0]+(ex-P[0])*0.15,P[1]+(ey-P[1])*0.6,ex,ey); c.stroke(); c.strokeStyle='rgba(255,255,255,0.45)'; c.lineWidth=3; c.beginPath(); c.moveTo(P[0]-2,P[1]+4); c.quadraticCurveTo(P[0]+(ex-P[0])*0.15-2,P[1]+(ey-P[1])*0.6,ex-2,ey); c.stroke(); if(g>=1) for(let i=0;i<3;i++){ const ph=(t*3+i/3)%1; f2ell(c,Q[0]+(i-1)*10,Q[1]-ph*20,4,4,f.color||'#4fc25e'); } }
  if(f.kind==='bubbles'){ const n=f.n||5; for(let i=0;i<n;i++){ const ph=((t*(f.speed||0.6))+i/n)%1; if(f.once&&a<i/n) continue; const r=(f.r||14)*(0.6+prand(i)*0.8); const x=P[0]+(prand(i+3)-0.5)*(f.spread||80)+Math.sin(t*3+i)*8, y=P[1]-ph*(f.rise||260); c.save(); c.globalAlpha=1-ph*0.7; c.fillStyle='rgba(235,248,255,0.35)'; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill(); c.strokeStyle='rgba(255,255,255,0.95)'; c.lineWidth=3; c.stroke(); c.strokeStyle='rgba(200,150,255,0.6)'; c.beginPath(); c.arc(x,y,r-3,0.2,1.2); c.stroke(); f2ell(c,x-r*0.35,y-r*0.35,r*0.2,r*0.14,'#fff'); c.restore(); } }
  if(f.kind==='bigbubble'){ const r=f.r||50; const x=P[0]+(f.dx||0)*W*a, y=P[1]-(f.rise||200)*a; if(a>=0.98) { c.strokeStyle='rgba(255,255,255,0.9)'; c.lineWidth=4; for(let i=0;i<8;i++){ const an=i/8*Math.PI*2; c.beginPath(); c.moveTo(x+Math.cos(an)*r*0.7,y+Math.sin(an)*r*0.7); c.lineTo(x+Math.cos(an)*r*1.1,y+Math.sin(an)*r*1.1); c.stroke(); } return; } c.fillStyle='rgba(235,248,255,0.3)'; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill(); c.strokeStyle='rgba(255,255,255,0.95)'; c.lineWidth=4; c.stroke(); c.strokeStyle='rgba(255,200,120,0.6)'; c.beginPath(); c.arc(x,y,r-5,3.6,4.6); c.stroke(); f2ell(c,x-r*0.35,y-r*0.35,r*0.18,r*0.12,'#fff'); if(f.lemon) f2ell(c,x+r*0.2,y+r*0.15,r*0.22,r*0.18,'rgba(255,216,58,0.8)'); }
  if(f.kind==='stars'){ for(let i=0;i<3;i++){ const an=t*5+i/3*Math.PI*2; const x=P[0]+Math.cos(an)*90, y=P[1]-20+Math.sin(an)*26; c.save(); c.translate(x,y); c.fillStyle='#ffd83a'; c.beginPath(); for(let j=0;j<10;j++){ const rr2=j%2?8:20, aa=j/10*Math.PI*2-Math.PI/2; c.lineTo(Math.cos(aa)*rr2,Math.sin(aa)*rr2); } c.closePath(); c.fill(); c.restore(); } }
  if(f.kind==='notes'){ for(let i=0;i<2;i++){ const ph=(t*0.8+i*0.5)%1; const x=P[0]+30+ph*70+i*20, y=P[1]-ph*120; c.save(); c.globalAlpha=1-ph; c.fillStyle='#2f2a36'; f2ell(c,x,y,10,8,'#2f2a36'); c.fillRect(x+8,y-40,4,40); c.fillRect(x+8,y-40,18,6); c.restore(); } }
  if(f.kind==='wavy'){ c.strokeStyle='#5fb84a'; c.lineWidth=6; c.lineCap='round'; for(const d of [-1,1]){ c.beginPath(); for(let i=0;i<=20;i++){ const yy=P[1]-60+i*6; const xx=P[0]+d*(f.dx||110)+Math.sin(i*0.9+t*10)*8; i?c.lineTo(xx,yy):c.moveTo(xx,yy); } c.stroke(); } }
  if(f.kind==='sparkle'){ const s=(f.s||30)*Math.sin(a*Math.PI); c.fillStyle='#fffbe0'; c.beginPath(); c.moveTo(P[0],P[1]-s); c.lineTo(P[0]+s*0.2,P[1]-s*0.2); c.lineTo(P[0]+s,P[1]); c.lineTo(P[0]+s*0.2,P[1]+s*0.2); c.lineTo(P[0],P[1]+s); c.lineTo(P[0]-s*0.2,P[1]+s*0.2); c.lineTo(P[0]-s,P[1]); c.lineTo(P[0]-s*0.2,P[1]-s*0.2); c.closePath(); c.fill(); }
  if(f.kind==='drops'){ for(let i=0;i<(f.n||4);i++){ const ph=(t*1.8+i/(f.n||4))%1; f2ell(c,P[0]+(i-1.5)*12,P[1]+ph*(f.fall||60),5,7,'rgba(255,255,255,'+(1-ph)+')'); } }
  if(f.kind==='lump'){ const x=P[0], y=P[1]+(f.fall||120)*a*a; f2ell(c,x,y,30,18,'#4f6e2e'); f2ell(c,x-12,y-6,14,9,'#6f8f3e'); }
  if(f.kind==='flecks'){ for(let i=0;i<3;i++){ const ph=(t*2+i/3)%1; f2ell(c,P[0]+(i-1)*40+ph*30*(i-1),P[1]-ph*90+ph*ph*120,5,4,'#6e3618'); } }
  if(f.kind==='puff'){ for(let i=0;i<4;i++) f2ell(c,P[0]+(f.dx||-40)*a+i*10,P[1]-30*a,(10+i*3)*(1-a*0.5),(8+i*2),'rgba(255,255,255,'+(0.8*(1-a))+')'); }
}
// ---- cutaway: the gourd cut in half, with pores; soap goes in and comes out ----
function stCut(c,p,u,t){ const cx=W*0.56, base=H*0.72, s=p.size||700; const hic=u>0.78&&u<0.86?-Math.sin((u-0.78)/0.08*Math.PI)*40:0;
  c.save(); c.translate(cx,base+hic); const op=clamp((u-0.08)/0.1)*(1-clamp((u-0.92)/0.06));
  f2mate(c,0,0,s,'calabaza',t,{});
  if(op>0){ c.save(); c.globalAlpha=op; const rx=s*0.42, ry=s*0.44, cy=-s*0.48; c.fillStyle='#e9c79a'; c.beginPath(); c.ellipse(0,cy,rx,ry,0,0,Math.PI*2); c.fill();
    const gw=s*0.08; c.fillStyle='#c98f58'; c.beginPath(); c.ellipse(0,cy,rx,ry,0,0,Math.PI*2); c.ellipse(0,cy,rx-gw,ry-gw,0,0,Math.PI*2,true); c.fill('evenodd');
    const soap=clamp((u-0.3)/0.3), back=clamp((u-0.6)/0.2);
    for(let i=0;i<260;i++){ const an=prand(i)*Math.PI*2, d=1-prand(i+5)*gw/Math.min(rx,ry)*0.95; const x=Math.cos(an)*rx*d, y=cy+Math.sin(an)*ry*d; f2ell(c,x,y,3.2,3.2,(i/260<soap)?'#6fd06a':'#8a5a2e'); }
    c.fillStyle='rgba(120,90,40,0.85)'; c.beginPath(); c.ellipse(0,cy+ry*0.35,rx-gw,ry*0.45,0,0,Math.PI); c.fill(); if(back>0){ c.fillStyle='rgba(111,208,106,'+(0.45*back)+')'; c.beginPath(); c.ellipse(0,cy+ry*0.35,rx-gw,ry*0.45,0,0,Math.PI); c.fill(); for(let i=0;i<6;i++){ const ph=(t*0.9+i/6)%1; f2ell(c,(prand(i)-0.5)*rx,cy+ry*0.7-ph*ry*0.5,6,6,'rgba(255,255,255,0.8)'); } }
    f2ell(c,0,cy-ry*0.55,rx-gw,ry*0.22,'#5f9a3a'); for(let i=0;i<30;i++) f2ell(c,(prand(i)-0.5)*(rx-gw)*1.6,cy-ry*0.55+(prand(i+4)-0.5)*ry*0.25,4,3,'#7fb04a');
    // soap drops sliding into the wall
    if(u>0.3&&u<0.62){ for(let i=0;i<10;i++){ const ph=clamp((u-0.3-i*0.025)/0.08); if(ph<=0||ph>=1) continue; const an=Math.PI*(0.15+i*0.07); f2ell(c,Math.cos(an)*(rx-gw*1.6)*(1-ph*0.1),cy+Math.sin(an)*(ry-gw*1.6),9,11,'#4fc25e'); } }
    c.restore(); }
  // eyes on the outer curve
  const ey=-s*0.62, sc=u>0.78?1.5:1; for(const d of [-1,1]){ f2ell(c,-s*0.3+d*s*0.07,ey,10*sc,12*sc,'#1b120e'); f2ell(c,-s*0.3+d*s*0.07-3,ey-4,3,3,'#fff'); } c.strokeStyle='#1b120e'; c.lineWidth=5; c.beginPath(); c.moveTo(-s*0.3-s*0.1,ey-26); c.lineTo(-s*0.3-s*0.04,ey-34); c.moveTo(-s*0.3+s*0.04,ey-34); c.lineTo(-s*0.3+s*0.1,ey-26); c.stroke();
  c.restore(); if(u>0.8){ const ph=clamp((u-0.8)/0.2); c.save(); c.globalAlpha=1-ph*0.5; const x=cx+s*0.12, y=base-s*1.25-ph*260; c.fillStyle='rgba(235,248,255,0.35)'; c.beginPath(); c.arc(x,y,34,0,Math.PI*2); c.fill(); c.strokeStyle='#fff'; c.lineWidth=4; c.stroke(); c.restore(); } }

// ---- the stage template ----
T.stage=(p={})=>{ const s=new THREE.Scene(); s.background=new THREE.Color('#000'); const cam=newCam(40); const cues=[];
  (p.sounds||[]).forEach(q=>cues.push({u:q.u,type:q.type||'pop'}));
  return { scene:s, camera:cam, aperture:0, maxblur:0, no3d:true, cues, update(){ return 5; }, overlay:(c,u,t,sh)=>drawStage(c,p,u,t,sh) }; };
function drawStage(c,p,u,t,sh){ E._T=t; const S={light:p.light||'morning', sunPatch:p.sunPatch, anchors:{}}; S.anchor=(a)=>{ if(Array.isArray(a)) return [a[0]*W,a[1]*H]; const v=S.anchors[a]; return v||[W/2,H/2]; };
  c.save();
  // camera: keyframes of zoom z and centre c (fractions); a shake adds a small jolt
  const ck=stKeys((p.cam||[]).map(k=>({...k,cx:k.c?k.c[0]:0.5,cy:k.c?k.c[1]:0.5})),u); const z=ck.z||1; let cx=ck.cx??0.5, cy=ck.cy??0.5;
  { const nx=(p.cam||[]).find(k=>k.u>u+1e-6), pv=[...(p.cam||[])].reverse().find(k=>k.u<=u+1e-6); if(nx&&pv&&nx.c&&pv.c){ const sp=Math.max(0.001,nx.dur??(nx.u-pv.u)); const r=ease(clamp((u-(nx.u-sp))/sp)); cx=pv.c[0]+(nx.c[0]-pv.c[0])*r; cy=pv.c[1]+(nx.c[1]-pv.c[1])*r; } }
  cx=clamp(cx,0.5/z,1-0.5/z); cy=clamp(cy,0.5/z,1-0.5/z); let shx=0, shy=0; (p.shake||[]).forEach(q=>{ if(u>=q.u0&&u<=q.u1){ shx+=Math.sin(t*70)*(q.a||4); shy+=Math.cos(t*61)*(q.a||4); } });
  c.translate(W/2+shx,H/2+shy); c.scale(z,z); c.translate(-cx*W,-cy*H);
  const els=(p.set&&p.set.elements)||[]; const L=(name)=>els.filter(e=>(e.layer||'back')===name).forEach(e=>{ const st=(p.state||{})[e.id]; const ee=st?{...e,...stKeys(st,u)}:e; if(STE[ee.kind]) STE[ee.kind](c,ee,t,S); });
  if(p.cut){ STE.wall(c,{paint:'#cfe3c6',tile:'#f3ead6',tileTop:0.42}); L('back'); c.fillStyle='rgba(243,234,214,0.55)'; c.fillRect(-W,-H,3*W,3*H); STE.counter(c,{y:0.72,x0:0,x1:1},t,S); (p.props||[]).forEach(pp=>{ const k=stKeys(pp.keys,u); if(STP[pp.kind]) STP[pp.kind](c,k.x*W,k.y*H,k.s||1,k); }); stCut(c,p.cut,u,t); (p.fx||[]).forEach(f=>stFx(c,f,u,t,S)); c.restore(); return; }
  L('back');
  const people=(p.people||[]).map((q,i)=>{ const k=stKeys(q.keys,u); return {q,k,i}; });
  const draw=(o)=>{ const {q,k,i}=o; if(k.hide) return; const look=q.look||{}; const S0=k.s||520;
    if(k.wiggleR&&k.R) k.R=[k.R[0]+Math.sin(t*14)*k.wiggleR,k.R[1]+Math.cos(t*14)*k.wiggleR*0.5]; if(k.wiggleL&&k.L) k.L=[k.L[0]+Math.sin(t*14)*k.wiggleL,k.L[1]+Math.cos(t*14)*k.wiggleL*0.5];
    const obj={ ...look, x:k.x*W, y:k.y*H, s:S0, flip:!!k.flip, act:k.act||null, hold:k.hold||null, item:k.item||null, mate:k.mate, face:'smile', sit:!!k.sit, i, dur:1, delay:-1, armL:k.L, armR:k.R, carry:k.carry, mateEmpty:k.mateEmpty, mateNoBomb:k.mateNoBomb, stage:true, id:q.id, gripL:(p.props||[]).some(pp=>{ const kk=stKeys(pp.keys,u); return !kk.hide&&kk.at===q.id+'.L'; }), gripR:(p.props||[]).some(pp=>{ const kk=stKeys(pp.keys,u); return !kk.hide&&kk.at===q.id+'.R'; }) };
    c.save(); if(k.lean){ c.translate(obj.x,obj.y); c.rotate(k.lean); c.translate(-obj.x,-obj.y); }
    E._stFace=k.face||'smile'; E._stTilt=k.tilt||0; obj.gripR=obj.gripR||(k.press||[]).includes('R')||(k.pressFront||[]).includes('R'); obj.gripL=obj.gripL||(k.press||[]).includes('L')||(k.pressFront||[]).includes('L'); const hands=f2person(c,obj,t,1); E._stFace=null; E._stTilt=0; if(E._stArms&&E._stArms[q.id]) E._stArms[q.id].lean=k.lean||0;
    if(hands&&k.lean){ const rot=pt=>{ const dx=pt[0]-obj.x, dy=pt[1]-obj.y, cs=Math.cos(k.lean), sn=Math.sin(k.lean); return [obj.x+dx*cs-dy*sn, obj.y+dx*sn+dy*cs]; }; hands.L=rot(hands.L); hands.R=rot(hands.R); }
    if(hands){ S.anchors[q.id+'.L']=hands.L; S.anchors[q.id+'.R']=hands.R; { const kk2=(k.s||520)/520, ms=76*kk2; S.anchors[q.id+'.mate']=[hands.R[0]-ms*0.3,hands.R[1]+ms*0.36-ms*0.78]; } const kk=S0/520; S.anchors[q.id+'.head']=[obj.x+(k.lean?Math.sin(k.lean)*420*kk:0),obj.y-420*kk]; S.anchors[q.id+'.mouth']=[obj.x+(obj.flip?-1:1)*0,obj.y-394*kk]; }
    c.restore(); };
  // props that stand in the set (not in a hand) behind the counter line go first
  const propDraw=(front,held)=>(p.props||[]).forEach(pp=>{ const k=stKeys(pp.keys,u); if(k.hide) return; if(!!k.front!==front) return; if(held!==undefined&&!!k.at!==held) return; if(!k.at&&pp.kind!=='bigsponge'){ const sw=({bottle:44,termo:40,yerba:46,mate:40,sponge:46})[pp.kind]||36; f2ell(c,(k.x||0)*W,(k.y||0)*H+2,sw*(k.s||1),7,'rgba(60,40,20,0.22)'); } let x,y; if(k.at){ const a=S.anchor(k.at); x=a[0]+(k.dx||0); y=a[1]+(k.dy||0); } else { x=k.x*W; y=k.y*H; } if(k.wiggle){ x+=Math.sin(t*14)*k.wiggle; y+=Math.cos(t*14)*k.wiggle*0.5; } const half=(({bottle:stPx(25),mate:76,sponge:42,termo:stPx(32)})[pp.kind]||80)*(k.s||1)/2; if(k.center){ const r=k.rot||0; x-=Math.sin(r)*half; y+=Math.cos(r)*half; } S.anchors[pp.id]=[x,y]; { const tl=(k.tip||(pp.kind==='bottle'?stPx(25)+10:pp.kind==='mate'?60:150))*(k.s||1), r=k.rot||0; S.anchors[pp.id+'.top']=[x+Math.sin(r)*tl,y-Math.cos(r)*tl]; } if(STP[pp.kind]) STP[pp.kind](c,x,y,k.s||1,k); if(k.at&&k.grip!==false){ const [pid,side]=k.at.split('.'); if(k.frontGrip) stGripAt(c,pid,side); else stTipsAt(c,pid,side,Math.sign((k.dx||0))||(side==='L'?1:-1)); } });
  const stTipsAt=(c2,pid,side,dir)=>{ const AR=(E._stArms||{})[pid]; if(!AR||!AR[side]) return; c2.save(); if(AR.lean){ c2.translate(AR.x,AR.y); c2.rotate(AR.lean); c2.translate(-AR.x,-AR.y); } c2.translate(AR.x,AR.y); c2.scale(AR.app*AR.fx,AR.app); c2.translate(0,AR.by); stTips(c2,AR[side],AR.k,AR.skin,dir*AR.fx); c2.restore(); };
  const stGripAt=(c2,pid,side)=>{ const AR=(E._stArms||{})[pid]; if(!AR||!AR[side]) return; c2.save(); if(AR.lean){ c2.translate(AR.x,AR.y); c2.rotate(AR.lean); c2.translate(-AR.x,-AR.y); } c2.translate(AR.x,AR.y); c2.scale(AR.app*AR.fx,AR.app); c2.translate(0,AR.by); stGripFront(c2,AR[side],AR.k,AR.skin,AR.long,AR.sleeve); c2.restore(); };
  (p.fx||[]).filter(f=>f.behind).forEach(f=>stFx(c,f,u,t,S));
  people.filter(o=>o.k.back).forEach(draw);
  propDraw(false,false);
  people.filter(o=>!o.k.back).sort((a,b)=>(a.k.y||0)-(b.k.y||0)).forEach(draw);
  propDraw(false,true); people.forEach(o=>(o.k.press||[]).forEach(sd=>stGripAt(c,o.q.id,sd))); L('front'); propDraw(true); L('top'); people.forEach(o=>(o.k.pressFront||[]).forEach(sd=>stGripAt(c,o.q.id,sd)));
  (p.fx||[]).filter(f=>!f.behind).forEach(f=>stFx(c,f,u,t,S));
  c.restore();
  if(p.poll&&u>=p.poll.u){ const a=easeOutBack(clamp((u-p.poll.u)/0.12)); c.save(); c.translate(W/2-10,SAFE.bottom-250); c.scale(a,a); rr(c,-380,-70,760,330,40,'rgba(31,30,29,0.88)'); c.fillStyle='#f3e9db'; c.font='900 54px Montserrat'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(p.poll.question,0,-16); p.poll.options.forEach((o,i)=>{ rr(c,-300,40+i*70,600,58,29,i===0?'#c8703a':'rgba(243,233,219,0.14)'); c.fillStyle='#f3e9db'; c.font='800 36px Montserrat'; c.fillText(o,0,70+i*70); }); c.restore(); } }

// ---------------- stage3d: the same shooting script and anim track as the 2D stage, played in 3D (toy figures with ball hands) ----------------
// Frame fractions of the 2D track map onto the plane of the people (z = 0): 1 px of the 1080x1920 frame = M3 m, feet at FEET.
const M3=0.00297, F3=0.875; const X3=x=>(x-0.5)*1080*M3, Y3=y=>(F3-y)*1920*M3, Z3=y=>(y-F3)*7;
const S3CT=0.6; // counter top height (y 0.77 of the frame)
const s3tex=(w,h,fn)=>{ const t=canvasTex(w,h,fn); t.colorSpace=THREE.SRGBColorSpace; return t; };
const s3m=(c,r)=>toy(c,r??0.7);
// faces built from parts in the track -> the closest face of the toy figures
function s3face(F){ if(typeof F==='string') return TFACE[F]?F:'smile'; const e=F.eyes||'dot', b=F.brows||'', m=F.mouth||'smile';
  if(e==='crossed') return 'derp'; if(m==='yawn') return 'sleepy'; if(m==='sip') return 'sip'; if(m==='scream'||(e==='big'&&m==='bigO')) return 'shock'; if(e==='big') return 'surprised';
  if(e==='squeeze'&&(m==='side'||m==='frown')) return 'disgusted'; if(e==='squeeze') return 'determined'; if(m==='tongue') return 'derp'; if(e==='wink') return 'wink';
  if(m==='whistle') return 'sly'; if(e==='closed'&&m==='bigO') return 'pain'; if(e==='closed'&&(m==='closedSmile'||m==='smile')) return 'proud'; if(e==='closed') return 'sleepy';
  if(e==='shine') return 'proud'; if(e==='half'&&m==='closedSmile') return 'sly'; if(e==='half') return 'bored'; if(e==='happy') return 'happy'; if(b==='worried') return 'worried'; if(b==='down') return 'angry';
  if(m==='o') return 'surprised'; if(e==='up') return 'sly'; if(m==='tongueTip') return 'determined'; if(b==='one') return 'confused'; if(m==='line') return 'neutral'; return 'smile'; }
// ---- props ----
function s3prop(kind,o={}){ const g=new THREE.Group(); let top=V(0,0.3,0), h=0.3;
  if(kind==='mate'){ const M=makeMate('calabaza',{bombilla:!o.nobomb}); M.g.scale.setScalar(0.24); g.add(M.g); if(o.glow){ M.g.traverse(q=>{ if(q.isMesh){ q.material=q.material.clone(); q.material.emissive=new THREE.Color('#39ff14'); q.material.emissiveIntensity=0.45; } }); const pl=new THREE.PointLight('#39ff14',0.5,0.9); pl.position.set(0,0.25,0); g.add(pl); } if(o.empty&&M.yerba){ M.yerba.visible=false; put(M.g,mesh(new THREE.CircleGeometry(M.rimR-0.02,32),s3m('#3e2214',0.9)),0,M.rimY-0.04,0).rotation.x=-Math.PI/2; }
    g.userData.foam=put(g,new THREE.Group(),0,M.rimY*0.33,0); for(let i=0;i<9;i++){ const a=i/9*Math.PI*2; put(g.userData.foam,mesh(new THREE.SphereGeometry(0.026+0.009*Math.sin(i*2.3),12,10),s3m(i%2?'#ffffff':'#eef6ff',0.4),false),Math.cos(a)*0.05,0.015+Math.sin(i*1.7)*0.01,Math.sin(a)*0.045); } g.userData.foam.position.y=M.rimY*0.24; g.userData.foam.visible=!!o.foam; top=V(0,M.rimY*0.24,0); h=0.19; }
  else if(kind==='bottle'){ const L=0.36; put(g,mesh(new THREE.CylinderGeometry(0.065,0.07,L*0.78,24),s3m('#3fae54',0.35)),0,L*0.39,0); put(g,mesh(new THREE.CylinderGeometry(0.035,0.065,L*0.12,20),s3m('#3fae54',0.35)),0,L*0.84,0); put(g,mesh(new THREE.CylinderGeometry(0.026,0.026,L*0.1,16),s3m('#ffffff',0.4)),0,L*0.95,0);
    const lt=s3tex(256,256,(c,w,hh)=>{ c.fillStyle='#fffaf0'; c.fillRect(0,0,w,hh); c.fillStyle='#ffd83a'; c.beginPath(); c.ellipse(w/2,hh*0.5,w*0.28,hh*0.24,0,0,7); c.fill(); c.fillStyle='#4f9a45'; c.beginPath(); c.ellipse(w*0.66,hh*0.3,w*0.1,hh*0.06,0.5,0,7); c.fill(); }); put(g,mesh(new THREE.CylinderGeometry(0.0665,0.0665,L*0.34,24,1,true,-0.9,1.8),new THREE.MeshStandardMaterial({map:lt,roughness:0.5})),0,L*0.38,0); top=V(0,L,0); h=L; }
  else if(kind==='sponge'){ put(g,mesh(new THREE.BoxGeometry(0.2,0.1,0.13),s3m('#ffd84a',0.9)),0,0.05,0); put(g,mesh(new THREE.BoxGeometry(0.2,0.03,0.13),s3m('#3a9e4a',0.9)),0,0.115,0); for(let i=0;i<8;i++) put(g,mesh(new THREE.SphereGeometry(0.009,8,6),s3m('#c99a1a')),-0.08+(i%4)*0.05,0.03+Math.floor(i/4)*0.035,0.066); top=V(0,0.13,0); h=0.13; }
  else if(kind==='bigsponge'){ put(g,mesh(new THREE.BoxGeometry(0.55,0.34,0.3),s3m('#ffd84a',0.95)),0,0.17,0); for(let i=0;i<22;i++) put(g,mesh(new THREE.SphereGeometry(0.02+prand(i)*0.02,10,8),s3m('#c99a1a')),-0.24+prand(i+3)*0.48,0.03+prand(i+7)*0.28,0.151); h=0.34; }
  else if(kind==='termo'){ const t=makeTermo(o.color||'#2f9e44'); t.scale.setScalar(0.24); g.add(t); for(const [y,c] of [[0.16,'#ffffff'],[0.22,'#3b82f6']]) put(g,mesh(new THREE.CircleGeometry(0.02,16),s3m(c)),0.02,y,0.049); top=V(0,0.35,0); h=0.35; }
  else if(kind==='phone'){ put(g,new THREE.Mesh(new RoundedBoxGeometry3(0.08,0.16,0.012,0.005),s3m('#22252b',0.3)),0,0,0); const sc=put(g,mesh(new THREE.PlaneGeometry(0.068,0.14),new THREE.MeshStandardMaterial({color:'#bfe3ff',emissive:'#7fc3ff',emissiveIntensity:0.6,roughness:0.2}),false,false),0,0,0.0065); put(g,mesh(new THREE.CylinderGeometry(0.009,0.009,0.004,14),s3m('#0d0f12',0.1)),-0.022,0.058,-0.007).rotation.x=Math.PI/2; const rec=put(g,mesh(new THREE.SphereGeometry(0.007,10,8),new THREE.MeshStandardMaterial({color:'#ff2a2a',emissive:'#ff2a2a',emissiveIntensity:1.2}),false,false),0.022,0.06,-0.007); g.userData.rec=rec; g.scale.setScalar(1.6); top=V(0,0.13,0); h=0.26; }
  else if(kind==='yerba'){ put(g,mesh(new THREE.BoxGeometry(0.2,0.3,0.12),s3m('#f2e6cf')),0,0.15,0); put(g,mesh(new THREE.BoxGeometry(0.205,0.08,0.125),s3m('#e5483a')),0,0.2,0); h=0.3; }
  g.userData.top=top; g.userData.h=h; return g; }
// ---- set elements (same list and coordinates as the 2D stage; the wall is at z=-0.9) ----
function s3set(s,els,S){ const R={}; const ZW=-0.9, ZC=0.42, top=S3CT;
  for(const e of els){ const x=e.x!=null?X3(e.x):0, y=e.y!=null?Y3(e.y):0; let o=null;
    if(e.kind==='wall'){ const ty=Y3(e.tileTop??0.42); const tex=s3tex(1024,1024,(c,w,h)=>{ c.fillStyle=e.tile||'#f3ead6'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(150,140,120,0.35)'; c.lineWidth=3; for(let i=0;i<=16;i++){ c.beginPath(); c.moveTo(i*w/16,0); c.lineTo(i*w/16,h); c.stroke(); c.beginPath(); c.moveTo(0,i*h/16); c.lineTo(w,i*h/16); c.stroke(); } }); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(4,ty/2.2);
      put(s,mesh(new THREE.PlaneGeometry(9,ty),new THREE.MeshStandardMaterial({map:tex,roughness:0.6}),false,true),0,ty/2,ZW); put(s,mesh(new THREE.PlaneGeometry(9,6),s3m(e.paint||'#cfe3c6',0.9),false,true),0,ty+3,ZW-0.001); put(s,mesh(new THREE.BoxGeometry(9,0.04,0.03),s3m('#e2d6bf')),0,ty,ZW+0.015); }
    if(e.kind==='floor'){ const tex=s3tex(512,512,(c,w,h)=>{ c.fillStyle='#d8c3a0'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(140,110,70,0.3)'; c.lineWidth=4; for(let i=0;i<8;i++){ c.beginPath(); c.moveTo(i*w/8,0); c.lineTo(i*w/8,h); c.stroke(); } }); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(6,3); const f=put(s,mesh(new THREE.PlaneGeometry(12,6),new THREE.MeshStandardMaterial({map:tex,roughness:0.8}),false,true),0,0,2); f.rotation.x=-Math.PI/2; }
    if(e.kind==='window'){ const w=(e.w||360)*M3, h=(e.h||340)*M3; o=put(s,new THREE.Group(),x,y+h/2,ZW+0.02); const sky=s3tex(512,512,(c,W2,H2)=>{ const early=S.light==='early'; const g2=c.createLinearGradient(0,0,0,H2); g2.addColorStop(0,early?'#cfe0ef':'#7fc3ef'); g2.addColorStop(1,early?'#f3d3c8':'#cfeaf8'); c.fillStyle=g2; c.fillRect(0,0,W2,H2); c.fillStyle=early?'#3d6b3a':'#4f9a45'; c.beginPath(); c.ellipse(W2*0.62,H2*0.78,W2*0.42,H2*0.34,0,0,7); c.fill(); c.beginPath(); c.ellipse(W2*0.3,H2*0.88,W2*0.3,H2*0.26,0,0,7); c.fill(); c.fillStyle=early?'#d9c860':'#ffd83a'; for(let i=0;i<5;i++){ c.beginPath(); c.arc(W2*(0.35+0.11*i),H2*(0.7+0.07*Math.sin(i*2)),12,0,7); c.fill(); } c.fillStyle='rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(W2*0.3,H2*0.2,50,18,0,0,7); c.fill(); });
      put(o,mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:sky}),false,false),0,0,0); const fr=s3m('#fafafa',0.5); for(const [bw,bh,bx,by] of [[w+0.06,0.05,0,h/2],[w+0.06,0.05,0,-h/2],[0.05,h,-w/2,0],[0.05,h,w/2,0],[0.03,h,0,0]]) put(o,mesh(new THREE.BoxGeometry(bw,bh,0.05),fr),bx,by,0.02);
      const cur=s3m(e.curtain||'#f2c53d',0.85); o.userData.cur=[-1,1].map(sd=>{ const c2=put(o,mesh(new THREE.BoxGeometry(0.22,h*0.62,0.02),cur),sd*(w/2+0.06),h*0.18,0.06); return c2; }); put(o,mesh(new THREE.CylinderGeometry(0.015,0.015,w+0.5,8),s3m('#8a5a34')),0,h/2+0.06,0.07).rotation.z=Math.PI/2; o.userData.wind=e.wind??1; }
    if(e.kind==='sill'){ const w=(e.w||380)*M3; o=put(s,new THREE.Group(),x,y,ZW+0.12); put(o,mesh(new THREE.BoxGeometry(w,0.04,0.22),s3m('#fafafa')),0,-0.02,0); if(e.basil!==false){ put(o,mesh(new THREE.CylinderGeometry(0.06,0.05,0.12,16),s3m('#c66a3a')),-w/2+0.12,0.06,0); put(o,mesh(new THREE.SphereGeometry(0.1,14,10),s3m('#4f9a45')),-w/2+0.12,0.18,0); } o.userData.mate=null; R[e.id||'sill']=o; o.userData.on=e.on||[]; }
    if(e.kind==='shelf'){ const w=(e.w||240)*M3; o=put(s,new THREE.Group(),x,y,ZW+0.1); put(o,mesh(new THREE.BoxGeometry(w,0.03,0.18),s3m('#8a5a34')),0,0,0); [['#f4f1ea'],['#5b3a22'],['#6f9440']].forEach((j,i)=>{ put(o,mesh(new THREE.CylinderGeometry(0.05,0.05,0.16,16),new THREE.MeshStandardMaterial({color:'#e6f0f5',roughness:0.1,transparent:true,opacity:0.5})),-w/2+0.1+i*0.15,0.095,0); put(o,mesh(new THREE.CylinderGeometry(0.044,0.044,0.1,16),s3m(j[0])),-w/2+0.1+i*0.15,0.07,0); put(o,mesh(new THREE.CylinderGeometry(0.054,0.054,0.025,16),s3m('#c9ced4')),-w/2+0.1+i*0.15,0.19,0); }); put(o,mesh(new THREE.CylinderGeometry(0.05,0.045,0.1,14),s3m('#ffffff')),w/2-0.1,0.06,0); put(o,mesh(new THREE.SphereGeometry(0.08,12,10),s3m('#4f9a45')),w/2-0.1,0.16,0); }
    if(e.kind==='clock'){ const r=(e.r||50)*M3; o=put(s,new THREE.Group(),x,y,ZW+0.03); const tex=s3tex(256,256,(c,w,h)=>{ c.fillStyle='#fffaf0'; c.beginPath(); c.arc(w/2,h/2,w/2-6,0,7); c.fill(); c.fillStyle='#2f2a36'; for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; c.fillRect(w/2+Math.sin(a)*(w/2-24)-4,h/2-Math.cos(a)*(h/2-24)-4,8,8); } const [hh,mm]=String(e.time||'8:00').split(':').map(Number); const ah=((hh%12)+mm/60)/12*Math.PI*2, am=mm/60*Math.PI*2; c.strokeStyle='#2f2a36'; c.lineCap='round'; c.lineWidth=12; c.beginPath(); c.moveTo(w/2,h/2); c.lineTo(w/2+Math.sin(ah)*w*0.25,h/2-Math.cos(ah)*h*0.25); c.stroke(); c.lineWidth=8; c.beginPath(); c.moveTo(w/2,h/2); c.lineTo(w/2+Math.sin(am)*w*0.38,h/2-Math.cos(am)*h*0.38); c.stroke(); });
      put(o,mesh(new THREE.CylinderGeometry(r+0.02,r+0.02,0.04,32),s3m('#2f2a36')),0,0,0).rotation.x=Math.PI/2; put(o,mesh(new THREE.CircleGeometry(r,32),new THREE.MeshStandardMaterial({map:tex,roughness:0.5})),0,0,0.022); }
    if(e.kind==='uppers'){ const x0=X3(e.x0), x1=X3(e.x1), h=(e.h||300)*M3; o=put(s,new THREE.Group(),(x0+x1)/2,y-h/2,ZW+0.18); put(o,mesh(new THREE.BoxGeometry(x1-x0,h,0.34),s3m('#f4efe6')),0,0,0); const n=Math.max(1,Math.round((x1-x0)/0.7)); for(let i=0;i<n;i++){ const dx=x0+(i+0.5)*(x1-x0)/n-(x0+x1)/2; put(o,mesh(new THREE.BoxGeometry((x1-x0)/n-0.04,h-0.05,0.02),s3m('#f8f4ec')),dx,0,0.18); put(o,mesh(new THREE.SphereGeometry(0.018,10,8),s3m('#c9a24a',0.3)),dx+((x1-x0)/n)*0.35,-h/2+0.08,0.2); } }
    if(e.kind==='frame'){ o=put(s,new THREE.Group(),x,y-0.15,ZW+0.02); put(o,mesh(new THREE.BoxGeometry(0.4,0.3,0.03),s3m('#8a5a34')),0,0,0); const tex=s3tex(128,96,(c,w,h)=>{ c.fillStyle='#bfe0f0'; c.fillRect(0,0,w,h); c.fillStyle='#4f9a45'; c.beginPath(); c.ellipse(w*0.4,h*0.75,40,18,0,0,7); c.fill(); c.fillStyle='#ffd83a'; c.beginPath(); c.arc(w*0.75,h*0.3,12,0,7); c.fill(); }); put(o,mesh(new THREE.PlaneGeometry(0.32,0.22),new THREE.MeshBasicMaterial({map:tex})),0,0,0.017); }
    if(e.kind==='calendar'){ o=put(s,new THREE.Group(),x,y-0.22,ZW+0.01); const tex=s3tex(128,160,(c,w,h)=>{ c.fillStyle='#fff'; c.fillRect(0,0,w,h); c.fillStyle='#e5483a'; c.fillRect(0,0,w,36); c.fillStyle='#fff'; c.font='800 24px Montserrat'; c.textAlign='center'; c.fillText(e.month||'NOV',w/2,27); c.fillStyle='#c9c2b5'; for(let r=0;r<4;r++) for(let q=0;q<5;q++) c.fillRect(12+q*22,50+r*26,14,14); c.strokeStyle='#e5483a'; c.lineWidth=3; c.beginPath(); c.arc(86,112,11,0,7); c.stroke(); }); put(o,mesh(new THREE.PlaneGeometry(0.36,0.45),new THREE.MeshStandardMaterial({map:tex,roughness:0.8})),0,0,0); }
    if(e.kind==='socket'){ put(s,mesh(new THREE.BoxGeometry(0.15,0.2,0.02),s3m('#fafafa')),x,y,ZW+0.01); }
    if(e.kind==='rail'){ o=put(s,new THREE.Group(),x,y,ZW+0.06); const w=(e.w||220)*M3; put(o,mesh(new THREE.CylinderGeometry(0.012,0.012,w,8),steelM),0,0,0).rotation.z=Math.PI/2; [-0.35,-0.1,0.15,0.38].forEach((f,i)=>{ const hx=f*w; put(o,mesh(new THREE.CylinderGeometry(0.01,0.01,0.3,8),i===3?s3m('#c89a5a'):steelM),hx,-0.17,0); put(o,mesh(new THREE.SphereGeometry(0.045,12,8),i===3?s3m('#c89a5a'):i===1?s3m('#2f2a36'):steelM),hx,-0.34,0).scale.set(1,i===2?1.5:0.6,0.5); }); }
    if(e.kind==='door'){ const w=(e.w||210)*M3, h=(e.h||760)*M3; o=put(s,new THREE.Group(),x,y,ZW+0.02); put(o,mesh(new THREE.BoxGeometry(w,h,0.02),s3m('#2f2a36')),0,h/2,0); const fr=s3m('#e7dcc8'); for(const [bw,bh,bx,by] of [[0.06,h,-w/2-0.03,h/2],[0.06,h,w/2+0.03,h/2],[w+0.12,0.06,0,h+0.03]]) put(o,mesh(new THREE.BoxGeometry(bw,bh,0.06),fr),bx,by,0.02);
      const leaf=put(o,new THREE.Group(),-w/2,0,0.03); put(leaf,mesh(new THREE.BoxGeometry(w,h-0.02,0.05),s3m('#f7f3ea')),w/2,h/2,0); put(leaf,mesh(new THREE.SphereGeometry(0.03,12,8),s3m('#c9a24a',0.3)),w-0.08,h*0.48,0.04); leaf.rotation.y=-(e.open??0.55)*1.3; }
    if(e.kind==='fridge'){ const w=(e.w||300)*M3, h=(e.h||840)*M3; o=put(s,new THREE.Group(),x,y,ZW+0.35); put(o,mesh(new RoundedBoxGeometry3(w,h,0.6,0.05),s3m('#f4f6f8',0.35)),0,h/2,0); put(o,mesh(new THREE.BoxGeometry(w*0.98,0.012,0.01),s3m('#cfd5db')),0,h*0.66,0.301); for(const [hy,hl] of [[0.88,0.25],[0.5,0.4]]) put(o,mesh(new THREE.BoxGeometry(0.03,hl,0.04),s3m('#b8c0c8',0.3)),-w/2+0.08,h*hy,0.32);
      const dr=s3tex(128,128,(c,w2,h2)=>{ c.fillStyle='#fff'; c.fillRect(0,0,w2,h2); c.fillStyle='#ffc21a'; c.beginPath(); c.arc(64,46,22,0,7); c.fill(); c.strokeStyle='#4f9a45'; c.lineWidth=8; c.beginPath(); c.moveTo(14,100); c.lineTo(114,100); c.stroke(); }); put(o,mesh(new THREE.PlaneGeometry(0.28,0.28),new THREE.MeshBasicMaterial({map:dr})),0.06,h*0.48,0.302).rotation.z=0.05; [['#e5483a',0.12,0.8],['#ffc21a',0.2,0.74],['#3b82f6',0.02,0.72]].forEach(([c,fx,fy])=>put(o,mesh(new THREE.SphereGeometry(0.025,10,8),s3m(c)),fx,h*fy,0.31));
      o.userData.top=put(o,new THREE.Group(),0,h,0); (e.top||[]).forEach(t=>{ if(t==='onions'){ put(o.userData.top,mesh(new THREE.CylinderGeometry(0.14,0.11,0.1,16),s3m('#b98a4e')),-0.05,0.05,0); put(o.userData.top,mesh(new THREE.SphereGeometry(0.06,12,10),s3m('#d9a35b')),-0.08,0.13,0); put(o.userData.top,mesh(new THREE.SphereGeometry(0.06,12,10),s3m('#c98f4b')),0.02,0.13,0); } }); }
    if(e.kind==='lamp'&&e.on!==undefined){ o=put(s,new THREE.Group(),x,3.6,0.3); put(o,mesh(new THREE.CylinderGeometry(0.005,0.005,0.8,6),s3m('#2f2a36')),0,0.4,0); put(o,mesh(new THREE.SphereGeometry(0.22,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#fffaf0',roughness:0.4,side:THREE.DoubleSide,emissive:e.on?'#fff0c8':'#000',emissiveIntensity:e.on?0.6:0})),0,0,0); if(e.on){ const pl=new THREE.PointLight('#ffd9a0',4,6,1.6); pl.position.set(0,-0.15,0); o.add(pl); } }
    if(e.kind==='counter'){ const x0=X3(e.x0??0), x1=X3(e.x1??1); const w=x1-x0, cx=(x0+x1)/2; o=put(s,new THREE.Group(),cx,0,0.5); put(o,mesh(new THREE.BoxGeometry(w+0.08,0.05,0.66),s3m('#d9b07a',0.6)),0,top-0.025,0); put(o,mesh(new THREE.BoxGeometry(w,top-0.05,0.6),s3m('#f7f4ee',0.6)),0,(top-0.05)/2,-0.02); const n=Math.max(1,Math.round(w/0.8)); for(let i=0;i<n;i++){ const dx=-w/2+(i+0.5)*w/n; put(o,mesh(new THREE.BoxGeometry(w/n-0.04,top-0.14,0.02),s3m('#fbf9f4',0.6)),dx,(top-0.05)/2,0.29); put(o,mesh(new THREE.SphereGeometry(0.02,10,8),s3m('#c9a24a',0.3)),dx+(i%2?-1:1)*w/n*0.36,top-0.16,0.31); } R.counter=o; }
    if(e.kind==='sink'){ const w=(e.w||330)*M3; o=put(s,new THREE.Group(),x,top,ZC); put(o,mesh(new THREE.BoxGeometry(w,0.012,0.4),steelM),0,0.006,0); put(o,mesh(new THREE.BoxGeometry(w-0.08,0.013,0.32),s3m('#59626c',0.4)),0,0.008,0);
      const tap=put(o,new THREE.Group(),w*0.36,0,-0.17); put(tap,mesh(new THREE.CylinderGeometry(0.018,0.022,0.26,12),steelM),0,0.13,0); const sp=put(tap,mesh(new THREE.TorusGeometry(0.08,0.016,8,16,Math.PI),steelM),-0.08,0.26,0); o.userData.spout=put(o,new THREE.Group(),w*0.36-0.16,0.24,-0.17);
      o.userData.foam=put(o,new THREE.Group(),0,0.02,0); for(let i=0;i<44;i++) put(o.userData.foam,mesh(new THREE.SphereGeometry(0.025+prand(i)*0.022,12,10),s3m(i%2?'#ffffff':'#eef6ff',0.4),false),(prand(i+1)-0.5)*(w-0.1),prand(i+2)*0.05,(prand(i+3)-0.5)*0.26);
      o.userData.yerba=put(o,mesh(new THREE.SphereGeometry(0.07,14,10),s3m('#4f6e2e',0.9)),-0.09,0.02,0.02); o.userData.yerba.scale.set(1.3,0.4,1); R[e.id||'sink']=o; o.userData.e=e; }
    if(e.kind==='rack'){ o=put(s,new THREE.Group(),x,top,ZC-0.04); const wm=s3m('#e8e8ea',0.4); put(o,mesh(new THREE.BoxGeometry(0.4,0.02,0.24),wm),0,0.01,0); for(let i=0;i<5;i++) put(o,mesh(new THREE.CylinderGeometry(0.006,0.006,0.12,6),wm),-0.16+i*0.08,0.06,-0.08); if(e.plates!==false){ for(const dx of [-0.12,-0.06]){ const pl=put(o,mesh(new THREE.CylinderGeometry(0.11,0.11,0.015,24),s3m('#ffffff',0.3)),dx,0.11,0); pl.rotation.z=Math.PI/2; } } if(e.cup!==false) put(o,mesh(new THREE.CylinderGeometry(0.045,0.04,0.09,16),s3m('#3b82f6',0.4)),0.08,0.065,0); R[e.id||'rack']=o; o.userData.on=e.on||[]; }
    if(e.kind==='stove'){ o=put(s,new THREE.Group(),x,top,ZC); put(o,mesh(new THREE.BoxGeometry((e.w||260)*M3,0.03,0.4),s3m('#3a3440',0.5)),0,0.015,0); for(const d of [-0.2,0.2]) put(o,mesh(new THREE.TorusGeometry(0.08,0.015,8,20),s3m('#6f7882',0.4)),d,0.032,0).rotation.x=Math.PI/2; const k2=put(o,new THREE.Group(),-0.2,0.03,0); put(k2,mesh(new THREE.SphereGeometry(0.13,20,14),steelM),0,0.11,0).scale.y=0.85; put(k2,mesh(new THREE.CylinderGeometry(0.02,0.03,0.14,8),steelM),0.13,0.12,0).rotation.z=-0.9; put(k2,mesh(new THREE.TorusGeometry(0.08,0.012,6,16,Math.PI),s3m('#2f2a36')),0,0.21,0); }
    if(e.kind==='plate'){ o=put(s,new THREE.Group(),x,top,ZC); put(o,mesh(new THREE.CylinderGeometry(0.14,0.12,0.02,24),s3m('#ffffff',0.3)),0,0.01,0); if(e.medialunas!==false) for(const d of [-0.05,0.05]){ const m2=put(o,mesh(new THREE.TorusGeometry(0.05,0.03,10,16,Math.PI*1.2),s3m('#d99a46',0.7)),d,0.04,0); m2.rotation.x=-Math.PI/2; } }
    if(e.kind==='roll'){ o=put(s,new THREE.Group(),x,top,ZC-0.05); put(o,mesh(new THREE.CylinderGeometry(0.07,0.07,0.24,20),s3m('#fffdf8',0.8)),0,0.14,0); put(o,mesh(new THREE.CylinderGeometry(0.01,0.01,0.3,8),steelM),0,0.15,0); }
    if(e.kind==='pot'){ o=put(s,new THREE.Group(),x,top,ZC); put(o,mesh(new THREE.CylinderGeometry(0.16,0.15,0.2,24),steelM),0,0.1,0); put(o,mesh(new THREE.CylinderGeometry(0.15,0.15,0.01,24),s3m('#2a2420',0.9)),0,0.19,0); put(o,mesh(new THREE.CylinderGeometry(0.012,0.012,0.32,8),s3m('#c89a5a')),0.04,0.3,0).rotation.z=0.2; }
    if(e.kind==='chair'){ const sc=(e.s||1)*0.9; o=put(s,new THREE.Group(),x,0,e.layer==='front'?1.3:0.2); const wd=s3m('#9a6a3e',0.7); for(const [lx,lz] of [[-0.2,-0.2],[0.2,-0.2],[-0.2,0.2],[0.2,0.2]]) put(o,mesh(new THREE.BoxGeometry(0.05,0.5,0.05),wd),lx*sc,0.25*sc,lz*sc); put(o,mesh(new THREE.BoxGeometry(0.5*sc,0.06,0.5*sc),s3m('#d9b56b',0.9)),0,0.5*sc,0); for(const lx of [-0.2,0.2]) put(o,mesh(new THREE.BoxGeometry(0.05,0.55,0.05),wd),lx*sc,0.8*sc,-0.22*sc); put(o,mesh(new THREE.BoxGeometry(0.5*sc,0.08,0.04),wd),0,1.02*sc,-0.22*sc); if(e.towel!==false) put(o,mesh(new THREE.BoxGeometry(0.2,0.25,0.02),s3m('#ffffff')),0.08,0.94*sc,-0.19*sc); R.chair=o; o.userData.seatY=0.53*sc; }
    if(e.id&&o) R[e.id]=R[e.id]||o; }
  return R; }
// a box with rounded edges (no addon needed): a scaled capsule-like look is enough for the fridge
function RoundedBoxGeometry3(w,h,d,r){ const sh=new THREE.Shape(); const x=-w/2, y=-h/2; sh.moveTo(x+r,y); sh.lineTo(x+w-r,y); sh.quadraticCurveTo(x+w,y,x+w,y+r); sh.lineTo(x+w,y+h-r); sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h); sh.lineTo(x+r,y+h); sh.quadraticCurveTo(x,y+h,x,y+h-r); sh.lineTo(x,y+r); sh.quadraticCurveTo(x,y,x+r,y); const g=new THREE.ExtrudeGeometry(sh,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3}); g.translate(0,0,-(d-2*r)/2); return g; }
// sprites for effects drawn flat (notes, wavy lines, sparkles, stars)
const s3spr=(draw,size)=>{ const t=s3tex(128,128,draw); const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,alphaTest:0.25})); sp.scale.set(size,size,1); return sp; };

// ---- stage3d world "patio": a real 3D place for stories that live in space (a ronda in a circle, an orbiting camera). Sizes in metres, the ronda centre at the origin, the camera side is +z. ----
function s3patio(s,o={}){ const R={}; const dusk=o.light==='dusk';
  // sky dome with soft clouds, grass, brick patio, back wall with bushes and a lemon tree, side wall with door
  { const t=canvasTex(1024,512,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,dusk?'#f29a6b':'#4f9cec'); gr.addColorStop(0.5,dusk?'#f7c48a':'#a8d2f6'); gr.addColorStop(1,dusk?'#fbe2b8':'#e2f1fb'); g.fillStyle=gr; g.fillRect(0,0,w,h); const Rc=rng(9); for(let c=0;c<9;c++){ const cx=Rc()*w, cy=h*(0.18+Rc()*0.25), sz=20+Rc()*34; for(let k=0;k<10;k++){ const x=cx+(Rc()-0.5)*sz*2.2, y=cy+(Rc()-0.5)*sz*0.5, r=sz*(0.4+Rc()*0.4); const rg=g.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,'rgba(255,255,255,0.85)'); rg.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=rg; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } } }); put(s,mesh(new THREE.SphereGeometry(60,40,24),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false}),false,false),0,0,0); }
  const grass=put(s,mesh(new THREE.CircleGeometry(30,48),s3m('#7fb05a',0.95),false,true),0,0,0); grass.rotation.x=-Math.PI/2;
  { const tex=canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#c4764c'; g.fillRect(0,0,w,h); for(let y=0;y<h;y+=32) for(let x=((y/32)%2)*32;x<w;x+=64){ g.fillStyle=['#cf8257','#c06f48','#b8653f'][(x+y)%3]; g.fillRect(x+2,y+2,60,28); } }); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(5,5); const fl=put(s,mesh(new THREE.CircleGeometry(4.2,48),new THREE.MeshStandardMaterial({map:tex,roughness:0.9}),false,true),0,0.01,-0.3); fl.rotation.x=-Math.PI/2; }
  const B=(w,h,d,c,x,y,z,r)=>put(s,mesh(new THREE.BoxGeometry(w,h,d),s3m(c,r??0.9)),x,y,z);
  B(16,2.1,0.3,'#f6efe2',0,1.05,-4.6); B(16,0.12,0.42,'#c9774f',0,2.16,-4.6); for(const [x,r] of [[-6,0.6],[-4.6,0.45],[4.8,0.55],[6.2,0.45]]) put(s,mesh(new THREE.SphereGeometry(r,16,12),s3m('#4f8f45')),x,r*0.8,-4.2);
  B(0.3,2.6,9,'#fbf4e4',-6.5,1.3,-0.4); B(0.06,1.9,0.9,'#7a4a2a',-6.33,0.95,-1.8,0.7); put(s,mesh(new THREE.SphereGeometry(0.04,10,8),s3m('#c9a24a',0.3)),-6.27,0.95,-1.5);
  { const tr=makeTree(rng(5),-3.8,-3.4,1.05); s.add(tr); for(let i=0;i<9;i++) put(s,mesh(new THREE.SphereGeometry(0.07,10,8),s3m('#ffd83a',0.5)),-3.8+(prand(i)-0.5)*1.6,2.0+prand(i+3)*1.2,-3.4+(prand(i+6)-0.5)*1.0); }
  // parrilla with embers, chorizos and smoke
  { const x=3.4, z=-3.9; B(1.7,0.7,0.85,'#b5563c',x,0.35,z,0.95); put(s,mesh(new THREE.BoxGeometry(1.15,0.14,0.03),new THREE.MeshStandardMaterial({color:'#ff7a2a',emissive:'#ff7a2a',emissiveIntensity:1.1}),false,false),x,0.27,z+0.44); B(1.74,0.06,0.9,'#8f4330',x,0.73,z); for(let i=0;i<5;i++){ const ch=put(s,mesh(new THREE.CapsuleGeometry(0.045,0.2,4,8),s3m(i<3?'#9a4a2c':'#7a5334',0.7)),x-0.5+i*0.24,0.8,z+0.05); ch.rotation.x=Math.PI/2; }
    B(0.3,2.2,0.85,'#b5563c',x-0.85,1.1,z); B(0.3,2.2,0.85,'#b5563c',x+0.85,1.1,z); B(1.7,0.3,0.85,'#b5563c',x,2.05,z); B(0.6,0.9,0.6,'#b5563c',x,2.65,z-0.05);
    const sm=[]; for(let i=0;i<7;i++) sm.push(put(s,mesh(new THREE.SphereGeometry(0.2,10,8),new THREE.MeshStandardMaterial({color:'#f2f0ec',transparent:true,opacity:0.45,roughness:1,depthWrite:false}),false,false),x,3.2,z)); R.tick=t=>sm.forEach((q,i)=>{ const ph=(t*0.14+i/7)%1; q.position.set(x+ph*0.9+Math.sin(ph*6+i)*0.18,3.2+ph*2.4,z-0.05); q.scale.setScalar(0.5+ph*1.7); q.material.opacity=0.45*(1-ph); }); }
  // string lights over the patio
  { const pts=[]; for(let i=0;i<=24;i++){ const u=i/24; pts.push(V(-5.5+u*11,3.0-Math.sin(u*Math.PI)*0.5,-1.0)); } const cv=new THREE.CatmullRomCurve3(pts); put(s,mesh(new THREE.TubeGeometry(cv,48,0.008,6,false),s3m('#2f2a36'),false,false)); for(let i=1;i<24;i+=2){ put(s,mesh(new THREE.SphereGeometry(0.05,10,8),new THREE.MeshStandardMaterial({color:['#ffe08a','#ffb3c1','#b3e1ff'][i%3],emissive:['#ffd04a','#ff7f9a','#7fc8ff'][i%3],emissiveIntensity:dusk?1.4:0.5}),false,false),pts[i].x,pts[i].y-0.07,pts[i].z); } }
  // round table with the things of the ronda, low chairs around it
  { const tb=put(s,new THREE.Group(),0,0,0); put(tb,mesh(new THREE.CylinderGeometry(0.62,0.62,0.05,40),s3m('#b9824f',0.7)),0,0.42,0); put(tb,mesh(new THREE.CylinderGeometry(0.06,0.09,0.4,12),s3m('#8f5f38')),0,0.2,0); const cl=put(tb,mesh(new THREE.CylinderGeometry(0.6,0.6,0.012,40),s3m('#f4f1ea',0.9)),0,0.452,0);
    const yp=makeYerbaPack('#e5483a'); yp.scale.setScalar(0.28); put(tb,yp,-0.22,0.455,-0.12); const pl=put(tb,mesh(new THREE.CylinderGeometry(0.14,0.12,0.02,24),s3m('#ffffff',0.3)),0.2,0.465,0.1); for(const d of [-0.05,0.05]){ const m2=put(tb,mesh(new THREE.TorusGeometry(0.05,0.028,10,16,Math.PI*1.2),s3m('#d99a46',0.7)),0.2+d,0.49,0.1); m2.rotation.x=-Math.PI/2; } R.table=tb; }
  R.chairs=[]; (o.seats||[]).forEach(st=>{ const c=put(s,new THREE.Group(),st.x,0,st.z); c.rotation.y=Math.atan2(-st.x,-st.z); const wd=s3m('#9a6a3e',0.7); for(const [lx,lz] of [[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]]) put(c,mesh(new THREE.BoxGeometry(0.04,0.3,0.04),wd),lx,0.15,lz); put(c,mesh(new THREE.BoxGeometry(0.42,0.05,0.42),s3m('#d9b56b',0.9)),0,0.3,0); put(c,mesh(new THREE.BoxGeometry(0.42,0.36,0.04),wd),0,0.5,-0.2); R.chairs.push(c); });
  // the dog: a sleeping toy dog that lifts its head
  { const d=put(s,new THREE.Group(),1.8,0,1.2); d.rotation.y=-0.8; const fur=s3m('#c98f58',0.9); const b2=put(d,mesh(new THREE.CapsuleGeometry(0.16,0.3,6,12),fur),0,0.16,0); b2.rotation.z=Math.PI/2; const hd=put(d,new THREE.Group(),0.28,0.2,0); put(hd,mesh(new THREE.SphereGeometry(0.13,16,12),fur),0,0,0); put(hd,mesh(new THREE.SphereGeometry(0.05,10,8),s3m('#2a1a12',0.4)),0.12,-0.02,0); for(const sd of [-1,1]){ const ear=put(hd,mesh(new THREE.SphereGeometry(0.06,10,8),s3m('#8a5a34')),-0.02,0.06,sd*0.11); ear.scale.set(0.6,1.2,0.5); put(hd,mesh(new THREE.SphereGeometry(0.018,8,6),s3m('#1b120e')),0.09,0.04,sd*0.05); } R.dog=d; R.dogHead=hd; }
  // pots with plants
  for(const [x,z] of [[-5.6,-3.6],[5.6,-3.4],[-5.8,1.4]]){ put(s,mesh(new THREE.CylinderGeometry(0.22,0.17,0.35,16),s3m('#c66a3a')),x,0.17,z); put(s,mesh(new THREE.SphereGeometry(0.32,14,10),s3m('#4f9a45')),x,0.5,z); }
  return R; }

// ---- world "casita": a small kitchen as a dollhouse (no front wall, no roof) on grass, a street on the left, a water tanker truck that backs up to the window ----
function s3sky(s,top='#4f9cec',mid='#a8d2f6',bot='#e2f1fb'){ const t=canvasTex(1024,512,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,top); gr.addColorStop(0.5,mid); gr.addColorStop(1,bot); g.fillStyle=gr; g.fillRect(0,0,w,h); const Rc=rng(9); for(let c=0;c<9;c++){ const cx=Rc()*w, cy=h*(0.18+Rc()*0.25), sz=20+Rc()*34; for(let k=0;k<10;k++){ const x=cx+(Rc()-0.5)*sz*2.2, y=cy+(Rc()-0.5)*sz*0.5, r=sz*(0.4+Rc()*0.4); const rg=g.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,'rgba(255,255,255,0.85)'); rg.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=rg; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } } }); const m=new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false}); t.colorSpace=THREE.SRGBColorSpace; put(s,new THREE.Mesh(new THREE.SphereGeometry(90,40,24),m),0,0,0); }
function makeCisterna(){ const g=new THREE.Group(); const B=(w,h,d,c,x,y,z,r)=>put(g,mesh(new THREE.BoxGeometry(w,h,d),s3m(c,r??0.6)),x,y,z);
  B(1.9,0.25,7.2,'#2b2f36',0,0.55,-0.3); // chassis, the truck points to +z
  const cab=put(g,new THREE.Group(),0,0,2.7); put(cab,new THREE.Mesh(new RoundedBoxGeometry3(2.1,1.9,1.7,0.18),s3m('#e5483a',0.4)),0,1.55,0); put(cab,mesh(new THREE.BoxGeometry(1.9,0.75,0.05),new THREE.MeshStandardMaterial({color:'#9fd3f2',roughness:0.1,metalness:0.2}),false,false),0,1.95,0.86); for(const sd of [-1,1]) put(cab,mesh(new THREE.BoxGeometry(0.05,0.6,1.0),new THREE.MeshStandardMaterial({color:'#9fd3f2',roughness:0.1}),false,false),sd*1.06,1.95,0.2); B(2.15,0.35,0.3,'#d9d9d9',0,0.75,3.6,0.3); for(const sd of [-1,1]) put(g,mesh(new THREE.CircleGeometry(0.13,16),new THREE.MeshStandardMaterial({color:'#fff6c8',emissive:'#fff2a0',emissiveIntensity:0.6}),false,false),sd*0.75,0.95,3.76);
  const tank=put(g,mesh(new THREE.CylinderGeometry(1.0,1.0,5.0,40),s3m('#eef2f5',0.3)),0,1.75,-0.9); tank.rotation.x=Math.PI/2;
  const tt=s3tex(1024,192,(c,w,h)=>{ c.fillStyle='#ffffff'; c.fillRect(0,0,w,h); c.strokeStyle='#2f6fd0'; c.lineWidth=14; c.strokeRect(7,7,w-14,h-14); c.fillStyle='#2f6fd0'; c.font='900 104px Montserrat, Arial'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('AGUA PARA MATE',w/2,h/2+6); }); for(const sd of [-1,1]){ const sg=put(g,mesh(new THREE.PlaneGeometry(3.6,0.68),new THREE.MeshStandardMaterial({map:tt,roughness:0.5}),false,false),sd*1.03,1.95,-0.9); sg.rotation.y=sd*Math.PI/2; }
  for(const z of [-3.4,1.6]){ const cap=put(g,mesh(new THREE.SphereGeometry(1.0,32,16,0,Math.PI*2,0,Math.PI/2),s3m('#dfe5ea',0.3)),0,1.75,z<0?-3.4:1.6); cap.rotation.x=z<0?-Math.PI/2:Math.PI/2; cap.scale.y=0.35; }
  for(const z of [-3.1,-2.0,2.4]) for(const sd of [-1,1]){ const w=put(g,mesh(new THREE.CylinderGeometry(0.48,0.48,0.38,24),s3m('#1b1d22',0.8)),sd*0.95,0.48,z); w.rotation.z=Math.PI/2; const hub=put(g,mesh(new THREE.CylinderGeometry(0.2,0.2,0.4,16),s3m('#c9ccd1',0.3)),sd*0.96,0.48,z); hub.rotation.z=Math.PI/2; }
  // valve on the right side (towards the house), a hose reel
  const valve=put(g,new THREE.Group(),1.0,1.25,-0.6); put(valve,mesh(new THREE.CylinderGeometry(0.12,0.12,0.3,16),s3m('#9aa3ad',0.3)),0.15,0,0).rotation.z=Math.PI/2; put(valve,mesh(new THREE.TorusGeometry(0.16,0.03,8,20),s3m('#e5483a',0.4)),0.32,0,0).rotation.y=Math.PI/2;
  g.userData.valve=valve; return g; }
function s3casita(s,o={}){ const R={}; s3sky(s); if(o.sun){ const sg=put(s,new THREE.Group(),-14,26,-48); put(sg,mesh(new THREE.SphereGeometry(4,32,20),new THREE.MeshBasicMaterial({color:'#ffd84a'}),false,false),0,0,0); const rays=put(sg,new THREE.Group(),0,0,0); for(let i=0;i<12;i++){ const r=put(rays,mesh(new THREE.ConeGeometry(0.9,3,8),new THREE.MeshBasicMaterial({color:'#ffc21a'}),false,false),Math.cos(i/12*Math.PI*2)*6.2,Math.sin(i/12*Math.PI*2)*6.2,0); r.rotation.z=i/12*Math.PI*2-Math.PI/2; } R.sunRays=rays; R.sunAt=V(-14,26,-48); } const grass=put(s,mesh(new THREE.CircleGeometry(60,48),s3m('#7fb05a',0.95),false,true),0,0,0); grass.rotation.x=-Math.PI/2;
  const B=(w,h,d,c,x,y,z,r)=>put(s,mesh(new THREE.BoxGeometry(w,h,d),s3m(c,r??0.85)),x,y,z);
  // street on the left with a curb and lines
  { const st=put(s,mesh(new THREE.PlaneGeometry(4.2,60),s3m('#5d6168',0.95),false,true),-5.6,0.012,0); st.rotation.x=-Math.PI/2; for(let z=-28;z<28;z+=3){ const l=put(s,mesh(new THREE.PlaneGeometry(0.15,1.4),s3m('#f4f1ea',0.8),false,true),-5.6,0.02,z); l.rotation.x=-Math.PI/2; } B(0.25,0.15,60,'#b9b4aa',-3.4,0.07,0); }
  // floor tiles
  { const tex=canvasTex(512,512,(g,w,h)=>{ for(let y=0;y<8;y++) for(let x=0;x<8;x++){ g.fillStyle=(x+y)%2?'#f3ead6':'#d9c9a8'; g.fillRect(x*64,y*64,64,64); } }); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(3,2.5); const fl=put(s,mesh(new THREE.PlaneGeometry(4.6,3.6),new THREE.MeshStandardMaterial({map:tex,roughness:0.7}),false,true),0,0.015,-0.5); fl.rotation.x=-Math.PI/2; R.floor=fl; }
  // walls: back wall (z -2.3) and left wall (x -2.3) with a window; both break into blocks later
  const wallM=s3m('#f2e3c6',0.9), H=2.4; const parts=[]; const W2=(w,h,d,x,y,z)=>{ const m=put(s,mesh(new THREE.BoxGeometry(w,h,d),wallM),x,y,z); parts.push(m); return m; };
  W2(4.6,H,0.2,0,H/2,-2.3); B(4.6,0.12,0.24,'#c9774f',0,H+0.06,-2.3);
  // left wall pieces around the window opening (z -1.4..-0.3, y 0.95..1.85)
  W2(0.2,H,0.9,-2.3,H/2,-1.85); W2(0.2,H,1.3,-2.3,H/2,0.45); W2(0.2,0.95,1.1,-2.3,0.475,-0.85); W2(0.2,H-1.85,1.1,-2.3,1.85+(H-1.85)/2,-0.85); B(0.2,0.12,3.6,'#c9774f',-2.3,H+0.06,-0.5);
  { const fr=s3m('#ffffff',0.5); for(const [w,h,d,x,y,z] of [[0.24,0.06,1.14,-2.3,0.95,-0.85],[0.24,0.06,1.14,-2.3,1.85,-0.85],[0.24,0.96,0.06,-2.3,1.4,-1.4],[0.24,0.96,0.06,-2.3,1.4,-0.3]]) put(s,mesh(new THREE.BoxGeometry(w,h,d),fr),x,y,z); }
  R.walls=parts;
  // kitchen things: counter with a stove and a sink, shelf with yerba packs, a clock, a frame, a fridge
  B(2.6,0.9,0.6,'#e9e2d4',0.6,0.45,-1.9); B(2.7,0.06,0.66,'#8f6a4a',0.6,0.92,-1.9,0.5); B(0.6,0.03,0.4,'#2b2f36',1.4,0.96,-1.9,0.4); for(const [dx,dz] of [[-0.13,-0.08],[0.13,0.08]]) put(s,mesh(new THREE.TorusGeometry(0.08,0.015,8,20),s3m('#9aa3ad',0.3)),1.4+dx,0.98,-1.9+dz).rotation.x=-Math.PI/2;
  B(0.5,0.04,0.36,'#c9ccd1',0.1,0.955,-1.9,0.2); B(1.4,0.05,0.25,'#8f6a4a',-1.1,1.6,-2.15,0.6); for(let i=0;i<3;i++){ const yp=makeYerbaPack(['#e5483a','#2f9e44','#f2c53d'][i]); yp.scale.setScalar(0.3); put(s,yp,-1.55+i*0.4,1.63,-2.12); }
  { const ck=put(s,mesh(new THREE.CylinderGeometry(0.22,0.22,0.05,32),s3m('#ffffff',0.4)),1.2,1.85,-2.18); ck.rotation.x=Math.PI/2; for(const [l,a] of [[0.13,0.6],[0.17,-1.2]]){ const hd=put(s,mesh(new THREE.BoxGeometry(0.02,l,0.01),s3m('#2b2b2b')),1.2,1.85,-2.15); hd.geometry.translate(0,l/2,0); hd.rotation.z=a; } }
  B(0.8,1.7,0.7,'#f4f6f8',1.85,0.85,-1.85,0.35);
  // round table and one chair behind it (Tomás faces the camera)
  { put(s,mesh(new THREE.CylinderGeometry(0.62,0.62,0.05,40),s3m('#b9824f',0.7)),0,0.44,0); put(s,mesh(new THREE.CylinderGeometry(0.06,0.09,0.42,12),s3m('#8f5f38')),0,0.21,0); put(s,mesh(new THREE.CylinderGeometry(0.6,0.6,0.012,40),s3m('#f4f1ea',0.9)),0,0.47,0); const yp=makeYerbaPack('#2f9e44'); yp.scale.setScalar(0.28); put(s,yp,-0.3,0.475,0.05); }
  (o.seats||[]).forEach(st=>{ const c=put(s,new THREE.Group(),st.x,0,st.z); c.rotation.y=Math.atan2(-st.x,-st.z); const wd=s3m('#9a6a3e',0.7); for(const [lx,lz] of [[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]]) put(c,mesh(new THREE.BoxGeometry(0.04,0.3,0.04),wd),lx,0.15,lz); put(c,mesh(new THREE.BoxGeometry(0.42,0.05,0.42),s3m('#d9b56b',0.9)),0,0.3,0); put(c,mesh(new THREE.BoxGeometry(0.42,0.36,0.04),wd),0,0.5,-0.2); });
  // trees and the neighbour's houses far away
  for(const [x,z,sc] of [[4,-6,1.2],[6.5,-3,1.0],[-9,-8,1.3],[8,-10,1.4],[-12,-6,1.1]]) s.add(makeTree(rng(Math.round(x*7+z)),x,z,sc));
  for(const [x,z,c] of [[5,-12,'#f2c53d'],[-1,-14,'#8fc3ea'],[9,-16,'#e9a3b8']]){ B(3,2.4,3,c,x,1.2,z); const rf=put(s,mesh(new THREE.ConeGeometry(2.4,1.3,4),s3m('#b5563c')),x,3.05,z); rf.rotation.y=Math.PI/4; }
  // the tanker
  if(o.truck!==false){ const tr=makeCisterna(); tr.position.set(-4.75,0,-0.85+0.6); s.add(tr); R.truck=tr; R.valveAt=()=>tr.userData.valve.localToWorld(V(0.4,0,0)); }
  if(o.agent==='bomba'){ const g=put(s,new THREE.Group(),0.5,0,-1); const bm=put(g,new THREE.Group(),0,30,0); const body=put(bm,mesh(new THREE.CapsuleGeometry(0.45,1.4,8,16),s3m('#4a5a3a',0.5)),0,0,0); for(let i=0;i<4;i++){ const fin=put(bm,mesh(new THREE.BoxGeometry(0.05,0.6,0.5),s3m('#3a4a2e',0.5)),0,0.95,0); fin.rotation.y=i*Math.PI/2; fin.position.x=Math.cos(i*Math.PI/2)*0.35; fin.position.z=Math.sin(i*Math.PI/2)*0.35; } const sign=s3tex(256,128,(c,w,h)=>{ c.fillStyle='#f2c53d'; c.fillRect(0,0,w,h); c.fillStyle='#1b1b1b'; c.beginPath(); c.arc(w/2,h/2,40,0,7); c.fill(); c.fillStyle='#f2c53d'; for(let k=0;k<3;k++){ c.beginPath(); c.moveTo(w/2,h/2); c.arc(w/2,h/2,38,k*2.094-0.5,k*2.094+0.5); c.fill(); } c.fillStyle='#1b1b1b'; c.beginPath(); c.arc(w/2,h/2,9,0,7); c.fill(); }); const lb=put(bm,mesh(new THREE.CylinderGeometry(0.46,0.46,0.4,24,1,true),new THREE.MeshStandardMaterial({map:sign,roughness:0.5}),false,false),0,0.1,0);
      const cloud=put(g,new THREE.Group(),-2,0,-34); const cm=c=>new THREE.MeshStandardMaterial({color:c,emissive:'#ff6a1a',emissiveIntensity:0.6,roughness:1}); const stem=put(cloud,mesh(new THREE.CylinderGeometry(1.4,2.4,10,20),cm('#c9a07a'),false,false),0,5,0); const cap=[]; for(let i=0;i<9;i++){ const a=i/9*Math.PI*2; cap.push(put(cloud,mesh(new THREE.SphereGeometry(2.6,16,12),cm(i%2?'#d9b48a':'#b98e6a'),false,false),Math.cos(a)*3,11,Math.sin(a)*3)); } cap.push(put(cloud,mesh(new THREE.SphereGeometry(3.8,18,14),cm('#e2c29a'),false,false),0,12,0)); const ring=put(cloud,mesh(new THREE.TorusGeometry(6,1.2,10,30),cm('#d0b090'),false,false),0,0.8,0); ring.rotation.x=Math.PI/2; cloud.visible=false;
      R.agent={g,u:(k,b)=>{ bm.visible=k<0.999; bm.position.y=30*(1-k*k)+1.2; bm.rotation.z=0.15*Math.sin(k*9); cloud.visible=b>0.001; cloud.scale.setScalar(0.05+b*1.7); [stem,...cap,ring].forEach(m=>{ m.material.emissiveIntensity=1.4*(1-b)+0.1; }); },at:()=>bm.getWorldPosition(V(0,0,0)),label:()=>bm.getWorldPosition(V(0,1.6,0))}; }
  if(o.agent==='meteorito'){ const g=put(s,new THREE.Group(),0,0,0); const rock=put(g,mesh(new THREE.IcosahedronGeometry(1.6,1),s3m('#6b5444',0.95)),0,0,0); const trail=[]; for(let i=0;i<12;i++) trail.push(put(g,mesh(new THREE.SphereGeometry(1.2,12,10),new THREE.MeshStandardMaterial({color:i<4?'#ffd24a':'#ff6a1a',emissive:'#ff4a00',emissiveIntensity:1.2,transparent:true,opacity:0.8,depthWrite:false}),false,false),0,0,0)); const crater=put(g,mesh(new THREE.CircleGeometry(4,32),s3m('#3b302c',1),false,true),1.5,0.03,-4); crater.rotation.x=-Math.PI/2; crater.visible=false;
      const from=V(-30,40,-60), to=V(1.5,0.8,-4); R.agent={g,u:(k,b)=>{ const p=from.clone().lerp(to,k); rock.position.copy(p); rock.rotation.set(k*9,k*7,0); rock.visible=k<0.999; trail.forEach((m,i)=>{ const q=from.clone().lerp(to,Math.max(0,k-i*0.012)); m.position.copy(q); m.scale.setScalar((1-i/12)*1.1); m.visible=k>0.01&&k<0.999; }); crater.visible=k>=0.999; },at:()=>rock.position.clone(),label:()=>rock.position.clone().add(V(0,2.4,0))}; }
  if(o.agent==='tsunami'){ const g=put(s,new THREE.Group(),0,0,0); const wave=put(g,s3curl(60,9),0,0,0); const high=put(s,s3waterPlane(60,1,{amp:0.25,flow:0.5,tile:6}),0,0,0);
      R.agent={g,u:(k,b,t)=>{ const z=-45+k*45; wave.position.z=z; wave.scale.y=0.3+0.7*Math.min(1,k*1.5); wave.userData.tick(t); const L=Math.max(1,z+60); high.scale.set(1,1,L); high.position.set(0,3.5*wave.scale.y,z-25-L/2+1); high.userData.tick(t,1); },at:()=>V(0,12,-45+45*0),label:()=>V(0,15,-30)}; }
  if(o.agent==='tornado'){ const g=put(s,new THREE.Group(),0,0,0); const tm=new THREE.MeshStandardMaterial({color:'#8a8f96',roughness:1,transparent:true,opacity:0.75,side:THREE.DoubleSide,depthWrite:false}); const cone=put(g,mesh(new THREE.CylinderGeometry(4.5,0.5,14,32,8,true),tm,false,false),0,7,0); const deb=[]; for(let i=0;i<24;i++) deb.push(put(g,mesh(new THREE.BoxGeometry(0.4,0.3,0.5),s3m(['#c9774f','#f2e3c6','#6f9f4f'][i%3])),0,0,0));
      R.agent={g,u:(k,b,t)=>{ g.position.set(-14+k*14.5,0,-12+k*11); cone.rotation.y=t*6; deb.forEach((m,i)=>{ const a=t*3+i; const h=1+(i/24)*12; const r=0.8+h*0.3; m.position.set(Math.cos(a)*r,h,Math.sin(a)*r); m.rotation.set(t*4+i,t*3,0); }); },at:()=>g.position.clone().add(V(0,6,0)),label:()=>g.position.clone().add(V(0,15,0))}; }
  if(o.volcano){ const vx=3, vz=-24; const cone=put(s,mesh(new THREE.CylinderGeometry(2.2,11,11,40,1,true),s3m('#5a4a44',0.95)),vx,5.5,vz); cone.material.side=THREE.DoubleSide; const snowy=put(s,mesh(new THREE.CylinderGeometry(2.25,3.6,1.6,40,1,true),s3m('#3b302c',0.9)),vx,10.2,vz); snowy.material.side=THREE.DoubleSide;
    const lavaM=new THREE.MeshStandardMaterial({color:'#ff5a14',emissive:'#ff3a00',emissiveIntensity:1.4,roughness:0.5}); const crater=put(s,mesh(new THREE.CircleGeometry(2.1,32),lavaM,false,false),vx,10.9,vz); crater.rotation.x=-Math.PI/2;
    const pts=[V(vx-0.5,10.8,vz+1.8),V(vx-1.5,7.5,vz+5.2),V(vx-2.6,3.5,vz+8.5),V(vx-3.2,0.6,vz+12),V(vx-2.2,0.12,vz+17),V(-0.6,0.1,-6.5),V(-0.2,0.1,-2.9)]; const cv=new THREE.CatmullRomCurve3(pts); const river=put(s,mesh(new THREE.TubeGeometry(cv,80,0.55,10,false),lavaM,false,false)); river.scale.y=0.45; river.position.y=0.05;
    const sm=[]; for(let i=0;i<9;i++) sm.push(put(s,mesh(new THREE.SphereGeometry(1.2,12,10),new THREE.MeshStandardMaterial({color:'#6b625e',transparent:true,opacity:0.5,roughness:1,depthWrite:false}),false,false),vx,12,vz));
    const glow=new THREE.PointLight('#ff6a1a',3,40); glow.position.set(vx,13,vz); s.add(glow);
    R.crater=V(vx,11,vz); R.tick=t=>{ sm.forEach((q,i)=>{ const ph=(t*0.12+i/9)%1; q.position.set(vx+Math.sin(ph*5+i)*1.5+ph*3,11.5+ph*9,vz); q.scale.setScalar(0.6+ph*2.2); q.material.opacity=0.55*(1-ph); }); lavaM.emissiveIntensity=1.2+Math.sin(t*3)*0.25; }; }
  // the pile of mates on the grass behind the house (instanced; how many show is set per frame)
  { const N=o.pile||0; if(N){ const geo=new THREE.SphereGeometry(0.11,12,10); geo.scale(1,0.9,1); const im=new THREE.InstancedMesh(geo,s3m('#c8703a',0.6),N); const top=new THREE.InstancedMesh(new THREE.CircleGeometry(0.07,12),s3m('#6fae3a',0.8),N); const mx=new THREE.Matrix4(), q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0)); const cols=Math.ceil(Math.sqrt(N*1.6));
      for(let i=0;i<N;i++){ const cx=i%cols, rz=Math.floor(i/cols); const x=3.0+cx*0.3+(rz%2)*0.15, z=1.5-rz*0.3; mx.makeTranslation(x,0.1,z); im.setMatrixAt(i,mx); mx.compose(V(x,0.2,z),q,V(1,1,1)); top.setMatrixAt(i,mx); } im.count=0; top.count=0; s.add(im); s.add(top); R.pile={im,top,N}; } }
  return R; }
// ---- water kit (2026-11-27, user: "die wasser animation ist sehr schlecht"): a moving surface with small waves and flowing streaks,
// a pouring sheet (dam gate), a breaking wave with a foam lip, spray particles. Everything is driven by t, no state, so any frame renders alone.
const WTEX={};
function s3waterTex(tint='#2f86d6',streak=0.35){ const key=tint+streak; if(WTEX[key]) return WTEX[key]; const t=canvasTex(512,512,(g,w,h)=>{ g.fillStyle=tint; g.fillRect(0,0,w,h); const Rr=rng(3);
    for(let i=0;i<260;i++){ const x=Rr()*w, y=Rr()*h, l=20+Rr()*90; g.strokeStyle='rgba(255,255,255,'+(0.08+Rr()*streak)+')'; g.lineWidth=1+Rr()*3; g.beginPath(); g.moveTo(x,y); g.bezierCurveTo(x+6,y+l*0.3,x-6,y+l*0.6,x+2,y+l); g.stroke(); }
    for(let i=0;i<90;i++){ const x=Rr()*w, y=Rr()*h; g.fillStyle='rgba(255,255,255,'+(0.05+Rr()*0.12)+')'; g.beginPath(); g.ellipse(x,y,6+Rr()*16,3+Rr()*6,Rr()*3,0,7); g.fill(); } });
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return (WTEX[key]=t); }
// a water surface (plane in xz) with travelling ripples; flow = texture speed along -z (towards the camera when positive)
function s3waterPlane(w,d,o={}){ const seg=o.seg||48; const geo=new THREE.PlaneGeometry(w,d,seg,Math.max(8,Math.round(seg*d/w))); geo.rotateX(-Math.PI/2); const base=geo.attributes.position.array.slice();
  const tex=s3waterTex(o.color||'#2f86d6',o.streak??0.35).clone(); tex.needsUpdate=true; tex.repeat.set(w/(o.tile||6),d/(o.tile||6));
  const mat=new THREE.MeshPhysicalMaterial({color:'#ffffff',map:tex,roughness:0.06,metalness:0.05,clearcoat:1,clearcoatRoughness:0.08,transparent:true,opacity:o.opacity??0.93});
  const m=mesh(geo,mat,false,true); const amp=o.amp??0.12;
  m.userData.tick=(t,level=1)=>{ const p=geo.attributes.position.array; for(let i=0;i<p.length;i+=3){ const x=base[i], z=base[i+2]; p[i+1]=amp*level*(Math.sin(x*0.9+t*1.7)*0.6+Math.sin(z*1.3-t*2.3)*0.45+Math.sin((x+z)*2.1+t*3.1)*0.18); } geo.attributes.position.needsUpdate=true; geo.computeVertexNormals(); tex.offset.y=(o.flow||0)*t; tex.offset.x=Math.sin(t*0.3)*0.02; };
  return m; }
// spray / foam particles: n white drops thrown from an origin along dir with gravity, each on its own looping life (deterministic in t)
function s3spray(n=60,o={}){ const g=new THREE.Group(); const mat=new THREE.MeshStandardMaterial({color:o.color||'#ffffff',roughness:0.3,transparent:true,opacity:0.85,depthWrite:false}); const geo=new THREE.IcosahedronGeometry(1,1);
  const P=[...Array(n)].map((_,i)=>({ m:put(g,mesh(geo,mat,false,false),0,0,0), ph:prand(i*3), sx:prand(i*3+1)-0.5, sz:prand(i*3+2)-0.5, sp:0.6+prand(i+77)*0.8, sz0:(o.size||0.12)*(0.5+prand(i+33)) }));
  g.userData.tick=(t,org,dir,spread=1,life=1.2,on=1)=>{ P.forEach(q=>{ const a=((t/life)+q.ph)%1; const tt=a*life; const v=dir.clone().multiplyScalar(q.sp).add(V(q.sx*spread,0,q.sz*spread));
    q.m.position.set(org.x+v.x*tt,org.y+v.y*tt-4.9*tt*tt,org.z+v.z*tt); const s=q.sz0*(1-a*0.6)*on; q.m.scale.setScalar(Math.max(0.0001,s)); q.m.visible=on>0&&q.m.position.y>-0.2; }); };
  return g; }
// a pouring sheet: a curved ribbon from (0,0,0) forward along +z with a parabola, flowing texture; width w, drop height h
function s3pour(w,h,o={}){ const len=o.len||Math.sqrt(h)*2.6; const segs=30; const pos=[], uv=[], idx=[];
  for(let i=0;i<=segs;i++){ const s=i/segs; const z=s*len, y=-h*s*s; const sp=1+s*0.6; for(const sd of [-1,1]){ pos.push(sd*w/2*sp,y,z); uv.push(sd<0?0:1,s*2); } }
  for(let i=0;i<segs;i++){ const a=i*2; idx.push(a,a+1,a+2,a+1,a+3,a+2); }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx); geo.computeVertexNormals();
  const tex=s3waterTex('#6fb8ee',0.6).clone(); tex.needsUpdate=true; tex.repeat.set(1.5,1.5);
  const mat=new THREE.MeshPhysicalMaterial({color:'#ffffff',map:tex,roughness:0.1,clearcoat:1,transparent:true,opacity:0.88,side:THREE.DoubleSide}); const m=mesh(geo,mat,false,false);
  m.userData.tick=t=>{ tex.offset.y=-t*2.2; }; m.userData.land=V(0,-h,len); return m; }
// a breaking wave along x (width w): a curling profile, a foam lip and spray on the crest; it travels along +z (front at local z=0)
function s3curl(w,H,o={}){ const g=new THREE.Group(); const sh=new THREE.Shape(); // profile in (z,y): back slope -> crest -> curling lip -> concave face -> base
  sh.moveTo(-H*3.2,0); sh.bezierCurveTo(-H*1.8,H*0.25,-H*0.9,H*0.9,-H*0.15,H); sh.bezierCurveTo(H*0.35,H*1.02,H*0.62,H*0.78,H*0.5,H*0.52); sh.bezierCurveTo(H*0.25,H*0.62,H*0.05,H*0.48,H*0.05,H*0.25); sh.bezierCurveTo(H*0.08,H*0.1,H*0.35,0.02,H*0.6,0); sh.lineTo(-H*3.2,0);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false,curveSegments:24}); geo.translate(0,0,-w/2); geo.rotateY(-Math.PI/2); // profile z -> world z, extrude along x
  const tex=s3waterTex(o.color||'#2f86d6',0.45).clone(); tex.needsUpdate=true; tex.repeat.set(w/8,1);
  const mat=new THREE.MeshPhysicalMaterial({color:'#ffffff',map:tex,roughness:0.08,clearcoat:1,clearcoatRoughness:0.1,transparent:true,opacity:0.95}); const body=put(g,mesh(geo,mat,false,false),0,0,0);
  const fm=new THREE.MeshStandardMaterial({color:o.foam||'#f4f8ff',roughness:0.6}); const foam=[]; for(let i=0;i<Math.round(w*1.6);i++){ const f2=put(g,mesh(new THREE.IcosahedronGeometry(1,1),fm,false,false),-w/2+(i+0.5)*w/Math.round(w*1.6),H*0.98,H*0.25); foam.push(f2); }
  const base=[]; for(let i=0;i<Math.round(w*1.2);i++) base.push(put(g,mesh(new THREE.IcosahedronGeometry(1,1),fm,false,false),-w/2+(i+0.5)*w/Math.round(w*1.2),0.2,H*0.55));
  const spray=put(g,s3spray(Math.round(w*2.5),{size:H*0.05,color:o.foam||'#ffffff'}),0,0,0);
  g.userData.tick=t=>{ tex.offset.y=-t*0.8; foam.forEach((f,i)=>{ const s=H*(0.09+0.05*Math.sin(t*6+i*1.7)); f.scale.set(s*1.3,s,s); f.position.y=H*(0.96+0.04*Math.sin(t*5+i)); f.position.z=H*(0.3+0.06*Math.sin(t*4+i*2.3)); });
    base.forEach((f,i)=>{ const s=H*(0.08+0.04*Math.sin(t*7+i)); f.scale.set(s*1.6,s*0.7,s); }); spray.userData.tick(t,V(0,H*0.95,H*0.4),V(0,H*0.9,H*1.1),w*0.9,1.0,1); };
  return g; }
// ---- Barrio Mate, place 1: "cocina" — Tomás' kitchen, built once in full detail (2026-12-06).
// Room x -3..3, z -3..1.6, walls 2.8 high, open towards +z (the camera side). Table centre (0, 0, -0.2), seat behind it at (0, 0, -0.95) facing the camera.
// Back wall: base cabinets with a granite top, azulejo backsplash, sink with faucet and dish rack, gas stove with a pava on a blue flame, upper cabinets, an open shelf with latas and mates, a clock.
// Left wall: window with checked curtains, plants on the sill, the street and the neighbour's house outside; the door to the patio. Right wall: retro fridge with magnets and a calendar, radio, family photo, hooks with a matera.
// ---- the street outside Tomás' kitchen (seen through the window and the door, x < -3): vereda, plátanos, an old parked car, a lamp post with cables,
// the canasto de basura on its post, and the row of neighbour houses across the street with rejas, doors, cornices and a balcony (2026-12-06)
// ---- "bean" figures (2026-12-06, after @segmentzerostories): 2D sticker characters for the 3D world. Bean-shaped body, round pale head,
// thick dark outline, two-tone cel shading, ring eyes with dot pupils, heavy brows, clothing details (collar, placket, pockets with flaps, belt, patches),
// thin legs with boots, noodle arms with small mitten hands. Drawn on a 512x1024 canvas, feet at y 1000, centre x 256.
function beanPerson(g,o,t){ const OL='#1d2238', LW=9; const sk=o.skin||'#f6e9dc', sh=o.shirt||'#8fc3ea', pa=o.pants||'#b9a57a', hair=o.hair||'#3a2416';
  const shade=(c,a)=>pmixHex(c,'#1d2238',a), lite=(c,a)=>pmixHex(c,'#ffffff',a);
  const S=(path,fill,lw=LW)=>{ g.beginPath(); path(); g.fillStyle=fill; g.fill(); g.lineWidth=lw; g.strokeStyle=OL; g.lineJoin='round'; g.lineCap='round'; g.stroke(); };
  const L=(path,lw=LW,col=OL)=>{ g.beginPath(); path(); g.lineWidth=lw; g.strokeStyle=col; g.lineCap='round'; g.lineJoin='round'; g.stroke(); };
  const ell=(x,y,rx,ry,rot=0)=>()=>g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);
  const sit=!!o.sit, br=Math.sin(t*2.4+(o.i||0))*3; const X=256;
  g.save(); g.clearRect(0,0,512,1024);
  // ground shadow
  g.fillStyle='rgba(20,20,30,0.18)'; g.beginPath(); g.ellipse(X,1000,110,18,0,0,7); g.fill();
  const hipY=sit?820:770, bodyTop=470+br, bodyBot=hipY+20;
  // legs + boots (sitting: thighs forward, shins down)
  for(const sd of [-1,1]){ const lx=X+sd*42; if(!sit){ S(()=>{ g.roundRect(lx-17,hipY-10,34,215,16); },shade(pa,0.06)); S(()=>{ g.moveTo(lx-30,985); g.quadraticCurveTo(lx-30,950,lx-10,948); g.lineTo(lx+18,948); g.quadraticCurveTo(lx+sd*46,955,lx+sd*48,985); g.closePath(); },o.shoes||'#4a2e1e'); L(()=>{ g.moveTo(lx-24,972); g.lineTo(lx+sd*40,972); },5,'#2a1a12'); }
    else { S(()=>{ g.roundRect(lx-18,hipY-12,36,120,16); },shade(pa,0.06)); S(()=>{ g.roundRect(lx-17,hipY+90,34,90,16); },shade(pa,0.1)); S(()=>{ g.moveTo(lx-28,985); g.quadraticCurveTo(lx-28,960,lx-8,958); g.lineTo(lx+16,958); g.quadraticCurveTo(lx+sd*42,962,lx+sd*44,985); g.closePath(); },o.shoes||'#4a2e1e'); } }
  // body: a bean (shirt on top, trousers below the belt), cel shade on the right
  const bw=150;
  const bean=()=>{ g.moveTo(X-bw*0.72,bodyTop+60); g.bezierCurveTo(X-bw*0.8,bodyTop-10,X+bw*0.8,bodyTop-10,X+bw*0.72,bodyTop+60); g.bezierCurveTo(X+bw*1.02,bodyTop+190,X+bw*0.98,bodyBot-30,X+bw*0.62,bodyBot); g.bezierCurveTo(X+bw*0.3,bodyBot+18,X-bw*0.3,bodyBot+18,X-bw*0.62,bodyBot); g.bezierCurveTo(X-bw*0.98,bodyBot-30,X-bw*1.02,bodyTop+190,X-bw*0.72,bodyTop+60); g.closePath(); };
  g.save(); g.beginPath(); bean(); g.clip();
  g.fillStyle=o.dress?o.dress:sh; g.fillRect(0,0,512,1024);
  if(!o.dress){ g.fillStyle=pa; g.fillRect(0,bodyBot-90,512,200); }
  g.fillStyle='rgba(29,34,56,0.16)'; g.beginPath(); g.ellipse(X+bw*0.95,bodyTop+200,bw*0.55,260,0,0,7); g.fill(); // cel shade
  g.fillStyle='rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(X-bw*0.5,bodyTop+120,bw*0.25,110,0.2,0,7); g.fill(); // highlight
  // fabric grain
  for(let i=0;i<90;i++){ const x=X-bw+((i*37)%300), y=bodyTop+((i*53)%330); g.fillStyle='rgba(0,0,0,0.035)'; g.fillRect(x,y,10,2); }
  // clothing details
  const dk=shade(o.dress||sh,0.28);
  if(o.cardigan){ g.fillStyle=o.cardigan; g.fillRect(X-bw,0,bw*0.55,1024); g.fillRect(X+bw*0.45,0,bw*0.6,1024); L(()=>{ g.moveTo(X-bw*0.45,bodyTop+40); g.lineTo(X-bw*0.45,bodyBot); },5); L(()=>{ g.moveTo(X+bw*0.45,bodyTop+40); g.lineTo(X+bw*0.45,bodyBot); },5); }
  if(!o.dress&&!o.tshirt){ L(()=>{ g.moveTo(X,bodyTop+30); g.lineTo(X,bodyBot-95); },5,dk); for(let k=0;k<4;k++){ g.fillStyle='#f4f1ea'; g.beginPath(); g.arc(X+8,bodyTop+70+k*52,6,0,7); g.fill(); L(()=>g.arc(X+8,bodyTop+70+k*52,6,0,7),2.5); }
    for(const sd of [-1,1]){ S(()=>{ g.roundRect(X+sd*62-30,bodyTop+95,60,58,8); },lite(sh,0.06),5); S(()=>{ g.moveTo(X+sd*62-32,bodyTop+95); g.lineTo(X+sd*62+32,bodyTop+95); g.lineTo(X+sd*62+28,bodyTop+122); g.lineTo(X+sd*62-28,bodyTop+122); g.closePath(); },shade(sh,0.1),5); g.fillStyle='#f4f1ea'; g.beginPath(); g.arc(X+sd*62,bodyTop+116,5,0,7); g.fill(); } }
  if(o.tshirt){ L(()=>{ g.moveTo(X-40,bodyTop+20); g.quadraticCurveTo(X,bodyTop+60,X+40,bodyTop+20); },6,dk); if(o.print){ g.fillStyle=o.print; g.beginPath(); g.arc(X,bodyTop+140,34,0,7); g.fill(); L(()=>g.arc(X,bodyTop+140,34,0,7),5); } }
  if(o.patch){ const [a,b,c2]=o.patch; [a,b,c2].forEach((cc,k)=>{ g.fillStyle=cc; g.fillRect(X+52,bodyTop+50+k*9,40,9); }); L(()=>g.rect(X+52,bodyTop+50,40,27),3); }
  if(!o.dress){ S(()=>{ g.rect(X-bw*1.1,bodyBot-100,bw*2.2,26); },o.belt||'#4a2e1e',5); S(()=>{ g.roundRect(X-20,bodyBot-104,40,34,5); },'#d9c36a',5); g.fillStyle=pa; g.fillRect(X-8,bodyBot-94,16,14); L(()=>{ g.moveTo(X,bodyBot-74); g.lineTo(X,bodyBot+10); },4,shade(pa,0.25)); }
  if(o.apron){ S(()=>{ g.roundRect(X-80,bodyTop+120,160,260,20); },o.apron,6); }
  g.restore(); S(bean,'rgba(0,0,0,0)');
  // collar (two points) at the neck
  if(!o.tshirt){ for(const sd of [-1,1]) S(()=>{ g.moveTo(X,bodyTop+6); g.lineTo(X+sd*58,bodyTop+2); g.lineTo(X+sd*30,bodyTop+52); g.closePath(); },lite(o.cardigan||sh,0.2),6); }
  // arms: noodles from the shoulders to small mitten hands; pose: down | mate (right hand holds a mate at the chest) | wave | point
  const shY=bodyTop+60; const arm=(sd,hx,hy)=>{ L(()=>{ g.moveTo(X+sd*bw*0.66,shY); g.quadraticCurveTo(X+sd*(bw*0.9),(shY+hy)/2+20,hx,hy); },34,OL); L(()=>{ g.moveTo(X+sd*bw*0.66,shY); g.quadraticCurveTo(X+sd*(bw*0.9),(shY+hy)/2+20,hx,hy); },24,o.cardigan||sh); S(ell(hx,hy,19,21),sk,6); };
  const pose=o.pose||'down'; let mateAt=null;
  arm(-1, pose==='wave'?X-bw*1.15:X-bw*0.98, pose==='wave'?shY-120+Math.sin(t*10)*14:hipY-40);
  if(pose==='mate'||o.hold==='mate'){ arm(1,X+60,bodyTop+150); mateAt=[X+60,bodyTop+118]; } else if(pose==='point') arm(1,X+bw*1.45,shY-10); else arm(1,X+bw*0.98,hipY-40);
  // the mate in hand: gourd, rim, yerba, bombilla
  if(mateAt&&o.mate3d){ const [mx,my]=mateAt; S(ell(mx+4,my+38,19,21),sk,6); mateAt=null; }
  if(mateAt){ const [mx,my]=mateAt; L(()=>{ g.moveTo(mx+10,my-20); g.lineTo(mx+34,my-92); },9,OL); L(()=>{ g.moveTo(mx+10,my-20); g.lineTo(mx+34,my-92); },4,'#cfd3d8'); S(()=>{ g.ellipse(mx,my+8,40,42,0,0,7); },o.mateColor||'#c8703a',6); g.fillStyle='rgba(0,0,0,0.15)'; g.beginPath(); g.ellipse(mx+14,my+14,20,30,0,0,7); g.fill(); S(()=>{ g.ellipse(mx,my-26,30,8,0,0,7); },'#cfd3d8',5); g.fillStyle='#6fae3a'; g.beginPath(); g.ellipse(mx,my-26,24,5,0,0,7); g.fill(); S(ell(mx+4,my+38,19,21),sk,6); }
  // head: round, pale, ears, hair or hat, ring eyes, brows, nose, mouth, cheeks, moustache, glasses
  const HX=X, HY=bodyTop-92+br*0.4, R=104;
  for(const sd of [-1,1]) S(ell(HX+sd*R*0.98,HY+8,18,24),sk,6);
  if(o.hairStyle==='bun') S(ell(HX+10,HY-R-22,40,36),hair,7);
  if(o.hairStyle==='ponytail') S(()=>{ g.moveTo(HX+R*0.7,HY-40); g.quadraticCurveTo(HX+R*1.6,HY+10,HX+R*1.05,HY+120); g.quadraticCurveTo(HX+R*1.2,HY+20,HX+R*0.6,HY-10); g.closePath(); },hair,7);
  S(ell(HX,HY,R,R*0.98),sk,LW);
  g.fillStyle='rgba(29,34,56,0.08)'; g.beginPath(); g.ellipse(HX+R*0.45,HY+20,R*0.5,R*0.8,0,0,7); g.fill();
  if(!o.hat){ if(o.hairStyle==='curly'){ for(let k=0;k<9;k++){ const a=Math.PI*(1.02+k*0.12); S(ell(HX+Math.cos(a)*R*0.88,HY+Math.sin(a)*R*0.88-6,34,30),hair,6); } }
    else if(o.hairStyle!=='none') S(()=>{ g.moveTo(HX-R*0.98,HY-6); g.bezierCurveTo(HX-R*1.05,HY-R*1.25,HX+R*1.05,HY-R*1.25,HX+R*0.98,HY-6); g.quadraticCurveTo(HX+R*0.75,HY-R*0.55,HX+R*0.2,HY-R*0.62); g.quadraticCurveTo(HX-R*0.2,HY-R*0.42,HX-R*0.6,HY-R*0.55); g.quadraticCurveTo(HX-R*0.85,HY-R*0.4,HX-R*0.98,HY-6); g.closePath(); },hair,LW); }
  if(o.hat==='boina'){ S(()=>{ g.ellipse(HX-6,HY-R*0.78,R*1.08,R*0.38,-0.08,0,7); },o.hatColor||'#2b2b2b',LW); S(ell(HX-4,HY-R*1.12,8,9),o.hatColor||'#2b2b2b',5); }
  if(o.hat==='sombrero'){ S(()=>{ g.ellipse(HX,HY-R*0.72,R*1.6,R*0.26,0,0,7); },o.hatColor||'#2b2b2b',LW); S(()=>{ g.roundRect(HX-R*0.62,HY-R*1.32,R*1.24,R*0.62,14); },o.hatColor||'#2b2b2b',LW); S(()=>{ g.rect(HX-R*0.62,HY-R*0.86,R*1.24,14); },'#d43a3a',5); }
  // face by expression
  const f=o.face||'smile', ink=OL; const ey=HY-6, ex=34;
  const eyesRing=(pr=10,squint=0)=>{ for(const sd of [-1,1]){ S(ell(HX+sd*ex,ey,23,26-squint*10),'#ffffff',6); g.fillStyle=ink; g.beginPath(); g.arc(HX+sd*ex+(o.gx||0)*6,ey+4,pr,0,7); g.fill(); } };
  const arcs=()=>{ for(const sd of [-1,1]) L(()=>{ g.arc(HX+sd*ex,ey+10,18,Math.PI*1.15,Math.PI*1.85); },7); };
  if(f==='happy'||f==='laugh') arcs(); else if(f==='surprised'||f==='shock'||f==='scared') eyesRing(6); else if(f==='sly'||f==='proud') { eyesRing(9,1); for(const sd of [-1,1]){ g.fillStyle=sk; g.fillRect(HX+sd*ex-26,ey-30,52,22); L(()=>{ g.moveTo(HX+sd*ex-22,ey-8); g.lineTo(HX+sd*ex+22,ey-8); },6); } } else eyesRing(f==='angry'?9:11);
  const browY=ey-40-(['surprised','shock','scared','worried'].includes(f)?12:0), bt=f==='angry'?0.35:['sad','worried','scared'].includes(f)?-0.3:0;
  for(const sd of [-1,1]) L(()=>{ g.moveTo(HX+sd*ex-sd*22,browY+sd*bt*-14*sd); g.lineTo(HX+sd*ex+sd*22,browY+bt*14); },12,o.browColor||(o.hair==='#c9c9c9'?'#8a8f96':OL));
  if(o.glasses){ for(const sd of [-1,1]) L(()=>g.arc(HX+sd*ex,ey,30,0,7),7); L(()=>{ g.moveTo(HX-6,ey-4); g.lineTo(HX+6,ey-4); },6); }
  g.fillStyle='rgba(240,120,110,0.4)'; for(const sd of [-1,1]){ g.beginPath(); g.ellipse(HX+sd*62,ey+38,16,9,0,0,7); g.fill(); }
  S(ell(HX+4,ey+30,15,12),pmixHex(sk,'#e8a090',0.35),5);
  const my=ey+62; if(o.mustache) S(()=>{ g.moveTo(HX-56,my-2); g.quadraticCurveTo(HX-30,my-30,HX,my-14); g.quadraticCurveTo(HX+30,my-30,HX+56,my-2); g.quadraticCurveTo(HX+28,my-6,HX,my+2); g.quadraticCurveTo(HX-28,my-6,HX-56,my-2); g.closePath(); },o.mustacheColor||'#6b4a32',6);
  const mo=my+(o.mustache?10:0);
  if(f==='happy'||f==='laugh'){ S(()=>{ g.moveTo(HX-28,mo); g.quadraticCurveTo(HX,mo+40,HX+28,mo); g.closePath(); },'#7a1f24',6); g.fillStyle='#ffffff'; g.fillRect(HX-20,mo+1,40,7); }
  else if(f==='surprised'||f==='shock'||f==='scared') S(ell(HX,mo+10,14,18),'#7a1f24',6);
  else if(f==='sad'||f==='worried') L(()=>{ g.arc(HX,mo+22,18,Math.PI*1.2,Math.PI*1.8); },7);
  else if(f==='angry') L(()=>{ g.moveTo(HX-22,mo+8); g.lineTo(HX+22,mo+4); },7);
  else if(f==='sip') S(ell(HX,mo+4,8,7),'#7a1f24',5);
  else L(()=>{ g.arc(HX,mo-14,24,Math.PI*0.2,Math.PI*0.8); },7);
  g.restore(); }
// ---- "seg" figures (2026-12-06, after the December reels of @segmentzerostories): a tall rounded body (pill) with a thick dark outline and clothing
// details, a round white head, THIN STICK ARMS with an elbow and cartoon glove hands (fist, point, open, grip), THIN STICK LEGS with a knee and detailed boots.
// Poses snap quickly from one to the next (pose-to-pose, ~0.12 s). Walking (studied in his reels DgaJR5LDQzJ / DgfTRs4uOJa): the figure keeps facing the camera,
// the legs stay under the hips and lift in turn (knee pops outward, boot rises), quick steps (~3/s), a small side-to-side sway, arms nearly still.
// Canvas 512x1024, feet at y 1000. Returns the hand positions (canvas px) so 3D objects can sit in a hand.
const SEGPOSE={ // per arm: [upper, fore] angle from straight down, + = outward/up on that side; hand shape. legs: [thigh, shin]
  idle:{ L:[0.18,0.12,'fist'], R:[0.18,0.12,'fist'] },
  point:{ L:[0.18,0.12,'fist'], R:[2.35,3.0,'point'] },
  shrug:{ L:[1.15,2.0,'open'], R:[1.15,2.0,'open'] },
  wave:{ L:[0.18,0.12,'fist'], R:[2.5,3.1,'open'], waveR:true },
  hip:{ L:[0.18,0.12,'fist'], R:[0.75,-1.5,'fist'] },
  mate:{ L:[0.18,0.12,'fist'], R:[0.25,-1.95,'grip'] },
  both:{ L:[0.3,-0.55,'grip'], R:[0.25,-1.95,'grip'] },
  arms_up:{ L:[2.7,3.05,'open'], R:[2.7,3.05,'open'] },
  facepalm:{ L:[0.18,0.12,'fist'], R:[0.5,-2.6,'open'] },
  think:{ L:[0.3,-1.7,'fist'], R:[0.4,-2.55,'fist'] },
  drink:{ L:[0.18,0.12,'fist'], R:[-1.2,3.0,'grip'] }, // the gourd comes up to the mouth (long arms)
  termo:{ L:[0.3,-0.55,'grip'], R:[0.18,0.12,'fist'] },
  pour:{ L:[1.0,-2.4,'grip'], R:[0.3,-1.8,'grip'] } }; // pour: the termo hand comes up and over the gourd
// SEGHAND (rk look): every pose is where the HANDS are, on body landmarks; shoulder and elbow come from 2-bone IK with human limits
// (elbow flexion <= 145 deg, never hyperextended, elbow always out; shoulder abduction <= 175 deg). Grips are the intended use of each object:
// gourd cupped in the palm at sternum height close to the body; drinking = gourd up at the lips; termo carried hanging by the handle at the side;
// pouring = gourd held lower in front, termo lifted over it. refs: sh shoulder, hip, mouth, eye, chin.
const SEGHAND={
  idle:{ L:['hang',0.16,0.97,'fist'], R:['hang',0.16,0.97,'fist'] },
  point:{ L:['hang',0.16,0.97,'fist'], R:['sh',228,-120,'point'] },
  shrug:{ L:['hip',152,-46,'open'], R:['hip',152,-46,'open'] },
  wave:{ L:['hang',0.16,0.97,'fist'], R:['sh',165,-170,'open'], waveR:true },
  hip:{ L:['hang',0.16,0.97,'fist'], R:['hip',100,-34,'fist'] },
  mate:{ L:['hang',0.16,0.97,'fist'], R:['sh',4,72,'grip'] },
  both:{ L:['hang',0.2,0.96,'grip'], R:['sh',4,72,'grip'] },
  arms_up:{ L:['sh',190,-160,'open'], R:['sh',190,-160,'open'] },
  facepalm:{ L:['hang',0.16,0.97,'fist'], R:['eye',26,6,'open',0.5] },
  think:{ L:['sh',-6,126,'fist'], R:['chin',14,12,'fist',0.55] },
  drink:{ L:['hang',0.16,0.97,'fist'], R:['sh',14,-4,'grip',0.6] },
  termo:{ L:['hang',0.2,0.96,'grip'], R:['hang',0.16,0.97,'fist'] },
  pour:{ L:['sh',132,-14,'grip',0.7], R:['sh',2,84,'grip'] },
  give:{ L:['hang',0.16,0.97,'fist'], R:['sh',205,60,'open'] },
  walk:{ L:['hang',0.16,0.97,'fist'], R:['hang',0.16,0.97,'fist'] } };
const MJ=x=>{ x=Math.min(1,Math.max(0,x)); return x*x*x*(10-15*x+6*x*x); }; // minimum-jerk profile of human reaching movements
// SCALE SYSTEM: every Segment figure lives on the same plane height (SEG_FLAT_H metres = 1024 canvas px, so 445 px = 1 m) and is drawn at its
// real height from the table below, so sizes always match between figures and against the 3D world (door 2.1 m, counter 0.9 m, mate 0.19 m).
// h = height in metres to the top of the head; leg/body/w/head/arm = proportions against the adult man.
const SEG_FLAT_H=2.3, SEG_PX_M=1024/SEG_FLAT_H;
const SEGSIZE={ man:{h:1.65}, woman:{h:1.58,w:0.9,body:0.97}, old:{h:1.55,leg:0.9}, oldwoman:{h:1.5,leg:0.88,w:0.92}, teen:{h:1.5,w:0.86,body:0.92},
  kid:{h:1.1,leg:0.62,body:0.72,w:0.8,head:0.9,arm:0.72}, small:{h:0.85,leg:0.5,body:0.62,w:0.76,head:0.86,arm:0.62}, tall:{h:1.85,leg:1.15}, big:{h:1.72,w:1.32,body:1.05} };
// FIGURE LOOK 'rk' (2026-12-06, studied on the Ricks Clips Shorts): big pure-white head sitting on the body (no neck), solid black oval eyes, brows only for strong
// feelings, no cheeks; an egg-shaped body in a costume with cel shading; black noodle arms with ball hands; black noodle legs with small feet. 'seg' = the older glove/boot look.
const SEG_LOOK='rk';
function segPerson(g,o,t){ const RK=(o.figLook||SEG_LOOK)==='rk', OL=RK?'#26262b':'#1d2238', LW=RK?7:8; const sk=o.skin||'#f7f3ee', sh=o.shirt||'#8fc3ea', pa=o.pants||'#3b5b9a', boot=o.shoes||'#7a4a2a';
  const shade=(c,a)=>pmixHex(c,'#1d2238',a), lite=(c,a)=>pmixHex(c,'#ffffff',a);
  const S=(path,fill,lw=LW)=>{ g.beginPath(); path(); if(fill){ g.fillStyle=fill; g.fill(); } g.lineWidth=lw; g.strokeStyle=OL; g.lineJoin='round'; g.lineCap='round'; g.stroke(); };
  const L=(pts,lw,col=OL)=>{ g.beginPath(); pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.lineWidth=lw; g.strokeStyle=col; g.lineCap='round'; g.lineJoin='round'; g.stroke(); };
  const X=256, sit=!!o.sit, walk=!!o.walk||o.pose==='walk'; const P=SEGPOSE[o.pose]||SEGPOSE.idle;
  const Z=Object.assign({leg:1,body:1,w:1,head:1,arm:1},SEGSIZE[o.size]||SEGSIZE.man); if(o.height) Z.h=o.height;
  const legLen0=262*Z.leg, bodyH0=290*Z.body, H_px=legLen0+14+bodyH0+(2*94-18)*Z.head, sc=Z.h*SEG_PX_M/H_px;
  const cyc=walk?(o.walkSpeed?t*o.walkSpeed*Math.PI*2:t*9.5+(o.i||0)):0, bob=walk?-Math.abs(Math.sin(cyc))*8:Math.sin(t*2.4+(o.i||0))*2, sway=walk?Math.sin(cyc)*7*sc:0;
  // clean pose change: the arms snap to the new pose in ~0.16 s with a small overshoot, and the body dips a little (o.from, o.k from the stage)
  const kk=o.from&&o.k<1?clamp(o.k):1, sq=1-0.035*Math.sin(Math.PI*kk);
  const fs0=o.faceSecs??9, pop=RK&&fs0<0.24?Math.sin(Math.PI*fs0/0.24)*Math.exp(-fs0*4):0; // reaction pop on every new face
  const lean=RK?(o.pose==='drink'?-0.05:o.pose==='pour'?0.06:0)+(o.talk?Math.sin(t*5.3+(o.i||0))*0.02:0):0;
  g.save(); g.translate(sway,0); g.translate(X,1000); g.rotate((walk?Math.sin(cyc)*0.025:0)+lean); g.scale(sc,sc*sq); g.translate(-X,-1000);
  const MAP=(x,y)=>[X+(x-X)*sc+sway, 1000+(y-1000)*sc*sq];
  g.save();
  g.fillStyle='rgba(20,20,30,0.2)'; g.beginPath(); g.ellipse(X,1000,95,15,0,0,7); g.fill();
  // proportions
  const legLen=sit?150*Z.leg:legLen0, bodyH=bodyH0, bodyW=(RK?196:184)*Z.w, bodyBot=1000-legLen-14+bob, bodyTop=bodyBot-bodyH, headR=RK?104:94, HY=bodyTop-headR+(RK?52:18);
  // legs: thigh + shin as thin sticks, boots at the end
  const bootAt=(x,yb)=>{ if(RK){ const sd=x<X?-1:1; g.fillStyle=OL; g.beginPath(); g.ellipse(x+sd*9,yb-20,19,10,sd*0.15,0,7); g.fill(); return; } S(()=>{ g.moveTo(x-19,yb-62); g.lineTo(x+19,yb-62); g.lineTo(x+21,yb-22); g.quadraticCurveTo(x+31,yb-14,x+30,yb-4); g.quadraticCurveTo(x+29,yb+3,x,yb+3); g.quadraticCurveTo(x-29,yb+3,x-30,yb-4); g.quadraticCurveTo(x-31,yb-14,x-21,yb-22); g.closePath(); },boot,6);
    L([[x-10,yb-52],[x-11,yb-26]],5,lite(boot,0.35)); L([[x-26,yb-1],[x+26,yb-1]],4,shade(boot,0.45)); };
  const leg=(sd,th,sn)=>{ const hx=X+sd*40, hy=bodyBot-8; const k=[hx+Math.sin(th*sd)*130*Z.leg*(sit?0.45:1), hy+Math.cos(th)*130*Z.leg*(sit?0.6:1)]; const f=[k[0]+Math.sin(sn*sd)*125*Z.leg, k[1]+Math.cos(sn)*125*Z.leg];
    if(RK){ g.beginPath(); g.moveTo(hx,hy); g.quadraticCurveTo(k[0],k[1],f[0],f[1]); g.lineWidth=10; g.strokeStyle=OL; g.lineCap='round'; g.stroke(); } else L([[hx,hy],k,f],LW+2,'#22232c');
    // boot: a rounded shoe with sole, laces, heel
    bootAt(f[0],f[1]+26); };
  let tl=[0.04,0.02], tr=[0.04,0.02]; if(sit){ tl=[0.25,0]; tr=[0.25,0]; }
  if(walk){ const legW=(sd,lift)=>{ const hx=X+sd*40, hy=bodyBot-8; const fx=hx+sd*(10+lift*10), fy=1000-16-lift*70*Z.leg-bob; const d=Math.hypot(fx-hx,fy-hy), a=Math.atan2(fy-hy,fx-hx), Lb=128*Z.leg;
      const c=Math.acos(Math.min(1,d/(2*Lb))); const k=[hx+Math.cos(a-sd*c)*Lb, hy+Math.sin(a-sd*c)*Lb];
      if(RK){ g.beginPath(); g.moveTo(hx,hy); g.quadraticCurveTo(k[0],k[1],fx,fy); g.lineWidth=10; g.strokeStyle=OL; g.lineCap='round'; g.stroke(); } else L([[hx,hy],k,[fx,fy]],LW+2,'#22232c');
      bootAt(fx,fy+26); };
    const sn=Math.sin(cyc); legW(-1,Math.max(0,sn)); legW(1,Math.max(0,-sn)); }
  else { leg(-1,tl[0],tl[1]); leg(1,tr[0],tr[1]); }
  // body: a tall rounded column with a thick outline, two-tone cel shade, jacket/shirt details
  const body=()=>{ if(RK){ const w=bodyW/2, tw=w*0.8; g.moveTo(X,bodyTop); g.bezierCurveTo(X+tw*1.05,bodyTop,X+w,bodyTop+bodyH*0.35,X+w,bodyTop+bodyH*0.66); g.bezierCurveTo(X+w,bodyBot+6,X+w*0.5,bodyBot+12,X,bodyBot+12); g.bezierCurveTo(X-w*0.5,bodyBot+12,X-w,bodyBot+6,X-w,bodyTop+bodyH*0.66); g.bezierCurveTo(X-w,bodyTop+bodyH*0.35,X-tw*1.05,bodyTop,X,bodyTop); g.closePath(); return; } g.roundRect(X-bodyW/2,bodyTop,bodyW,bodyH,[bodyW*0.42,bodyW*0.42,bodyW*0.3,bodyW*0.3]); };
  g.save(); g.beginPath(); body(); g.clip(); g.fillStyle=o.dress||sh; g.fillRect(0,0,512,1024);
  if(!o.dress&&o.pantsUp!==false){ g.fillStyle=pa; g.fillRect(0,bodyBot-62,512,80); }
  g.fillStyle='rgba(29,34,56,0.18)'; g.fillRect(X+bodyW*0.22,0,bodyW,1024); g.fillStyle='rgba(255,255,255,0.13)'; g.fillRect(X-bodyW*0.42,bodyTop+30,bodyW*0.14,bodyH);
  const dk=shade(o.dress||sh,0.3);
  if(o.cardigan){ g.fillStyle=o.cardigan; g.fillRect(X-bodyW/2,0,bodyW*0.3,1024); g.fillRect(X+bodyW*0.2,0,bodyW*0.3,1024); L([[X-bodyW*0.2,bodyTop+40],[X-bodyW*0.2,bodyBot]],4); L([[X+bodyW*0.2,bodyTop+40],[X+bodyW*0.2,bodyBot]],4); }
  if(o.zip){ L([[X,bodyTop+40],[X,bodyBot-62]],5,dk); for(let y=bodyTop+50;y<bodyBot-70;y+=12) L([[X-4,y],[X+4,y]],2,lite(sh,0.4)); for(const sd of [-1,1]) L([[X+sd*48,bodyTop+120],[X+sd*58,bodyTop+190]],5,dk); }
  else if(!o.dress&&!o.tshirt){ L([[X,bodyTop+36],[X,bodyBot-62]],4,dk); for(let k=0;k<4;k++){ g.fillStyle='#f4f1ea'; g.beginPath(); g.arc(X+7,bodyTop+62+k*44,6,0,7); g.fill(); g.lineWidth=2.5; g.strokeStyle=OL; g.stroke(); }
    for(const sd of [-1,1]){ S(()=>g.roundRect(X+sd*50-24,bodyTop+86,48,44,6),lite(sh,0.05),4); S(()=>{ g.moveTo(X+sd*50-26,bodyTop+86); g.lineTo(X+sd*50+26,bodyTop+86); g.lineTo(X+sd*50+22,bodyTop+104); g.lineTo(X+sd*50-22,bodyTop+104); g.closePath(); },shade(sh,0.12),4); } }
  if(o.tshirt&&o.print){ g.fillStyle=o.print; g.beginPath(); g.arc(X,bodyTop+120,30,0,7); g.fill(); g.lineWidth=4; g.strokeStyle=OL; g.stroke(); }
  if(o.patch) o.patch.forEach((c2,k)=>{ g.fillStyle=c2; g.fillRect(X-bodyW*0.42,bodyTop+60+k*8,34,8); });
  if(!o.dress){ S(()=>g.rect(X-bodyW,bodyBot-70,bodyW*2,20),o.belt||'#4a2e1e',4); S(()=>g.roundRect(X-17,bodyBot-74,34,28,4),'#d9c36a',4); }
  if(o.apron) S(()=>g.roundRect(X-62,bodyTop+110,124,bodyH-110,14),o.apron,5);
  g.restore(); S(body,null,LW+1);
  // collar / scarf on top of the body
  if(o.scarf) S(()=>{ g.ellipse(X,bodyTop+14,bodyW*0.34,22,0,0,7); },o.scarf,6); else if(!o.tshirt) for(const sd of [-1,1]) S(()=>{ g.moveTo(X,bodyTop+8); g.lineTo(X+sd*50,bodyTop+4); g.lineTo(X+sd*24,bodyTop+46); g.closePath(); },lite(o.cardigan||sh,0.2),5);
  // arms: thin sticks from the shoulders, elbow, glove/skin hand
  const hands={}; const glove=o.gloves||'#f6f4ef', cuff=o.cuff||shade(o.cardigan||sh,0.25);
  const EB=x=>{ const c1=1.25,c3=c1+1; return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2); };
  const LMK={ sh:bodyTop+(RK?96:58), hip:bodyBot, mouth:HY+48, eye:HY+4, chin:HY+headR*0.86 };
  const shX=bodyW*0.4-6, reach=218*Z.arm;
  const handAt=(nm,sd)=>{ const q=(SEGHAND[nm]||SEGHAND.idle)[sd<0?'L':'R']; if(q[0]==='hang') return [X+sd*(shX+Math.sin(q[1])*reach*q[2]), LMK.sh+Math.cos(q[1])*reach*q[2], q[3], 1]; return [X+sd*q[1], LMK[q[0]]+q[2], q[3], q[4]||1]; };
  const armIK=sd=>{ const side=sd<0?'L':'R', sx=X+sd*shX, sy=LMK.sh, lf=106*Z.arm;
    let [tx,ty,hand,fz]=handAt(o.pose,sd);
    const fp=o.fromPose; if(fp&&fp!==o.pose&&(o.poseSecs??9)<1){ const [fx,fy,fh]=handAt(fp,sd), dist=Math.hypot(tx-fx,ty-fy);
      const dur=Math.min(0.5,Math.max(0.2,0.18+0.3*dist/218)), tau=Math.min(1,(o.poseSecs||0)/dur), m=MJ(tau);
      fz=handAt(fp,sd)[3]+(fz-handAt(fp,sd)[3])*m; if(tau<1){ const ax=-(ty-fy)/(dist||1), ay=(tx-fx)/(dist||1), arc=Math.sin(Math.PI*m)*0.14*dist*(ax*sd>0?1:-1); // hands travel on a slight outward arc
        tx=fx+(tx-fx)*m+ax*arc; ty=fy+(ty-fy)*m+ay*arc; if(tau<0.5) hand=fh; } }
    let mv=1; if(fp&&fp!==o.pose&&(o.poseSecs??9)<1){ const [fx,fy]=handAt(fp,sd), q=handAt(o.pose,sd), dd=Math.hypot(q[0]-fx,q[1]-fy); mv=Math.min(1,(o.poseSecs||0)/Math.min(0.5,Math.max(0.2,0.18+0.3*dd/218))); } hands['mv'+side]=mv; // 0..1 how far this hand is on its way (objects act only once the hand has arrived)
    const free=hand!=='grip', ph=t*1.9+(o.i||0)*1.3+(sd>0?0:1.7);
    tx+=sd*Math.sin(ph)*(free?4:1.5); ty+=Math.sin(ph+0.6)*(free?5:1.5); // breathing / idle sway
    if(o.talk&&free){ const b=Math.max(0,Math.sin(t*(sd>0?6.1:4.7)+(o.i||0))); tx=tx+(X+sd*70-tx)*b*0.6; ty=ty+(LMK.sh+70-ty)*b*0.6; if(b>0.3) hand='open'; } // beat gestures in front of the chest
    if((SEGHAND[o.pose]||{}).waveR&&sd>0) tx+=Math.sin(t*12)*26;
    const la=112*Z.arm*fz; let ox=(tx-sx)*sd, dy=ty-sy, d=Math.hypot(ox,dy); if(d<1e-3){ ox=0; dy=1; d=1; }
    const dmin=Math.sqrt(la*la+lf*lf-2*la*lf*Math.cos(0.61)), dc=Math.min((la+lf)*0.995,Math.max(dmin,d)); // 0.61 rad = 35 deg inner angle = 145 deg flexion
    const phi=Math.atan2(ox,dy), A=Math.acos(Math.max(-1,Math.min(1,(la*la+dc*dc-lf*lf)/(2*la*dc))));
    const nz=a=>Math.atan2(Math.sin(a),Math.cos(a)), u1=nz(phi+A), u2=nz(phi-A), ok=a=>Math.sin(a)>-0.35; // elbow may not cut deep across the chest
    let u=Math.cos(u1)>=-0.1?u1:ok(u2)&&Math.cos(u2)>Math.cos(u1)?u2:u1; // elbow points outward (never sags inward); only when that would lift it above the shoulder does it take the lower solution
    u=Math.min(3.05,Math.max(-0.7,u)); // shoulder range: 40 deg across the body .. 175 deg up
    const e=[sx+sd*Math.sin(u)*la, sy+Math.cos(u)*la]; const hx0=sx+sd*Math.sin(phi)*dc, hy0=sy+Math.cos(phi)*dc, fa=Math.atan2(hy0-e[1],hx0-e[0]);
    const h=[e[0]+Math.cos(fa)*lf, e[1]+Math.sin(fa)*lf];
    g.beginPath(); g.moveTo(sx,sy); g.quadraticCurveTo(e[0]*2-(sx+h[0])/2,e[1]*2-(sy+h[1])/2,h[0],h[1]); g.lineWidth=10; g.strokeStyle=OL; g.lineCap='round'; g.stroke();
    const FG=hand==='grip'&&o.front&&o.grip&&o.grip[side]?o.front:null, c=FG||g; if(FG){ const m=g.getTransform(); FG.setTransform(m.a*0.5,m.b*0.5,m.c*0.5,m.d*0.5,m.e*0.5,m.f*0.5); }
    c.fillStyle=OL; c.beginPath(); c.arc(h[0],h[1],hand==='open'?16:14,0,7); c.fill(); if(hand==='point'){ c.beginPath(); c.moveTo(h[0],h[1]); c.lineTo(h[0]+Math.cos(fa)*24,h[1]+Math.sin(fa)*24); c.lineWidth=8; c.strokeStyle=OL; c.lineCap='round'; c.stroke(); }
    hands[side]=h; };
  const arm=(sd,tg)=>{ if(RK&&!(walk&&o.pose==='walk')) return armIK(sd); let [up,fo,hand]=tg; const fr=o.from&&o.from[sd<0?'L':'R']; if(fr&&kk<1){ const e=EB(kk); up=fr[0]+(up-fr[0])*e; fo=fr[1]+(fo-fr[1])*e; if(kk<0.45) hand=fr[2]; }
    if(RK&&!(walk&&o.pose==='walk')){ const ph=t*1.9+(o.i||0)*1.3+(sd>0?0:1.7); const free=hand!=='grip'; up+=Math.sin(ph)*(free?0.05:0.02); fo+=Math.sin(ph+0.6)*(free?0.08:0.03);
      if(o.talk&&free){ const b=Math.max(0,Math.sin(t*(sd>0?6.1:4.7)+(o.i||0))); up+=b*0.55; fo+=b*1.25; if(b>0.3) hand='open'; } }
    let u=up, f=fo; if(walk&&o.pose==='walk'){ const s=Math.sin(cyc)*(sd<0?1:-1); u=0.2+s*0.12; f=u+0.1+s*0.08; } if(P.waveR&&sd>0) f+=Math.sin(t*12)*0.35;
    const sx=X+sd*(RK?bodyW*0.4-6:bodyW/2-14), sy=bodyTop+(RK?96:58); const LA=RK?112:92, LF=RK?106:88; const e=[sx+sd*Math.sin(u)*LA*Z.arm, sy+Math.cos(u)*LA*Z.arm]; const h=[e[0]+sd*Math.sin(f)*LF*Z.arm, e[1]+Math.cos(f)*LF*Z.arm];
    if(RK){ g.beginPath(); g.moveTo(sx,sy); g.quadraticCurveTo(e[0]*2-(sx+h[0])/2,e[1]*2-(sy+h[1])/2,h[0],h[1]); g.lineWidth=10; g.strokeStyle=OL; g.lineCap='round'; g.stroke();
      const side=sd<0?'L':'R', FG=hand==='grip'&&o.front&&o.grip&&o.grip[side]?o.front:null, c=FG||g; if(FG){ const m=g.getTransform(); FG.setTransform(m.a*0.5,m.b*0.5,m.c*0.5,m.d*0.5,m.e*0.5,m.f*0.5); }
      c.fillStyle=OL; c.beginPath(); c.arc(h[0],h[1],hand==='open'?16:14,0,7); c.fill(); if(hand==='point'){ const a=Math.atan2(h[1]-e[1],h[0]-e[0]); c.beginPath(); c.moveTo(h[0],h[1]); c.lineTo(h[0]+Math.cos(a)*24,h[1]+Math.sin(a)*24); c.lineWidth=8; c.strokeStyle=OL; c.lineCap='round'; c.stroke(); }
      hands[side]=h; return; }
    L([[sx,sy],e,h],LW+9); L([[sx,sy],e,h],LW+1,o.cardigan||sh);
    const ang=Math.atan2(h[1]-e[1],h[0]-e[0]); g.save(); g.translate(h[0],h[1]); g.rotate(ang-Math.PI/2); S(()=>g.roundRect(-14,-22,28,13,4),cuff,4);
    if(hand==='point'){ S(()=>g.roundRect(-7,-2,14,48,7),glove,5); S(()=>g.ellipse(0,-6,19,17,0,0,7),glove,6); S(()=>g.ellipse(-sd*16,-2,8,11,0,0,7),glove,4); }
    else if(hand==='open'){ for(let i=-1;i<=1;i++) S(()=>g.roundRect(i*11-5,4,10,30,5),glove,4); S(()=>g.ellipse(0,0,20,17,0,0,7),glove,6); S(()=>g.ellipse(-sd*20,-4,8,12,-sd*0.5,0,7),glove,4); }
    else if(hand==='grip'){ const side=sd<0?'L':'R', FG=o.front&&o.grip&&o.grip[side]?o.front:null, c=FG||g;
      if(FG){ const m=g.getTransform(); FG.setTransform(m.a*0.5,m.b*0.5,m.c*0.5,m.d*0.5,m.e*0.5,m.f*0.5); }
      c.save(); if(h[1]<e[1]) c.rotate(Math.PI); // forearm points up: keep the thumb on top, fingers below
      // mitten seen from the front, wrapped around the object: knuckles, three finger lines, thumb on top
      const SS=(path,fill,lw)=>{ c.beginPath(); path(); c.fillStyle=fill; c.fill(); c.lineWidth=lw; c.strokeStyle=OL; c.lineJoin='round'; c.stroke(); };
      SS(()=>c.roundRect(-19,-6,38,34,[10,10,16,16]),glove,6); c.lineCap='round'; c.lineWidth=3.2; c.strokeStyle=OL; for(const xx of [-8,0,8]){ c.beginPath(); c.moveTo(xx,27); c.lineTo(xx,15); c.stroke(); }
      SS(()=>c.ellipse(sd*14,-4,8,12,sd*0.6,0,7),glove,4); c.restore(); }
    else { S(()=>g.roundRect(-16,-8,32,32,[8,8,15,15]),glove,6); S(()=>g.ellipse(-sd*17,2,7,11,-sd*0.4,0,7),glove,4); L([[-4,10],[6,10]],3); }
    g.restore(); hands[sd<0?'L':'R']=h; };
  arm(-1,P.L); arm(1,P.R);
  // head: white circle, outline, hat or hair, face (scaled with the size class around its centre)
  const HX=X; g.save(); g.translate(X,HY+headR*0.9); g.rotate(RK?(o.pose==='drink'?-0.16:0)+(o.talk?Math.sin(t*7.1+(o.i||0))*0.05:0)+Math.sin(t*1.3+(o.i||0))*0.02:0); g.scale(1-pop*0.08,1+pop*0.14); g.translate(-X,-(HY+headR*0.9));
  g.translate(X,HY); g.scale(Z.head,Z.head); g.translate(-X,-HY);
  if(o.hairStyle==='bun') S(()=>g.ellipse(HX+8,HY-headR-18,34,30,0,0,7),o.hair,6);
  if(o.hairStyle==='ponytail') S(()=>{ g.moveTo(HX+headR*0.7,HY-30); g.quadraticCurveTo(HX+headR*1.55,HY+20,HX+headR*1.1,HY+110); g.quadraticCurveTo(HX+headR*1.15,HY+20,HX+headR*0.55,HY-6); g.closePath(); },o.hair,6);
  if(RK){ // his heads are not circles: a little wider than tall, a flatter bottom, and a brush outline that is heavier on the lower side
    const wv=1+0.025*Math.sin((o.i||0)*2.1), rx=headR*1.04*wv, ry=headR*0.98/wv, N=72, pts=[];
    for(let k=0;k<N;k++){ const th=k/N*Math.PI*2, c0=Math.cos(th), s0=Math.sin(th), lo=Math.max(0,s0); // th: 0 right, PI/2 bottom (y down)
      pts.push([HX+rx*c0*(1-0.1*lo*lo), HY+ry*s0*(s0>0?1.03:0.97)]); }
    const nrm=k=>{ const p0=pts[(k+N-1)%N], p1=pts[(k+1)%N], dx=p1[0]-p0[0], dy=p1[1]-p0[1], l=Math.hypot(dx,dy)||1; return [dy/l,-dx/l]; };
    const wid=k=>{ const th=k/N*Math.PI*2; const v=0.5+0.5*Math.sin(th+0.25*Math.sin(th*2)); return 4.5+8.5*Math.pow(v,1.6)+1.2*Math.sin(th*3+(o.i||0)); }; // smooth swell, no jumps
    g.beginPath(); pts.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.fillStyle='#fbfaf6'; g.fill();
    g.save(); g.clip(); const lg=g.createRadialGradient(HX+rx*0.28,HY-ry*0.3,headR*0.35,HX+rx*0.05,HY-ry*0.05,headR*1.12); // light from the upper right, cool shade on the far rim
    lg.addColorStop(0,'rgba(120,112,170,0)'); lg.addColorStop(0.62,'rgba(120,112,170,0.03)'); lg.addColorStop(1,'rgba(110,100,165,0.2)'); g.fillStyle=lg; g.fillRect(HX-rx-20,HY-ry-20,rx*2+40,ry*2+40); g.restore();
    g.beginPath(); for(let k=0;k<=N;k++){ const p=pts[k%N], n=nrm(k%N), w=wid(k%N)/2; k?g.lineTo(p[0]-n[0]*w,p[1]-n[1]*w):g.moveTo(p[0]-n[0]*w,p[1]-n[1]*w); }
    for(let k=N;k>=0;k--){ const p=pts[k%N], n=nrm(k%N), w=wid(k%N)/2; g.lineTo(p[0]+n[0]*w,p[1]+n[1]*w); } g.closePath(); g.fillStyle=OL; g.fill('nonzero'); }
  else S(()=>g.arc(HX,HY,headR,0,7),sk,LW+1);
  if(!RK){ g.fillStyle='rgba(29,34,56,0.07)'; g.beginPath(); g.arc(HX+headR*0.35,HY+12,headR*0.68,-1.2,1.7); g.fill(); }
  if(!o.hat){ if(o.hairStyle==='curly'){ for(let k=0;k<9;k++){ const a=Math.PI*(1.02+k*0.12); S(()=>g.ellipse(HX+Math.cos(a)*headR*0.86,HY+Math.sin(a)*headR*0.86-4,30,27,0,0,7),o.hair,6); } }
    else if(o.hairStyle!=='none') S(()=>{ g.moveTo(HX-headR,HY-4); g.bezierCurveTo(HX-headR*1.04,HY-headR*1.26,HX+headR*1.04,HY-headR*1.26,HX+headR,HY-4); g.quadraticCurveTo(HX+headR*0.62,HY-headR*0.52,HX+headR*0.1,HY-headR*0.6); g.quadraticCurveTo(HX-headR*0.35,HY-headR*0.42,HX-headR*0.7,HY-headR*0.5); g.quadraticCurveTo(HX-headR*0.92,HY-headR*0.35,HX-headR,HY-4); g.closePath(); },o.hair,LW); }
  if(o.hat==='boina'){ S(()=>g.ellipse(HX-6,HY-headR*0.74,headR*1.1,headR*0.36,-0.08,0,7),o.hatColor||'#2b2b2b',LW); S(()=>g.ellipse(HX-4,HY-headR*1.08,8,9,0,0,7),o.hatColor||'#2b2b2b',5); }
  if(o.hat==='sombrero'){ S(()=>g.ellipse(HX,HY-headR*0.7,headR*1.62,headR*0.25,0,0,7),o.hatColor||'#2b2b2b',LW); S(()=>g.roundRect(HX-headR*0.62,HY-headR*1.3,headR*1.24,headR*0.62,14),o.hatColor||'#2b2b2b',LW); S(()=>g.rect(HX-headR*0.62,HY-headR*0.84,headR*1.24,13),'#d43a3a',5); }
  // FACES (like the reference: white eye circles with dot pupils, thick angled brows, small mouths; the expression is mostly brows + eyes).
  const fc=STICKFACE[o.face]||STICKFACE.smile, ey=HY+2, ex=30, my=ey+46, mo=my+(o.mustache?10:0);
  const blink=fc.eye==='dot'&&((t+(o.i||0)*1.37)%3.4)<0.11;
  if(fc.red){ g.fillStyle='rgba(225,60,50,'+fc.red+')'; g.beginPath(); g.arc(HX,HY,headR-4,0,7); g.fill(); }
  const eye=(sd)=>{ const x=HX+sd*ex+(fc.look||0)*5, type=blink?'closed':fc.eye;
    if(type==='arc') L([[x-15,ey+4],[x,ey-8],[x+15,ey+4]],6);
    else if(type==='closed') L([[x-15,ey],[x+15,ey]],6);
    else if(type==='x'){ L([[x-12,ey-12],[x+12,ey+12]],6); L([[x+12,ey-12],[x-12,ey+12]],6); }
    else if(type==='spiral'){ g.beginPath(); for(let a=0;a<12;a+=0.3){ const r=a*1.6; g.lineTo(x+Math.cos(a+t*8*sd)*r,ey+Math.sin(a+t*8*sd)*r); } g.lineWidth=4; g.strokeStyle=OL; g.stroke(); }
    else if(type==='heart') S(()=>{ g.moveTo(x,ey+14); g.bezierCurveTo(x-26,ey-4,x-12,ey-22,x,ey-8); g.bezierCurveTo(x+12,ey-22,x+26,ey-4,x,ey+14); },'#e8384f',4);
    else if(type==='star') S(()=>{ for(let k=0;k<10;k++){ const r=k%2?7:17, a=-Math.PI/2+k*Math.PI/5; g.lineTo(x+Math.cos(a)*r,ey+Math.sin(a)*r); } g.closePath(); },'#ffd23a',4);
    else if(RK){ const big=type==='ring'?1.3*(fc.big||1):1, rx=10.5*big, ry=16*big, xx=x+(fc.look||0)*5; g.fillStyle=OL; g.beginPath(); g.ellipse(xx,ey,rx,ry,0,0,7); g.fill(); if(type==='ring'){ g.fillStyle='#ffffff'; g.beginPath(); g.arc(xx-rx*0.3,ey-ry*0.4,rx*0.28,0,7); g.fill(); }
      const lid=fc.lid||0; if(lid>=9){ g.fillStyle='#fbfaf6'; g.fillRect(xx-rx-2,ey-ry-2,2*rx+4,ry*0.55*(lid/12)); } }
    else { const big=type==='ring'?(fc.big||1):1; S(()=>g.ellipse(x,ey,17*big,19*big,0,0,7),'#ffffff',5); const pr=fc.pupil||8, py=ey+3+(fc.pupilY||0);
      if(o.derp&&sd>0){ g.fillStyle=OL; g.beginPath(); g.arc(x+6,py-6,4,0,7); g.fill(); } else { g.fillStyle=OL; g.beginPath(); g.arc(x+(fc.look||0)*6,py,pr,0,7); g.fill(); }
      const lid=fc.lid||0; if(lid){ g.save(); g.beginPath(); g.ellipse(x,ey,17,19,0,0,7); g.clip(); g.fillStyle=sk; g.fillRect(x-20,ey-22,40,lid); g.restore(); L([[x-17,ey-21+lid],[x+17,ey-21+lid]],5); } } };
  eye(-1); eye(1);
  // brows: [inner height, outer height] in px above the eye (+ = higher); per side
  const strongBrow=b=>Array.isArray(b[0])?true:(b[0]<0||b[0]>=12||Math.abs(b[0]-b[1])>=6);
  if(fc.brow&&(!RK||strongBrow(fc.brow))) for(const sd of [-1,1]){ const b=Array.isArray(fc.brow[0])?fc.brow[sd<0?0:1]:fc.brow; const x=HX+sd*ex, yb=ey-(RK?32:30); L([[x-sd*(RK?14:16),yb-b[0]],[x+sd*(RK?14:16),yb-b[1]]],RK?10:7); }
  if(o.glasses) for(const sd of [-1,1]) S(()=>g.arc(HX+sd*ex,ey,25,0,7),null,6);
  if(!RK||fc.blush>=0.5){ g.fillStyle='rgba(240,120,110,'+(RK?0.35:(fc.blush||0.35))+')'; } else g.fillStyle='rgba(0,0,0,0)'; for(const sd of [-1,1]){ g.beginPath(); g.ellipse(HX+sd*56,ey+30,13,7,0,0,7); g.fill(); }
  if(o.mustache) S(()=>{ g.moveTo(HX-44,my); g.quadraticCurveTo(HX-22,my-24,HX,my-10); g.quadraticCurveTo(HX+22,my-24,HX+44,my); g.quadraticCurveTo(HX+20,my-4,HX,my+2); g.quadraticCurveTo(HX-20,my-4,HX-44,my); g.closePath(); },o.mustacheColor||'#6b4a32',5);
  const MR='#7a1f24', m=fc.mouth;
  if(m==='smile') L([[HX-16,mo],[HX,mo+8],[HX+16,mo]],6);
  else if(RK&&(m==='grin'||m==='laugh')){ const w=m==='laugh'?30:24, d=m==='laugh'?40:30; g.save(); S(()=>{ g.moveTo(HX-w,mo-2); g.quadraticCurveTo(HX,mo+d*1.4,HX+w,mo-2); g.closePath(); },'#3a1c1f',5); g.beginPath(); g.moveTo(HX-w,mo-2); g.quadraticCurveTo(HX,mo+d*1.4,HX+w,mo-2); g.closePath(); g.clip(); g.fillStyle='#ffffff'; g.fillRect(HX-w,mo-2,2*w,10); if(m==='laugh'){ g.fillStyle='#e86a6a'; g.beginPath(); g.ellipse(HX,mo+d*0.75,w*0.45,9,0,0,7); g.fill(); } g.restore(); }
  else if(m==='grin') S(()=>{ g.moveTo(HX-20,mo); g.quadraticCurveTo(HX,mo+28,HX+20,mo); g.closePath(); },MR,5);
  else if(m==='laugh'){ S(()=>{ g.moveTo(HX-26,mo-2); g.quadraticCurveTo(HX,mo+40,HX+26,mo-2); g.closePath(); },MR,5); S(()=>g.ellipse(HX,mo+18,10,5,0,0,7),'#e86a6a',0); }
  else if(m==='o') S(()=>g.ellipse(HX,mo+8,10,13,0,0,7),MR,5);
  else if(m==='O') S(()=>g.ellipse(HX,mo+12,15,21,0,0,7),MR,5);
  else if(m==='scream'){ S(()=>g.ellipse(HX,mo+16,20,28,0,0,7),MR,5); S(()=>g.ellipse(HX,mo+32,11,7,0,0,7),'#e86a6a',0); }
  else if(m==='frown') L([[HX-15,mo+10],[HX,mo+3],[HX+15,mo+10]],6);
  else if(m==='wavy') L([[HX-18,mo+6],[HX-9,mo+1],[HX,mo+6],[HX+9,mo+1],[HX+18,mo+6]],5);
  else if(m==='flat') L([[HX-14,mo+5],[HX+14,mo+5]],6);
  else if(m==='smirk') L([[HX-14,mo+6],[HX+6,mo+6],[HX+17,mo-2]],6);
  else if(m==='teeth'){ const w=RK?26:20, hh=RK?24:18; S(()=>g.roundRect(HX-w,mo,2*w,hh,6),'#ffffff',5); L([[HX-w,mo+hh/2],[HX+w,mo+hh/2]],3); if(RK) for(const dx of [-w/2,0,w/2]) L([[HX+dx,mo+2],[HX+dx,mo+hh-2]],3); }
  else if(m==='tongue'){ L([[HX-16,mo+4],[HX+16,mo+4]],6); S(()=>{ g.moveTo(HX-2,mo+4); g.lineTo(HX+14,mo+4); g.quadraticCurveTo(HX+16,mo+24,HX+6,mo+24); g.quadraticCurveTo(HX-3,mo+22,HX-2,mo+4); },'#e86a6a',4); }
  else if(m==='pucker') S(()=>g.ellipse(HX,mo+4,6,5,0,0,7),MR,4);
  // extras
  if(fc.sweat) S(()=>{ const x=HX+headR*0.78, y=HY-headR*0.35+((t*0.6)%1)*10; g.moveTo(x,y-18); g.quadraticCurveTo(x+12,y,x,y+8); g.quadraticCurveTo(x-12,y,x,y-18); },'#9fd8ff',4);
  if(fc.tears) for(const sd of [-1,1]){ const x=HX+sd*ex, y0=ey+16; g.fillStyle='rgba(120,200,255,0.9)'; g.fillRect(x-5,y0,10,30+Math.sin(t*9+sd)*6); g.strokeStyle=OL; g.lineWidth=3; g.strokeRect(x-5,y0,10,30+Math.sin(t*9+sd)*6); }
  if(fc.vein){ const x=HX+headR*0.5, y=HY-headR*0.55; L([[x-12,y-4],[x-3,y-4],[x-3,y-13]],5,'#c0262b'); L([[x+12,y+4],[x+3,y+4],[x+3,y+13]],5,'#c0262b'); }
  if(fc.zzz){ g.font='bold 30px sans-serif'; g.fillStyle=OL; g.fillText('z',HX+headR*0.8,HY-headR*0.8-((t*20)%20)); }
  g.restore();
  g.restore(); g.restore();
  return { L:MAP(hands.L[0],hands.L[1]), R:MAP(hands.R[0],hands.R[1]), head:MAP(X,HY+(1-Z.head)*0), mouth:MAP(X,HY+50*Z.head), top:MAP(X,HY-94*Z.head), feet:MAP(X,1000), mvL:hands.mvL, mvR:hands.mvR }; }
// Face table. eye: dot | ring | arc (happy closed) | closed | x | spiral | heart | star; pupil px; lid px (heavy upper lid); brow [inner, outer] or [[L],[R]];
// mouth: smile grin laugh o O scream frown wavy flat smirk teeth tongue pucker; extras sweat tears vein zzz red (face flushes).
const STICKFACE={
  smile:{eye:'dot',lid:6,brow:[2,2],mouth:'smile'},
  happy:{eye:'arc',brow:[6,6],mouth:'grin'},
  laugh:{eye:'arc',brow:[10,8],mouth:'laugh',blush:0.5},
  proud:{eye:'dot',lid:16,brow:[8,10],mouth:'smirk'},
  sly:{eye:'dot',lid:14,look:1,brow:[[0,-2],[4,12]],mouth:'smirk'},
  surprised:{eye:'ring',pupil:5,brow:[14,12],mouth:'o'},
  shock:{eye:'ring',pupil:3,big:1.15,brow:[20,16],mouth:'O',sweat:true},
  scream:{eye:'ring',pupil:3,big:1.2,brow:[22,16],mouth:'scream',sweat:true},
  scared:{eye:'ring',pupil:4,brow:[16,4],mouth:'wavy',sweat:true},
  worried:{eye:'dot',brow:[12,2],mouth:'wavy'},
  confused:{eye:'dot',brow:[[12,16],[-4,-2]],mouth:'smirk',look:-1},
  sad:{eye:'dot',lid:8,pupilY:3,brow:[12,0],mouth:'frown'},
  cry:{eye:'closed',brow:[12,0],mouth:'frown',tears:true},
  bored:{eye:'dot',lid:18,brow:[0,0],mouth:'flat'},
  annoyed:{eye:'dot',lid:12,brow:[-4,2],mouth:'flat',look:1},
  angry:{eye:'dot',lid:10,brow:[-8,6],mouth:'frown'},
  rage:{eye:'dot',lid:8,pupil:5,brow:[-12,8],mouth:'teeth',red:0.45,vein:true},
  determined:{eye:'dot',lid:9,brow:[-6,2],mouth:'flat'},
  disgusted:{eye:'dot',lid:14,brow:[-4,4],mouth:'tongue'},
  sip:{eye:'dot',lid:8,brow:[4,4],mouth:'pucker'},
  sleepy:{eye:'closed',brow:[0,0],mouth:'o',zzz:true},
  dead:{eye:'x',mouth:'tongue'},
  dizzy:{eye:'spiral',mouth:'wavy'},
  love:{eye:'heart',brow:[8,8],mouth:'grin',blush:0.6},
  starstruck:{eye:'star',brow:[10,10],mouth:'laugh'},
  derp:{eye:'ring',pupil:6,brow:[[14,10],[-2,0]],mouth:'tongue'} };

function s3calle(s){ const MT=(t,r=0.7)=>new THREE.MeshStandardMaterial({map:t,roughness:r}); const B=(w,h,d,c,x,y,z,r,par)=>put(par||s,mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?s3m(c,r??0.8):c),x,y,z);
  const C=(rt,rb,h,c,x,y,z,seg=16,par)=>put(par||s,mesh(new THREE.CylinderGeometry(rt,rb,h,seg),typeof c==='string'?s3m(c,0.7):c),x,y,z);
  const SP=(r,c,x,y,z,par)=>put(par||s,mesh(new THREE.SphereGeometry(r,14,10),typeof c==='string'?s3m(c,0.8):c),x,y,z);
  const tex=(w,h,f,rep)=>{ const t=s3tex(w,h,f); t.wrapS=t.wrapT=THREE.RepeatWrapping; if(rep) t.repeat.set(rep[0],rep[1]); return new THREE.MeshStandardMaterial({map:t,roughness:0.9}); };
  const vereda=tex(128,128,(g,w,h)=>{ g.fillStyle='#c9c2b4'; g.fillRect(0,0,w,h); g.fillStyle='#b5ad9e'; for(let y=0;y<3;y++) for(let x=0;x<3;x++){ g.beginPath(); g.arc(20+x*44,20+y*44,13,0,7); g.fill(); } g.strokeStyle='#9a9284'; g.lineWidth=3; g.strokeRect(0,0,w,h); },[3,40]);
  const asfalto=tex(256,256,(g,w,h)=>{ g.fillStyle='#55585e'; g.fillRect(0,0,w,h); const R=rng(6); for(let i=0;i<900;i++){ g.fillStyle=['#4a4d52','#62656a','#3f4246'][i%3]; g.fillRect(R()*w,R()*h,2,2); } g.strokeStyle='rgba(30,30,32,0.5)'; g.lineWidth=2; g.beginPath(); g.moveTo(40,0); g.bezierCurveTo(60,80,20,140,50,256); g.stroke(); },[3,12]);
  for(const [x0,x1,m] of [[-3.15,-5.3,vereda],[-11.4,-13.4,vereda]]){ const p=put(s,mesh(new THREE.PlaneGeometry(Math.abs(x1-x0),80),m,false,true),(x0+x1)/2,0.13,0); p.rotation.x=-Math.PI/2; }
  const st=put(s,mesh(new THREE.PlaneGeometry(6.1,80),asfalto,false,true),-8.35,0.01,0); st.rotation.x=-Math.PI/2; for(let z=-38;z<38;z+=3.2) B(0.12,0.012,1.5,'#f4f1ea',-8.35,0.02,z,0.6);
  B(0.18,0.14,80,'#a9a398',-5.33,0.07,0); B(0.18,0.14,80,'#a9a398',-11.37,0.07,0);
  // plátanos along our sidewalk, with a whitewashed trunk base and a square of earth
  for(const z of [-7.5,5.5,11]){ B(0.7,0.02,0.7,'#6b4a32',-4.6,0.14,z,0.95); const tr=C(0.11,0.16,3.2,'#8a7a62',-4.6,1.75,z,12); C(0.165,0.17,0.5,'#f4f1ea',-4.6,0.4,z,12); for(let i=0;i<7;i++) SP(0.9+prand(i+z)*0.4,i%2?'#5f9a45':'#4f8a3a',-4.6+Math.cos(i*0.9)*0.9,3.5+Math.sin(i*1.7)*0.4,z+Math.sin(i*0.9)*0.9); }
  // the canasto de basura: a metal basket on a post in front of the house, with a bag in it
  { const cb=put(s,new THREE.Group(),-3.6,0,-3.2); C(0.03,0.03,1.0,'#2a2826',0,0.6,0,8,cb); const bk=put(cb,mesh(new THREE.CylinderGeometry(0.32,0.26,0.32,12,1,true),new THREE.MeshStandardMaterial({color:'#2a2826',wireframe:true})),0,1.2,0); SP(0.2,'#1f1f22',0,1.2,0,cb); }
  // lamp post with cables to the next post
  { const lp=put(s,new THREE.Group(),-5.0,0,2.2); C(0.06,0.08,4.6,'#3a4046',0,2.3,0,10,lp); const arm=C(0.03,0.03,1.4,'#3a4046',-0.6,4.5,0,8,lp); arm.rotation.z=Math.PI/2; B(0.45,0.12,0.25,'#3a4046',-1.25,4.45,0,0.5,lp); B(0.38,0.03,0.2,new THREE.MeshStandardMaterial({color:'#fff6d0',emissive:'#ffd98a',emissiveIntensity:0.3}),-1.25,4.38,0,0,lp);
    for(const dz of [-18,18]){ const pts=[V(-5.0,4.4,2.2),V(-5.0,3.9,2.2+dz/2),V(-5.0,4.4,2.2+dz)]; put(s,mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(...pts),20,0.012,5,false),s3m('#1f1f22',0.6),false,false)); } }
  // an old parked car (rounded, two-tone), wheels, windows, lights, a dent of character: one hubcap missing
  { const car=put(s,new THREE.Group(),-6.3,0,3.4); car.rotation.y=0; const body=put(car,new THREE.Mesh(new RoundedBoxGeometry3(1.55,0.6,3.6,0.22),s3m('#2f8fb0',0.35)),0,0.62,0); const cab=put(car,new THREE.Mesh(new RoundedBoxGeometry3(1.35,0.55,1.9,0.22),s3m('#f4f1ea',0.35)),0,1.15,-0.1);
    const gl=new THREE.MeshPhysicalMaterial({color:'#bfe0f5',roughness:0.05,metalness:0.2}); for(const sd of [-1,1]) B(0.02,0.36,1.5,gl,sd*0.68,1.17,-0.1,0,car); B(1.15,0.36,0.02,gl,0,1.17,0.86,0,car); B(1.15,0.36,0.02,gl,0,1.17,-1.06,0,car);
    for(const [x,z] of [[-0.72,1.1],[0.72,1.1],[-0.72,-1.15],[0.72,-1.15]]){ const w=C(0.3,0.3,0.2,'#1b1d22',x,0.3,z,20,car); w.rotation.z=Math.PI/2; if(!(x>0&&z<0)){ const hc=C(0.17,0.17,0.21,steelM,x,0.3,z,16,car); hc.rotation.z=Math.PI/2; } }
    for(const sd of [-1,1]){ SP(0.1,new THREE.MeshStandardMaterial({color:'#fff6d0',emissive:'#fff2a0',emissiveIntensity:0.2}),sd*0.5,0.7,1.8,car); SP(0.08,'#d8343a',sd*0.55,0.7,-1.8,car); } B(1.6,0.1,0.1,steelM,0,0.45,1.83,0,car); B(1.6,0.1,0.1,steelM,0,0.45,-1.83,0,car); }
  // a bicycle leaning on the tree, a sitting dog, a cat on the wall
  { const bk=put(s,new THREE.Group(),-4.25,0.14,5.0); bk.rotation.z=0.12; for(const z of [-0.45,0.45]){ const w=put(bk,mesh(new THREE.TorusGeometry(0.3,0.025,8,24),s3m('#1b1d22',0.6)),0,0.32,z); w.rotation.y=Math.PI/2; } for(const [y,z,l,r] of [[0.5,0,0.8,1.57],[0.62,0.2,0.5,0.7],[0.62,-0.2,0.5,-0.7]]){ const f=C(0.018,0.018,l,'#d8343a',0,y,z,8,bk); f.rotation.x=r; } }
  { const dg=put(s,new THREE.Group(),-3.8,0.14,0.9); dg.rotation.y=-1.2; const fur=s3m('#2a2826',0.9); const bd=put(dg,mesh(new THREE.CapsuleGeometry(0.12,0.16,6,10),fur),0,0.2,0); bd.rotation.x=0.6; SP(0.1,fur,0,0.38,0.08,dg); for(const sd of [-1,1]) SP(0.04,fur,sd*0.06,0.46,0.06,dg); SP(0.03,'#d8343a',0,0.36,0.17,dg); }
  // the row of houses across the street: casas chorizo with tall doors, windows with rejas, cornices, a balcony with plants, a garage door, a kiosk with a sign
  const fac=[['#e9a3b8',5.5],['#f2e3c6',4.2],['#8fc3ea',6.0],['#f2c53d',4.8],['#bde0b0',5.2],['#e5a27a',4.6],['#d9d4ea',5.4]]; let z=-16;
  fac.forEach(([col,w],i)=>{ const hx=-14.4, h=3.6+(i%3)*0.5; const g=put(s,new THREE.Group(),hx,0,z+w/2); B(1.8,h,w,col,0,h/2,0,0.85,g); B(2.0,0.18,w+0.1,pmixHex(col,'#ffffff',0.35),0.1,h-0.25,0,0.8,g); B(2.0,0.4,w,col,0.05,h+0.2,0,0.85,g);
    B(0.1,2.3,0.95,MT(s3tex(128,256,(c,ww,hh)=>{ c.fillStyle=['#7a4a2a','#2f5a46','#5a3a26'][i%3]; c.fillRect(0,0,ww,hh); c.strokeStyle='rgba(0,0,0,0.3)'; c.lineWidth=6; c.strokeRect(14,14,ww-28,hh*0.45); c.strokeRect(14,hh*0.52,ww-28,hh*0.42); }),0.6),0.92,1.15,-w/2+1.0,0,g);
    for(const dz of [0.5,1.9]) if(dz<w-1.2){ const wz=-w/2+1.0+dz+0.4; B(0.06,1.5,1.0,'#2a3a4a',0.92,1.55,wz,0.3,g); for(let k=0;k<6;k++) C(0.012,0.012,1.55,'#1b1b1b',0.98,1.55,wz-0.42+k*0.17,6,g); B(0.12,0.08,1.1,'#1b1b1b',0.98,2.32,wz,0.5,g); B(0.2,0.06,1.1,pmixHex(col,'#ffffff',0.3),0.97,0.78,wz,0.8,g); }
    if(i===2){ B(0.6,0.08,1.6,'#a9a398',1.2,2.6,0.6,0.8,g); for(let k=0;k<8;k++) C(0.012,0.012,0.6,'#1b1b1b',1.48,2.95,0.6-0.75+k*0.21,6,g); for(let k=0;k<3;k++){ C(0.1,0.08,0.18,'#c66a3a',1.35,2.75,0.1+k*0.45,10,g); SP(0.14,'#4f9a45',1.35,2.92,0.1+k*0.45,g); } }
    if(i===4){ B(0.08,2.2,2.6,MT(s3tex(256,256,(c,ww,hh)=>{ c.fillStyle='#8a9099'; c.fillRect(0,0,ww,hh); c.fillStyle='rgba(0,0,0,0.18)'; for(let y=0;y<hh;y+=12) c.fillRect(0,y,ww,4); }),0.5),0.92,1.1,0.8,0,g); }
    if(i===5){ const sg=put(g,mesh(new THREE.PlaneGeometry(2.4,0.6),MT(s3tex(512,128,(c,ww,hh)=>{ c.fillStyle='#d8343a'; c.fillRect(0,0,ww,hh); c.fillStyle='#ffffff'; c.font='900 70px Arial'; c.textAlign='center'; c.fillText('KIOSCO',ww/2,hh*0.72); }),0.6),false,false),0.96,2.7,0.3); sg.rotation.y=Math.PI/2; }
    z+=w+0.05; });
  // the far background: a water tank on a roof and a church tower against the sky
  C(0.5,0.5,0.8,'#cfd3d8',-15,5.4,-6,16); B(0.08,0.8,0.08,'#3a4046',-15,4.6,-6); { const ct=put(s,new THREE.Group(),-22,0,8); B(2,11,2,'#f2e3c6',0,5.5,0,0.8,ct); const sp=put(ct,mesh(new THREE.ConeGeometry(1.5,2.6,4),s3m('#b5563c')),0,12.3,0); sp.rotation.y=Math.PI/4; B(0.15,1.0,0.15,'#2a2826',0,14,0,0.5,ct); B(0.6,0.15,0.15,'#2a2826',0,14.2,0,0.5,ct); }
}
function s3cocinaTex(){ const T={}; const tx=(k,w,h,f,rep)=>{ T[k]=s3tex(w,h,f); if(rep){ T[k].wrapS=T[k].wrapT=THREE.RepeatWrapping; T[k].repeat.set(rep[0],rep[1]); } return T[k]; };
  tx('floor',256,256,(c,w,h)=>{ c.fillStyle='#ead9b8'; c.fillRect(0,0,w,h); c.fillStyle='#b5563c'; c.beginPath(); c.moveTo(w/2,10); c.lineTo(w-10,h/2); c.lineTo(w/2,h-10); c.lineTo(10,h/2); c.closePath(); c.fill(); c.fillStyle='#ead9b8'; c.beginPath(); c.moveTo(w/2,48); c.lineTo(w-48,h/2); c.lineTo(w/2,h-48); c.lineTo(48,h/2); c.closePath(); c.fill(); c.fillStyle='#2f5a46'; for(const [x,y] of [[0,0],[w,0],[0,h],[w,h]]){ c.beginPath(); c.arc(x,y,40,0,7); c.fill(); } c.fillStyle='#b5563c'; c.beginPath(); c.arc(w/2,h/2,22,0,7); c.fill(); c.strokeStyle='rgba(80,60,40,0.35)'; c.lineWidth=3; c.strokeRect(0,0,w,h); },[12,9]);
  tx('azulejo',256,256,(c,w,h)=>{ c.fillStyle='#f6f3ec'; c.fillRect(0,0,w,h); c.strokeStyle='#2f6fd0'; c.lineWidth=5; for(const [x,y] of [[0,0],[w,0],[0,h],[w,h]]){ c.beginPath(); c.arc(x,y,46,0,7); c.stroke(); c.beginPath(); c.arc(x,y,24,0,7); c.stroke(); } c.fillStyle='#2f6fd0'; c.beginPath(); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2, r=i%2?14:34; c.lineTo(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r); } c.closePath(); c.fill(); c.strokeStyle='#cfc8bc'; c.lineWidth=6; c.strokeRect(0,0,w,h); },[14,3]);
  tx('granito',256,256,(c,w,h)=>{ c.fillStyle='#3a3836'; c.fillRect(0,0,w,h); const R=rng(4); for(let i=0;i<1400;i++){ c.fillStyle=['#5a5654','#1f1d1c','#8a8580','#6b5a4a'][i%4]; c.fillRect(R()*w,R()*h,1+R()*3,1+R()*3); } },[6,1]);
  tx('hule',512,512,(c,w,h)=>{ const n=8, s=w/n; for(let y=0;y<n;y++) for(let x=0;x<n;x++){ c.fillStyle=(x+y)%2?'#ffffff':'#d8343a'; c.fillRect(x*s,y*s,s,s); } c.fillStyle='rgba(216,52,58,0.55)'; for(let y=0;y<n;y++) for(let x=0;x<n;x++) if((x+y)%2){ c.fillRect(x*s,y*s+s*0.45,s,s*0.1); c.fillRect(x*s+s*0.45,y*s,s*0.1,s); } },[2,1.3]);
  tx('madera',256,256,(c,w,h)=>{ c.fillStyle='#b98656'; c.fillRect(0,0,w,h); const R=rng(9); for(let i=0;i<40;i++){ c.strokeStyle='rgba(110,70,40,'+(0.15+R()*0.25)+')'; c.lineWidth=1+R()*3; c.beginPath(); const y=R()*h; c.moveTo(0,y); c.bezierCurveTo(w*0.3,y+R()*20-10,w*0.7,y+R()*20-10,w,y+R()*10-5); c.stroke(); } });
  tx('pared',256,256,(c,w,h)=>{ c.fillStyle='#f1e6cf'; c.fillRect(0,0,w,h); const R=rng(2); for(let i=0;i<500;i++){ c.fillStyle='rgba(150,130,100,'+(R()*0.06)+')'; c.fillRect(R()*w,R()*h,3,3); } },[4,2]);
  tx('cortina',256,256,(c,w,h)=>{ const n=10, s=w/n; for(let y=0;y<n;y++) for(let x=0;x<n;x++){ c.fillStyle=(x+y)%2?'#f7f2ea':'#e5483a'; c.fillRect(x*s,y*s,s,s); } });
  tx('diario',256,320,(c,w,h)=>{ c.fillStyle='#ece6d6'; c.fillRect(0,0,w,h); c.fillStyle='#1f1d1c'; c.font='900 30px Georgia, serif'; c.textAlign='center'; c.fillText('EL MATUTINO',w/2,36); c.fillRect(14,46,w-28,3); c.font='800 20px Arial'; c.fillText('SUBE LA YERBA',w/2,80); c.fillStyle='#9a958a'; c.fillRect(18,96,104,80); for(let i=0;i<14;i++) c.fillRect(134,96+i*12,w-150,5); for(let i=0;i<9;i++) c.fillRect(18,190+i*12,w-36,5); });
  tx('calendario',256,340,(c,w,h)=>{ c.fillStyle='#ffffff'; c.fillRect(0,0,w,h); c.fillStyle='#2f9e44'; c.fillRect(0,0,w,120); c.fillStyle='#f2c53d'; c.beginPath(); c.arc(w/2,60,38,0,7); c.fill(); c.fillStyle='#ffffff'; c.font='900 26px Arial'; c.textAlign='center'; c.fillText('DICIEMBRE',w/2,150-12); c.fillStyle='#e5483a'; c.fillRect(0,124,w,26); c.fillStyle='#ffffff'; c.fillText('DICIEMBRE',w/2,146); c.fillStyle='#333'; c.font='700 18px Arial'; for(let i=0;i<31;i++){ c.fillText(String(i+1),24+(i%7)*35,184+Math.floor(i/7)*32); } c.strokeStyle='#e5483a'; c.lineWidth=4; c.beginPath(); c.arc(24+(5%7)*35,184+0*32-6,15,0,7); c.stroke(); });
  tx('foto',256,200,(c,w,h)=>{ c.fillStyle='#bfe0f5'; c.fillRect(0,0,w,h); c.fillStyle='#7fb05a'; c.fillRect(0,h*0.62,w,h*0.38); for(const [x,col] of [[60,'#a8323a'],[110,'#8fc3ea'],[160,'#7c5a9e'],[205,'#f2c53d']]){ c.fillStyle='#f2c9a4'; c.beginPath(); c.arc(x,h*0.42,17,0,7); c.fill(); c.fillStyle=col; c.fillRect(x-17,h*0.5,34,46); } c.fillStyle='#2b2b2b'; c.fillRect(42,h*0.24,36,10); });
  tx('lataY',256,256,(c,w,h)=>{ c.fillStyle='#d8343a'; c.fillRect(0,0,w,h); c.fillStyle='#f7f2ea'; c.fillRect(0,h*0.32,w,h*0.36); c.fillStyle='#d8343a'; c.font='900 54px Arial'; c.textAlign='center'; c.fillText('YERBA',w/2,h*0.56); });
  tx('lataA',256,256,(c,w,h)=>{ c.fillStyle='#f2c53d'; c.fillRect(0,0,w,h); c.fillStyle='#f7f2ea'; c.fillRect(0,h*0.32,w,h*0.36); c.fillStyle='#b5563c'; c.font='900 46px Arial'; c.textAlign='center'; c.fillText('AZÚCAR',w/2,h*0.56); });
  tx('paquete',256,384,(c,w,h)=>{ c.fillStyle='#f4ecd6'; c.fillRect(0,0,w,h); c.fillStyle='#2f9e44'; c.fillRect(0,h*0.15,w,h*0.42); c.fillStyle='#f2c53d'; c.beginPath(); c.arc(w/2,h*0.3,40,0,7); c.fill(); c.fillStyle='#ffffff'; c.font='900 40px Arial'; c.textAlign='center'; c.fillText('LA GAUCHITA',w/2,h*0.5); c.fillStyle='#2f5a46'; c.font='800 28px Arial'; c.fillText('YERBA MATE',w/2,h*0.68); c.font='700 24px Arial'; c.fillText('1 kg · CON PALO',w/2,h*0.78); });
  tx('dulce',256,128,(c,w,h)=>{ c.fillStyle='#f7f2ea'; c.fillRect(0,0,w,h); c.fillStyle='#7a4a2a'; c.font='900 30px Georgia, serif'; c.textAlign='center'; c.fillText('DULCE DE LECHE',w/2,h*0.58); });
  return T; }
function s3cocina(s,o={}){ const R={}; const T=s3cocinaTex(); const MT=(t,r=0.7)=>new THREE.MeshStandardMaterial({map:t,roughness:r});
  const B=(w,h,d,c,x,y,z,r,parent)=>put(parent||s,mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?s3m(c,r??0.75):c),x,y,z);
  const C=(rt,rb,h,c,x,y,z,seg=24,parent)=>put(parent||s,mesh(new THREE.CylinderGeometry(rt,rb,h,seg),typeof c==='string'?s3m(c,0.6):c),x,y,z);
  const SP=(r,c,x,y,z,parent)=>put(parent||s,mesh(new THREE.SphereGeometry(r,16,12),typeof c==='string'?s3m(c,0.6):c),x,y,z);
  const H=2.8, ZB=-3, XL=-3, XR=3;
  // outside: sky, lawn, the street, the neighbour's house and a tree (seen through the window and the door)
  if(!o.diorama){ s3sky(s); const gr=put(s,mesh(new THREE.CircleGeometry(60,40),s3m('#7fb05a',0.95),false,true),0,-0.03,0); gr.rotation.x=-Math.PI/2; } else R.bg='#141c3a';
  if(!o.diorama) s3calle(s);
  // floor of calcáreo tiles with a skirting board
  { const fl=put(s,mesh(new THREE.PlaneGeometry(6,o.diorama?4.6:8.6),MT(T.floor,0.55),false,true),0,0.004,o.diorama?-0.7:1.3); if(!o.diorama) fl.material.map.repeat.set(12,17); fl.rotation.x=-Math.PI/2; B(6,0.1,0.03,'#8f6a4a',0,0.05,ZB+0.12); B(0.03,0.1,4.6,'#8f6a4a',XL+0.12,0.05,-0.7); B(0.03,0.1,4.6,'#8f6a4a',XR-0.12,0.05,-0.7); }
  // walls (back, left with window + door openings, right)
  const pared=MT(T.pared,0.9); const W=(w,h,d,x,y,z)=>put(s,mesh(new THREE.BoxGeometry(w,h,d),pared),x,y,z);
  W(6.2,H,0.2,0,H/2,ZB); B(6.2,0.08,0.24,'#e2d6bf',0,H,ZB);
  // left wall: window z -2.0..-0.8 (y 1.0..2.0), door z 0.1..1.0 (y 0..2.05)
  W(0.2,H,0.9,XL,H/2,-2.55); W(0.2,1.0,1.2,XL,0.5,-1.4); W(0.2,H-2.0,1.2,XL,2.0+(H-2.0)/2,-1.4); W(0.2,H,0.9,XL,H/2,-0.35); W(0.2,H-2.05,0.9,XL,2.05+(H-2.05)/2,0.55); W(0.2,H,0.6,XL,H/2,1.3);
  W(0.2,H,4.6,XR,H/2,-0.7);
  // --- window with frame, cross bars, glass, sill, plants and checked curtains
  { const fr=s3m('#ffffff',0.45); for(const [w,h,d,x,y,z] of [[0.26,0.07,1.26,XL,1.0,-1.4],[0.26,0.07,1.26,XL,2.0,-1.4],[0.26,1.07,0.07,XL,1.5,-2.0],[0.26,1.07,0.07,XL,1.5,-0.8],[0.12,1.0,0.04,XL,1.5,-1.4],[0.12,0.04,1.2,XL,1.5,-1.4]]) put(s,mesh(new THREE.BoxGeometry(w,h,d),fr),x,y,z);
    put(s,mesh(new THREE.PlaneGeometry(1.2,1.0),new THREE.MeshPhysicalMaterial({color:'#dff2ff',roughness:0.05,transmission:0.9,transparent:true,opacity:0.18}),false,false),XL+0.02,1.5,-1.4).rotation.y=Math.PI/2;
    B(0.34,0.05,1.36,'#f4f1ea',XL+0.12,0.98,-1.4,0.5);
    // plants: potus in a pot, a cactus, basil
    const pot=(x,z,c,h)=>{ C(0.08,0.06,0.13,c,x,1.07,z); return 1.14; }; pot(XL+0.15,-1.85,'#c66a3a'); for(let i=0;i<9;i++){ const a=i*0.7; SP(0.045,'#3f8a3a',XL+0.15+Math.cos(a)*0.07,1.17+i*0.006,-1.85+Math.sin(a)*0.07); } for(let i=0;i<6;i++) SP(0.035,'#4f9a45',XL+0.12,1.1-i*0.07,-1.92+i*0.02);
    pot(XL+0.15,-1.4,'#e9dfc8'); C(0.035,0.035,0.16,'#5a9a4a',XL+0.15,1.22,-1.4,12); SP(0.035,'#5a9a4a',XL+0.15,1.3,-1.4); C(0.02,0.02,0.07,'#5a9a4a',XL+0.18,1.22,-1.4,10).rotation.z=-0.9; SP(0.02,'#e5483a',XL+0.15,1.34,-1.4);
    pot(XL+0.15,-0.95,'#2f6fd0'); for(let i=0;i<7;i++) SP(0.04,'#6fae3a',XL+0.15+Math.cos(i)*0.05,1.2+((i*7)%3)*0.03,-0.95+Math.sin(i)*0.05);
    const cm=MT(T.cortina,0.95); for(const sd of [-1,1]){ const cu=put(s,new THREE.Group(),XL+0.16,2.05,-1.4+sd*0.72); for(let i=0;i<5;i++){ const p=put(cu,mesh(new THREE.CylinderGeometry(0.05,0.07,1.1,10,1,true),cm,false,false),0,-0.55,-sd*i*0.06); p.material.side=THREE.DoubleSide; } R['cortina'+sd]=cu; }
    C(0.015,0.015,1.8,'#8f6a4a',XL+0.16,2.12,-1.4,8).rotation.x=Math.PI/2; }
  // --- door to the patio: wooden with a glass top, a little open, light falls in
  { const door=put(s,new THREE.Group(),XL,0,0.1); const d=put(door,new THREE.Group(),0,0,0); B(0.06,2.02,0.9,MT(T.madera,0.6),0.05,1.01,0.45,0,d); B(0.07,0.7,0.6,new THREE.MeshPhysicalMaterial({color:'#dff2ff',roughness:0.05,transparent:true,opacity:0.35}),0.06,1.55,0.45,0,d); SP(0.03,'#c9a24a',0.12,1.0,0.8,d); d.rotation.y=-0.45; B(0.24,2.1,0.06,'#ffffff',0,1.05,-0.02,0.5,door); B(0.24,2.1,0.06,'#ffffff',0,1.05,0.92,0.5,door); B(0.24,0.06,0.98,'#ffffff',0,2.08,0.45,0.5,door); }
  // --- base cabinets along the back wall (x -2.9 .. 1.3), granite top, azulejo backsplash
  const top=0.9, cab=MT(T.madera,0.55);
  { for(let i=0;i<7;i++){ const x=-2.6+i*0.6; if(x>0.0&&x<0.75) continue; B(0.58,0.82,0.58,'#efe6d2',x,0.43,ZB+0.4,0.6); B(0.5,0.66,0.02,cab,x,0.45,ZB+0.7); B(0.12,0.025,0.03,steelM,x,0.72,ZB+0.72); }
    B(4.3,0.06,0.66,MT(T.granito,0.25),-0.8,top,ZB+0.4); B(4.3,0.08,0.02,'#2a2826',-0.8,top-0.02,ZB+0.73);
    const az=put(s,mesh(new THREE.PlaneGeometry(4.3,0.65),MT(T.azulejo,0.35),false,true),-0.8,top+0.36,ZB+0.111); }
  // sink with faucet, a sponge, detergent and a dish rack with a mate drying upside down
  { const sx=-1.3, sz=ZB+0.42; B(0.62,0.012,0.46,steelM,sx,top+0.036,sz); B(0.52,0.006,0.36,'#2c3136',sx,top+0.045,sz,0.3);
    const fa=put(s,new THREE.Group(),sx,top+0.04,ZB+0.18); C(0.02,0.025,0.32,steelM,0,0.16,0,12,fa); const sp=put(fa,mesh(new THREE.TorusGeometry(0.12,0.018,8,16,Math.PI),steelM),0,0.32,0.12); sp.rotation.y=Math.PI/2; C(0.012,0.012,0.08,steelM,0,0.28,0.24,8,fa); for(const sd of [-1,1]) SP(0.03,steelM,sd*0.09,0.05,0,fa);
    B(0.1,0.04,0.06,'#ffd84a',sx+0.38,top+0.06,sz+0.12); B(0.1,0.014,0.06,'#3a9e4a',sx+0.38,top+0.087,sz+0.12); C(0.035,0.04,0.2,'#3fae54',sx+0.4,top+0.13,sz-0.08,14); C(0.015,0.02,0.04,'#ffffff',sx+0.4,top+0.25,sz-0.08,10);
    const rk=put(s,new THREE.Group(),sx-0.7,top+0.03,sz); for(let i=0;i<6;i++) B(0.012,0.16,0.3,steelM,-0.15+i*0.06,0.08,0,0,rk); B(0.36,0.015,0.32,steelM,0,0.005,0,0,rk); for(let i=0;i<3;i++){ const p=put(rk,mesh(new THREE.CylinderGeometry(0.12,0.1,0.02,24),s3m('#ffffff',0.3)),-0.12+i*0.09,0.13,0); p.rotation.z=Math.PI/2; }
    const m=makeMate('calabaza',{bombilla:false}); m.g.scale.setScalar(0.2); m.g.rotation.z=Math.PI; put(rk,m.g,0.13,0.2,0.0); }
  // gas stove: white enamel, four burners with grates, knobs, oven door with window, a towel on the handle, the pava on a blue flame with steam
  { const g=put(s,new THREE.Group(),0.38,0,ZB+0.4); B(0.66,0.9,0.6,'#f7f5f0',0,0.45,0,0.3,g); B(0.66,0.03,0.62,'#2a2826',0,0.915,0,0.4,g); B(0.68,0.2,0.04,'#f7f5f0',0,1.02,-0.29,0.3,g);
    const burn=[[-0.16,-0.13],[0.16,-0.13],[-0.16,0.13],[0.16,0.13]]; burn.forEach(([x,z])=>{ C(0.07,0.07,0.02,'#1b1b1b',x,0.94,z,20,g); for(let k=0;k<4;k++){ const b=B(0.2,0.015,0.015,'#2a2a2a',x,0.955,z,0.6,g); b.rotation.y=k*Math.PI/4; } });
    const flame=put(g,mesh(new THREE.TorusGeometry(0.06,0.012,8,24),new THREE.MeshStandardMaterial({color:'#5ab4ff',emissive:'#2a7aff',emissiveIntensity:2.2,transparent:true,opacity:0.85}),false,false),-0.16,0.955,0.13); flame.rotation.x=Math.PI/2; R.flame=flame;
    for(let i=0;i<4;i++){ const k=put(g,mesh(new THREE.CylinderGeometry(0.03,0.03,0.03,16),s3m('#2a2826',0.4)),-0.24+i*0.16,0.8,0.31); k.rotation.x=Math.PI/2; }
    B(0.56,0.5,0.02,'#f0eee8',0,0.4,0.305,0.3,g); B(0.36,0.2,0.02,new THREE.MeshStandardMaterial({color:'#2a2a2a',roughness:0.1,metalness:0.3}),0,0.42,0.316,0,g); B(0.46,0.025,0.04,steelM,0,0.68,0.34,0,g);
    const tw=B(0.18,0.32,0.01,MT(T.cortina,0.9),0.12,0.55,0.36,0,g); tw.rotation.z=0.05;
    // the pava (kettle), aluminium, on the front-left burner
    const pv=put(g,new THREE.Group(),-0.16,0.96,0.13); const al=new THREE.MeshStandardMaterial({color:'#cfd3d8',roughness:0.25,metalness:0.8}); const body=put(pv,mesh(new THREE.SphereGeometry(0.13,24,16),al),0,0.1,0); body.scale.y=0.78; C(0.06,0.13,0.03,al,0,0.2,0,24,pv); SP(0.03,'#2a2826',0,0.23,0,pv);
    const spout=put(pv,mesh(new THREE.CylinderGeometry(0.014,0.03,0.16,12),al),0.15,0.13,0); spout.rotation.z=-1.0; const hd=put(pv,mesh(new THREE.TorusGeometry(0.1,0.012,8,20,Math.PI),s3m('#2a2826',0.4)),0,0.2,0); hd.rotation.y=Math.PI/2;
    const steam=[...Array(6)].map((_,i)=>put(s,mesh(new THREE.SphereGeometry(0.05,10,8),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0.35,depthWrite:false}),false,false),0,0,0)); R.steam=steam; R.pava=pv; }
  // upper cabinets with doors and handles, an open shelf with latas, mates and bombillas, a clock
  { const yb=1.68; for(const x0 of [-2.65,-2.05,0.2,0.8]){ B(0.58,0.66,0.34,'#efe6d2',x0,yb+0.33,ZB+0.27,0.6); B(0.5,0.56,0.02,cab,x0,yb+0.33,ZB+0.45); B(0.025,0.12,0.03,steelM,x0+0.19,yb+0.12,ZB+0.47); }
    const sh=put(s,new THREE.Group(),-0.9,yb+0.05,ZB+0.25); B(1.4,0.04,0.3,MT(T.madera,0.6),0,0,0,0,sh); B(1.4,0.04,0.3,MT(T.madera,0.6),0,0.38,0,0,sh); for(const sd of [-1,1]) B(0.03,0.2,0.2,'#8f6a4a',sd*0.55,-0.1,-0.05,0,sh);
    const lata=(t,x,h)=>{ const l=put(sh,mesh(new THREE.CylinderGeometry(0.09,0.09,h,24),[s3m('#c9ccd1',0.3),MT(t,0.4),s3m('#c9ccd1',0.3)].map?MT(t,0.4):MT(t,0.4)),x,0.02+h/2,0); C(0.092,0.092,0.03,steelM,x,0.02+h+0.015,0,24,sh); return l; };
    lata(T.lataY,-0.5,0.22); lata(T.lataA,-0.28,0.18);
    [['calabaza',-0.02],['madera',0.16],['acero',0.34],['imperial',0.52]].forEach(([k,x])=>{ const m=makeMate(k,{bombilla:k!=='madera'}); m.g.scale.setScalar(0.2); put(sh,m.g,x,0.02,0); });
    const jar=C(0.05,0.05,0.16,new THREE.MeshPhysicalMaterial({color:'#e8f4ff',roughness:0.05,transparent:true,opacity:0.4}),-0.45,0.48,0,16,sh); for(let i=0;i<4;i++){ const b=C(0.006,0.006,0.22,steelM,-0.47+i*0.012,0.52,0,8,sh); b.rotation.z=(i-1.5)*0.12; }
    const pk=put(sh,mesh(new THREE.BoxGeometry(0.14,0.2,0.08),[s3m('#f4ecd6'),s3m('#f4ecd6'),s3m('#2f9e44'),s3m('#f4ecd6'),MT(T.paquete,0.6),s3m('#f4ecd6')]),-0.15,0.5,0); C(0.07,0.06,0.07,'#c66a3a',0.15,0.45,0,14,sh); for(let i=0;i<6;i++) SP(0.03,'#3f8a3a',0.15+Math.cos(i)*0.04,0.5+(i%2)*0.03,Math.sin(i)*0.04,sh);
    const ck=put(s,new THREE.Group(),-0.9,2.42,ZB+0.12); const face=put(ck,mesh(new THREE.CylinderGeometry(0.17,0.17,0.04,32),s3m('#ffffff',0.3)),0,0,0); face.rotation.x=Math.PI/2; const rim=put(ck,mesh(new THREE.TorusGeometry(0.17,0.02,10,32),s3m('#b5563c',0.4)),0,0,0.02); for(let i=0;i<12;i++) B(0.012,0.03,0.005,'#2a2826',Math.sin(i/12*Math.PI*2)*0.14,Math.cos(i/12*Math.PI*2)*0.14,0.025,0.5,ck);
    for(const [l,a] of [[0.09,-0.5],[0.13,1.9]]){ const hd=put(ck,mesh(new THREE.BoxGeometry(0.014,l,0.006),s3m('#2a2826')),0,0,0.03); hd.geometry.translate(0,l/2,0); hd.rotation.z=-a; } R.clock=ck; }
  // things on the counter: a yerba pack, a cutting board with bread, a fruit bowl, a radio on the right
  { const pk=put(s,mesh(new THREE.BoxGeometry(0.16,0.24,0.09),[s3m('#f4ecd6'),s3m('#f4ecd6'),s3m('#2f9e44'),s3m('#f4ecd6'),MT(T.paquete,0.6),s3m('#f4ecd6')]),-2.55,top+0.15,ZB+0.45); pk.rotation.y=0.25;
    B(0.36,0.02,0.24,MT(T.madera,0.6),-2.0,top+0.04,ZB+0.45); const br=put(s,mesh(new THREE.CapsuleGeometry(0.045,0.2,6,12),s3m('#d99a46',0.7)),-2.0,top+0.09,ZB+0.45); br.rotation.z=Math.PI/2;
    const bowl=C(0.16,0.1,0.07,'#2f6fd0',-0.25,top+0.07,ZB+0.45,24); for(let i=0;i<4;i++) SP(0.05,'#f08a24',-0.29+(i%2)*0.08,top+0.13+Math.floor(i/2)*0.04,ZB+0.42+(i%2)*0.05); const ban=put(s,mesh(new THREE.TorusGeometry(0.08,0.022,8,16,Math.PI*0.8),s3m('#f2d24a',0.6)),-0.2,top+0.19,ZB+0.47); ban.rotation.z=2.3; }
  // retro fridge in the right corner with magnets, a drawing and the calendar; radio on a little wall shelf; family photo; hooks with a matera and a hat
  { const f=put(s,new THREE.Group(),2.45,0,ZB+0.45); put(f,new THREE.Mesh(new RoundedBoxGeometry3(0.8,1.75,0.7,0.12),s3m('#e9f0e6',0.3)),0,0.9,0); B(0.78,0.015,0.02,'#c9d1c6',0,1.3,0.355,0.4,f); for(const y of [1.55,0.95]) B(0.04,0.28,0.05,steelM,-0.3,y,0.38,0,f);
    [['#e5483a',0.1,1.6],['#2f6fd0',0.22,1.45],['#f2c53d',-0.1,1.1],['#2f9e44',0.18,0.85]].forEach(([c,x,y])=>SP(0.025,c,x,y,0.36,f)); const dr=put(f,mesh(new THREE.PlaneGeometry(0.26,0.2),MT(s3tex(256,200,(c,w,h)=>{ c.fillStyle='#ffffff'; c.fillRect(0,0,w,h); c.strokeStyle='#2f6fd0'; c.lineWidth=6; c.beginPath(); c.arc(80,110,40,0,7); c.stroke(); c.strokeStyle='#e5483a'; c.beginPath(); c.moveTo(150,160); c.lineTo(190,60); c.lineTo(230,160); c.stroke(); c.fillStyle='#f2c53d'; c.beginPath(); c.arc(210,40,22,0,7); c.fill(); }),0.9),false,false),0.05,1.12,0.356); dr.rotation.z=0.06;
    const cal=put(s,mesh(new THREE.PlaneGeometry(0.4,0.53),MT(T.calendario,0.9),false,false),XR-0.11,1.55,-1.6); cal.rotation.y=-Math.PI/2;
    B(0.12,0.04,0.5,MT(T.madera,0.6),XR-0.16,1.2,-0.55); const rad=put(s,new THREE.Group(),XR-0.2,1.32,-0.55); put(rad,new THREE.Mesh(new RoundedBoxGeometry3(0.16,0.2,0.36,0.03),s3m('#b5563c',0.5)),0,0,0); const gr2=put(rad,mesh(new THREE.CircleGeometry(0.07,20),s3m('#3a2416',0.8)),-0.081,0,-0.07); gr2.rotation.y=-Math.PI/2; for(let i=0;i<2;i++){ const k=put(rad,mesh(new THREE.CylinderGeometry(0.02,0.02,0.02,12),s3m('#f2e3c6',0.4)),-0.085,-0.03+i*0.06,0.1); k.rotation.z=Math.PI/2; } const ant=C(0.004,0.004,0.3,steelM,0,0.24,0.12,6,rad); ant.rotation.x=-0.4; R.radio=rad;
    const ph=put(s,new THREE.Group(),XR-0.11,1.75,0.35); ph.rotation.y=-Math.PI/2; B(0.46,0.38,0.03,'#7a4a2a',0,0,0,0.5,ph); put(ph,mesh(new THREE.PlaneGeometry(0.38,0.3),MT(T.foto,0.6),false,false),0,0,0.017);
    B(0.04,0.04,0.6,'#8f6a4a',XR-0.12,1.55,1.05); for(let i=0;i<3;i++) C(0.012,0.012,0.08,steelM,XR-0.17,1.55,0.85+i*0.2,8).rotation.z=Math.PI/2;
    const bag=put(s,new THREE.Group(),XR-0.22,1.3,0.85); put(bag,new THREE.Mesh(new RoundedBoxGeometry3(0.12,0.34,0.26,0.04),s3m('#7a4a2a',0.7)),0,0,0); B(0.13,0.05,0.27,'#5a3420',0,0.1,0,0.7,bag); const strap=put(bag,mesh(new THREE.TorusGeometry(0.13,0.012,6,20,Math.PI),s3m('#5a3420',0.7)),0,0.17,0); strap.rotation.y=Math.PI/2; const tb=makeTermo('#2f9e44'); tb.scale.setScalar(0.15); put(bag,tb,0,0.12,0.06);
    const hat=put(s,mesh(new THREE.CylinderGeometry(0.22,0.22,0.02,24),s3m('#2b2b2b',0.8)),XR-0.2,1.68,1.25); hat.rotation.z=Math.PI/2.4; C(0.1,0.12,0.1,'#2b2b2b',XR-0.24,1.69,1.25,20).rotation.z=Math.PI/2.4; }
  // the table with an oilcloth and everything for a mate: termo, gourd with bombilla, yerbera, a plate of medialunas, sugar bowl, dulce de leche, the newspaper
  { const tbl=put(s,new THREE.Group(),0,0,-0.2); const legM=MT(T.madera,0.6); for(const [x,z] of [[-0.6,-0.35],[0.6,-0.35],[-0.6,0.35],[0.6,0.35]]) B(0.06,0.44,0.06,legM,x,0.22,z,0,tbl); B(1.36,0.04,0.86,legM,0,0.45,0,0,tbl);
    const cloth=put(tbl,mesh(new THREE.BoxGeometry(1.46,0.012,0.96),MT(T.hule,0.35)),0,0.475,0); for(const [w,d,x,z,ry] of [[1.46,0.1,0,0.48,0],[1.46,0.1,0,-0.48,0],[0.96,0.1,0.73,0,Math.PI/2],[0.96,0.1,-0.73,0,Math.PI/2]]){ const fl=put(tbl,mesh(new THREE.PlaneGeometry(w,d),MT(T.hule,0.35)),x,0.43,z); fl.rotation.y=ry; fl.material.side=THREE.DoubleSide; }
    const ty=0.482; const pl=put(tbl,mesh(new THREE.CylinderGeometry(0.15,0.12,0.02,28),s3m('#ffffff',0.3)),0.38,ty+0.01,0.12); for(let i=0;i<4;i++){ const m2=put(tbl,mesh(new THREE.TorusGeometry(0.045,0.026,10,16,Math.PI*1.2),s3m('#d99a46',0.6)),0.33+(i%2)*0.1,ty+0.04+Math.floor(i/2)*0.03,0.08+(i%2)*0.07); m2.rotation.x=-Math.PI/2; m2.rotation.z=i; }
    const sug=put(tbl,mesh(new THREE.SphereGeometry(0.06,20,14,0,Math.PI*2,0,Math.PI/2),s3m('#ffffff',0.25)),-0.45,ty,0.15); sug.scale.y=1.2; SP(0.012,'#ffffff',-0.45,ty+0.075,0.15,tbl);
    const dl=put(tbl,mesh(new THREE.CylinderGeometry(0.045,0.045,0.1,20),[MT(T.dulce,0.4),s3m('#e5483a',0.4),s3m('#7a4a2a',0.4)]),-0.32,ty+0.05,-0.18); C(0.047,0.047,0.025,'#e5483a',-0.32,ty+0.11,-0.18,20,tbl);
    const yb=put(tbl,new THREE.Group(),-0.5,ty,-0.15); C(0.05,0.05,0.14,MT(T.lataY,0.4),0,0.07,0,20,yb); C(0.052,0.052,0.02,steelM,0,0.15,0,20,yb);
    const np=put(tbl,mesh(new THREE.BoxGeometry(0.32,0.01,0.4),[s3m('#ece6d6'),s3m('#ece6d6'),MT(T.diario,0.9),s3m('#ece6d6'),s3m('#ece6d6'),s3m('#ece6d6')]),0.05,ty+0.006,0.3); np.rotation.y=0.35;
    if(o.tableMate!==false){ const tm=makeTermo('#2f9e44'); tm.scale.setScalar(0.24); put(tbl,tm,0.12,ty,-0.18); const m=makeMate('calabaza',{bombilla:true}); m.g.scale.setScalar(0.24); put(tbl,m.g,-0.12,ty,-0.05); R.tableMateAt=V(-0.12,ty+0.2,-0.25); }
    R.table=tbl; }
  // chairs (rush seats); `seats` like the patio, plus two extra ones around the table
  const chair=(x,z,ry)=>{ const c=put(s,new THREE.Group(),x,0,z); c.rotation.y=ry; const wd=MT(T.madera,0.6); for(const [lx,lz] of [[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]]) B(0.04,0.3,0.04,wd,lx,0.15,lz,0,c); B(0.42,0.05,0.42,'#d9b56b',0,0.3,0,0.95,c); for(let i=0;i<6;i++) B(0.42,0.006,0.012,'#b89548',0,0.326,-0.18+i*0.07,0.95,c); B(0.04,0.42,0.04,wd,-0.19,0.52,-0.19,0,c); B(0.04,0.42,0.04,wd,0.19,0.52,-0.19,0,c); for(const y of [0.48,0.62,0.72]) B(0.38,0.05,0.02,wd,0,y,-0.19,0,c); return c; };
  (o.seats||[{x:0,z:-0.95}]).forEach(st=>chair(st.x,st.z,Math.atan2(-st.x,-st.z-0.2))); chair(-0.95,-0.2,Math.PI/2); chair(0.95,-0.2,-Math.PI/2);
  // corner details: a broom, a pedal bin, a big plant, a mat at the door, a light switch, a socket
  { const br=put(s,new THREE.Group(),2.75,0,0.9); C(0.015,0.015,1.3,'#b98656',0,0.75,0,8,br); B(0.3,0.08,0.06,'#d84a3a',0,0.08,0,0.6,br); for(let i=0;i<10;i++) B(0.01,0.1,0.01,'#d9b56b',-0.13+i*0.03,0.02,0,0.9,br); br.rotation.z=-0.12;
    C(0.14,0.13,0.4,'#c9ccd1',2.75,0.2,-1.3,24); C(0.145,0.145,0.03,steelM,2.75,0.41,-1.3,24);
    C(0.22,0.17,0.36,'#c66a3a',-2.6,0.18,1.2,20); for(let i=0;i<9;i++){ const lf=put(s,mesh(new THREE.SphereGeometry(0.16,12,8),s3m(i%2?'#3f8a3a':'#4f9a45',0.8)),-2.6+Math.cos(i*0.7)*0.15,0.6+(i%3)*0.15,1.2+Math.sin(i*0.7)*0.15); lf.scale.set(1,0.45,0.7); lf.rotation.set(i,i*2,0.4); }
    const mat=put(s,mesh(new THREE.PlaneGeometry(0.7,0.45),MT(s3tex(256,160,(c,w,h)=>{ c.fillStyle='#8f6a4a'; c.fillRect(0,0,w,h); c.fillStyle='#d9b56b'; c.font='900 46px Arial'; c.textAlign='center'; c.fillText('BIENVENIDOS',w/2,h*0.62); }),0.95),false,true),-2.5,0.008,0.55); mat.rotation.x=-Math.PI/2; mat.rotation.z=Math.PI/2;
    B(0.09,0.13,0.02,'#f7f5f0',XL+0.11,1.2,1.2,0.4).rotation.y=Math.PI/2; B(0.1,0.07,0.02,'#f7f5f0',1.9,0.35,ZB+0.11,0.4); }
  // ceiling lamp hanging into the frame, warm light; a warm sun patch through the window
  { C(0.006,0.006,0.6,'#2a2826',0,2.5,-0.2,6); const sh2=put(s,mesh(new THREE.ConeGeometry(0.22,0.18,24,1,true),s3m('#2f9e44',0.5),false,false),0,2.15,-0.2); sh2.material.side=THREE.DoubleSide; SP(0.06,new THREE.MeshStandardMaterial({color:'#fff6d0',emissive:'#ffd98a',emissiveIntensity:2}),0,2.1,-0.2);
    const lamp=new THREE.PointLight('#ffd9a0',3.2,7,1.6); lamp.position.set(0,2.0,-0.2); s.add(lamp); const win=new THREE.SpotLight('#ffe2a8',40,9,0.6,0.55,1.1); win.position.set(-3.5,2.3,-1.4); win.target.position.set(0.2,0.4,-0.6); s.add(win); s.add(win.target); win.castShadow=true; win.shadow.mapSize.set(1024,1024); }
  // ===== detail pass (2026-12-06, reference: dense set dressing, wear, hard light, diorama block) =====
  { const R2=rng(21); const deco=(w,h,draw)=>new THREE.MeshStandardMaterial({map:s3tex(w,h,draw),transparent:true,depthWrite:false,roughness:0.9,polygonOffset:true,polygonOffsetFactor:-2});
    const decal=(mat,w,h,x,y,z,rx,ry)=>{ const m=put(s,mesh(new THREE.PlaneGeometry(w,h),mat,false,true),x,y,z); m.rotation.set(rx||0,ry||0,0); return m; };
    const stain=(c,a,n,sz)=>deco(256,256,(g,w,h)=>{ for(let i=0;i<n;i++){ const x=w*(0.2+R2()*0.6), y=h*(0.2+R2()*0.6), r=sz*(0.4+R2()); const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,c.replace('A',a)); gr.addColorStop(1,c.replace('A','0')); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } });
    // grease behind the stove, water marks around the sink, a damp patch and a crack in the plaster, scuffs and dirt on the floor
    decal(stain('rgba(90,60,30,A)','0.35',14,40),1.0,0.6,0.38,1.25,ZB+0.112);
    decal(stain('rgba(120,140,150,A)','0.25',10,30),0.9,0.4,-1.3,1.05,ZB+0.112);
    decal(stain('rgba(140,120,90,A)','0.22',6,70),0.9,0.9,XR-0.102,2.3,-2.2,0,-Math.PI/2);
    decal(deco(256,256,(g,w,h)=>{ g.strokeStyle='rgba(90,75,60,0.55)'; g.lineWidth=2; g.beginPath(); let x=40,y=10; g.moveTo(x,y); for(let i=0;i<14;i++){ x+=8+R2()*14; y+=10+R2()*14; g.lineTo(x,y); } g.stroke(); }),0.7,0.9,1.9,2.25,ZB+0.112);
    const fl=deco(512,512,(g,w,h)=>{ for(let i=0;i<60;i++){ g.strokeStyle='rgba(60,45,30,'+(0.06+R2()*0.12)+')'; g.lineWidth=1+R2()*3; g.beginPath(); const x=R2()*w, y=R2()*h; g.moveTo(x,y); g.lineTo(x+R2()*30-15,y+R2()*8-4); g.stroke(); } for(let i=0;i<22;i++){ const x=R2()*w, y=R2()*h, r=20+R2()*50; const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(80,60,40,0.10)'); gr.addColorStop(1,'rgba(80,60,40,0)'); g.fillStyle=gr; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } });
    decal(fl,6,4.6,0,0.007,-0.7,-Math.PI/2); decal(stain('rgba(70,55,35,A)','0.25',8,60),2.2,0.9,-0.8,0.008,ZB+1.0,-Math.PI/2);
    // a few chipped azulejos and darker grout lines near the stove
    for(const [x,y] of [[-2.35,1.12],[0.95,1.4],[-0.4,1.22]]) decal(deco(64,64,(g,w,h)=>{ g.fillStyle='rgba(200,190,170,0.95)'; g.beginPath(); g.moveTo(0,0); g.lineTo(30,0); g.lineTo(12,10); g.lineTo(8,26); g.closePath(); g.fill(); g.strokeStyle='rgba(120,100,80,0.6)'; g.stroke(); }),0.09,0.09,x,y,ZB+0.113);
    // mug rings and yerba dust on the oilcloth
    const tbY=0.484; for(const [x,z] of [[0.3,-0.3],[-0.25,0.28],[0.5,0.32]]) decal(deco(128,128,(g,w,h)=>{ g.strokeStyle='rgba(120,70,40,0.35)'; g.lineWidth=6; g.beginPath(); g.arc(64,64,44,0.3,5.9); g.stroke(); }),0.1,0.1,x,tbY,z-0.2,-Math.PI/2); }
  // set dressing: the small things that make it lived in
  { const R3=rng(33); const sm=(c,r)=>s3m(c,r??0.7);
    // on the table: spilled yerba, crumbs, a teaspoon, sugar sachets, a folded napkin, keys, a phone face down, two bills, an empty second gourd
    const ty=0.484, tz=-0.2; for(let i=0;i<70;i++){ const a=R3()*6.28, r=Math.pow(R3(),1.6)*0.16; B(0.008+R3()*0.01,0.004,0.008+R3()*0.01,i%3?'#6f9a3a':'#8fae4a',-0.12+Math.cos(a)*r,ty+0.002,tz-0.05+Math.sin(a)*r*0.7,0.9).rotation.y=R3()*3; }
    for(let i=0;i<24;i++) SP(0.006+R3()*0.006,'#d9a85a',0.38+(R3()-0.5)*0.4,ty+0.004,tz+0.12+(R3()-0.5)*0.3);
    { const sp=put(s,new THREE.Group(),0.2,ty+0.006,tz+0.02); sp.rotation.y=0.6; put(sp,mesh(new THREE.BoxGeometry(0.11,0.006,0.012),steelM),0,0,0); const bowl=put(sp,mesh(new THREE.SphereGeometry(0.018,12,8),steelM),0.065,0.002,0); bowl.scale.set(1.3,0.35,1); }
    for(let i=0;i<3;i++){ const b=B(0.05,0.006,0.07,i%2?'#ffffff':'#e5483a',-0.4+i*0.06,ty+0.004+i*0.006,tz+0.3,0.6); b.rotation.y=0.3*i; }
    { const nap=B(0.12,0.008,0.12,'#f7f2ea',0.55,ty+0.004,tz-0.25,0.9); nap.rotation.y=0.4; const nap2=B(0.12,0.008,0.06,'#f7f2ea',0.55,ty+0.012,tz-0.27,0.9); nap2.rotation.y=0.4; }
    { const k=put(s,new THREE.Group(),-0.6,ty+0.006,tz-0.3); for(let i=0;i<3;i++){ const key=put(k,mesh(new THREE.BoxGeometry(0.05,0.004,0.014),s3m(i?'#c9a24a':'#c9ccd1',0.3)),0.03,0,-0.02+i*0.012); key.rotation.y=-0.5+i*0.4; } const ring=put(k,mesh(new THREE.TorusGeometry(0.018,0.003,6,16),steelM),0,0.002,0); ring.rotation.x=Math.PI/2; B(0.035,0.02,0.035,'#2f6fd0',-0.03,0.008,0.02,0.5).position.add(k.position); }
    { const ph=put(s,new THREE.Mesh(new RoundedBoxGeometry3(0.08,0.012,0.16,0.005),s3m('#1f2226',0.3)),0.62,ty+0.007,tz+0.05); ph.rotation.y=-0.3; SP(0.008,'#555a60',0.6,ty+0.014,tz+0.0); }
    for(let i=0;i<2;i++){ const bl=B(0.15,0.003,0.07,i?'#7fb08a':'#c99aa8',-0.05+i*0.03,ty+0.003+i*0.003,tz+0.36,0.9); bl.rotation.y=0.2-i*0.35; }
    { const m=makeMate('madera',{bombilla:false}); m.g.scale.setScalar(0.18); m.g.rotation.z=1.4; put(s,m.g,0.62,ty+0.04,tz-0.05); }
    // on the counter: oil, salt, a utensil jar, a knife on the board, onion and garlic, a paper towel roll, an opened yerba pack, an egg box, matches
    const ct=top+0.03, cz=ZB+0.45; C(0.035,0.04,0.26,new THREE.MeshPhysicalMaterial({color:'#e8c34a',roughness:0.1,transparent:true,opacity:0.75}),-2.75,ct+0.13,cz-0.05,14); C(0.015,0.02,0.05,'#2f6fd0',-2.75,ct+0.28,cz-0.05,10);
    C(0.025,0.028,0.08,'#ffffff',-2.62,ct+0.04,cz-0.12,12); SP(0.022,steelM,-2.62,ct+0.085,cz-0.12);
    { const jar=C(0.06,0.055,0.15,'#b5563c',-1.68,ct+0.075,cz-0.12,16); for(let i=0;i<4;i++){ const u=C(0.008,0.008,0.28,i%2?steelM:MT(T.madera,0.6),-1.68+(i-1.5)*0.02,ct+0.22,cz-0.12,8); u.rotation.z=(i-1.5)*0.1; } SP(0.03,steelM,-1.71,ct+0.37,cz-0.12); }
    { const kn=put(s,new THREE.Group(),-1.95,ct+0.025,cz+0.04); kn.rotation.y=0.2; put(kn,mesh(new THREE.BoxGeometry(0.16,0.004,0.025),steelM),0.06,0,0); put(kn,mesh(new THREE.BoxGeometry(0.09,0.016,0.02),s3m('#2a2826',0.5)),-0.06,0,0); }
    SP(0.04,'#c98a4a',-2.25,ct+0.04,cz+0.05); SP(0.025,'#f2ece0',-2.18,ct+0.025,cz+0.1); SP(0.022,'#f2ece0',-2.15,ct+0.022,cz+0.05);
    { const pr=put(s,new THREE.Group(),1.0,ct,cz-0.1); C(0.05,0.05,0.24,'#ffffff',0,0.13,0,20,pr); C(0.012,0.012,0.28,'#8f6a4a',0,0.14,0,8,pr); B(0.12,0.012,0.12,'#8f6a4a',0,0.006,0,0.6,pr); }
    { const op=put(s,mesh(new THREE.BoxGeometry(0.16,0.17,0.09),[s3m('#f4ecd6'),s3m('#f4ecd6'),s3m('#2f9e44'),s3m('#f4ecd6'),MT(T.paquete,0.6),s3m('#f4ecd6')]),-2.35,ct+0.085,cz+0.02); op.rotation.y=-0.3; const fold=put(s,mesh(new THREE.BoxGeometry(0.16,0.05,0.05),s3m('#f4ecd6',0.8)),-2.35,ct+0.19,cz+0.04); fold.rotation.set(0.9,-0.3,0); }
    { const eg=put(s,new THREE.Group(),0.95,ct,cz+0.08); B(0.24,0.05,0.12,'#b9a68a',0,0.025,0,0.95,eg); for(let i=0;i<6;i++) SP(0.022,'#f2e6d2',-0.08+(i%3)*0.08,0.06,-0.03+Math.floor(i/3)*0.06,eg); }
    B(0.06,0.015,0.04,'#e5483a',-0.5,ct+0.008,cz+0.12,0.6).rotation.y=0.3;
    // on the shelf and the wall: a candle, a bombilla brush, sticky notes and a shopping list on the fridge, more magnets, a cable from the radio to the socket
    C(0.02,0.02,0.1,'#f7f2ea',-0.25,1.73+0.08,ZB+0.25,12); SP(0.008,'#ffb02a',-0.25,1.73+0.14,ZB+0.25);
    const note=(txt,col,x,y,rz)=>{ const n=put(s,mesh(new THREE.PlaneGeometry(0.12,0.12),MT(s3tex(128,128,(g,w,h)=>{ g.fillStyle=col; g.fillRect(0,0,w,h); g.fillStyle='#2a2826'; g.font='700 16px Comic Sans MS, Arial'; txt.split('|').forEach((l,i)=>g.fillText(l,10,30+i*20)); }),0.9),false,false),2.45+x,y,ZB+0.45+0.356); n.rotation.z=rz; return n; };
    note('COMPRAR:|- yerba|- bizcochitos|- pan','#fff59a',-0.22,1.55,0.05); note('VET 18 HS','#ffb3c1',0.2,1.2,-0.08); note('LUZ: pagar!','#b3e1ff',-0.2,0.85,0.1);
    [['#f08a24',-0.05,1.68],['#7c5a9e',0.25,1.62],['#2f9e44',-0.3,1.05]].forEach(([c,x,y])=>SP(0.02,c,2.45+x,y,ZB+0.45+0.36));
    { const pts=[V(XR-0.2,1.25,-0.45),V(XR-0.13,1.0,-0.4),V(XR-0.13,0.5,-0.2),V(XR-0.12,0.36,0.0)]; put(s,mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.006,6,false),s3m('#2a2826',0.6),false,false)); B(0.02,0.08,0.06,'#f7f5f0',XR-0.11,0.35,0.02,0.4); }
    // on the floor: a striped rug at the sink, a shopping bag with leeks, a slipper, leaves blown in at the door, the dog's water bowl
    { const rug=put(s,mesh(new THREE.PlaneGeometry(1.1,0.55),MT(s3tex(256,128,(g,w,h)=>{ for(let i=0;i<10;i++){ g.fillStyle=['#2f6fd0','#f2c53d','#e5483a','#f7f2ea','#2f9e44'][i%5]; g.fillRect(i*w/10,0,w/10,h); } g.fillStyle='rgba(0,0,0,0.12)'; for(let i=0;i<200;i++) g.fillRect(Math.random()*w,Math.random()*h,2,2); }),0.95),false,true),-1.3,0.009,ZB+1.05); rug.rotation.x=-Math.PI/2; }
    { const bag=put(s,new THREE.Group(),1.85,0,ZB+1.0); put(bag,new THREE.Mesh(new RoundedBoxGeometry3(0.3,0.36,0.2,0.04),s3m('#f2f2ee',0.8)),0,0.18,0); for(let i=0;i<2;i++){ const l=C(0.022,0.022,0.4,'#3f8a3a',-0.05+i*0.06,0.4,0,10,bag); l.rotation.z=0.25-i*0.3; C(0.024,0.024,0.08,'#f2ece0',-0.05+i*0.06+(0.25-i*0.3)*-0.05,0.24,0,10,bag); } SP(0.05,'#f08a24',0.07,0.37,0.03,bag); const hd=put(bag,mesh(new THREE.TorusGeometry(0.07,0.008,6,16,Math.PI),s3m('#f2f2ee',0.8)),0,0.36,0); }
    { const sl=put(s,new THREE.Mesh(new RoundedBoxGeometry3(0.11,0.05,0.26,0.025),s3m('#7c5a9e',0.9)),0.75,0.025,0.35); sl.rotation.y=0.7; }
    for(let i=0;i<9;i++){ const lf=put(s,mesh(new THREE.CircleGeometry(0.03+R3()*0.02,6),s3m(['#c98a3a','#a86a2a','#d9a84a'][i%3],0.9),false,true),-2.7+R3()*0.6,0.011,0.2+R3()*0.9); lf.rotation.set(-Math.PI/2,0,R3()*6); }
    C(0.1,0.08,0.05,'#2f6fd0',2.3,0.025,0.8,20); C(0.085,0.085,0.01,new THREE.MeshPhysicalMaterial({color:'#bfe6ff',roughness:0.05,transparent:true,opacity:0.6}),2.3,0.048,0.8,20);
    // a jacket over the back of the chair on the right, a bag hanging on the left chair
  }
  // light: a hard warm sunbeam through the window onto the table, darker corners, the lamp as a warm accent; a soft visible shaft of light
  R.darker=true;
  // the diorama block (for establishing shots): a thick floor slab and wall ends cut open to show tiles, mortar, bricks and earth
  if(o.diorama){ const cut=s3tex(512,256,(g,w,h)=>{ g.fillStyle='#ead9b8'; g.fillRect(0,0,w,h*0.06); g.fillStyle='#cfc4b0'; g.fillRect(0,h*0.06,w,h*0.08); for(let y=0;y<4;y++) for(let x=0;x<16;x++){ g.fillStyle=['#b5563c','#a84a33','#c4654a'][(x+y)%3]; g.fillRect(x*32+(y%2)*16+1,h*0.14+y*22+1,30,20); } g.fillStyle='#6b4a32'; g.fillRect(0,h*0.5,w,h*0.5); const Rr=rng(5); for(let i=0;i<300;i++){ g.fillStyle=['#5a3a26','#7a5a3a','#8a7a6a'][i%3]; g.beginPath(); g.arc(Rr()*w,h*0.5+Rr()*h*0.5,2+Rr()*5,0,7); g.fill(); } });
    const slabM=[MT(cut,0.9),MT(cut,0.9),s3m('#6b4a32',0.9),s3m('#4a3222',0.9),MT(cut,0.9),MT(cut,0.9)]; put(s,mesh(new THREE.BoxGeometry(6.4,0.9,5.0),slabM),0,-0.45,-0.7); R.diorama=true; }
  R.tick=t=>{ if(R.flame) R.flame.material.emissiveIntensity=2+Math.sin(t*23)*0.35; R.steam.forEach((q,i)=>{ const ph=(t*0.5+i/6)%1; q.position.set(0.38-0.16+0.2+ph*0.12+Math.sin(ph*6+i)*0.03,0.96+0.25+ph*0.6,ZB+0.4+0.13); q.scale.setScalar(0.6+ph*1.8); q.material.opacity=0.35*(1-ph); }); for(const sd of [-1,1]){ const cu=R['cortina'+sd]; if(cu) cu.rotation.x=Math.sin(t*1.3+sd)*0.03; } };
  return R; }
// ---- world "represa": a long concrete dam across a river, a lake behind it, a gate in the middle; ak 0..0.3 holds, then the gate bursts, water pours out and a breaking wave runs down the river
function s3represa(s){ const R={}; s3sky(s); const B=(w,h,d,c,x,y,z,r)=>put(s,mesh(new THREE.BoxGeometry(w,h,d),s3m(c,r??0.85)),x,y,z);
  const gr=put(s,mesh(new THREE.CircleGeometry(90,48),s3m('#7fb05a',0.95),false,true),0,-0.02,0); gr.rotation.x=-Math.PI/2;
  for(const sd of [-1,1]){ const bank=put(s,mesh(new THREE.BoxGeometry(2,1.2,80),s3m('#8a7a5a',0.95)),sd*8,0.2,38); bank.rotation.z=sd*0.35; for(let i=0;i<12;i++) s.add(makeTree(rng(i*7+(sd>0?3:1)),sd*(12+prand(i)*10),4+i*6,0.9+prand(i+5)*0.5)); }
  const lake=put(s,s3waterPlane(90,60,{amp:0.1,flow:0.01,tile:8}),0,5.1,-32); const river=put(s,s3waterPlane(16,80,{amp:0.08,flow:0.18,tile:5}),0,0.12,39);
  const tex=s3tex(1024,256,(c,w,h)=>{ c.fillStyle='#cfc8bc'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(120,110,100,0.4)'; c.lineWidth=4; for(let x=0;x<w;x+=64){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,h); c.stroke(); } c.fillStyle='#2f6fd0'; c.font='900 64px Montserrat, Arial'; c.textAlign='center'; c.fillText('YACYRETÁ',w/2,70); });
  put(s,mesh(new THREE.BoxGeometry(46,6.5,3),new THREE.MeshStandardMaterial({map:tex,roughness:0.8})),0,3.25,-1.5); B(46,0.4,3.4,'#a9a39a',0,6.7,-1.5);
  const gate=put(s,new THREE.Group(),0,0,0.05); put(gate,mesh(new THREE.BoxGeometry(5,4.5,0.4),s3m('#6b7480',0.4)),0,2.4,0); for(let i=-2;i<=2;i++) put(gate,mesh(new THREE.BoxGeometry(0.1,4.5,0.45),s3m('#4a525c',0.4)),i,2.4,0); const wheel=put(gate,mesh(new THREE.TorusGeometry(0.7,0.09,10,24),s3m('#e5302a',0.4)),0,5.3,0.4);
  const hole=put(s,mesh(new THREE.BoxGeometry(5,4.5,0.2),s3m('#20262c',0.9)),0,2.4,0.0); hole.visible=false;
  const pour=put(s,s3pour(4.8,4.3,{len:6.5}),0,4.4,0.25); pour.visible=false; const landAt=pour.position.clone().add(pour.userData.land);
  const splash=put(s,s3spray(90,{size:0.22}),0,0,0); const mist=put(s,s3spray(40,{size:0.5,color:'#eaf4ff'}),0,0,0);
  const wave=put(s,s3curl(30,4.2),0,0,0); wave.visible=false; const high=put(s,s3waterPlane(30,1,{amp:0.18,flow:0.5,tile:5}),0,0,0); high.visible=false;
  B(2.2,2.4,2.2,'#e9dfc8',8,7.9,-1.5); B(2.6,0.3,2.6,'#b5563c',8,9.2,-1.5);
  R.agent={g:s,u:(k,b,t)=>{ lake.userData.tick(t); river.userData.tick(t); const broke=k>0.3; gate.visible=!broke; hole.visible=broke; wheel.rotation.z=t*0.5; pour.visible=broke; if(broke) pour.userData.tick(t);
      splash.userData.tick(t,landAt,V(0,5,3),3.5,1.0,broke?1:0); mist.userData.tick(t,landAt,V(0,2.5,2.5),6,1.6,broke?1:0);
      const w=clamp((k-0.45)/0.55); wave.visible=w>0; const wz=4+w*34; wave.position.z=wz; wave.userData.tick(t); high.visible=w>0; if(w>0){ const L=Math.max(1,wz-6); high.scale.set(1,1,L); high.position.set(0,2.6,wz-3.2-L/2); high.userData.tick(t,0.8); } },
    at:()=>V(0,4,0),label:()=>V(0,9,-1.5)}; return R; }
// ---- world "yerbal": red earth of Misiones, rows of yerba mate bushes, a muddy breaking wave sweeps them away (ak: 0 = wave far, 1 = everything gone)
function s3yerbal(s){ const R={}; s3sky(s); const gr=put(s,mesh(new THREE.CircleGeometry(90,48),s3m('#b5452f',0.95),false,true),0,-0.02,0); gr.rotation.x=-Math.PI/2;
  const N=420, geo=new THREE.SphereGeometry(0.55,12,10); const im=new THREE.InstancedMesh(geo,s3m('#3f8a3a',0.85),N); im.castShadow=true; const pos=[]; const mx=new THREE.Matrix4(); let i=0; for(let r=0;r<21;r++) for(let c=0;c<20;c++){ const x=-14+c*1.5, z=6-r*2.2; pos.push([x,z]); mx.makeTranslation(x,0.55,z); im.setMatrixAt(i++,mx); } s.add(im);
  const signT=s3tex(512,192,(c,w,h)=>{ c.fillStyle='#f4f1ea'; c.fillRect(0,0,w,h); c.strokeStyle='#2f9e44'; c.lineWidth=14; c.strokeRect(7,7,w-14,h-14); c.fillStyle='#2f9e44'; c.font='900 62px Montserrat, Arial'; c.textAlign='center'; c.fillText('YERBALES',w/2,82); c.font='800 46px Montserrat, Arial'; c.fillText('MISIONES',w/2,148); });
  put(s,mesh(new THREE.BoxGeometry(0.15,2.4,0.15),s3m('#8f5f38')),-9,1.2,8.5); put(s,mesh(new THREE.PlaneGeometry(3.4,1.3),new THREE.MeshStandardMaterial({map:signT,roughness:0.6}),false,false),-9,2.6,8.6);
  const wave=put(s,s3curl(60,5,{color:'#8a6a44',foam:'#efe4d0'}),0,0,-60); const high=put(s,s3waterPlane(60,1,{amp:0.2,flow:0.4,tile:6,color:'#7a5a3a',streak:0.25}),0,0,0); high.visible=false;
  const debris=put(s,s3spray(60,{size:0.35,color:'#3f8a3a'}),0,0,0);
  R.agent={g:s,u:(k,b,t)=>{ const wz=-50+k*70; wave.position.z=wz; wave.userData.tick(t); let j=0; for(const [x,z] of pos){ const gone=z<wz-1; if(gone){ const lift=clamp((wz-1-z)/6); mx.makeTranslation(x+Math.sin(j)*lift*2,0.55+lift*4,z+lift*5); mx.multiply(new THREE.Matrix4().makeScale(1-lift*0.95,1-lift*0.95,1-lift*0.95)); } else mx.makeTranslation(x,0.55,z); im.setMatrixAt(j++,mx); } im.instanceMatrix.needsUpdate=true;
      const L=Math.max(1,wz+60-15); high.visible=true; high.scale.set(1,1,L); high.position.set(0,1.6,wz-15-L/2+1); high.userData.tick(t,0.8); debris.userData.tick(t,V(0,4.5,wz+2),V(0,4,4),30,1.2,k>0.02&&k<0.98?1:0); },
    at:()=>wave.position.clone().add(V(0,6,0)),label:()=>wave.position.clone().add(V(0,9,0))}; return R; }
// ---- world "mapa": Argentina as a raised 3D map on a moving ocean, covered with tiny gourds; ak 0..1 = more and more of them vanish
function s3mapa(s){ const R={}; s3sky(s,'#6fb0f0','#bfe0fb','#eef7ff'); const sea=put(s,s3waterPlane(160,160,{amp:0.12,flow:0.01,tile:10,color:'#3b8fd6'}),0,0,0);
  const LL=[[-66.2,-21.8],[-64.3,-22.8],[-62.8,-22],[-61,-23.8],[-58,-25.3],[-57.6,-25.4],[-54.6,-25.6],[-53.6,-26.2],[-53.8,-27.1],[-55.7,-28],[-57.6,-30.2],[-58.4,-33],[-58.5,-34],[-57.2,-35.3],[-57.4,-36.3],[-56.7,-36.4],[-57.5,-38.1],[-62.2,-38.8],[-62.3,-40.6],[-65,-40.8],[-64,-42.5],[-65,-44.5],[-67.5,-46],[-65.8,-47.8],[-68.2,-50.1],[-69.2,-51.6],[-68.4,-52.4],[-71.8,-52],[-72.3,-51],[-73.3,-49.3],[-71.9,-46.8],[-71.7,-44],[-71.9,-41],[-71,-38.5],[-70.4,-36],[-70,-33],[-70,-30],[-69,-27.5],[-68.5,-24.5],[-67.2,-23]];
  const K=0.9, P=([lo,la])=>[(lo+64)*K,(la+38)*K]; const sh=new THREE.Shape(); LL.map(P).forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));
  const tf=new THREE.Shape(); [[-68.6,-52.6],[-65.1,-54.9],[-68.6,-55]].map(P).forEach(([x,y],i)=>i?tf.lineTo(x,y):tf.moveTo(x,y));
  const land=new THREE.MeshStandardMaterial({color:'#f2e3c6',roughness:0.85}); for(const S2 of [sh,tf]){ const m=put(s,mesh(new THREE.ExtrudeGeometry(S2,{depth:0.8,bevelEnabled:true,bevelThickness:0.15,bevelSize:0.15,bevelSegments:2}),land),0,0,0); m.rotation.x=-Math.PI/2; m.position.y=0; }
  // gourds inside the outline
  const pts=LL.map(P); const inside=(x,y)=>{ let c=false; for(let i=0,j=pts.length-1;i<pts.length;j=i++){ const [xi,yi]=pts[i],[xj,yj]=pts[j]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) c=!c; } return c; };
  const spots=[]; const Rr=rng(11); while(spots.length<520){ const x=-9.2+Rr()*17, y=-15+Rr()*32; if(inside(x,y)) spots.push([x,y,Rr()]); } spots.sort((a,b)=>a[2]-b[2]);
  const gg=new THREE.SphereGeometry(0.22,12,10); gg.scale(1,0.9,1); const im=new THREE.InstancedMesh(gg,s3m('#c8703a',0.6),spots.length); const top=new THREE.InstancedMesh(new THREE.CircleGeometry(0.15,12),s3m('#6fae3a',0.8),spots.length); s.add(im); s.add(top);
  const mx=new THREE.Matrix4(), q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0));
  R.center=V(-1,1,0); R.agent={g:s,u:(k,b,t)=>{ sea.userData.tick(t); spots.forEach(([x,y],i)=>{ const f=clamp((k*spots.length-i)/12); const sc=f>=1?0.0001:1+Math.sin(f*Math.PI)*0.6; mx.compose(V(x,1.15+0.2*sc,-y),new THREE.Quaternion(),V(sc,sc,sc)); im.setMatrixAt(i,mx); mx.compose(V(x,1.15+0.39*sc,-y),q,V(sc,sc,sc)); top.setMatrixAt(i,mx); }); im.instanceMatrix.needsUpdate=true; top.instanceMatrix.needsUpdate=true; },
    at:()=>V(-1,1,0),label:()=>V(-1,3,-6)}; return R; }
// ---- world "cancha": a big oval stadium full of tiny fans in red and white ----
function s3cancha(s){ const R={}; s3sky(s,'#3f86d8','#9cc9f2','#dfeefb'); const gr=put(s,mesh(new THREE.CircleGeometry(80,48),s3m('#6f9f4f',0.95),false,true),0,-0.02,0); gr.rotation.x=-Math.PI/2;
  const pitch=s3tex(512,768,(c,w,h)=>{ for(let i=0;i<12;i++){ c.fillStyle=i%2?'#4f9a45':'#5aa84f'; c.fillRect(0,i*h/12,w,h/12); } c.strokeStyle='#f4f1ea'; c.lineWidth=6; c.strokeRect(20,20,w-40,h-40); c.beginPath(); c.moveTo(20,h/2); c.lineTo(w-20,h/2); c.stroke(); c.beginPath(); c.arc(w/2,h/2,70,0,7); c.stroke(); c.strokeRect(w/2-120,20,240,110); c.strokeRect(w/2-120,h-130,240,110); });
  const pf=put(s,mesh(new THREE.PlaneGeometry(14,21),new THREE.MeshStandardMaterial({map:pitch,roughness:0.9}),false,true),0,0.01,0); pf.rotation.x=-Math.PI/2;
  // tiers: 7 rings of steps, an oval made by scaling a ring; fans as instanced boxes on each step
  const tiers=7, fans=[]; const fanGeo=new THREE.BoxGeometry(0.28,0.42,0.28); const N=6200; const im=new THREE.InstancedMesh(fanGeo,new THREE.MeshStandardMaterial({roughness:0.8}),N); const mx=new THREE.Matrix4(), col=new THREE.Color(); let n=0; const Rr=rng(4);
  for(let t=0;t<tiers;t++){ const r=11.5+t*1.15, y=0.4+t*0.85; const ring=put(s,mesh(new THREE.CylinderGeometry(r+0.6,r+0.6,0.85,72,1,true),s3m(t%2?'#cfd3d8':'#b9bec5',0.9),false,true),0,y-0.42,0); ring.scale.set(1,1,1.38); ring.material.side=THREE.DoubleSide;
    const stepTop=put(s,mesh(new THREE.RingGeometry(r,r+1.15,72),s3m('#d9dde2',0.9),false,true),0,y,0); stepTop.rotation.x=-Math.PI/2; stepTop.scale.set(1,1.38,1);
    const k=Math.floor(N/tiers); for(let i=0;i<k&&n<N;i++){ const a=i/k*Math.PI*2+Rr()*0.01, rr=r+0.35+Rr()*0.5; const x=Math.cos(a)*rr, z=Math.sin(a)*rr*1.38; mx.makeTranslation(x,y+0.22,z); im.setMatrixAt(n,mx); const band=Math.abs(Math.sin(a*3+t*0.4))>0.55; im.setColorAt(n,col.set(band?'#e5302a':Rr()<0.12?'#f2c53d':'#f4f1ea')); n++; } }
  im.count=n; s.add(im); R.fans=im;
  // roof rim and floodlights
  const roof=put(s,mesh(new THREE.TorusGeometry(19.6,0.35,8,72),s3m('#8a9099',0.5)),0,6.6,0); roof.rotation.x=Math.PI/2; roof.scale.set(1,1.38,1);
  for(const [x,z] of [[-14,-20],[14,-20],[-14,20],[14,20]]){ put(s,mesh(new THREE.CylinderGeometry(0.2,0.3,12,10),s3m('#8a9099')),x,6,z); put(s,mesh(new THREE.BoxGeometry(2.2,1.2,0.3),new THREE.MeshStandardMaterial({color:'#ffffff',emissive:'#fffbe0',emissiveIntensity:0.8}),false,false),x,12,z); }
  return R; }
// overlays of the 3D stage: white flash on a freeze, countdown number with a running ring, two-word vote
const fmtN=v=>Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function s3pill(c,x,y,text,a=1,big=false){ c.save(); c.translate(x,y); c.scale(a,a); c.font='900 '+(big?62:46)+'px Montserrat'; const w=c.measureText(text).width+(big?64:50), h=big?96:76; rr(c,-w/2,-h/2,w,h,h/2,'rgba(22,22,26,0.92)'); c.fillStyle='#ffffff'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(text,0,3); c.restore(); }
function s3over(c,u,p,proj,AA){
  if(p.rewind&&u>=p.rewind.u0&&u<=p.rewind.u1){ c.save(); c.fillStyle='rgba(40,60,120,0.18)'; c.fillRect(0,0,W,H); for(let y=0;y<H;y+=6){ c.fillStyle='rgba(255,255,255,'+(0.04+0.04*Math.sin(y*0.3+u*400))+')'; c.fillRect(0,y,W,2); } const band=((u*7)%1)*H; c.fillStyle='rgba(255,255,255,0.18)'; c.fillRect(0,band,W,26); c.fillStyle='#ffffff'; c.font='900 96px Montserrat'; c.textAlign='left'; c.textBaseline='middle'; c.fillText('◀◀',90,SAFE.top+120); c.font='800 44px Montserrat'; c.fillText('REBOBINANDO',260,SAFE.top+124); c.restore(); }
  (p.labels||[]).forEach(L=>{ if(u<L.u0||u>(L.u1??1.01)) return; const pos=typeof L.at==='string'?(AA&&AA[L.at]):Array.isArray(L.at)?V(...L.at):null; let x=W/2-20, y=SAFE.top+380; if(pos&&proj){ const q=proj(pos); if(q[2]>1) return; x=q[0]; y=q[1]+(L.dy||0); } else if(L.xy){ x=L.xy[0]; y=L.xy[1]; } c.font='900 '+(L.big?62:46)+'px Montserrat'; const hw=c.measureText(L.text).width/2+40; x=clamp(x,hw+20,SAFE.right-hw); y=clamp(y,SAFE.top+150,SAFE.bottom-40); s3pill(c,x,y,L.text,easeOutBack(clamp((u-L.u0)/0.06)),!!L.big); });
  if(p.counter&&u>=p.counter.u0){ const C=p.counter, k=clamp((u-C.u0)/Math.max(0.01,(C.u1??C.u0+0.5)-C.u0)), v=(C.from||0)+((C.to||0)-(C.from||0))*(C.lin?k:1-Math.pow(1-k,2.2)); const a=easeOutBack(clamp((u-C.u0)/0.08)); const cy=C.y||SAFE.bottom-250; c.save(); c.translate(W/2-20,cy); c.scale(a,a); c.font='900 104px Montserrat'; const txt=(C.prefix||'')+fmtN(v)+(C.unit?' '+C.unit:''); const w=c.measureText(txt).width+80; rr(c,-w/2-8,-78,w+16,156,26,'#16161a'); rr(c,-w/2,-70,w,140,20,'#ffd43a'); c.fillStyle='#16161a'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(txt,0,6); c.restore(); if(C.label) s3pill(c,W/2-20,cy-118,C.label,a); }
  if(p.gauge&&u>=p.gauge.u0&&u<=(p.gauge.u1??1.01)){ const G=p.gauge, k=clamp((u-G.u0)/0.45), val=(G.to||0)*(1-Math.pow(1-k,3)), a=easeOutBack(clamp((u-G.u0)/0.08)); c.save(); c.translate(G.x||W/2-20,G.y||SAFE.bottom-330); c.scale(a,a); c.beginPath(); c.arc(0,0,150,0,7); c.fillStyle='#16161a'; c.fill(); c.beginPath(); c.arc(0,0,138,0,7); c.fillStyle='#ffffff'; c.fill();
    const a0=Math.PI*0.75, a1=Math.PI*2.25, ang=v=>a0+(a1-a0)*v/(G.max||100); c.lineCap='round'; c.lineWidth=16; c.strokeStyle='#e5302a'; c.beginPath(); c.arc(0,0,112,ang((G.max||100)*0.7),a1); c.stroke(); c.strokeStyle='#16161a'; c.lineWidth=5; for(let i=0;i<=10;i++){ const an=a0+(a1-a0)*i/10; c.beginPath(); c.moveTo(Math.cos(an)*92,Math.sin(an)*92); c.lineTo(Math.cos(an)*122,Math.sin(an)*122); c.stroke(); }
    const an=ang(val); c.strokeStyle='#e5302a'; c.lineWidth=10; c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(an)*104,Math.sin(an)*104); c.stroke(); c.beginPath(); c.arc(0,0,16,0,7); c.fillStyle='#16161a'; c.fill(); c.fillStyle='#16161a'; c.font='900 46px Montserrat'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(Math.round(val)+(G.unit||''),0,82); c.restore(); }
  if(p.flash!=null&&u>=p.flash&&u<p.flash+0.08){ c.save(); c.globalAlpha=0.85*(1-(u-p.flash)/0.08); c.fillStyle='#fffaf0'; c.fillRect(0,0,W,H); c.restore(); }
  if(p.count){ const cur=[...p.count].reverse().find(q=>u>=q.u); if(cur){ const a=clamp((u-cur.u)/0.12), sc=a<1?0.4+easeOutBack(a)*0.6:1; c.save(); c.translate(W/2-20,SAFE.top+330); c.scale(sc,sc); c.globalAlpha=Math.min(1,a*2); c.beginPath(); c.arc(0,0,150,0,7); c.fillStyle='rgba(44,26,18,0.82)'; c.fill(); c.lineWidth=14; c.lineCap='round'; c.strokeStyle='#c8703a'; c.beginPath(); c.arc(0,0,150,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0.001,1-clamp((u-cur.u)/(cur.dur||0.9)))); c.stroke(); c.fillStyle='#f3e9db'; c.font='900 190px Montserrat'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(cur.text,0,12); c.restore(); } }
  if(p.vote&&u>=p.vote.u){ const v=p.vote, a=easeOutBack(clamp((u-v.u)/0.1)); c.save(); c.translate(W/2-20,SAFE.bottom-190); c.scale(a,a); c.textAlign='center'; c.textBaseline='middle'; [[v.a,-200,'#c8703a','#f3e9db'],[v.b,200,'#f3e9db','#2c1a12']].forEach(([tx,x,bg,fg])=>{ rr(c,x-180,-70,360,140,34,bg); c.fillStyle=fg; c.font='900 68px Montserrat'; c.fillText(tx,x,6); }); c.font='900 54px Montserrat'; c.lineWidth=10; c.strokeStyle='#2c1a12'; c.strokeText('o',0,4); c.fillStyle='#f3e9db'; c.fillText('o',0,4); c.restore(); } }
// SHOT SIZES (2026-12-07, measured on the Ricks Clips Shorts): mostly full-body and medium shots with the world around the figures, many wide shots,
// few face close-ups. Use cam3 key shot:'wide'|'full'|'medium'|'two'|'close'|'insert' with on:'<id>.head' (insert: on:'<id>.mate' or a prop).
// r = distance in metres, ay = aim below the head, h = camera height over the aim. Values given in the key win over the preset.
const CAMSHOT={ wide:{r:11,ay:-0.7,h:1.6}, full:{r:5.6,ay:-0.72,h:0.35}, two:{r:4.2,ay:-0.55,h:0.25}, medium:{r:3.0,ay:-0.42,h:0.15}, close:{r:1.9,ay:-0.14,h:0.05}, insert:{r:1.0,ay:0.05,h:0.2} };
T.stage3d=(p={})=>{ const s=new THREE.Scene(); s.background=new THREE.Color('#e9e2d4'); s.userData.bloomTh=1.6; s.userData.ink=p.ink!==false; /* bloom only on real highlights (lava, sun, sparks), never a halo around the white heads */ const cam=newCam(35); const S={light:p.light||'morning'};
  const warm=S.light==='early'?'#dfe6ff':'#fff2d6'; const hemi=new THREE.HemisphereLight('#fffaf0','#b9a58a',S.light==='early'?0.75:0.95); s.add(hemi); const k=sun(s,warm,S.light==='sun'?3.0:S.light==='early'?1.4:2.4,V(-4.5,6,5),5); k.shadow.bias=-0.0003; k.shadow.normalBias=0.03;
  const fill=new THREE.DirectionalLight('#ffe9d0',0.5); fill.position.set(5,3,6); s.add(fill);
  const WORLD=p.world==='patio'?s3patio(s,{seats:p.seats||[],light:p.light}):p.world==='casita'?s3casita(s,{seats:p.seats||[],pile:p.pile?p.pile.n:0,truck:p.noTruck?false:true,volcano:!!p.volcano,agent:p.agentKind,sun:!!p.sunDisc}):p.world==='cancha'?s3cancha(s):p.world==='represa'?s3represa(s):p.world==='yerbal'?s3yerbal(s):p.world==='mapa'?s3mapa(s):p.world==='cocina'?s3cocina(s,{seats:p.seats,tableMate:p.tableMate,diorama:!!p.diorama}):null; const SET=WORLD?{}:s3set(s,(p.set&&p.set.elements)||[],S); const DARK=WORLD&&WORLD.darker; if(WORLD){ s.background=new THREE.Color('#cfe7fa'); hemi.color.set('#eaf4ff'); hemi.groundColor.set('#7fae5a'); hemi.intensity=1.0; k.position.set(-5,8,6); k.intensity=p.light==='dusk'?2.0:3.0; if(p.light==='dusk') k.color.set('#ffc48a'); } if(WORLD&&WORLD.darker){ hemi.intensity=0.8; k.intensity=2.6; fill.intensity=0.4; } if(WORLD&&WORLD.bg) s.background=new THREE.Color(WORLD.bg); if(p.world==='cocina') k.position.set(7,10,5);
  // people
  const segLookOf=L=>{ if(L.style) return L; const hs=['short','curly','bun','ponytail','none'].includes(L.hairStyle)?L.hairStyle:(L.hairStyle==='long'?'ponytail':'short');
    return { style:'seg', skin:pmixHex(L.skin||'#f6d7bb','#ffffff',0.62), hair:L.hair||'#3a2416', hairStyle:hs, hat:['boina','sombrero'].includes(L.hat)?L.hat:undefined, hatColor:L.hatColor, mustache:!!L.mustache, glasses:!!L.glasses,
      shirt:L.shirt||'#8fc3ea', pants:L.pants||'#3b5b9a', dress:L.dress&&L.dress!==L.shirt?L.dress:undefined, cardigan:L.dress&&L.dress!==L.shirt?L.shirt:undefined, shoes:L.shoes, scarf:L.scarf, apron:L.apron, gloves:L.gloves, termo:L.termo, size:L.size, height:L.height, zip:L.zip, tshirt:L.tshirt, print:L.print, cuff:L.cuff, belt:L.belt, mustacheColor:L.mustacheColor }; };
  const people=(p.people||[]).map((q,i)=>{ if(!q.flat&&p.figures!=='toon'){ const k0=q.keys[0]||{}; const lk=segLookOf(q.look||{}); if(!lk.size&&k0.s&&k0.s<400) lk.size=k0.s<300?'small':'kid'; q={...q,flat:true,look:lk}; }
    if(q.flat&&(q.look||{}).style==='seg') q={...q,flatH:SEG_FLAT_H}; const L=q.look||{};
    if(q.flat){ const cv=document.createElement('canvas'); cv.width=512; cv.height=1024; const ctx=cv.getContext('2d'); const tx=new THREE.CanvasTexture(cv); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=8; const hgt=q.flatH||2.8;
      const geo=new THREE.PlaneGeometry(hgt*0.5,hgt); geo.translate(0,hgt/2-hgt*(24/1024),0); const segF=(q.look||{}).style==='seg';
      // the slight glow of the reference: the figures are nearly self-lit, so they stay bright and clean against the shaded 3D world
      const pl=new THREE.Mesh(geo,segF?new THREE.MeshLambertMaterial({map:tx,alphaTest:0.5,side:THREE.DoubleSide,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:0.3,userData:{fig:true}}) /* matte: no specular sheen, so black eyes and outlines stay black */:new THREE.MeshStandardMaterial({map:tx,transparent:false,alphaTest:0.5,side:THREE.DoubleSide,roughness:1,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:0.12}));
      pl.castShadow=true; pl.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tx,alphaTest:0.5}); s.add(pl);
      // front layer: the hand that holds a 3D object is drawn on a second plane just in front of the object, so the object sits IN the hand
      let fp=null; if(segF){ const fcv=document.createElement('canvas'); fcv.width=256; fcv.height=512; const fctx=fcv.getContext('2d'); const ftx=new THREE.CanvasTexture(fcv); ftx.colorSpace=THREE.SRGBColorSpace;
        const fm=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:ftx,alphaTest:0.5,side:THREE.DoubleSide,emissive:'#ffffff',emissiveMap:ftx,emissiveIntensity:0.3,userData:{fig:true}})); fm.visible=false; pl.add(fm); fp={m:fm,cv:fcv,ctx:fctx,tx:ftx,d:0.2}; }
      return {q,flat:{pl,cv,ctx,tx,hgt,fp},held:{},i}; } const sz=(q.keys[0].s||520)/600; const api=makeToon({ i, skin:L.skin, shirt:L.shirt, pants:L.pants, hair:L.hairStyle||'short', hairColor:L.hair, hat:L.hat, hatColor:L.hatColor, mustache:!!L.mustache, scarf:L.scarf, apron:L.apron, dress:L.dress?L.dress:undefined, glasses:!!L.glasses, scale:sz });
    s.add(api.g); if(L.gloves){ const gm=s3m(L.gloves,0.45); api.arms.forEach(A=>A.hand.traverse(o=>{ if(o.isMesh) o.material=gm; })); }
    if(L.pencil){ const pc=put(api.head,mesh(new THREE.CylinderGeometry(0.018,0.018,0.34,8),s3m('#ffc21a')),0,0.36,-0.12); pc.rotation.z=1.1; }
    const held={}; return {q,api,held,i}; });
  // props
  const props=(p.props||[]).map(pp=>{ const k0=pp.keys[0]||{}; const o=s3prop(pp.kind,k0); s.add(o); return {pp,o,state:JSON.stringify({empty:!!k0.empty,nobomb:!!k0.nobomb})}; });
  // held gourd / termo of a person (hold: mate|termo|both)
  const heldMesh=(P,kind,st)=>{ const key=kind+JSON.stringify(st); if(P.held[kind]&&P.held[kind].key===key) return P.held[kind].o; if(P.held[kind]) s.remove(P.held[kind].o); const o=s3prop(kind,st); s.add(o); P.held[kind]={o,key}; return o; };
  // effects
  const fxObj=(p.fx||[]).map(f=>{ const g=put(s,new THREE.Group(),0,0,0); g.visible=false;
    if(f.kind==='stream'){ const lm=f.glow?new THREE.MeshStandardMaterial({color:f.color||'#ff6a1a',emissive:f.glow,emissiveIntensity:1.6,roughness:0.6}):new THREE.MeshPhysicalMaterial({color:f.color&&f.color.startsWith('#')?f.color:'#bfe6ff',roughness:0.08,clearcoat:1,clearcoatRoughness:0.05,transparent:true,opacity:f.color&&f.color.startsWith('#')?0.92:0.72}); lm.userData.keep=true; lm.userData.noInk=true; g.userData.tube=put(g,mesh(new THREE.BufferGeometry(),lm,false,false)); }
    if(f.kind==='bubbles'||f.kind==='bigbubble'){ const n=f.kind==='bubbles'?(f.n||5):1; g.userData.b=[...Array(n)].map((_,i)=>put(g,mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshStandardMaterial({color:'#eaf6ff',roughness:0.05,transparent:true,opacity:0.35,emissive:'#ffffff',emissiveIntensity:0.08}),false,false))); }
    if(f.kind==='stars'){ const sh=new THREE.Shape(); for(let j=0;j<10;j++){ const r=j%2?0.022:0.055, an=j/10*Math.PI*2+Math.PI/2; j?sh.lineTo(Math.cos(an)*r,Math.sin(an)*r):sh.moveTo(Math.cos(an)*r,Math.sin(an)*r); } const sg=new THREE.ExtrudeGeometry(sh,{depth:0.015,bevelEnabled:true,bevelThickness:0.006,bevelSize:0.006,bevelSegments:2}); const sm=new THREE.MeshStandardMaterial({color:'#ffd83a',emissive:'#ffb800',emissiveIntensity:0.35,roughness:0.4}); g.userData.b=[0,1,2].map(()=>put(g,mesh(sg,sm,false,false),0,0,0)); }
    if(f.kind==='notes') g.userData.b=[0,1].map(()=>{ const n=put(g,new THREE.Group(),0,0,0); const nm=s3m('#2f2a36',0.4); put(n,mesh(new THREE.SphereGeometry(0.025,12,10),nm,false),0,0,0).scale.set(1.2,0.85,0.6); put(n,mesh(new THREE.CylinderGeometry(0.005,0.005,0.08,6),nm,false),0.026,0.04,0); put(n,mesh(new THREE.BoxGeometry(0.04,0.012,0.01),nm,false),0.044,0.078,0).rotation.z=-0.3; n.material={opacity:1}; return n; });
    if(f.kind==='wavy') g.userData.b=[-1,1].map(()=>{ const sp=s3spr((c,w,h)=>{ c.strokeStyle='#5fb84a'; c.lineWidth=10; c.lineCap='round'; c.beginPath(); for(let i=0;i<=20;i++){ const y=10+i*5.4, x=w/2+Math.sin(i*0.9)*18; i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke(); },0.3); g.add(sp); return sp; });
    if(f.kind==='sparkle') g.userData.b=[s3spr((c,w,h)=>{ c.fillStyle='#fffbe0'; c.beginPath(); c.moveTo(64,4); c.lineTo(74,54); c.lineTo(124,64); c.lineTo(74,74); c.lineTo(64,124); c.lineTo(54,74); c.lineTo(4,64); c.lineTo(54,54); c.closePath(); c.fill(); },0.25)].map(sp=>{ g.add(sp); return sp; });
    if(f.kind==='sweat') g.userData.b=[s3spr((c)=>{ c.beginPath(); c.moveTo(64,10); c.bezierCurveTo(74,40,100,62,100,84); c.arc(64,84,36,0,Math.PI); c.bezierCurveTo(28,62,54,40,64,10); c.closePath(); c.fillStyle='#8fd3ff'; c.fill(); c.lineWidth=8; c.strokeStyle='#26262b'; c.stroke(); c.fillStyle='#ffffff'; c.beginPath(); c.ellipse(52,86,7,12,0.3,0,7); c.fill(); },0.09)].map(sp=>{ g.add(sp); return sp; }); // comic sweat drop like Ricks: flat, outlined
    if(f.kind==='puff'){ const pm=new THREE.MeshStandardMaterial({color:f.color||'#f4f1ec',roughness:1}); const geo=new THREE.SphereGeometry(1,16,12); // cartoon smoke: opaque bubbly clouds, toon-shaded with ink lines
      g.userData.b=[...Array(f.n||6)].map((_,i)=>{ const c=put(g,new THREE.Group(),0,0,0); for(let k=0;k<4;k++){ const r=0.55+prand(i*7+k)*0.45, an=k/4*Math.PI*2+prand(i+k); put(c,mesh(geo,pm,false,false),Math.cos(an)*0.6*(k?1:0),Math.sin(an)*0.45*(k?1:0)+(k?0:0.1),prand(i*3+k)*0.3).scale.setScalar(r); }
        const th=prand(i+21)*Math.PI*2; c.userData.d=V(Math.cos(th)*(0.4+prand(i+5)*0.6),0.35+prand(i+9)*0.6,Math.sin(th)*0.3); c.userData.s=(f.size||0.22)*(0.7+prand(i+13)*0.6); return c; }); }
    if(f.kind==='fire'||f.kind==='sparks'||f.kind==='smoke'){ const soft=(inner,outer,tear)=>s3tex(128,128,(c)=>{ const gr=c.createRadialGradient(64,tear?80:64,4,64,tear?80:64,tear?60:62); gr.addColorStop(0,inner); gr.addColorStop(0.45,outer); gr.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=gr; if(tear){ c.beginPath(); c.moveTo(64,0); c.bezierCurveTo(84,40,120,70,110,100); c.arc(64,96,46,0,Math.PI); c.bezierCurveTo(8,70,44,40,64,0); c.closePath(); c.fill(); } else c.fillRect(0,0,128,128); });
      const add=(tex,col,op)=>new THREE.SpriteMaterial({map:tex,color:col||'#ffffff',transparent:true,depthWrite:false,blending:op==null?THREE.AdditiveBlending:THREE.NormalBlending,opacity:op??1});
      if(f.kind==='fire'){ const tongue=(c0,c1)=>s3tex(128,128,(c)=>{ const gr=c.createLinearGradient(0,128,0,0); gr.addColorStop(0,c0); gr.addColorStop(1,c1); c.fillStyle=gr; c.beginPath(); c.moveTo(64,2); c.bezierCurveTo(80,40,112,62,106,94); c.arc(64,92,42,0.05,Math.PI-0.05); c.bezierCurveTo(14,62,48,40,64,2); c.closePath(); c.fill(); }); // solid flame tongues (cel colours) + additive glow, like Ricks' fires
        const outer=tongue('#ff7a1a','#ff3d0a'), inner=tongue('#fff3a0','#ffb23a'), glowT=soft('rgba(255,200,120,0.9)','rgba(255,120,40,0.35)');
        g.userData.b=[...Array(f.n||14)].map((_,i)=>{ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:i%3===0?inner:outer,transparent:true,depthWrite:false,alphaTest:0.05})); sp.userData.core=i%3===0; sp.renderOrder=i%3===0?2:1; g.add(sp); return sp; });
        g.userData.glow=new THREE.Sprite(add(glowT,'#ffffff')); g.add(g.userData.glow);
        if(f.light!==0){ g.userData.L=new THREE.PointLight('#ff8a3a',f.light||3,4); g.add(g.userData.L); } }
      if(f.kind==='sparks'){ const tx=soft('rgba(255,255,230,1)','rgba(255,170,60,0.9)'); g.userData.b=[...Array(f.n||36)].map(()=>{ const sp=new THREE.Sprite(add(tx,f.color||'#ffb24a')); g.add(sp); return sp; }); }
      if(f.kind==='smoke'){ const tx=soft('rgba(255,255,255,0.9)','rgba(255,255,255,0.45)'); g.userData.b=[...Array(f.n||10)].map(()=>{ const sp=new THREE.Sprite(add(tx,f.color||'#3a3330',0.5)); g.add(sp); return sp; }); } }
    if(f.kind==='drops') g.userData.b=[...Array(f.n||4)].map(()=>put(g,mesh(new THREE.SphereGeometry(f.size||0.014,8,6),new THREE.MeshPhysicalMaterial({clearcoat:1,color:f.color||'#dff2ff',roughness:0.1,transparent:true,opacity:0.8}),false,false)));
    if(f.kind==='lump'){ g.userData.b=[put(g,mesh(new THREE.SphereGeometry(0.07,14,10),s3m('#4f6e2e',0.9)),0,0,0)]; g.userData.b[0].scale.set(1.2,0.7,1); }
    if(f.kind==='burst'||f.kind==='debris'){ const n=f.n||(f.kind==='burst'?70:40); const geo=new THREE.BoxGeometry(1,1,1); const cols=f.colors||(f.kind==='burst'?['#6fae3a','#4f8a2a','#8fc24a']:['#f2e3c6','#e0cfae','#c9774f']); g.userData.b=[...Array(n)].map((_,i)=>{ const m=put(g,mesh(geo,s3m(cols[i%cols.length],0.8)),0,0,0); const sz=f.kind==='burst'?0.025+prand(i)*0.03:0.15+prand(i)*0.3; m.scale.set(sz,sz*(0.6+prand(i+2)*0.8),sz); const th=prand(i+5)*Math.PI*2, el=f.kind==='burst'?0.3+prand(i+7)*1.2:0.1+prand(i+7)*0.7; const sp=(f.speed||(f.kind==='burst'?3:5))*(0.5+prand(i+9)); m.userData.v=V(Math.cos(th)*Math.cos(el)*sp+(f.dir?f.dir[0]:0),Math.sin(el)*sp+(f.dir?f.dir[1]:0),Math.sin(th)*Math.cos(el)*sp+(f.dir?f.dir[2]:0)); m.userData.o=f.kind==='debris'?V((prand(i+11)-0.5)*(f.spread?f.spread[0]:0.2),prand(i+13)*(f.spread?f.spread[1]:2),(prand(i+15)-0.5)*(f.spread?f.spread[2]:3)):V(0,0,0); m.userData.r=V(prand(i)*9,prand(i+1)*9,prand(i+2)*9); return m; }); }
    if(f.kind==='flood'){ g.userData.b=[put(g,s3waterPlane(f.w||6,f.d||5,{amp:0.035,flow:0.08,tile:2.5,opacity:0.8,color:f.color||'#3f97de'}),0,0,0)]; g.userData.sp=put(g,s3spray(40,{size:0.05}),0,0,0); }
    if(f.kind==='rocket'){ const r=put(g,new THREE.Group(),0,0,0); put(r,mesh(new THREE.CylinderGeometry(0.012,0.012,0.34,10),steelM),0,0.17,0); put(r,mesh(new THREE.SphereGeometry(0.022,10,8),steelM),0,0,0); g.userData.r=r; g.userData.b=[...Array(10)].map(()=>put(g,mesh(new THREE.SphereGeometry(0.06,10,8),new THREE.MeshStandardMaterial({color:'#f2f0ec',transparent:true,opacity:0.6,depthWrite:false}),false,false),0,0,0)); }
    return {f,g}; });
  // cutaway of the gourd (shot 5): half shell facing the camera, pores inside, soap goes into the wall and back out, eyes, hiccup
  let cut=null; if(p.cut){ const g=put(s,new THREE.Group(),0.25,S3CT,1.0); const prof=[[0,0],[0.2,0.01],[0.33,0.08],[0.42,0.2],[0.45,0.34],[0.42,0.48],[0.35,0.6],[0.29,0.69],[0.28,0.76]].map(a=>new THREE.Vector2(a[0],a[1]));
    const pores=s3tex(512,512,(c,w,h)=>{ c.fillStyle='#e9c79a'; c.fillRect(0,0,w,h); for(let i=0;i<600;i++){ c.fillStyle='#8a5a2e'; c.beginPath(); c.arc(prand(i)*w,prand(i+5)*h,2+prand(i+9)*3,0,7); c.fill(); } });
    const inner=new THREE.MeshStandardMaterial({map:pores,roughness:0.9,side:THREE.DoubleSide,color:'#ffffff'}); const outer=new THREE.MeshStandardMaterial({color:P.terra,roughness:0.8});
    const sh=put(g,mesh(new THREE.LatheGeometry(prof,48,Math.PI/2,Math.PI),inner),0,0,0); const sh2=put(g,mesh(new THREE.LatheGeometry(prof.map(v=>new THREE.Vector2(v.x*1.07,v.y)),48,Math.PI/2,Math.PI),outer),0,0,-0.005); { const cutM=s3m('#c98f58',0.8); const pts=prof; const shp=new THREE.Shape(); shp.moveTo(pts[0].x,pts[0].y); pts.forEach(v=>shp.lineTo(v.x*1.07,v.y)); [...pts].reverse().forEach(v=>shp.lineTo(v.x,v.y)); for(const sd of [-1,1]){ const rim=put(g,mesh(new THREE.ShapeGeometry(shp),cutM),0,0,0.001); rim.scale.x=sd; } }
    const water=put(g,mesh(new THREE.CircleGeometry(0.4,40,0,Math.PI),new THREE.MeshStandardMaterial({color:'#8a6a3a',roughness:0.3,transparent:true,opacity:0.85,side:THREE.DoubleSide})),0,0.3,0); water.rotation.x=-Math.PI/2;
    const yer=put(g,mesh(new THREE.CircleGeometry(0.27,32,0,Math.PI),s3m('#6fae3a',0.9)),0,0.74,0); yer.rotation.x=-Math.PI/2; yer.material.side=THREE.DoubleSide;
    const drops=[...Array(10)].map((_,i)=>put(g,mesh(new THREE.SphereGeometry(0.02,10,8),s3m('#4fc25e',0.3)),0,0,0)); const eyes=[-1,1].map(sd=>{ const e=put(g,mesh(new THREE.SphereGeometry(0.035,14,10),s3m('#1b120e',0.3)),-0.47,0.5+sd*0.0,0.03+sd*0.05); put(e,mesh(new THREE.SphereGeometry(0.012,8,6),s3m('#ffffff')),0.02,0.015,0.02); return e; });
    g.scale.setScalar(1.0); cut={g,inner,water,drops,eyes}; }
  const cues=[]; (p.sounds||[]).forEach(q=>cues.push({...q,type:q.type||'pop'})); let lastA={}; const FZ={};
  const tmpV=new THREE.Vector3();
  const R3={ scene:s, camera:cam, aperture:p.cut?0.0016:p.cam3?(p.dof??0.0009):0, maxblur:p.cut?0.008:p.cam3?0.006:0, cues, // depth of field on story cameras: soft background behind the figures
    overlay:(c,u)=>{ s3over(c,u,p,v=>{ const q=v.clone().project(cam); return [(q.x+1)/2*W,(1-q.y)/2*H,q.z]; },lastA); if(p.poll&&u>=p.poll.u){ const a=easeOutBack(clamp((u-p.poll.u)/0.12)); c.save(); c.translate(W/2-10,SAFE.bottom-250); c.scale(a,a); rr(c,-380,-70,760,330,40,'rgba(31,30,29,0.88)'); c.fillStyle='#f3e9db'; c.font='900 54px Montserrat'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(p.poll.question,0,-16); p.poll.options.forEach((o,i)=>{ rr(c,-300,40+i*70,600,58,29,i===0?'#c8703a':'rgba(243,233,219,0.14)'); c.fillStyle='#f3e9db'; c.font='800 36px Montserrat'; c.fillText(o,0,70+i*70); }); c.restore(); } },
    update(u,t){ if(p.freeze!=null){ if(u<=p.freeze) FZ.t=t; else { u=p.freeze; t=FZ.t??t; } } const A={};
      // set states (window wind, foam in the sink, things on the rack and sill, the bottle on the fridge, cupboard under the sink)
      if(SET.window&&SET.window.userData.cur) SET.window.userData.cur.forEach((c2,j)=>c2.rotation.z=Math.sin(t*3.1+j)*0.05*SET.window.userData.wind);
      const st=id=>Object.assign({},((p.set&&p.set.elements)||[]).find(e=>e.id===id)||{},stKeys((p.state||{})[id],u));
      { const r=st('rack'), sl=st('sill'), fr=st('fridge');
        if(SET.rack){ if(!SET.rack.userData.m){ SET.rack.userData.m=s3prop('mate',{empty:true,nobomb:true}); SET.rack.userData.m.rotation.z=Math.PI; SET.rack.userData.m.position.set(0.12,0.27,0); SET.rack.add(SET.rack.userData.m); SET.rack.userData.b=s3prop('bombilla'); const b=put(SET.rack,mesh(new THREE.CylinderGeometry(0.01,0.01,0.3,8),steelM),-0.05,0.03,0.06); b.rotation.z=Math.PI/2-0.15; SET.rack.userData.b=b; } SET.rack.userData.m.visible=(r.on||[]).includes('mate'); SET.rack.userData.b.visible=(r.on||[]).includes('bombilla'); }
        if(SET.sill){ if(!SET.sill.userData.m){ const m=s3prop('mate',{empty:true,nobomb:true}); m.rotation.z=Math.PI; m.position.set(0.1,0.27,0); SET.sill.add(m); SET.sill.userData.m=m; const b=put(SET.sill,mesh(new THREE.CylinderGeometry(0.01,0.01,0.3,8),steelM),0.32,0.015,0.03); b.rotation.z=Math.PI/2; SET.sill.userData.b=b; } SET.sill.userData.m.visible=(sl.on||[]).includes('mate'); SET.sill.userData.b.visible=(sl.on||[]).includes('bombilla'); }
        if(SET.fridge&&SET.fridge.userData.top){ if(!SET.fridge.userData.bt){ const b=s3prop('bottle'); b.position.set(0.18,0,0); SET.fridge.userData.top.add(b); SET.fridge.userData.bt=b; } SET.fridge.userData.bt.visible=(fr.top||[]).includes('bottle'); } }
      if(SET.sink){ const e=st('sink'); const f=e.foam||0; SET.sink.userData.foam.visible=f>0.02; SET.sink.userData.foam.scale.set(1,Math.max(0.01,f),1); SET.sink.userData.yerba.visible=!!e.yerba; }
      // people: track keys -> position, turn, lean, face, arm targets (inverse kinematics on the ball-hand arms)
      people.forEach(P=>{ const k=stKeys(P.q.keys,u), api=P.api;
        if(P.flat){ const F=P.flat; F.pl.visible=!k.hide; F.pl.position.set(k.px||0,k.py||0,k.pz||0); const tgt=k.faceTo==='center'||!k.faceTo?V(0,0,0):(people.find(o=>o.q.id===k.faceTo)||{flat:{pl:{position:V(0,0,0)}}}).flat?.pl?.position||V(0,0,0); F.pl.rotation.set(0,Math.atan2(tgt.x-(k.px||0),tgt.z-(k.pz||0))+(k.turn||0),0);
          if(P.q.billboard!==false&&p.cam3){ const c3=stKeys(p.cam3,u); let ax=c3.ax||0, az=c3.az||0; if(c3.on){ const who=String(c3.on).split('.')[0]; const oq=(p.people||[]).find(q=>q.id===who); const ok0=oq?stKeys(oq.keys,u):{}; ax+=(ok0.px||0); az+=(ok0.pz||0); } const a=(c3.a||0)*Math.PI/180, r=c3.r||4; F.pl.rotation.set(0,Math.atan2(ax+Math.sin(a)*r-(k.px||0),az+Math.cos(a)*r-(k.pz||0)),0); }
          F.lean=k.lean||0; if(F.lean) F.pl.rotateZ(-F.lean); if(k.jump) F.pl.position.y+=Math.abs(Math.sin(t*9))*k.jump; F.ctx.clearRect(0,0,512,1024); const obj={ ...(P.q.look||{}), x:256, y:1000, s:k.s||520, flip:!!k.flip, act:k.act||null, hold:k.hold||null, sit:!!k.sit, i:P.i, dur:1, delay:-1, armL:k.L, armR:k.R, mateEmpty:k.mateEmpty, mateNoBomb:k.mateNoBomb, stage:true, id:P.q.id, face:'smile' };
          const bean=(P.q.look||{}).style==='bean', seg=(P.q.look||{}).style==='seg'; let segH=null;
          const up=v=>Array.isArray(v)&&v[1]<-400; const poseOf=k=>k.pose||(k.act==='walk'?'walk':(k.act==='drink'||k.suck)?'drink':(k.pour>0.1&&(k.hold==='termo'||k.hold==='both'))?'pour':k.hold==='both'?'both':k.hold==='mate'?'mate':k.hold==='termo'?'termo':(up(k.L)||up(k.R))?'arms_up':'idle'); const segPose=poseOf(k);
          // when did the pose last change? -> blend from the old pose over 0.16 s
          let segFrom=null, segK=1, faceSecs=9, segFromName=null, poseSecs=9; if(seg){ const acc={}; let last=null, uc=null, fromP=null, lastF=null, ucF=null; for(const kq of P.q.keys){ if(kq.u>u+1e-6) break; Object.assign(acc,kq); const pz=poseOf(acc); if(last!==null&&pz!==last){ uc=kq.u; fromP=last; } last=pz; if(lastF!==null&&acc.face!==lastF) ucF=kq.u; lastF=acc.face; }
            if(ucF!=null&&u>0) faceSecs=(u-ucF)*(t/u);
            if(uc!=null&&u>0){ const secs=(u-uc)*(t/u); segFromName=fromP; poseSecs=secs; if(secs<0.16){ segFrom=SEGPOSE[fromP]||SEGPOSE.idle; segK=secs/0.16; } } }
          const FM={suck:'sip',mindblown:'shock',crylaugh:'laugh',outraged:'rage',wink:'sly',crazy:'derp',pain:'angry',neutral:'smile',muerto:'dead'};
          const holdM=k.hold==='mate'||k.hold==='both'||k.act==='drink'||!!k.suck, holdT=k.hold==='termo'||k.hold==='both';
          const fp=F.fp; if(fp){ fp.ctx.setTransform(1,0,0,1,0,0); fp.ctx.clearRect(0,0,256,512); }
          if(seg) segH=segPerson(F.ctx,{...(P.q.look||{}),face:FM[k.face]||k.face||'smile',sit:!!k.sit,pose:segPose,walk:!!k.walk,i:P.i,from:segFrom,k:segK,fromPose:segFromName,poseSecs,faceSecs,talk:!!k.talk,front:fp?fp.ctx:null,grip:{R:holdM,L:holdT}},t);
          if(fp){ fp.m.visible=!k.hide&&(holdM||holdT); if(fp.m.visible) fp.tx.needsUpdate=true; } else if(bean) beanPerson(F.ctx,{...(P.q.look||{}),face:k.face||'smile',sit:!!k.sit,hold:k.hold,pose:k.pose,i:P.i,gx:k.gx,mate3d:!!k.mate3d},t); else { E._stFace=k.face||'smile'; f2person(F.ctx,obj,t,1); E._stFace=null; } F.tx.needsUpdate=true; F.pl.updateMatrixWorld(true);
          const at=(fx,fy)=>F.pl.localToWorld(V((fx-256)/512*F.hgt*0.5,(1000-fy)/1024*F.hgt,0.02)); if(segH){ const id=P.q.id; A[id+'.head']=at(segH.head[0],segH.head[1]); A[id+'.mouth']=at(segH.mouth[0],segH.mouth[1]); A[id+'.R']=at(segH.R[0],segH.R[1]); A[id+'.L']=at(segH.L[0],segH.L[1]); A[id+'.mate']=at(segH.R[0],segH.R[1]+6);
            // held objects sit between the figure plane and the front layer: back touching the figure, the hand (front layer) over their front
            const nrm=V(0,0,1).applyQuaternion(F.pl.quaternion).normalize(); const rad=o=>{ if(o.userData.rad==null){ o.updateMatrixWorld(true); const sz=new THREE.Box3().setFromObject(o).getSize(V(0,0,0)); o.userData.rad=Math.max(sz.x,sz.z)/2; o.userData.hgt=sz.y; } return o.userData.rad; };
            let depth=0;
            if(holdM){ const o2=heldMesh(P,'mate',{empty:!!k.mateEmpty,nobomb:!!k.mateNoBomb,glow:!!k.mateGlow}); o2.visible=!k.hide; o2.rotation.set(0,0,0); const r2=rad(o2); /* the palm cups the gourd from the lower outer side, so the ball hand sits on its rim, not over its middle */ o2.position.copy(segH?at(segH.R[0]-r2*0.8*1024/F.hgt,segH.R[1]):A[id+'.R']).add(V(0,-o2.userData.hgt*0.3,0)).addScaledVector(nrm,r2+0.01); o2.updateMatrixWorld(true); A[id+'.mate']=o2.localToWorld(o2.userData.top.clone()); depth=Math.max(depth,2*r2+0.03); } else if(P.held.mate) P.held.mate.o.visible=false;
            if(holdT){ const o3=heldMesh(P,'termo',{color:k.termoColor||(P.q.look||{}).termo||'#2f9e44'}); o3.visible=!k.hide; o3.rotation.set(0,0,0); const r3=rad(o3); o3.rotation.set(0,F.pl.rotation.y,0); o3.rotateZ(-1.85*(k.pour||0)*(segH&&segH.mvL!=null?Math.pow(segH.mvL,2):1)); /* lift first, tilt once the termo is over the gourd */ o3.position.set(0,0,0); o3.updateMatrixWorld(true); const gp=o3.localToWorld(V(0,o3.userData.hgt*0.45,0)); o3.position.copy(A[id+'.L']).sub(gp).addScaledVector(nrm,r3+0.01); o3.updateMatrixWorld(true); A[id+'.spout']=o3.localToWorld(V(0,o3.userData.hgt,0)); depth=Math.max(depth,2*r3+0.03); } else if(P.held.termo) P.held.termo.o.visible=false;
            if(F.fp) F.fp.d=depth||0.2; } else if(bean){ A[P.q.id+'.head']=at(256,380); A[P.q.id+'.mouth']=at(256,440); A[P.q.id+'.R']=at(316,620); A[P.q.id+'.L']=at(150,780); A[P.q.id+'.mate']=at(318,672); } else { A[P.q.id+'.head']=at(256,600); A[P.q.id+'.mouth']=at(256,660); A[P.q.id+'.R']=at(330,780); A[P.q.id+'.L']=at(182,780); A[P.q.id+'.mate']=at(330,740); } return; } const sz=(P.q.keys[0].s||520)/520; if(k.wiggleR&&k.R) k.R=[k.R[0]+Math.sin(t*14)*k.wiggleR,k.R[1]+Math.cos(t*14)*k.wiggleR*0.5];
        api.g.visible=!k.hide; api.noBlink=p.freeze!=null&&u>=p.freeze; if(k.px!=null){ api.g.position.set(k.px,k.py||0,k.pz); const tgt=k.faceTo==='center'||!k.faceTo?V(0,0,0):k.faceTo==='cam'?cam.position.clone():(people.find(o=>o.q.id===k.faceTo)||{api:{g:{position:V(0,0,0)}}}).api.g.position; api.g.rotation.set(0,Math.atan2(tgt.x-k.px,tgt.z-k.pz)+(k.turn||0),0); } else { api.g.position.set(X3(k.x),0,Z3(k.y)); api.g.rotation.set(0,k.flip?-0.45:0,0); } if(k.lean) api.g.rotateZ(-k.lean); api.pose=k.sit?'sit':k.act==='walk'?'walk':'idle'; api.setFace(s3face(k.face||'smile'));
        
        const loc=(v,fwd)=>api.g.localToWorld(V(v[0]*sz*M3,-v[1]*sz*M3-(k.sit?0.25*api.sc:0),fwd));
        const fwdOf=v=>(-v[1]<300?0.32:0.22); // hands at counter height reach further forward
        const tg=v=>typeof v==='string'?(lastA[v]?lastA[v].clone():null):loc(v,fwdOf(v)); if(k.L){ const q=tg(k.L); if(q) api.ik[0]=q; } if(k.R){ const q=tg(k.R); if(q) api.ik[1]=q; } if(k.wiggleL&&api.ik[0]) api.ik[0].add(V(Math.sin(t*14)*0.004*k.wiggleL,0,Math.cos(t*14)*0.004*k.wiggleL));
        if(k.act==='drink'||k.suck){ const cyc=(t*0.55+0.15)%1, sip=k.suck?1:cyc<0.15?easeInOut(cyc/0.15):cyc<0.6?1:cyc<0.75?1-easeInOut((cyc-0.6)/0.15):0; const mo=api.mouthAt(); const ai=k.drinkL?0:1; const rest=loc(k.drinkL?[-36,-232]:[36,-232],0.3); const fwd=api.g.localToWorld(V(k.drinkL?-0.06:0.06,0,0.12)).sub(api.g.position); api.ik[ai]=rest.clone().lerp(V(mo.x+fwd.x,mo.y-(k.suck?0.09:0.2),mo.z+fwd.z),sip); }
        api.tick(t,u);
        if(k.look){ const tp=k.look==='cam'?cam.position.clone():k.look==='center'?V(0,0.6,0):((people.find(o=>o.q.id===k.look)||{}).api||{head:null}).head?.getWorldPosition(V(0,0,0)); if(tp){ api.g.updateMatrixWorld(true); const lp=api.g.worldToLocal(tp.clone()); api.head.rotation.y=clamp(Math.atan2(lp.x,lp.z),-1.1,1.1); api.head.rotation.x=clamp(-Math.atan2(lp.y-1.4,Math.hypot(lp.x,lp.z))*0.5,-0.4,0.4); } }
        if(k.hshake) api.head.rotation.y=(k.look?api.head.rotation.y:0)+Math.sin(t*15)*k.hshake; if(k.nod) api.head.rotation.x=(k.look?api.head.rotation.x:0)+Math.sin(t*11)*k.nod; if(k.jump){ api.root.position.y+=Math.abs(Math.sin(t*9))*k.jump; } if(k.bow){ api.torso.rotation.x+=k.bow; }
        api.updateLimbs&&api.updateLimbs(); api.g.updateMatrixWorld(true);
        const hL=api.arms[0].hand.getWorldPosition(V(0,0,0)), hR=api.arms[1].hand.getWorldPosition(V(0,0,0)); A[P.q.id+'.L']=hL; A[P.q.id+'.R']=hR; A[P.q.id+'.head']=api.head.getWorldPosition(V(0,0,0)); A[P.q.id+'.mouth']=api.mouthAt();
        // held gourd (right hand) and termo (left hand)
        const holdM=k.hold==='mate'||k.hold==='both'||k.act==='drink'||k.suck, holdT=k.hold==='termo'||k.hold==='both';
        if(holdM){ const o=heldMesh(P,'mate',{empty:!!k.mateEmpty,nobomb:!!k.mateNoBomb,glow:!!k.mateGlow}); o.visible=true; o.position.copy(hR).add(V(-0.06,-0.07,0.03)); o.rotation.set(0,0,k.act==='shake'?Math.PI:0); if(k.act==='shake') o.position.y+=0.14; A[P.q.id+'.mate']=o.localToWorld(o.userData.top.clone()); } else if(P.held.mate) P.held.mate.o.visible=false;
        if(holdT){ const o=heldMesh(P,'termo',{color:k.termoColor||(P.q.look||{}).termo||'#2f9e44'}); o.visible=true; o.position.copy(hL).add(V(0,-0.15,0)); const pa=k.pour!=null?k.pour:(k.act==='pour'?ease(clamp(u/0.25)):0); o.rotation.set(0,api.g.rotation.y,0); o.rotateZ(-1.85*pa); if(pa>0) o.position.add(V(0,0.12*pa,0)); A[P.q.id+'.spout']=o.localToWorld(V(0,0.35,0)); } else if(P.held.termo) P.held.termo.o.visible=false; });
      // props: on the set or in a hand (side grip: the ball hand at the side of the thing)
      props.forEach(Q=>{ const k=stKeys(Q.pp.keys,u); const want=JSON.stringify({empty:!!k.empty,nobomb:!!k.nobomb}); if(want!==Q.state){ s.remove(Q.o); Q.o=s3prop(Q.pp.kind,k); s.add(Q.o); Q.state=want; }
        const o=Q.o; o.visible=!k.hide; if(k.hide) return; let pos;
        const nk=Q.pp.keys.find(q=>q.u>u+1e-6); if(nk&&nk.pass&&k.at&&nk.at&&A[k.at]&&A[nk.at]&&u>nk.u-(nk.dur||0.1)){ const r=ease(clamp((u-(nk.u-(nk.dur||0.1)))/(nk.dur||0.1))); pos=A[k.at].clone().lerp(A[nk.at],r).add(V(0,Math.sin(r*Math.PI)*0.12-0.07,0)); }
        else if(k.at&&A[k.at]){ pos=A[k.at].clone().add(V((k.dx||0)*M3,-(k.dy||0)*M3,0.03)); if(k.center){ const r=k.rot||0, hh=o.userData.h/2; pos.add(V(-Math.sin(r)*hh,-Math.cos(r)*hh,0)); } }
        else pos=V(X3(k.x||0.5),Y3(k.y||0.77),k.y!=null&&k.y<0.75?0.1:0.42);
        if(!k.at&&k.y!=null&&Math.abs(k.y-0.77)<0.03) pos.y=S3CT+(k.y>0.775?-0.04:0);
        if(cut&&Q.pp.kind==='bigsponge') pos=cut.g.position.clone().add(V(-0.72,0,0.05));
        o.position.copy(pos); o.rotation.set(k.rx||0,k.ry||0,-(k.rot||0)); if(o.userData.rec) o.userData.rec.visible=Math.sin(t*6)>-0.3; if(o.userData.foam){ const f=k.foam||0; o.userData.foam.visible=f>0.02; o.userData.foam.scale.setScalar(0.6+f*0.9); }
        o.updateMatrixWorld(true); A[Q.pp.id]=pos; A[Q.pp.id+'.top']=o.localToWorld(o.userData.top.clone()); });
      // sink spout anchor
      if(SET.sink&&SET.sink.userData.spout) A['tap']=SET.sink.userData.spout.getWorldPosition(V(0,0,0));
      // worlds with moving parts: the truck backs up, the pile of mates grows, the walls break
      if(WORLD&&WORLD.truck){ if(p.truck){ const tk=stKeys(p.truck,u); if(tk.tz!=null) WORLD.truck.position.z=tk.tz; } WORLD.truck.updateMatrixWorld(true); A['valve']=WORLD.valveAt(); }
      if(WORLD&&WORLD.crater) A['crater']=WORLD.crater;
      if(WORLD&&WORLD.sunRays){ WORLD.sunRays.rotation.z=t*0.4; A['sun']=WORLD.sunAt; }
      if(WORLD&&WORLD.agent){ const ak=stKeys(p.agent||[{u:0,ak:0,ab:0}],u); WORLD.agent.u(ak.ak||0,ak.ab||0,t); WORLD.agent.g.updateMatrixWorld(true); A['agent']=WORLD.agent.at(); A['agent.label']=WORLD.agent.label(); }
      if(WORLD&&WORLD.pile&&p.pile){ const c2=Math.round(WORLD.pile.N*clamp((u-p.pile.u0)/Math.max(0.01,p.pile.u1-p.pile.u0))); WORLD.pile.im.count=c2; WORLD.pile.top.count=c2; }
      if(WORLD&&WORLD.walls&&p.breakAt!=null) WORLD.walls.forEach(m=>m.visible=u<p.breakAt);
      // effects
      const anchor=a=>Array.isArray(a)?V(X3(a[0]),Y3(a[1]),0.42):(A[a]||V(0,1,0));
      fxObj.forEach(({f,g})=>{ const on=u>=f.u0&&u<=(f.u1??f.u0+0.3)+(f.hold??0); g.visible=on; if(!on) return; const a=clamp((u-f.u0)/Math.max(0.001,(f.u1??f.u0+0.3)-f.u0)); const P0=f.at?anchor(f.at).clone():V(X3(f.x),Y3(f.y),0.42);
        if(f.kind==='stream'){ const Q0=f.to?anchor(f.to).clone():V(X3(f.tx),Y3(f.ty),0.42); if(f.at==null&&f.x!=null&&SET.sink) P0.copy(A.tap||P0); const g2=Math.min(1,a*4); const E2=P0.clone().lerp(Q0,g2); const mid=P0.clone().lerp(E2,0.5); mid.x=P0.x+(E2.x-P0.x)*0.15; const cv=new THREE.QuadraticBezierCurve3(P0,mid,E2); const tb=g.userData.tube; tb.geometry.dispose(); tb.geometry=new THREE.TubeGeometry(cv,16,(f.w||12)*M3*0.45,8,false); }
        if(f.kind==='bubbles'){ const n=g.userData.b.length; g.userData.b.forEach((m,i)=>{ const ph=((t*(f.speed||0.6))+i/n)%1; const r=(f.r||14)*M3*(0.6+prand(i)*0.8); m.scale.setScalar(r); m.position.set(P0.x+(prand(i+3)-0.5)*(f.spread||80)*M3+Math.sin(t*3+i)*0.02,P0.y+ph*(f.rise||260)*M3,P0.z+0.1); m.material.opacity=0.35*(1-ph*0.7); }); }
        if(f.kind==='bigbubble'){ const m=g.userData.b[0]; const r=(f.r||50)*M3; m.scale.setScalar(a>=0.98?0.001:r); m.position.set(P0.x+(f.dx||0)*3.2*a,P0.y+(f.rise||200)*M3*a,P0.z+0.15); }
        if(f.kind==='stars') g.userData.b.forEach((sp,i)=>{ const an=t*5+i/3*Math.PI*2; sp.position.set(P0.x+Math.cos(an)*0.3,P0.y+0.32+Math.sin(an)*0.06,P0.z+Math.sin(an)*0.2); sp.rotation.set(0,t*3+i,0); });
        if(f.kind==='notes') g.userData.b.forEach((sp,i)=>{ const ph=(t*0.8+i*0.5)%1; sp.position.set(P0.x+0.12+ph*0.2,P0.y+ph*0.3,P0.z+0.2); sp.scale.setScalar(1-ph*0.6); });
        if(f.kind==='wavy') g.userData.b.forEach((sp,i)=>{ sp.position.set(P0.x+(i?1:-1)*0.42,P0.y+Math.sin(t*10+i)*0.02,P0.z+0.2); });
        if(f.kind==='sparkle'){ const sp=g.userData.b[0]; sp.position.copy(P0).add(V(0,0,0.2)); const sc=0.25*Math.sin(a*Math.PI)+0.001; sp.scale.set(sc,sc,1); }
        if(f.kind==='sweat'){ const m=g.userData.b[0], ph=Math.min(1,a*1.6); m.position.copy(P0).add(V(0.17,0.2-ph*0.05,0.14)); const sc=0.09*Math.min(1,a*8); m.scale.set(sc,sc,1); }
        if(f.kind==='puff'){ const n=g.userData.b.length; g.userData.b.forEach((c,i)=>{ const tau=clamp((a-i*0.05)/0.8); c.visible=tau>0&&tau<1; if(!c.visible) return; // pop in with a squash, drift, then shrink away (no fading)
            const pop=tau<0.18?(()=>{ const x=tau/0.18, c1=1.7; return 1+(c1+1)*Math.pow(x-1,3)+c1*Math.pow(x-1,2); })():tau>0.6?Math.max(0,1-(tau-0.6)/0.4):1; const r=(f.spread||0.3), d=c.userData.d, e=1-Math.pow(1-tau,2);
            c.position.set(P0.x+d.x*r*e*(f.dir?0.4:1)+(f.dir?f.dir[0]*e:0),P0.y+d.y*r*e+(f.rise??0.35)*tau+(f.dir?f.dir[1]*e:0),P0.z+d.z*r*e+(f.dir?f.dir[2]*e:0)); c.scale.setScalar(c.userData.s*pop*(0.8+tau*0.5)); c.rotation.z=tau*0.6*(i%2?1:-1); }); }
        if(f.kind==='fire'){ const sz=f.size||0.35, n=g.userData.b.length; g.userData.b.forEach((sp,i)=>{ const ph=(t*(1.6+prand(i)*0.8)+i/n)%1, k=i%3===0; const w=sz*(k?0.5:0.8)*(1-ph*0.7)*Math.min(1,a*5); // flame tongues rise, narrow and die
            sp.position.set(P0.x+(prand(i+3)-0.5)*sz*(k?0.3:0.6)+Math.sin(t*9+i)*0.02,P0.y+ph*sz*0.9+w*0.5,P0.z+(k?0.03:0)+(prand(i+7)-0.5)*sz*0.1); sp.scale.set(w*0.65,w*1.25,1); sp.material.opacity=1; });
          { const gw=g.userData.glow; gw.position.copy(P0).add(V(0,sz*0.5,0.05)); const q=sz*2.6*(0.92+0.08*Math.sin(t*17))*Math.min(1,a*5); gw.scale.set(q,q,1); }
          if(g.userData.L){ g.userData.L.position.copy(P0).add(V(0,sz*0.6,0.1)); g.userData.L.intensity=(f.light||3)*(0.8+0.2*Math.sin(t*23)*Math.sin(t*7.3)); } }
        if(f.kind==='sparks'){ const n=g.userData.b.length, sp0=f.speed||1.4; g.userData.b.forEach((sp,i)=>{ const ph=((t*(f.rate||1.3))+i/n)%1, th=prand(i+1)*Math.PI*2, el=0.4+prand(i+2)*1.0, v=sp0*(0.5+prand(i+4)); // glowing dots in ballistic arcs
            sp.position.set(P0.x+Math.cos(th)*Math.cos(el)*v*ph*0.5,P0.y+Math.sin(el)*v*ph*0.5-2.2*ph*ph*0.5,P0.z+Math.sin(th)*Math.cos(el)*v*ph*0.3); const w=(f.size||0.035)*(1-ph)*Math.min(1,a*6); sp.scale.set(w,w,1); }); }
        if(f.kind==='smoke'){ const n=g.userData.b.length, sz=f.size||0.5; g.userData.b.forEach((sp,i)=>{ const ph=((t*(f.rate||0.35))+i/n)%1; sp.position.set(P0.x+Math.sin(ph*5+i)*sz*0.25+(f.drift||0.15)*ph,P0.y+ph*sz*3,P0.z-0.05); const w=sz*(0.6+ph*1.4); sp.scale.set(w,w,1); sp.material.opacity=0.55*Math.sin(Math.PI*ph)*Math.min(1,a*4); }); }
        if(f.kind==='drops') g.userData.b.forEach((m,i)=>{ const ph=(t*1.8+i/g.userData.b.length)%1; m.position.set(P0.x+(i-1.5)*0.03,P0.y-ph*(f.fall||60)*M3*1.5,P0.z+0.04); });
        if(f.kind==='lump'){ g.userData.b[0].position.set(P0.x,P0.y-(f.fall||100)*M3*a*a,0.42); }
        if(f.kind==='burst'||f.kind==='debris'){ if(!g.userData.P) g.userData.P=P0.clone(); const tt=(u-f.u0)*(f.secs||3); g.userData.b.forEach(m=>{ const v=m.userData.v, o=m.userData.o; const y=g.userData.P.y+o.y+v.y*tt-4.9*tt*tt; m.position.set(g.userData.P.x+o.x+v.x*tt,Math.max(m.scale.y/2,y),g.userData.P.z+o.z+v.z*tt); m.rotation.set(m.userData.r.x*tt,m.userData.r.y*tt,m.userData.r.z*tt); }); }
        if(f.kind==='flood'){ const m=g.userData.b[0]; const hgt=Math.max(0.02,(f.h||0.6)*Math.min(1,a*1.3)); m.position.set(f.x??0,hgt,f.z??-0.5); m.userData.tick(t,0.6+0.8*(1-Math.min(1,a*1.3))); g.userData.sp.userData.tick(t,V((f.x??0)-(f.w||6)/2+0.3,hgt,f.z??-0.5),V(1.5,2,0),1.5,0.9,a<1?1:0.3); }
        if(f.kind==='rocket'){ if(!g.userData.P) g.userData.P=P0.clone(); const h2=(f.h||6)*a*a; g.userData.r.position.set(g.userData.P.x+Math.sin(t*20)*0.02,g.userData.P.y+h2,g.userData.P.z); g.userData.b.forEach((m,i)=>{ const q=i/10; m.position.set(g.userData.P.x+Math.sin(i*2.1)*0.05,g.userData.P.y+h2*(1-q*0.9),g.userData.P.z+Math.cos(i*1.7)*0.05); m.scale.setScalar(0.5+q*1.2); m.material.opacity=0.55*(1-q); }); } });
      // cutaway
      if(cut){ const hic=u>0.78&&u<0.86?Math.sin((u-0.78)/0.08*Math.PI)*0.06:0; cut.g.position.y=S3CT+hic; const soap=clamp((u-0.3)/0.3), back=clamp((u-0.6)/0.2); cut.inner.color.set(pmixHex('#ffffff','#9be08f',soap*0.8)); cut.water.material.color.set(pmixHex('#8a6a3a','#6fa84a',back*0.6));
        cut.drops.forEach((d,i)=>{ const ph=clamp((u-0.3-i*0.025)/0.08); d.visible=ph>0&&ph<1; const an=Math.PI*(1.15+i*0.07); d.position.set(Math.cos(an)*0.36*(1-ph*0.2),0.25+i*0.04,Math.sin(an)*0.2); }); cut.eyes.forEach(e=>e.scale.setScalar(u>0.78?1.5:1)); }
      // camera: same keys as 2D (zoom z, centre c on the frame) -> distance and look point on the plane of the people
      const ck=stKeys((p.cam||[]).map(q=>({...q,cx:q.c?q.c[0]:0.5,cy:q.c?q.c[1]:0.5})),u); let cx=ck.cx??0.5, cy=ck.cy??0.55; { const nx=(p.cam||[]).find(q=>q.u>u+1e-6), pv=[...(p.cam||[])].reverse().find(q=>q.u<=u+1e-6); if(nx&&pv&&nx.c&&pv.c){ const sp=Math.max(0.001,nx.dur??(nx.u-pv.u)); const r=ease(clamp((u-(nx.u-sp))/sp)); cx=pv.c[0]+(nx.c[0]-pv.c[0])*r; cy=pv.c[1]+(nx.c[1]-pv.c[1])*r; } }
      const z=ck.z||1; const D=(1920*M3)/(2*Math.tan(35/2*Math.PI/180))/z; let sx=0, sy=0; (p.shake||[]).forEach(q=>{ if(u>=q.u0&&u<=q.u1){ sx+=Math.sin(t*70)*0.004*(q.a||4); sy+=Math.cos(t*61)*0.004*(q.a||4); } });
      lastA=A; lastA.__ok=1; if(WORLD&&WORLD.tick) WORLD.tick(t); if(WORLD&&WORLD.dogHead){ const up=p.dogUp!=null&&u>p.dogUp&&u<(p.dogDown??2); WORLD.dogHead.rotation.z=(up?0.55:0)+Math.sin(t*1.3)*0.04; WORLD.dogHead.position.y=0.2+(up?0.08:0); }
      if(p.cam3){ const c3=stKeys(p.cam3.map(k3=>k3.shot&&CAMSHOT[k3.shot]?{...CAMSHOT[k3.shot],...k3}:k3),u); /* presets are filled into each key, so a push from one size to the next stays smooth */
        const a=(c3.a||0)*Math.PI/180, r=c3.r||4, at=c3.on&&A[c3.on]?A[c3.on].clone().add(V(c3.ax||0,c3.ay||0,c3.az||0)):V(c3.ax||0,c3.ay??0.8,c3.az||0); let sx=0, sy=0; (p.shake||[]).forEach(q=>{ if(u>=q.u0&&u<=q.u1){ sx+=Math.sin(t*70)*0.004*(q.a||4); sy+=Math.cos(t*61)*0.004*(q.a||4); } }); cam.position.set(at.x+Math.sin(a)*r+sx,c3.on?at.y+(c3.h??0.2):(c3.h??1.6),at.z+Math.cos(a)*r); cam.lookAt(at.x,at.y+sy,at.z); people.forEach(P=>{ if(P.flat&&P.q.billboard!==false){ const pl=P.flat.pl; pl.rotation.set(0,Math.atan2(cam.position.x-pl.position.x,cam.position.z-pl.position.z),0); if(P.flat.lean) pl.rotateZ(-P.flat.lean); } if(P.flat&&P.flat.fp&&P.flat.fp.m.visible){ const fp=P.flat.fp, pl=P.flat.pl; pl.updateMatrixWorld(true); const c=pl.worldToLocal(cam.position.clone()); const d=fp.d, D=Math.max(0.5,c.z), r=d/D; fp.m.position.set(c.x*r,c.y*r,d); fp.m.scale.setScalar(1-r); } }); return r; }
      if(cut){ const look=cut.g.position.clone().add(V(-0.25,0.42,0)); const D2=3.4/z; cam.position.set(look.x,look.y+0.45,look.z+D2); cam.lookAt(look); return D2; }
      const look=V(X3(cx)+sx,Y3(cy)+sy,0.1); cam.position.set(look.x,look.y+0.35/z,look.z+D); cam.lookAt(look); return D; } }; return R3; };

window.__engine=E; window.__engineReady=true;
