/* Portada: lo primero que ve quien todavía no entró. Instalar la app o seguir en el navegador iniciando sesión.
   No aparece con la app instalada, con sesión abierta ni a quien eligió seguir sin cuenta. */
(function(){
'use strict';
const cfg=window.RUMBO_CONFIG||{},I=window.rumboInstalar;
if(!cfg.supabaseUrl||!I)return;
const UA=navigator.userAgent,plat=I.plat(),SITIO='https://rumbopa.com/';
/* navegadores internos de las redes: ahí no se puede instalar y Google no deja iniciar sesión */
const red=(/Instagram/.test(UA)&&'Instagram')||(/TikTok|musical_ly|Bytedance/i.test(UA)&&'TikTok')||(/FBAN|FBAV|FB_IAB/.test(UA)&&'Facebook')||(/LinkedInApp|Snapchat|Pinterest|Twitter|; wv\)/.test(UA)&&'esta app')||'';
const cual=plat==='ios'?'Safari':'Chrome';
/* la invitación queda guardada en este navegador: hay que llevarla en el enlace al salir de él */
const inv=()=>/^[A-Z0-9]{6,12}$/.test(localStorage.getItem('rumbo_inv')||'')?localStorage.getItem('rumbo_inv'):new URLSearchParams(location.search).get('inv')||'';
const enlace=()=>SITIO+(inv()?'?inv='+encodeURIComponent(inv()):'');

const ic=(d,n=24)=>`<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const D={baja:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',sale:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',comp:'<path d="M12 3v12M8 7l4-4 4 4M7 11H5v9h14v-9h-2"/>',mas:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',pun:'<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7"/>',copia:'<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15H4V5a1 1 0 0 1 1-1h10v1"/>',nube:'<path d="M7 18h10a4 4 0 0 0 .6-7.960A6 6 0 0 0 6.1 9.6 4.2 4.2 0 0 0 7 18z"/>',cand:'<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',pc:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'};

const css=`.ptd{position:fixed;inset:0;z-index:300;overflow:auto;-webkit-overflow-scrolling:touch;background:#f7f4ff;color:#1c1430;font-family:'Plus Jakarta Sans',system-ui,sans-serif;line-height:1.45}
.ptd *{box-sizing:border-box}.ptd h1,.ptd h2,.ptd h3,.ptd p{margin:0}.ptd button,.ptd a{font:inherit}
.ptd-h{position:relative;overflow:hidden;color:#fff;background:radial-gradient(90% 60% at 50% 62%,#a27bff 0,#a27bff00 70%),linear-gradient(170deg,#5a24d6,#7a45f0 55%,#8f5cff);padding:calc(16px + env(safe-area-inset-top,0px)) 20px 74px}
.ptd-h::after{content:'';position:absolute;left:-10%;right:-10%;bottom:-46px;height:90px;background:#f7f4ff;border-radius:50% 50% 0 0/100% 100% 0 0}
.ptd-w{position:relative;z-index:1;max-width:1080px;margin:0 auto}
.ptd-m{display:flex;align-items:center;gap:10px;font-weight:800;font-size:21px;letter-spacing:-.03em}.ptd-m img{border-radius:10px;display:block}
.ptd-chip{margin-left:auto;font-size:12.5px;font-weight:700;letter-spacing:0;background:#ffffff24;border:1px solid #ffffff4d;border-radius:99px;padding:6px 12px}
.ptd-g{display:grid;justify-items:center;text-align:center;gap:0}
.ptd-img{width:min(400px,100%,46vh);height:auto;aspect-ratio:900/827;margin:14px 0 2px;filter:drop-shadow(0 26px 26px #2a0a6e66);animation:ptdf 6s ease-in-out infinite}
@media(max-width:859px){.ptd-in .ptd-img{width:min(300px,100%,29vh);margin-top:4px}.ptd-in .ptd-sub{display:none}}.ptd-tx{position:relative;z-index:1;width:100%;display:grid;justify-items:inherit}
@media(max-width:859px) and (max-height:720px){.ptd-img{width:min(300px,100%,31vh);margin-top:2px}.ptd h1{font-size:32px}.ptd-sub{font-size:15.5px;margin-top:8px!important}.ptd-b{margin-top:14px}.ptd-p{min-height:52px}.ptd-s{min-height:48px}}
@keyframes ptdf{50%{transform:translateY(-9px)}}
.ptd h1{font-size:clamp(34px,9.6vw,58px);line-height:1.04;font-weight:800;letter-spacing:-.045em;text-wrap:balance}
.ptd h1 em{font-style:normal;color:#ffd257}
.ptd-sub{margin-left:auto!important;margin-right:auto!important;font-size:clamp(16px,4.3vw,19px);font-weight:500;color:#efe7ff;max-width:29em;margin-top:12px!important;text-wrap:balance}
.ptd-b{display:grid;gap:10px;width:min(400px,100%);margin-top:20px}
.ptd-p,.ptd-s{display:flex;align-items:center;justify-content:center;gap:10px;min-height:58px;border-radius:99px;border:0;cursor:pointer;font-weight:800!important;font-size:18px!important;letter-spacing:-.02em;padding:0 22px;transition:transform .15s}
.ptd-p{background:#fff;color:#c2185b;box-shadow:0 14px 34px #2a0a6e66}.ptd-s{background:#ffffff1f;color:#fff;border:2px solid #ffffff80;min-height:54px;font-size:16.5px!important}
.ptd-p:active,.ptd-s:active{transform:scale(.97)}.ptd button:focus-visible,.ptd a:focus-visible{outline:3px solid #ffd257;outline-offset:3px}
.ptd-n{font-size:13px;color:#e6dbff;font-weight:500}
.ptd-red{display:flex;gap:10px;align-items:flex-start;text-align:left;background:#2a0f66;border-radius:16px;padding:12px 14px;font-size:14px;font-weight:500;width:min(400px,100%);margin-top:16px}.ptd-red svg{flex:none;color:#ffd257;margin-top:1px}
.ptd-qr{display:none}
.ptd-c{padding:22px 20px 0}.ptd-c h2{font-size:clamp(27px,7.4vw,42px);line-height:1.1;letter-spacing:-.04em;font-weight:800;text-align:center;text-wrap:balance}
.ptd-l{display:grid;gap:16px;margin-top:24px}
.ptd-t{border-radius:28px;overflow:hidden;padding:24px 22px 0;display:grid;gap:6px;height:392px;align-content:start}
.ptd-t h3{font-size:23px;letter-spacing:-.03em;line-height:1.15;font-weight:800}.ptd-t p{font-size:15.5px;font-weight:500;opacity:.82}
.ptd-t div{width:min(268px,100%);margin:16px auto 0;border:7px solid #17131f;border-bottom:0;border-radius:32px 32px 0 0;overflow:hidden;background:#f5f5f4}.ptd-t img{display:block;width:100%;height:auto}
.ptd-x{display:grid;gap:14px;margin:30px 0 0}.ptd-x span{display:flex;gap:12px;align-items:center;font-weight:600;font-size:15.5px}.ptd-x svg{flex:none;color:#7a45f0}
.ptd-pr{margin-top:44px}.ptd-pr>div{display:grid;gap:14px;margin:22px auto 0;max-width:820px}.ptd-pr article{background:#fff;border:2px solid #e3d9fb;border-radius:26px;padding:22px;display:grid;gap:4px;align-content:start}.ptd-pr .si{border-color:#7a45f0}
.ptd-pr h3{font-size:17px;font-weight:800;color:#4a1fb8}.ptd-pr article>b{font-size:30px;letter-spacing:-.04em;line-height:1.15}.ptd-pr small{font-size:14px;color:#5f5674;font-weight:600}.ptd-pr ul{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:9px}.ptd-pr li{display:flex;gap:9px;align-items:flex-start;font-size:15px;font-weight:500}.ptd-pr li svg{flex:none;color:#1f9d55;margin-top:2px}.ptd-px{background:#f4f0ff;border-radius:18px;padding:14px;margin-top:16px}.ptd-px b{font-size:13.5px;color:#4a1fb8}.ptd-px ul{margin-top:8px!important}.ptd-pr .ptd-px svg{color:#7a45f0}.ptd-nt{text-align:center;font-size:14px;color:#5f5674;font-weight:600;margin-top:16px!important}
.ptd-f{margin:34px -20px 0;padding:34px 20px calc(30px + env(safe-area-inset-bottom,0px));background:linear-gradient(170deg,#6a35ea,#4a1fb8);color:#fff;display:grid;justify-items:center;text-align:center}
.ptd-f h2{color:#fff}.ptd-pie{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 18px;margin-top:22px;font-size:13px}.ptd-pie a{color:#e6dbff;padding:6px 0}
.ptd-v{position:fixed;inset:0;z-index:2;background:#1a0a40a6;display:grid;align-items:end;animation:ptdo .2s}@keyframes ptdo{from{opacity:0}}
.ptd-v>div{background:#fff;color:#1c1430;border-radius:28px 28px 0 0;padding:24px 22px calc(24px + env(safe-area-inset-bottom,0px));display:grid;gap:14px;max-width:480px;width:100%;margin:0 auto;max-height:92vh;overflow:auto;animation:ptds .28s cubic-bezier(.2,.9,.3,1)}@keyframes ptds{from{transform:translateY(60px)}}
.ptd-v h2{font-size:24px;letter-spacing:-.03em;line-height:1.15;font-weight:800}.ptd-v ol{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.ptd-v li{display:flex;gap:12px;align-items:center;background:#f4f0ff;border-radius:16px;padding:12px 14px;font-size:15.5px;font-weight:500}.ptd-v li svg{flex:none;color:#7a45f0}
.ptd-v .ptd-p{background:linear-gradient(95deg,#d9480f,#c2257a);color:#fff;box-shadow:none;min-height:52px;font-size:16.5px!important}.ptd-v .ptd-s{color:#4a1fb8;border-color:#cbbcf5;background:#fff;min-height:50px}
.ptd-v .nota{font-size:13.5px;color:#5f5674;font-weight:500}.ptd-ok{width:64px;height:64px;border-radius:50%;background:#1f9d55;color:#fff;display:grid;place-items:center;margin:0 auto}
@media(min-width:860px){
 .ptd-h{padding:22px 40px 96px}.ptd-g{grid-template-columns:1.05fr 1fr;align-items:center;text-align:left;justify-items:start;column-gap:30px;min-height:min(600px,74vh)}
 .ptd-img{grid-column:2;grid-row:1;width:min(520px,68vh);justify-self:center}.ptd-tx{grid-column:1;grid-row:1}.ptd-sub{text-wrap:pretty;margin-left:0!important}
 .ptd-qr{display:flex;gap:16px;align-items:center;margin-top:22px;font-size:14.5px;font-weight:600;color:#efe7ff;max-width:400px}.ptd-qr img{border-radius:14px;flex:none}
 .ptd-c{padding:34px 40px 0}.ptd-l{grid-template-columns:repeat(2,1fr);gap:20px}.ptd-x{grid-template-columns:repeat(3,1fr);max-width:940px;margin:40px auto 0}.ptd-f{margin:48px -40px 0;padding-top:48px}
 .ptd-pr>div{grid-template-columns:1fr 1fr}
 .ptd-v{align-items:center}.ptd-v>div{border-radius:28px}}
@media(prefers-reduced-motion:reduce){.ptd *,.ptd-v>div{animation:none!important;transition:none!important}}`;

const principal=()=>red?`${ic(D.sale)}Abrir en ${cual}`:`${ic(D.baja)}${plat==='desk'?'Instalar en esta computadora':'Instalar gratis en mi celular'}`;
const botones=pie=>`<div class="ptd-b"><button class="ptd-p" data-pt="instalar">${principal()}</button><button class="ptd-s" data-pt="entrar">Continuar en el navegador</button></div>${pie}`;
const vista=()=>`<header class="ptd-h"><div class="ptd-w"><div class="ptd-m"><img src="icons/logo.svg" alt="" width="36" height="36">Rumbo<span class="ptd-chip">Prelanzamiento</span></div>
<div class="ptd-g"><img class="ptd-img" src="portada/hero.webp" width="900" height="827" alt="Aldo, tu personaje, con una bandera de nivel 5 sobre una isla que sale de un teléfono">
<div class="ptd-tx"><div><h1>Tu vida en orden, <em>como un juego</em></h1>
<p class="ptd-sub">Tareas, hábitos, metas y tu plata en un solo lugar. Cada cosa que cumplís te hace avanzar.</p></div>
${red?`<div class="ptd-red">${ic(D.sale,20)}<span>Estás viendo Rumbo dentro de ${red}. Para instalarla o entrar con Google, abrila en ${cual}.</span></div>`:''}
${botones('<p class="ptd-n" style="margin-top:12px">Gratis para empezar · <span data-precio="corto">versión completa con suscripción</span></p>')}
<div class="ptd-qr"><img src="portada/qr.svg" width="92" height="92" alt="Código QR que abre rumbopa.com"><span>¿La querés en el celular? Escaneá el código con la cámara.</span></div></div></div></div></header>
<main class="ptd-c"><div class="ptd-w"><h2>Todo lo tuyo, sin mil aplicaciones</h2><div class="ptd-l">
${[['hoy','Sabé qué hacer hoy','Anotá escribiendo o hablando. Rumbo te lo recuerda.','#ffe3d3'],['plata','Mirá en qué se va tu plata','Anotás lo que gastás y lo que cobrás en segundos.','#dff5e3'],['habitos','Sostené tus hábitos','Pasos chicos, rachas que dan ganas de cuidar.','#ffeebd'],['reino','Avanzá en tu mapa','Cada tarea cumplida suma experiencia y mueve a Aldo.','#dfe9ff']].map(([n,t,p,c])=>`<section class="ptd-t" style="background:${c}"><h3>${t}</h3><p>${p}</p><div><img src="portada/${n}.webp" width="480" height="763" loading="lazy" alt=""></div></section>`).join('')}</div>
<div class="ptd-x"><span>${ic(D.nube)}Con tu cuenta, lo mismo en todos tus equipos</span><span>${ic(D.pc)}Funciona en iPhone, Android y computadora</span><span>${ic(D.cand)}Solo vos ves tus datos en la app</span></div>
<section class="ptd-pr"><h2>Si querés ir más allá y avanzar mejor</h2><p class="ptd-nt">Empezás gratis. Cuando quieras más, esto te ofrece la suscripción.</p><div>
<article><h3>Gratis</h3><b>$0</b><ul>${['Tus tareas y proyectos, sin límite','Hábitos, recordatorios y rachas','Anotar lo que gastás y lo que cobrás','La primera isla del mapa de Aldo'].map(x=>`<li>${ic(D.ok,18)}${x}</li>`).join('')}</ul></article>
<article class="si"><h3>Rumbo completo</h3><b data-precio="mes">Con suscripción</b><small data-precio="anio">El precio lo ves antes de pagar.</small><ul>${['Todo lo gratis','Clientes, metas y contenido para tu negocio','Finanzas en detalle: deudas, pagos que vienen y negocio','El mapa entero de Aldo'].map(x=>`<li>${ic(D.ok,18)}${x}</li>`).join('')}</ul>
<div class="ptd-px"><b>Próximamente</b><ul>${['La IA de Rumbo, entrenada para ayudarte','Complementos','Misiones y desafíos con recompensas','Y más'].map(x=>`<li>${ic(D.mas,18)}${x}</li>`).join('')}</ul></div></article></div>
<p class="ptd-nt">Para empezar no hace falta tarjeta. Pagues o no, tus datos siguen siendo tuyos.</p></section>
<footer class="ptd-f"><h2>Empezá hoy</h2>${botones('<p class="ptd-n" style="margin-top:14px">Es una app web: se instala desde acá, sin pasar por una tienda.</p>')}
<nav class="ptd-pie"><a href="legal/seguridad.html">Cómo cuidamos tus datos</a><a href="legal/privacidad.html">Privacidad</a><a href="legal/terminos.html">Términos</a><a href="legal/baja.html">Baja</a><a href="legal/arrepentimiento.html">Arrepentimiento</a></nav></footer></div></main>`;

/* el precio sale del servidor de pagos, así nunca queda uno viejo escrito acá; si no responde, se muestra sin número */
function precio(){
  const pon=p=>{if(!caja||!(p&&p.mensual>0))return;const n=x=>'$'+Number(x).toLocaleString('es-AR'),t={corto:`completo, ${n(p.mensual)} por mes`,mes:`${n(p.mensual)} por mes`,anio:p.anual>0?`o ${n(p.anual)} por año · pesos argentinos`:'pesos argentinos'};
    caja.querySelectorAll('[data-precio]').forEach(e=>{e.textContent=t[e.dataset.precio]})};
  fetch(cfg.supabaseUrl+'/functions/v1/pago',{method:'POST',headers:{apikey:cfg.supabaseKey,Authorization:'Bearer '+cfg.supabaseKey,'Content-Type':'application/json'},body:'{"action":"info"}'}).then(r=>r.ok?r.json():null).then(d=>{if(d&&d.listo)pon(d.precios)}).catch(()=>{});
}
let caja=null,color='';
const meta=()=>document.querySelector('meta[name=theme-color]');
function abrir(){
  if(caja)return true;
  if(I.instalada())return false;
  if(!document.getElementById('ptdCss'))document.head.insertAdjacentHTML('beforeend',`<style id="ptdCss">${css}</style>`);
  caja=document.createElement('div');caja.className='ptd';
  /* la marca .cta le avisa al resto de la app que hay una pantalla abierta (tutoriales, recordatorios, valoración) */
  caja.innerHTML=vista()+'<i class="cta" style="display:none"></i>';if(red)caja.classList.add('ptd-in');
  document.body.appendChild(caja);precio();const s=document.getElementById('shell');if(s)s.inert=true;
  if(meta()){color=meta().content;meta().content='#5a24d6'}
  return true;
}
function cerrar(){if(!caja)return;caja.remove();caja=null;const s=document.getElementById('shell');if(s)s.inert=false;if(meta()&&color)meta().content=color}

function hoja(html){
  document.querySelector('.ptd-v')?.remove();const v=document.createElement('div');v.className='ptd-v';v.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Instalar Rumbo">${html}</div>`;
  const antes=document.activeElement,fuera=()=>{v.remove();removeEventListener('keydown',tecla);antes&&antes.focus&&antes.focus()},tecla=e=>{if(e.key==='Escape')fuera()};
  v.onclick=e=>{if(e.target===v||e.target.closest('[data-x]'))fuera()};addEventListener('keydown',tecla);caja.appendChild(v);v.querySelector('button,a').focus();return v;
}
const lista=L=>`<ol>${L.map(([i,t])=>`<li>${ic(D[i])}<span>${t}</span></li>`).join('')}</ol>`;
const cod=()=>inv()&&plat==='ios'?`<p class="nota">Tu código de invitación es <b>${inv()}</b>. Cuando abras la app instalada, cargalo en Datos y Ajustes para sumar tus 14 días.</p>`:'';
function pasos(aviso){
  const L={ios:[['comp','Tocá <b>Compartir</b>. Si no lo ves, está dentro del menú <b>⋯</b>.'],['mas','Bajá y elegí <b>Agregar a inicio</b>.'],['ok','Tocá <b>Agregar</b> y abrí Rumbo desde su ícono.']],
    android:[['pun','Tocá el menú <b>⋮</b> del navegador.'],['mas','Elegí <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.'],['ok','Confirmá y abrí Rumbo desde su ícono.']],
    desk:/Macintosh/.test(UA)&&/Safari/.test(UA)&&!/Chrome|Edg/.test(UA)?[['pc','En la barra de arriba, abrí el menú <b>Archivo</b>.'],['mas','Elegí <b>Agregar al Dock</b>.'],['ok','Abrí Rumbo desde el Dock.']]:/Firefox/.test(UA)?[['sale','Firefox no instala aplicaciones web. Abrí <b>rumbopa.com</b> en Chrome o Edge.'],['ok','También podés usarla acá mismo: tocá <b>Continuar en el navegador</b>.']]:[['baja','Buscá el ícono de instalar al final de la barra de direcciones.'],['pun','Si no aparece, abrí el menú <b>⋮</b> y buscá <b>Instalar Rumbo</b>.'],['ok','Confirmá con <b>Instalar</b>.']]}[plat];
  hoja(`<h2>${plat==='desk'?'Instalar Rumbo':'Tres toques y queda en tu pantalla'}</h2>${aviso?`<p>${aviso}</p>`:''}${lista(L)}${cod()}<button class="ptd-p" data-x>Entendido</button>`);
}
function lista_ya(){
  hoja(`<span class="ptd-ok">${ic(D.ok,34)}</span><h2 style="text-align:center">Rumbo se está instalando</h2><p style="text-align:center">En unos segundos aparece su ícono junto a tus otras aplicaciones. Abrila desde ahí y creá tu cuenta.</p><button class="ptd-p" data-x>Listo</button><button class="ptd-s" data-pt="entrar">Prefiero seguir acá</button>`);
}
function salir(){
  const v=hoja(`<h2>Abrí Rumbo en ${cual}</h2>${lista([['pun','Tocá el menú <b>⋯</b> o <b>⋮</b> de esta pantalla.'],['sale',`Elegí <b>Abrir en ${plat==='ios'?'Safari':'el navegador'}</b>.`]])}<p class="nota">¿No aparece? Copiá el enlace y pegalo en ${cual}.</p><button class="ptd-p" data-c>${ic(D.copia,20)}Copiar enlace</button><button class="ptd-s" data-x>Volver</button>`),b=v.querySelector('[data-c]');
  b.onclick=()=>{const si=()=>{b.innerHTML=ic(D.ok,20)+'Enlace copiado'};(navigator.clipboard?navigator.clipboard.writeText(enlace()):Promise.reject()).then(si,()=>prompt('Copiá este enlace:',enlace()))};
  /* intento directo; si la red no lo permite, quedan los pasos a la vista */
  location.href=plat==='android'?aChrome():'x-safari-'+enlace();
}
/* Chrome habilita la instalación al terminar de cargar la página. Si no lo hace es porque ya está instalada,
   la ventana es de incógnito o el navegador es otro: esperar más no cambia nada, así que se dice cuál es el caso. */
let rechazo=false,ocupado=false;
const espera=ms=>new Promise(r=>setTimeout(r,ms));
const chrome=()=>(navigator.userAgentData?.brands||[]).some(b=>b.brand==='Google Chrome')||(!navigator.userAgentData&&/Chrome\//.test(UA)&&!/SamsungBrowser|EdgA|OPR|YaBrowser|MiuiBrowser|HuaweiBrowser|UCBrowser|DuckDuckGo|Vivaldi/.test(UA));
const aChrome=()=>`intent://${enlace().slice(8)}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(enlace())};end`;
async function yaInstalada(){try{return (await navigator.getInstalledRelatedApps()).length>0}catch(e){return false}}
function yaEsta(){
  hoja(`<span class="ptd-ok">${ic(D.ok,34)}</span><h2 style="text-align:center">Ya tenés Rumbo instalada</h2><p style="text-align:center">Buscá su ícono entre tus aplicaciones y abrila desde ahí. Para instalarla de nuevo, primero quitá la que ya tenés.</p><button class="ptd-p" data-x>Entendido</button><button class="ptd-s" data-pt="entrar">Seguir en el navegador</button>`);
}
function otroNavegador(){
  hoja(`<h2>Instalala desde Chrome</h2><p>Este navegador no permite instalar con un toque. En Chrome, el botón la instala directo.</p><a class="ptd-p" style="text-decoration:none" href="${aChrome()}">${ic(D.sale,20)}Abrir en Chrome</a><button class="ptd-s" data-pasos>Hacerlo desde este navegador</button>`).querySelector('[data-pasos]').onclick=()=>pasos();
}
async function instalar(){
  if(red&&plat!=='desk')return salir();
  if(plat==='ios')return pasos();
  if(ocupado)return;ocupado=true;
  try{
    if(!I.puede()&&'onbeforeinstallprompt' in window&&!rechazo){
      const b=[...document.querySelectorAll('.ptd [data-pt=instalar]')],t=b.map(x=>x.innerHTML);b.forEach(x=>{x.textContent='Abriendo la instalación…'});
      for(let i=0;i<25&&!I.puede();i++)await espera(120);
      b.forEach((x,k)=>{x.innerHTML=t[k]});
    }
    if(I.puede()){const r=await I.pedir();if(r==='accepted')return lista_ya();if(r!=='error'){rechazo=true;return}}
    if(await yaInstalada())return yaEsta();
    if(plat==='desk'&&typeof navigator.install==='function'&&!rechazo){const r=await navigator.install().then(()=>'si',e=>e.name==='AbortError'?'no':'error');if(r==='si')return lista_ya();if(r==='no'){rechazo=true;return}}
    if(plat==='android'&&!chrome())return otroNavegador();
    pasos(plat==='android'&&!rechazo?'Chrome no habilitó la instalación con un toque. Pasa si Rumbo ya está instalada o si la ventana es de incógnito. Si no es tu caso, se hace así:':'');
  }finally{ocupado=false}
}
document.addEventListener('click',e=>{const b=caja&&e.target.closest('.ptd [data-pt]');if(!b)return;
  if(b.dataset.pt==='instalar')instalar();else{document.querySelector('.ptd-v')?.remove();window.rumboCloud?.login()}});
window.rumboPortada={abrir,cerrar};

/* se muestra enseguida, sin esperar a la conexión, si es claro que no hay sesión ni un ingreso en curso */
try{
  const ref=new URL(cfg.supabaseUrl).hostname.split('.')[0],vuelve=/[?&#](code|error|access_token|token_hash|type)=/.test(location.search+location.hash);
  if(!vuelve&&!localStorage.getItem('sb-'+ref+'-auth-token')&&!localStorage.getItem('rumbo_sin_cuenta'))abrir();
}catch(e){}
})();
