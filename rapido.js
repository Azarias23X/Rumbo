/* Dos cosas para que nadie abandone:
   1) Anotar rápido (botón «+ Captura»): gasto, venta, idea o tarea con uno o dos campos. Rumbo completa el resto.
   2) Volver sin culpa: si pasaron 3 días o más, un toque reparte lo atrasado y se arranca limpio. */
(()=>{
const {T,addD,DT,r2,dl,cap1,negs,negId,inRange,finHist,finCopia,finComun,finSave,finBarra,finOpen,fUnit,AUTOC,capAmount,capUndo,ahora}=window.RB;
const LS={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ================= 1 · ANOTAR RÁPIDO ================= */
const TIPOS=[['gasto','Gasto'],['venta','Venta'],['idea','Idea'],['tarea','Tarea']];
const plata=t=>t==='gasto'||t==='venta';
/* «15.000», «15 mil», «15k», «1.500,50», «12.50» */
const monto=s=>{s=nz(s).replace(/\$/g,'').trim();if(/^\d+\.\d{1,2}$/.test(s))return Number(s);return capAmount(s)};
const historia=tipo=>{const t=tipo==='venta'?'ingreso':'egreso';return[...finHist(t,'personal'),...finHist(t,'biz')].sort((a,b)=>b.n-a.n||b.f.date.localeCompare(a.f.date))};
const destinos=()=>[['personal','Personal'],...negs().map(n=>[n.id,n.name])];
const donde=f=>f.scope==='biz'?negId(f):'personal';
let ov=null,vista=null;
const quitar=()=>{if(!ov)return;ov.remove();ov=null;if(vista)visualViewport.removeEventListener('resize',vista);vista=null};

/* barra de abajo: qué se anotó, corregir y deshacer */
function barra(txt,botones){
  let b=document.getElementById('finBar');if(b)b.remove();clearTimeout(finBarra.t);
  b=document.createElement('div');b.id='finBar';b.setAttribute('role','status');
  b.innerHTML=`<div class="fbt"><b>${esc(txt)}</b></div><div class="fbb">${botones.map((x,i)=>`<button type="button" data-i="${i}">${x[0]}</button>`).join('')}</div>`;
  b.onclick=e=>{const t=e.target.closest('button');if(!t)return;clearTimeout(finBarra.t);b.remove();botones[+t.dataset.i][1]()};
  document.body.appendChild(b);finBarra.t=setTimeout(()=>b.remove(),9000);
}
/* al marcar algo como hecho: un toque sin querer se puede volver atrás */
window.rumboHecha=(titulo,volver)=>{if(document.querySelector('.talk,.foco,.mnw.modo,.coach'))return;const t=String(titulo||'');barra('Hecha: '+(t.length>60?t.slice(0,58)+'…':t),[['Deshacer',volver]]);document.getElementById('finBar').classList.add('una')};
/* completa solo lo que no se preguntó: primero lo que ya anotaste igual, después el rubro por palabra */
function guardarPlata(tipo,concepto,m,dest,elegido){
  const type=tipo==='venta'?'ingreso':'egreso',k=nz(concepto).trim(),H=historia(tipo);
  const x=k&&(elegido||H.find(z=>z.k===k&&donde(z.f)===dest)),scope=dest==='personal'?'personal':'biz';
  const c=x?finCopia(x.f):{},a=!x&&type==='egreso'&&concepto&&AUTOC.find(z=>z[0].test(concepto)&&z[1]===scope);
  const met=finComun(H.filter(z=>donde(z.f)===dest),'method')||'Efectivo';
  const e=finSave({kind:'variable',nature:a&&a[3]||'necesario',sub:'',party:'',dest:'',destPct:100,method:met,projectId:'',clientId:'',...c,
    category:x?c.category:a?a[2]:type==='egreso'?'Otros':scope==='biz'?'Venta de productos':'Venta ocasional',
    type,scope,negId:scope==='biz'?dest:'',title:concepto||(tipo==='venta'?'Venta':'Gasto'),qty:1,amount:m,
    ded:x?r2((c._dedR||0)*m):0,date:T(),status:'pagado',rec:'',notes:'',files:{files:[],links:[]}});
  UI.finM=inRange(e.date)?UI.finM:'this';save();render();finBarra(e.id,x?c._dedR||0:0);
}
function guardarTexto(tipo,t){
  const it=tipo==='idea'?{kind:'idea',title:cap1(t)}:{...(parseLocal(t)[0]||{title:cap1(t),due:'',time:'',rec:false,priority:'med'}),kind:'tarea',amount:0};
  if(tipo==='tarea'&&parseLocal(t).length!==1)it.title=cap1(t);
  const made=capAdd([it]),id=made[0][1];if(it.rec&&window.recActivar)recActivar(id);render();
  const des=['Deshacer',()=>{capUndo(made);toast('Listo, no se anotó')}];
  barra(tipo==='idea'?'Idea guardada en tu Inbox':'Tarea anotada para '+(byId(S.tasks,id).due===T()?'hoy':dl(byId(S.tasks,id).due)),
    tipo==='idea'?[des]:[['Detallar',()=>openTaskModal(byId(S.tasks,id))],des]);
}
function abrir(tipo){
  quitar();const mem=LS.get('rumbo_rapido',{});tipo=TIPOS.some(t=>t[0]===tipo)?tipo:mem.tipo||(S.settings.prog?'tarea':'gasto');
  const val={m:'',c:'',t:''};let dest='',tocado=false;
  ov=document.createElement('div');ov.className='cap rap';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Anotar rápido');
  document.body.appendChild(ov);
  if(window.visualViewport){vista=()=>{if(ov){ov.style.height=visualViewport.height+'px';ov.style.top=visualViewport.offsetTop+'px';ov.style.bottom='auto'}};visualViewport.addEventListener('resize',vista);vista()}
  const $q=s=>ov.querySelector(s);
  const inicial=()=>{const d=destinos().map(x=>x[0]),g=mem[tipo];return d.includes(g)?g:tipo==='venta'?d[1]:'personal'};
  /* si el concepto ya se usó, va al mismo lugar que la última vez */
  const deduce=()=>{if(tocado)return;const k=nz(val.c).trim(),x=k&&historia(tipo).find(z=>z.k===k);dest=x?donde(x.f):inicial();pintaDest()};
  const pintaDest=()=>ov.querySelectorAll('[data-rd]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rd===dest));
  const sug=()=>{const c=$q('.fsug');if(!c)return;const q=nz(val.c).trim(),L=historia(tipo).filter(x=>!q||x.k.includes(q)).slice(0,4),m=monto(val.m);
    c.innerHTML=L.map(x=>`<button type="button" class="chip" data-rs="${esc(x.f.id)}">${esc(x.f.title)} · <span class="mono">${money(m||fUnit(x.f))}</span></button>`).join('');
    $q('.rap-s').hidden=!L.length};
  const ver=()=>{const m=monto(val.m),p=$q('#rapP');if(p)p.textContent=m?'$'+m.toLocaleString('es-AR',{minimumFractionDigits:m%1?2:0,maximumFractionDigits:2}):'';sug()};
  const ir=(x)=>{ /* guardar */
    if(plata(tipo)){const m=monto(val.m)||(x?fUnit(x.f):0);if(!(m>0)){toast('Poné el monto y listo');return $q('#rapM').focus()}
      const c=x?x.f.title:cap1(val.c.trim());if(x)dest=donde(x.f);mem.tipo=tipo;if(!x)mem[tipo]=dest;LS.set('rumbo_rapido',mem);const d=dest,t=tipo;quitar();guardarPlata(t,c,m,d,x)}
    else{const t=val.t.trim();if(!t){toast('Escribilo en pocas palabras');return $q('#rapT').focus()}mem.tipo=tipo;LS.set('rumbo_rapido',mem);const k=tipo;quitar();guardarTexto(k,t)}};
  const pintar=()=>{
    tocado=false;const p=plata(tipo),D=destinos();
    ov.innerHTML=`<form class="capw" novalidate><div class="row sp"><b class="cz" style="font-size:18px">Anotar rápido</b><button type="button" class="ibtn" data-r="x" aria-label="Cerrar">✕</button></div>
      <div class="rap-t" role="group" aria-label="Qué anotás">${TIPOS.map(([k,l])=>`<button type="button" data-rt="${k}" aria-pressed="${k===tipo}">${l}</button>`).join('')}</div>
      ${p?`<label class="rap-m"><span>$</span><input id="rapM" inputmode="decimal" enterkeyhint="next" autocomplete="off" maxlength="16" placeholder="Monto" aria-label="Monto"><b id="rapP" class="mono" aria-live="polite"></b></label>
      <input id="rapC" enterkeyhint="done" autocomplete="off" maxlength="80" placeholder="${tipo==='venta'?'¿Qué vendiste?':'¿En qué?'}" aria-label="Concepto">
      <div class="rap-s"><span class="sub">Un toque y queda anotado</span><div class="fsug"></div></div>
      <div class="rap-d" role="group" aria-label="Dónde va"><span class="sub">Va a</span>${D.map(([k,l])=>`<button type="button" class="chip" data-rd="${esc(k)}">${esc(l)}</button>`).join('')}</div>`
      :`<input id="rapT" enterkeyhint="done" autocomplete="off" maxlength="160" placeholder="${tipo==='idea'?'¿Qué se te ocurrió?':'¿Qué tenés que hacer?'}" aria-label="${tipo==='idea'?'Idea':'Tarea'}">
      ${tipo==='tarea'?'<div class="sub">Si escribís «mañana a las 10», la fecha se pone sola.</div>':''}`}
      <button class="btn alt rap-ok">${p?(tipo==='venta'?'Anotar venta':'Anotar gasto'):'Guardar'}</button>
      <div class="row sp rap-f"><button type="button" class="caphelp" data-r="voz">Decirlo por voz</button><button type="button" class="caphelp" data-r="mas">${tipo==='idea'?'':'Cargar con detalles'}</button></div>${!window.traerTexto?'':'<button type="button" class="caphelp" data-r="doc">Traer una nota o un documento</button>'}</form>`;
    if(p){$q('#rapM').value=val.m;$q('#rapC').value=val.c;$q('#rapM').oninput=e=>{val.m=e.target.value;ver()};$q('#rapC').oninput=e=>{val.c=e.target.value;deduce();sug()};
      $q('#rapM').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$q('#rapC').focus()}};deduce();ver();$q('#rapM').focus()}
    else{$q('#rapT').value=val.t;$q('#rapT').oninput=e=>{val.t=e.target.value};$q('#rapT').focus()}
    $q('form').onsubmit=e=>{e.preventDefault();ir()};
  };
  ov.onclick=e=>{
    if(e.target===ov)return quitar();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.r==='x')return quitar();
    if(d.r==='doc'){const t=plata(tipo)?'':val.t;quitar();return traerTexto(t)}
    if(d.r==='voz'){quitar();return openCapture({listen:true})}
    if(d.r==='mas'){const p=plata(tipo),pre={title:val.c,amount:monto(val.m)||'',type:tipo==='venta'?'ingreso':'egreso',scope:dest==='personal'?'personal':'biz',negId:dest==='personal'?'':dest,_mas:true},t=val.t;quitar();
      if(p){if(!window.esPro||!esPro()){go('finance');const m=document.getElementById('fsM'),c=document.getElementById('fsT');if(m){m.value=pre.amount;c.value=pre.title}return}return finOpen('',pre)}
      openTaskModal();const i=document.getElementById('mtT');if(i&&t)i.value=t;return}
    if(d.rt){if(d.rt===tipo)return;if(plata(d.rt)!==plata(tipo)){if(plata(tipo))val.t=val.t||val.c;else val.c=val.c||val.t}tipo=d.rt;return pintar()}
    if(d.rd){dest=d.rd;tocado=true;return pintaDest()}
    if(d.rs){const x=historia(tipo).find(z=>z.f.id===d.rs);if(x)ir(x)}
  };
  ov.onkeydown=e=>{if(e.key==='Escape')quitar()};
  pintar();
}
window.anotarRapido=abrir;
document.getElementById('quickBtn').onclick=()=>abrir();
/* ================= 2 · VOLVER SIN CULPA ================= */
const DIAS=3,POR_DIA=3,TOPE=14;                 /* hoy entra una sola: volver tiene que ser fácil */
const mas=(f,n)=>addD(f,n),entre=(a,b)=>Math.round((DT(b)-DT(a))/864e5);
/* último día con vida: lo que recuerda este equipo o lo que se hizo desde cualquier otro */
function ultimo(){
  const F=[LS.get('rumbo_visto','')],p=f=>F.push(String(f||'').slice(0,10)),h=T();
  (S.tasks||[]).forEach(t=>{p(t.updatedAt);p(t.doneAt)});(S.minor||[]).forEach(m=>p(m.doneAt));(S.habits||[]).forEach(x=>(x.checks||[]).forEach(p));
  (S.inbox||[]).forEach(i=>p(i.date));(S.finance||[]).forEach(f=>p(f.date));Object.keys((S.coach&&S.coach.log)||{}).forEach(p);((S.rpg&&S.rpg.events)||[]).forEach(e=>p(e.ts));
  return F.filter(f=>/^\d{4}-\d\d-\d\d$/.test(f)&&f<=h).sort().pop()||'';
}
function vencidas(){
  const h=T(),L=[];
  (S.tasks||[]).forEach(t=>{if(t.status!=='done'&&!t.luego&&t.due&&t.due<h)L.push({k:'tasks',o:t,f:'due',p:t.top3?0:{high:1,med:2,low:3}[t.priority]||2})});
  (S.minor||[]).forEach(m=>{if(!m.done&&!m.luego&&m.due&&m.due<h)L.push({k:'minor',o:m,f:'due',p:m.star?0:2})});
  if(S.settings.modo==='simple')(S.inbox||[]).forEach(i=>{if(i.date&&i.date<h)L.push({k:'inbox',o:i,f:'date',p:3})});
  return L.sort((a,b)=>a.p-b.p||b.o[b.f].localeCompare(a.o[a.f]));
}
/* lo importante primero, pocas cosas por día; lo que no entra en dos semanas queda sin fecha */
function limpiar(){
  const L=vencidas(),h=T(),c={};if(!L.length)return;
  const ocupa=f=>{if(c[f]==null)c[f]=[...(S.tasks||[]).filter(t=>t.status!=='done'&&t.due===f),...(S.minor||[]).filter(m=>!m.done&&m.due===f)].length;return c[f]};
  const antes=L.map(({k,o,f})=>[k,o.id,f,o[f],o.rem,o.luego,o.updatedAt]);let d=0,hoy=0;
  L.forEach(({k,o,f})=>{
    while(d<TOPE&&ocupa(mas(h,d))>=(d?POR_DIA:1))d++;
    if(d>=TOPE&&f==='due'){o.due='';o.luego=true;delete o.rem}
    else{const n=mas(h,Math.min(d,TOPE-1));c[n]=ocupa(n)+1;o[f]=n;if(n===h)hoy++;
      if(o.rem){const r=n+o.rem.slice(10);if(r>h+'T'+ahora())o.rem=r;else delete o.rem}}
    if(k==='tasks')o.updatedAt=h;
  });
  save();render();
  barra(hoy===L.length?'Listo. Quedó para hoy, sin nada atrasado.':hoy?'Listo. Una para hoy y el resto repartido de a poco.':'Listo. Repartido de a poco en los próximos días.',[['Deshacer',()=>{
    antes.forEach(([k,id,f,v,rem,luego,up])=>{const o=byId(S[k]||[],id);if(!o)return;o[f]=v;if(rem)o.rem=rem;if(luego)o.luego=luego;else delete o.luego;if(up)o.updatedAt=up});save();render();toast('Volvió todo como estaba')}]]);
}
window.arrancarLimpio=limpiar;
let abierta=false;
function saludo(){
  abierta=true;const n=(S.settings.userName||'').trim().split(' ')[0],o=document.createElement('div');
  o.className='cap vuelta';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','vuT');
  o.innerHTML=`<div class="capw" tabindex="-1" style="outline:0"><h2 id="vuT">Volviste${n?', '+esc(n):''}. ¿Arrancamos limpio desde hoy?</h2><p>${vencidas().length===1?'Te quedó una sola cosa de antes: la paso a los próximos días.':'Dejo una cosa para hoy, la más importante, y reparto el resto en los próximos días.'} No se borra nada.</p><button class="btn alt" data-v="si">Arrancar limpio</button><button class="btn ghost" data-v="no">Dejar todo como está</button></div>`;
  const cerrar=()=>{o.remove();abierta=false;window.rumboVuelta=false};
  o.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;cerrar();S.settings.mnPop=T();if(b.dataset.v==='si'){if(typeof go==='function')go('today');limpiar()}else save()};
  o.onkeydown=e=>{if(e.key==='Escape')cerrar()};
  document.body.appendChild(o);o.querySelector('.capw').focus({preventScroll:true});
}
const tapado=()=>document.hidden||document.getElementById('modalRoot').children.length>0||!!document.querySelector('.ptd,.tvid,.foco,.rsm,.coach,.namegate,.cap,.sheet,.cta,.wrp,.talk,.caminos,.abub');
const toca=()=>{const u=ultimo();return !!u&&entre(u,T())>=DIAS&&!!(LS.get('rumbo_visto','')||S.settings.userName)};
let reloj=0;
/* espera a que se vea la pantalla y a que baje lo hecho en otros equipos; mientras, los demás avisos se callan (rumboVuelta) */
function mirar(n=0){
  clearTimeout(reloj);if(abierta)return;
  if(!toca()){window.rumboVuelta=false;if(!tapado())LS.set('rumbo_visto',T());return}
  window.rumboVuelta=vencidas().length>0;
  const sinc=window.rumboSync?rumboSync():'';
  if((tapado()||(n<5&&sinc==='subiendo'))&&n<400){reloj=setTimeout(()=>mirar(n+1),n<8?700:3000);return}
  if(tapado())return;
  LS.set('rumbo_visto',T());
  if(vencidas().length)saludo();else{window.rumboVuelta=false;toast('Qué bueno verte de nuevo. Tu rumbo sigue acá.')}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(mirar,400)});
addEventListener('load',()=>setTimeout(mirar,900));
if(toca()&&vencidas().length)window.rumboVuelta=true;
document.addEventListener('click',e=>{if(e.target.closest('[data-limpio]'))limpiar()});
})();
