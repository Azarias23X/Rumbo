/* Time Blocking y Foco a pantalla completa. El reloj se calcula contra la hora de fin,
   así no se atrasa si el teléfono pausa la app en segundo plano. */
(()=>{
const svg=(d,n=20)=>`<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const R=130,L=2*Math.PI*R;
let fin=0,total=25*60,reloj=0,cerrojo=null,bloques='',AC=null;
const corriendo=()=>UI.pomoRun&&fin>0;
const tarea=()=>byId(S.tasks,UI.pomoId);
const mmss=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const caja=()=>document.querySelector('.foco');
const audio=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){}};
function campana(){if(typeof snd!=='undefined'&&!snd||!AC)return;[660,880,1320].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+i*.22;o.frequency.value=f;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.12,a+.02);g.gain.exponentialRampToValueAtTime(.001,a+.9);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+.95)});if(navigator.vibrate)try{navigator.vibrate([200,100,200])}catch(e){}}
/* que la pantalla no se apague mientras corre */
async function despierta(si){try{if(si&&!cerrojo&&navigator.wakeLock){cerrojo=await navigator.wakeLock.request('screen');cerrojo.onrelease=()=>cerrojo=null}else if(!si&&cerrojo){await cerrojo.release();cerrojo=null}}catch(e){}}

function pintar(){
  const o=caja();if(!o)return;
  const q=s=>o.querySelector(s),p=total?UI.pomoLeft/total:0;
  q('.foco-t').textContent=mmss(UI.pomoLeft);
  q('.foco-arco').style.strokeDashoffset=L*(1-p);
  q('[data-f=play]').innerHTML=corriendo()?svg('<path d="M9 5v14M15 5v14"/>')+' Pausar':svg('<path d="M7 5l12 7-12 7z" fill="currentColor"/>')+(UI.pomoLeft<total?' Seguir':' Empezar');
  o.classList.toggle('andando',corriendo());
  o.querySelectorAll('[data-min]').forEach(b=>{b.disabled=corriendo()||UI.pomoLeft<total;b.classList.toggle('on',+b.dataset.min===UI.pomoMin)});
  q('[data-f=hecha]').hidden=!tarea()||tarea().status==='done';
}
function parar(){clearInterval(reloj);clearInterval(UI.pomoInt);UI.pomoRun=false;fin=0;despierta(false)}
function paso(){
  UI.pomoLeft=Math.max(0,Math.round((fin-Date.now())/1000));
  if(UI.pomoLeft<=0)return completar();
  pintar();
  const chico=document.querySelector('.foco-mini');if(chico)chico.textContent=mmss(UI.pomoLeft);
}
function arrancar(){
  audio();parar();UI.pomoRun=true;fin=Date.now()+UI.pomoLeft*1000;reloj=setInterval(paso,500);despierta(true);pintar();
}
function pausar(){if(corriendo())UI.pomoLeft=Math.max(1,Math.round((fin-Date.now())/1000));parar();pintar()}
function completar(){
  parar();const min=Math.round(total/60),t=tarea();
  if(t)t.actualMin=(t.actualMin||0)+min;
  total=UI.pomoMin*60;UI.pomoLeft=total;campana();awardXP(15,'Pomodoro completo');save();render();
  const o=caja();if(o){o.classList.add('listo');o.querySelector('.foco-msg').textContent=`¡Bloque completo! ${min} minutos de foco. Estirate un poco.`}
  pintar();
}

function abrir(){
  if(caja())return;
  const abiertas=S.tasks.filter(t=>t.status!=='done');
  if(!tarea()||tarea().status==='done')UI.pomoId=abiertas[0]?.id||'';
  const o=document.createElement('div');o.className='foco';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Modo foco');
  o.innerHTML=`<div class="foco-w"><div class="foco-top"><b>Foco</b><button class="foco-b" data-f="salir" aria-label="Salir de pantalla completa">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
    <select class="foco-sel" aria-label="Tarea">${abiertas.map(t=>`<option value="${t.id}" ${t.id===UI.pomoId?'selected':''}>${esc(t.title)}</option>`).join('')||'<option value="">Sin tareas</option>'}</select>
    <div class="foco-reloj"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="${R}" fill="none" stroke="#ffffff1f" stroke-width="14"/><circle class="foco-arco" cx="150" cy="150" r="${R}" fill="none" stroke="url(#fcG)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${L}" transform="rotate(-90 150 150)"/><defs><linearGradient id="fcG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a3d"/><stop offset="1" stop-color="#e8368f"/></linearGradient></defs></svg><div class="foco-t" role="timer"></div></div>
    <div class="foco-msg">Una sola cosa por vez.</div>
    <div class="foco-mins">${[15,25,50].map(m=>`<button class="foco-b" data-min="${m}">${m} min</button>`).join('')}</div>
    <button class="foco-play" data-f="play"></button>
    <div class="foco-mins"><button class="foco-b" data-f="mas">+5 min</button><button class="foco-b" data-f="cero">Reiniciar</button><button class="foco-b" data-f="hecha">Terminé la tarea</button></div>
    ${bloques?`<details class="foco-dia"><summary>Mi día por bloques</summary><div>${bloques}</div></details>`:''}</div>`;
  document.body.appendChild(o);
  try{document.documentElement.requestFullscreen?.()?.catch(()=>{})}catch(e){}
  o.querySelector('.foco-sel').onchange=e=>{UI.pomoId=e.target.value;pintar()};
  o.onkeydown=e=>{if(e.key==='Escape')cerrar()};
  o.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.min){UI.pomoMin=+b.dataset.min;total=UI.pomoMin*60;UI.pomoLeft=total;o.classList.remove('listo');return pintar()}
    const a=b.dataset.f;
    if(a==='salir')return cerrar();
    if(a==='play'){o.classList.remove('listo');o.querySelector('.foco-msg').textContent='Una sola cosa por vez.';return corriendo()?pausar():arrancar()}
    if(a==='mas'){total+=300;UI.pomoLeft+=300;if(corriendo())fin+=3e5;return pintar()}
    if(a==='cero'){parar();total=UI.pomoMin*60;UI.pomoLeft=total;return pintar()}
    if(a==='hecha'){
      const t=tarea();if(!t)return;
      const usados=Math.floor((total-UI.pomoLeft)/60);parar();if(usados)t.actualMin=(t.actualMin||0)+usados;total=UI.pomoMin*60;UI.pomoLeft=total;
      setTaskStatus(t.id,'done');save();render();cerrar();
    }
  };
  pintar();o.querySelector('[data-f=play]').focus({preventScroll:true});
}
function cerrar(){
  caja()?.remove();try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}
  render();
}

/* botones de la tarjeta en Hoy */
const _bv=bindView;
bindView=function(){
  _bv();
  const go_=document.getElementById('pomoGo');if(!go_)return;
  const card=go_.closest('.card'),titulo=card.querySelector('b');
  bloques=[...card.querySelectorAll('.row.sp')].filter(r=>r.children.length===2&&/^\d\d:\d\d$/.test(r.children[0].textContent.trim())).map(r=>`<div><span>${r.children[0].textContent}</span><span>${esc(r.children[1].textContent)}</span></div>`).join('');
  go_.textContent=corriendo()?'Volver al foco':'Foco';
  go_.onclick=()=>{abrir();if(!corriendo())arrancar()};
  const a=document.createElement('button');a.className='ibtn';a.dataset.amp='';a.setAttribute('aria-label','Ver a pantalla completa');a.title='Pantalla completa';a.innerHTML=svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',18);a.onclick=abrir;
  if(titulo&&titulo.parentElement){const fila=titulo.parentElement,der=document.createElement('span');der.className='row';der.style.gap='8px';const reloj_=fila.lastElementChild;if(reloj_&&reloj_!==titulo){reloj_.classList.add('foco-mini');der.append(reloj_)}der.append(a);fila.append(der)}
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&corriendo()){paso();despierta(true)}});
render();
})();
