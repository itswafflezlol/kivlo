// Kivlo story-video scene. One global API, fully deterministic:
//   window.__loadPlan(plan) -> {seconds}
//   window.__renderFrame(t) -> renders the scene at time t (seconds)
//   window.__ready        -> true when three.js is loaded
// No clocks, no unseeded randomness: same plan + same t = same pixels.
import * as THREE from 'three';

// ---------- seeded rng ----------
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- renderer ----------
const W=1080,H=1920;
const canvas=document.getElementById('gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setSize(W,H,false);
renderer.setPixelRatio(1);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFShadowMap;

// ---------- faces ----------
// Canvas-drawn expressions, our own art. One texture per expression per avatar.
function faceCanvas(skin,draw){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.fillStyle=skin;x.fillRect(0,0,256,256);draw(x);return c;
}
const eye=(x,cx,cy,rw,rh)=>{x.fillStyle='#fff';x.beginPath();x.ellipse(cx,cy,rw,rh,0,0,7);x.fill();
  x.fillStyle='#1a1a1a';x.beginPath();x.ellipse(cx,cy+rh*.2,rw*.4,rh*.55,0,0,7);x.fill()};
const shutEye=(x,cx,cy)=>{x.strokeStyle='#1a1a1a';x.lineWidth=10;x.lineCap='round';
  x.beginPath();x.arc(cx,cy,26,Math.PI*.15,Math.PI*.85);x.stroke()};
const mouth=(x,cy,w,h,fill='#7a2d1f')=>{x.fillStyle=fill;x.beginPath();x.ellipse(128,cy,w,h,0,0,7);x.fill()};
const smile=(x,cy,w)=>{x.strokeStyle='#1a1a1a';x.lineWidth=9;x.lineCap='round';
  x.beginPath();x.arc(128,cy,w,Math.PI*.15,Math.PI*.85);x.stroke()};
const brow=(x,cx,ang)=>{x.strokeStyle='#1a1a1a';x.lineWidth=9;x.lineCap='round';
  x.beginPath();x.moveTo(cx-32,84+ang);x.lineTo(cx+32,84-ang);x.stroke()};

const FACES={
  neutral:x=>{eye(x,88,110,22,30);eye(x,168,110,22,30);smile(x,150,42)},
  happy:  x=>{shutEye(x,88,120);shutEye(x,168,120);smile(x,140,52)},
  joy:    x=>{shutEye(x,88,118);shutEye(x,168,118);mouth(x,168,44,30)},
  shock:  x=>{eye(x,88,110,28,36);eye(x,168,110,28,36);mouth(x,175,26,32)},
  angry:  x=>{brow(x,88,14);brow(x,168,-14);eye(x,88,120,20,24);eye(x,168,120,20,24);
              x.strokeStyle='#1a1a1a';x.lineWidth=9;x.lineCap='round';
              x.beginPath();x.arc(128,195,30,Math.PI*1.15,Math.PI*1.85);x.stroke()},
  worried:x=>{brow(x,88,-12);brow(x,168,12);eye(x,88,120,20,26);eye(x,168,120,26);
              x.strokeStyle='#1a1a1a';x.lineWidth=8;x.lineCap='round';
              x.beginPath();x.moveTo(96,180);x.quadraticCurveTo(128,168,160,180);x.stroke()},
  talk:   x=>{eye(x,88,110,22,30);eye(x,168,110,22,30);mouth(x,175,30,26)},
  talk2:  x=>{eye(x,88,110,22,30);eye(x,168,110,22,30);mouth(x,178,18,14)},
  sad:    x=>{brow(x,88,-12);brow(x,168,12);eye(x,88,120,20,26);eye(x,168,120,20,26);
              x.strokeStyle='#1a1a1a';x.lineWidth=8;x.lineCap='round';
              x.beginPath();x.arc(128,205,26,Math.PI*1.2,Math.PI*1.8);x.stroke()},
};

// ---------- avatar rig (R6-style blocky, all procedural geometry) ----------
// Units are "studs". Character ~5.2 studs tall.
function box(w,h,d,color,opts={}){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),
    new THREE.MeshToonMaterial?new THREE.MeshStandardMaterial({color,roughness:.85,metalness:0,...opts})
                             :new THREE.MeshStandardMaterial({color,...opts}));
  // inverted-hull outline
  const hull=new THREE.Mesh(m.geometry,new THREE.MeshBasicMaterial({color:0x111111,side:THREE.BackSide}));
  hull.scale.setScalar(1.045);m.add(hull);
  m.castShadow=true;
  return m;
}
function makeAvatar(cfg,seed){
  const rnd=mulberry32(seed);
  const skin=cfg.skin||'#c68642',shirt=cfg.shirt||'#e0e0e0',pants=cfg.pants||'#3d5a80',shoes=cfg.shoes||'#222';
  const s=cfg.height||1;
  const root=new THREE.Group();
  const legL=new THREE.Group(),legR=new THREE.Group();
  legL.position.set(-.55,1.6,0);legR.position.set(.55,1.6,0);
  const legLm=box(1,1.6,1,pants);legLm.position.y=-.8;legL.add(legLm);
  const legRm=box(1,1.6,1,pants);legRm.position.y=-.8;legR.add(legRm);
  const shoeL=box(1.05,.3,1.15,shoes);shoeL.position.set(0,-1.45,.05);legL.add(shoeL);
  const shoeR=box(1.05,.3,1.15,shoes);shoeR.position.set(0,-1.45,.05);legR.add(shoeR);
  const torso=box(2,2,1,shirt);torso.position.y=2.6;
  const armL=new THREE.Group(),armR=new THREE.Group();
  armL.position.set(-1.55,3.45,0);armR.position.set(1.55,3.45,0);
  const armLm=box(.9,1.95,.9,skin);armLm.position.y=-.9;armL.add(armLm);
  const armRm=box(.9,1.95,.9,skin);armRm.position.y=-.9;armR.add(armRm);
  // sleeves = shirt-colored caps on upper arms
  const slvL=box(.95,.7,.95,shirt);slvL.position.y=-.3;armL.add(slvL);
  const slvR=box(.95,.7,.95,shirt);slvR.position.y=-.3;armR.add(slvR);
  const head=new THREE.Group();head.position.y=4.35;
  const faceTex={};
  const headMats=[skin,skin,skin,skin,null,skin].map((c,i)=>{
    if(i===4){ // front face
      const cvs=faceCanvas(skin,FACES.neutral);
      const tex=new THREE.CanvasTexture(cvs);tex.colorSpace=THREE.SRGBColorSpace;faceTex.tex=tex;faceTex.canvas=cvs;
      return new THREE.MeshStandardMaterial({map:tex,roughness:.85});
    }
    return new THREE.MeshStandardMaterial({color:c,roughness:.85});
  });
  const headM=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.5,1.5),headMats);
  headM.castShadow=true;
  const hHull=new THREE.Mesh(headM.geometry,new THREE.MeshBasicMaterial({color:0x111111,side:THREE.BackSide}));
  hHull.scale.setScalar(1.045);headM.add(hHull);
  head.add(headM);
  let hairM=null;
  if(cfg.hair&&cfg.hair!=='none'){
    hairM=box(1.6,.4,1.6,cfg.hair);hairM.position.y=.98;head.add(hairM);
    const bangs=box(1.6,.3,.22,cfg.hair);bangs.position.set(0,.63,.83);head.add(bangs);
  }
  root.add(legL,legR,torso,armL,armR,head);
  root.scale.setScalar(s);
  const rig={root,legL,legR,torso,armL,armR,head,headM,faceTex,cfg,seed:rnd()*1e6,
    setFace(name){const f=FACES[name]||FACES.neutral;
      const c=faceTex.canvas,x=c.getContext('2d');
      x.fillStyle=skin;x.fillRect(0,0,256,256);f(x);faceTex.tex.needsUpdate=true;
      rig._face=name;
    },
    reset(){
      legL.rotation.set(0,0,0);legR.rotation.set(0,0,0);
      armL.rotation.set(0,0,0);armR.rotation.set(0,0,0);
      head.rotation.set(0,0,0);torso.rotation.set(0,0,0);
      root.rotation.x=0;root.rotation.z=0;
    }};
  rig.setFace('neutral');
  return rig;
}

