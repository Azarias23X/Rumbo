// Personajes 3D (modelados con formas simples). ?p=aldo&l=<capa> · ?p=golem|treant|rey|barco
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const Q=new URLSearchParams(location.search),P=Q.get('p'),LAYER=Q.get('l');
const E=THREE.MathUtils.degToRad(P==='aldo'?12:24);
const aldo=P==='aldo';
// Encuadre en unidades del dibujo: x,y = esquina superior izquierda (el piso está en y=0)
const BOX=aldo?{x:-40,y:-92,w:80,h:100,s:8}:{golem:{x:-40,y:-66,w:80,h:76,s:8},treant:{x:-40,y:-70,w:80,h:80,s:8},rey:{x:-30,y:-62,w:60,h:70,s:8},barco:{x:-22,y:-38,w:44,h:46,s:8}}[P];
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(BOX.w*BOX.s,BOX.h*BOX.s);document.body.appendChild(R.domElement);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-BOX.w/2,BOX.w/2,BOX.h/2,-BOX.h/2,1,2000);
const cx=BOX.x+BOX.w/2,cy=-(BOX.y+BOX.h/2)/Math.cos(E);
cam.position.set(cx,cy+600*Math.sin(E),600*Math.cos(E));cam.lookAt(cx,cy,0);
sc.add(new THREE.HemisphereLight(0xfff6ea,0x6a6a8a,1.6));
const sun=new THREE.DirectionalLight(0xfff0d8,1.9);sun.position.set(-90,160,140);sc.add(sun);
const rim=new THREE.DirectionalLight(0x9ecbff,.7);rim.position.set(120,60,-60);sc.add(rim);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-60,right:60,top:90,bottom:-30,near:1,far:600});sun.shadow.bias=-.001;sun.shadow.normalBias=.5;

let target=sc; // dónde se agregan las piezas
const mats={};const M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]||(mats[k]=new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:0,...o}))};
function add(g,c,p=[0,0,0],r=[0,0,0],s=[1,1,1],o={}){const m=new THREE.Mesh(g,M(c,o));m.position.set(...p);m.rotation.set(...r);m.scale.set(...s);m.castShadow=m.receiveShadow=true;target.add(m);return m}
const ball=(r,c,p,s,o,w=24,h=18)=>add(new THREE.SphereGeometry(r,w,h),c,p,[0,0,0],s,o);
const box=(w,h,d,c,p,r,rad=1.2,o)=>add(new RoundedBoxGeometry(w,h,d,3,rad),c,p,r,[1,1,1],o);
const cyl=(a,b,h,c,p,r,n=18,o)=>add(new THREE.CylinderGeometry(a,b,h,n),c,p,r,[1,1,1],o);
const cone=(rad,h,c,p,r,n=16,o)=>add(new THREE.ConeGeometry(rad,h,n),c,p,r,[1,1,1],o);
const torus=(R_,t,c,p,r,arc=Math.PI*2,o)=>add(new THREE.TorusGeometry(R_,t,10,28,arc),c,p,r,[1,1,1],o);
const limb=(a,b,rad,c,o)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const m=add(new THREE.CapsuleGeometry(rad,d.length(),6,12),c,A.clone().add(B).multiplyScalar(.5).toArray(),[0,0,0],[1,1,1],o);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m};

