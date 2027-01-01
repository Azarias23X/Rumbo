/* Datos y Ajustes ordenado: primero lo que más se usa; lo largo o poco frecuente queda plegado.
   Se carga al final: solo acomoda las tarjetas que ya dibujaron los demás módulos. */
(()=>{
/* grupo → [clave, texto del título, resumen si va plegada] */
const GRUPOS=[
  ['',[['cuenta','Tu cuenta'],['plan','Tu plan'],['invitar','Invitá y ganá','14 días para vos y para quien invites']]],
  ['Lo que más usás',[['modo','Cómo usás Rumbo',()=>'Modo '+(S.settings.modo==='simple'?'sencillo':'profundo')],['perfil','Tu perfil','Tu nombre'],['notif','Notificaciones','Recordatorios y avisos'],['camino','Tu camino','Qué secciones ves'],['deapoco','Empezar de a poco','Ver las opciones de a una'],['param','Parámetros','Límite de tareas en curso y meta del mes']]],
  ['Ayuda',[['tutorial','Tutoriales','Videos de cada sección'],['instalar','Instalar','Tenerla como una app en tu teléfono']]],
  ['Datos y avanzado',[['ia','Inteligencia Artificial','Cómo funciona la IA'],['ia2','IA incluida','Sin claves: ya viene lista'],['datos','Control Total','Exportar, importar o empezar de cero'],['opiniones','Opiniones de la gente','Lo que respondieron'],['admin','Administrador','Cobros y accesos']]]
];
function ordenar(){
  const cont=document.querySelector('#view .container')||document.getElementById('view');
  if(!cont||cont.querySelector('.aj'))return;
  const piezas=[...cont.children].flatMap(e=>e.classList.contains('g2')?[...e.children]:[e]);
  const caja=document.createElement('div');caja.className='aj';
  const titulo=e=>e.querySelector('b'),usadas=new Set();
  GRUPOS.forEach(([nombre,items])=>{
    const nodos=[];
    items.forEach(([clave,texto,resumen])=>{
      /* la de la cuenta se reconoce por su clase: con sesión iniciada se titula con el nombre de la persona */
      const card=piezas.find(e=>!usadas.has(e)&&e.classList.contains('card')&&(clave==='cuenta'?e.classList.contains('cta-card'):titulo(e)&&titulo(e).textContent.includes(texto)));
      if(!card)return;usadas.add(card);
      if(!resumen){nodos.push(card);return}
      const d=document.createElement('details');d.className='card aj-det';d.dataset.aj=clave;
      const t=titulo(card),s=document.createElement('summary');
      s.innerHTML=`<span><b>${t.innerHTML}</b><span class="sub">${typeof resumen==='function'?resumen():resumen}</span></span>`;
      t.hidden=true;d.append(s,card);
      UI.aj=UI.aj||{};d.open=!!UI.aj[clave];d.ontoggle=()=>{UI.aj[clave]=d.open};
      nodos.push(d);
    });
    if(!nodos.length)return;
    if(nombre){const h=document.createElement('div');h.className='aj-grp';h.textContent=nombre;caja.append(h)}
    caja.append(...nodos);
  });
  piezas.filter(e=>!usadas.has(e)).forEach(e=>caja.append(e));   /* lo demás (enlaces legales) queda al final */
  cont.replaceChildren(caja);
}
const _bv=bindView;
bindView=function(){_bv();if(UI.route==='settings')ordenar()};
render();
})();