// ---------- animation pose library (our own, procedural) ----------
// Each returns limb angles; applied every frame from pure functions of local time.
const ANIMS={
  idle(rig,t){const b=Math.sin(t*2.2);
    rig.armL.rotation.x=b*.07;rig.armR.rotation.x=-b*.07;
    rig.head.rotation.y=Math.sin(t*.7+rig.seed)*.08;
    rig.torso.position.y=2.6+b*.02},
  talk(rig,t){const b=Math.sin(t*9);
    rig.head.rotation.x=b*.06;rig.head.rotation.y=Math.sin(t*1.3)*.12;
    rig.armL.rotation.x=Math.sin(t*2.2)*.07;rig.armR.rotation.x=-.15-b*.05},
  walk(rig,t){const p=Math.sin(t*7);
    rig.legL.rotation.x=p*.75;rig.legR.rotation.x=-p*.75;
    rig.armL.rotation.x=-p*.6;rig.armR.rotation.x=p*.6;
    rig.torso.rotation.x=.06},
  run(rig,t){const p=Math.sin(t*11);
    rig.legL.rotation.x=p*1.1;rig.legR.rotation.x=-p*1.1;
    rig.armL.rotation.x=-p*.95;rig.armR.rotation.x=p*.95;
    rig.torso.rotation.x=.14},
  wave(rig,t){rig.armR.rotation.z=-2.45;rig.armR.rotation.x=0;
    rig.armR.rotation.y=Math.sin(t*8)*.28;
    rig.armL.rotation.x=Math.sin(t*2.2)*.07;rig.head.rotation.y=Math.sin(t*1.2)*.1},
  point(rig,t){rig.armR.rotation.x=-1.5;rig.armR.rotation.z=-.1;
    rig.armL.rotation.x=Math.sin(t*2.2)*.07;rig.head.rotation.y=Math.sin(t*1.1)*.06},
  shock(rig,t){rig.armL.rotation.z=2.6;rig.armR.rotation.z=-2.6;
    rig.armL.rotation.x=-.3;rig.armR.rotation.x=-.3;
    rig.head.rotation.x=-.12},
  laugh(rig,t){rig.head.rotation.x=-.18+Math.sin(t*10)*.05;
    rig.armL.rotation.x=-.3;rig.armR.rotation.x=-.3;
    rig.torso.rotation.x=-.05+Math.sin(t*10)*.02},
  sit(rig,t){rig.legL.rotation.x=-1.5;rig.legR.rotation.x=-1.5;
    rig.armL.rotation.x=-.4;rig.armR.rotation.x=-.4},
};
const lerp=(a,b,k)=>a+(b-a)*k;
const clamp01=v=>Math.max(0,Math.min(1,v));
const ease=k=>k*k*(3-2*k);

