/* Empezar de a poco. Aldo pregunta una sola vez, a quien llega y a quien ya usa Rumbo, si le parece complicado:
   · «Sí»: ve solo lo indispensable y cada día se abre algo; al cuarto día están todas las funciones y a la semana, todas las opciones al agregar.
     Si anota muchas tareas, las funciones se le abren antes, de a una.
   · «No»: queda todo como está y le muestra lo principal.
   S.settings.prog = {on, desde, base, n, niv, visto, guia} · S.settings.progPreg = 'si' | 'no' */
(()=>{
/* prueba del administrador: reemplaza su progreso solo en este equipo, sin tocar el verdadero. {dia, ...prog} · dia 0 = apagado */
const PK='rumbo_prog_prueba';let prueba=null;try{prueba=JSON.parse(localStorage.getItem(PK))}catch(e){}
const enPrueba=()=>prueba&&(!window.rumboPlan||window.rumboPlan.admin)?prueba:null;
const guardar=()=>{if(enPrueba())try{localStorage.setItem(PK,JSON.stringify(prueba))}catch(e){}save()};
const P=()=>enPrueba()||S.settings.prog,activo=()=>!!(P()&&P().on),simple=()=>S.settings.modo==='simple';
const ej=x=>/^Ejemplo:/.test(x.title||x.name||''),mias=()=>[...(S.tasks||[]),...(S.minor||[])].filter(x=>!ej(x)).length;
/* d: día desde que empezó · n: tareas anotadas que lo adelantan · t: qué se abre · a: cómo lo cuenta Aldo */
const NIV=[
  null,
  {d:2,n:3,t:'la importancia de cada tarea',a:'¡Ya anotaste varias! ¿Sumamos algo nuevo?'},
  {d:2,n:6,t:'la energía que te pide y tu Top 3',a:'¡Volviste! ¿Te muestro lo nuevo de hoy?'},
  {d:3,n:10,t:'la hora, los avisos y tu día por horas',a:'Ya le agarraste la mano. ¿Vemos algo más?'},
  {d:4,n:15,t:'hábitos, check-in y el resto de Rumbo',a:'Ya tenés todas las funciones. ¿Las miramos?'},
  {d:7,t:'todas las opciones al agregar una tarea',a:'¡Una semana juntos! Se abrió lo último.'}
];
const FIN=NIV.length-1,TODO=4;   /* TODO: desde acá la pantalla Hoy ya es la completa */
const vaDia=()=>enPrueba()?.dia||Math.round((new Date(day()+'T12:00')-new Date(P().desde+'T12:00'))/864e5)+1;
const nivel=()=>activo()?P().niv:FIN,abre=k=>nivel()>=k;
/* las opciones todavía cerradas: solo cuentan en el modo profundo, el sencillo ya es mínimo */
const falta=k=>activo()&&!simple()&&!abre(k);

function iniciar(todo){
  if(enPrueba()||P()&&P().on)return;
  /* los ejemplos sobran: la primera tarea la agrega la persona */
  ['tasks','minor','habits'].forEach(k=>S[k]=(S[k]||[]).filter(x=>!ej(x)));
  S.settings.prog={on:true,desde:day(),base:mias(),n:0,niv:todo?FIN:0,visto:todo?FIN:0,guia:false};
  libre=0;guardar();
}
function verTodo(){const p=P();if(!p)return;p.niv=p.visto=FIN;p.on=!p.guia;guardar();render()}
function contar(){
  if(!activo())return;const p=P(),c=mias()-p.base;let cambio=false;
  if(c>p.n){p.n=c;cambio=true}
  if(!p.guia&&p.n&&!guia){p.guia=true;cambio=true}
  if(!guia){const d=vaDia();while(p.niv<FIN&&d>=NIV[p.niv+1].d){p.niv++;p.nv=p.n;p.antes=false;cambio=true}
    /* le agarró la mano: se adelanta una función, cuando ya vio la anterior y sumó al menos 3 tareas más */
    const s=NIV[p.niv+1];if(s&&s.n&&p.n>=s.n&&p.visto===p.niv&&p.n-(p.nv||0)>=3){p.niv++;p.nv=p.n;p.antes=true;cambio=true}}
  if(p.guia&&p.niv===FIN&&p.visto===FIN){p.on=false;cambio=true}
  if(cambio)guardar();
}

/* ---------- pantalla Hoy ---------- */
const chk=(on,at,t)=>`<button class="chk ${on?'on':''}" ${at} aria-label="${on?'Marcar como pendiente':'Completar'}: ${esc(t)}">${on?'✓':''}</button>`;
function fila(x,k){
  const h=day(),on=k==='t'?x.status==='done':x.done,f=x.due&&x.due!==h?(x.due<h?'Quedó de antes':window.recDia?recDia(x.due):x.due):'',s=[f,(k==='t'?x.timeBlock:x.hora)||''].filter(Boolean).join(' · ');
  return `<div class="card-in row sp" data-pg-id="${esc(x.id)}"><div class="row" style="min-width:0;flex:1">${chk(on,k==='t'?`data-tdone="${esc(x.id)}"`:`data-act="mn.ok" data-id="${esc(x.id)}"`,x.title)}
    <button style="text-align:left;min-width:0;flex:1;min-height:36px" ${k==='t'?`data-tedit="${esc(x.id)}"`:`data-act="mn.edit" data-id="${esc(x.id)}"`}><div class="${on?'done-t':''}" style="font-weight:700">${esc(x.title)}</div>${s?`<div class="sub">${esc(s)}</div>`:''}</button></div>
    <div class="row">${k==='t'&&!on&&abre(3)&&window.recBoton?recBoton('t:'+x.id,x):''}${k==='t'&&!on&&abre(2)?`<button class="star ${x.top3?'on':''}" data-tstar="${esc(x.id)}" title="Top 3 de Hoy" aria-label="Top 3 de Hoy">★</button>`:''}${k==='t'&&!on&&abre(1)?`<span class="pill p-${esc(x.priority)}">${PR_LBL[x.priority]||''}</span>`:''}</div></div>`;
}
function vista(){
  const h=day(),nom=(S.settings.userName||'').trim().split(' ')[0],fecha=new Date().toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'});
  const T=[...S.tasks.map(x=>[x,'t']),...(S.minor||[]).map(x=>[x,'m'])],hecha=([x,k])=>k==='t'?x.status==='done':x.done;
  const pend=T.filter(x=>!hecha(x)),hoyL=pend.filter(([x])=>!x.due||x.due<=h).sort((a,b)=>(a[0].due||'9').localeCompare(b[0].due||'9')),viene=pend.filter(([x])=>x.due>h).sort((a,b)=>a[0].due.localeCompare(b[0].due)),hechas=T.filter(x=>hecha(x)&&(x[0].doneAt||'')===h);
  const p=P(),s=NIV[p.niv+1],d=vaDia();
  let o=`<div class="card grid hero"><div class="row sp wrap"><div><h2 style="font-size:24px">Buen rumbo${nom?', '+esc(nom):' hoy'}</h2><div class="sub">${esc(fecha.charAt(0).toUpperCase()+fecha.slice(1))}</div></div><button class="btn" id="addTaskBtn">+ Nueva tarea</button></div></div>`;
  if(typeof esPro!=='function'||esPro())o+=window.finAvisos?finAvisos():'';
  o+=crmHoy();
  o+=`<div class="card grid" id="pgLista"><div class="row sp"><b>Tus tareas de hoy</b>${hechas.length?`<span class="sub">${hechas.length} ${hechas.length===1?'hecha':'hechas'}</span>`:''}</div><div class="grid" style="gap:7px">${hoyL.concat(hechas).map(([x,k])=>fila(x,k)).join('')||'<div class="sub">Todavía no hay nada anotado para hoy.</div>'}</div>
    ${viene.length?`<details class="pg-v" ${UI.pgV?'open':''}><summary>Lo que viene <span class="sub">${viene.length}</span></summary><div class="grid" style="gap:7px;margin-top:8px">${viene.map(([x,k])=>fila(x,k)).join('')}</div></details>`:''}</div>`;
  const b={top3:abre(2),timeblock:abre(3),inbox:S.inbox.length>0,habits:false};
  if(Object.values(b).some(Boolean))o+=`<div class="g2">${hoyBase(b)}</div>`;
  /* solo se cuenta el próximo paso cuando ya se anotó algo */
  if(s&&p.guia){const f=s.d-d,m=Math.max(s.n-p.n,3-(p.n-(p.nv||0)),1),q=`${f===1?'Se abre mañana':`Se abre en ${f} días`}, o antes si anotás ${m} ${m===1?'tarea':'tareas'} más.`;
    o+=`<div class="card grid pg-p"><div class="row sp"><b>Día ${d} de 4</b><button class="caphelp" data-pg="todo">Ver todo ahora</button></div><div class="bar"><i style="width:${Math.min(100,Math.max(d,p.niv)*25)}%"></i></div><div class="sub">Lo próximo: <b>${s.t}</b>. ${q}</div></div>`}
  return `<div class="pg grid">${o}</div>`+(window.rumboLegal?rumboLegal():'');
}
const _vt=vToday;vToday=function(){return activo()&&!simple()&&nivel()<TODO?vista():_vt()};

/* ---------- ventana de la tarea: solo lo que ya se abrió ---------- */
const _tm=openTaskModal;openTaskModal=function(t=null){
  _tm(t);const s=document.querySelector('#modalRoot .sheet');if(!s||!s.querySelector('#mtT')||!activo()||simple()||nivel()>=FIN)return;
  const q=x=>s.querySelector(x),L=[[1,q('[data-bar=mtPr]')],[2,q('[data-bar=mtEn]')],[3,q('#mtB').closest('.tm-f')],[3,q('#mtRes')],[3,t&&t.rem?null:q('#mtRec')?.parentElement],[2,q('#mtTop').closest('label')],[5,q('.tm-m')]].filter(([k,e])=>e&&falta(k)).map(x=>x[1]);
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
    const e=p.el();if(p.opc&&!(e&&e.getClientRects().length)&&++sin>3)return paso();
    if(!e||!e.isConnected||!e.getClientRects().length){if(++sin>25)dejar();O.forEach((x,k)=>Object.assign(x.style,k?{width:0,height:0}:{left:0,top:0,width:'100%',height:'100%'}));R.style.opacity=0;o.classList.add('sin');return}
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
    {el:()=>$1('#modalRoot .sheet h3'),b:'Dale',t:todo?'Acá se agrega una tarea. Vamos paso a paso, es cortito.':'Vamos de a poco. Al principio ves solo lo indispensable, así agarrás el hábito de anotar tareas. Después de los 7 días vas a tener todo para detallarlas bien, y lo vas a ir aprendiendo de a poco.'},
    {el:()=>$1('#mtT'),foco:true,b:'Siguiente',t:'Escribí algo chico que tengas que hacer. Por ejemplo: «Llamar a mamá».',listo:()=>!!$1('#mtT')?.value.trim()},
    {el:()=>$1('#mtD')?.closest('.tm-f'),b:'Siguiente',t:'¿Para qué día es? Ya te puse hoy. Si es para otro día, cambialo acá.'},
    {el:()=>$1('#mtOk'),t:'Tocá «Guardar» y ya está.',espera:()=>nueva()&&sinVentana()},
    {el:()=>{const e=$1(`[data-pg-id="${S.tasks[0]?.id}"]`);return e&&e.getClientRects().length?e:$1('#addTaskBtn')},b:'¡Listo!',t:()=>$1('#pgLista')?'¡Bien! Ya quedó anotada. Cuando la termines, tocá el círculo.':'¡Bien! Ya quedó anotada. La próxima la agregás sin mí.'}],fin);
}
/* h: en la pantalla Hoy · v: en la ventana de la tarea */
const NUEVO={
  1:{v:[{el:()=>$1('[data-bar=mtPr]'),t:'Nuevo: deslizá la barra según qué tan importante es. Verde puede esperar, rojo va primero.'}]},
  2:{h:[{el:()=>$1('[data-hb=top3]'),opc:1,t:'Nuevo: tu Top 3. Tocá la estrella de lo que sí o sí querés hacer hoy.'}],v:[{el:()=>$1('[data-bar=mtEn]'),t:'Nuevo: marcá cuánta energía y enfoque te pide. Así elegís según cómo estés.'}]},
  3:{h:[{el:()=>$1('[data-hb=timeblock]'),opc:1,t:'Nuevo: tu día por horas. Con «Foco» te concentrás en una sola tarea.'}],v:[{el:()=>$1('#mtB')?.closest('.tm-f'),t:'Ponele una hora a la tarea y te reservo ese rato.'},{el:()=>$1('#mtRec'),t:'Y si no querés olvidarte, tocá acá y te aviso.'}]},
  4:{h:[{el:()=>$1('[data-hb=habits]'),opc:1,t:'Nuevo: tus hábitos. Los marcás cada día y ves cómo venís.'},{el:()=>$1('#cOpen')?.closest('.card'),opc:1,t:'El check-in: un minuto para contarme cómo estás, y te armo el día según eso.'},{el:()=>$1('#addTaskBtn'),t:'Ya tenés todas las funciones. A los 7 días de haber empezado se suma lo último para detallar bien tus tareas.'}]},
  5:{v:[{el:()=>$1('.tm-m'),t:'En «Más opciones» están el proyecto, la duración y el resto. Ya tenés Rumbo completo. ¡Buen camino!'}]}
};
const conBoton=L=>L.map((p,i)=>p.espera?p:{b:i===L.length-1?'Entendido':'Siguiente',...p});
function novedad(){
  const p=P(),K=[];for(let k=p.visto+1;k<=p.niv;k++)K.push(k);if(UI.route!=='today')go('today');
  const fin=()=>{const q=P();if(q){q.visto=K[K.length-1];q.nv=q.n;guardar();contar()}if(sinVentana())render()};
  /* si faltó varios días, se lo cuenta de una vez en lugar de un recorrido largo */
  if(K.length>2)return charla('Se abrieron cosas nuevas',['Ya podés usar '+K.map(k=>NIV[k].t).join('; ')+'.','Las vas a encontrar en Hoy y al agregar una tarea.'],[['Genial',fin]]);
  const h=K.flatMap(k=>NUEVO[k].h||[]),v=K.flatMap(k=>NUEVO[k].v||[]);
  marcar(conBoton([...h,...(v.length?[abrir(),...v]:[])]),fin);
}