/* ---------- Aldo (altura en unidades del dibujo original) ---------- */
const HY=48,HR=12.2; // centro y radio de la cabeza
const SKIN=0xf6c294,HAIR=0x5a3416,TUN=0x3f9a5a,TUND=0x2c7342,LEA=0x8a5a2e,DARK=0x3a2410,GOLD=0xf0c04a;
function body(){
 for(const s of[-1,1]){cyl(3.1,3.4,11,0x6b4a2a,[s*4.6,11,0]);box(8,5.6,11,0x2c1a0c,[s*4.8,2.8,1.6],[0,s*.1,0],2.2);cyl(4,4,2.6,LEA,[s*4.6,6.6,0])}
 cyl(8.4,11.2,21,TUN,[0,25,0],[0,0,0],20);cyl(11.3,11.6,2.4,TUND,[0,15.6,0],[0,0,0],20);
 cyl(10.1,10.3,3.6,DARK,[0,21,0],[0,0,0],20);box(5,4.8,2,GOLD,[0,21,10.4],[0,0,0],.8,{metalness:.35,roughness:.45});
 limb([-7.6,35,8],[7.6,20,11],1.1,LEA);box(8,8,5,LEA,[9.6,18,8],[0,.3,0],2);box(8.4,3,5.4,0x6b4115,[9.6,21,8],[0,.3,0],1.2);
 // mochila y manta
 box(17,17,9,0x9a6a3a,[0,27,-11],[0,0,0],3);cyl(3.4,3.4,15,0xd2ac74,[0,34,-11],[0,0,Math.PI/2]);
 for(const s of[-1,1]){limb([s*9,33,0],[s*14.2,24,2.4],3.1,TUND);ball(3.2,SKIN,[s*14.8,20.6,3])}
 cyl(6.6,8.4,3.8,0xe8723c,[0,36.6,.6]);cone(4,7,0xe8723c,[1.5,33,8.4],[Math.PI-.25,0,0],4);
 ball(HR,SKIN,[0,HY,0],[1,.97,.96],{},36,26);
 for(const s of[-1,1])ball(2.6,0xeab083,[s*11.8,HY-1,0],[.7,1.1,.8]);
 // pelo
 add(new THREE.SphereGeometry(HR+.7,30,20,0,Math.PI*2,0,Math.PI*.36),HAIR,[0,HY+.3,-.6]);
 add(new THREE.SphereGeometry(HR+.6,30,20,Math.PI*.95,Math.PI*1.1,Math.PI*.2,Math.PI*.3),HAIR,[0,HY,-.4]);
 for(const[x,y,a] of[[-7.6,54.6,.7],[-3,55.8,.3],[2,55.6,-.45]])ball(3,HAIR,[x,y,8.2],[1.5,.6,.7],{}).rotation.z=a;
 ball(1.35,0xe9a67a,[0,HY-1.6,HR-.4],[1,.9,1.1]);
 for(const s of[-1,1])ball(2.3,0xff9a92,[s*7.4,HY-3.2,8.9],[1,.72,.45],{transparent:true,opacity:.75}).rotation.y=s*.55;
}
// punto sobre la cara (para ojos, cejas y boca)
const onFace=(x,y,lift=0)=>{const dy=(y-HY)/.97,z=Math.sqrt(Math.max(0,HR*HR-x*x-dy*dy))*.96+lift;return[x,y,z]};
const face={
 eyes(){for(const s of[-1,1]){ball(2,0x2a1608,onFace(s*4.3,HY+1,-.25),[1,1.28,.6]);ball(.72,0xffffff,onFace(s*4.3+.75,HY+2,1.05),[1,1,.6],{emissive:0xffffff,emissiveIntensity:.6})}},
 eyesc(){for(const s of[-1,1])torus(2.1,.55,0x2a1608,onFace(s*4.3,HY+1.6,.25),[0,s*.35,Math.PI],Math.PI)},
 brows(){for(const s of[-1,1])limb(onFace(s*2.6,HY+4.9,.3),onFace(s*6.4,HY+4.6,.3),.55,0x4a2c12)},
 browsi(){limb(onFace(-2.4,HY+4.4,.3),onFace(-6.6,HY+6.2,.3),.6,0x4a2c12);limb(onFace(2.4,HY+5.6,.3),onFace(6.6,HY+3.8,.3),.6,0x4a2c12)},
 smile(){torus(3.3,.62,0x8a3a26,onFace(0,HY-3.6,.2),[-.3,0,Math.PI*1.13],Math.PI*.74)},
 frown(){torus(3,.62,0x8a3a26,onFace(0,HY-7.6,.5),[-.4,0,Math.PI*.2],Math.PI*.6)},
 smirk(){limb(onFace(-2.6,HY-5.6,.35),onFace(.6,HY-6.1,.35),.6,0x8a3a26);limb(onFace(.6,HY-6.1,.35),onFace(3.4,HY-4.6,.35),.6,0x8a3a26)},
 open(){ball(2.6,0x6a1f18,onFace(0,HY-5.4,-.1),[1.15,1,.4]);ball(1.5,0xf07a6a,onFace(0,HY-6.5,.6),[1.2,.6,.4])}
};
const hats={
 base(){cyl(17,17,1.7,0xb87c3c,[0,58.2,0],[-.06,0,0],30);cyl(9,11,10,0xc58a45,[0,63.4,-.4],[0,0,0],22);ball(9,0xc58a45,[0,68,-.4],[1,.45,1]);cyl(11.2,11.4,2.8,0xb3261e,[0,60.3,-.3],[0,0,0],26);
  const f=ball(4,0xf07a35,[13,69,1],[2.3,.62,.3]);f.rotation.z=.62;const g=ball(2.4,0xffa85a,[14.5,70.6,2.2],[2.2,.55,.3]);g.rotation.z=.62},
 tricorn(){cyl(16,13,3.4,0x2c2a35,[0,58.6,0],[0,Math.PI,0],3);torus(14.8,.55,GOLD,[0,60.4,0],[Math.PI/2,0,Math.PI/2],Math.PI*2,{metalness:.4}).geometry=new THREE.TorusGeometry(14.8,.55,8,3);cyl(8,10,7,0x3a3745,[0,63.4,0]);ball(8,0x3a3745,[0,66.6,0],[1,.45,1]);ball(2,GOLD,[0,62.6,10.2],[1,1,.6],{metalness:.4})},
 wizard(){cyl(16,16,1.5,0x4b2c82,[0,58.2,0],[0,0,0],30);cone(10.4,24,0x6a40b8,[0,70.5,0],[0,0,-.1],22);cone(3.6,8,0x6a40b8,[3.4,83,0],[0,0,-.75],14);for(const[x,y,z,r] of[[-3,64,8.6,1.6],[3.4,72,5.6,1.1],[6,65,7.4,.9]])ball(r,0xffe38a,[x,y,z],[1,1,.5],{emissive:0xffc53a,emissiveIntensity:.6})},
 laurel(){torus(11.4,.7,0xc9962e,[0,57.6,0],[Math.PI/2+.12,0,0],Math.PI*2,{metalness:.35});for(let i=0;i<13;i++){const a=-1.45+i*.242;for(const d of[-1,1]){const l=ball(1.6,GOLD,[Math.sin(a)*11.7,57.8+d*1.3+Math.cos(a)*.2,Math.cos(a)*11.7],[1.5,.7,.5],{metalness:.35,roughness:.5});l.rotation.set(0,a,d*.6)}}}
};
const extra={
 goggles(){box(24,3.2,1.8,0x5a3a1a,[0,HY+6,9.4],[-.3,0,0],.7);for(const s of[-1,1]){torus(3.9,1,0xc98a2b,[s*4.5,HY+1,12.6],[0,s*.22,0],Math.PI*2,{metalness:.4,roughness:.45});ball(3.6,0x9be4ff,[s*4.5,HY+1,12.2],[1,1,.2],{transparent:true,opacity:.38})}},
 staff(){limb([17.5,3,6],[17.5,60,4],1.4,0x6b4115);torus(4,1,0x8a5a2e,[17.5,64.6,4],[0,0,0]);ball(4,0x7fe0ff,[17.5,64.6,4],[1,1,1],{emissive:0x2fb4e0,emissiveIntensity:.75});ball(3.4,SKIN,[17,21,5.4])},
 lantern(){torus(2.6,.55,0x6b4115,[17,19,6],[0,0,0]);cyl(5,5,1.8,0x6b4115,[17,15.6,6]);cyl(4,4,8.4,0xffd45e,[17,10.6,6],[0,0,0],10,{emissive:0xffa800,emissiveIntensity:.8});cyl(5,5.2,1.8,0x6b4115,[17,5.6,6]);for(const[dx,dz] of[[-3.9,2],[3.9,2],[0,-4]])cyl(.5,.5,9,0x6b4115,[17+dx,10.6,6+dz])},
 gem(){add(new THREE.OctahedronGeometry(3),0x7fe0ff,[0,31.6,11.4],[0,0,0],[1,1.3,.6],{emissive:0x2fa0d0,emissiveIntensity:.5,flatShading:true});torus(7.6,.45,GOLD,[0,35.4,6],[1.05,0,0],Math.PI*2,{metalness:.4})},
 sun(){ball(2.6,GOLD,[0,31.6,11.4],[1,1,.55],{emissive:0xd08a00,emissiveIntensity:.5});for(let i=0;i<8;i++){const a=i*Math.PI/4;cone(.8,2.4,GOLD,[Math.cos(a)*3.8,31.6+Math.sin(a)*3.8,11.4],[0,0,a-Math.PI/2],6,{emissive:0xb07000,emissiveIntensity:.4})}torus(7.6,.45,GOLD,[0,35.4,6],[1.05,0,0],Math.PI*2,{metalness:.4})}
};
const capes={capa:[0xa8431f,GOLD],capaRoja:[0xb3261e,GOLD],capaReal:[0x6a2c91,GOLD]};
function cape([c,t]){const prof=[[8.5,37],[12,28],[15.5,16],[18,4]].map(a=>new THREE.Vector2(...a));
 add(new THREE.LatheGeometry(prof,28,Math.PI*.5,Math.PI),c,[0,0,-2],[0,0,0],[1,1,.8],{side:THREE.DoubleSide});torus(18,.8,t,[0,4,-2],[Math.PI/2,0,Math.PI],Math.PI).scale.set(1,.8,1)}

