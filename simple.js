/* Modo sencillo: anotar, tachar y listo. Usa los mismos datos que el modo profundo,
   así que cambiar de uno a otro no borra nada. S.settings.modo = 'simple' | 'profunda' */
(()=>{
const sencillo=()=>S.settings.modo==='simple';
const svg=(d,n=22)=>`<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ESTRELLA='<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6L3.2 9.4l6.1-.8z"/>';
const RUTAS=['today','ia','habits','finance','rpg','settings','tutorial'];
const MODOS=[
  {id:'simple',n:'Sencilla',d:'Anotás, tachás y listo. Sin etiquetas, proyectos ni tableros para mantener.',
   ideal:'Ideal si te abruman las apps complejas, si empezaste varios sistemas y los dejaste, o si solo querés no olvidarte de nada.',
   ico:svg('<path d="M20 6L9 17l-5-5"/>',26)},
  {id:'profunda',n:'Profunda',d:'Proyectos, metas, finanzas, clientes y el resto de los módulos.',
   ideal:'Ideal si manejás un negocio o varios proyectos y querés medir cómo vas.',
   ico:svg('<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',26)}
];
const opciones=actual=>MODOS.map(m=>`<button class="card modo-op" data-modo="${m.id}" aria-pressed="${actual===m.id}"><span class="mico">${m.ico}</span><span class="mtx"><b>${m.n}</b><span>${m.d}</span><span class="sub">${m.ideal}</span></span></button>`).join('');

function poner(id){
  S.settings.modo=id;
  if(id==='simple'){if(S.settings.caminoPend&&!S.settings.prog&&window.rumboProg)rumboProg.iniciar();delete S.settings.caminoPend;if(!RUTAS.includes(UI.route))UI.route='today'}
  save();document.body.classList.toggle('modo-simple',id==='simple');
}
/* en Ajustes van chicas: la explicación se abre al tocar */
const compactas=actual=>MODOS.map(m=>`<details class="card-in modo-min" data-mm="${m.id}" ${UI.modoAbierto===m.id?'open':''}><summary><span class="mico">${m.ico}</span><b>${m.n}</b>${actual===m.id?'<span class="actual">En uso</span>':''}</summary><div><span>${m.d}</span><span class="sub">${m.ideal}</span>${actual===m.id?'':`<button class="btn sm" data-modo="${m.id}">Usar este modo</button>`}</div></details>`).join('');
/* pantalla para quien recién empieza */
window.elegirModo=function(despues){
  if(document.querySelector('.caminos'))return;
  const o=document.createElement('div');o.className='caminos';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Elegí cómo usar Rumbo');
  o.innerHTML=`<div class="caminos-w"><h2>¿Cómo querés usar Rumbo?</h2><div class="sub">Lo podés cambiar cuando quieras en Datos y Ajustes, sin perder nada.</div>${opciones('')}</div>`;
  document.body.appendChild(o);
  o.querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>{poner(b.dataset.modo);o.remove();render();despues&&despues()});
};
/* antes de los caminos, a una cuenta nueva se le pregunta el modo */
const _caminos=window.elegirCaminos;
window.elegirCaminos=function(despues,cambiando){
  if(!cambiando&&!S.settings.modo&&(S.settings.caminoPend||!S.settings.caminos))
    return window.elegirModo(()=>{if(sencillo())despues&&despues();else _caminos(despues)});
  return _caminos(despues,cambiando);
};

/* ---------- las cosas, vengan de donde vengan ---------- */
const hoy=()=>day();
function cosas(){
  const t=(S.tasks||[]).filter(x=>x.status!=='done').map(x=>({k:'t',o:x,title:x.title,due:x.due||'',top:!!x.top3,luego:!!x.luego}));
  const m=(S.minor||[]).filter(x=>!x.done).map(x=>({k:'m',o:x,title:x.title,due:x.due||'',top:!!x.star,luego:!!x.luego}));
  const i=(S.inbox||[]).map(x=>({k:'i',o:x,title:x.text,due:x.date||'',top:false,luego:false}));
  return [...m,...t,...i];
}
const buscar=ref=>cosas().find(c=>c.k+':'+c.o.id===ref);
const lista=c=>c.k==='t'?S.tasks:c.k==='m'?S.minor:S.inbox;
/* lo anotado en la bandeja pasa a ser una cosa chica cuando se la toca */
function comoMenor(c){
  if(c.k!=='i')return c;
  S.inbox=S.inbox.filter(x=>x!==c.o);
  const m={id:c.o.id,title:c.title,done:false,due:hoy(),min:5};S.minor=S.minor||[];S.minor.unshift(m);
  return {...c,k:'m',o:m};
}
function hecho(ref){
  let c=buscar(ref);if(!c)return;c=comoMenor(c);
  if(c.k==='t')return setTaskStatus(c.o.id,'done'),save(),render();
  UI._mnPop=0;                                   /* misma acción que las tareas menores (marca y suma XP) */
  const b=document.createElement('button');b.dataset.act='mn.ok';b.dataset.id=c.o.id;b.hidden=true;document.body.appendChild(b);b.click();b.remove();
}
function mover(c,a){
  c=comoMenor(c);const o=c.o;
  if(a==='hoy'){o.due=hoy();delete o.luego}
  if(a==='man'){o.due=day(1);delete o.luego}
  if(a==='luego'){o.due='';o.luego=true}
  if(c.k==='t')o.updatedAt=hoy();
}
let borrada=null;
function sacar(c){
  c=comoMenor(c);const arr=lista(c),i=arr.indexOf(c.o);if(i<0)return;
  borrada={k:c.k,o:c.o,i};arr.splice(i,1);
}
const atrasadas=()=>cosas().filter(c=>!c.luego&&c.due&&c.due<hoy());

/* ---------- hábitos de hoy ---------- */
const hecho_h=h=>(h.checks||[]).includes(hoy());
const toca=h=>!h.paused&&(h.freq!=='dias'||(h.days||[]).includes(new Date().getDay()));

/* ---------- pantalla Hoy ---------- */
/* fecha y aviso, debajo del título */
const cuando=c=>{const hr=c.o.hora||c.o.timeBlock||'',hs=/^\d\d:\d\d$/.test(hr)&&!(c.o.rem&&c.o.rem>window.recAhora()&&c.o.rem.slice(11)===hr)?hr:'',f=[c.due>hoy()?window.recDia(c.due):'',hs].filter(Boolean).join(' '),r=c.o.rem&&c.o.rem>window.recAhora()?window.recChip(c.o.rem,c.due>hoy()&&c.o.rem.slice(0,10)===c.due):'';return f||r?`<small class="sm-cu">${f?`<span>${f}</span>`:''}${r}</small>`:''};
const horaDe=o=>o.hora||o.timeBlock||(o.rem||'').slice(11)||'99';
const fila=c=>`<div class="card sm-fila"><button class="sm-ok" data-sm="ok" data-ref="${c.k}:${esc(c.o.id)}" aria-label="Marcar como hecha: ${esc(c.title)}">${svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>',18)}</button><span>${esc(c.title)}${cuando(c)}</span>${window.recBoton(c.k+':'+c.o.id,c.o)}<button class="sm-st ${c.top?'on':''}" data-sm="star" data-ref="${c.k}:${esc(c.o.id)}" aria-pressed="${c.top}" aria-label="Importante">${svg(ESTRELLA,20)}</button></div>`;
function vista(){
  const todas=cosas(),atr=atrasadas(),ids=new Set(atr.map(c=>c.o.id));
  const paraHoy=todas.filter(c=>!c.luego&&!ids.has(c.o.id)&&(!c.due||c.due<=hoy()||c.top));
  const imp=paraHoy.filter(c=>c.top).slice(0,3),resto=paraHoy.filter(c=>!imp.includes(c)),ver=UI.smTodo?resto:resto.slice(0,7);
  const despues=todas.filter(c=>c.luego),habitos=(S.habits||[]).filter(toca);
  const n=(S.minor||[]).filter(m=>m.done&&m.doneAt===hoy()).length+(S.tasks||[]).filter(t=>t.status==='done'&&t.doneAt===hoy()).length;
  const nom=(S.settings.userName||'').trim().split(' ')[0];
  const fecha=new Date().toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'});
  let h=`<div class="card grid hero"><div><h2 style="font-size:24px">Buen rumbo${nom?', '+esc(nom):' hoy'}</h2><div class="sub">${fecha.charAt(0).toUpperCase()+fecha.slice(1)}${n?' · ya hiciste '+n:''}</div></div>
    <form id="smForm" class="row" style="gap:8px"><input id="smIn" maxlength="140" autocomplete="off" placeholder="¿Qué tenés que hacer?" style="flex:1;min-width:0"><button class="btn">Anotar</button></form></div>`;
  if(borrada)h+=`<div class="card row sp sm-aviso"><span>Sacaste «${esc(borrada.o.title||borrada.o.text)}»</span><button class="btn ghost sm" data-sm="deshacer">Deshacer</button></div>`;
  if(atr.length){
    const c=atr[0];
    h+=`<div class="card grid sm-aldo"><div><b>${atr.length===1?'Te quedó una cosa de antes':'Te quedaron '+atr.length+' cosas de antes'}</b><div class="sub">Sin apuro. ¿Qué hacemos con esta?</div></div><div class="sm-cual">${esc(c.title)}</div>
      <div class="sm-4">${[['hoy','Para hoy'],['man','Mañana'],['luego','Algún día'],['sacar','Se va']].map(([a,t])=>`<button class="btn ghost sm" data-sm="${a}" data-ref="${c.k}:${esc(c.o.id)}">${t}</button>`).join('')}</div>
      ${atr.length>2?'<button class="btn alt sm" data-sm="cero">Empezar de nuevo</button><div class="sub" style="text-align:center">Guarda todo lo atrasado en «Algún día». No se borra nada.</div>':''}</div>`;
  }
  h+=`<div class="sm-tit">Lo importante de hoy <span>${imp.length}/3</span></div>${imp.map(fila).join('')||'<div class="sub sm-vacio">Tocá la estrella de hasta tres cosas.</div>'}`;
  h+=`<div class="sm-tit">Lo demás</div>${ver.map(fila).join('')||`<div class="sub sm-vacio">${imp.length?'Nada más por ahora.':'No tenés nada anotado. Buen momento para respirar.'}</div>`}`;
  if(resto.length>7&&!UI.smTodo)h+=`<button class="btn ghost sm" data-sm="todo" style="width:100%">Ver ${resto.length-7} más</button>`;
  /* lo que cae de mañana en adelante: antes quedaba guardado pero no se veía */
  const viene=todas.filter(c=>!c.luego&&!c.top&&c.due>hoy()).sort((a,b)=>(a.due+horaDe(a.o)).localeCompare(b.due+horaDe(b.o))),verV=UI.smViene?viene:viene.slice(0,5);
  if(viene.length)h+=`<div class="sm-tit" id="smViene">Lo que viene <span>${viene.length}</span></div>${verV.map(fila).join('')}`+(viene.length>5?`<button class="btn ghost sm" data-sm="viene" style="width:100%">${UI.smViene?'Ver menos':'Ver '+(viene.length-5)+' más'}</button>`:'');
  if(habitos.length)h+=`<div class="sm-tit">Hábitos</div><div class="sm-habs">${habitos.map(x=>`<button class="sm-hab ${hecho_h(x)?'on':''}" data-act="hb.tog" data-id="${esc(x.id)}|${hoy()}" aria-pressed="${hecho_h(x)}">${hecho_h(x)?svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>',16):''}${esc(x.name)}</button>`).join('')}</div>`;
  if(despues.length)h+=`<details class="card sm-luego" ${UI.smLuego?'open':''}><summary>Algún día <span class="sub">${despues.length}</span></summary>${despues.map(c=>`<div class="row sp" style="gap:8px;margin-top:10px"><span style="min-width:0">${esc(c.title)}</span><button class="btn ghost sm" data-sm="hoy" data-ref="${c.k}:${esc(c.o.id)}">Traer a hoy</button></div>`).join('')}</details>`;
  return `<div class="smp">${h}</div>`+(window.rumboLegal?window.rumboLegal():'');
}
const _vt=vToday;vToday=function(){return sencillo()?vista():_vt()};

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-sm]');if(!b)return;
  const a=b.dataset.sm,ref=b.dataset.ref;
  if(a==='todo'){UI.smTodo=true;return render()}
  if(a==='viene'){UI.smViene=!UI.smViene;return render()}
  if(a==='ok')return hecho(ref);
  if(a==='deshacer'){if(borrada){const k=borrada.k,arr=k==='t'?S.tasks:k==='m'?S.minor:S.inbox;arr.splice(borrada.i,0,borrada.o);borrada=null;save();render()}return}
  if(a==='cero'){atrasadas().forEach(c=>mover(c,'luego'));save();toast('Listo. Empezás de cero.');return render()}
  let c=buscar(ref);if(!c)return;
  if(a==='star'){
    if(!c.top&&cosas().filter(x=>x.top&&!x.luego).length>=3)return toast('Elegí hasta tres. Sacá una estrella primero.');
    c=comoMenor(c);c.o[c.k==='t'?'top3':'star']=!c.top;
  }else if(a==='sacar')sacar(c);
  else mover(c,a);
  save();render();
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='smForm')return;e.preventDefault();
  const v=document.getElementById('smIn').value.trim();if(!v)return;
  /* si escribió una fecha, una hora o «recordame», se entiende igual que por voz */
  const L=parseLocal(v),it=L.length===1&&['tarea','menor'].includes(L[0].kind)&&(L[0].rec||L[0].time||L[0].due>hoy())?L[0]:null,rem=it&&it.rec?capRem(it.due,it.time):'',dia=rem?rem.slice(0,10):it?(it.time?capRem(it.due,it.time).slice(0,10):it.due):hoy(),hora=it&&it.time||'';
  S.minor=S.minor||[];const nid=uid();S.minor.unshift({id:nid,title:it?it.title:v,done:false,due:dia,min:5,...(rem?{rem}:{}),...(hora?{hora}:{})});if(it)toast('Anotado para '+window.recDia(dia).toLowerCase()+(rem||hora?' a las '+(hora||rem.slice(11)):''));if(rem)window.recActivar(nid);borrada=null;save();render();
  document.getElementById('smIn').focus();
});
document.addEventListener('toggle',e=>{const mm=e.target.dataset&&e.target.dataset.mm;if(mm){if(e.target.open)UI.modoAbierto=mm;else if(UI.modoAbierto===mm)UI.modoAbierto=''}},true);
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('sm-luego'))UI.smLuego=e.target.open},true);

/* ---------- menú, ajustes y clase del cuerpo ---------- */
const _go=go;go=function(r){if(sencillo()&&!RUTAS.includes(r))r='today';return _go(r)};
const _r=render;render=function(){
  if(sencillo()&&!RUTAS.includes(UI.route))UI.route='today';
  document.body.classList.toggle('modo-simple',sencillo());_r();
};
const _vs=vSettings;vSettings=function(){
  return `<div class="card grid" style="margin-bottom:14px;gap:10px"><div><b>Cómo usás Rumbo</b><div class="sub">Cambiar no borra nada.</div></div>${compactas(sencillo()?'simple':'profunda')}</div>`+_vs();
};
document.addEventListener('click',e=>{
  const b=e.target.closest('.aj [data-modo]');if(!b)return;
  poner(b.dataset.modo);render();toast(sencillo()?'Modo sencillo activado':'Modo profundo activado');
});
render();
})();