/* ---------- la pregunta ---------- */
let dialogo=null;
function charla(titulo,parrafos,botones,alSalir){
  if(dialogo)dialogo.remove();const o=dialogo=document.createElement('div');o.className='pg-d';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','pgDT');
  o.innerHTML=`<i class="cta" style="display:none"></i><div class="pg-dw" tabindex="-1">${cara()}<h2 id="pgDT">${esc(titulo)}</h2>${parrafos.map(t=>`<p>${esc(t)}</p>`).join('')}<div class="pg-db">${botones.map((b,i)=>`<button type="button" class="btn ${i?'ghost':'alt'}" data-i="${i}">${esc(b[0])}</button>`).join('')}</div></div>`;
  const salir=()=>{o.remove();dialogo=null;libre=0};
  o.onclick=e=>{const b=e.target.closest('[data-i]');if(b){salir();botones[+b.dataset.i][1]()}};
  o.onkeydown=e=>{if(e.key==='Escape'){salir();alSalir&&alSalir()}if(e.key==='Tab'){const F=[...o.querySelectorAll('button')],i=F.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===F.length-1){e.preventDefault();F[e.shiftKey?F.length-1:0].focus()}}};
  document.body.appendChild(o);o.querySelector('.pg-dw').focus({preventScroll:true});
}
function activar(){
  S.settings.progPreg='si';delete S.settings.prog;iniciar();if(UI.route!=='today')go('today');else render();
  const hay=P().base>0;
  charla('Listo, activé el modo de a poco',['Hoy ves solo lo indispensable y cada día se abre algo más. En 4 días tenés todas las funciones, y si anotás seguido se abren antes.','Te va a servir para agarrar primero el hábito de anotar, sin marearte. Después de los 7 días ya vas a tener todo para detallar bien cada tarea, y lo vas a ir aprendiendo de a poco.'+(hay?' Lo que ya cargaste sigue guardado.':'')],[[hay?'Agregar una tarea':'Agregar mi primera tarea',primera],['Después',()=>{}]]);
}
const recorrido=()=>conBoton([
  {el:()=>$1('#addTaskBtn'),t:'Acá agregás una tarea: qué es, qué tan importante es y cuánta energía te pide.'},
  {el:()=>$1('#view [data-hb=top3]'),opc:1,t:'Tus tres cosas del día. Tocá la estrella de una tarea y queda acá.'},
  {el:()=>$1('#quickBtn'),opc:1,t:'Este botón es para anotar al vuelo: un gasto, una venta, una idea o una tarea.'},
  {el:()=>$1('#tutBtn'),opc:1,t:'Y acá tenés un video corto que explica la pantalla en la que estás.'}]);
