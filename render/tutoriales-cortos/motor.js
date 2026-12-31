/* Teléfono en una sola toma, toques, pasos, títulos y cierre. Coordenadas en puntos de la app (400 de ancho) */
const s=i=>T[i][0],fi=i=>T[i][1],OSC='background:radial-gradient(90% 60% at 50% 55%,#3b2b4e,#15111b)';
async function telefono({tF,tE,S,RU,C}){
 el(W,'sc','','background:linear-gradient(170deg,#fff3ec,#ffd9e6)');W.insertBefore(W.lastChild,W.firstChild);
 const P=el(W,'sc');F.push(t=>P.style.display=t<tF||t>=tE?'none':'');S.sort((a,b)=>a[0]-b[0]);
 const fo=fono(P,0,0,[]),pp=fo.querySelector('.p'),I={};for(const[,n]of S)if(!I[n]){const e=new Image();e.src='img/'+n+'.png';pp.insertBefore(e,pp.firstChild);I[n]=e}
 const R=new Set(RU);RU.forEach(t=>ev(t,'barrido',.7));
 F.push(t=>{let i=0;while(i+1<S.length&&S[i+1][0]<=t)i++;const[a,n]=S[i],k=R.has(a)?out((t-a)/.32):1;for(const q in I){I[q].style.visibility='hidden';I[q].style.transform='';I[q].style.zIndex=0}
  if(k<1&&i){const o=I[S[i-1][1]];o.style.visibility='visible';o.style.transform=`translateX(${-240*k}px)`}const e=I[n];e.style.visibility='visible';e.style.zIndex=1;e.style.transform=`translateX(${(1-k)*720}px)`});
 F.push(t=>{let v=C[0].slice(1);for(const[a,...q]of C)if(t>a){const k=io((t-a)/.6);v=v.map((x,i)=>lp(x,q[i],k))}const[z,ax,ay]=v,en=1-back((t-tF)/.55,1.1);fo.style.transform=`translate(${(540-(20+ax*1.8)*z).toFixed(2)}px,${(1080-(80+ay*1.8)*z+en*1500).toFixed(2)}px) scale(${z.toFixed(4)}) rotate(${(en*8).toFixed(2)}deg)`});
 const fr=el(W,'a','','left:0;top:0;width:1080px;height:560px;background:linear-gradient(#ffeee9 84%,#ffeee900);z-index:40');F.push(t=>fr.style.display=t>tF+.1&&t<tE?'':'none');
 const tap=(t0,x,y)=>{const e=el(fo,'tap','<i style="background:#1a142055;border:5px solid #fff;box-shadow:0 6px 18px #0005"></i><i style="border:7px solid #ff6a3d"></i>',`left:${20+x*1.8}px;top:${80+y*1.8}px`),[a,b]=e.children;ev(t0,'tic',.8);F.push(t=>{e.style.display=t<t0-.4||t>t0+.4?'none':'';const k=cl((t-t0+.4)/.3);a.style.opacity=k*cl((t0+.32-t)/.15);a.style.transform=`translate(${(1-out(k))*90}px,${(1-out(k))*120}px) scale(${t<t0?lp(1.3,.8,cl((t-t0+.12)/.12)):lp(.8,1,cl((t-t0)/.12))})`;b.style.opacity=t<t0?0:1-cl((t-t0)/.4);b.style.transform=`scale(${1+out((t-t0)/.4)*1.1})`})};
 /* recuadro que resalta una zona */
 const marco=(a,b,x,y,w,h)=>an(el(fo,'a','',`left:${20+x*1.8}px;top:${80+y*1.8}px;width:${w*1.8}px;height:${h*1.8}px;border:8px solid #ff6a3d;border-radius:26px;z-index:6;box-shadow:0 0 0 8px #ff6a3d33`),t=>t<a||t>=b?null:{s:lp(1.12,1,back((t-a)/.3)),o:cl((t-a)/.1)});
 return {fo,tap,marco};
}
const paso=(txt,a,b)=>an(el(W,'paso',txt),t=>t<a||t>=b?null:{s:back((t-a)/.3)});
const ejemplo=(a,b)=>an(el(W,'ej','Datos de ejemplo'),t=>t<a||t>=b?null:{o:cl((t-a)/.3)});
function cierre(tE,lineas,tc,fs=112){const E=el(W,'fin');F.push(t=>E.style.display=t<tE?'none':'');ev(tE,'barrido');E.style.zIndex=70;
 an(el(E,'logo','<img src="img/logo.png" style="width:100%;display:block;border-radius:72px">','top:330px'),t=>({s:back((t-tE)/.4)}));
 an(el(E,'cap',lineas,`top:710px;font-size:${fs}px;color:#fff`),t=>({y:(1-out((t-tE-.1)/.35))*60,o:cl((t-tE-.1)/.2)}));
 an(el(E,'cta','rumbopa.com','top:1130px;font-size:80px'),t=>t<tc?null:{s:back((t-tc)/.35)*(1+.015*Math.sin((t-tc)*6))});an(el(E,'cap','Gratis para empezar','top:1340px;font-size:52px;letter-spacing:-.02em;color:#fff'),t=>({o:cl((t-tc-.1)/.3)}));ev(tc,'logro')}
async function abrir(DUR){window.DUR=DUR;EV.sort((a,b)=>a[0]-b[0]);window.EVs=EV;await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));draw(0)}
const nota=(p,x,X,Y,w,h,c,fs)=>el(p,'nota',x,`left:${X}px;top:${Y}px;width:${w}px;height:${h}px;background:${PAL[c]};font-size:${fs}px`);
const escribir=(S,k,n,a,b)=>{for(let i=1;i<=n;i++)S.push([a+(b-a)*(i-1)/n,k+i]);for(let i=0;i<n;i+=2)ev(a+(b-a)*i/n,'tic',.5)};
