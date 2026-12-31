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
await p.addStyleTag({content:'.toast,#toast,.abub,.coach,.talk{display:none!important}'});
await p.evaluate(()=>{S.rpg.tod='day';S.rpg.wx='clear';S.rpg.streak=4;S.rpg.lastDay=day();save()});await p.evaluate(()=>{S.rpg.xp=10;go('rpg')});await f('rpg0',1500);
await p.addStyleTag({content:'.aldogo{display:none!important}'});

await p.addStyleTag({content:'*,*:before,*:after{animation-play-state:paused!important;transition:none!important}#capFab{display:none!important}'});
const N=54;for(let i=0;i<N;i++){const r=await p.evaluate(x=>{S.rpg.xp=x;render();const m=document.querySelector('.mapscroll');m.closest('.mapwrap').scrollIntoView({block:'start'});const a=[...m.querySelectorAll('image')].find(e=>/aldo_body/.test(e.getAttribute('href')));window.__s??=m.scrollTop+a.getBoundingClientRect().top-m.getBoundingClientRect().top-470;m.scrollTop=window.__s;const q=a.getBoundingClientRect(),w=m.getBoundingClientRect();return[m.scrollTop,m.scrollHeight,w.top,w.height,q.x+q.width/2,q.y+q.height/2].map(Math.round)},4+i/(N-1)*372);if(i%18==0)console.log(r.join());await f('m'+i,i?60:900)}
process.exit()})()