function dejarAsi(){
  S.settings.progPreg='no';guardar();
  const despues=()=>{if(!mias())iniciar(true);render()};   /* si todavía no anotó nada, Aldo le ofrece la primera tarea */
  charla('Genial, queda todo como está',['Igual te muestro lo principal, es cortito. Si más adelante querés ir de a poco, lo activás en Datos y Ajustes.'],[['Mostrame',()=>marcar(recorrido(),despues)],['No hace falta',despues]],despues);
}
let luego=false;   /* cerró la pregunta sin contestar: se vuelve a hacer la próxima vez que abra */
const preguntar=()=>charla('¿Te parece complicado al comienzo?',['Si es así, te ayudo: empezamos con lo básico y vamos sumando de a poco.'],[['Sí, un poco',activar],['No, estoy bien',dejarAsi]],()=>{luego=true});
/* falta hacer la pregunta (el modo sencillo ya es mínimo) */
const pregunta=()=>!luego&&!simple()&&!P()&&!S.settings.progPreg;

/* ---------- Aldo a la derecha: espera un rato y no se va hasta que se hace ---------- */
let libre=0,visto=false;
const toca=()=>pregunta()&&UI.route==='today'||activo()&&UI.route==='today'&&(!P().guia||(!simple()&&P().visto<P().niv));
const ocupado=()=>document.hidden||!!guia||!!dialogo||window.rumboVuelta||!!$1('.ptd,.sheet')||(window.rumboOcupado&&rumboOcupado());
function globo(){
  let g=document.getElementById('pgAldo');
  const ok=toca()&&!ocupado()&&!S.settings.caminoPend&&!!(S.settings.nameAsked||S.settings.userName);
  if(!ok){if(g)g.remove();document.body.classList.remove('con-pg');if(!toca()||!g)libre=Math.min(libre,visto?5:0);return}
  if(++libre<8||g)return;visto=true;
  if(pregunta())return preguntar();
  const uno=!P().guia;g=document.createElement('div');g.id='pgAldo';g.className='pg-al';g.setAttribute('role','status');
  g.innerHTML=`<div class="pg-t"><span>${uno?(P().base?'¿Agregamos una tarea juntos?':'¿Agregamos nuestra primera tarea?'):esc(P().antes&&P().niv>1?'¡Le agarraste la mano! Te abro algo antes de tiempo.':NIV[P().niv].a)}</span><button class="btn sm">${uno?'Vamos':'Ver'}</button></div>${cara()}`;
  g.querySelector('.btn').onclick=()=>{g.remove();document.body.classList.remove('con-pg');uno?primera():novedad()};
  document.body.appendChild(g);document.body.classList.add('con-pg');
}
setInterval(globo,1000);