/* ---------- jefes y barco ---------- */
function rock(r,c,p,s=[1,1,1],seed=1){const g=new THREE.IcosahedronGeometry(r,1),a=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const n=1+Math.sin(v.x*1.7+seed)*Math.cos(v.y*1.3+seed*2)*Math.sin(v.z*1.9+seed)*.22;v.multiplyScalar(n);a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return add(g,c,p,[0,seed,0],s,{flatShading:true,roughness:1})}
const shadowDisc=(rx)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(rx,40),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28,depthWrite:false}));m.rotation.x=-Math.PI/2;m.scale.set(1,.55,1);m.position.y=.2;sc.add(m)};
const glow={emissive:0xff6a00,emissiveIntensity:1.1};
const bosses={
 golem(){const A=0xcaa46a,B=0xb38a52,C=0xdcbb82;shadowDisc(28);
  for(const s of[-1,1]){rock(7,B,[s*9,6,2],[1,1,1.1],s*3);rock(5.6,A,[s*8.4,14,0],[1,1.2,1],s*5)}
  rock(14,A,[0,28,0],[1.25,1,.95],2);rock(8,C,[0,21,6],[1.4,.7,.8],7);
  for(const s of[-1,1]){rock(8.5,C,[s*19,36,0],[1.1,1,1],s*2);rock(5,B,[s*25,26,4],[1,1.3,1],s*9);rock(8,A,[s*27,13,8],[1,.95,1],s*4)}
  rock(9,C,[0,46,3],[1.15,.95,1],11);rock(4,B,[0,53.5,1],[2.2,.6,1.4],4);
  for(const s of[-1,1])ball(2.3,0xffa032,[s*4,46.5,11.6],[1.2,.9,.6],glow);box(9,1.6,2,0x6a4a28,[0,41.6,11.2],[0,0,0],.6);
  for(const[x,y,z,h] of[[-6,31,13.6,9],[5,24,13.4,7],[-20,40,7,6]])box(1.3,h,1.2,0xff8a2a,[x,y,z],[0,0,x<0?.5:-.6],.4,glow);
  for(const[x,y,z] of[[-22,43,0],[21,44,-2],[3,39,-12]])cone(2.6,9,0x7fd8c8,[x,y,z],[0,0,-x*.02],6,{flatShading:true,emissive:0x1f8a7a,emissiveIntensity:.35})},
 treant(){const T=0x7a5230,D=0x5e3d22,G1=0x3f9a4a,G2=0x55b358,G3=0x2f8244;shadowDisc(27);
  cyl(10,14,32,T,[0,18,0],[0,0,0],9,{flatShading:true});
  for(const[a,l] of[[.5,17],[1.6,13],[2.7,17],[3.9,13],[5.3,15]])limb([0,6,0],[Math.cos(a)*l,1.6,Math.sin(a)*l*.8],3.2,D);
  for(const s of[-1,1]){limb([s*9,27,0],[s*23,22,6],3.2,T);limb([s*23,22,6],[s*28,32,9],2.4,T);limb([s*23,22,6],[s*30,17,10],1.8,D);rock(6,G2,[s*29,36,8],[1,1,1],s*3)}
  for(const[x,y,z,r,c,k] of[[0,50,-2,17,G1,1],[-14,43,0,11,G3,2],[14,44,-1,11,G3,3],[-6,58,4,9,G2,4],[9,56,3,9,G2,5],[0,44,9,8,G1,6]])rock(r,c,[x,y,z],[1,.92,1],k);
  for(const s of[-1,1]){ball(3.1,0x2a1608,[s*5,27,10.4],[1,1.1,.6]);ball(1.9,0xffd45e,[s*5,27,12.3],[1,1,.6],{emissive:0xffb000,emissiveIntensity:1.1});limb([s*1.6,32.6,12],[s*9,35,10.6],1.3,D)}
  box(11,3.4,3,0x2a1608,[0,19,12.4],[0,0,0],1.2);for(const x of[-3,1,4])cone(.9,2.4,0xe8d8b0,[x,19.8,14],[Math.PI,0,0],4);
  for(const[x,y,z,r] of[[-13,9,8,3.6],[12,32,8,3],[-9,61,8,2.8]]){cyl(r*.35,r*.45,r*1.3,0xf2e6c8,[x,y,z]);add(new THREE.SphereGeometry(r,16,10,0,Math.PI*2,0,Math.PI/2),0xd9473a,[x,y+r*.5,z])}},
 rey(){const V=0x5b2a7e,VD=0x431c60,SK=0xf0bd94;shadowDisc(19);
  cyl(10,18,28,V,[0,15,0],[0,0,0],20);cyl(18.2,18.6,3,0xf4efe6,[0,2,0],[0,0,0],24);box(5,26,2,0xf4efe6,[0,15,13.6],[-.29,0,0],.8);
  for(const y of[8,15,22])ball(.9,0x2a1608,[0,y,17.6-y*.3],[1,1,.6]);
  cyl(11,13,6,0xf4efe6,[0,29,0],[0,0,0],20);for(let i=0;i<9;i++){const a=i/9*6.283;ball(.8,0x2a1608,[Math.sin(a)*12.6,28.6,Math.cos(a)*12.6])}
  for(const s of[-1,1]){limb([s*11,27,0],[s*17,18,6],3.8,VD);ball(3.3,SK,[s*17.6,15.6,8])}
  ball(11,SK,[0,39,1],[1.05,.95,.95],{},32,22);
  ball(7,0xcfc6d8,[0,32.4,7],[1.25,.95,.7]);ball(2.2,0xe29c78,[0,38,12],[1,.9,1]);
  for(const s of[-1,1]){ball(3.2,0xcfc6d8,[s*3.6,35,11.4],[1.5,.6,.6]).rotation.z=-s*.25;torus(2.2,.6,0x2a1608,[s*4.3,41.6,11],[0,s*.35,Math.PI],Math.PI);limb([s*2.2,43.8,11.2],[s*7,45.2,9.6],.8,0x8a7a92);ball(1.8,0x9a6a9a,[s*4.6,39.4,10.6],[1.3,.4,.4],{transparent:true,opacity:.6})}
  cyl(9,9,5,0xf0c04a,[0,49,0],[0,0,-.1],24,{metalness:.45,roughness:.4});for(let i=0;i<7;i++){const a=i/7*6.283;cone(2.2,6,0xf0c04a,[Math.sin(a)*8+.6,54,Math.cos(a)*8],[0,0,-.1],4,{metalness:.45,roughness:.4});ball(1,0xfff0b0,[Math.sin(a)*8+.9,57,Math.cos(a)*8])}
  add(new THREE.OctahedronGeometry(2),0xff4a6a,[.1,49,9.4],[0,0,0],[1,1.3,.6],{emissive:0xa01030,emissiveIntensity:.5});
  limb([19,3,9],[19,34,8],1.2,0xc9962e);for(const y of[35.4,45.4])cyl(5,5,1.6,0xc9962e,[19,y,8]);cone(4.2,5,0x9be4ff,[19,38.7,8],[0,0,0],14,{transparent:true,opacity:.75});cone(4.2,5,0x9be4ff,[19,42.1,8],[Math.PI,0,0],14,{transparent:true,opacity:.75});cone(2.6,2.6,0xf0c04a,[19,37.5,8]);
  box(12,7,8,0xf4efe6,[-19,8,9],[0,.3,.18],3)},
 barco(){const W1=0x8a5a2e,W2=0x6b4115;const g=new THREE.Group();target=g;
  const s=new THREE.Shape();s.moveTo(-15,8);s.lineTo(17,8);s.quadraticCurveTo(13,0,6,0);s.lineTo(-10,0);s.quadraticCurveTo(-14,2,-15,8);
  add(new THREE.ExtrudeGeometry(s,{depth:9,bevelEnabled:true,bevelSize:1,bevelThickness:1.4}),W1,[0,0,-4.5]);box(31,1.8,12,W2,[1,8.6,0],[0,0,0],.6);
  cyl(.8,.9,28,W2,[0,22,0]);
  const sail=(w,h,x,y)=>{const sh=new THREE.Shape();sh.moveTo(0,h);sh.quadraticCurveTo(w*1.15,h*.35,w*.9,0);sh.lineTo(0,0);const m=add(new THREE.ShapeGeometry(sh,16),0xf6ecd0,[x,y,0],[0,-.35,0],[1,1,1],{side:THREE.DoubleSide});return m};
  sail(14,22,1,11);sail(-9,18,-1,11);box(7,4,.4,0xd9473a,[-3.8,35,0],[0,-.3,0],.15);
  g.rotation.y=-.25;sc.add(g);target=sc}
};

if(aldo){
 // El cuerpo tapa lo que queda detrás de él; cada capa dibuja solo lo suyo encima
 const holdBody=()=>{const g=new THREE.Group();target=g;body();target=sc;g.traverse(n=>{if(n.isMesh){n.material=new THREE.MeshBasicMaterial({colorWrite:false});n.renderOrder=-1;n.castShadow=false}});sc.add(g)};
 if(LAYER==='body')body();
 else{holdBody();
  if(capes[LAYER])cape(capes[LAYER]);
  else if(LAYER.startsWith('hat_'))hats[LAYER.slice(4)]();
  else if(face[LAYER])face[LAYER]();
  else extra[LAYER]();
 }
}else bosses[P]();
R.render(sc,cam);window.done=1;
