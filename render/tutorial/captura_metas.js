// Pantallas del video 07 (Metas y Estrategia). Uso: node captura_metas.js carpeta
process.chdir(process.argv[2]);const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../..');
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';if(p==='/config.js')return r.end('window.RUMBO_CONFIG={}');fs.readFile(path.join(R,p),(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',p.endsWith('.js')?'text/javascript':p.endsWith('.webp')?'image/webp':p.endsWith('.css')?'text/css':'text/html;charset=utf-8');r.end(d)})});
(async()=>{await new Promise(r=>srv.listen(8891,r));const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:3,serviceWorkers:'block',isMobile:true,hasTouch:true});const p=await c.newPage();await p.clock.install({time:new Date('2027-01-20T10:00:00')});p.on('pageerror',e=>console.log(e.message));await p.goto('http://localhost:8891/');await p.waitForTimeout(800);
const clean=()=>p.evaluate(()=>{document.querySelectorAll('.namegate,.coach,.abub,.toast,.talk,.cta,.tvid,.caminos,.ptd').forEach(e=>e.remove())});
await p.evaluate(()=>{S=demoState();__fin();S.settings.userName='Ana';S.settings.theme='light';S.settings.preSeen=day();S.settings.wrapSeen=day().slice(0,7);S.settings.nameAsked=true;S.settings.caminos=['todo'];S.settings.tutBoton=false;S.settings.monthlyGoal=S.settings.monthlyGoal||4000;S.settings.modules=Object.fromEntries(MOD_LIST.map(m=>[m.id,true]));save();closeModal();go('strategy')});await p.waitForTimeout(1500);await clean();
const hide=()=>p.evaluate(()=>{document.querySelectorAll('body *').forEach(e=>{if(getComputedStyle(e).position==='fixed'&&!e.closest('#modalRoot'))e.style.visibility='hidden'})});
const rects={};
const tall=async(n,sel)=>{await p.setViewportSize({width:390,height:1700});await p.waitForTimeout(600);await clean();await hide();await p.screenshot({path:n+'.png'});rects[n]=await p.evaluate(sel=>{const o={};for(const [k,q] of Object.entries(sel)){const e=typeof q==='string'?document.querySelector(q):null;if(e){const r=e.getBoundingClientRect();o[k]=[r.x,r.y,r.width,r.height]}}return o},sel)};
await tall('pan',{tabs:'[data-act="st.tab"]',vision:'#view .card:not(.grid):not(.row)'});
await p.evaluate(()=>[...document.querySelectorAll('[data-act="st.tab"]')].find(e=>/Metas/.test(e.textContent)).click());
await tall('okr',{newbtn:'[data-act="okr.new"]',card:'#view .card.grid',kr:'#view .card-in',check:'#view [data-act="kr.check"],#view [data-act*="check"]',tab:'[data-act="st.tab"]:nth-of-type(2)'});
await p.setViewportSize({width:390,height:780});await clean();
const m=()=>p.evaluate(()=>(document.querySelector('#modalRoot')?.textContent||'').trim().slice(0,30));
await p.evaluate(()=>{closeModal();document.querySelector('[data-act="okr.new"]').click()});await p.waitForTimeout(700);await clean();
console.log(await p.evaluate(()=>[...document.querySelectorAll('#modalRoot input,#modalRoot textarea,#modalRoot select,#modalRoot button')].map(e=>e.tagName+' '+(e.id||'')+' '+(e.dataset.act||'')+' '+(e.placeholder||e.textContent.slice(0,30))).join('\n')));
await p.screenshot({path:'form0.png'});
const F=p.locator('#modalRoot input[type=text],#modalRoot input:not([type])').first(),why=p.locator('#modalRoot textarea').first();
const TT='Ponerme en forma',WW='Quiero tener más energía durante el día.';
for(let i=0;i<=10;i++){await F.fill(TT.slice(0,Math.round(TT.length*i/10)));await p.screenshot({path:'ty'+i+'.png'})}
for(let i=1;i<=10;i++){await why.fill(WW.slice(0,Math.round(WW.length*i/10)));await p.screenshot({path:'ty'+(10+i)+'.png'})}
await p.locator('#modalRoot button',{hasText:'Agregar resultado'}).click();await p.waitForTimeout(400);
const down=()=>p.evaluate(()=>{const m=[...document.querySelectorAll('#modalRoot *')].find(e=>e.scrollHeight>e.clientHeight+40&&/auto|scroll/.test(getComputedStyle(e).overflowY));m&&(m.scrollTop=m.scrollHeight)});
const kr=p.locator('#modalRoot input[placeholder*="Resultado"]').first(),N=p.locator('#modalRoot input[data-num]'),U=p.locator('#modalRoot input[placeholder=unidad]'),K='Correr 5 km sin parar';
let n=0;const st=async()=>{await down();await p.waitForTimeout(80);await p.screenshot({path:'kr'+(n++)+'.png'})};
await st();for(let i=1;i<=8;i++){await kr.fill(K.slice(0,Math.round(K.length*i/8)));await st()}await N.nth(2).fill('5');await st();await U.fill('km');await st();
await p.evaluate(()=>closeModal());await p.waitForTimeout(500);await p.evaluate(()=>{closeModal();document.querySelector('#view [data-act="okr.chk"]').click()});await p.waitForTimeout(600);console.log('modal',await m());await p.screenshot({path:'check.png'});
fs.writeFileSync('rects.json',JSON.stringify(rects));await b.close();srv.close()})();
