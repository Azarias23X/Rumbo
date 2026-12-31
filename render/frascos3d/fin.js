window.listo=(async()=>{await Promise.all(['800 40px P','700 40px P','700 40px H'].map(f=>document.fonts.load(f)));const X=await import('./mundo.js'),{THREE,E,cam,R}=X,V=(x,y,z)=>new THREE.Vector3(x,y,z),pi=Math.PI;
T=await(await fetch('t_fin.json')).json();const s=i=>T[i][0],f=i=>T[i][1],G=[];
const tb=s(4)-.35,t1=s(5)-.15,t2=s(9)-.15,t3=s(13)-.15,t4=s(17)-.15,t5=s(21)-.15,t6=s(24)-.2,t7=s(27)-.12,DUR=f(30)+1.5;
/* objetos: caen, rebotan y se van */
function act(g,o){(g.userData.A??=[]).push(o);ev(o.i+.26,o.son||'golpe',o.g??.6)}
const pone=g=>{G.push(t=>{const o=(g.userData.A||[]).find(o=>t>=o.i&&t<o.o+.3);g.visible=!!o;if(!o){g.scale.setScalar(1e-4);g.position.set(0,-20,0);return}
 const k=cl((t-o.i)/.26),d=Math.max(0,t-o.i-.26),q=cl((t-o.o)/.3),sq=k<1?0:.2*Math.exp(-d*8)*Math.cos(d*24),h=(1-k*k)*8,sh=o.sh?o.sh(t):0;const e=o.s*(1-q*q);g.position.set(o.x+sh*.05,(o.y||0)+h+q*.8,o.z);g.scale.set(e*(1+sq*.5),e*(1-sq),e*(1+sq*.5));g.rotation.set(0,(o.ry||0)+q*2,sh*.05+(o.rz?o.rz(t):0))})};
const J=(...a)=>{const g=X.frasco(...a);pone(g);return g},O=g=>{pone(g);return g};
const jM=J('PLATA','#ff6a3d'),jE=J('ENTRA','#18a957'),jS=J('SALE','#ff4d4d'),cat=[['CASA','#ff6a3d'],['COMIDA','#e8368f'],['LUZ Y GAS','#2f7bff'],['TRANSPORTE','#18a957']].map(a=>J(...a)),jC=J('MI CASA','#ff6a3d'),fi=[['CASA','#ff6a3d'],['COMIDA','#e8368f'],['NEGOCIO','#7a4ff0']].map(a=>J(...a));
const bi=O(X.billetera()),pe=O(X.pesa()),ca=O(X.calendario([20,21,22,23,24,25,26,27])),ne=O(X.negocio());
const tiembla=t=>t>s(3)-.05&&t<tb+.3?Math.sin(t*62)*cl((t-s(3))/.5)*1.3:t>s(1)&&t<s(1)+.7?Math.sin(t*40)*.7*(1-(t-s(1))/.7):0;
act(jM,{i:-3,o:tb+.35,x:-.25,z:.3,s:1,sh:tiembla,g:0});act(bi,{i:-3,o:tb+.05,x:1.85,z:1.1,s:.95,ry:-.42,g:0});EV.length=0;
act(jE,{i:t1-.45,o:t2+.1,x:-1.62,z:1.3,s:.64,ry:.12});act(jS,{i:t1-.25,o:s(11)+.2,x:1.62,z:1.3,s:.64,ry:-.12});
const CX=[-1.68,-.56,.56,1.68];cat.forEach((g,i)=>act(g,{i:t2+.25+i*.09,o:t3+.05,x:CX[i],z:2.2,s:.5,g:.35}));
act(pe,{i:t3+.3,o:t4+.05,x:-1.5,z:1.6,s:.66,ry:.15,g:1.2});act(ca,{i:t4+.35,o:t5+.05,x:1.42,z:1.8,s:.62,ry:-.2});
act(ne,{i:t5+.2,o:t6+.05,x:-1.15,z:1.8,s:.66,ry:.18,g:1});act(jC,{i:t5+.35,o:t6+.05,x:1.45,z:1.6,s:.64,ry:-.1});fi.forEach((g,i)=>act(g,{i:t6+.2+i*.1,o:99,x:[-1.52,0,1.52][i],z:1.5,s:.72}));
G.push(t=>{const n=[0,1,2,3,4].reduce((a,i)=>a+cl((t-s(15)-.1-i*.17)/.1),0);pe.scale.multiplyScalar(1-n*.05);if(n>0&&t<s(15)+1.1)pe.position.y+=Math.abs(Math.sin((t-s(15))*18))*.05;
 const H=ca.userData.H,w=(t-s(19)-.05)/.115;H.forEach((q,i)=>{const k=i===7?0:cl(w-i);q.rotation.x=-0-(k>0?-io(k)*2.9:0)-.12;q.visible=k<1&&i<=w+1.99||i===0&&w<0});});for(let i=0;i<7;i++)ev(s(19)+.05+i*.115,'papel',.55);
/* papeles */
const pap=[['SUELDO','$1.200.000','#18a957',s(2),-1.2,3.75,.6],['LUZ Y GAS','$78.000','#2f7bff',s(2)+.95,0,4.5,.4],['TARJETA','$50.000','#e0324a',s(2)+1.85,1.15,3.7,.6]].map(([a,b,c,t0,x,y,z],i)=>{const g=X.papel(a,b,c);ev(t0,'papel');G.push(t=>{const k=back((t-t0+.05)/.4,1.4),m=io((t-s(3)+.1)/.32),z2=cl((t-tb)/.6);g.visible=t<tb+.6;const px=[-.45,.1,.4][i]-.25,py=2.1,qx=px,qy=2.5;const X0=lp(px,x,k),Y0=lp(py,y,k);g.position.set(lp(X0,qx,m)+z2*[-4,0,4][i],lp(Y0,qy,m)+z2*z2*6,lp(lp(.3,z,k),.35,m));g.rotation.set(-.12+z2*5,[.25,0,-.25][i]*(1-m)+z2*7,[.16,-.05,-.14][i]*(1+m*1.4)+Math.sin(t*2.4+i)*.05+(m>0&&t<tb?tiembla(t)*.05:0));g.scale.setScalar(lp(.72,.95,k))});return g});
/* campana */
const ba=X.campana();G.push(t=>{const a=s(20)-.12;ba.visible=t>a&&t<t5+.25;const k=back((t-a)/.3,2)*(1-cl((t-t5)/.25)),d=t-a;ba.position.set(1.4,3.3,1.7);ba.scale.setScalar(Math.max(.001,k*.95));ba.rotation.z=Math.sin(d*30)*.42*Math.exp(-d*2.2)-.1});ev(s(20)-.05,'caja',1);ev(s(20)+.25,'caja',.6);
/* celular */
const ph=X.celular(),U=ph.userData.mat.uniforms,cache={},L=new THREE.TextureLoader(),lg=await L.loadAsync('img/logo.png');lg.colorSpace='srgb';const lo=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:lg,transparent:true,toneMapped:false}));lo.rotation.y=pi;lo.position.set(0,.6,-.26);ph.add(lo);
const P=[[0,'s0']];['c1','c2','c3','c4'].forEach((n,i)=>P.push([s(5)+.12+i*.12,n]));const ta=s(6)+.28,tc=s(7)+.42;P.push([ta,'s1'],[s(7)-.12,'s2',1]);['d1','d2','d3','d4'].forEach((n,i)=>P.push([s(7)+.08+i*.08,n]));P.push([tc,'s3']);
P.push([t2+.28,'b0']);for(let i=1;i<=14;i++)P.push([s(10)+.15+i*.07,'b'+i]);P.push([t3,'u0',1],[t4+.28,'v0'],[s(18)+.15,'v1'],[s(18)+.42,'v2'],[s(18)+.69,'v3'],[s(19)+.95,'v45'],[s(20)-.05,'v5'],[t5,'w0',1]);
for(const n of new Set(P.map(p=>p[1]))){const x=await L.loadAsync(`img/${n}.png`);x.generateMipmaps=true;x.minFilter=THREE.LinearMipmapLinearFilter;x.anisotropy=8;cache[n]=x}for(let i=0;i<4;i++){ev(s(5)+.12+i*.12,'tic',.6);ev(s(7)+.08+i*.08,'tic',.6)}[0,1,2].forEach(i=>ev(s(18)+.15+i*.27,'plop',1+i*.12));
const gi=[t2,t4];[...gi,t3,t5,tb+.1,t6].forEach(t=>ev(t,'barrido',.8));
G.push(t=>{let i=0;while(i+1<P.length&&P[i+1][0]<=t)i++;const[a,n,m]=P[i];U.b.value=cache[n];U.a.value=cache[P[Math.max(0,i-1)][1]];U.k.value=m?out((t-a)/.32):1;
 const k=out((t-tb-.1)/.75),q=io((t-t7+.05)/.45);ph.visible=t>tb+.1&&t<t7+.45;let ry=(1-k)*-7.2+Math.sin(t*1.3)*.07;gi.forEach(g=>ry+=io((t-g)/.6)*2*pi);const te=t>s(20)-.1&&t<s(20)+.5?Math.sin(t*75)*.035:0;
 const fin=io((t-t6)/.5);ph.position.set(te,lp(-5,2.95,k)+Math.sin(t*1.7)*.05+fin*.25-q*1.2,-.25-fin*.5-q*1);ph.rotation.set((1-k)*.5-.02,ry,te);ph.scale.setScalar((1-q*q)*(1-fin*.12)+1e-4)});
