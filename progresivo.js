/* Empezar de a poco: quien recién llega ve solo lo indispensable para agarrar el hábito de anotar tareas.
   Las demás opciones se abren de a una, con los días de uso y las tareas anotadas, y Aldo muestra cada novedad.
   S.settings.prog = {on, desde, base, n, dias:{fecha:1}, niv, visto, guia, ult}. Quien ya usaba Rumbo no lo tiene. */
(()=>{
const P=()=>S.settings.prog,activo=()=>!!(P()&&P().on),simple=()=>S.settings.modo==='simple';
const ej=x=>/^Ejemplo:/.test(x.title||x.name||''),mias=()=>[...(S.tasks||[]),...(S.minor||[])].filter(x=>!ej(x)).length;
/* d: días de uso · n: tareas anotadas · t: qué se abre · a: cómo lo cuenta Aldo */
const NIV=[
  null,
  {d:1,n:3,t:'La importancia de cada tarea',a:'¡Ya anotaste varias! ¿Sumamos algo nuevo?'},
  {d:2,n:4,t:'La energía que te pide',a:'Volviste. ¿Te muestro una función nueva?'},
  {d:3,n:6,t:'La hora y los avisos',a:'Ya le agarraste la mano. ¿Vemos algo más?'},
  {d:4,n:8,t:'Tu día por horas y tu Top 3',a:'Tu pantalla de Hoy creció. ¿La miramos?'},
  {d:5,n:10,t:'Hábitos y check-in',a:'Anotar ya es costumbre. ¿Sumamos hábitos?'},
  {d:7,n:12,t:'Rumbo completo',a:'¡Llegaste! Ya tenés todo Rumbo.'}
];
const FIN=NIV.length-1;
const nivel=()=>activo()?P().niv:FIN,abre=k=>nivel()>=k;
/* las opciones todavía cerradas: solo cuentan en el modo profundo, el sencillo ya es mínimo */
const falta=k=>activo()&&!simple()&&!abre(k);

function iniciar(todo){
  if(P()&&P().on)return;
  /* los ejemplos sobran: la primera tarea la agrega la persona */
  ['tasks','minor','habits'].forEach(k=>S[k]=(S[k]||[]).filter(x=>!ej(x)));
  S.settings.prog={on:true,desde:day(),base:mias(),n:0,dias:{},niv:todo?FIN:0,visto:todo?FIN:0,guia:false,ult:''};
  libre=0;save();
}
function verTodo(){const p=P();if(!p)return;p.niv=p.visto=FIN;p.on=!p.guia;save();render()}
function contar(){
  if(!activo())return;const p=P(),c=mias()-p.base,h=day();let cambio=false;
  if(c>p.n){p.n=c;p.dias[h]=1;cambio=true}
  if(!p.dias[h]&&p.n&&[...S.tasks,...(S.minor||[])].some(x=>x.doneAt===h&&!ej(x))){p.dias[h]=1;cambio=true}
  if(!p.guia&&p.n&&!guia){p.guia=true;cambio=true}
  /* una novedad por vez, y como mucho una por día */
  const s=NIV[p.niv+1],dias=Object.keys(p.dias).length;
  if(!simple()&&!guia&&s&&p.guia&&p.visto===p.niv&&p.ult!==h&&p.n>=s.n&&dias>=s.d){p.niv++;p.ult=h;cambio=true}
  if(p.guia&&p.niv===FIN&&p.visto===FIN){p.on=false;cambio=true}
  if(cambio)save();
}

/* ---------- pantalla Hoy ---------- */
const chk=(on,at,t)=>`<button class="chk ${on?'on':''}" ${at} aria-label="${on?'Marcar como pendiente':'Completar'}: ${esc(t)}">${on?'✓':''}</button>`;
function fila(x,k){
  const h=day(),on=k==='t'?x.status==='done':x.done,f=x.due&&x.due!==h?(x.due<h?'Quedó de antes':window.recDia?recDia(x.due):x.due):'',s=[f,k==='t'&&x.timeBlock?x.timeBlock:''].filter(Boolean).join(' · ');
  return `<div class="card-in row sp" data-pg-id="${esc(x.id)}"><div class="row" style="min-width:0;flex:1">${chk(on,k==='t'?`data-tdone="${esc(x.id)}"`:`data-act="mn.ok" data-id="${esc(x.id)}"`,x.title)}
    <button style="text-align:left;min-width:0;flex:1;min-height:36px" ${k==='t'?`data-tedit="${esc(x.id)}"`:`data-act="mn.edit" data-id="${esc(x.id)}"`}><div class="${on?'done-t':''}" style="font-weight:700">${esc(x.title)}</div>${s?`<div class="sub">${esc(s)}</div>`:''}</button></div>
    <div class="row">${k==='t'&&!on&&abre(3)&&window.recBoton?recBoton('t:'+x.id,x):''}${k==='t'&&!on&&abre(4)?`<button class="star ${x.top3?'on':''}" data-tstar="${esc(x.id)}" title="Top 3 de Hoy" aria-label="Top 3 de Hoy">★</button>`:''}${k==='t'&&!on&&abre(1)?`<span class="pill p-${esc(x.priority)}">${PR_LBL[x.priority]||''}</span>`:''}</div></div>`;
}
function vista(){
  const h=day(),nom=(S.settings.userName||'').trim().split(' ')[0],fecha=new Date().toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'});
  const T=[...S.tasks.map(x=>[x,'t']),...(S.minor||[]).map(x=>[x,'m'])],hecha=([x,k])=>k==='t'?x.status==='done':x.done;
  const pend=T.filter(x=>!hecha(x)),hoyL=pend.filter(([x])=>!x.due||x.due<=h).sort((a,b)=>(a[0].due||'9').localeCompare(b[0].due||'9')),viene=pend.filter(([x])=>x.due>h).sort((a,b)=>a[0].due.localeCompare(b[0].due)),hechas=T.filter(x=>hecha(x)&&(x[0].doneAt||'')===h);
  const p=P(),s=NIV[p.niv+1],dias=Object.keys(p.dias).length;
  let o=`<div class="card grid hero"><div class="row sp wrap"><div><h2 style="font-size:24px">Buen rumbo${nom?', '+esc(nom):' hoy'}</h2><div class="sub">${esc(fecha.charAt(0).toUpperCase()+fecha.slice(1))}</div></div><button class="btn" id="addTaskBtn">+ Nueva tarea</button></div></div>`;
  if(typeof esPro!=='function'||esPro())o+=window.finAvisos?finAvisos():'';
  o+=`<div class="card grid" id="pgLista"><div class="row sp"><b>Tus tareas de hoy</b>${hechas.length?`<span class="sub">${hechas.length} ${hechas.length===1?'hecha':'hechas'}</span>`:''}</div><div class="grid" style="gap:7px">${hoyL.concat(hechas).map(([x,k])=>fila(x,k)).join('')||'<div class="sub">Todavía no hay nada anotado para hoy.</div>'}</div>
    ${viene.length?`<details class="pg-v" ${UI.pgV?'open':''}><summary>Lo que viene <span class="sub">${viene.length}</span></summary><div class="grid" style="gap:7px;margin-top:8px">${viene.map(([x,k])=>fila(x,k)).join('')}</div></details>`:''}</div>`;
  const b={top3:abre(4),timeblock:abre(4),inbox:abre(4)||S.inbox.length>0,habits:abre(5)};
  if(abre(5)&&window.tarjetaCheckin)o=tarjetaCheckin()+o;
  if(Object.values(b).some(Boolean))o+=`<div class="g2">${hoyBase(b)}</div>`;
  /* solo se cuenta el próximo paso cuando ya se anotó algo */
  if(s&&p.guia){const fT=Math.max(0,s.n-p.n),fD=Math.max(0,s.d-dias),av=Math.min(1,(Math.min(1,p.n/s.n)+Math.min(1,dias/s.d))/2),q=[fT?`anotá ${fT} ${fT===1?'tarea':'tareas'} más`:'',fD?`seguí ${fD===1?'un día':fD+' días'} más`:''].filter(Boolean).join(' y ')||'se abre mañana';
    o+=`<div class="card grid pg-p"><div class="row sp"><b>Rumbo crece con vos</b><button class="caphelp" data-pg="todo">Ver todo ahora</button></div><div class="bar"><i style="width:${Math.round(av*100)}%"></i></div><div class="sub">Lo próximo: <b>${s.t.charAt(0).toLowerCase()+s.t.slice(1)}</b>. ${q.charAt(0).toUpperCase()+q.slice(1)}.</div></div>`}
  return `<div class="pg grid">${o}</div>`+(window.rumboLegal?rumboLegal():'');
}
const _vt=vToday;vToday=function(){return activo()&&!simple()&&nivel()<FIN?vista():_vt()};

/* ---------- ventana de la tarea: solo lo que ya se abrió ---------- */
const _tm=openTaskModal;openTaskModal=function(t=null){
  _tm(t);const s=document.querySelector('#modalRoot .sheet');if(!s||!s.querySelector('#mtT')||!activo()||simple()||nivel()>=FIN)return;
  const q=x=>s.querySelector(x),L=[[1,q('[data-bar=mtPr]')],[2,q('[data-bar=mtEn]')],[3,q('#mtB').closest('.tm-f')],[3,q('#mtRes')],[3,t&&t.rem?null:q('#mtRec')?.parentElement],[4,q('#mtTop').closest('label')],[6,q('.tm-m')]].filter(([k,e])=>e&&falta(k)).map(x=>x[1]);
  if(!L.length)return;L.forEach(e=>e.classList.add('pg-no'));
  const b=document.createElement('button');b.type='button';b.className='caphelp';b.textContent='Ver más opciones';b.dataset.pgMas='1';b.onclick=()=>{L.forEach(e=>e.classList.remove('pg-no'));b.remove()};
  q('#mtOk').parentElement.before(b);
};

/* ---------- Aldo señala: se ilumina una cosa y lo demás queda opaco ---------- */
let guia=null;
const cara=m=>`<span class="pg-a" aria-hidden="true">${window.rumboAldo(m||'radiante').replace('viewBox="-40 -92 80 100"','viewBox="-26 -80 52 52"')}</span>`;
function marcar(pasos,fin){
  cortar();const o=document.createElement('div');o.className='pg-g';
  o.innerHTML='<i class="cta" style="display:none"></i>'+'<div class="pg-o"></div>'.repeat(4)+`<div class="pg-r"></div><div class="pg-c" role="dialog" aria-label="Aldo te guía">${cara()}<div><p aria-live="polite"></p><div class="row pg-b"><button type="button" class="btn sm" data-g="ok"></button><button type="button" class="caphelp" data-g="no">Después</button></div></div></div>`;
  document.body.appendChild(o);const O=[...o.querySelectorAll('.pg-o')],R=o.querySelector('.pg-r'),C=o.querySelector('.pg-c'),B=o.querySelector('[data-g=ok]');
  let i=-1,visto=null,sin=0;guia={o,t:0};const yo=guia;
  const paso=()=>{i++;visto=null;sin=0;const p=pasos[i];if(!p){cortar();fin&&fin();return}
    if(p.antes)p.antes();C.querySelector('p').textContent=typeof p.t==='function'?p.t():p.t;B.hidden=!p.b;B.textContent=p.b||'';o.querySelector('[data-g=no]').hidden=i===pasos.length-1;C.classList.remove('entra');void C.offsetWidth;C.classList.add('entra');ver()};
  const sigue=()=>{const p=pasos[i];if(p.listo&&!p.listo()){const e=p.el();e&&e.focus&&e.focus();return}paso()};
  yo.sigue=sigue;
  function ver(){
    if(guia!==yo)return;const p=pasos[i];if(!p)return;
    if(p.espera&&p.espera())return paso();
    const e=p.el();if(!e||!e.isConnected||!e.getClientRects().length){if(++sin>25)dejar();O.forEach((x,k)=>Object.assign(x.style,k?{width:0,height:0}:{left:0,top:0,width:'100%',height:'100%'}));R.style.opacity=0;o.classList.add('sin');return}
    o.classList.remove('sin');
    sin=0;if(visto!==e){visto=e;e.scrollIntoView({block:'center'});if(p.foco)e.focus({preventScroll:true});else if(p.b)B.focus({preventScroll:true})}
    if(p.b)B.disabled=!!(p.listo&&!p.listo());
    const V=window.visualViewport,vt=V?V.offsetTop:0,vh=V?V.height:innerHeight,r=e.getBoundingClientRect(),m=8,x=Math.max(0,r.left-m),y=Math.max(0,r.top-m),w=Math.min(innerWidth,r.right+m)-x,h=Math.max(0,Math.min(innerHeight,r.bottom+m)-y),px=(z,a,b,c,d)=>Object.assign(z.style,{left:a+'px',top:b+'px',width:Math.max(0,c)+'px',height:Math.max(0,d)+'px'});
    px(O[0],0,0,innerWidth,y);px(O[1],0,y+h,innerWidth,innerHeight-y-h);px(O[2],0,y,x,h);px(O[3],x+w,y,innerWidth-x-w,h);px(R,x,y,w,h);R.style.opacity=1;
    const cw=C.offsetWidth,ch=C.offsetHeight,abajo=vt+vh-(y+h)-12,cx=Math.max(10,Math.min(innerWidth-cw-10,x+w/2-cw/2)),cy=abajo>=ch+10?y+h+12:y-vt>=ch+22?y-ch-12:vt+vh-ch-10;
    C.style.left=cx+'px';C.style.top=Math.max(vt+8,cy)+'px';
  }
  B.onclick=sigue;o.querySelector('[data-g=no]').onclick=dejar;
  yo.t=setInterval(ver,100);addEventListener('resize',ver);yo.ver=ver;paso();
}
function cortar(){if(!guia)return;clearInterval(guia.t);removeEventListener('resize',guia.ver);guia.o.remove();guia=null}
function dejar(){cortar();libre=-15;render()}
document.addEventListener('keydown',e=>{if(!guia)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dejar()}else if(e.key==='Enter'&&e.target.id==='mtT'){e.preventDefault();guia.sigue()}},true);

const $1=s=>document.querySelector(s),sinVentana=()=>!document.getElementById('modalRoot').children.length;
const abrir=()=>({el:()=>$1('#addTaskBtn'),t:'Tocá acá para agregar una tarea.',espera:()=>!!$1('#mtT')});
function primera(){
  if(UI.route!=='today')go('today');
  const n0=mias(),nueva=()=>mias()>n0;
  const fin=()=>{contar();render()};
  if(simple())return marcar([
    {el:()=>$1('#smIn'),foco:true,b:'Siguiente',t:'Escribí algo chico que tengas que hacer hoy. Por ejemplo: «Llamar a mamá».',listo:()=>!!$1('#smIn')?.value.trim()||nueva(),espera:nueva},
    {el:()=>$1('#smForm .btn'),t:'Ahora tocá «Anotar».',espera:nueva},
    {el:()=>$1('.sm-fila'),b:'¡Listo!',t:'¡Tu primera tarea! Cuando la termines, tocá el círculo. Vamos de a poco: lo primero es agarrar el hábito de anotar.'}],fin);
  const todo=nivel()>=FIN;
  marcar([abrir(),
    {el:()=>$1('#modalRoot .sheet h3'),b:'Dale',t:todo?'Acá se agrega una tarea. Vamos paso a paso, es cortito.':'Vamos de a poco. Al principio ves solo lo indispensable, así agarrás el hábito de anotar tareas. A medida que avances, esto se va completando.'},
    {el:()=>$1('#mtT'),foco:true,b:'Siguiente',t:'Escribí algo chico que tengas que hacer. Por ejemplo: «Llamar a mamá».',listo:()=>!!$1('#mtT')?.value.trim()},
    {el:()=>$1('#mtD')?.closest('.tm-f'),b:'Siguiente',t:'¿Para qué día es? Ya te puse hoy. Si es para otro día, cambialo acá.'},
    {el:()=>$1('#mtOk'),t:'Tocá «Guardar» y ya está.',espera:()=>nueva()&&sinVentana()},
    {el:()=>$1('#pgLista .card-in')||$1('#addTaskBtn'),b:'¡Listo!',t:()=>$1('#pgLista')?'¡Tu primera tarea! Cuando la termines, tocá el círculo.':'¡Tu primera tarea! La próxima ya la agregás sin mí.'}],fin);
}
const NUEVO={
  1:()=>[abrir(),{el:()=>$1('[data-bar=mtPr]'),b:'Entendido',t:'Nuevo: deslizá la barra según qué tan importante es. Verde puede esperar, rojo va primero.'}],
  2:()=>[abrir(),{el:()=>$1('[data-bar=mtEn]'),b:'Entendido',t:'Nuevo: marcá cuánta energía y enfoque te pide. Así elegís según cómo estés.'}],
  3:()=>[abrir(),{el:()=>$1('#mtB')?.closest('.tm-f'),b:'Siguiente',t:'Nuevo: ponele una hora y te reservo ese rato.'},{el:()=>$1('#mtRec'),b:'Entendido',t:'Y si no querés olvidarte, tocá acá y te aviso.'}],
  4:()=>[{el:()=>$1('[data-hb=top3]'),b:'Siguiente',t:'Nuevo: tu Top 3. Tocá la estrella de lo que sí o sí querés hacer hoy.'},{el:()=>$1('[data-hb=timeblock]'),b:'Entendido',t:'Y tu día por horas. Con «Foco» te concentrás en una sola tarea.'}],
  5:()=>[...(S.settings.modules.habits?[{el:()=>$1('[data-hb=habits]'),b:'Siguiente',t:'Nuevo: tus hábitos. Los marcás cada día y ves cómo venís.'}]:[]),{el:()=>$1('#view .pg>.card'),b:'Entendido',t:'Y el check-in: un minuto para contarme cómo estás, y te armo el día según eso.'}],
  6:()=>[abrir(),{el:()=>$1('.tm-m'),antes:()=>{const d=$1('.tm-m');if(d)d.open=false},b:'¡Genial!',t:'En «Más opciones» están el proyecto, la duración y el resto. Ya tenés Rumbo completo. ¡Buen camino!'}]
};
function novedad(){
  const k=P().niv;if(UI.route!=='today')go('today');
  marcar(NUEVO[k](),()=>{const p=P();if(p){p.visto=k;save();contar()}if(sinVentana())render()});
}

/* ---------- Aldo a la derecha: espera un rato y no se va hasta que se hace ---------- */
let libre=0,visto=false;
const toca=()=>activo()&&UI.route==='today'&&(!P().guia||(!simple()&&P().visto<P().niv));
const ocupado=()=>document.hidden||!!guia||!!$1('.ptd,.sheet')||(window.rumboOcupado&&rumboOcupado());
function globo(){
  let g=document.getElementById('pgAldo');
  const ok=toca()&&!ocupado()&&!S.settings.caminoPend&&!!(S.settings.nameAsked||S.settings.userName);
  if(!ok){if(g)g.remove();document.body.classList.remove('con-pg');if(!toca()||!g)libre=Math.min(libre,visto?7:0);return}
  if(++libre<10||g)return;visto=true;
  const uno=!P().guia;g=document.createElement('div');g.id='pgAldo';g.className='pg-al';g.setAttribute('role','status');
  g.innerHTML=`<div class="pg-t"><span>${uno?'¿Agregamos nuestra primera tarea?':esc(NIV[P().niv].a)}</span><button class="btn sm">${uno?'Vamos':'Ver'}</button></div>${cara()}`;
  g.querySelector('.btn').onclick=()=>{g.remove();document.body.classList.remove('con-pg');uno?primera():novedad()};
  document.body.appendChild(g);document.body.classList.add('con-pg');
}
setInterval(globo,1000);

/* ---------- enganches ---------- */
const _r=render;render=function(){contar();_r();if(!toca()){const g=document.getElementById('pgAldo');if(g){g.remove();document.body.classList.remove('con-pg')}}};
document.addEventListener('click',e=>{
  if(e.target.closest('[data-pg=todo]')){verTodo();return toast('Listo. Ya ves todo Rumbo.')}
  const b=e.target.closest('[data-pgon]');if(b){if(activo()){verTodo();if(P())P().on=false;save();render();toast('Ya ves todo Rumbo')}else{delete S.settings.prog;iniciar();go('today');toast('Listo. Empezamos de a poco.')}return}
  /* pasar del modo sencillo al profundo desde Ajustes es pedir más */
  if(e.target.closest('.aj [data-modo=profunda]')&&P()&&P().guia){P().niv=P().visto=FIN;P().on=false;save()}
},true);
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('pg-v'))UI.pgV=e.target.open},true);
const _vs=vSettings;vSettings=function(){return (simple()?'':`<div class="card row sp" style="margin-bottom:14px;gap:10px"><div><b>Empezar de a poco</b><div class="sub">${activo()?'Vas viendo las opciones de a una, a medida que usás Rumbo.':'Ves solo lo básico y las demás opciones se abren con los días. No borra nada.'}</div></div><button class="btn ghost sm" data-pgon>${activo()?'Ver todo':'Activar'}</button></div>`)+_vs()};
window.rumboProg={iniciar,falta,activo,contar};

