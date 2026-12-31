import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export {THREE};
const V=(x,y,z)=>new THREE.Vector3(x,y,z),CO=h=>new THREE.Color(h);
export const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(1080,1920);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NeutralToneMapping;
R.domElement.style.cssText='position:absolute;left:0;top:0;width:1080px;height:1920px';document.getElementById('w').prepend(R.domElement);
export const E=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1080/1920,.1,100);
E.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
export const M=(c,r=.55,m=0,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
export const mesh=(g,m,p,x=0,y=0,z=0,sh=1)=>{const e=new THREE.Mesh(g,m);e.position.set(x,y,z);e.castShadow=!!sh;e.receiveShadow=true;p&&p.add(e);return e};
export const rb=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,5,r);
export const lona=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
/* cuarto */
const azar=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
const madera=(a,b)=>lona(1024,512,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<170;i++){c.strokeStyle=b;c.globalAlpha=.03+azar()*.1;c.lineWidth=1+azar()*5;const y=azar()*h,k=azar()*22;c.beginPath();for(let x=0;x<=w;x+=32)c.lineTo(x,y+Math.sin(x/210+k)*k*.6);c.stroke()}});
const mur=mesh(new THREE.PlaneGeometry(60,40),M('#fff',.95),E,0,4,-7,0);
const top=new THREE.Group();E.add(top);const wd=M('#fff',.42,0,{map:madera('#b98a66','#6b4630')});
mesh(rb(10.4,.42,6,.16),wd,top,0,-.21,0);mesh(rb(9.8,6,5.5,.12),M('#fff',.5,0,{map:madera('#a87a58','#5f3c28')}),top,0,-3.4,0);
mesh(rb(8.8,1.9,.2,.1),M('#fff',.45,0,{map:madera('#c4966f','#6b4630')}),top,0,-1.75,2.8);mesh(new THREE.SphereGeometry(.24,32,24),M('#ffcf6b',.25,1),top,0,-1.75,3.08);
/* cama */
const cama=new THREE.Group();E.add(cama);cama.position.set(9.2,-2.2,-1);mesh(rb(6,2.2,12,.6),M('#e9e2ff',.9),cama);mesh(rb(6.4,1.2,7,.5),M('#7a4ff0',.9),cama,0,.9,3);mesh(rb(4.6,1.3,2.6,.6),M('#fff',.95),cama,.2,1.6,-3.6).rotation.x=.25;
/* ventana */
const cielo=new THREE.MeshBasicMaterial({color:'#fff',toneMapped:false}),ven=new THREE.Group();E.add(ven);ven.position.set(2,6.3,-6.9);mesh(new THREE.PlaneGeometry(4.2,5.2),cielo,ven,0,0,.02,0);
const mb=M('#fff',.7);for(const[w,h,x,y]of[[4.8,.3,0,2.7],[4.8,.3,0,-2.7],[.3,5.6,2.25,0],[.3,5.6,-2.25,0],[.16,5.2,0,0],[4.3,.16,0,0]])mesh(rb(w,h,.3,.07),mb,ven,x,y,.12);
const luna=mesh(new THREE.CircleGeometry(.5,48),new THREE.MeshBasicMaterial({color:'#fff3cf',transparent:true,toneMapped:false}),ven,-1,.9,.04,0),est=[];for(let i=0;i<14;i++)est.push(mesh(new THREE.CircleGeometry(.025+azar()*.03,12),luna.material,ven,-1.9+azar()*3.8,-2.3+azar()*4.6,.035,0));
/* velador */
const vel=new THREE.Group();E.add(vel);vel.position.set(-2.75,0,-1.7);mesh(new THREE.CylinderGeometry(.75,.85,.18,48),M('#ffcf6b',.3,1),vel,0,.09,0);mesh(new THREE.CylinderGeometry(.07,.07,3.2,24),M('#ffcf6b',.3,1),vel,0,1.7,0);
const pant=M('#fff0d8',.9,0,{side:2,emissive:'#ffb45e',emissiveIntensity:1});const sh=mesh(new THREE.CylinderGeometry(.75,1.35,1.7,56,1,true),pant,vel,0,3.9,0,0);
/* luces */
const hemi=new THREE.HemisphereLight('#fff','#b58a78',1);E.add(hemi);
export const sol=new THREE.DirectionalLight('#fff3df',3);sol.position.set(-5,11,9);sol.target.position.set(0,1.5,0);E.add(sol,sol.target);
const lam=new THREE.SpotLight('#ffb86b',300,40,1.1,.7,1.6);lam.position.set(-3.4,7.5,3.6);lam.target.position.set(.4,.6,0);E.add(lam,lam.target);const lp1=new THREE.PointLight('#ffab55',30,14,1.6);lp1.position.set(-2.75,4,-1.4);E.add(lp1);
for(const l of[sol,lam]){l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0004;l.shadow.normalBias=.03;l.shadow.radius=5}Object.assign(sol.shadow.camera,{left:-8,right:8,top:9,bottom:-6,near:1,far:35});
const mz=(a,b,k)=>CO(a).lerp(CO(b),k);
export function dia(k){mur.material.color=mz('#2b2258','#ffc9bd',k);cielo.color=mz('#2a2a80','#ffe9d2',k);luna.material.opacity=1-k;pant.emissiveIntensity=1.25*(1-k)+.12;mb.color=mz('#8d7fd0','#ffd9cd',k);hemi.intensity=.35+.75*k;hemi.color=mz('#8f86ff','#ffffff',k);sol.intensity=2.7*k;sol.castShadow=k>.5;lam.intensity=170*(1-k);lam.castShadow=k<=.5;lp1.intensity=38*(1-k);E.environmentIntensity=.34+.34*k}
/* frasco */
const vidrio=new THREE.MeshPhysicalMaterial({color:'#eef8ff',roughness:.04,metalness:0,transparent:true,opacity:.17,envMapIntensity:2.6,side:THREE.DoubleSide,depthWrite:false,specularIntensity:1});
const borde=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.6);gl_FragColor=vec4(vec3(.93,.98,1.),f*.62);}'});
const perfil=[[0,0],[.82,0],[.95,.05],[1,.18],[1,1.72],[.96,1.9],[.8,2.06],[.78,2.12],[.78,2.34]].map(a=>new THREE.Vector2(...a));const gj=new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(70),72);
export function frasco(txt,col,esc=1,dib){const g=new THREE.Group();E.add(g);const a=mesh(gj,vidrio,g,0,0,0,0);a.renderOrder=5;a.receiveShadow=false;const b=mesh(gj,borde,g,0,0,0,0);b.renderOrder=6;
 mesh(new THREE.TorusGeometry(.8,.055,16,64),M('#dff2ff',.1,0,{transparent:true,opacity:.75}),g,0,2.34,0).rotation.x=Math.PI/2;
 const t=lona(768,360,(c,w,h)=>{c.fillStyle='#fffaf0';c.beginPath();c.roundRect(8,8,w-16,h-16,46);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(8,8,w-16,64,[46,46,0,0]);c.fill();c.fillStyle='#1a1420';c.textAlign='center';c.textBaseline='middle';let s=190;do{s-=4;c.font=`700 ${s}px H`}while(c.measureText(txt).width>w-90);c.fillText(txt,w/2,h/2+40)});
 const an=1.75,l=mesh(new THREE.CylinderGeometry(1.015,1.015,.8,48,1,true,-an/2,an),M('#fff',.7,0,{map:t,transparent:true,side:2}),g,0,.85,0,0);l.renderOrder=7;
 /* sombra opaca del vidrio, suave */const s=mesh(new THREE.CircleGeometry(1.5,48),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:mancha}),g,0,.012,0,0);s.rotation.x=-Math.PI/2;s.renderOrder=1;
 g.userData.tapa=null;return g}