// ---------- sets (procedural, no assets) ----------
function makeSet(name){
  const g=new THREE.Group();
  const ground=(c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(400,400),
    new THREE.MeshStandardMaterial({color:c,roughness:1}));
    m.rotation.x=-Math.PI/2;m.receiveShadow=true;g.add(m)};
  const flat=(w,h,d,c,x,y,z)=>{const m=box(w,h,d,c);m.castShadow=false;m.receiveShadow=true;
    m.position.set(x,y,z);g.add(m);return m};
  if(name==='hall'){
    ground(0xcdb894);
    flat(60,16,1,0x8f7f66,0,8,-14);            // back wall
    for(let i=0;i<8;i++)flat(3.4,7,1.2,0x5b7fb8,-14+i*4,3.5,-13); // lockers
    flat(24,1,6,0x9c8468,-6,.9,-8);            // table
    flat(24,1,6,0x9c8468,-6,2.4,-8);
    g.userData.sky=0x3a4148;g.userData.fog=[0x3a4148,30,90];
  }else{ // 'street' default: grass, sidewalk, school block, sky pieces
    ground(0x69b34c);
    flat(14,0.4,60,0x9aa0a6,0,.2,-6);          // sidewalk
    flat(26,9,8,0xd8c49a,0,4.5,-22);           // school block
    flat(28,1.6,9,0x8a5a3a,0,9.6,-22);         // roof
    flat(4,5.5,.8,0x5a3d28,0,2.75,-17.8);      // door
    for(const wx of[-8,-3.5,3.5,8])flat(3,3,.6,0xbfe8ff,wx,5.4,-17.9); // windows
    for(const tx of[-16,16]){
      const tr=new THREE.Mesh(new THREE.CylinderGeometry(.5,.7,4,8),
        new THREE.MeshStandardMaterial({color:0x6b4a2e,roughness:1}));
      tr.position.set(tx,2,-10);tr.castShadow=true;g.add(tr);
      flat(4.5,3.5,4.5,0x3f8f3f,tx,5.5,-10);
    }
    g.userData.sky=0x9fd4ff;g.userData.fog=[0x9fd4ff,60,190];
    // soft blocky clouds
    for(let i=0;i<5;i++)flat(4+i%3*2,1.2,2,0xffffff,-30+i*15,16+i*2,-60-i*10);
  }
  return g;
}

