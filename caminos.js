/* Caminos de entrada: quien recién empieza elige qué quiere ordenar y ve solo esos módulos.
   No borra datos ni bloquea nada: todo se puede volver a activar. */
(()=>{
const i=d=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
/* el Reino va en todos: Aldo es la guía */
const CAMINOS=[
  {id:'dia',n:'Mi día',d:'Tareas y hábitos, sin que se me escape nada.',m:['projects','habits','rpg'],ico:i('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>')},
  {id:'plata',n:'Mi plata',d:'Saber cuánto entra, cuánto sale y a dónde quiero llegar.',m:['finance','strategy','rpg'],ico:i('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 15h2"/>')},
  {id:'negocio',n:'Mi negocio',d:'Clientes, proyectos, números y contenido.',m:['projects','crm','finance','marketing','rpg'],ico:i('<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M9 8V6a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>')},
  {id:'estudio',n:'Estudio',d:'Materias, entregas y constancia.',m:['projects','habits','rpg'],ico:i('<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 12v4c3 2 7 2 10 0v-4M21 9v5"/>')}
];
const TODOS=()=>MOD_LIST.map(x=>x.id);
function aplicar(ids,activos){
  if(S.settings.caminoPend&&!S.settings.prog&&window.rumboProg)rumboProg.iniciar(ids.includes('todo'));   /* recién llega: de a poco */
  S.settings.modules=Object.fromEntries(TODOS().map(k=>[k,activos.includes(k)]));
  S.settings.caminos=ids;delete S.settings.caminoPend;save();
  if(UI.route!=='settings'&&UI.route!=='today'&&!S.settings.modules[UI.route])UI.route='today';
  render();
}

window.elegirCaminos=function(despues,cambiando){
  if(document.querySelector('.caminos'))return;
  const sel=new Set(cambiando?(S.settings.caminos||[]).filter(x=>x!=='todo'):[]);
  const o=document.createElement('div');o.className='caminos';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Elegí tu camino');
  o.innerHTML=`<div class="caminos-w"><h2>¿Qué querés ordenar primero?</h2><div class="sub">Podés elegir más de uno. Te muestro solo lo necesario y después sumás lo que quieras.</div>
    ${CAMINOS.map(c=>`<button class="card camino" data-c="${c.id}" aria-pressed="${sel.has(c.id)}"><span class="cico">${c.ico}</span><span class="ctx"><b>${c.n}</b><span class="sub">${c.d}</span></span><span class="cok">${i('<path d="M5 12.5l4.5 4.5L19 7.5"/>')}</span></button>`).join('')}
    <button class="btn alt" data-ok>Empezar</button>
    <button class="btn ghost sm" data-todo>Quiero ver todo</button>
    ${cambiando?'<button class="btn ghost sm" data-no>Cancelar</button>':''}</div>`;
  document.body.appendChild(o);
  const ok=o.querySelector('[data-ok]');ok.disabled=!sel.size;
  o.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=b.dataset.c;sel.has(c)?sel.delete(c):sel.add(c);b.setAttribute('aria-pressed',sel.has(c));ok.disabled=!sel.size});
  const fin=()=>{o.remove();toast('Listo. Podés activar más módulos cuando quieras.');despues&&despues()};
  ok.onclick=()=>{const ids=[...sel];aplicar(ids,CAMINOS.filter(c=>sel.has(c.id)).flatMap(c=>c.m));fin()};
  o.querySelector('[data-todo]').onclick=()=>{aplicar(['todo'],TODOS());fin()};
  const no=o.querySelector('[data-no]');if(no)no.onclick=()=>o.remove();
};

/* cuenta nueva que entró sin pasar por la pantalla del nombre */
let t=0;
function pendiente(){
  clearTimeout(t);t=setTimeout(()=>{
    if(!S.settings.caminoPend||document.querySelector('.caminos,.namegate,.cta,.coach,.tvid,.wrp')||document.getElementById('modalRoot').children.length)return;
    if(!(S.settings.userName||'').trim()&&!S.settings.nameAsked)return;   /* primero el nombre */
    elegirCaminos(()=>window.tutorialBienvenida&&tutorialBienvenida());
  },500);
}
const _r=render;render=function(){_r();pendiente()};

const _vs=vSettings;
vSettings=function(){
  const n=(S.settings.caminos||[]).map(id=>id==='todo'?'Todo':(CAMINOS.find(c=>c.id===id)||{}).n).filter(Boolean).join(' · ');
  return `<div class="card row sp" style="margin-bottom:14px;gap:10px"><div><b>Tu camino</b><div class="sub">${n?esc(n):'Elegí qué módulos ver según lo que querés ordenar.'}</div></div><button class="btn ghost sm" data-caminos>${n?'Cambiar':'Elegir'}</button></div>`+_vs();
};
document.addEventListener('click',e=>{if(e.target.closest('[data-caminos]'))elegirCaminos(null,true)});
addEventListener('load',pendiente);
})();