export const mancha=lona(256,256,(c,w)=>{const r=c.createRadialGradient(w/2,w/2,10,w/2,w/2,w/2);r.addColorStop(0,'rgba(50,16,20,.62)');r.addColorStop(.55,'rgba(50,16,20,.36)');r.addColorStop(1,'rgba(50,16,20,0)');c.fillStyle=r;c.fillRect(0,0,w,w)});
export const sombra=(p,rx,rz)=>{const s=mesh(new THREE.PlaneGeometry(rx*2,rz*2),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:mancha}),p,0,.013,0,0);s.rotation.x=-Math.PI/2;s.renderOrder=1;return s};
/* lugares dentro de un frasco: capas de monedas inclinadas */
export function lugares(n,seed=5,rad=.93){const r=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(seed*991+3),L=[];let y=.1;while(L.length<n){const off=r()*6.28,m=6;for(let i=0;i<m&&L.length<n;i++){const a=off+i/m*6.283+(r()-.5)*.35,q=rad-.3-r()*.07;L.push({p:V(Math.cos(a)*q,y+r()*.09,Math.sin(a)*q),r:new THREE.Euler((r()-.5)*1.1,r()*6.28,(r()-.5)*1.1)})}if(L.length<n)L.push({p:V((r()-.5)*.25,y+.04,(r()-.5)*.25),r:new THREE.Euler((r()-.5)*.8,0,(r()-.5)*.8)});y+=.135}return L}
/* monedas */
const cara=lona(256,256,(c,w)=>{c.fillStyle='#f6b62c';c.fillRect(0,0,w,w);c.strokeStyle='#c97f10';c.lineWidth=9;c.beginPath();c.arc(w/2,w/2,98,0,7);c.stroke();c.fillStyle='#b56c08';c.font='800 150px P';c.textAlign='center';c.textBaseline='middle';c.fillText('$',w/2+3,w/2+13);c.fillStyle='#ffe28a';c.fillText('$',w/2-2,w/2+7)});
export const NM=230;const gm=new THREE.CylinderGeometry(.3,.3,.075,36),mo=M('#f3a81c',.3,.55),mc=M('#fff',.32,.35,{map:cara});export const mon=new THREE.InstancedMesh(gm,[mo,mc,mc],NM);mon.castShadow=mon.receiveShadow=true;mon.frustumCulled=false;E.add(mon);
/* papeles y billetes */
export function papel(txt,mo,col){const g=new THREE.Group();E.add(g);const t=lona(420,560,(c,w,h)=>{c.fillStyle='#fffdf7';c.fillRect(0,0,w,h);c.fillStyle=col;c.fillRect(0,0,w,120);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';let s=92;do{s-=3;c.font=`800 ${s}px P`}while(c.measureText(txt).width>w-50);c.fillText(txt,w/2,64);c.strokeStyle='#d9d2d8';c.lineWidth=12;c.lineCap='round';for(let i=0;i<4;i++){c.beginPath();c.moveTo(50,185+i*46);c.lineTo(i%2?270:350,185+i*46);c.stroke()}c.fillStyle='#1a1420';s=96;do{s-=3;c.font=`800 ${s}px P`}while(c.measureText(mo).width>w-50);c.fillText(mo,w/2,455)});
 const q=new THREE.PlaneGeometry(1.05,1.4,20,20),a=q.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,Math.sin(a.getY(i)*2.1)*.07+a.getX(i)**2*.12);q.computeVertexNormals();const m=mesh(q,M('#fff',.85,0,{map:t,side:2}),g);return g}
/* billetera */
export function billetera(){const g=new THREE.Group();E.add(g);const cu=M('#8a4b2a',.5),c2=M('#6f3a1f',.55);mesh(rb(2,1.35,.2,.1),c2,g,0,.68,-.2).rotation.x=-.16;for(let i=0;i<3;i++){const b=mesh(new THREE.PlaneGeometry(1.7,.95),M(['#7ccf9b','#b69bff','#ff9fc4'][i],.8,0,{side:2}),g,-.05+i*.07,1.08+i*.07-.05,-.09+i*.045);b.rotation.set(-.12,0,.05-i*.06)}mesh(rb(2,1.2,.2,.1),cu,g,0,.6,.12).rotation.x=.1;
 const cos=new THREE.MeshStandardMaterial({color:'#e8b98f',roughness:.8});for(let i=0;i<13;i++)mesh(rb(.09,.025,.02,.01),cos,g,-.84+i*.14,1.08,.27,0);mesh(rb(.62,.36,.09,.08),c2,g,.68,.6,.27);mesh(new THREE.SphereGeometry(.085,20,16),M('#ffcf6b',.25,1),g,.55,.6,.33);sombra(g,1.5,.9);return g}
/* celular */
export function celular(){const g=new THREE.Group();E.add(g);const w=2.5,h=w*860/400;const shp=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
 const cu=new THREE.ExtrudeGeometry(shp(w+.17,h+.17,.36),{depth:.16,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:5,curveSegments:20});mesh(cu,M('#1d1826',.28,.6),g,0,0,-.2);
 const gs=new THREE.ShapeGeometry(shp(w,h,.28),20),p=gs.attributes.position,uv=gs.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);
 const mat=new THREE.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},k:{value:1},l:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D a,b;uniform float k,l;varying vec2 u;void main(){vec3 c=u.x<1.-k?texture2D(a,vec2(u.x+k*.35,u.y)).rgb:texture2D(b,vec2(u.x-1.+k,u.y)).rgb;gl_FragColor=vec4(c*l,1.);}'});
 const s=mesh(gs,mat,g,0,0,.003,0);const isla=mesh(new THREE.ShapeGeometry(shp(.62,.17,.085),12),new THREE.MeshBasicMaterial({color:'#0d0b12'}),g,0,h/2-.17,.008,0);
 g.userData={mat,w,h};return g}
