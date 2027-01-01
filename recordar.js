/* Recordatorios de tareas: la campanita, el aviso al equipo y la tarjeta que aparece un rato en Hoy.
   Cada tarea o cosa chica guarda su aviso en o.rem = 'AAAA-MM-DDTHH:MM' (hora local). ref = 't:id' | 'm:id' | 'i:id' */
(()=>{
const svg=(d,n)=>`<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CAMP='<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>';
const DIAS=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.toLocaleDateString('en-CA')+'T'+p2(d.getHours())+':'+p2(d.getMinutes()),ya=()=>iso(new Date());
const dia=f=>{if(f===day())return 'Hoy';if(f===day(1))return 'Mañana';const d=new Date(f+'T12:00:00');return f>day()&&f<=day(6)?DIAS[d.getDay()]:DIAS[d.getDay()].slice(0,3)+' '+d.getDate()+'/'+(d.getMonth()+1)};
const texto=r=>dia(r.slice(0,10))+' '+r.slice(11);
const guardada=ref=>{const [k,...r]=String(ref).split(':'),id=r.join(':');return {k,id,o:byId((k==='t'?S.tasks:k==='m'?S.minor:S.inbox)||[],id)}};
const lista=()=>[...(S.tasks||[]).filter(t=>t.status!=='done').map(o=>({k:'t',o})),...(S.minor||[]).filter(m=>!m.done).map(o=>({k:'m',o}))].filter(x=>x.o.rem);
const subir=()=>{if(window.__sw)window.__sw();if(window.rumboServer)window.rumboServer.tick()};   /* enseguida: la persona puede cerrar la app */

/* ---------- avisos para el equipo ---------- */
window.recAvisos=()=>lista().filter(x=>x.o.rem>iso(new Date(Date.now()-18*36e5))).sort((a,b)=>a.o.rem.localeCompare(b.o.rem)).slice(0,60)
  .map(x=>({id:'rec:'+x.o.id+':'+x.o.rem,at:new Date(x.o.rem+':00').getTime(),title:x.o.title.slice(0,190),body:'Me pediste que te lo recuerde.',url:('./?rec='+encodeURIComponent(x.k+':'+x.o.id)).slice(0,99)}));
const conf=()=>S.settings.notif||{};
const permiso=()=>!('Notification' in window)?'no':Notification.permission;
const activos=()=>permiso()==='granted'&&!!conf().on;
/* pide permiso solo para lo que la persona agendó: no prende los demás avisos de Rumbo */
async function activar(){
  if(!('Notification' in window)||activos()){subir();return activos()}
  let p=permiso();if(p==='default')try{p=await Notification.requestPermission()}catch(e){}
  if(p==='granted'&&!conf().on){S.settings.notif=Object.assign({},conf(),{on:true,solo:true});save()}
  subir();return activos();
}
const recientes=new Set();                     /* lo agendado en este rato: se avisa a su hora, no enseguida */
document.addEventListener('visibilitychange',()=>{if(!document.hidden)recientes.clear()});
window.recActivar=id=>{if(id)recientes.add(id);return activar()};
function estado(){
  if(activos()){
    const s=window.rumboServer&&window.rumboServer.state().pushState;
    return s==='login'?'Te aviso con Rumbo abierto. Para recibirlo con la app cerrada, iniciá sesión.':s==='server'||s==='nosupport'?'Te aviso con Rumbo abierto en este equipo.':'Te llega la notificación a este equipo.';
  }
  if(permiso()==='denied')return 'Las notificaciones están bloqueadas en este equipo. Se habilitan en los ajustes del navegador. Igual te lo muestro al abrir Rumbo.';
  if(permiso()==='no')return 'Este navegador no permite notificaciones. En iPhone: Compartir → «Agregar a inicio» y abrila desde ese ícono. Igual te lo muestro al abrir Rumbo.';
  if(permiso()==='granted')return 'Te llega la notificación a este equipo.';
  return 'Al guardar te pido permiso para enviarte la notificación.';
}

/* ---------- campanita ---------- */
window.recDia=dia;window.recAhora=ya;
window.recChip=(r,soloHora)=>`<span class="rec-t">${svg(CAMP,13)}${soloHora?r.slice(11):texto(r)}</span>`;
window.recBoton=(ref,o)=>{const on=o.rem&&o.rem>ya();return `<button type="button" class="rec-b ${on?'on':''}" data-rec="${esc(ref)}" aria-label="${on?'Aviso: '+texto(o.rem)+'. Cambiar':'Avisarme'}" title="${on?'Te aviso: '+texto(o.rem):'Avisarme'}">${svg(CAMP,20)}</button>`};
/* al hablarle al micrófono: qué avisos quedaron y si falta el permiso */
window.recCaptura=made=>{
  const L=made.filter(([k])=>k==='tasks'||k==='minor').map(([k,id])=>({ref:(k==='tasks'?'t:':'m:')+id,o:byId(S[k],id)})).filter(x=>x.o&&x.o.rem);
  if(!L.length)return '';
  L.forEach(x=>recientes.add(x.o.id));if(permiso()==='granted')activar();
  return L.map(x=>`<div class="row sp" style="gap:8px;margin-top:6px"><span class="rec-t" style="font-size:13px">${svg(CAMP,15)}Te aviso: ${texto(x.o.rem)}</span><button type="button" class="btn ghost xs" data-rec="${esc(x.ref)}">Cambiar</button></div>`).join('')
    +(permiso()==='granted'?'':permiso()==='default'?'<button type="button" class="btn sm" data-recon style="margin-top:6px">Permitir notificaciones</button>':`<div class="sub">${estado()}</div>`);
};

/* ---------- elegir cuándo ---------- */
const horaDe=o=>[o.hora,o.timeBlock].find(x=>/^\d\d:\d\d$/.test(x||''))||'';
function opciones(o){
  const h=new Date(),L=[],en=new Date(Date.now()+36e5);
  L.push(['En 1 hora',iso(en)]);
  if(h.getHours()<18)L.push(['Hoy 18:00',day()+'T18:00']);else if(h.getHours()<21)L.push(['Hoy 21:00',day()+'T21:00']);
  L.push(['Mañana 9:00',day(1)+'T09:00']);
  const hr=horaDe(o),el=(o.due||day())+'T'+hr;
  if(hr&&el>ya())L.unshift([(o.due>day()?dia(o.due):'Hoy')+' '+hr,el]);
  if(o.due>day(1)&&hr!=='09:00')L.push([dia(o.due)+' 9:00',o.due+'T09:00']);else L.push(['Mañana 18:00',day(1)+'T18:00']);
  return L.slice(0,4);
}
const campos=v=>`<div class="g2" style="grid-template-columns:1fr 1fr"><label class="grid" style="gap:4px"><span class="sub">Día</span><input type="date" id="recD" min="${day()}" value="${v.slice(0,10)}"></label><label class="grid" style="gap:4px"><span class="sub">Hora</span><input type="time" id="recH" value="${v.slice(11)}"></label></div>`;
const inicial=o=>o.rem&&o.rem>ya()?o.rem:horaDe(o)&&(o.due||day())+'T'+horaDe(o)>ya()?(o.due||day())+'T'+horaDe(o):o.due>day()?o.due+'T09:00':iso(new Date(Date.now()+36e5));
function poner(o,rem){
  if(!rem){delete o.rem;return}
  o.rem=rem;const f=rem.slice(0,10);if(!o.due||o.due<f)o.due=f;
  delete o.luego;olvidar(o.id);recientes.add(o.id);
}
function elegir(ref){
  let {k,o}=guardada(ref);if(!o)return;
  const deCaptura=document.querySelector('.cap');if(deCaptura){const x=deCaptura.querySelector('#capX');if(x)x.click()}
  const volver=UI._mnPop&&document.querySelector('#mnIn');
  openModal(`<div class="grid" style="gap:12px" id="recM"><div class="row sp"><h3>¿Cuándo te aviso?</h3><button class="ibtn" onclick="closeModal()" aria-label="Cerrar">✕</button></div>
    <div class="sub" style="overflow-wrap:anywhere">${esc(o.title||o.text)}</div>
    <div class="rec-pre">${opciones(o).map(([t,v])=>`<button type="button" class="btn ghost sm" data-recv="${v}">${t}</button>`).join('')}</div>
    ${campos(inicial(o))}<div class="sub">${estado()}</div>
    <div class="row" style="gap:8px">${o.rem?'<button class="btn ghost" id="recNo">Quitar</button>':''}<button class="btn" id="recOk" style="flex:1">Avisarme</button></div></div>`);
  const D=document.getElementById('recD'),H=document.getElementById('recH');
  const marcar=()=>document.querySelectorAll('[data-recv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.recv===D.value+'T'+H.value));marcar();D.oninput=H.oninput=marcar;
  document.querySelectorAll('[data-recv]').forEach(b=>b.onclick=()=>{D.value=b.dataset.recv.slice(0,10);H.value=b.dataset.recv.slice(11);marcar()});
  const cerrar=()=>{save();closeModal();render();if(volver&&window.mnPopup)mnPopup(UI._mnAll)};
  if(o.rem)document.getElementById('recNo').onclick=()=>{poner(o,'');cerrar();subir();toast('Aviso quitado')};
  document.getElementById('recOk').onclick=async()=>{
    const v=D.value+'T'+H.value;if(v.length!==16)return toast('Elegí el día y la hora');
    if(v<=ya())return toast('Esa hora ya pasó');
    if(k==='i'){S.inbox=S.inbox.filter(x=>x!==o);o={id:o.id,title:o.text,done:false,due:'',min:5};S.minor=S.minor||[];S.minor.unshift(o);k='m'}
    poner(o,v);cerrar();toast('Te aviso: '+texto(v));
    if(!await activar()&&permiso()==='denied')toast('Notificaciones bloqueadas: te lo muestro al abrir Rumbo');
  };
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-rec]');if(b){e.preventDefault();return elegir(b.dataset.rec)}
  const p=e.target.closest('[data-recon]');if(p)activar().then(ok=>{p.outerHTML=`<div class="sub">${ok?'Listo, te llega la notificación.':estado()}</div>`});
});

/* ---------- en la ventana de la tarea ---------- */
const _tm=openTaskModal;
openTaskModal=function(t=null){
  _tm(t);
  const top=document.getElementById('mtTop');if(!top)return;
  const on=!!(t&&t.rem&&t.rem>ya()),w=document.createElement('div');w.className='grid';w.style.gap='8px';
  w.innerHTML=`<button type="button" class="btn ghost sm" id="mtRec" aria-pressed="${on}" style="justify-self:start;display:inline-flex;gap:6px;align-items:center">${svg(CAMP,16)}<span></span></button><div id="mtRecC" class="grid" style="gap:6px">${campos(inicial(t||{due:document.getElementById('mtD').value}))}<div class="sub">${estado()}</div></div>`;
  top.closest('label').before(w);
  const b=w.querySelector('#mtRec'),c=w.querySelector('#mtRecC'),ver=v=>{b.setAttribute('aria-pressed',v);b.lastElementChild.textContent=v?'No avisarme':'Avisarme';c.hidden=!v;c.style.display=v?'':'none'};ver(on);
  let toco=on;const D=c.querySelector('#recD'),H=c.querySelector('#recH'),due=document.getElementById('mtD');
  D.oninput=()=>{toco=true};
  b.onclick=()=>{const v=b.getAttribute('aria-pressed')!=='true';if(v&&!toco&&due.value>day()){D.value=due.value;H.value=/^\d\d:\d\d$/.test(document.getElementById('mtB').value)?document.getElementById('mtB').value:'09:00'}ver(v)};
  const ok=document.getElementById('mtOk'),f=ok.onclick;
  ok.onclick=ev=>{
    const si=b.getAttribute('aria-pressed')==='true',v=D.value+'T'+H.value,antes=t&&t.rem;
    if(!document.getElementById('mtT').value.trim())return f(ev);
    if(si&&v!==antes){if(v.length!==16)return toast('Elegí el día y la hora del aviso');if(v<=ya())return toast('La hora del aviso ya pasó')}
    const n=new Set(S.tasks.map(x=>x.id));f(ev);
    const o=t||S.tasks.find(x=>!n.has(x.id));if(!o)return;
    if(si){if(v!==antes)poner(o,v)}else if(antes)poner(o,'');else return;
    save();render();if(si)activar();else subir();
  };
};

/* ---------- la tarjeta en Hoy ---------- */
/* se muestra una vez al entrar ese día y otra a la hora del aviso; se va sola */
const VIDA=14000;let caja=null,cola=[],reloj=0;
let dHoy=day();
const vistos=()=>{if(dHoy!==day()){dHoy=day();recientes.clear()}const v=S.settings.recV;return v&&v.d===dHoy?v:(S.settings.recV={d:dHoy,l:[]})};
const olvidar=id=>{const v=vistos();v.l=v.l.filter(x=>!x.startsWith(id+'|'))};
const tapado=()=>document.hidden||UI.route!=='today'||document.getElementById('modalRoot').children.length>0||!!document.querySelector('.tvid,.foco,.rsm,.coach,.namegate,.cap,.sheet,.cta,.wrp,.talk,.caminos,.abub');
const cuantos=()=>[...S.tasks.filter(t=>t.top3&&t.status!=='done'),...(S.minor||[]).filter(m=>m.star&&!m.done)].length;
const esTop=x=>x.k==='t'?!!x.o.top3:!!x.o.star;
function alTop(x){
  if(cuantos()>=3){toast('Ya tenés tres prioridades. Sacá una estrella primero.');return false}
  if(x.k==='t')x.o.top3=true;
  else if(S.settings.modo==='simple')x.o.star=true;
  else{   /* el Top 3 del modo profundo es de tareas: la cosa chica pasa a ser una */
    const m=x.o;S.minor=S.minor.filter(z=>z!==m);
    S.tasks.unshift({id:m.id,title:m.title,projectId:'',sprintId:'',areaId:'',clientId:'',status:'todo',priority:'med',points:1,energy:'rapido',due:m.due||day(),startDate:day(),timeBlock:'',estMin:m.min||5,actualMin:0,recurrence:'none',subtasks:[],notes:m.note||'',rewarded:false,updatedAt:day(),top3:true,...(m.rem?{rem:m.rem}:{})});
  }
  if(x.o.due>day())x.o.due=day();
  save();render();toast('Está en tu top 3 de hoy');return true;
}
function cerrar(sigue=true){
  clearTimeout(reloj);const c=caja;caja=null;if(c){c.classList.add('fuera');setTimeout(()=>c.remove(),230)}
  if(sigue&&cola.length)setTimeout(siguiente,450);else if(!sigue)cola=[];
}
function siguiente(){
  if(caja)return;const x=cola.shift();if(!x)return;
  const g=guardada(x);if(!g.o||g.o.done||g.o.status==='done')return siguiente();
  mostrar(g);
}
function mostrar(x){
  const o=x.o,h=(o.rem||'').slice(11),paso=o.rem&&o.rem<=ya(),top=esTop(x);
  caja=document.createElement('div');caja.className='recp';caja.style.setProperty('--v',VIDA+'ms');caja.setAttribute('role','status');
  caja.innerHTML=`<div class="cab"><span class="ic">${svg(CAMP,20)}</span><div class="tx"><span class="sub">${paso?'Te lo recuerdo':'Hoy'}${h?' · '+h:''}${cola.length?' · y '+cola.length+' más':''}</span><b>${esc(o.title)}</b></div><button class="ibtn" data-q="x" aria-label="Quitar">✕</button></div>
    <div class="pie">${top?'<button class="btn ghost sm" disabled>★ En tu top 3</button>':'<button class="btn sm" data-q="top">★ Al top 3 de hoy</button>'}<button class="btn ghost sm" data-q="ok">Hecha</button></div><i></i>`;
  document.body.appendChild(caja);
  const c=caja;let resta=VIDA,desde=Date.now();
  const correr=()=>{desde=Date.now();c.classList.remove('quieta');clearTimeout(reloj);reloj=setTimeout(cerrar,resta)},frenar=()=>{resta-=Date.now()-desde;clearTimeout(reloj);c.classList.add('quieta')};
  correr();
  c.onclick=e=>{const b=e.target.closest('[data-q]');if(!b)return;const a=b.dataset.q;
    if(a==='top'){if(alTop(x))cerrar();return}
    if(a==='ok'){if(x.k==='t')setTaskStatus(o.id,'done');else{UI._mnPop=0;const q=document.createElement('button');q.dataset.act='mn.ok';q.dataset.id=o.id;q.hidden=true;document.body.appendChild(q);q.click();q.remove()}subir()}
    cerrar()};
  /* se saca deslizando hacia un costado o hacia arriba */
  let x0=0,y0=0,id=null,dx=0,dy=0;
  c.onpointerdown=e=>{if(e.target.closest('button'))return;id=e.pointerId;x0=e.clientX;y0=e.clientY;dx=dy=0;c.style.animation='none';frenar();try{c.setPointerCapture(id)}catch(_){}};
  c.onpointermove=e=>{if(e.pointerId!==id)return;dx=e.clientX-x0;dy=Math.min(0,e.clientY-y0);const l=Math.abs(dx)>Math.abs(dy);c.style.transform=`translate(calc(-50% + ${l?dx:0}px),${l?0:dy}px)`;c.style.opacity=1-Math.min(.8,(l?Math.abs(dx):-dy)/220)};
  c.onpointerup=c.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;if(Math.abs(dx)>80||dy<-40)return cerrar();c.style.transform='';c.style.opacity='';correr()};
}
function revisar(){
  if(caja&&UI.route!=='today')return cerrar(false);
  if(caja||cola.length||tapado())return;
  const v=vistos(),t=ya(),nuevos=[];
  lista().filter(x=>x.o.rem.slice(0,10)===day()).sort((a,b)=>a.o.rem.localeCompare(b.o.rem)).forEach(x=>{
    const paso=x.o.rem<=t,k=x.o.id+'|'+(paso?'h':'d');if(v.l.includes(k))return;
    if(!paso&&recientes.has(x.o.id))return;
    v.l.push(k);if(paso&&!v.l.includes(x.o.id+'|d'))v.l.push(x.o.id+'|d');
    nuevos.push(x.k+':'+x.o.id);
  });
  if(nuevos.length){save();cola=nuevos;siguiente()}
}
/* al tocar la notificación se abre Hoy con la tarjeta */
window.recMostrar=ref=>{const g=guardada(ref);if(!g.o)return;UI.route='today';render();if(caja)cerrar(false);const v=vistos();v.l.push(g.id+'|h',g.id+'|d');save();const abrir=n=>{if(tapado()&&n<20)return setTimeout(()=>abrir(n+1),1500);cola=[ref];siguiente()};setTimeout(()=>abrir(0),500)};
setTimeout(()=>{revisar();setInterval(revisar,5000)},4000);
render();
})();
