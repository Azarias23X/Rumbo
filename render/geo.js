// Exporta del mapa de la app las posiciones que usa el renderizador (ejecutar con el mapa SIN imágenes 3D)
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'..');
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';if(p==='/config.js')return r.end('window.RUMBO_CONFIG={}');fs.readFile(path.join(R,p),(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',p.endsWith('.js')?'text/javascript':'text/html;charset=utf-8');r.end(d)})});
(async()=>{await new Promise(r=>srv.listen(8776,r));const b=await chromium.launch();const c=await b.newContext({viewport:{width:400,height:800},serviceWorkers:'block'});const p=await c.newPage();await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.goto('http://localhost:8776/');await p.waitForTimeout(700);
await p.evaluate(()=>{S=demoState();__fin();S.settings.userName='Ana';save();document.querySelectorAll('.namegate,.coach').forEach(e=>e.remove());go('rpg')});await p.waitForTimeout(1500);
const G=await p.evaluate(()=>{const m=document.getElementById('rmap'),base=m.getCTM().inverse();
const ob=[...m.querySelectorAll('[data-ob]')].map(e=>{const[s,key]=e.dataset.ob.split('|');if(/ship|buoy|boss/.test(s))return null;const u=e.querySelector('use'),t=base.multiply(e.parentNode.getCTM());const st=/^s\d/.test(key);const x=st?+u.getAttribute('x'):t.e,y=st?+u.getAttribute('y'):t.f;return{s,key,x:Math.round(x*10)/10,y:Math.round(y*10)/10,st}}).filter(Boolean);
const coast=[0,1,2,3,4,5].map(k=>m.querySelector(`#ic${k} path`).getAttribute('d'));
const road=[...m.querySelectorAll(':scope>path')].find(e=>e.getAttribute('stroke')==='#dcb878').getAttribute('d');
const rivers=[...m.querySelectorAll('.isl path[stroke="#6cc4ea"]')].map(e=>({k:+e.closest('.isl').dataset.k,d:e.getAttribute('d')}));
const ponds=[...m.querySelectorAll(':scope>g>ellipse[fill^="url(#g"]')].map(e=>{const t=base.multiply(e.parentNode.getCTM());return{x:t.e,y:t.f,rx:+e.getAttribute('rx'),ry:+e.getAttribute('ry'),ice:/gIce/.test(e.getAttribute('fill'))}});
const planks=[...m.querySelectorAll('g[transform*="rotate"]>rect[width="34"]')].map(e=>{const a=e.parentNode.getAttribute('transform').match(/-?[\d.]+/g).map(Number);return{x:a[0],y:a[1],a:a[2]}});
const bridges=[...m.querySelectorAll(':scope>path[stroke="#4a2c12"][stroke-width="17"]')].map(e=>e.getAttribute('d').match(/-?[\d.]+/g).map(Number));
const fires=[...m.querySelectorAll('.flame')].filter((_,i)=>i%3===0).map(e=>{const t=base.multiply(e.parentNode.getCTM());return[t.e,t.f]});
return{ob,coast,road,rivers,ponds,planks,bridges,fires}});
fs.writeFileSync(path.join(__dirname,'geo.json'),JSON.stringify(G));console.log(G.ob.length,G.rivers.length,G.ponds.length,G.planks.length,G.bridges.length,G.fires.length);await b.close();srv.close()})();