/* pesa de la deuda */
export function pesa(){const g=new THREE.Group();E.add(g);const m=M('#e0324a',.35,.1);const b=mesh(new THREE.SphereGeometry(.95,56,40),m,g,0,.88,0);b.scale.y=.93;mesh(new THREE.TorusGeometry(.5,.14,20,48),m,g,0,1.92,0);const t=lona(768,300,(c,w,h)=>{c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 190px P';c.fillText('DEUDA',w/2,h/2)});mesh(new THREE.CylinderGeometry(.985,.985,.66,48,1,true,-.82,1.64),M('#fff',.6,0,{map:t,transparent:true}),g,0,.92,0,0);sombra(g,1.35,1.35);return g}
/* calendario */
export function calendario(D){const g=new THREE.Group();E.add(g);const h=d=>lona(512,480,(c,w,hh)=>{c.fillStyle='#fff';c.fillRect(0,0,w,hh);c.fillStyle='#e8368f';c.fillRect(0,0,w,120);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 74px P';c.fillText('ENERO',w/2,66);c.fillStyle='#1a1420';c.font='800 270px P';c.fillText(d,w/2,310)});
 mesh(rb(2,1.9,.12,.06),M('#7a4ff0',.5),g,0,.93,-.12).rotation.x=-.12;const H=D.map((d,i)=>{const q=new THREE.Group();q.position.set(0,1.82,.02-i*.004);g.add(q);mesh(new THREE.PlaneGeometry(1.8,1.69).translate(0,-.845,0),M('#fff',.8,0,{map:h(d),side:2}),q);return q});for(let i=0;i<7;i++)mesh(new THREE.TorusGeometry(.1,.025,10,24),M('#cfd3e6',.25,1),g,-.72+i*.24,1.86,0).rotation.y=Math.PI/2;sombra(g,1.4,.8);g.userData.H=H;return g}
export function campana(){const g=new THREE.Group();E.add(g);const o=M('#ffbe2e',.28,.55),pf=[[0,1.25],[.22,1.22],[.42,1.05],[.5,.7],[.56,.4],[.78,.16],[.8,.06],[.7,.06],[0,.1]].map(a=>new THREE.Vector2(...a));mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pf).getPoints(50),56),new THREE.MeshStandardMaterial({color:'#ffbe2e',roughness:.28,metalness:.55,side:2}),g);mesh(new THREE.TorusGeometry(.13,.045,12,28),o,g,0,1.36,0);mesh(new THREE.SphereGeometry(.18,24,18),M('#e8368f',.4),g,0,-.04,0);return g}
/* negocio */
export function negocio(){const g=new THREE.Group();E.add(g);mesh(rb(2.3,1.75,1.5,.08),M('#fff3e6',.7),g,0,.87,0);mesh(rb(.62,1.12,.06,.05),M('#7a4ff0',.5),g,.62,.58,.76);mesh(rb(1.05,.72,.06,.05),M('#bfe8ff',.12,.1),g,-.45,.85,.76);mesh(rb(1.2,.1,.2,.04),M('#c98552',.6),g,-.45,.46,.82);
 const N=7,w=2.5/N;for(let i=0;i<N;i++){const m=mesh(rb(w,.07,.8,.03),M(i%2?'#fff':'#e8368f',.7),g,-1.25+w/2+i*w,1.52,1.02);m.rotation.x=.5;const c=mesh(new THREE.CylinderGeometry(w/2,w/2,.07,24),M(i%2?'#fff':'#e8368f',.7),g,-1.25+w/2+i*w,1.32,1.375);c.rotation.x=Math.PI/2}
 const t=lona(768,200,(c,W,H)=>{c.fillStyle='#7a4ff0';c.beginPath();c.roundRect(0,0,W,H,50);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 112px P';c.fillText('MI NEGOCIO',W/2,H/2+6)});mesh(new THREE.PlaneGeometry(2.1,.55),M('#fff',.6,0,{map:t,transparent:true}),g,0,2.05,.62);mesh(rb(2.2,.62,.16,.08),M('#7a4ff0',.5),g,0,2.05,.52);sombra(g,1.9,1.5);return g}