/* ---------- enganches ---------- */
const _r=render;render=function(){contar();_r();if(!toca()){const g=document.getElementById('pgAldo');if(g){g.remove();document.body.classList.remove('con-pg')}}};
document.addEventListener('click',e=>{
  if(e.target.closest('[data-pg=todo]')){verTodo();return toast('Listo. Ya ves todo Rumbo.')}
  const b=e.target.closest('[data-pgon]');if(b){if(activo()){verTodo();if(P())P().on=false;guardar();render();toast('Ya ves todo Rumbo')}else activar();return}
  /* pasar del modo sencillo al profundo desde Ajustes es pedir más */
  if(e.target.closest('.aj [data-modo=profunda]')&&P()&&P().guia){P().niv=P().visto=FIN;P().on=false;guardar()}
},true);
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('pg-v'))UI[e.target.dataset.hechas!=null?'hechasV':'pgV']=e.target.open},true);
/* ---------- lo que maneja el administrador (la tarjeta la arma planes.js) ---------- */
const DIA_T=['','Solo título y día. Aldo ofrece agregar la primera tarea.','Se abren la importancia, la energía y el Top 3.','Se abren la hora, los avisos y el día por horas.','Ya están todas las funciones; agregar una tarea sigue más simple.','Igual que el día 4.','Igual que el día 4.','Todo completo, con «Más opciones» al agregar.'];
const pintaDia=d=>`--bc:#ff6a3d;--bp:${(d-1)/6}`;
function probar(dia){
  cortar();const g=document.getElementById('pgAldo');if(g)g.remove();document.body.classList.remove('con-pg');
  if(dia===null){prueba=null;try{localStorage.removeItem(PK)}catch(e){}}
  else{let niv=0;while(dia&&niv<FIN&&NIV[niv+1].d<=dia)niv++;let visto=niv;while(visto&&NIV[visto].d===dia)visto--;   /* lo de ese día queda como novedad, para que Aldo lo muestre */
    prueba={dia,on:dia>0,desde:day(),base:mias(),n:0,nv:0,niv,visto,guia:dia>1}}
  libre=0;luego=false;guardar();render();
}
function admin(){
  const p=enPrueba(),on=p?p.dia>0:activo(),d=on?Math.min(7,Math.max(1,vaDia())):1;
  return `<div class="card-in grid" style="gap:8px" id="pgAdm"><label class="fl ck"><input type="checkbox" id="pgAdmOn" ${on?'checked':''} ${simple()?'disabled':''}> Modo progresivo activado para mí</label>
    ${simple()?'<div class="sub">Estás en el modo sencillo, que ya muestra lo mínimo. Pasá al profundo para probarlo.</div>':`${on?`<div class="bar3" id="pgAdmB" style="${pintaDia(d)}"><b>Día <span>${d}</span> de 7</b><input type="range" id="pgAdmD" min="1" max="7" step="1" value="${d}" aria-label="Día del progreso" aria-valuetext="Día ${d}"><div class="sub">${DIA_T[d]}</div></div><button class="btn sm" data-pgver style="justify-self:start">Ver cómo queda Hoy</button>`:''}
    <div class="sub">${p?'Estás probando: se queda en lo que elegís y vale solo en este equipo. Tu progreso real y los demás usuarios no cambian.':'Solo para vos y en este equipo. No cambia nada a los demás usuarios.'}</div>${p?'<button class="caphelp" data-pgreal style="justify-self:start">Dejar de probar</button>':''}`}</div>`;
}
document.addEventListener('input',e=>{if(e.target.id!=='pgAdmD')return;const d=+e.target.value,b=e.target.closest('.bar3');b.style.cssText=pintaDia(d);b.querySelector('b span').textContent=d;b.querySelector('.sub').textContent=DIA_T[d];e.target.setAttribute('aria-valuetext','Día '+d)});
document.addEventListener('change',e=>{const i=e.target.id;if(i!=='pgAdmD'&&i!=='pgAdmOn')return;
  if(i==='pgAdmD')probar(+e.target.value);else probar(e.target.checked?1:0);
  const f=document.getElementById(i);if(f)f.focus({preventScroll:true})});
