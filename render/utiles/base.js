const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,k)=>a+(b-a)*k,io=x=>{x=cl(x);return x<.5?4*x**3:1-(-2*x+2)**3/2},out=x=>1-(1-cl(x))**3,back=(x,s=1.7)=>{x=cl(x);return x<=0?0:1+(s+1)*(x-1)**3+s*(x-1)**2};
const D=document,W=D.getElementById('w'),F=[],EV=[];const rnd=s=>{let a=s*9301+49297;return()=>(a=(a*16807+7)%2147483647)/2147483647};
function el(p,c,html='',st=''){const e=D.createElement('div');e.className=c;e.innerHTML=html;e.style.cssText=st;(p||W).appendChild(e);return e}
/* f(t) devuelve {x,y,r,s,o}; x e y son el desplazamiento */
const an=(e,f)=>{F.push(t=>{const q=f(t);if(!q||q.o===0){e.style.visibility='hidden';return}e.style.visibility='';e.style.opacity=q.o??1;e.style.transform=`translate(${(q.x||0).toFixed(2)}px,${(q.y||0).toFixed(2)}px) rotate(${(q.r||0).toFixed(3)}deg) scale(${(q.s??1).toFixed(4)}) `+(q.t||'')});return e};
const sc=(a,b,st='',tr)=>{const e=el(W,'sc','',st);F.push(t=>{const on=t>=a&&t<b;e.style.display=on?'':'none';});return e};
const PAL=['#ffd84d','#ff9f7a','#ffa6cf','#9be7c4','#9fd0ff'];
let T;const ev=(t,k,g=1)=>EV.push([+t.toFixed(3),k,g]);
/* texto grande palabra por palabra, repartido sobre la frase i de la voz */
function cap(txt,i,hasta,o={}){const [a,b]=Array.isArray(i)?i:T[i],e=el(W,'cap',txt.split(' ').map(w=>w==='|'?'<br>':w[0]==='*'?`<span class="g">${w.slice(1).replace(/_/g,' ')}</span>`:`<span>${w.replace(/_/g,' ')}</span>`).join(''),`top:${o.y??190}px;font-size:${o.s??84}px;color:${o.c||'#1a1420'}`),L=[...e.querySelectorAll('span')],n=L.map(x=>x.textContent.length+1),tot=n.reduce((x,y)=>x+y,0);let ac=0;const at=n.map(k=>{const q=a+(b-a)*ac/tot*.95;ac+=k;return q-.05});
 F.push(t=>{const on=(o.ya||t>=a-.1)&&t<hasta;e.style.display=on?'':'none';if(!on)return;L.forEach((x,j)=>{const k=o.ya?1:cl((t-at[j])/.22);x.style.opacity=cl(k*2);x.style.transform=`translateY(${(1-out(k))*34}px) scale(${lp(.86,1,back(k))})`});e.style.opacity=cl((hasta-t)/.12)})}
window.draw=t=>F.forEach(f=>f(t));
const fono=(p,x,y,img)=>{const e=el(p,'fono',`<div class="p">${img.map(i=>`<img src="img/${i}.png">`).join('')}<div class="isla"></div></div>`,`left:${x}px;top:${y}px`);return e};
