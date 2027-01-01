/* Rumbo IA: chat con especialistas que conoce tus datos y propone cosas para sumar a Rumbo.
   Aparece solo si el servidor la tiene encendida (secreto RUMBO_IA). El conocimiento vive en supabase/functions/ai.
   Nada se agrega solo: cada propuesta es una tarjeta y la persona decide. */
(()=>{
const {T,addD,DT,dl,cap1}=window.RB;
const ico=(d,n=22)=>`<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={brujula:'<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',reloj:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',hoja:'<path d="M5 19c0-9 5-14 15-14 0 10-5 15-13 14M5 19c2-5 5-8 9-9"/>',plata:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 15h2"/>',claqueta:'<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3.500 9L20 4.500M8 8l2-3M13 6.500l2-3"/>',ruta:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.500 3.500 0 000-7H9a3.500 3.500 0 010-7h7"/>',enviar:'<path d="M12 19V5M6 11l6-6 6 6"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',lista:'<path d="M4 6h16M4 12h16M4 18h10"/>',mas:'<path d="M12 5v14M5 12h14"/>',persona:'<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',basura:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'};
const ESP=[
  {id:'tiempo',n:'Tiempo',d:'Priorizar, planificar y llegar',i:'reloj',e:['Tengo demasiadas cosas para hoy','Armame la semana que viene','Vengo postergando algo importante']},
  {id:'habitos',n:'Hábitos',d:'Diseñarlos para que duren',i:'hoja',e:['Quiero sumar un hábito y que dure','¿Qué hábito me conviene soltar?','Dejé todo, ¿cómo vuelvo?']},
  {id:'dinero',n:'Dinero',d:'Lo tuyo y lo de tu emprendimiento',i:'plata',e:['¿Cómo pongo precio a lo que vendo?','Quiero salir de una deuda','Revisá cómo vengo este mes']},
  {id:'contenido',n:'Contenido',d:'Ideas, ganchos y guiones',i:'claqueta',e:['Dame 3 ideas con gancho para mi negocio','Escribime un guion de 30 segundos','¿Qué publico esta semana?']},
  {id:'rutina',n:'Tu rutina',d:'Un proyecto de 4 semanas, con guía',i:'ruta',e:[]}
];
const GUIA={id:'guia',n:'Rumbo IA',i:'brujula',e:['¿Por dónde empiezo hoy?','¿Qué estoy descuidando?','Ayudame a cerrar el día']};
const esp=id=>ESP.find(x=>x.id===id)||GUIA;
const num=v=>Number(v)||0,hora=()=>new Date().toTimeString().slice(0,5),F=/^\d{4}-\d\d-\d\d$/;
/* ================= Lo que sabe de la persona =================
   Se aprende charlando o con «Conozcámonos». Se ve, se corrige y se borra desde la app. Los temas son los mismos que en el servidor. */
const TEMA={oficio:'A qué te dedicás',horarios:'Tus horarios',ritmo:'Cómo rendís',gustos:'Lo que disfrutás',trabas:'Lo que te frena',metas:'Lo que querés lograr',trato:'Cómo te hablo',otro:'Otras cosas'};
const esTema=k=>Object.prototype.hasOwnProperty.call(TEMA,k);
const MAXK=40,DELICADO=/\b(pareja|novi[oa]|marido|espos[oa]|ex|suegr[oa]|jef[ea])\b|diagnos|depresi|ansiedad|psiqui|medicaci|pastilla|embaraz|enferm|contrasena|password|\bclave\b|\bdeb[eo]\b|deuda|\$|\b\d+ ?mil\b|\d{5,}|@/;
function recordar(k,t,id){
  const a=IA();t=cap1(String(t||'').replace(/\s+/g,' ').trim().slice(0,160));if(!esTema(k)||t.length<4)return'';
  const x=id&&a.mem.find(m=>m.id===id);if(x){x.k=k;x.t=t;x.d=T();return x.id}
  if(a.mem.some(m=>nz(m.t)===nz(t)))return'';
  const n={id:id&&id.startsWith('p-')?id:uid(),k,t,d:T()};a.mem.push(n);
  while(a.mem.length>MAXK)a.mem.splice(Math.max(0,a.mem.findIndex(m=>!m.id.startsWith('p-'))),1);return n.id}
/* lo delicado no se guarda aunque la IA lo proponga, y lo que se pidió olvidar no vuelve */
function aprender(L,dicho){
  const a=IA();if(a.memo===false||CRISIS.test(nz(dicho)))return[];
  return(Array.isArray(L)?L:[]).slice(0,2).map(x=>{const t=x&&typeof x.texto==='string'?x.texto:'';if(!t||DELICADO.test(nz(t))||(a.olv||[]).includes(nz(t).trim()))return'';return recordar(x.tipo,t,a.mem.some(m=>m.id===x.reemplaza)?x.reemplaza:'')}).filter(Boolean)}
function olvidar(id){const a=IA(),x=a.mem.find(m=>m.id===id);if(!x)return;a.olv=[...(Array.isArray(a.olv)?a.olv:[]),nz(x.t).trim()].slice(-30);a.mem=a.mem.filter(m=>m.id!==id)}
const visible=()=>!!(window.rumboChat&&rumboChat.on());
const IA=()=>{const a=S.ia=S.ia&&typeof S.ia==='object'?S.ia:{};a.chats=(Array.isArray(a.chats)?a.chats:[]).filter(c=>c&&c.id&&Array.isArray(c.m));a.mem=(Array.isArray(a.mem)?a.mem:[]).filter(x=>x&&x.id&&typeof x.t==='string'&&esTema(x.k));return a};
const actual=()=>IA().chats.find(c=>c.id===UI.iaC);
let pensando='',rec=null;   /* id del chat que espera respuesta */

/* ================= Lo que se le cuenta (si la persona quiere) ================= */
/* nunca van: clientes, conceptos de los gastos, notas ni documentos */
/* lo pendiente, esté donde esté: el modo sencillo guarda sus cosas en «minor» */
const pend=()=>[...(S.tasks||[]).filter(t=>t.status!=='done').map(o=>['tasks',o]),...(S.minor||[]).filter(m=>!m.done).map(o=>['minor',o])];
let REFS={};   /* T1, H1… → de qué se habla. Se arma con cada mensaje */
function datos(e){
  REFS={};let nT=0,nH=0;const ref=(k,o,l)=>{const r=l+(l==='T'?++nT:++nH);REFS[r]=[k,o.id];return r};
  const h=T(),d={},hace=n=>addD(h,-n+1),va=(...x)=>e==='guia'||x.includes(e);
  const L=(S.tasks||[]),P=pend(),ab=P.filter(([,t])=>!t.luego),de=([k,t])=>({k,o:t,due:t.due||'',top:t.top3||t.star,min:num(t.estMin)}),hoy=ab.map(de).filter(t=>t.due&&t.due<=h),hechas=n=>L.filter(t=>t.status==='done'&&t.doneAt>=hace(n)).length+(S.minor||[]).filter(m=>m.done&&m.doneAt>=hace(n)).length;
  const fila=x=>{const t=x.o;return{id:ref(x.k,t,'T'),t:String(t.title).slice(0,80),min:x.min||undefined,prioridad:t.priority,vence:x.due||undefined,hora:t.timeBlock||t.hora||undefined}};
  if(va('tiempo','rutina','habitos'))d.tareas={abiertas:ab.length,minutos_estimados_para_hoy:hoy.reduce((a,t)=>a+t.min,0)||undefined,atrasadas:hoy.filter(t=>t.due<h).length,hechas_ultimos_7_dias:hechas(7),hechas_ultimos_28_dias:hechas(28),
    para_hoy_o_antes:hoy.sort((a,b)=>(b.top?1:0)-(a.top?1:0)).slice(0,18).map(fila),proximos_7_dias:va('tiempo','rutina')?ab.map(de).filter(t=>t.due>h&&t.due<=addD(h,7)).slice(0,14).map(fila):undefined,sin_fecha:va('tiempo')?ab.map(de).filter(t=>!t.due).slice(0,8).map(fila):undefined,para_algun_dia:P.length-ab.length||undefined};
  if(va('tiempo','habitos','rutina'))d.habitos=(S.habits||[]).slice(0,15).map(x=>({id:ref('habits',x,'H'),n:String(x.name).slice(0,60),tipo:x.type==='evitar'?'evitar':undefined,meta_por_semana:x.freq==='diario'?7:x.freq==='dias'?(x.days||[]).length:num(x.targetPerWeek)||undefined,hechos_ultimos_7_dias:(x.checks||[]).filter(c=>c>=hace(7)).length,hechos_ultimos_28_dias:(x.checks||[]).filter(c=>c>=hace(28)).length,hora:x.time||undefined,pausado:x.paused||undefined}));
  const c=S.coach&&S.coach.log&&S.coach.log[h];if(c&&va('tiempo','habitos','rutina'))d.como_esta_hoy={energia_0_a_100:c.score,horas_de_sueno:c.sleepH,animo_1_a_5:c.mood};
  if(va('dinero')){
    const mes=h.slice(0,7),ant=addD(mes+'-01',-1).slice(0,7),sum=(m,sc)=>{const r={entra:0,sale:0},cat={};(S.finance||[]).filter(f=>f.status==='pagado'&&String(f.date).startsWith(m)&&(f.scope||'biz')===sc&&f.kind!=='transfer').forEach(f=>{const a=num(f.amount);if(f.type==='ingreso')r.entra+=a;else{r.sale+=a;cat[f.category||'Otros']=(cat[f.category||'Otros']||0)+a}});r.gastos_mas_grandes=Object.entries(cat).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>[String(k).slice(0,30),Math.round(v)]);return r.entra||r.sale?r:undefined};
    const pl=(S.plan||[]).filter(p=>p.status==='previsto'&&p.date>=h&&p.date<=addD(h,30)),s=t=>Math.round(pl.filter(p=>p.type===t).reduce((a,p)=>a+num(p.amount),0));
    d.plata={este_mes_hasta_hoy:{personal:sum(mes,'personal'),emprendimiento:sum(mes,'biz')},mes_anterior:{personal:sum(ant,'personal'),emprendimiento:sum(ant,'biz')},previsto_30_dias:pl.length?{a_cobrar:s('ingreso'),a_pagar:s('egreso')}:undefined,deudas_cargadas:(S.debts||[]).length||undefined};
  }
  if(!va('dinero')||e==='guia'){d.ritmo=ritmo();d.propuestas_que_sumo=seguidas()}
  if(va('contenido'))d.contenido=(S.marketing||[]).filter(m=>!m.deleted).slice(0,12).map(m=>({t:String(m.title).slice(0,80),canal:m.channel,etapa:m.stage,resultados:m.pub&&m.pub.m&&Object.values(m.pub.m).some(num)?Object.fromEntries(Object.entries(m.pub.m).filter(([k,v])=>num(v)&&k!=='revenue').slice(0,6)):undefined}));
  const p=prog();if(p&&va('rutina'))d.proyecto_de_rutina=numeros(p);
  return d;
}

/* cómo viene la persona, comparada con ella misma */
function ritmo(){
  const h=T(),r={},prom=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10:undefined,log=(S.coach&&S.coach.log)||{};
  const L=Object.keys(log).filter(f=>F.test(f)&&f<=h&&f>addD(h,-14)).sort().map(f=>log[f]).filter(Boolean),v=k=>L.map(x=>num(x[k])).filter(Boolean),su=v('sleepH');
  if(L.length>=3)Object.assign(r,{dias_registrados_de_14:L.length,sueno_promedio:prom(su),noches_de_menos_de_6_horas:su.filter(x=>x<6).length,sueno_ultimas_noches:su.slice(-4),energia_promedio:prom(v('score')),animo_promedio_1_a_5:prom(v('mood'))});
  const c={};[...(S.tasks||[]).filter(t=>t.status==='done'),...(S.minor||[]).filter(m=>m.done)].forEach(t=>{if(t.doneAt&&t.doneAt<=h&&t.doneAt>addD(h,-28))c[t.doneAt]=(c[t.doneAt]||0)+1});
  if(c[h])r.cerradas_hoy=c[h];
  const dd=Object.keys(c).filter(f=>f<h);
  if(dd.length>=4){r.tareas_que_suele_cerrar_por_dia=prom(dd.map(f=>c[f]));const w=[0,0,0,0,0,0,0];dd.forEach(f=>w[DT(f).getDay()]+=c[f]);if(dd.length>=10)r.dia_que_mas_cierra=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][w.indexOf(Math.max(...w))]}
  return Object.keys(r).length?r:undefined;
}
/* tareas que aceptó en charlas anteriores: para retomarlas, no para tomar lista */
function seguidas(){
  const L=IA().chats.filter(c=>c.d>=addD(T(),-14)).flatMap(c=>c.m.flatMap(m=>(m.a||[]).filter(o=>o&&o.tipo==='tarea'&&Array.isArray(o.ok)))).map(o=>o.ok[0]&&byId(S.tasks,o.ok[0][1])).filter(Boolean).slice(0,8);
  return L.length?L.map(t=>({t:String(t.title).slice(0,80),hecha:t.status==='done',vence:t.due||undefined})):undefined;
}

/* ================= Tu rutina como proyecto ================= */
const FASES=['Relevar','Diseñar','Sostener','Cerrar'];
const prog=()=>{const p=IA().prog;return p&&F.test(p.inicio)&&!p.fin?p:null};
const semana=p=>Math.min(4,Math.max(1,Math.floor((DT(T())-DT(p.inicio))/6048e5)+1));
const revis=p=>Array.isArray(p.rev)?p.rev:[];
/* la revisión se pide al 6.º día de cada semana, y queda pendiente hasta hacerla */
const fechaRev=p=>addD(p.inicio,6+7*revis(p).length);
const tocaRev=p=>revis(p).length<4&&T()>=fechaRev(p);
function numeros(p){
  const L=(S.tasks||[]).filter(t=>t.projectId===p.pid),desde=revis(p).length?revis(p)[revis(p).length-1].d:p.inicio,dias=Math.max(1,Math.round((DT(T())-DT(desde))/864e5));
  return{semana:semana(p),fase:FASES[semana(p)-1],pasos_hechos:L.filter(t=>t.status==='done').length,pasos_total:L.length,pasos_atrasados:L.filter(t=>t.status!=='done'&&t.due&&t.due<T()).map(t=>String(t.title).slice(0,80)).slice(0,5),dias_desde_ultima_revision:dias,
    habitos:(S.habits||[]).filter(h=>(p.habs||[]).includes(h.id)).map(h=>({n:h.name,hechos:(h.checks||[]).filter(c=>c>=desde).length,meta_por_semana:h.freq==='dias'?h.days.length:h.freq==='diario'?7:num(h.targetPerWeek)}))};
}
function tarjetaProg(){
  const p=prog();
  if(!p)return `<button class="ia-prog" data-ia="empezar"><span class="ia-ic">${ico(I.ruta,24)}</span><span><b>Tu rutina como proyecto</b><span class="sub">Cuatro semanas para ordenarte y aprender a sostenerlo.</span></span></button>`;
  const n=numeros(p),toca=tocaRev(p),fin=revis(p).length>=4;
  return `<div class="ia-prog act"><div class="row sp"><b>Semana ${n.semana} de 4 · ${n.fase}</b><span class="sub">${n.pasos_hechos}/${n.pasos_total} pasos</span></div>
    <div class="ia-sem" aria-hidden="true">${[0,1,2,3].map(i=>`<i class="${i<revis(p).length?'on':i===n.semana-1?'now':''}"></i>`).join('')}</div>
    ${fin?'<div class="sub">Terminaste las cuatro semanas. Lo que construiste queda en Rumbo.</div><button class="btn sm" data-ia="terminar">Cerrar el proyecto</button>'
    :toca?'<button class="btn alt" data-ia="revisar">Hacer la revisión de la semana</button>'
    :`<div class="sub">Próxima revisión: ${dl(fechaRev(p))}</div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-ia="hablar">Contarle cómo vengo</button>${byId(S.projects,p.pid)?'<button class="btn ghost sm" data-ia="verproy">Ver los pasos</button>':''}<button class="btn ghost sm" data-ia="terminar">Terminar</button></div>`}</div>`;
}
const PREG=[['para','¿Qué querés que cambie?',['Dejar de correr todo el día','Tener tiempo para mí','Avanzar con algo mío','Dormir y comer mejor']],['horas','¿Cuántas horas libres tenés por día?',['Menos de 1','1 a 2','3 a 4','Más de 4']],['pico','¿Cuándo tenés más energía?',['Mañana','Tarde','Noche','Cambia mucho']],['cae','¿Qué es lo primero que se te cae?',['Ejercicio','Descanso','Comida','Lo mío','La casa']]];
function empezar(){
  const r={};
  openModal(`<div class="row sp"><h3>Tu rutina como proyecto</h3><button class="ibtn" data-x aria-label="Cerrar">✕</button></div><p class="sub">Cuatro respuestas y armamos el plan. Después nos vemos una vez por semana para ajustar.</p>
    ${PREG.map(([k,q,o])=>`<div class="grid" style="gap:8px"><b id="iq-${k}">${q}</b><div class="ia-ops" role="group" aria-labelledby="iq-${k}">${o.map(x=>`<button type="button" class="chip" data-q="${k}" aria-pressed="false">${x}</button>`).join('')}</div></div>`).join('')}
    <label class="grid" style="gap:6px"><b>Tus horarios fijos</b><input id="iaFijo" maxlength="160" autocomplete="off" placeholder="Ej: trabajo de 9 a 17, busco a los chicos 17:30"></label>
    <button class="btn alt" id="iaGo" disabled>Armar mi plan</button>`,true);
  const m=document.getElementById('modalRoot');m.querySelector('[data-x]').onclick=closeModal;
  m.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{r[b.dataset.q]=b.textContent;m.querySelectorAll(`[data-q=${b.dataset.q}]`).forEach(x=>x.setAttribute('aria-pressed',x===b));m.querySelector('#iaGo').disabled=PREG.some(p=>!r[p[0]])});
  m.querySelector('#iaGo').onclick=()=>{const f=m.querySelector('#iaFijo').value.trim();closeModal();nuevo('rutina');
    enviar(`Quiero tratar mi rutina como un proyecto de 4 semanas. Qué quiero que cambie: ${r.para.toLowerCase()}. Horas libres por día: ${r.horas.toLowerCase()}. Más energía: ${r.pico.toLowerCase()}. Lo que primero se cae: ${r.cae.toLowerCase()}. ${f?'Horarios fijos: '+f+'.':'No tengo horarios fijos.'} Armame el proyecto.`)};
}
function chatRutina(){const p=prog();let c=p&&IA().chats.find(x=>x.id===p.chat);if(!c){c=nuevo('rutina');if(p){p.chat=c.id;save()}}UI.iaC=c.id;return c}
function revisar(){
  const p=prog();if(!p||!tocaRev(p)||pensando)return;chatRutina();const n=numeros(p),k=revis(p).length+1;
  enviar(`Hagamos la revisión de la semana ${k}. Pasos hechos: ${n.pasos_hechos} de ${n.pasos_total}.${n.habitos.map(h=>` ${h.n}: ${h.hechos} veces (meta ${h.meta_por_semana} por semana).`).join('')}`,()=>{const q=prog();if(q&&revis(q).length<k){q.rev=[...revis(q),{id:'r'+k,d:T(),h:n.pasos_hechos}];save()}});
}

/* ================= Conversaciones ================= */
const MAXC=15,MAXM=40;
function nuevo(e){const a=IA(),c={id:uid(),esp:e,t:'',d:T(),m:[]};a.chats=[c,...a.chats.filter(x=>x.m.length)];
  const p=prog();while(a.chats.length>MAXC){let i=a.chats.length-1;if(p&&a.chats[i].id===p.chat)i--;a.chats.splice(i,1)}UI.iaC=c.id;return c}
/* los chats viajan con el resto de los datos: si pesan de más, se van los más viejos */
function podar(){const a=IA(),p=prog();while(a.chats.length>1&&JSON.stringify(a.chats).length>250000){const i=a.chats.map((c,i)=>i).reverse().find(i=>a.chats[i].id!==UI.iaC&&a.chats[i].id!==pensando&&!(p&&a.chats[i].id===p.chat));if(i==null){a.chats.forEach(c=>{if(c.m.length>10)c.m=c.m.slice(-10)});break}a.chats.splice(i,1)}}
const CRISIS=/suicid|matarme|quitarme la vida|no quiero (seguir )?viv|quiero morir|lastimarme|cortarme/;
const AYUDA='Lo que contás importa y no tenés que pasarlo en soledad. Hablá ahora con alguien de confianza. En Argentina podés llamar al 135 (CABA y GBA) o al 0800-345-1435 desde todo el país; si hay peligro inmediato, al 107 o al 911.';
async function enviar(txt,alLlegar){
  txt=String(txt||'').trim().slice(0,3500);if(!txt||pensando)return;
  if(!IA().ok)return permiso(()=>enviar(txt,alLlegar));
  if(!navigator.onLine)return toast('Para hablar con Rumbo IA necesitás conexión');
  let c=actual();if(!c)c=nuevo('guia');
  c.m.push({id:uid(),r:'u',t:txt});if(!c.t)c.t=txt.slice(0,60);c.d=T();const ult=c.m[c.m.length-1].id;pensando=c.id;UI.iaT='';save();render();bajar();
  await responder(c.id,ult,alLlegar);
}
async function responder(cid,ult,alLlegar){
  const c0=IA().chats.find(c=>c.id===cid);let r=null,err='',refs={};
  try{const dt=IA().datos===false?null:datos(c0.esp);refs=dt?REFS:{};r=await rumboChat.pedir({esp:c0.esp,hoy:T(),hora:hora(),nombre:(S.settings.userName||'').slice(0,40),mensajes:c0.m.filter(m=>!m.err).slice(-14).map(m=>({r:m.r,t:m.t+(m.a&&m.a.length?'\n[Propuse: '+m.a.map(x=>(x.tipo==='cambio'?QUE[x.que]+': ':'')+x.titulo+(x.ok?(x.tipo==='cambio'?' (hecho)':' (agregado)'):'')).join('; ')+']':'')})),datos:dt,sabe:IA().mem.map(x=>({id:x.id,tipo:x.k,texto:x.t})),memoria:IA().memo!==false})}
  catch(e){const s=e&&e.context&&e.context.status;err=s===429?'Llegaste al límite de mensajes de hoy. Mañana seguimos.':s===403?'Rumbo IA es parte de Rumbo completo.':s===502||s===504?'La IA está con mucha demanda. Probá de nuevo en un rato.':'No me pude conectar. Revisá tu conexión y probá de nuevo.'}
  pensando='';
  const c=IA().chats.find(x=>x.id===cid);   /* la sincronización pudo reemplazar los datos mientras esperaba */
  if(!c){render();return}
  if(!r&&CRISIS.test(nz(c.m[c.m.length-1].t)))r={respuesta:AYUDA,acciones:[],sugerencias:[]};
  c.m=c.m.filter(m=>!m.err);
  if(r&&r.respuesta){c.m.push({id:uid(),r:'a',t:String(r.respuesta).slice(0,8000),a:limpias(r.acciones,refs),s:(Array.isArray(r.sugerencias)?r.sugerencias:[]).map(x=>String(x).slice(0,60)).filter(Boolean).slice(0,3),k:alLlegar?[]:aprender(r.recuerdos,(c.m.filter(m=>m.r==='u').pop()||{}).t)});if(alLlegar)alLlegar()}
  else c.m.push({id:uid(),r:'a',err:1,t:err||'No llegó la respuesta. Probá de nuevo.'});
  c.m=c.m.slice(-MAXM);podar();save();
  if(UI.route==='ia'){render();if(UI.iaC===cid)mostrarUltima()}else if(r)toast('Rumbo IA te respondió');
}

/* ================= Acciones propuestas ================= */
const QUE={mover:'Pasar a otro día',achicar:'Achicar',luego:'Dejar para más adelante',pausar:'Pausar'};
const TIPO={cambio:'Cambio',tarea:'Tarea',habito:'Hábito',proyecto:'Proyecto',contenido:'Contenido',idea:'Idea',pago:'Pago previsto',cobro:'Cobro previsto'};
const DIA=['dom','lun','mar','mié','jue','vie','sáb'];
/* lo que llega de la IA no se usa tal cual: se revisa campo por campo */
/* un cambio solo vale sobre algo que existe y si de verdad cambia algo */
function cambio(x,refs,f,s,ent){
  const r=refs&&Object.prototype.hasOwnProperty.call(refs,x.ref)?refs[x.ref]:null,o=r&&byId(S[r[0]]||[],r[1]),h=T();if(!o||o.done||o.status==='done'||!Object.prototype.hasOwnProperty.call(QUE,x.que))return null;
  const hab=r[0]==='habits',c={id:uid(),tipo:'cambio',que:x.que,k:r[0],rid:r[1],titulo:String(hab?o.name:o.title)};
  if(x.que==='pausar')return hab&&!o.paused?c:null;
  if(x.que==='luego')return !hab&&!o.luego?c:null;
  if(x.que==='mover'){const hr=/^([01]\d|2[0-3]):[0-5]\d$/.test(x.hora)?x.hora:'';if(!f||f<h)f=addD(h,1);if(hab||(f===o.due&&(!hr||hr===(o.timeBlock||o.hora))))return null;c.fecha=f;c.hora=hr;return c}
  if(hab){const v=ent(x.veces,1,6,0),m=o.freq==='diario'?7:num(o.targetPerWeek);if(o.freq==='dias'||!v||v>=m)return null;c.veces=v;return c}
  const t=cap1(s(x.titulo,120)),m=ent(x.minutos,2,480,0);if(nz(t)!==nz(o.title)&&t.length>3)c.nuevo=t;if(r[0]==='tasks'&&m&&(!num(o.estMin)||m<num(o.estMin)))c.minutos=m;return c.nuevo||c.minutos?c:null;
}
const CAMPOS=['due','luego','timeBlock','hora','estMin','title','rem','freq','targetPerWeek','paused'];
function aplicar(o){
  const x=byId(S[o.k]||[],o.rid);if(!x||x.done||x.status==='done'){toast('Eso ya no está pendiente');return}
  const a=Object.fromEntries(CAMPOS.map(k=>[k,x[k]===undefined?null:x[k]])),hr=()=>x.timeBlock||x.hora||'';
  if(o.que==='pausar')x.paused=true;
  if(o.que==='luego'){x.due='';x.luego=true;delete x.rem}
  if(o.que==='mover'){const antes=(x.due||'')+'T'+hr();x.due=o.fecha;delete x.luego;if(o.hora){if(o.k==='tasks')x.timeBlock=o.hora;else x.hora=o.hora}
    /* el aviso acompaña al cambio, igual que al corregir a mano */
    if(x.rem){const r=o.fecha+'T'+(x.rem===antes&&hr()||String(x.rem).slice(11));if(r>(window.recAhora?recAhora():T()))x.rem=r;else delete x.rem}}
  if(o.que==='achicar'){if(o.veces){x.freq='semanal';x.targetPerWeek=o.veces}if(o.nuevo)x.title=o.nuevo;if(o.minutos)x.estMin=o.minutos}
  if(o.k==='tasks')x.updatedAt=T();
  o.antes=Object.fromEntries(CAMPOS.filter(k=>(x[k]===undefined?null:x[k])!==a[k]).map(k=>[k,a[k]]));o.ok=[['cambio',o.rid]];
}
function deshacer(o){const x=byId(S[o.k]||[],o.rid);if(x&&o.antes)Object.entries(o.antes).forEach(([k,v])=>{if(v===null)delete x[k];else x[k]=v});delete o.antes;delete o.ok}
function limpias(L,refs){
  const h=T(),s=(v,n)=>String(v==null?'':v).trim().slice(0,n),ent=(v,a,b,d)=>{v=Math.round(Number(v));return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
  const cl=t=>nz(t).replace(/[^a-z0-9 ]+/g,' ').split(' ').filter(w=>w&&!/^(el|la|los|las|un|una|de|del|a|al|mi|mis)$/.test(w)).join(' ');   /* «Pagar la luz» = «Pagar luz» */
  const ya=new Set([...pend().map(([,t])=>'tarea:'+cl(t.title)),...(S.habits||[]).map(x=>'habito:'+cl(x.name))]);
  return(Array.isArray(L)?L:[]).filter(x=>x&&Object.prototype.hasOwnProperty.call(TIPO,x.tipo)&&s(x.titulo,1)).slice(0,8).map(x=>{
    const f=F.test(x.fecha)&&!isNaN(DT(x.fecha))?x.fecha:'';if(x.tipo==='cambio')return cambio(x,refs,f,s,ent);const o={id:uid(),tipo:x.tipo,titulo:cap1(s(x.titulo,120)),detalle:s(x.detalle,3000)};
    if(x.tipo==='tarea'){o.fecha=f&&f>=h?f:h;o.hora=/^([01]\d|2[0-3]):[0-5]\d$/.test(x.hora)?x.hora:'';o.avisar=x.avisar===true&&!!o.hora;o.minutos=ent(x.minutos,5,480,30);o.prioridad=['high','med','low'].includes(x.prioridad)?x.prioridad:'med'}
    if(x.tipo==='habito'){o.dias=[...new Set((Array.isArray(x.dias)?x.dias:[]).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<7))].sort();o.veces=(o.dias||[]).length||ent(x.veces,1,7,3);o.hora=/^([01]\d|2[0-3]):[0-5]\d$/.test(x.hora)?x.hora:''}
    if(x.tipo==='proyecto'){o.pasos=(Array.isArray(x.pasos)?x.pasos:[]).filter(p=>p&&s(p.titulo,1)).slice(0,10).map(p=>({titulo:cap1(s(p.titulo,120)),dia:ent(p.dia,0,365,0),minutos:ent(p.minutos,5,480,30)}));const max=addD(h,Math.max(7,...o.pasos.map(p=>p.dia)));o.fecha=f>max?f:max}
    if(x.tipo==='contenido')o.canal=s(x.canal,30)||'Instagram';
    if(x.tipo==='pago'||x.tipo==='cobro'){o.monto=Math.round(num(x.monto)*100)/100;o.fecha=f&&f>=h?f:h;if(!(o.monto>0&&o.monto<1e12))return null}
    return o}).filter(o=>o&&!ya.has(o.tipo+':'+cl(o.titulo)));
}
const tarea=(o,x)=>({id:uid(),title:o.titulo,projectId:'',sprintId:'',areaId:'',clientId:'',status:'todo',priority:o.prioridad||'med',points:o.minutos>=60?3:2,energy:o.minutos>=60?'profundo':'rapido',due:o.fecha,startDate:T(),timeBlock:o.hora||'',estMin:o.minutos,actualMin:0,recurrence:'none',recurrenceDays:0,blockedBy:[],top3:false,subtasks:[],notes:o.detalle||'',rewarded:false,updatedAt:T(),...x});
function agregar(o,c,origen){
  if(o.tipo==='cambio')return aplicar(o);
  const made=[];
  if(o.tipo==='tarea'){const t=tarea(o);if(o.avisar)t.rem=capRem(o.fecha,o.hora);S.tasks.unshift(t);made.push(['tasks',t.id]);if(o.avisar&&window.recActivar)recActivar(t.id)}
  if(o.tipo==='habito'){const h={id:uid(),name:o.titulo,type:'hacer',freq:(o.dias||[]).length?'dias':o.veces===7?'diario':'semanal',days:(o.dias||[]).length?o.dias:[1,2,3,4,5],targetPerWeek:o.veces,checks:[],vals:{},qty:0,unit:'',time:o.hora,remind:false,diff:'media',routine:'libre',notes:o.detalle,paused:false};S.habits.push(h);made.push(['habits',h.id])}
  if(o.tipo==='proyecto'){const pid=uid();S.projects.unshift({id:pid,name:o.titulo,areaId:'',okrId:'',clientId:'',status:'activo',priority:'med',due:o.fecha,budget:0,scope:o.detalle,goal:o.detalle.split(/(?<=\.)\s/)[0]||o.titulo,milestones:[],risks:[],changelog:[{date:T(),text:origen||'Creado con Rumbo IA'}]});made.push(['projects',pid]);
    o.pasos.slice().reverse().forEach(p=>{const t=tarea({titulo:p.titulo,minutos:p.minutos,fecha:addD(T(),p.dia)},{projectId:pid});S.tasks.unshift(t);made.push(['tasks',t.id])});
    if(c.esp==='rutina'&&!prog()){const hs=c.m.flatMap(m=>m.a||[]).filter(x=>x.tipo==='habito'&&x.ok).flatMap(x=>x.ok.map(k=>k[1]));IA().prog={inicio:T(),pid,chat:c.id,habs:hs,rev:[]}}}
  if(o.tipo==='contenido'){capAdd([{kind:'contenido',title:o.titulo,detail:o.detalle}]).forEach(k=>{made.push(k);const m=byId(S.marketing,k[1]);if(m)m.channel=o.canal})}
  if(o.tipo==='idea')made.push(...capAdd([{kind:'idea',title:o.titulo,detail:o.detalle}]));
  if(o.tipo==='pago'||o.tipo==='cobro')made.push(...capAdd([{kind:'prevision',title:o.titulo,amount:o.monto,due:o.fecha}]).map(k=>{const p=byId(S.plan,k[1]);if(p)p.type=o.tipo==='cobro'?'ingreso':'egreso';return k}));
  const p=prog();if(p&&o.tipo==='habito'&&p.chat===c.id)p.habs=[...new Set([...(p.habs||[]),...made.map(k=>k[1])])];
  o.ok=made;
}
function quitarDe(o){
  if(o.tipo==='cambio')return deshacer(o);
  o.ok.forEach(([k,id])=>{if(Array.isArray(S[k]))S[k]=S[k].filter(x=>x.id!==id);const p=IA().prog;if(p&&p.pid===id)delete IA().prog;else if(p&&p.habs)p.habs=p.habs.filter(x=>x!==id)});delete o.ok;
}
function cuando(o){
  if(o.tipo==='cambio')return o.que==='mover'?'Pasa '+(o.fecha===addD(T(),1)?'a mañana':o.fecha===T()?'a hoy':'al '+dl(o.fecha))+(o.hora?' · '+o.hora:''):o.que==='luego'?'Sale del día, sin borrarse':o.que==='pausar'?'Queda en pausa, lo retomás cuando quieras':o.veces?'Baja a '+o.veces+(o.veces===1?' vez':' veces')+' por semana':[o.nuevo?'Queda: '+o.nuevo:'',o.minutos?o.minutos+' min':''].filter(Boolean).join(' · ');
  if(o.tipo==='tarea')return[o.fecha===T()?'Hoy':cap1(dl(o.fecha)),o.hora,o.minutos+' min',o.avisar?'con aviso':''].filter(Boolean).join(' · ');
  if(o.tipo==='habito')return[(o.dias||[]).length?o.dias.map(d=>DIA[d]).join(', '):o.veces===7?'Todos los días':o.veces+(o.veces===1?' vez':' veces')+' por semana',o.hora].filter(Boolean).join(' · ');
  if(o.tipo==='proyecto')return (o.pasos||[]).length+' pasos · cierra '+dl(o.fecha);
  if(o.tipo==='contenido')return o.canal;
  if(o.monto)return money(o.monto)+' · '+dl(o.fecha);return''}

/* ================= Pantalla ================= */
/* primero se escapa todo; después se permite solo negrita, listas y títulos */
function texto(t){
  const neg=s=>s.replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>');let h='',l='';const cerrar=()=>{if(l)h+=`</${l}>`;l=''};
  esc(t).replace(/\r/g,'').split('\n').forEach(x=>{const a=x.match(/^\s*(?:[-*•])\s+(.*)/),n=x.match(/^\s*(\d+)[.)]\s+(.*)/),q=x.match(/^\s*#{1,4}\s+(.*)/);
    if(a){if(l!=='ul'){cerrar();h+='<ul>';l='ul'}h+='<li>'+neg(a[1])+'</li>'}
    else if(n){if(l!=='ol'){cerrar();h+=`<ol start="${Number(n[1])}">`;l='ol'}h+='<li>'+neg(n[2])+'</li>'}
    else if(!x.trim()){if(l!=='ol')cerrar()}else{cerrar();h+=q?'<p><b>'+q[1].replace(/\*\*/g,'')+'</b></p>':'<p>'+neg(x)+'</p>'}});
  cerrar();return h}
const accion=(o,m)=>`<div class="ia-ac ${o.ok?'ok':''}"><div class="ia-act"><span class="sub">${o.tipo==='cambio'?QUE[o.que]:TIPO[o.tipo]||''}</span><b>${esc(o.titulo)}</b><span class="sub">${esc(cuando(o))}</span></div>
  <button class="btn sm ${o.ok?'ghost':''}" data-ia="${o.ok?'sacar':'sumar'}" data-m="${esc(m.id)}" data-o="${esc(o.id)}" aria-label="${o.tipo==='cambio'?(o.ok?'Deshacer':QUE[o.que]):o.ok?'Sacar':'Agregar'}: ${esc(o.titulo)}">${o.tipo==='cambio'?(o.ok?ico(I.ok,15)+' Listo':'Hacerlo'):o.ok?ico(I.ok,15)+' Agregado':'Agregar'}</button>
  ${o.detalle||(o.pasos||[]).length?`<details><summary>Ver detalle</summary>${o.detalle?`<div class="ia-det">${texto(o.detalle)}</div>`:''}${(o.pasos||[]).length?`<ol>${o.pasos.map(p=>`<li>${esc(p.titulo)} <span class="sub">${p.dia===0?'hoy':esc(dl(addD(T(),p.dia)))} · ${num(p.minutos)} min</span></li>`).join('')}</ol>`:''}</details>`:''}</div>`;
const globo=(m,ult)=>m.r==='u'?`<div class="ia-m u">${esc(m.t)}</div>`:`<div class="ia-m a ${m.err?'err':''}" ${ult?'data-ult':''}>${texto(m.t)}${m.err?'<button class="btn ghost sm" data-ia="reintentar">Probar de nuevo</button>':''}</div>
  ${(m.a||[]).length?`<div class="ia-acs">${m.a.map(o=>accion(o,m)).join('')}${m.a.filter(o=>!o.ok).length>1?`<button class="btn alt sm" data-ia="todo" data-m="${esc(m.id)}">${m.a.some(o=>o.tipo!=='cambio')?m.a.some(o=>o.tipo==='cambio')?'Hacer todo':'Agregar todo':'Hacer todos los cambios'}</button>`:''}</div>`:''}
  ${(m.k||[]).map(id=>IA().mem.find(x=>x.id===id)).filter(Boolean).map(x=>`<button class="ia-kn" data-ia="sabe">Lo voy a tener en cuenta: ${esc(x.t)}</button>`).join('')}
  ${ult&&(m.s||[]).length&&!pensando?`<div class="ia-sug">${m.s.map(x=>`<button class="chip" data-ia="decir">${esc(x)}</button>`).join('')}</div>`:''}`;
/* una frase al abrir, según cómo viene el día. Se arma acá, sin gastar un mensaje */
function saludo(){
  if(IA().datos===false||!IA().ok)return null;const h=T(),c=S.coach&&S.coach.log&&S.coach.log[h],n=pend().filter(([,t])=>!t.luego&&t.due&&t.due<=h).length,r=ritmo()||{},s=c&&num(c.sleepH);
  if(s&&s<6)return[`Dormiste ${String(s).replace('.',',')} horas. Hoy podemos hacerlo más liviano.`,'Armemos un día más liviano'];
  if(n>=Math.max(6,Math.round((r.tareas_que_suele_cerrar_por_dia||4)*1.5)))return[`Hay ${n} cosas esperando hoy. No tienen que ser todas.`,'Ayudame a elegir qué hacer hoy'];
  if(r.cerradas_hoy>=3)return[`Ya cerraste ${r.cerradas_hoy} cosas hoy. Buen ritmo.`,'¿Sigo o corto por hoy?'];
  return null}
window.vIA=function(){
  if(!visible())return `<div class="card grid"><b>Rumbo IA</b><div class="sub">${navigator.onLine?'Todavía no está disponible en tu cuenta.':'Necesitás conexión para usarla.'}</div></div>`;
  const c=actual(),e=esp(c&&c.esp),n=(S.settings.userName||'').trim().split(' ')[0],hay=IA().chats.some(x=>x.m.length);
  const vacio=!c||!c.m.length,sal=vacio&&(!c||c.esp==='guia')?saludo():null,ej=sal?[sal[1],...GUIA.e.slice(1)]:(c?e.e:GUIA.e),sab=IA().mem.length;
  return `<div class="ia"><div class="ia-top"><button class="ia-quien" data-ia="inicio" ${vacio&&!c?'disabled':''}><span class="ia-ic">${ico(I[e.i],20)}</span><b>${c?e.n:'Rumbo IA'}</b></button><span class="row" style="gap:6px">${hay?`<button class="ibtn" data-ia="historial" aria-label="Conversaciones">${ico(I.lista,18)}</button>`:''}${vacio?'':`<button class="ibtn" data-ia="nueva" aria-label="Nueva conversación">${ico(I.mas,18)}</button>`}</span></div>
  <div class="ia-msgs" id="iaM" ${vacio?'':'role="log" aria-live="polite"'}>${vacio?`<div class="ia-hola"><h2>${c&&c.esp!=='guia'?esc(e.n):(n?esc(n)+', ¿':'¿')+(n?'en':'En')+' qué te ayudo?'}</h2>${c&&c.esp!=='guia'?`<p class="sub">${esc(e.d)}</p>`:sal?`<p class="sub">${esc(sal[0])}</p>`:''}
    <div class="ia-ej">${ej.map(x=>`<button data-ia="decir">${esc(x)}</button>`).join('')}</div>
    ${!sab&&(!c||c.esp==='guia')?`<button class="ia-prog" data-ia="conocer"><span class="ia-ic">${ico(I.persona,22)}</span><span><b>Conozcámonos</b><span class="sub">Un minuto, para acompañarte a tu manera.</span></span></button>`:''}
    ${!c||c.esp==='guia'?`<div class="ia-esp">${ESP.filter(x=>x.id!=='rutina').map(x=>`<button data-ia="esp" data-e="${x.id}"><span class="ia-ic">${ico(I[x.i],20)}</span><b>${x.n}</b><span class="sub">${x.d}</span></button>`).join('')}</div>${tarjetaProg()}`:c.esp==='rutina'?tarjetaProg():''}
    ${sab?`<button class="ia-priv" data-ia="sabe">Lo que sé de vos · ${sab}</button>`:''}
    <button class="ia-priv" data-ia="permiso">${IA().datos===false?'No está viendo tus datos':'Usa tus datos de Rumbo para responderte'} · Cambiar</button></div>`
    :c.m.map((m,i)=>globo(m,i===c.m.length-1)).join('')+(pensando===c.id?'<div class="ia-m a ia-pen" role="status" aria-label="Pensando"><i></i><i></i><i></i></div>':'')}</div>
  <form class="ia-comp" id="iaF"><textarea id="iaT" rows="1" maxlength="3500" enterkeyhint="send" placeholder="Escribí tu mensaje" aria-label="Mensaje">${esc(UI.iaT||'')}</textarea><button type="button" class="ia-mic ${rec?'on':''}" data-ia="mic" aria-label="Dictar">${ico(I.mic,20)}</button><button class="ia-go" aria-label="Enviar" ${pensando||!(UI.iaT||'').trim()?'disabled':''}>${ico(I.enviar,20)}</button></form>
  <div class="ia-pie">Puede equivocarse. Lo importante, confirmalo.</div></div>`;
};
const caja=()=>document.getElementById('iaM');
const bajar=()=>{const m=caja();if(m)m.scrollTop=m.scrollHeight};
/* una respuesta larga se lee desde el principio */
function mostrarUltima(){const m=caja(),u=m&&m.querySelector('[data-ult]');if(u)m.scrollTop=Math.min(m.scrollHeight,u.offsetTop-m.offsetTop-70)}
function crecer(t){t.style.height='auto';t.style.height=Math.min(140,t.scrollHeight)+'px'}
function permiso(seguir){
  const a=IA();
  openModal(`<div class="row sp"><h3>Antes de charlar</h3><button class="ibtn" data-x aria-label="Cerrar">✕</button></div>
    <p>Rumbo IA funciona con Google Gemini: lo que le escribís se envía a Google para responderte, y puede usarlo para mejorar sus productos. No escribas claves ni datos muy sensibles.</p>
    <label class="fl ck"><input type="checkbox" id="iaD" ${a.datos===false?'':'checked'}> <span>Que tenga en cuenta mis datos de Rumbo</span></label>
    <label class="fl ck"><input type="checkbox" id="iaK" ${a.memo===false?'':'checked'}> <span>Que recuerde lo que le cuento de mí, para conocerme</span></label>
    <p class="sub">Lo que recuerda lo ves y lo borrás cuando quieras, y viaja a Google con cada mensaje. Nunca guarda salud ni claves.</p>
    <p class="sub">De Rumbo ve tus tareas, hábitos, sueño, energía y ánimo, títulos de tu contenido y totales de plata por categoría. Nunca tus clientes, notas, documentos ni el detalle de cada gasto. <a href="legal/privacidad.html" target="_blank">Privacidad</a></p>
    <button class="btn alt" id="iaOk">${a.ok?'Guardar':'Entendido'}</button>`);
  const m=document.getElementById('modalRoot');m.querySelector('[data-x]').onclick=closeModal;
  m.querySelector('#iaOk').onclick=()=>{a.datos=m.querySelector('#iaD').checked;a.memo=m.querySelector('#iaK').checked;a.ok=a.ok||T();save();closeModal();if(typeof seguir==='function')seguir();else render()};
}
/* cuatro toques y listo: nada es obligatorio */
const CON=[['p-oficio','oficio','¿A qué le dedicás la mayor parte del día?',['Crear o diseñar','Números o administración','Mi emprendimiento','Estudiar','Programar o investigar','Atender o cuidar a otros','Trabajo físico o en la calle'],'Se dedica a: '],['p-ritmo','ritmo','¿Cuándo rendís mejor?',['A la mañana','A la tarde','A la noche','Cambia mucho'],'Rinde mejor: '],['p-trabas','trabas','¿Qué te frena más seguido?',['Quiero hacer todo a la vez','Me cuesta empezar','Me distraigo','Dudo de lo que hago','Dejo por la mitad','Llego con cansancio'],'Lo que más le frena, en sus palabras: '],['p-trato','trato','¿Cómo te gusta que te hable?',['Con calma y empuje','Directo y al punto','Con datos y orden','Con preguntas que me hagan pensar'],'Prefiere que le hablen: ']];
function conocer(){
  const r={},a=IA(),de=id=>(a.mem.find(m=>m.id===id)||{}).t||'';
  openModal(`<div class="row sp"><h3>Conozcámonos</h3><button class="ibtn" data-x aria-label="Cerrar">✕</button></div><p class="sub">Respondé lo que quieras. El resto lo voy conociendo charlando.</p>
    ${CON.map(([id,,q,o])=>`<div class="grid" style="gap:8px"><b id="cq-${id}">${q}</b><div class="ia-ops" role="group" aria-labelledby="cq-${id}">${o.map(x=>`<button type="button" class="chip" data-q="${id}" aria-pressed="${de(id).endsWith(x)}">${x}</button>`).join('')}</div></div>${id==='p-oficio'?'<label class="grid" style="gap:6px"><span class="sub">Contame más, si querés</span><input id="iaDe" maxlength="110" autocomplete="off" placeholder="Ej: diseño marcas, trabajo por mi cuenta"></label>':''}`).join('')}
    <label class="grid" style="gap:6px"><b>¿Qué disfrutás hacer?</b><input id="iaGu" maxlength="110" autocomplete="off" placeholder="Ej: dibujar, caminar, cocinar"></label>
    <button class="btn alt" id="iaCo">Listo</button>`,true);
  const m=document.getElementById('modalRoot');m.querySelector('[data-x]').onclick=closeModal;m.querySelector('#iaGu').value=de('p-gustos').replace(/^Disfruta: /,'');
  m.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const ya=b.getAttribute('aria-pressed')==='true';m.querySelectorAll(`[data-q=${b.dataset.q}]`).forEach(x=>x.setAttribute('aria-pressed',!ya&&x===b));r[b.dataset.q]=ya?'':b.textContent});
  m.querySelector('#iaCo').onclick=()=>{const mas=m.querySelector('#iaDe').value.trim(),gu=m.querySelector('#iaGu').value.trim();a.memo=true;
    CON.forEach(([id,k,,,pre])=>{let v=r[id];if(id==='p-oficio'&&mas)v=(v?v+'. ':'')+mas;if(v)recordar(k,pre+v,id);else if(v===''){a.mem=a.mem.filter(x=>x.id!==id)}});
    if(gu)recordar('gustos','Disfruta: '+gu,'p-gustos');else a.mem=a.mem.filter(x=>x.id!=='p-gustos');save();closeModal();render();if(a.mem.length)toast('Gracias. Lo voy a tener en cuenta.')};
}
function loQueSe(){
  const a=IA(),G=Object.keys(TEMA).map(k=>[k,a.mem.filter(x=>x.k===k)]).filter(g=>g[1].length);
  openModal(`<div class="row sp"><h3>Lo que sé de vos</h3><button class="ibtn" data-x aria-label="Cerrar">✕</button></div><p class="sub">Lo uso para acompañarte mejor. Si algo no va, borralo.</p>
    <div class="grid" style="gap:14px">${G.map(([k,L])=>`<div class="grid" style="gap:6px"><b>${TEMA[k]}</b>${L.map(x=>`<div class="card-in row sp" style="flex-wrap:nowrap"><span style="min-width:0;overflow-wrap:anywhere">${esc(x.id.startsWith('p-')?cap1(x.t.replace(/^[^:]{4,45}: /,'')):x.t)}</span><button class="ibtn" style="width:44px;height:44px;flex:none" data-olv="${esc(x.id)}" aria-label="Olvidar: ${esc(x.t)}">${ico(I.basura,17)}</button></div>`).join('')}</div>`).join('')||'<div class="sub">Todavía nada. Lo voy conociendo charlando.</div>'}</div>
    <form id="iaSf" class="row" style="gap:8px;flex-wrap:nowrap"><input id="iaSn" maxlength="150" autocomplete="off" aria-label="Algo que deba saber" placeholder="Algo que deba saber de vos"><button class="btn sm" style="min-height:44px">Sumar</button></form>
    <button class="btn ghost" id="iaSc">Responder las preguntas</button>`);
  const m=document.getElementById('modalRoot');m.querySelector('[data-x]').onclick=closeModal;m.querySelector('#iaSc').onclick=()=>{closeModal();conocer()};
  m.querySelectorAll('[data-olv]').forEach(b=>b.onclick=()=>{olvidar(b.dataset.olv);save();render();loQueSe()});
  m.querySelector('#iaSf').onsubmit=e=>{e.preventDefault();if(recordar('otro',m.querySelector('#iaSn').value)){save();render();loQueSe()}};
}
function historial(){
  const L=IA().chats.filter(c=>c.m.length);
  openModal(`<div class="row sp"><h3>Conversaciones</h3><button class="ibtn" data-x aria-label="Cerrar">✕</button></div><div class="grid" style="gap:8px">${L.map(c=>`<div class="card-in row sp"><button class="ia-hi" data-h="${esc(c.id)}"><b>${esc(c.t||'Conversación')}</b><span class="sub">${esp(c.esp).n} · ${c.d===T()?'hoy':esc(dl(c.d))}</span></button><button class="ibtn" data-b="${esc(c.id)}" aria-label="Borrar: ${esc(c.t)}">${ico(I.basura,17)}</button></div>`).join('')||'<div class="sub">Todavía no hay conversaciones.</div>'}</div>`);
  const m=document.getElementById('modalRoot');m.querySelector('[data-x]').onclick=closeModal;
  m.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{UI.iaC=b.dataset.h;closeModal();render();bajar()});
  m.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{if(!confirm('¿Borrar esta conversación? Lo que agregaste a Rumbo queda.'))return;const a=IA();a.chats=a.chats.filter(c=>c.id!==b.dataset.b);if(UI.iaC===b.dataset.b)UI.iaC='';save();render();historial()});
}
function dictar(){
  if(rec){rec.stop();return}
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return toast('Este navegador no tiene dictado por voz');
  const base=(UI.iaT||'').trim();
  try{rec=new R();rec.lang='es-AR';rec.interimResults=true;rec.onresult=e=>{UI.iaT=(base?base+' ':'')+[...e.results].map(r=>r[0].transcript).join('');const t=document.getElementById('iaT');if(t){t.value=UI.iaT;crecer(t);boton()}};
    rec.onerror=()=>toast('No pude usar el micrófono');rec.onend=()=>{rec=null;const b=document.querySelector('.ia-mic');if(b)b.classList.remove('on')};rec.start();document.querySelector('.ia-mic').classList.add('on')}catch(e){rec=null;toast('Micrófono no disponible')}
}
const boton=()=>{const b=document.querySelector('.ia-go');if(b)b.disabled=!!pensando||!(UI.iaT||'').trim()};
const busca=(m,o)=>{const c=actual(),x=c&&c.m.find(z=>z.id===m);return[c,x,x&&(x.a||[]).find(z=>z.id===o)]};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-ia]');if(!b)return;const k=b.dataset.ia,c=actual();
  if(k==='abrir'){UI.iaC=b.dataset.rev?UI.iaC:'';go('ia');if(b.dataset.rev)revisar();return}
  if(k==='decir')return enviar(b.textContent);
  if(k==='esp'){nuevo(b.dataset.e);render();return}
  if(k==='nueva'){nuevo(c?c.esp:'guia');return render()}
  if(k==='inicio'){UI.iaC='';return render()}
  if(k==='historial')return historial();
  if(k==='permiso')return permiso();
  if(k==='conocer')return IA().ok?conocer():permiso(()=>{render();conocer()});
  if(k==='sabe')return loQueSe();
  if(k==='mic')return dictar();
  if(k==='empezar')return empezar();
  if(k==='revisar')return revisar();
  if(k==='hablar'){chatRutina();render();return bajar()}
  if(k==='verproy'){const p=prog();UI.pFilter=p.pid;return go('projects')}
  if(k==='terminar'){if(!confirm('¿Terminar el proyecto de rutina? Los pasos y hábitos quedan en Rumbo.'))return;const p=prog();if(p){p.fin=T();save()}return render()}
  if(k==='reintentar'){if(!c||pensando)return;c.m=c.m.filter(m=>!m.err);const u=c.m[c.m.length-1];if(!u||u.r!=='u')return render();pensando=c.id;render();bajar();return responder(c.id,u.id)}
  if(k==='sumar'||k==='sacar'||k==='todo'){
    const [ch,m,o]=busca(b.dataset.m,b.dataset.o);if(!m)return;const y=caja().scrollTop,antes=!!prog();
    if(k==='todo')m.a.filter(x=>!x.ok).sort((x,z)=>(x.tipo==='proyecto')-(z.tipo==='proyecto')).forEach(x=>agregar(x,ch));else if(o){if(k==='sumar'){if(!o.ok)agregar(o,ch)}else if(o.ok)quitarDe(o)}
    save();render();caja().scrollTop=y;const cb=o?o.tipo==='cambio':m.a.every(x=>x.tipo==='cambio');toast(cb?(k==='sacar'?'Volvió como estaba':'Listo'):k==='sacar'?'Lo saqué de Rumbo':!antes&&prog()?'Empezó tu proyecto. Nos vemos en la revisión.':'Agregado a Rumbo');
  }
});
const _bv=bindView;bindView=function(){
  _bv();document.body.classList.toggle('en-ia',UI.route==='ia'&&visible());
  if(UI.route!=='ia')return;const t=document.getElementById('iaT');if(!t)return;crecer(t);
  t.oninput=()=>{UI.iaT=t.value;crecer(t);boton()};
  t.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();enviar(t.value)}};
  t.onfocus=()=>document.body.classList.add('ia-esc');t.onblur=()=>setTimeout(()=>{if(!document.activeElement||document.activeElement.id!=='iaT')document.body.classList.remove('ia-esc')},350);   /* después del toque: si el menú vuelve antes, el botón se corre y el toque se pierde */
  /* sin esto el teclado se cierra al tocar «Enviar», la pantalla se corre y el toque se pierde */
  document.querySelectorAll('.ia-comp button').forEach(b=>b.onpointerdown=b.onmousedown=e=>e.preventDefault());
  document.getElementById('iaF').onsubmit=e=>{e.preventDefault();enviar(t.value)};
};
/* si algo redibuja mientras se escribe o se lee, no se pierde el lugar */
const _r=render;render=function(){
  const t=document.activeElement&&document.activeElement.id==='iaT'?document.activeElement:null,s=t&&[t.selectionStart,t.selectionEnd],m=caja(),y=m&&m.scrollTop,ruta=UI._iaV;
  _r();document.body.classList.toggle('en-ia',UI.route==='ia'&&visible());UI._iaV=UI.route==='ia'?UI.iaC||'-':'';
  if(UI.route!=='ia')return;const n=caja();if(n&&m&&ruta===UI._iaV)n.scrollTop=y;else if(n&&actual()&&actual().m.length)bajar();
  if(s){const q=document.getElementById('iaT');if(q){q.focus({preventScroll:true});q.setSelectionRange(...s)}}
};
/* Hoy: solo aparece cuando toca la revisión semanal */
const _vt=vToday;vToday=function(){const p=visible()&&prog();return(p&&tocaRev(p)?`<button class="ia-prog ia-hoy" data-ia="abrir" data-rev="1"><span class="ia-ic">${ico(I.ruta,24)}</span><span><b>Revisión de tu rutina</b><span class="sub">Semana ${revis(p).length+1} de 4. Vemos qué funcionó y ajustamos.</span></span></button>`:'')+_vt()};
/* aviso el día de la revisión, junto con los demás recordatorios */
const _bs=window.buildSchedule;if(_bs)window.buildSchedule=function(){const L=_bs(),p=prog();
  if(p&&visible()&&S.settings.notif&&S.settings.notif.on&&revis(p).length<4){const f=fechaRev(p),d=DT(f);d.setHours(19,0,0,0);if(d.getTime()>Date.now()-6e5)L.push({id:'ia:rev:'+f,at:d.getTime(),title:'Revisión de tu rutina',body:'Diez minutos para ver qué funcionó esta semana.',url:'./?ia=1'})}return L};
const _hp=window.handleParams;if(_hp)window.handleParams=function(s,m){const q=new URLSearchParams(s||location.search);if(q.get('ia')){if(!m)history.replaceState(null,'',location.pathname);UI.iaC='';go('ia');return true}return _hp(s,m)};
addEventListener('load',()=>{if(/[?&]ia=/.test(location.search))setTimeout(()=>window.handleParams(),1300)});
window.rumboIA={visible,prog,datos,limpias,texto,recordar,agregar,cuando};

document.head.insertAdjacentHTML('beforeend',`<style>
body.en-ia #view{padding:0;overflow:hidden}body.en-ia #view>.container{height:100%;max-width:780px;display:block}body.en-ia .capfab,body.en-ia #quickBtn{display:none!important}
.ia{height:100%;display:flex;flex-direction:column;padding:10px 18px 12px}.ia-top{display:flex;justify-content:space-between;align-items:center;min-height:44px;gap:8px}
.ia-quien{display:flex;align-items:center;gap:10px;font-size:15px;min-height:44px}.ia-ic{width:38px;height:38px;flex:none;border-radius:12px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,var(--acc),var(--acc2))}
.ia-top .ibtn{width:44px;height:44px}.ia-msgs{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:8px 0 14px;display:flex;flex-direction:column;gap:12px}
.ia-hola{display:grid;gap:14px;margin:auto 0;padding:6px 0}.ia-hola h2{font-size:27px;line-height:1.15;text-wrap:balance}.ia-hola>.sub{font-size:15px;margin-top:-8px}
.ia-ej{display:grid;gap:8px}.ia-ej button{text-align:left;min-height:48px;padding:11px 16px;border-radius:16px;border:1px solid var(--line);background:var(--card);font-size:15px;font-weight:600}
.ia-esp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ia-esp button{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:10px;align-items:center;text-align:left;padding:12px;border-radius:18px;border:1px solid var(--line);background:var(--card)}.ia-esp .ia-ic{grid-row:1/3}.ia-esp b{font-size:15px}.ia-esp .sub{line-height:1.3}
.ia-prog{display:flex;gap:12px;align-items:center;text-align:left;width:100%;padding:14px;border-radius:18px;border:1.500px solid var(--acc);background:var(--card)}.ia-prog>span:last-child{display:grid;gap:2px}.ia-prog.act{display:grid;gap:10px}.ia-hoy{margin-bottom:14px}
.ia-sem{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}.ia-sem i{height:6px;border-radius:9px;background:var(--line)}.ia-sem .on{background:var(--ok)}.ia-sem .now{background:linear-gradient(90deg,var(--acc),var(--acc2))}
.ia-kn{justify-self:start;align-self:flex-start;text-align:left;color:var(--mut);font-size:13px;min-height:44px;padding:4px 0;overflow-wrap:anywhere}.ia-priv{color:var(--mut);font-size:13px;min-height:44px;justify-self:center}
.ia-m{max-width:88%;font-size:15.500px;line-height:1.5;overflow-wrap:anywhere}.ia-m.u{align-self:flex-end;background:var(--ink);color:var(--bg);padding:10px 15px;border-radius:20px 20px 6px 20px;white-space:pre-wrap}.ia-m.a{max-width:100%;display:grid;gap:9px}.ia-m ul,.ia-m ol,.ia-det ul,.ia-det ol{padding-left:21px;display:grid;gap:5px;margin:0}.ia-m.err{color:var(--mut);justify-items:start}
.ia-acs{display:grid;gap:8px;justify-items:stretch}.ia-ac{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:12px 14px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;align-items:center}.ia-ac.ok{border-color:var(--ok)}.ia-act{display:grid;gap:1px;min-width:0;overflow-wrap:anywhere}.ia-ac .btn{min-height:44px;padding:8px 15px}.ia-ac details{grid-column:1/-1;font-size:14px}.ia-ac summary{color:var(--mut);font-size:13px;cursor:pointer;min-height:32px;display:flex;align-items:center}.ia-ac ol{padding-left:20px;display:grid;gap:5px;margin:6px 0 2px}.ia-det{display:grid;gap:6px;overflow-wrap:anywhere}
.ia-acs>.btn{min-height:46px;font-size:14px}.ia-sug,.ia-ops{display:flex;flex-wrap:wrap;gap:8px}.ia-sug .chip,.ia-ops .chip{min-height:44px;padding:8px 15px;font-size:14px;white-space:normal;text-align:left}.ia-ops .chip[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.ia-pen{display:flex!important;gap:6px;padding:8px 2px}.ia-pen i{width:9px;height:9px;border-radius:50%;background:var(--acc);animation:iap 1.1s infinite}.ia-pen i:nth-child(2){animation-delay:.16s}.ia-pen i:nth-child(3){animation-delay:.32s}@keyframes iap{0%,60%,100%{opacity:.25;transform:none}30%{opacity:1;transform:translateY(-4px)}}
.ia-comp{display:flex;align-items:flex-end;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:26px;padding:5px;box-shadow:var(--shadow)}.ia-comp:focus-within{border-color:var(--acc)}.ia-comp textarea{border:0;background:none;resize:none;font-size:16px;line-height:1.4;padding:10px 6px 10px 14px;max-height:140px;min-height:44px}
.ia-mic,.ia-go{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;color:var(--mut)}.ia-mic.on{color:#fff;background:var(--danger)}.ia-go{color:#fff;background:linear-gradient(135deg,var(--acc),var(--acc2))}.ia-go:disabled{background:var(--line);color:var(--mut)}
.ia-pie{text-align:center;color:var(--mut);font-size:12px;padding-top:6px}.ia-hi{display:grid;text-align:left;min-width:0;flex:1;min-height:44px}.ia-hi b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:899px){.ia{padding:6px 14px calc(82px + env(safe-area-inset-bottom,0px))}body.ia-esc.en-ia .ia{padding-bottom:8px}body.ia-esc.en-ia nav#mobNav,body.ia-esc .ia-pie{display:none!important}}
@media (prefers-reduced-motion:reduce){.ia-pen i{animation:none;opacity:.6}}</style>`);
render();
})();