document.addEventListener('click',e=>{if(e.target.closest('[data-pgreal]')){probar(null);toast('Volviste a tu progreso real')}else if(e.target.closest('[data-pgver]')){if(!enPrueba())probar(Math.min(7,Math.max(1,vaDia())));go('today')}});
const _vs=vSettings;vSettings=function(){return (simple()||enPrueba()?'':`<div class="card row sp" style="margin-bottom:14px;gap:10px"><div><b>Empezar de a poco</b><div class="sub">${activo()?'Vas viendo las opciones de a una, un poco más cada día.':'Ves solo lo básico y cada día se abre algo más. En una semana está todo. No borra nada.'}</div></div><button class="btn ghost sm" data-pgon>${activo()?'Ver todo':'Activar'}</button></div>`)+_vs()};
/* las demás ventanas automáticas (check-in, tareas menores, cierre del mes) esperan a la pregunta y a que se abra todo */
window.rumboProg={admin,iniciar,falta,activo,contar,espera:()=>pregunta()||falta(TODO)||!!enPrueba()&&UI.route==='settings'};

const st=document.createElement('style');st.textContent=`.pg-no{display:none!important}.pg{gap:14px}.pg-v summary{cursor:pointer;font-weight:800;min-height:32px}
.pg-al{position:fixed;z-index:57;right:12px;bottom:calc(154px + env(safe-area-inset-bottom,0px));display:flex;align-items:flex-end;gap:6px;max-width:250px;animation:pgin .45s cubic-bezier(.2,1.3,.4,1)}
.pg-t{display:grid;gap:8px;justify-items:start;background:var(--card);color:var(--ink);border:1.5px solid #ff6a3d;border-radius:18px 18px 4px 18px;padding:11px 13px;font-weight:700;font-size:13.5px;line-height:1.3;box-shadow:0 8px 24px #0003}.pg-t .btn{min-height:40px;padding:8px 18px}
.pg-a{width:56px;height:56px;flex:none;border-radius:50%;background:radial-gradient(#fff7d6,#ffd9a0);border:2.5px solid #ff6a3d;overflow:hidden;display:block;box-shadow:0 6px 16px #0003}.pg-a{pointer-events:none;position:relative}.pg-a svg:last-child{width:100%;height:100%;display:block}
body.con-pg #view>.container{padding-bottom:210px}@keyframes pgin{from{opacity:0;transform:translateX(60px)}}
.pg-g{position:fixed;inset:0;z-index:150;pointer-events:none}.pg-o{position:fixed;pointer-events:auto}.pg-g.sin .pg-o:first-of-type{background:rgba(12,9,18,.74)}.pg-r{position:fixed;border-radius:16px;box-shadow:0 0 0 200vmax rgba(12,9,18,.74);pointer-events:none}.pg-r::after{content:'';position:absolute;inset:0;border-radius:inherit;box-shadow:0 0 0 3px #ff6a3d,0 0 0 9px #ff6a3d44;animation:pgr 1.4s ease-in-out infinite alternate}@keyframes pgr{to{box-shadow:0 0 0 3px #e8368f,0 0 0 13px #e8368f22}}
.pg-c{position:fixed;width:min(340px,calc(100vw - 20px));display:grid;grid-template-columns:56px minmax(0,1fr);gap:11px;align-items:start;background:var(--card);color:var(--ink);border-radius:20px;padding:14px;box-shadow:0 14px 40px #0007;pointer-events:auto}.pg-c.entra{animation:fi .25s}.pg-c p{margin:0 0 10px;font-weight:600;font-size:15px;line-height:1.4}.pg-b{gap:12px;flex-wrap:wrap}.pg-b .btn{min-height:42px;padding:9px 18px}.pg-b [hidden]{display:none!important}.pg-b .btn:disabled{opacity:.45}.pg-c .caphelp{min-height:40px}
.pg-d{position:fixed;inset:0;z-index:140;background:rgba(12,9,18,.6);display:grid;place-items:center;padding:18px;animation:fi .2s}.pg-dw{width:100%;max-width:400px;max-height:calc(100dvh - 36px);overflow:auto;background:var(--card);color:var(--ink);border-radius:28px;padding:24px 20px 20px;display:grid;gap:12px;justify-items:center;text-align:center;box-shadow:0 24px 70px #0006;outline:0}.pg-dw .pg-a{width:88px;height:88px}.pg-dw h2{margin:0;font-size:22px;line-height:1.2;text-wrap:balance}.pg-dw p{margin:0;text-wrap:balance;color:var(--mut);font-size:15px;line-height:1.45}.pg-db{display:grid;gap:8px;width:100%;margin-top:4px}.pg-db .btn{min-height:48px;justify-content:center}
@media (max-height:640px){.pg-d{padding:10px 14px}.pg-dw{max-height:calc(100dvh - 20px);padding:16px 16px 14px;gap:9px}.pg-dw .pg-a{width:60px;height:60px}.pg-dw h2{font-size:20px}.pg-dw p{font-size:14px;line-height:1.4}}
@media (prefers-reduced-motion:reduce){.pg-d{animation:none}.pg-al,.pg-r::after,.pg-c.entra{animation:none}}`;
document.head.appendChild(st);
render();
})();