const pl=(px,py)=>[(px-200)/400*2.5,(430-py)/400*2.5];
const marco=(a,b,x,y,w,h)=>{const u=2.5/400,W2=w*u,H2=h*u,r=.11,mk=(W,H,r)=>{const p=new THREE.Shape();p.moveTo(-W/2+r,-H/2);p.lineTo(W/2-r,-H/2);p.absarc(W/2-r,-H/2+r,r,-pi/2,0);p.lineTo(W/2,H/2-r);p.absarc(W/2-r,H/2-r,r,0,pi/2);p.lineTo(-W/2+r,H/2);p.absarc(-W/2+r,H/2-r,r,pi/2,pi);p.lineTo(-W/2,-H/2+r);p.absarc(-W/2+r,-H/2+r,r,pi,1.5*pi);return p};const o=mk(W2+.08,H2+.08,r+.04);o.holes.push(mk(W2,H2,r));const m=new THREE.Mesh(new THREE.ShapeGeometry(o,10),new THREE.MeshBasicMaterial({color:'#ff5a2d',toneMapped:false}));const[c,d]=pl(x,y);m.position.set(c,d,.03);ph.add(m);ev(a,'plop',1.2);G.push(t=>{m.visible=t>=a&&t<b;m.scale.setScalar(lp(1.15,1,back((t-a)/.28)))})};
const dedo=(a,x,y)=>{const g=new THREE.Group(),c=new THREE.Mesh(new THREE.CircleGeometry(.17,32),new THREE.MeshBasicMaterial({color:'#1a1420',transparent:true,toneMapped:false})),r=new THREE.Mesh(new THREE.RingGeometry(.16,.21,40),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,toneMapped:false})),o=new THREE.Mesh(new THREE.RingGeometry(.2,.25,40),new THREE.MeshBasicMaterial({color:'#ff5a2d',transparent:true,toneMapped:false}));g.add(c,r,o);const[u,v]=pl(x,y);ph.add(g);ev(a,'tic',.9);G.push(t=>{g.visible=t>a-.25&&t<a+.35;const k=cl((t-a+.25)/.2);g.position.set(u+(1-out(k))*.3,v-(1-out(k))*.4,.05);c.material.opacity=.4*k*cl((a+.3-t)/.12);r.material.opacity=k*cl((a+.3-t)/.12);const w=cl((t-a)/.35);o.material.opacity=t<a?0:1-w;o.scale.setScalar(1+w*1.4)})};
dedo(ta,288,481);dedo(tc,112,481);marco(s(8),t2,200,214,372,130);marco(s(15)-.02,s(16)-.05,200,424,336,64);marco(s(16),t4,156,342,252,26);marco(s(23)-.05,t6,200,640,372,214);ev(ta+.03,'caja',.6);ev(tc+.03,'moneda',1.5);
/* monedas */
const N=X.NM,K=Array.from({length:N},()=>[]),q0=new THREE.Quaternion(),gold=2.39996,rn=rnd(8),RR=K.map(()=>[rn(),rn(),rn(),rn()]);
const en=(g,sl)=>{const qq=new THREE.Quaternion().setFromEuler(sl.r);return()=>({p:g.localToWorld(sl.p.clone()),q:qq,s:Math.max(1e-4,g.scale.x)})};
const lejos=i=>()=>({p:V((RR[i][0]-.5)*9,11+RR[i][1]*3,(RR[i][2]-.5)*4),q:q0,s:.8}),aire=i=>t=>{const a=i*gold+t*2.4,y=.8+((i*.137+t*.12)%1)*5.6;return{p:V(Math.cos(a)*(2.35+RR[i][0]*.25),y,Math.sin(a)*1.7),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(t*3+i,t*4,i)),s:.75}};
const va=(i,a,d,fn,arc=1.2,son)=>{K[i].push({a,d,fn,arc});if(son)ev(a+d,'moneda',.55)};
const LM=X.lugares(118);for(let i=0;i<118;i++){if(i>=106){va(i,-9,.1,lejos(i));const a=-.42+(i-106)*.13;K[i][0].fn=()=>({p:V(-.25+(RR[i][0]-.5)*.5,7.2,.3),q:q0,s:1});va(i,a,.42,en(jM,LM[i]),.0,a>0)}else va(i,-9,.1,en(jM,LM[i]))}
for(let i=0;i<N;i++){if(i>=118)va(i,-9,.1,lejos(i));if(i<118){const a=tb+(118-i)*.0035;i%2?va(i,a,.75,aire(i),2.2):va(i,a,.6,lejos(i),1.5)}}
[0,.08,.16,.26,.36,.5].forEach(d=>ev(tb+d,'moneda',1.3));
const aires=[...Array(118).keys()].filter(i=>i%2),le=X.lugares(46,3),ls=X.lugares(38,4);
/* 1 entra y sale */for(let j=0;j<46;j++)va(aires[j],ta-.12+j*.017,.5,en(jE,le[j]),1.2,j%6==0);aires.slice(46).forEach((i,j)=>va(i,ta+j*.02,.5,lejos(i),.5));
const sal=aires.slice(8,46).reverse();sal.forEach((i,j)=>va(i,tc-.1+j*.022,.5,en(jS,ls[j]),1.9,j%6==0));aires.slice(0,8).forEach(i=>va(i,t2+.05,.5,lejos(i),1));
/* 2 categorías */const nc=[19,9,5,4],lc=nc.map((n,k)=>X.lugares(n,k+7));let u=0;const cola=sal.slice().reverse();nc.forEach((n,k)=>{for(let j=0;j<n;j++){const i=cola[u++];va(i,s(10)+.15+k*.3+j*.032,.52,en(cat[k],lc[k][j]),2.1,j%4==0);va(i,t3+.36,.05,lejos(i),0)}});cola.slice(u).forEach(i=>va(i,s(11),.4,lejos(i)));
/* 3 deuda */for(let j=0;j<5;j++){const i=120+j;K[i][0].fn=()=>({p:V(.6+j*.1,9.7,2),q:q0,s:1});va(i,s(15)-.32+j*.17,.42,()=>({p:V(-1.5,1,2.25),q:q0,s:.9}),.4,1);va(i,s(15)+.1+j*.17,.07,()=>({p:V(-1.5,1,2.2),q:q0,s:1e-4}),0)}
/* 5 casa y negocio */const lh=X.lugares(34,11);for(let j=0;j<34;j++){const i=130+j;va(i,t5+.55+j*.022,.5,en(jC,lh[j]),0,j%6==0);va(i,t6+.36,.05,lejos(i),0)}for(let j=0;j<18;j++){const i=166+j;va(i,s(22)+j*.055,.55,()=>({p:V(-.75,.6,2.8),q:q0,s:.75}),.3,j%4==0);va(i,s(22)+.55+j*.055,.08,()=>({p:V(-.75,.5,2.2),q:q0,s:1e-4}),0)}
/* 6 final */const lf=[80,66,76].map((n,k)=>X.lugares(n,k+20));let z=0;lf.forEach((l,k)=>l.forEach((sl,j)=>va(z++,Math.max(t6+.42,s(25)-.45)+k*.12+j*.013,.55,en(fi[k],sl),0,j%6==0)));
K.forEach(k=>k.sort((a,b)=>a.a-b.a));const ob=new THREE.Object3D(),qa=new THREE.Quaternion();
G.push(t=>{E.updateMatrixWorld();for(let i=0;i<N;i++){const k=K[i];let n=0;while(n+1<k.length&&k[n+1].a<=t)n++;const c=k[n],b=c.fn(t),w=cl((t-c.a)/c.d);if(w>=1||!n){ob.position.copy(b.p);ob.quaternion.copy(b.q);ob.scale.setScalar(b.s)}else{const a=k[n-1].fn(t),v=c.arc?w:w*w;ob.position.lerpVectors(a.p,b.p,v);ob.position.y+=c.arc*4*w*(1-w);ob.quaternion.copy(a.q).slerp(b.q,w);qa.setFromEuler(new THREE.Euler(w*6.283,0,w*6.283*(i%2?1:-1)));ob.quaternion.multiply(qa);ob.scale.setScalar(lp(a.s,b.s,w))}if(ob.position.y>9.5)ob.scale.setScalar(1e-4);ob.updateMatrix();X.mon.setMatrixAt(i,ob.matrix)}X.mon.instanceMatrix.needsUpdate=true});
/* cámara */const C=[[0,-.5,3.5,14.6,.05,2.75,0],[.01,.2,3,11.4,0,2.2,0,2.4],[s(2)-.25,.4,3.4,14,0,2.75,0,.8],[s(3)-.05,0,2.7,10.2,-.15,2.1,0,.6],[tb,0,3.9,17.4,0,3.55,0,.9],[s(8)-.15,.5,4.1,14.6,.05,3.85,0,.7],[t2,0,3.9,17.2,0,3.5,0,.6],[t3,-.7,3.9,16.4,-.05,3.55,0,.6],[t4,.6,3.9,16.6,.05,3.55,0,.6],[s(20)-.1,.25,3.7,16,.05,3.5,0,.4],[t5,-.5,3.9,17.2,0,3.55,0,.6],[t6,0,4.2,17.4,0,3.4,0,.7],[t7,0,3.4,16,0,3.15,0,2]];
G.push(t=>{let v=C[0].slice(1,7);for(const c of C.slice(1))if(t>c[0]){const k=io((t-c[0])/c[7]);v=v.map((x,i)=>lp(x,c[i+1],k))}const go=t=>[pe,ne].reduce((a,g)=>{const d=t-g.userData.A[0].i-.26;return a+(d>0&&d<.4?Math.sin(d*60)*.07*Math.exp(-d*9):0)},0);cam.position.set(v[0]+Math.sin(t*.9)*.12,v[1]+go(t),v[2]);cam.lookAt(v[3],v[4]+go(t),v[5]);X.dia(io((t-tb)/.8));R.render(E,cam)});
F.push(t=>G.forEach(g=>g(t)));
/* textos */const cc={c:'#fff'};
cap('Así está | tu *plata',[0,.8],s(2)-.1,{y:230,s:138,c:'#fff',ya:1});cap('¡Todo junto!',3,tb+.1,{y:270,s:132,c:'#fff'});
cap('Así organizás | tus *finanzas',[s(4),f(4)-.3],t1-.02,{y:200,s:108});
const paso=(x,a,b)=>{const e=el(W,'paso',x);an(e,t=>t<a||t>=b?null:{s:back((t-a)/.3)})};[[t1,t2],[t2,t3],[t3,t4],[t4,t5]].forEach(([a,b],i)=>paso(`Paso ${i+1} de 4`,a,b));paso('Y además',t5,t6);
an(el(W,'ej c','Datos de ejemplo'),t=>t<t1||t>=t2?null:{o:cl((t-t1)/.3)});an(el(W,'ej','Datos de ejemplo · Versión completa'),t=>t<t2+.4||t>=t6?null:{o:cl((t-t2-.4)/.3)});
cap('Lo que *entra',6,s(7)-.05,{y:250,s:112});cap('Y lo que *sale',7,s(8)-.05,{y:250,s:112});cap('Cuánto te | *queda',8,t2,{y:212,s:100});
cap('En qué | *se_te_va',10,s(11)-.05,{y:212,s:100});cap('Cada gasto, | *en_su_frasco',[s(11),f(12)],t3,{y:212,s:100});
cap('Lo que *debés',14,s(15)-.05,{y:250,s:112});cap('Cuánto te *falta',15,s(16)-.05,{y:250,s:104});cap('Y cuándo *vence',16,t4,{y:250,s:104});
cap('Lo que *viene',18,s(19)-.05,{y:250,s:112});cap('Llega el día…',19,s(20)-.08,{y:250,s:104});cap('¡Y *te_avisa!',20,t5,{y:250,s:116});
cap('¿Tenés un | emprendimiento?',21,s(22)-.05,{y:212,s:100});cap('Esa plata | va *aparte',[s(22),f(23)],t6,{y:212,s:100});
cap('Cada peso, | *en_su_lugar',[s(24),f(26)-.3],t7,{y:200,s:112});
an(el(W,'logo','<img src="img/logo.png" style="width:100%;display:block;border-radius:72px">','top:215px;z-index:52'),t=>t<t7?null:{s:back((t-t7)/.4)});const te=s(29)-.12;an(el(W,'cap','Empezá gratis','top:560px;font-size:104px;color:#1a1420'),t=>t<t7+.12?null:{y:(1-out((t-t7-.12)/.3))*50,o:cl((t-t7-.12)/.2)});an(el(W,'cta','rumbopa.com','top:730px;font-size:88px;z-index:52'),t=>t<te?null:{s:back((t-te)/.35)*(1+.015*Math.sin((t-te)*6))});ev(t7,'barrido');ev(te,'logro');
window.DUR=DUR;EV.sort((a,b)=>a[0]-b[0]);window.EVs=EV.filter(e=>e[0]>=0);await Promise.all([...document.images].map(i=>i.decode()));draw(0)})()
