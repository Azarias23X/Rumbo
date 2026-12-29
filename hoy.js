/* Pantalla Hoy: check-in arriba de todo y la tarjeta de tareas menores, que cada tanto muestra una tarea en grande
   para resolverla deslizando (derecha: hecha · izquierda: aún no). */
(()=>{
const _vt=vToday;
vToday=function(){return (window.tarjetaCheckin?window.tarjetaCheckin():'')+_vt()};

const NORMAL=5000,MUESTRA=7000,QUIETO=12000,PAUSA=45000;
const COLORES=[['#ff6a3d','#e8368f'],['#2f6df6','#7b3fe4'],['#e8368f','#7b3fe4']];
let modo=false,cola=null,hechas=0,quedan=0,turno=0,reloj=0,arrastrando=false,animando=false,pendientesAntes='',html='';
const caja=()=>document.getElementById('mnWrap');
const hoy=()=>day();
const pendientes=()=>(S.minor||[]).filter(m=>!m.done&&(!m.due||m.due<=hoy())).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
const tapado=()=>document.hidden||UI.route!=='today'||document.getElementById('modalRoot').children.length>0||!!document.querySelector('.tvid,.foco,.rsm,.coach,.namegate,.cap,.sheet,.cta,.wrp,.talk');
const programar=(ms,f)=>{clearTimeout(reloj);reloj=setTimeout(f,ms)};

/* sonidos suaves */
let AC=null;
function tono(notas){if(typeof snd!=='undefined'&&!snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();
  notas.forEach(([f,t,v])=>{const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.02);g.gain.exponentialRampToValueAtTime(.001,a+.28);o.connect(g).connect(AC.destination);o.start(a);o.stop(a+.3)})}catch(e){}}
const SON_OK=[[660,0,.09],[990,.09,.09]],SON_NO=[[392,0,.08],[294,.1,.07]];

function normal(){
  const w=caja();modo=false;cola=null;hechas=quedan=0;
  if(w){w.classList.remove('modo','fin');const c=w.querySelector('.mn-card');c.removeAttribute('style');if(html)c.innerHTML=html;w.querySelector('.mn-under').querySelectorAll('span').forEach(s=>s.style.opacity=0)}
}
function ciclo(ms){programar(ms,activar)}
function activar(){
  if(arrastrando||animando)return;
  if(!caja()||!pendientes().length)return;
  if(tapado())return ciclo(3000);
  cola=pendientes().map(m=>m.id);hechas=quedan=0;modo=true;pintar();
  programar(MUESTRA,()=>{normal();ciclo(NORMAL)});
}
function pintar(){
  const w=caja();if(!w)return;
  cola=(cola||[]).filter(id=>pendientes().some(m=>m.id===id));
  const c=w.querySelector('.mn-card'),m=cola.length&&byId(S.minor,cola[0]);
  if(!m)return terminar();
  if(!w.classList.contains('modo'))html=c.innerHTML;
  const [c1,c2]=COLORES[turno%COLORES.length];
  w.classList.add('modo');w.classList.remove('fin');
  c.removeAttribute('style');c.style.setProperty('--c1',c1);c.style.setProperty('--c2',c2);
  w.querySelector('.mn-under').querySelectorAll('span').forEach(s=>s.style.opacity=0);
  c.innerHTML=`<i class="mn-tinte"></i><div class="mn-modo"><div class="tit">${esc(m.title)}</div>
    <div class="pie"><button data-mnsw="no">‹ Aún no</button><span>${cola.length>1?cola.length+' por revisar':'Deslizá'}</span><button data-mnsw="si">Hecha ›</button></div></div>`;
  c.querySelectorAll('[data-mnsw]').forEach(b=>b.onclick=()=>resolver(b.dataset.mnsw==='si'));
  arrastre(c);
}
function terminar(){
  const w=caja(),h=hechas,q=quedan;if(!w)return normal();
  const c=w.querySelector('.mn-card');w.classList.add('modo','fin');c.removeAttribute('style');
  c.style.setProperty('--c1','#17a34a');c.style.setProperty('--c2','#0f7a37');
  c.innerHTML=`<div class="mn-modo"><div class="tit">Revisaste todo</div><div style="font-size:13px;font-weight:700">${h} hecha${h===1?'':'s'} · ${q} para después</div></div>`;
  cola=null;modo=false;
  programar(2600,()=>{normal();render();ciclo(PAUSA)});
}
function mover(c,dx){
  const w=caja(),p=Math.min(1,Math.abs(dx)/(c.offsetWidth*.35)),si=dx>0;
  c.style.transform=`translateX(${dx}px) rotate(${Math.max(-9,Math.min(9,dx/22))}deg)`;
  const t=c.querySelector('.mn-tinte');if(t){t.style.background=si?'#17a34a':'#d9371b';t.style.opacity=p*.55}
  const u=w.querySelector('.mn-under');
  u.style.background=si?`rgba(22,163,74,${.16*p})`:`rgba(217,55,27,${.16*p})`;
  const [ok,no]=[u.querySelector('.ok'),u.querySelector('.no')];
  ok.style.opacity=si?p:0;no.style.opacity=!si&&dx<0?p:0;
  ok.style.transform=no.style.transform=`scale(${.7+p*.45})`;
}
function arrastre(c){
  let x0=0,y0=0,dx=0,id=null,horizontal=false;
  c.onpointerdown=e=>{if(animando||e.target.closest('button'))return;id=e.pointerId;x0=e.clientX;y0=e.clientY;dx=0;horizontal=false;arrastrando=true;clearTimeout(reloj);c.style.transition='none'};
  c.onpointermove=e=>{if(e.pointerId!==id)return;dx=e.clientX-x0;
    if(!horizontal){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-y0))return;horizontal=true;try{c.setPointerCapture(id)}catch(_){}}
    mover(c,dx)};
  const soltar=e=>{if(e.pointerId!==id)return;id=null;arrastrando=false;
    if(e.type==='pointerup'&&horizontal&&Math.abs(dx)>c.offsetWidth*.35)return resolver(dx>0);
    c.style.transition='transform .3s cubic-bezier(.2,.9,.3,1.4)';mover(c,0);c.style.transform='';
    programar(QUIETO,()=>{normal();ciclo(NORMAL)})};
  c.onpointerup=soltar;c.onpointercancel=soltar;
}
/* usa la misma acción que la lista de tareas menores */
function marcar(id){
  UI._mnPop=0;
  const b=document.createElement('button');b.dataset.act='mn.ok';b.dataset.id=id;b.hidden=true;document.body.appendChild(b);b.click();b.remove();
}
function resolver(si){
  const w=caja();if(!w||animando||!cola||!cola.length)return;
  animando=true;clearTimeout(reloj);
  const c=w.querySelector('.mn-card'),id=cola[0],W=c.offsetWidth;
  tono(si?SON_OK:SON_NO);if(navigator.vibrate)try{navigator.vibrate(si?18:[10,40,10])}catch(e){}
  c.style.transition='transform .26s ease-in,opacity .26s';mover(c,(si?1:-1)*W*1.15);c.style.opacity='0';
  setTimeout(()=>{                                   /* la tarjeta vuelve entera en verde o rojo */
    c.style.transition='none';c.style.transform='scale(.9)';
    c.style.setProperty('--c1',si?'#17a34a':'#d9371b');c.style.setProperty('--c2',si?'#15903f':'#b72d15');
    c.innerHTML=`<div class="mn-modo"><div class="tit"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:8px" aria-hidden="true"><path d="${si?'M5 12.5l4.5 4.5L19 7.5':'M6 6l12 12M18 6L6 18'}"/></svg>${si?'Hecha':'Aún no'}</div></div>`;
    const u=w.querySelector('.mn-under');u.style.background='';u.querySelectorAll('span').forEach(s=>s.style.opacity=0);
    requestAnimationFrame(()=>{c.style.transition='transform .2s,opacity .2s';c.style.transform='';c.style.opacity='1'});
  },270);
  setTimeout(()=>{
    animando=false;cola.shift();turno++;
    if(si){hechas++;const m=byId(S.minor,id);if(m&&!m.done)marcar(id)}      /* marca, suma XP y vuelve a dibujar */
    else quedan++;
    if(!caja())return normal();
    pintar();if(cola&&cola.length)programar(QUIETO,()=>{normal();ciclo(NORMAL)});
  },900);
}
/* cada vez que Hoy se vuelve a dibujar */
const _bv=bindView;
bindView=function(){
  _bv();
  if(UI.route!=='today'){clearTimeout(reloj);modo=false;cola=null;return}
  const w=caja();if(!w)return;
  html=w.querySelector('.mn-card').innerHTML;
  const firma=pendientes().map(m=>m.id).join();
  if(modo){pintar();return}
  if(!animando){pendientesAntes=firma;ciclo(NORMAL)}
};
render();
})();
