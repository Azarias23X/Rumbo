/* Invitar: 14 días de Rumbo completo para quien invita y para quien llega.
   Quién tiene prueba lo decide el servidor (supabase/invitaciones.sql); sin ese archivo, nada de esto se muestra. */
(function(){
'use strict';
const GUARDA='rumbo_inv',SITIO='https://rumbopa.com/';
/* 1) guardar el código del enlace antes de cualquier otra cosa */
const url=new URL(location.href),llego=url.searchParams.get('inv');
if(llego!==null){
  if(/^[A-Za-z0-9]{6,12}$/.test(llego))localStorage.setItem(GUARDA,llego.toUpperCase());
  url.searchParams.delete('inv');history.replaceState(history.state,'',url.pathname+url.search+url.hash);
}
const cloud=window.rumboCloud;
if(!cloud||!cloud.sb)return;
const sb=cloud.sb;
let mio=null,de='',pidiendo=false,enviando=false;
const enlace=()=>SITIO+'?inv='+mio.codigo;
const fecha=d=>new Date(d).toLocaleDateString('es-AR');
const cobrando=()=>!!window.rumboPlan?.paywall;
const redibujar=()=>{if(!document.querySelector('#modalRoot')?.firstElementChild&&!document.querySelector('.talk,.coach,.cap,.tvid,.foco,.rsm'))render()};

async function cargar(){
  const u=cloud.user();if(!u){mio=null;de='';return}
  if(pidiendo||de===u.id)return;pidiendo=true;
  const {data,error}=await sb.rpc('mi_invitacion');pidiendo=false;
  if(error||!data)return;                         /* sin conexión o sin invitaciones.sql */
  de=u.id;mio=data;if(UI.route==='settings')redibujar();
}
const RESPUESTAS={ok:()=>cobrando()?'¡Listo! Vos y quien te invitó tienen 14 días de Rumbo completo.':'¡Listo! Vos y quien te invitó tienen 14 días guardados para cuando arranquen los planes.',
  propio:()=>'Esa invitación es tuya: compartila con otra persona.',cuenta_vieja:()=>'La invitación es solo para cuentas nuevas.',
  ya_usada:()=>'Esta cuenta ya usó una invitación.',codigo_invalido:()=>'Ese código no existe.'};
async function canjear(codigo){
  if(enviando||!cloud.user())return;enviando=true;
  const {data,error}=await sb.rpc('usar_invitacion',{p_codigo:codigo});enviando=false;
  if(error||data==='sin_confirmar'||data==='sin_sesion')return;      /* se reintenta más adelante */
  localStorage.removeItem(GUARDA);if(RESPUESTAS[data])toast(RESPUESTAS[data]());
  if(data==='ok'){de='';await cargar();window.rumboPlanRefresh?.()}
}
function compartir(){
  if(!mio)return;
  const texto=cobrando()?'Te invito a Rumbo. Con mi enlace los dos tenemos 14 días de la versión completa gratis.':'Te invito a Rumbo, para ordenar tu día. Con mi enlace los dos sumamos 14 días de la versión completa.';
  if(navigator.share)return navigator.share({title:'Rumbo',text:texto,url:enlace()}).catch(()=>{});
  navigator.clipboard?.writeText(texto+' '+enlace()).then(()=>toast('Enlace copiado'),()=>prompt('Copiá tu enlace:',enlace()));
}
function tarjeta(){
  if(!cloud.user()||!mio)return '';
  const activa=mio.hasta&&new Date(mio.hasta)>new Date();
  const estado=activa?`Tenés todo abierto hasta el ${fecha(mio.hasta)}.`
    :mio.prueba&&mio.hasta?'Ya usaste tus 14 días de prueba.'
    :mio.prueba?'Tus 14 días están guardados: empiezan cuando arranquen los planes de pago.'
    :'Cuando alguien cree su cuenta con tu enlace, los dos ganan 14 días de Rumbo completo.';
  return `<div class="card grid inv-card" style="margin-bottom:14px;gap:10px"><b>Invitá y ganá 2 semanas</b><div class="sub">${estado}</div>
    <button class="btn alt" data-inv="compartir">Compartir mi enlace</button><div class="sub">Tu código: <b>${esc(mio.codigo)}</b> · ${mio.amigos} ${mio.amigos===1?'persona se sumó':'personas se sumaron'}</div>
    ${mio.puede_usar?'<form class="row inv-form" style="gap:8px"><input id="invCod" maxlength="12" placeholder="¿Te invitaron? Tu código" style="flex:1;min-width:0"><button class="btn sm">Usar</button></form>':''}</div>`;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-inv]');if(b)compartir()});
document.addEventListener('submit',e=>{if(!e.target.classList.contains('inv-form'))return;e.preventDefault();const v=document.getElementById('invCod').value.trim();if(v)canjear(v)});
window.rumboInvitar={compartir,disponible:()=>!!mio&&!mio.prueba};

function revisar(){
  if(!cloud.user()){mio=null;de='';return}
  cargar();const c=localStorage.getItem(GUARDA);if(c)canjear(c);
}
const _vs=vSettings;vSettings=function(){return tarjeta()+_vs()};
const _r=render;render=function(){_r();revisar()};
setInterval(()=>{if(cloud.user()&&(!mio||localStorage.getItem(GUARDA)))revisar()},8000);
/* quien llega invitado y todavía no tiene cuenta */
addEventListener('load',()=>setTimeout(()=>{
  if(cloud.user()||!localStorage.getItem(GUARDA))return;
  if(!document.querySelector('.cta'))cloud.login();
  const h=document.querySelector('.cta h2');
  if(h&&!document.querySelector('.inv-aviso'))h.insertAdjacentHTML('afterend','<div class="inv-aviso">Te invitaron a Rumbo. Creá tu cuenta y los dos ganan 14 días de la versión completa.</div>');
},1500));
})();
