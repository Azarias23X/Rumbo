/* Tutorial en video. Solo se abre la bienvenida. La primera vez que se entra a cada sección, el botón
   chico de abajo a la izquierda se estira unos segundos para ofrecer su video; se puede ocultar. La lista completa está en Datos y Ajustes. Los videos y sus textos están en tutorial/. */
(()=>{
const L=()=>window.RUMBO_TUTORIAL||[];
const INICIO='01-bienvenida';
const ico=(d,n=16)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PLAY='<circle cx="12" cy="12" r="9"/><path d="M10 8.5l5.5 3.5-5.5 3.5z" fill="currentColor"/>',OK='<path d="M5 12.5l4.5 4.5L19 7.5"/>';
const visto=id=>!!(S.settings.tut&&S.settings.tut[id]);
const abierto=id=>!!(S.settings.tutAuto&&S.settings.tutAuto[id]);
const anotar=(k,id)=>{S.settings[k]=S.settings[k]||{};if(S.settings[k][id])return;S.settings[k][id]=day();save()};
const dur=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const porRuta=r=>L().find(v=>v.mods.includes(r));
/* Ventanas emergentes: el tutorial nunca se abre encima de una, y si aparece otra, le deja el lugar. */
const VENTANAS='.foco,.rsm,.caminos,.namegate,.coach,.cap,.sheet-bg,.talk,.cta,.wrp';
const ocupado=()=>!!document.querySelector('.tvid,.abub,'+VENTANAS)||document.getElementById('modalRoot').children.length>0||!!document.activeElement?.matches('input:not([type=checkbox]),textarea,select');
let ceder=null;
window.rumboOcupado=ocupado;

window.vTutorial=function(){
  const l=L(),n=l.filter(v=>visto(v.id)).length;
  return `<div class="card grid" style="gap:8px"><div class="row sp wrap"><b>Aprendé Rumbo con Aldo</b><span class="sub">${n} de ${l.length} vistos</span></div>
    <div class="bar"><i style="width:${l.length?Math.round(n/l.length*100):0}%"></i></div>
    <div class="sub">Videos cortos, uno por sección, con las palabras raras explicadas.</div></div>
  <div class="grid" style="gap:8px">${l.map((v,i)=>`<button class="card row sp tut-item" data-tut="${v.id}">
    <span class="tut-n ${visto(v.id)?'on':''}">${visto(v.id)?ico(OK):i+1}</span>
    <span style="flex:1;min-width:0;text-align:left"><b style="display:block">${esc(v.titulo)}</b><span class="sub">${esc(v.sub)}</span></span>
    <span class="sub mono">${dur(v.dur)}</span></button>`).join('')}</div>`;
};

window.verTutorial=function(id,alCerrar,solo){
  const l=L(),i=l.findIndex(v=>v.id===id),v=l[i];if(!v)return;
  document.querySelector('.tvid')?.remove();
  anotar('tutAuto',v.id);
  const o=document.createElement('div');o.className='tvid';o.setAttribute('role','dialog');o.setAttribute('aria-label','Tutorial: '+v.titulo);
  const sig=l[i+1];
  const texto=(v.texto||[]).map(x=>`<p>${esc(x)}</p>`).join('');
  const palabras=v.glosario.length?`<h4>Palabras de este video</h4><dl>${v.glosario.map(([t,d])=>`<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`:'';
  o.innerHTML=`<div class="tvid-w">
    <div class="tvid-top"><b>${esc(v.titulo)}</b><button class="btn ghost sm" data-x>${solo?'Saltar':'Cerrar'}</button></div>
    <video controls playsinline></video>
    <div class="tvid-msg sub">Cargando video…</div>
    <div class="tvid-err sub" hidden>No pude cargar el video. Revisá tu conexión a internet y probá de nuevo.</div>
    ${texto||palabras?`<button class="tvid-leer" data-leer aria-expanded="false"><span>Leer en texto</span>${ico('<path d="M6 9l6 6 6-6"/>')}</button>
    <div class="tvid-txt" inert><div><article>${texto}${palabras}</article></div></div>`:''}
    ${sig&&!solo?`<button class="btn" data-sig>Siguiente: ${esc(sig.titulo)} →</button>`:''}
    <div class="tvid-pie"><button data-todos>Ver todos los tutoriales</button>${S.settings.tutBoton===false?'':'<button data-ocultar>Ocultar el botón de ayuda</button>'}</div></div>`;
  document.body.appendChild(o);
  const vid=o.querySelector('video');
  /* Se baja entero y se reproduce desde memoria: el dominio no entrega el video por partes y iPhone lo necesita así. */
  let url='';const ctl=new AbortController(),msg=o.querySelector('.tvid-msg'),falla=()=>{msg.hidden=true;o.querySelector('.tvid-err').hidden=false};
  fetch('tutorial/'+v.id+'.mp4'+(v.v?'?v='+v.v:''),{signal:ctl.signal}).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{
    if(!o.isConnected)return;url=URL.createObjectURL(b.type==='video/mp4'?b:new Blob([b],{type:'video/mp4'}));msg.hidden=true;vid.src=url;vid.play().catch(()=>{});
  }).catch(()=>{if(o.isConnected)falla()});
  const soltar=()=>{ceder=null;ctl.abort();vid.pause();vid.removeAttribute('src');vid.load();if(url)URL.revokeObjectURL(url);o.remove()};
  const cerrar=()=>{soltar();render();alCerrar&&alCerrar()};
  /* si aparece otra ventana: se cierra, y si se había abierto solo, vuelve a ofrecerse cuando quede libre */
  ceder=()=>{soltar();if(solo){delete S.settings.tutAuto[v.id];save();esperar()}alCerrar&&alCerrar()};
  vid.ontimeupdate=()=>{if(vid.duration&&vid.currentTime/vid.duration>.9)anotar('tut',v.id)};
  vid.onerror=()=>{if(vid.getAttribute('src'))falla()};
  o.querySelector('[data-x]').onclick=cerrar;
  if(!solo)o.onclick=e=>{if(e.target===o)cerrar()};
  /* el texto se despliega solo si se lo quiere leer; el video se achica para dejarle lugar */
  const leer=o.querySelector('[data-leer]');if(leer)leer.onclick=()=>{
    const on=o.classList.toggle('leyendo');leer.setAttribute('aria-expanded',on);leer.querySelector('span').textContent=on?'Ocultar texto':'Leer en texto';
    o.querySelector('.tvid-txt').inert=!on;
  };
  o.onkeydown=e=>{if(e.key==='Escape')cerrar()};
  const s=o.querySelector('[data-sig]');if(s)s.onclick=()=>{soltar();verTutorial(sig.id,alCerrar)};
  const oc=o.querySelector('[data-ocultar]');if(oc)oc.onclick=()=>{S.settings.tutBoton=false;save();oc.remove();boton();toast('Botón oculto. Lo volvés a activar en Datos y Ajustes.')};
  o.querySelector('[data-todos]').onclick=()=>{soltar();go('tutorial')};
  o.querySelector('[data-x]').focus();
};

/* Primera vez de quien recién empieza (la llama la pantalla del nombre). Devuelve true si abrió el video. */
window.tutorialBienvenida=function(despues){
  if(S.settings.modo==='simple'||!porId(INICIO)||abierto(INICIO))return false;
  verTutorial(INICIO,despues,true);return true;
};
const porId=id=>L().find(v=>v.id===id);

/* Abre la bienvenida si todavía no se mostró y, al entrar a cada sección, ofrece su video sin tapar nada. */
function quizas(){
  if(S.settings.modo==='simple'||S.settings.caminoPend||!(S.settings.nameAsked||(S.settings.userName||'').trim()))return;
  if(UI.route==='tutorial')return;
  if(ocupado())return esperar();
  if(porId(INICIO)&&!abierto(INICIO))return verTutorial(INICIO,null,true);
  const v=cambiado&&porRuta(UI.route);
  if(v&&!abierto(v.id)&&!bloqueado(UI.route)&&S.settings.tutBoton!==false)ofrecer(v);
}
let oferta='',ofT=0;
function ofrecer(v){anotar('tutAuto',v.id);oferta=v.id;boton();clearTimeout(ofT);ofT=setTimeout(()=>{oferta='';boton()},10000)}

/* botón chico y discreto, flotando abajo a la izquierda */
const q=document.createElement('button');q.className='tut-q';q.id='tutBtn';q.hidden=true;q.innerHTML=ico(PLAY,20);document.body.appendChild(q);
function boton(){
  const v=porRuta(UI.route);q.hidden=!v||S.settings.tutBoton===false;if(q.hidden)return;
  const n=oferta===v.id;if(q.classList.contains('nuevo')!==n){q.classList.toggle('nuevo',n);q.innerHTML=ico(PLAY,20)+(n?`<span>Ver cómo funciona · ${dur(v.dur)}</span>`:'')}
  q.title='Cómo funciona';q.setAttribute('aria-label','Cómo funciona: '+v.titulo);q.onclick=()=>{oferta='';verTutorial(v.id);boton()};
  const m=document.getElementById('mainWrap');q.style.left=((m?m.getBoundingClientRect().left:0)+12)+'px';
}
addEventListener('resize',boton);

let antes=UI.route,espera=0,cambiado=false;   /* cambiado: ya se entró a algún módulo desde que abrió la app */
function esperar(){clearTimeout(espera);espera=setTimeout(quizas,1500)}
const vigia=new MutationObserver(m=>{if(ceder&&m.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&n.matches(VENTANAS))))ceder()});
vigia.observe(document.body,{childList:true});vigia.observe(document.getElementById('modalRoot'),{childList:true});
const _r=render;
render=function(){
  _r();boton();
  if(UI.route!==antes){antes=UI.route;cambiado=true;oferta='';boton();clearTimeout(espera);espera=setTimeout(quizas,350)}
};
/* la lista completa se abre desde Datos y Ajustes */
const _vs=vSettings;
vSettings=function(){return `<div class="card grid" style="margin-bottom:14px;gap:10px"><div class="row sp"><div><b>Tutoriales en video</b><div class="sub">Cómo funciona cada sección.</div></div><button class="btn sm" data-tutlista>Ver</button></div><label class="row" style="gap:8px;cursor:pointer"><input type="checkbox" data-tutboton style="width:auto" ${S.settings.tutBoton===false?'':'checked'}> <span class="sub">Mostrar el botón flotante de ayuda en cada sección</span></label></div>`+_vs()};
document.addEventListener('click',e=>{
  if(e.target.closest('[data-tutlista]'))return go('tutorial');
  const b=e.target.closest('[data-tut]');if(b)verTutorial(b.dataset.tut);
});
document.addEventListener('change',e=>{if(e.target.matches('[data-tutboton]')){S.settings.tutBoton=e.target.checked;save();boton()}});
/* quien ya tenía cuenta ve la bienvenida la próxima vez que abre la app */
addEventListener('load',()=>setTimeout(quizas,1100));
render();
})();
