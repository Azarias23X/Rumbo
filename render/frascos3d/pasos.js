(async(p,g)=>{const bar=v=>p.evaluate(v=>[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).position==='fixed'&&e.innerText.includes('Estrategia')).forEach(e=>e.style.visibility=v),v);
const caja={},at=async(k,l)=>{const q=await l.boundingBox();caja[k]=[q.x+q.width/2,q.y+q.height/2,q.width,q.height].map(Math.round)};
/* 1 simple: solo personal */
await p.evaluate(()=>{window._biz=S.finance.filter(f=>f.scope==='biz');S.finance=S.finance.filter(f=>f.scope!=='biz'&&f.title!=='Cena con amigos'&&f.title!=='Sueldo');const k=S.finance.filter(f=>f.date<day().slice(0,8)+'15');save();render();scrollTo(0,0)});
await p.evaluate(()=>{window._g=S.finance;S.finance=[];render()});await g('s0');
const M=p.locator('#fsM'),Q=p.locator('#fsT');await at('monto',M);await at('gaste',p.locator('[data-id=egreso]').first());await at('cobre',p.locator('[data-id=ingreso]').first());
const esc=async(m,q,k)=>{let i=0;for(const s of[m.slice(0,2),m.slice(0,4),m]){await M.fill(s);await g(k+ ++i)}await Q.fill(q);await g(k+ ++i)};
await esc('1200000','Sueldo','c');await p.locator('[data-id=ingreso]').first().tap();await g('s1');
await p.evaluate(()=>{S.finance=[...S.finance,..._g];render()});await g('s2');
await esc('45000','Cena con amigos','d');await p.locator('[data-id=egreso]').first().tap();await g('s3');await at('saldo',p.locator('.fin-saldo'));console.log(await p.evaluate(()=>document.querySelector('.fin-saldo').innerText));
/* 2 detalle */
await p.evaluate(()=>{S.finance.push(..._biz);S.settings.finModo='det';UI.finTab='personal';render();scrollTo(0,0)});await bar('hidden');
const c=p.locator('.card',{has:p.locator('b',{hasText:'¿En qué gasto?'})}).last();await c.evaluate(e=>{let q=e;while(q&&!(q.scrollHeight>q.clientHeight+20&&/auto|scroll/.test(getComputedStyle(q).overflowY)))q=q.parentElement;q=q||document.scrollingElement;const d=e.getBoundingClientRect().top-150;q.scrollTop+=d;console.log(q.tagName,q.className,d)});console.log(await c.evaluate(e=>e.getBoundingClientRect().top));
const N=14;for(let i=0;i<=N;i++){await c.evaluate((e,k)=>{const o=x=>1-(1-x)**3;e.querySelectorAll('.hb2').forEach((h,j)=>{const i=h.querySelector('i'),m=h.querySelector('.mono');i.dataset.w??=i.style.width;m.dataset.v??=m.innerText;const q=o(Math.max(0,Math.min(1,k*1.7-j*.09)));i.style.width=parseFloat(i.dataset.w)*q+'%';m.innerText='$'+Math.round(+m.dataset.v.replace(/\D/g,'')*q).toLocaleString('es-AR')})},i/N);await p.waitForTimeout(20);await p.screenshot({path:`img/b${i}.png`})}await at('barras',c);
/* 3 deuda */
await p.evaluate(()=>{const f={files:[],links:[]};window._pg=n=>Array.from({length:n},(_,i)=>({id:'p'+i,amount:50000,date:`2026-${String(7+i).padStart(2,'0')}-25`,note:'Cuota '+(i+1)+'/12'}));S.debts=[{id:'d1',title:'Heladera en cuotas',kind:'tarjeta',scope:'personal',creditor:'',principal:600000,total:600000,rate:0,ratePer:'mensual',installments:12,instAmount:50000,takenDate:'2026-06-25',dueDate:'',firstDue:'2026-07-25',lateFee:0,remind:7,pays:_pg(6),files:f,purpose:'',notes:''}];UI.finTab='deu';render();scrollTo(0,0)});await bar('hidden');await g('u0');await at('pagar',p.locator('[data-act="debt.pay"]').first());await at('deuda',p.locator('.card',{has:p.locator('[data-act="debt.pay"]')}).last());
await p.evaluate(()=>{S.debts[0].pays=_pg(7);S.debts[0].pays[6].date='2027-01-20';render()});await bar('hidden');await g('u1');
/* 4 previstos */
await p.evaluate(()=>{const m=(id,title,amount,date,category,type='egreso',rec='')=>({id,title,amount,date,category,type,rec,scope:'personal',party:'',notes:'',status:'previsto'});window._P=[m('a','Seguro del auto',65000,'2027-01-27','Transporte'),m('b','Cobro de un trabajo',150000,'2027-01-29','Extra','ingreso'),m('c','Alquiler',420000,'2027-02-02','Vivienda','egreso','mensual')];S.plan=[];UI.finTab='pre';render();scrollTo(0,0)});await bar('hidden');await g('v0');
for(let i=1;i<=3;i++){await p.evaluate(i=>{S.plan=_P.slice(0,i);render()},i);await bar('hidden');await g('v'+i)}
await p.evaluate(()=>scrollTo(0,200));await g('v4');
await p.clock.setFixedTime(new Date('2027-01-27T11:00:00-03:00'));await p.evaluate(()=>{render();scrollTo(0,0)});await bar('hidden');await g('v45');await p.locator('[data-act="fin.popup"]').first().tap();await g('v5');
/* 5 emprendimiento */await p.clock.setFixedTime(new Date('2027-01-20T11:00:00-03:00'));
await p.evaluate(()=>{document.querySelector('#modalRoot').innerHTML='';S.plan=[];S.debts=[];UI.finTab='res';render();scrollTo(0,0)});await bar('hidden');await g('w0');
fs.writeFileSync('caja.json',JSON.stringify(caja));console.log(JSON.stringify(caja))})
