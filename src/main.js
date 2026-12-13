import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import './style.css';

const canvas = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9c9c7);
scene.fog = new THREE.Fog(0xb9c9c7, 22, 78);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 160);
camera.position.set(0, 1.62, 2.6);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

scene.add(new THREE.HemisphereLight(0xdce9ee, 0x6e6047, 1.7));
const sun = new THREE.DirectionalLight(0xffe2b6, 3.0);
sun.position.set(-7, 12, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -22; sun.shadow.camera.right = 22;
sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22;
scene.add(sun);

const mat = (color, roughness=0.9) => new THREE.MeshStandardMaterial({color, roughness});
const wood = mat(0x806247), darkWood = mat(0x49392b), plaster = mat(0xd8d0bd), tatami = mat(0x9e9a6b), soil = mat(0x665b43), stone = mat(0x77776d);
function box(w,h,d, material, x,y,z, cast=true, receive=true){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
  m.position.set(x,y,z); m.castShadow=cast; m.receiveShadow=receive; scene.add(m); return m;
}

// Ground: interior floor and garden
box(8,.18,8, wood, 0,-.12,0);
box(7.7,.035,7.7, tatami, 0,-.015,0,false,true);
box(42,.2,42, soil, 0,-.31,-12,false,true);

// Room frame and walls, leaving a central sliding-door opening on the garden side (-Z)
box(8,2.8,.18, plaster, 0,1.35,4);
box(.18,2.8,8, plaster, -4,1.35,0);
box(.18,2.8,8, plaster, 4,1.35,0);
box(2.7,2.8,.18, plaster, -2.65,1.35,-4);
box(2.7,2.8,.18, plaster, 2.65,1.35,-4);
box(8,.16,.3,darkWood,0,2.82,0);
box(.24,2.8,8,darkWood,-3.88,1.35,0);
box(.24,2.8,8,darkWood,3.88,1.35,0);

// Ceiling beams and trim
for(let z=-3.4;z<=3.5;z+=1.7) box(8,.12,.12,darkWood,0,2.65,z);
for(let x=-3.5;x<=3.5;x+=1.75) box(.12,.12,8,darkWood,x,2.65,0);

// Tatami seams
for(let x=-2;x<=2;x+=2) box(.018,.012,7.55,mat(0x77734f),x,.012,0,false,false);
for(let z=-2.5;z<=2.5;z+=2.5) box(7.55,.012,.018,mat(0x77734f),0,.012,z,false,false);

// Engawa just outside the opening
box(8,.18,1.2,wood,0,-.02,-4.85);
for(let x=-3.6;x<=3.6;x+=1.2) box(.08,.18,.08,darkWood,x,-.03,-5.35);

// Sliding shoji panels, animated sideways
const doorGroup = new THREE.Group();
scene.add(doorGroup);
const paper = new THREE.MeshStandardMaterial({color:0xe7e1d2,roughness:1,transparent:true,opacity:.92});
for(let i=0;i<2;i++){
  const panel = new THREE.Group();
  const x = i===0 ? -1.32 : 1.32;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.55,2.35,.075),darkWood);
  frame.position.set(x,1.18,-4.04); panel.add(frame);
  const insert = new THREE.Mesh(new THREE.BoxGeometry(2.38,2.18,.025),paper);
  insert.position.set(x,1.18,-3.995); panel.add(insert);
  for(let yy=0;yy<5;yy++) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.4,.035,.04),wood);
    rail.position.set(x, .12+yy*.52,-3.96); panel.add(rail);
  }
  for(let xx=-1;xx<=1;xx++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(.035,2.2,.04),wood);
    bar.position.set(x+xx*.75,1.18,-3.96); panel.add(bar);
  }
  doorGroup.add(panel);
}

// Low table, cushions and a few home details
box(1.55,.14,.9,darkWood,0,.37,.45);
for(const [x,z] of [[-.7,.1],[.7,.1],[-.7,.8],[.7,.8]]) box(.42,.12,.42,mat(0x9a7960),x,.08,z);
box(.75,.16,.55,mat(0x8b7658),-2.6,.1,2.6);
box(.12,.42,.12,darkWood,-3.1,.25,2.3);

// Garden stepping stones, grass tufts, trees
for(let i=0;i<9;i++){
  const z=-6.5-i*1.2;
  const s=new THREE.Mesh(new THREE.CylinderGeometry(.42,.48,.12,7),stone);
  s.position.set((i%2===0?-.22:.22),-.08,z); s.rotation.y=i*.4; s.receiveShadow=true; scene.add(s);
}
for(let i=0;i<95;i++){
  const x=(Math.random()-.5)*22, z=-7-Math.random()*23;
  const g=new THREE.Mesh(new THREE.ConeGeometry(.055,.55,3),mat(i%3===0?0x63734a:0x7b8952));
  g.position.set(x,.12,z); g.rotation.z=(Math.random()-.5)*.55; scene.add(g);
}
function tree(x,z,scale=1){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18*scale,.27*scale,2.5*scale,7),wood);
  trunk.position.set(x,1.1*scale,z); trunk.castShadow=true; scene.add(trunk);
  for(let i=0;i<5;i++){
    const crown=new THREE.Mesh(new THREE.IcosahedronGeometry((1.05-i*.08)*scale,1),mat(i%2?0x536b45:0x647a4d));
    crown.position.set(x+(Math.random()-.5)*.8*scale,2.4*scale+(Math.random()-.5)*.8*scale,z+(Math.random()-.5)*.8*scale);
    crown.castShadow=true; crown.receiveShadow=true; scene.add(crown);
  }
}
tree(-7,-12,1.25); tree(7,-15,1.45); tree(-10,-22,1.7); tree(11,-24,1.5);

