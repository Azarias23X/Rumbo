/* Tutorial en video: lista con progreso, reproductor con glosario, botón «Cómo funciona» en cada módulo y bienvenida.
   Los videos y sus textos están en tutorial/ (lista.js). Es gratis para todos. */
(()=>{
const L=()=>window.RUMBO_TUTORIAL||[];
const visto=id=>!!(S.settings.tut&&S.settings.tut[id]);
const marcar=id=>{S.settings.tut=S.settings.tut||{};if(S.settings.tut[id])return;S.settings.tut[id]=day();save()};
const dur=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const porRuta=r=>L().find(v=>v.mods.includes(r));

window.vTutorial=function(){
  const l=L(),n=l.filter(v=>visto(v.id)).length;
  return `<div class="card grid" style="gap:8px"><div class="row sp wrap"><b>🎬 Aprendé Rumbo con Aldo</b><span class="sub">${n} de ${l.length} vistos</span></div>
    <div class="bar"><i style="width:${l.length?Math.round(n/l.length*100):0}%"></i></div>
    <div class="sub">Videos cortos, uno por módulo, con las palabras raras explicadas.</div></div>
  <div class="grid" style="gap:8px">${l.map((v,i)=>`<button class="card row sp tut-item" data-tut="${v.id}">
    <span class="tut-n ${visto(v.id)?'on':''}">${visto(v.id)?'✓':i+1}</span>
    <span style="flex:1;min-width:0;text-align:left"><b style="display:block">${esc(v.titulo)}</b><span class="sub">${esc(v.sub)}</span></span>
    <span class="sub mono">▶ ${dur(v.dur)}</span></button>`).join('')}</div>`;
};

window.verTutorial=function(id,alCerrar){
  const l=L(),i=l.findIndex(v=>v.id===id),v=l[i];if(!v)return;
  document.querySelector('.tvid')?.remove();
  const o=document.createElement('div');o.className='tvid';o.setAttribute('role','dialog');o.setAttribute('aria-label','Tutorial: '+v.titulo);
  const sig=l[i+1];
  o.innerHTML=`<div class="tvid-w"><div class="row sp"><b>${esc(v.titulo)}</b><button class="ibtn" data-x aria-label="Cerrar">✕</button></div>
    <video controls playsinline></video>
    <div class="tvid-msg sub">Cargando video…</div>
    <div class="tvid-err sub" hidden>No pude cargar el video. Revisá tu conexión a internet y probá de nuevo.</div>
    ${v.glosario.length?`<div class="card grid" style="gap:8px"><b>📖 Palabras de este video</b>${v.glosario.map(([t,d])=>`<div><b>${esc(t)}</b><div class="sub">${esc(d)}</div></div>`).join('')}</div>`:''}
    ${sig?`<button class="btn" data-sig>Siguiente: ${esc(sig.titulo)} →</button>`:''}</div>`;
  document.body.appendChild(o);
  const vid=o.querySelector('video');
  /* Se baja entero y se reproduce desde memoria: el dominio no entrega el video por partes y iPhone lo necesita así. */
  let url='';const ctl=new AbortController(),msg=o.querySelector('.tvid-msg'),falla=()=>{msg.hidden=true;o.querySelector('.tvid-err').hidden=false};
  fetch('tutorial/'+v.id+'.mp4',{signal:ctl.signal}).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{
    if(!o.isConnected)return;url=URL.createObjectURL(b.type==='video/mp4'?b:new Blob([b],{type:'video/mp4'}));msg.hidden=true;vid.src=url;vid.play().catch(()=>{});
  }).catch(()=>{if(o.isConnected)falla()});
  const soltar=()=>{ctl.abort();vid.pause();vid.removeAttribute('src');vid.load();if(url)URL.revokeObjectURL(url);o.remove()};
  const cerrar=()=>{soltar();render();alCerrar&&alCerrar()};
  vid.ontimeupdate=()=>{if(vid.duration&&vid.currentTime/vid.duration>.9)marcar(v.id)};
  vid.onerror=()=>{if(vid.getAttribute('src'))falla()};
  o.querySelector('[data-x]').onclick=cerrar;
  o.onkeydown=e=>{if(e.key==='Escape')cerrar()};
  const s=o.querySelector('[data-sig]');if(s)s.onclick=()=>{soltar();verTutorial(sig.id,alCerrar)};
  o.querySelector('[data-x]').focus();
};

/* Bienvenida: se ofrece una sola vez, a quien recién empieza. Devuelve true si la mostró. */
window.tutorialBienvenida=function(despues){
  const v=L()[0];if(!v||S.settings.tutAsked)return false;
  S.settings.tutAsked=true;save();
  const o=document.createElement('div');o.className='namegate';o.setAttribute('role','dialog');o.setAttribute('aria-label','Recorrido de bienvenida');
  o.innerHTML=`<div class="card grid" style="max-width:380px;width:100%;gap:10px;text-align:center"><div style="font-size:40px">🎬</div>
    <b style="font-size:18px">¿Te muestro cómo funciona?</b><div class="sub">Un video corto con Aldo. Después lo encontrás en «Tutorial».</div>
    <button class="btn" data-si>Ver el recorrido (${dur(v.dur)})</button><button class="btn ghost" data-no>Ahora no</button></div>`;
  document.body.appendChild(o);
  o.querySelector('[data-si]').onclick=()=>{o.remove();verTutorial(v.id,despues)};
  o.querySelector('[data-no]').onclick=()=>{o.remove();despues&&despues()};
  return true;
};

const _bv=bindView;
bindView=function(){
  _bv();
  const v=porRuta(UI.route),c=document.querySelector('#view > .container');
  if(v&&c&&!c.querySelector('.helpq')){
    const q=document.createElement('button');q.className='helpq';q.id='helpBtn';q.textContent='▶ Cómo funciona';q.setAttribute('aria-label','Ver el video: '+v.titulo);
    q.onclick=()=>verTutorial(v.id);c.prepend(q);
  }
  if(UI.route==='tutorial')document.querySelectorAll('[data-tut]').forEach(b=>b.onclick=()=>verTutorial(b.dataset.tut));
};
render();
})();
