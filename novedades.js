/* Aviso corto de novedades: aparece una sola vez por persona y solo entre dos fechas. Para otro aviso: cambiar id, fechas y textos. */
(()=>{
const N={id:'2027-01',desde:'2027-01-02',hasta:'2027-01-03',titulo:'Te escuchamos',
  texto:'Tomamos en cuenta las recomendaciones de la gente que estuvo probando Rumbo y mejoramos algunas funciones para que sea más práctico.',
  lista:['Nombres más claros en cada sección','¿Marcaste una tarea sin querer? Ahora se deshace','Tu check-in ya completa el registro del día'],boton:'¡Genial!'};
const K='rumbo_novedad',vista=()=>{let l='';try{l=localStorage.getItem(K)||''}catch(e){}return l===N.id||S.settings.novedad===N.id};
const toca=()=>{const h=day(),s=S.settings;return h>=N.desde&&h<=N.hasta&&!vista()&&!!(s.nameAsked||s.userName)&&!s.caminoPend&&!(s.desde>=N.desde)};   /* quien recién llega no conoció lo de antes */
const tapado=()=>document.hidden||!!document.querySelector('.pg-d,.pg-g,.ptd,.sheet,.nvd')||(window.rumboOcupado&&rumboOcupado());
let libre=0;
function mostrar(){
  S.settings.novedad=N.id;S.settings.mnPop=day();   /* una sola ventana por día: hoy no se abre además la de tareas menores */
  try{localStorage.setItem(K,N.id)}catch(e){}save();
  const antes=document.activeElement,o=document.createElement('div');o.className='pg-d nvd';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','nvT');
  o.innerHTML=`<i class="cta" style="display:none"></i><div class="pg-dw" tabindex="-1"><img src="icons/logo.svg" alt="" width="56" height="56"><h2 id="nvT">${N.titulo}</h2><p>${N.texto}</p><ul class="nv-l">${N.lista.map(t=>`<li>${window.rumboIco?rumboIco('check-circle'):''}${t}</li>`).join('')}</ul><div class="pg-db"><button type="button" class="btn alt">${N.boton}</button></div></div>`;
  const salir=()=>{removeEventListener('keydown',tecla,true);o.remove();antes&&antes.focus&&antes.focus({preventScroll:true})},b=o.querySelector('button'),
    tecla=e=>{if(e.key==='Escape'){e.stopPropagation();salir()}else if(e.key==='Tab'){e.preventDefault();b.focus()}};
  b.onclick=salir;o.onclick=e=>{if(e.target===o)salir()};addEventListener('keydown',tecla,true);document.body.appendChild(o);o.querySelector('.pg-dw').focus({preventScroll:true});
}
const reloj=setInterval(()=>{if(day()>N.hasta||vista())return clearInterval(reloj);if(!toca()||tapado()){libre=0;return}if(++libre>=4)mostrar()},1000);
document.head.insertAdjacentHTML('beforeend','<style>.nv-l{list-style:none;margin:2px 0;padding:0;display:grid;gap:9px;text-align:left;width:100%;font-weight:600;font-size:14.5px}.nv-l li{display:flex;gap:10px;align-items:center}.nv-l .ri{width:24px;height:24px;color:#e0592c}</style>');
})();