// A real downloadable Japanese house GLB is loaded as a distant neighboring house.
// The model is CC0 and can be replaced by a locally stored file at /models/japanese-wooden-house.glb.
const modelUrl = 'https://cdn.mint.gg/owned-artifacts/31e82720cffbb0ef436f064b2a321c49c1918b7b71ba76b9d48408585070972c';
const loader = new GLTFLoader();
loader.load(modelUrl, (gltf)=>{
  const house=gltf.scene;
  house.scale.setScalar(4.2);
  house.position.set(8,0,-11);
  house.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  scene.add(house);
  document.querySelector('#toast').textContent='3Dモデルを読み込みました';
}, undefined, (err)=>{
  console.warn('Remote house model could not be loaded. Add a local GLB to public/models/.',err);
  document.querySelector('#toast').textContent='外部モデル未読込：READMEの手順でGLBを追加できます';
});

// Player look + movement
let yaw=0, pitch=0, doorOpen=false, joyX=0, joyY=0;
const player = new THREE.Vector3(0,1.62,2.6);
const keys = new Set();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function updateLook(dx,dy){ yaw-=dx*.004; pitch=clamp(pitch-dy*.003,-1.15,1.15); }
window.addEventListener('keydown',e=>{keys.add(e.key.toLowerCase()); if(e.key==='Shift') keys.add('shift');});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
canvas.addEventListener('click',()=>{if(matchMedia('(pointer:fine)').matches && document.pointerLockElement!==canvas) canvas.requestPointerLock?.();});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas) updateLook(e.movementX,e.movementY);});
let drag=null;
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch' || e.pointerType==='pen'){drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);}});
canvas.addEventListener('pointermove',e=>{if(drag && drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y; if(e.clientX>innerWidth*.35) updateLook(dx,dy); drag.x=e.clientX;drag.y=e.clientY;}});
canvas.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)drag=null;});

const stickZone=document.querySelector('#stick-zone'), knob=document.querySelector('#stick-knob');
let stickPointer=null;
stickZone.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stickZone.setPointerCapture(e.pointerId);moveStick(e);});
stickZone.addEventListener('pointermove',e=>{if(stickPointer===e.pointerId)moveStick(e);});
function moveStick(e){
  const r=stickZone.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy; const len=Math.hypot(dx,dy),max=42;
  if(len>max){dx=dx/len*max;dy=dy/len*max;}
  joyX=dx/max;joyY=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`;
}
function resetStick(){stickPointer=null;joyX=0;joyY=0;knob.style.transform='translate(0,0)';}
stickZone.addEventListener('pointerup',resetStick);stickZone.addEventListener('pointercancel',resetStick);

const doorButton=document.querySelector('#door-button');
doorButton.addEventListener('click',()=>{
  doorOpen=!doorOpen;
  doorGroup.children.forEach((panel,i)=>{panel.position.x=doorOpen?(i===0?-1.3:1.3):(i===0?0:0);});
  doorGroup.children.forEach((panel,i)=>{panel.position.x=doorOpen?(i===0?-1.35:1.35):(i===0?0:0);});
  doorButton.textContent=doorOpen?'引き戸を閉める':'引き戸を開ける';
  showToast(doorOpen?'庭へ出られるようになった':'引き戸を閉めた');
});
function showToast(msg){const t=document.querySelector('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),1800);}
document.querySelector('#look-help').onclick=()=>document.querySelector('#help').classList.add('open');
document.querySelector('#close-help').onclick=()=>document.querySelector('#help').classList.remove('open');

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  const forward=(keys.has('w')||keys.has('arrowup')?-1:0)+(keys.has('s')||keys.has('arrowdown')?1:0)-joyY;
  const side=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+joyX;
  const speed=(keys.has('shift')?4.2:2.6)*dt;
  const f=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const r=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const move=f.multiplyScalar(forward).add(r.multiplyScalar(side));
  if(move.lengthSq()>1)move.normalize();
  const next=player.clone().addScaledVector(move,speed);
  // Simple room bounds; crossing the threshold is permitted only while the shoji is open.
  const nearDoor=Math.abs(next.z+4.15)<.65 && Math.abs(next.x)<2.45;
  if(next.x>-3.55&&next.x<3.55&&next.z>-3.55&&next.z<4.0) player.copy(next);
  else if(doorOpen && next.x>-3.55&&next.x<3.55&&next.z>-28&&next.z<4.0) player.copy(next);
  else if(next.z<-3.55 && !doorOpen) { /* closed door blocks passage */ }
  camera.position.copy(player);
  camera.rotation.order='YXZ'; camera.rotation.y=yaw; camera.rotation.x=pitch;
  const near=Math.abs(player.z+4.1)<1.7 && Math.abs(player.x)<2.8;
  doorButton.style.display=near?'block':'none';
  renderer.render(scene,camera);
}
animate();

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
});
setTimeout(()=>{const l=document.querySelector('#loading');l.style.opacity='0';setTimeout(()=>l.remove(),850);},1100);
