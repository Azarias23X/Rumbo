/* Opiniones: al 3er día de uso pide una valoración con estrellas; al 7º pregunta cómo se siente con la app.
   Se guardan en Supabase (supabase/opiniones.sql) y el administrador las lee en Datos y Ajustes. */
(()=>{
const cloud=window.rumboCloud;if(!cloud)return;
const sb=cloud.sb;
const SENTIR=['Me encanta','Me gusta','Me cuesta usarla','No es para mí'],UTIL=['Sí, mucho','Un poco','Todavía no'];
const DIA={valoracion:3,semana:7};
const st=t=>{S.settings.op=S.settings.op||{};return S.settings.op[t]=S.settings.op[t]||{n:0}};

/* días distintos en que se usó la app */
function contar(){
  const d=S.settings.diasUso||[];
  if(d.includes(day())||d.length>=7)return;
  S.settings.diasUso=[...d,day()];save();
}
/* cuál toca: una por día como mucho; si se posterga, vuelve a los 2 días y no insiste más de dos veces */
function toca(){
  if(S.settings.opHoy===day())return null;
  const n=(S.settings.diasUso||[]).length;
  return Object.keys(DIA).find(t=>{const e=st(t);return n>=DIA[t]&&!e.ok&&e.n<2&&!(e.prox>day())})||null;
}

/* si no hay conexión, queda guardada y se manda la próxima vez */
async function mandar(){
  const p=S.settings.opPend;if(!p||!p.length)return;
  for(const o of [...p]){
    const {error}=await sb.rpc('enviar_opinion',o);
    if(error)return;
    S.settings.opPend=(S.settings.opPend||[]).filter(x=>x.p_tipo!==o.p_tipo);save();
  }
}

const opciones=(k,l)=>`<div class="op-ops" role="group">${l.map(x=>`<button type="button" class="op-op" data-k="${k}" data-v="${x}" aria-pressed="false">${x}</button>`).join('')}</div>`;
function preguntar(tipo){
  const e=st(tipo);
  e.n++;e.prox=day(2);S.settings.opHoy=day();save();
  const val=tipo==='valoracion',r={};
  openModal(`<div class="grid op" style="gap:12px"><div class="row sp"><h3>${val?'¿Qué te parece Rumbo?':'Ya llevás una semana'}</h3><button class="ibtn" data-no aria-label="Cerrar">✕</button></div>
    ${val?`<div class="sub">Tu opinión nos ayuda a mejorarla.</div><div class="op-est" role="group" aria-label="Estrellas">${[1,2,3,4,5].map(n=>`<button type="button" data-est="${n}" aria-label="${n} de 5" aria-pressed="false">★</button>`).join('')}</div>`
      :`<b>¿Cómo sentís la app?</b>${opciones('p_sentir',SENTIR)}<b>¿Te fue de utilidad?</b>${opciones('p_util',UTIL)}`}
    <textarea rows="3" maxlength="1000" placeholder="${val?'¿Qué mejorarías? (opcional)':'Contanos por qué (opcional)'}" aria-label="Comentario"></textarea>
    <button class="btn" data-enviar disabled>Enviar</button><button class="btn ghost" data-no>Ahora no</button></div>`);
  const caja=document.querySelector('#modalRoot .op'),env=caja.querySelector('[data-enviar]');
  caja.querySelectorAll('[data-est]').forEach(b=>b.onclick=()=>{
    r.p_estrellas=+b.dataset.est;env.disabled=false;
    caja.querySelectorAll('[data-est]').forEach(x=>{x.classList.toggle('on',+x.dataset.est<=r.p_estrellas);x.setAttribute('aria-pressed',+x.dataset.est===r.p_estrellas)});
  });
  caja.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{
    r[b.dataset.k]=b.dataset.v;env.disabled=!(r.p_sentir&&r.p_util);
    b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  });
  caja.querySelectorAll('[data-no]').forEach(b=>b.onclick=closeModal);
  env.onclick=()=>{
    e.ok=day();
    S.settings.opPend=[...(S.settings.opPend||[]),{p_tipo:tipo,...r,p_comentario:caja.querySelector('textarea').value.trim()||null}];
    save();closeModal();toast('¡Gracias por tu opinión!');mandar();
  };
}

/* se asoma solo en la pantalla Hoy, sin tapar nada */
function revisar(){
  contar();
  if(UI.route!=='today'||document.hidden||S.settings.caminoPend||!(S.settings.nameAsked||(S.settings.userName||'').trim()))return;
  if(window.rumboOcupado&&window.rumboOcupado())return;
  const t=toca();if(t)preguntar(t);
}
setTimeout(()=>{mandar();revisar();setInterval(revisar,15000)},20000);
setTimeout(contar,3000);

/* ---------- lo que ve el administrador ---------- */
let datos=null,pidiendo=false;
async function cargar(){
  if(pidiendo)return;pidiendo=true;
  const {data,error}=await sb.rpc('ver_opiniones');
  datos=error?{error:true}:data;pidiendo=false;
  if(UI.route==='settings')render();
}
const reparto=(o,l)=>l.map(x=>`<div class="row sp"><span class="sub">${x}</span><span class="sub mono">${Number(o[x]||0)}</span></div>`).join('');
function tarjeta(){
  if(!window.rumboPlan?.admin)return '';
  let c='<div class="sub">Cargando…</div>';
  if(datos?.error)c='<div class="sub">No se pudieron leer. Si es la primera vez, ejecutá supabase/opiniones.sql en Supabase.</div>';
  else if(datos)c=`<div><b style="font-size:26px">${datos.promedio??'–'} ★</b> <span class="sub">en ${Number(datos.valoraciones)} valoraciones</span></div>
    <b>Cómo la sienten</b>${reparto(datos.sentir,SENTIR)}<b>Les fue útil</b>${reparto(datos.util,UTIL)}
    ${datos.ultimas.map(o=>`<div class="card-in grid" style="gap:2px"><b>${o.tipo==='valoracion'?'★'.repeat(Number(o.estrellas)):esc(o.sentir||'')+' · '+esc(o.util||'')}</b>${o.comentario?`<div style="overflow-wrap:anywhere">${esc(o.comentario)}</div>`:''}<div class="sub" style="overflow-wrap:anywhere">${esc(o.email||'Sin cuenta')} · ${new Date(o.creado).toLocaleDateString('es-AR')}</div></div>`).join('')}
    <button class="btn ghost sm" data-oprec>Actualizar</button>`;
  return `<div class="card grid" style="margin-bottom:14px;gap:8px"><b>Opiniones de la gente</b>${c}</div>`;
}
const _vs=vSettings;
vSettings=function(){if(window.rumboPlan?.admin&&!datos)cargar();return tarjeta()+_vs()};
document.addEventListener('click',e=>{if(e.target.closest('[data-oprec]')){datos=null;render()}});
})();
