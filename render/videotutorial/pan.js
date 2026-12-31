const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');const R='/home/user/Rumbo';
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';fs.readFile(path.join(R,p),(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',{'.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.glb':'model/gltf-binary','.css':'text/css'}[path.extname(p)]||'text/html;charset=utf-8');r.end(d)})});
setTimeout(()=>process.exit(1),110000);
(async()=>{await new Promise(r=>srv.listen(8891,r));const b=await chromium.launch(),p=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:2.7,isMobile:true,hasTouch:true,locale:'es-AR',userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36',serviceWorkers:'block'});await p.route(u=>u.hostname!=='localhost',r=>r.abort());p.on('pageerror',e=>console.log('ERR',e.message));
const caja={},f=async(n,w=350)=>{await p.waitForTimeout(w);await p.screenshot({path:`img/${n}.png`})};
const pos=async(k,sel)=>{const r=await p.evaluate(s=>{const e=typeof s==='string'?document.querySelector(s):null;if(!e)return null;const q=e.getBoundingClientRect();return[q.x+q.width/2,q.y+q.height/2,q.width,q.height].map(Math.round)},sel);caja[k]=r;console.log(k,r)};
const tt=s=>p.getByText(s,{exact:false}).locator('visible=true').first();
await p.goto('http://localhost:8891/');await f('portada',1500);
await tt('Continuar en el navegador').tap();await p.waitForTimeout(300);await tt('Seguir sin cuenta').tap();await p.waitForTimeout(300);await p.locator('.namegate input').fill('Ana');await tt('Continuar').tap().catch(()=>{});await f('modo',800);
await pos('modo','[data-modo=simple]');await pos('prof','[data-modo=profunda]');
await p.locator('[data-modo=simple]').tap();
await p.evaluate(()=>{S.minor=[];S.tasks=[];S.inbox=[];S.habits=[];S.finance=[];S.coach={log:{},skip:day()};Object.assign(S.settings,{tutBoton:false,preSeen:day(),wrapSeen:day().slice(0,7),mnPop:day()});S.settings.tut=S.settings.tutAuto=Object.fromEntries((window.RUMBO_TUTORIAL||[]).map(v=>[v.id,1]));save();render()});
await p.addStyleTag({content:'.legal,#rsmCard,.tut-q,#tutBtn{display:none!important}#smIn{caret-color:transparent}'});
await f('hoy0',900);await pos('in','#smIn');await pos('anotar','#smForm .btn');
const w='Pagar la luz';await p.locator('#smIn').tap();for(let i=1;i<=w.length;i++){await p.evaluate(v=>document.querySelector('#smIn').value=v,w.slice(0,i));await f('esc'+i,30)}
await p.locator('#smForm .btn').tap();await p.waitForTimeout(100);await f('an1',500);
let k=1;for(const t of ['Llamar a mamá','Terminar el informe','Comprar pan','Ordenar el placard']){await p.locator('#smIn').fill(t);await p.locator('#smForm .btn').tap();await p.evaluate(()=>document.activeElement.blur());await f('an'+ ++k,500)}
await p.waitForTimeout(3500);await f('lista');
console.log(await p.evaluate(()=>[...document.querySelectorAll('.sm-fila')].map(e=>{const s=e.querySelector('.sm-st').getBoundingClientRect(),o=e.querySelector('.sm-ok').getBoundingClientRect();return e.innerText.trim()+' st '+[s.x+s.width/2,s.y+s.height/2]+' ok '+[o.x+o.width/2,o.y+o.height/2]}).join('\n')));
let j=0;for(const t of ['Pagar la luz','Terminar el informe','Llamar a mamá']){const l=p.locator('.sm-fila',{hasText:t}).locator('.sm-st');const q=await l.boundingBox();caja['st'+ ++j]=[q.x+q.width/2,q.y+q.height/2];await l.tap();await f('st'+j,500)}
for(const t of ['Pagar la luz','Llamar a mamá']){const l=p.locator('.sm-fila',{hasText:t}).locator('.sm-ok');const q=await l.boundingBox();const n=t[0];caja['ok'+n]=[q.x+q.width/2,q.y+q.height/2];await l.tap();for(let i=0;i<8;i++)await f('ok'+n+i,60);await p.waitForTimeout(3500);await f('ok'+n+'f')}
await p.evaluate(()=>go('finance'));await f('fin0',900);await p.evaluate(()=>go('habits'));await f('hab0',900);await p.evaluate(()=>go('rpg'));await f('rpg0',3000);
fs.writeFileSync('caja.json',JSON.stringify(caja));console.log(JSON.stringify(caja));process.exit()})()