const st=document.createElement('style');st.textContent=`.pg-no{display:none!important}.pg{gap:14px}.pg-v summary{cursor:pointer;font-weight:800;min-height:32px}
.pg-al{position:fixed;z-index:57;right:12px;bottom:calc(154px + env(safe-area-inset-bottom,0px));display:flex;align-items:flex-end;gap:6px;max-width:250px;animation:pgin .45s cubic-bezier(.2,1.3,.4,1)}
.pg-t{display:grid;gap:8px;justify-items:start;background:var(--card);color:var(--ink);border:1.5px solid #ff6a3d;border-radius:18px 18px 4px 18px;padding:11px 13px;font-weight:700;font-size:13.5px;line-height:1.3;box-shadow:0 8px 24px #0003}.pg-t .btn{min-height:40px;padding:8px 18px}
.pg-a{width:56px;height:56px;flex:none;border-radius:50%;background:radial-gradient(#fff7d6,#ffd9a0);border:2.5px solid #ff6a3d;overflow:hidden;display:block;box-shadow:0 6px 16px #0003}.pg-a{pointer-events:none;position:relative}.pg-a svg:last-child{width:100%;height:100%;display:block}
body.con-pg #view>.container{padding-bottom:210px}@keyframes pgin{from{opacity:0;transform:translateX(60px)}}
.pg-g{position:fixed;inset:0;z-index:150;pointer-events:none}.pg-o{position:fixed;pointer-events:auto}.pg-g.sin .pg-o:first-of-type{background:rgba(12,9,18,.74)}.pg-r{position:fixed;border-radius:16px;box-shadow:0 0 0 200vmax rgba(12,9,18,.74);pointer-events:none}.pg-r::after{content:'';position:absolute;inset:0;border-radius:inherit;box-shadow:0 0 0 3px #ff6a3d,0 0 0 9px #ff6a3d44;animation:pgr 1.4s ease-in-out infinite alternate}@keyframes pgr{to{box-shadow:0 0 0 3px #e8368f,0 0 0 13px #e8368f22}}
.pg-c{position:fixed;width:min(340px,calc(100vw - 20px));display:grid;grid-template-columns:56px minmax(0,1fr);gap:11px;align-items:start;background:var(--card);color:var(--ink);border-radius:20px;padding:14px;box-shadow:0 14px 40px #0007;pointer-events:auto}.pg-c.entra{animation:fi .25s}.pg-c p{margin:0 0 10px;font-weight:600;font-size:15px;line-height:1.4}.pg-b{gap:12px;flex-wrap:wrap}.pg-b .btn{min-height:42px;padding:9px 18px}.pg-b [hidden]{display:none!important}.pg-b .btn:disabled{opacity:.45}.pg-c .caphelp{min-height:40px}
@media (prefers-reduced-motion:reduce){.pg-al,.pg-r::after,.pg-c.entra{animation:none}}`;
document.head.appendChild(st);
render();
})();
