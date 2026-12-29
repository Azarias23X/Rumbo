// Genera las imágenes del mapa en ../mapa. Uso: node render/geo.js (solo si cambió el mapa) && node render/run.js
// Necesita la carpeta arte/ y three.js (npm i three@0.170 dentro de render/).
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(ROOT,'mapa');
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=u.startsWith('/arte/')?ROOT+u:u.startsWith('/three/')?__dirname+'/node_modules'+u:__dirname+u;fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;console.log('404',u);return r.end()}r.setHeader('content-type',/\.m?js$/.test(f)?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');r.end(d)})});
const ALDO=['body','capa','capaRoja','capaReal','eyes','eyesc','brows','browsi','smile','frown','smirk','open','hat_base','hat_tricorn','hat_wizard','hat_laurel','goggles','staff','lantern','gem','sun'];
const JOBS=[...ALDO.map(l=>['aldo_'+l,'p=aldo&l='+l,480,'personajes']),...['golem','treant','rey','barco'].map(n=>[n,'p='+n,{golem:480,treant:480,rey:360,barco:264}[n],'personajes']),...[0,1,2,3,4,5].map(k=>['isla'+k,'k='+k,1200]),...[0,1,2,3,4].map(b=>['puente'+b,'b='+b,1200]),['aspas','w=1',132]];
(async()=>{fs.mkdirSync(OUT,{recursive:true});await new Promise(r=>srv.listen(8778,r));const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
for(const[name,q,w,page='mapa'] of JOBS.filter(j=>!process.argv[2]||process.argv.slice(2).some(a=>j[0].startsWith(a)))){const p=await b.newPage();p.on('pageerror',e=>console.log(name,e.message));await p.goto(`http://localhost:8778/${page}.html?`+q);await p.waitForFunction('window.done',null,{timeout:400000});
 const d=await p.evaluate(w=>{const c=document.querySelector('canvas'),o=document.createElement('canvas');o.width=w;o.height=Math.round(c.height*w/c.width);const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,o.width,o.height);return o.toDataURL('image/webp',.86)},w);
 fs.writeFileSync(path.join(OUT,name+'.webp'),Buffer.from(d.split(',')[1],'base64'));console.log(name,fs.statSync(path.join(OUT,name+'.webp')).size);await p.close()}
await b.close();srv.close()})();