// ---------- camera ----------
const cam=new THREE.PerspectiveCamera(30,W/H,.1,400);
// caption strip drawn inside the GL canvas (no DOM compositing): a canvas
// texture on a quad pinned in front of the camera
const capCanvas=document.createElement('canvas');capCanvas.width=1080;capCanvas.height=280;
const capCtx=capCanvas.getContext('2d');
const capTex=new THREE.CanvasTexture(capCanvas);capTex.colorSpace=THREE.SRGBColorSpace;
const CAP_D=2;const capH=2*CAP_D*Math.tan(THREE.MathUtils.degToRad(15))*(280/1080)*(1920/280);
{
  const visH=2*CAP_D*Math.tan(THREE.MathUtils.degToRad(15));
  const visW=visH*(W/H);
  const quadH=visH*(280/1920);
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(visW*(1080/1080),quadH),
    new THREE.MeshBasicMaterial({map:capTex,transparent:true,depthTest:false}));
  quad.renderOrder=999;
  quad.position.set(0,-visH/2+quadH/2+visH*0.1,-CAP_D);
  cam.add(quad);
}
function drawCaption(word){
  capCtx.clearRect(0,0,1080,280);
  if(!word){capTex.needsUpdate=true;return}
  capCtx.font='900 110px "Arial Black",Arial,sans-serif';
  capCtx.textAlign='center';capCtx.textBaseline='middle';
  capCtx.lineWidth=14;capCtx.strokeStyle='#111';
  capCtx.strokeText(word,540,150);
  capCtx.fillStyle='#fff';capCtx.fillText(word,540,150);
  capTex.needsUpdate=true;
}
const SIZES={wide:17,mid:13,medium:11,close:6.5};
const HEIGHTS={ground:.8,chest:2.6,face:4.0,high:7.0,top:13};

// ---------- plan interpreter ----------
let state=null;
let lastWord=null;

const wordT=(beat,w)=>{ // "w3" -> seconds within beat
  if(typeof w==='number')return w;
  const i=parseInt(String(w).slice(1),10);
  return beat.words&&beat.words[i]?beat.words[i].t:0;
};

