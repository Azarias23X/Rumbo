/* Deslizar con el dedo sobre la pantalla para pasar al módulo siguiente o anterior (orden del menú). */
(()=>{
'use strict';
const view=document.getElementById('view');if(!view)return;
let x=0,y=0,t=0,vale=false;
const ocupado=e=>{
  if(e.closest('input,select,textarea,.mnw,.rpg,.mapscroll,[draggable=true],.tbl-wrap'))return true;
  for(let n=e;n&&n!==view;n=n.parentElement){if(n.scrollWidth>n.clientWidth+4&&/(auto|scroll)/.test(getComputedStyle(n).overflowX))return true}
  return false;
};
view.addEventListener('touchstart',e=>{
  const p=e.touches[0];x=p.clientX;y=p.clientY;t=Date.now();
  /* los bordes quedan libres para el gesto de "atrás" del teléfono */
  vale=e.touches.length===1&&x>24&&x<innerWidth-24&&!ocupado(e.target);
},{passive:true});
view.addEventListener('touchmove',e=>{if(e.touches.length>1)vale=false},{passive:true});
view.addEventListener('touchend',e=>{
  if(!vale)return;vale=false;
  const p=e.changedTouches[0],dx=p.clientX-x,dy=p.clientY-y;
  if(Math.abs(dx)<80||Math.abs(dx)<Math.abs(dy)*2||Date.now()-t>700||String(getSelection()))return;
  /* mismo orden que la barra de abajo y "Más"; los módulos con candado se saltean */
  const m=S.settings.modo==='simple'?{habits:true,rpg:true}:S.settings.modules;
  const cerrado=id=>document.querySelector('#sbList [data-go="'+id+'"] .nav-c')?.textContent.includes('🔒');
  const ids=['today',...MOD_LIST.filter(x=>m[x.id]).map(x=>x.id),'settings'].filter(id=>!cerrado(id));
  const i=ids.indexOf(UI.route),a=ids[i+(dx<0?1:-1)];
  if(i<0||!a)return;
  go(a);view.scrollTop=0;
  view.classList.remove('entra-der','entra-izq');void view.offsetWidth;view.classList.add(dx<0?'entra-der':'entra-izq');
},{passive:true});
view.addEventListener('animationend',e=>{if(e.target===view)view.classList.remove('entra-der','entra-izq')});
})();
