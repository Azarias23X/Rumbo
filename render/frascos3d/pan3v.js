(async(p,g)=>{const V=f=>p.evaluate(f);await V(()=>{S.settings.modo='simple';S.finance=[];S.tasks=[];S.minor=[];S.inbox=[];S.habits=[];S.rpg.events=[];S.coach={log:{},skip:day()};save();go('today');scrollTo(0,0)});
await p.addStyleTag({content:'#capFab{display:flex!important}.legal,.tut-q{display:none!important}'});await g('j0');
const caja={},at=async(k,s)=>{const q=await p.locator(s).first().boundingBox();caja[k]=[q.x+q.width/2,q.y+q.height/2,q.width,q.height].map(Math.round)};
await at('fab','#capFab');await p.locator('#capFab').tap();await g('o0');await at('go','#capGo');
const w='pagar la luz, comprar pilas, llamar a mamá, sacar turno, regar la planta'.split(', ');for(let i=1;i<=5;i++){await p.locator('.cap textarea').fill(w.slice(0,i).join(', '));await g('o'+i)}
await p.locator('#capGo').tap();await p.waitForTimeout(900);await g('o6');console.log(await V(()=>document.querySelector('.cap')?.innerText+JSON.stringify([S.tasks.map(t=>t.title),S.minor,S.inbox])));
await V(()=>{document.querySelectorAll('.cap,#finBar').forEach(e=>e.remove());render()});await g('o7');
await V(()=>{S.tasks=[];S.inbox=[];const m=(id,t)=>({id,title:t,done:false,due:day(),min:5});S.minor=[m('a','Sacar turno al dentista'),m('b','Comprar yerba'),m('c','Responder el mail')];save();render()});await g('t0');
await at('star','[data-sm=star]');await p.locator('[data-sm=star]').first().tap();await g('t1');await at('ok','[data-sm=ok]');await p.locator('[data-sm=ok]').first().tap();await g('t2');console.log(JSON.stringify(caja));fs.writeFileSync('caja3.json',JSON.stringify(caja))})