// Build per-actor evaluators for a beat.
function buildActor(beat,name){
  const start=beat.place[name]||[0,0,0]; // [x, y(ground), yawDeg]
  const evs=(beat.do||[]).filter(e=>e.who===name)
    .map(e=>({...e,at:wordT(beat,e.at??0),dur:e.dur??.6}))
    .sort((a,b)=>a.at-b.at);
  return function evalActor(local){
    let x=start[0],z=start[1],yaw=(start[2]||0)*Math.PI/180;
    let pose='idle',poseT=local,face='neutral',sinkY=0,fallK=0,getup=0;
    let curAnim=null,animStart=0,moveTo=null,moveDur=0,moveStart=0,from=[x,z];
    for(const e of evs){
      if(e.at>local)break;
      switch(e.do){
        case 'walk':case 'run':{
          from=[x,z];moveTo=e.to||[x,z];moveDur=e.dur||1;moveStart=e.at;
          curAnim=e.do;animStart=e.at;
          const dx=moveTo[0]-from[0],dz=moveTo[1]-from[1];
          if(dx||dz)yaw=Math.atan2(dx,dz);
          // completion handled below
          const k=clamp01((local-e.at)/moveDur);
          if(k>=1){x=moveTo[0];z=moveTo[1];pose='idle';poseT=local-e.at-moveDur;curAnim=null}
          else{pose=e.do;poseT=local-e.at}
          break}
        case 'face':face=e.face||'neutral';break;
        case 'fall':{const k=clamp01((local-e.at)/(e.dur||.45));fallK=ease(k);break}
        case 'sink':{const k=clamp01((local-e.at)/(e.dur||.8));sinkY=-4.6*ease(k);break}
        case 'get_up':{const k=clamp01((local-e.at)/(e.dur||.6));fallK=1-ease(k);break}
        default:{ // named pose: wave, point, shock, sit, laugh, talk...
          if(ANIMS[e.do]){curAnim=e.do;animStart=e.at;pose=e.do;poseT=local-e.at;
            if(e.dur&&local>e.at+e.dur){curAnim=null;pose='idle';poseT=local-e.at-e.dur}}
          break}
      }
    }
    if(moveTo){
      const k=clamp01((local-moveStart)/moveDur);
      if(k<1){x=lerp(from[0],moveTo[0],ease(k));z=lerp(from[1],moveTo[1],ease(k));}
    }
    return {x,z,yaw,pose,poseT,face,sinkY,fallK};
  };
}

function applyPlan(t){
  const {plan,actors,beatEvs}=state;
  // find active beat
  let beat=beatEvs[0];
  for(const b of beatEvs)if(t>=b.t0)beat=b;
  const local=t-beat.t0;
  // set swap
  const setName=beat.set||'street';
  if(state.curSet!==setName){
    state.scene.remove(state.set);state.set=state.sets[setName];state.scene.add(state.set);
    state.scene.background=new THREE.Color(state.set.userData.sky);
    const f=state.set.userData.fog;state.scene.fog=new THREE.Fog(f[0],f[1],f[2]);
    state.curSet=setName;
  }
  // actors
  for(const name in beat.evals){
    const ev=beat.evals[name](local);
    const rig=actors[name];if(!rig)continue;
    rig.reset();
    rig.root.position.set(ev.x,ev.sinkY+(ev.fallK?-.0:0),ev.z);
    rig.root.rotation.set(ev.fallK*-Math.PI/2*0 +0,ev.yaw,0);
    // fall pivots around feet: rotate x and drop
    if(ev.fallK>0){rig.root.rotation.x=ev.fallK*1.35;rig.root.position.y+=ev.fallK*.4}
    const anim=ANIMS[ev.pose]||ANIMS.idle;
    anim(rig,ev.poseT);
    if(rig._face!==ev.face)rig.setFace(ev.face);
    rig.root.visible=ev.sinkY>-4.5;
  }
  // camera: latest shot <= local
  let shot=null;
  for(const s of (beat.shots||[]))if(wordT(beat,s.at??0)<=local)shot=s;
  const on=shot&&shot.on?shot.on:Object.keys(beat.evals)[0];
  const target=actors[on];
  if(target){
    const p=target.root.position;
    const size=SIZES[shot&&shot.size]||SIZES.mid;
    const h=HEIGHTS[shot&&shot.height]||HEIGHTS.chest;
    // az is relative to the subject's facing: 0 = dead in front, positive
    // swings the camera toward the subject's left.
    const az=((shot&&shot.az)||0)*Math.PI/180;
    const caz=target.root.rotation.y+az;
    const ux=Math.sin(caz),uz=Math.cos(caz);
    cam.position.set(p.x+ux*size,h,p.z+uz*size);
    const lookY=p.y+(shot&&shot.height==='face'?4.0:2.4);
    cam.lookAt(p.x,lookY,p.z);
  }
  // caption: latest word <= local
  const words=(beat.words||[]).filter(w=>w.t<=local);
  const w=words.length?words[words.length-1].w:'';
  if(w!==lastWord){
    lastWord=w;
    drawCaption(w);
  }
}

window.__loadPlan=(plan)=>{
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x9fd4ff);
  const hemi=new THREE.HemisphereLight(0xdfefff,0x4a5a3a,.95);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff2d8,1.6);
  sun.position.set(14,22,10);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.camera.left=-30;sun.shadow.camera.right=30;
  sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;
  sun.shadow.camera.far=80;sun.shadow.bias=-.0005;
  scene.add(sun);
  scene.add(cam); // camera carries the caption quad
  if(plan.lighting&&plan.lighting.shadows===false){sun.castShadow=false;renderer.shadowMap.enabled=false}
  const sets={};
  const setNames=new Set(plan.beats.map(b=>b.set||'street'));
  for(const n of setNames)sets[n]=makeSet(n);
  const actors={};
  let i=0;
  for(const name in plan.cast){actors[name]=makeAvatar(plan.cast[name],(plan.seed||1)+i*7919);scene.add(actors[name].root);i++}
  // timeline: beats lay end to end unless explicit at/until
  let t0=0;const beatEvs=[];
  for(const b of plan.beats){
    const start=b.at??t0;
    const dur=b.until!==undefined?b.until-start:(b.dur??((b.words&&b.words.length?b.words[b.words.length-1].t+0.6:3)));
    const evals={};for(const n in (b.place||{}))evals[n]=buildActor(b,n);
    beatEvs.push({...b,t0:start,t1:start+dur,evals});
    t0=start+dur;
  }
  const first=beatEvs[0];const firstSet=first.set||'street';
  state={plan,scene,actors,sets,beatEvs,curSet:null,
    set:sets[firstSet],seconds:beatEvs[beatEvs.length-1].t1};
  return{seconds:state.seconds};
};

window.__renderFrame=(t)=>{applyPlan(t);renderer.render(state.scene,cam)};

// ---------- in-browser H.264 encode (WebCodecs) ----------
// The GL render is cheap; shipping raw frames is not. Encode in the browser
// and POST Annex-B chunks to the worker's local server.
let enc=null,encFrame=0,chunkSeq=0;
window.__startVideo=async(fps,bitrate)=>{
  if(typeof VideoEncoder==='undefined')return{ok:false,why:'no VideoEncoder'};
  const cfg={codec:'avc1.420034',width:W,height:H,bitrate:bitrate||8000000,
    framerate:fps,avc:{format:'annexb'},latencyMode:'quality'};
  const sup=await VideoEncoder.isConfigSupported(cfg);
  if(!sup.supported)return{ok:false,why:'codec unsupported'};
  encFrame=0;
  enc=new VideoEncoder({
    output:chunk=>{
      const buf=new Uint8Array(chunk.byteLength);
      chunk.copyTo(buf);
      fetch('/chunk?n='+(chunkSeq++),{method:'POST',body:buf}).catch(()=>{});
    },
    error:e=>{console.error('encoder',e)}
  });
  enc.configure(cfg);
  return{ok:true};
};
window.__pushFrame=(t)=>{
  applyPlan(t);renderer.render(state.scene,cam);
  const frame=new VideoFrame(canvas,{timestamp:Math.round(t*1e6)});
  enc.encode(frame,{keyFrame:encFrame%90===0});
  frame.close();encFrame++;
  return enc.encodeQueueSize;
};
window.__queueSize=()=>enc?enc.encodeQueueSize:0;
window.__finishVideo=async()=>{await enc.flush();enc.close();return{frames:encFrame}};
window.__ready=true;
