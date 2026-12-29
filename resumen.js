/* Resumen semanal para compartir. Se abre los domingos a las 18:00 y cambia de estilo cada semana.
   La imagen nunca incluye dinero, nombres de tareas ni datos de salud. */
(()=>{
const W=720,H=1280,HORA=18;
const DIAS=['L','M','M','J','V','S','D'],LARGOS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'],MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const mas=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const lunesDe=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());return mas(x,-((x.getDay()+6)%7))};
const apertura=l=>{const x=mas(l,6);x.setHours(HORA,0,0,0);return x};
/* semana cuyo resumen ya se puede abrir */
const semanaLista=(ahora=new Date())=>{const l=lunesDe(ahora);return ahora>=apertura(l)?l:mas(l,-7)};
const proxima=(ahora=new Date())=>{const l=lunesDe(ahora);return ahora<apertura(l)?apertura(l):apertura(mas(l,7))};

/* ---------- datos ---------- */
function datos(lun){
  const dias=[0,1,2,3,4,5,6].map(i=>iso(mas(lun,i))),en=f=>f&&dias.indexOf(String(f).slice(0,10)),por=[0,0,0,0,0,0,0];
  let tareas=0,habitos=0,checkins=0,xp=0;
  const suma=(f,n=1)=>{const i=en(f);if(i>=0){por[i]+=n;return true}return false};
  (S.tasks||[]).forEach(t=>{if(t.status==='done'&&suma(t.doneAt||t.updatedAt,2))tareas++});
  (S.minor||[]).forEach(m=>{if(m.done&&suma(m.doneAt))tareas++});
  (S.habits||[]).forEach(h=>(h.checks||[]).forEach(f=>{if(suma(f))habitos++}));
  const log=(S.coach&&S.coach.log)||{};dias.forEach((f,i)=>{if(log[f]){checkins++;por[i]++}});
  const g=S.rpg||{};dias.forEach((f,i)=>{
    const n=g.xpDia&&g.xpDia[f]!=null?g.xpDia[f]:(g.events||[]).filter(e=>e.ts===f).reduce((a,e)=>a+(parseInt(String(e.text).slice(1))||0),0);
    xp+=n;if(n>0&&!por[i])por[i]=1});
  const activos=por.filter(Boolean).length,max=Math.max(...por),puntos=tareas*2+habitos+activos*3+checkins;
  const [titulo,frase]=puntos>=40?['Semana imparable','No te paró nadie.']:puntos>=22?['Semana firme','Paso a paso, con todo.']:puntos>=8?['En marcha','Ya arrancaste. Seguí así.']:['Semana tranquila','La próxima es tuya.'];
  const fin=mas(lun,6),rango=lun.getMonth()===fin.getMonth()?`${lun.getDate()} al ${fin.getDate()} ${MESES[fin.getMonth()]}`:`${lun.getDate()} ${MESES[lun.getMonth()]} al ${fin.getDate()} ${MESES[fin.getMonth()]}`;
  return {id:iso(lun),nombre:((S.settings.userName||'').trim().split(' ')[0])||'Aventurero',rango,tareas,habitos,checkins,xp,por,max,activos,puntos,titulo,frase,
    racha:g.streak||0,nivel:typeof lvl==='function'?lvl():1,mejor:max?LARGOS[por.indexOf(max)]:'—',vacio:!puntos&&!xp};
}

/* ---------- herramientas de dibujo ---------- */
const az=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const cl=v=>Math.max(0,Math.min(1,v));
const sale=v=>1-Math.pow(1-cl(v),3);
const rebote=v=>{v=cl(v);const c=1.9;return 1+(c+1)*Math.pow(v-1,3)+c*Math.pow(v-1,2)};
const num=(n,t,ini=.5,dur=1.2)=>Math.round(n*sale((t-ini)/dur));
const SANS="'Plus Jakarta Sans',system-ui,sans-serif",EPIC="'Cinzel',Georgia,serif",LIBRO="'IM Fell English',Georgia,serif",MONO="ui-monospace,'Courier New',monospace";
function txt(c,s,x,y,px,o={}){
  let p=px;const f=()=>c.font=`${o.it?'italic ':''}${o.w||800} ${p}px ${o.f||SANS}`;f();
  if(o.max)while(c.measureText(s).width>o.max&&p>10){p-=2;f()}
  c.textAlign=o.a||'center';c.textBaseline=o.b||'alphabetic';
  if(o.borde){c.lineWidth=o.borde[1];c.strokeStyle=o.borde[0];c.lineJoin='round';c.strokeText(s,x,y)}
  c.fillStyle=o.c||'#fff';c.fillText(s,x,y);
}
function caja(c,x,y,w,h,r,fill,borde,lw){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(borde){c.strokeStyle=borde;c.lineWidth=lw||2;c.stroke()}}
function circ(c,x,y,r,fill){c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fillStyle=fill;c.fill()}
function grad(c,x0,y0,x1,y1,...col){const g=c.createLinearGradient(x0,y0,x1,y1);col.forEach((k,i)=>g.addColorStop(i/(col.length-1),k));return g}
function fondo(c,...col){c.fillStyle=col.length>1?grad(c,0,0,0,H,...col):col[0];c.fillRect(0,0,W,H)}
function en(c,x,y,s,r,fn){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,s);fn();c.restore()}
const imgs={};
function cargar(){
  const l=['capa','body','brows','eyes','eyesc','smile','open','hat_base'].map(n=>imgs[n]?null:new Promise(r=>{const i=new Image();i.onload=()=>{imgs[n]=i;r()};i.onerror=r;i.src='mapa/aldo_'+n+'.webp'})).filter(Boolean);
  const f=document.fonts?Promise.all([`800 40px ${SANS}`,`800 40px ${EPIC}`,`40px ${LIBRO}`].map(x=>document.fonts.load(x).catch(()=>{}))):null;
  return Promise.race([Promise.all([...l,f]),new Promise(r=>setTimeout(r,2500))]);
}
/* Aldo parado con los pies en (x,y) y de alto h */
function aldo(c,x,y,h,t,o={}){
  const s=h/450,salto=o.quieto?0:Math.abs(Math.sin(t*3.2))*h*.035;
  const ojos=(t%3.1)<.14?'eyesc':'eyes',boca=o.boca||(t<2.4?'open':'smile');
  if(o.sombra!==false){c.save();c.globalAlpha=.22;c.beginPath();c.ellipse(x,y,h*.22*(1-salto/h*2),h*.035,0,0,7);c.fillStyle='#000';c.fill();c.restore()}
  c.save();c.translate(x-240*s,y-559*s-salto);
  ['capa','body','brows',ojos,boca,'hat_base'].forEach(n=>imgs[n]&&c.drawImage(imgs[n],0,0,480*s,600*s));
  c.restore();
}
const cifras=d=>[['tareas hechas',d.tareas],['hábitos marcados',d.habitos],['días activos',d.activos],['XP ganados',d.xp]];
const firma=(c,col='#fff',y=H-34)=>txt(c,'rumbopa.com',W/2,y,26,{c:col,w:700});

/* ---------- los 12 estilos ---------- */
const ESTILOS=[
{id:'neon',n:'Noche de neón',draw(c,d,t){
  fondo(c,'#0b0620','#1b0b3a','#3a0d4f');
  c.save();c.shadowColor='#ff2fa8';c.shadowBlur=40;circ(c,360,610,170,grad(c,0,440,0,780,'#ffd166','#ff2fa8'));c.restore();
  c.fillStyle='#1b0b3a';for(let i=0;i<7;i++)c.fillRect(180,640+i*22,360,4+i*1.6);
  c.fillStyle='#0b0620';c.fillRect(0,760,W,H-760);c.strokeStyle='#2ff3ff';c.lineWidth=2;
  for(let i=-8;i<=8;i++){c.beginPath();c.moveTo(360+i*26,760);c.lineTo(360+i*190,H);c.stroke()}
  for(let i=0;i<9;i++){const k=((i+t*.6)%9)/9,y=760+k*k*520;c.globalAlpha=.3+k*.7;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.globalAlpha=1;
  const brillo=(s,x,y,px,col)=>{c.save();c.shadowColor=col;c.shadowBlur=26;txt(c,s,x,y,px,{c:'#fff',max:660});c.restore()};
  brillo(d.titulo.toUpperCase(),360,130,64,'#ff2fa8');txt(c,d.nombre+' · '+d.rango,360,180,28,{c:'#9ff6ff',w:600});
  cifras(d).forEach(([n,v],i)=>{const x=i%2?375:45,y=(i<2?230:880)+(i<2?0:(i>1?0:0))+(i===1||i===3?0:0);const yy=i<2?225:900;const k=rebote((t-.4-i*.18)/.6);
    en(c,x+150,yy+85,k,0,()=>{caja(c,-150,-85,300,170,22,'#12082ecc',i%2?'#2ff3ff':'#ff2fa8',4);brillo(String(num(v,t,.5+i*.18)),0,8,84,i%2?'#2ff3ff':'#ff2fa8');txt(c,n,0,54,25,{c:'#d9ccff',w:600})})});
  aldo(c,360,860,360,t,{sombra:false});
  txt(c,'Racha de '+d.racha+' · Nivel '+d.nivel,360,1130,34,{c:'#fff'});txt(c,d.frase,360,1180,28,{c:'#ff9fd6',w:600});firma(c,'#9ff6ff');
}},
{id:'pergamino',n:'Crónica del Reino',draw(c,d,t){
  fondo(c,'#3a2410','#6b4115');const a=sale(t/1.1),alto=1150*a;
  caja(c,60,60,600,alto,8,'#ecdcae');for(let i=0;i<60;i++){c.globalAlpha=.07;circ(c,70+az(i)*580,70+az(i+9)*Math.max(0,alto-20),10+az(i+3)*40,'#8a5a1c')}c.globalAlpha=1;
  caja(c,40,35,640,46,23,'#8a5a1c');caja(c,40,40+alto,640,46,23,'#8a5a1c');
  c.save();c.beginPath();c.rect(60,60,600,alto);c.clip();
  txt(c,'CRÓNICA DEL REINO',360,160,44,{f:EPIC,c:'#3b2410',max:540});txt(c,'semana del '+d.rango,360,205,30,{f:LIBRO,c:'#6b4115',w:400,it:1});
  txt(c,'Aquí consta que '+d.nombre,360,265,34,{f:LIBRO,c:'#3b2410',w:400,max:520});
  aldo(c,360,620,330,t);
  [['Gestas cumplidas',d.tareas],['Rituales sostenidos',d.habitos],['Días en pie',d.activos+' de 7'],['Experiencia',d.xp+' XP'],['Nivel alcanzado',d.nivel]].forEach(([n,v],i)=>{const y=690+i*66,k=sale((t-.9-i*.25)/.5);
    c.globalAlpha=k;txt(c,n,110-30*(1-k),y,32,{a:'left',f:LIBRO,c:'#3b2410',w:400});txt(c,String(v),610,y,36,{a:'right',f:EPIC,c:'#7a2e12'});c.fillStyle='#6b411555';c.fillRect(110,y+16,500,2);c.globalAlpha=1});
  txt(c,'«'+d.frase+'»',360,1055,32,{f:LIBRO,c:'#3b2410',w:400,it:1,max:520});
  if(t>2.4){en(c,540,1130,rebote((t-2.4)/.5),-.15,()=>{circ(c,0,0,62,'#9b2a14');circ(c,0,0,48,'#b93a1c');txt(c,'R',0,18,52,{f:EPIC,c:'#ffd9a0'})})}
  txt(c,d.titulo,270,1145,34,{f:EPIC,c:'#7a2e12',max:340});c.restore();firma(c,'#ecdcae',H-24);
}},
{id:'cosmos',n:'Viaje espacial',draw(c,d,t){
  fondo(c,'#03040f','#0a1038','#1a1450');
  for(let i=0;i<140;i++){c.globalAlpha=.3+.7*Math.abs(Math.sin(t*2+i));circ(c,az(i)*W,(az(i+500)*H+t*20*(1+az(i+7)*2))%H,1+az(i+2)*2.5,'#fff')}c.globalAlpha=1;
  txt(c,'Misión cumplida, '+d.nombre,360,120,42,{max:660});txt(c,d.rango,360,166,28,{c:'#a9b4ff',w:600});
  c.save();c.translate(360,600);
  [[170,'#ff6a3d',d.tareas,'tareas',.55],[245,'#2ff3c0',d.habitos,'hábitos',-.4],[320,'#b98bff',d.xp,'XP',.28]].forEach(([r,col,v,n,vel],i)=>{
    c.strokeStyle=col+'55';c.lineWidth=3;c.beginPath();c.arc(0,0,r*sale(t/1),0,7);c.stroke();
    const a=i*2.1+t*vel,x=Math.cos(a)*r*sale(t/1),y=Math.sin(a)*r*sale(t/1);circ(c,x,y,58,col);circ(c,x-18,y-18,18,'#ffffff44');
    txt(c,String(num(v,t,.6+i*.3)),x,y+8,44,{c:'#0a1038'});txt(c,n,x,y+34,19,{c:'#0a1038',w:700})});
  c.restore();
  circ(c,360,600,105,grad(c,260,500,460,700,'#3a4bd1','#14206e'));aldo(c,360,690,200,t,{sombra:false});
  txt(c,d.titulo,360,1050,62,{max:660});txt(c,d.activos+' de 7 días en órbita · racha '+d.racha,360,1105,30,{c:'#a9b4ff',w:600});txt(c,d.frase,360,1155,30,{c:'#ffd166',w:600});firma(c,'#a9b4ff');
}},
{id:'revista',n:'Tapa de revista',draw(c,d,t){
  fondo(c,'#ff5a36');c.fillStyle='#ffd23f';c.beginPath();c.moveTo(0,H);c.lineTo(W,H);c.lineTo(W,520+200*(1-sale(t)));c.lineTo(0,860+200*(1-sale(t)));c.fill();
  en(c,360,210-260*(1-rebote(t/.8)),1,0,()=>txt(c,'RUMBO',0,0,200,{c:'#fff8ec',max:680}));
  txt(c,'EDICIÓN SEMANAL · '+d.rango.toUpperCase(),360,262,26,{c:'#3b1206',w:700,max:660});c.fillStyle='#3b1206';c.fillRect(40,285,640,5);
  aldo(c,450,1120,800,t,{quieto:false});
  const nota=(a,b,y,i)=>{const k=sale((t-.8-i*.3)/.6);en(c,40-320*(1-k),y,1,0,()=>{txt(c,a,0,0,104,{a:'left',c:'#3b1206'});txt(c,b,4,36,27,{a:'left',c:'#3b1206',w:700})})};
  nota(String(num(d.tareas,t,.9)),'tareas liquidadas',420,0);nota(String(num(d.habitos,t,1.2)),'hábitos al día',590,1);nota(d.activos+'/7',"días en acción",760,2);
  caja(c,30,1085,660,125,14,'#3b1206');txt(c,d.titulo.toUpperCase(),360,1145,48,{c:'#ffd23f',max:620});txt(c,d.nombre+': «'+d.frase+'»',360,1188,28,{c:'#fff8ec',w:600,max:620});firma(c,'#3b1206',H-22);
}},
{id:'arcade',n:'Arcade 8 bits',draw(c,d,t){
  fondo(c,'#101028');c.fillStyle='#1d1d46';for(let x=0;x<W;x+=40)for(let y=0;y<H;y+=40)if(((x+y)/40)%2===0)c.fillRect(x,y,40,40);
  for(let i=0;i<26;i++){c.fillStyle=['#ffd23f','#4cff9a','#ff5fa2','#53c7ff'][i%4];c.fillRect(Math.floor(az(i)*36)*20,(Math.floor((az(i+40)*H+t*90)/20)*20)%H,10,10)}
  const px=(s,y,p,col,a)=>txt(c,s,a==='l'?70:a==='r'?650:360,y,p,{f:MONO,c:col,w:900,a:a==='l'?'left':a==='r'?'right':'center',max:640,borde:['#000',8]});
  px('PUNTAJE',110,44,'#53c7ff');px(String(num(d.puntos*125,t,.4,2)).padStart(6,'0'),205,100,'#ffd23f');
  if(Math.floor(t*3)%2||t>3)px(d.puntos>=40?'¡NUEVO RÉCORD!':'NIVEL '+d.nivel+' SUPERADO',265,36,'#ff5fa2');
  aldo(c,360,640,340,Math.floor(t*6)/6,{sombra:false});c.fillStyle='#4cff9a';for(let x=0;x<W;x+=40){c.fillRect(x,640,36,22);c.fillStyle=x%80?'#4cff9a':'#2fbd6e'}
  [['TAREAS',d.tareas,30],['HÁBITOS',d.habitos,60],['DÍAS',d.activos,7],['RACHA',d.racha,14]].forEach(([n,v,m],i)=>{const y=750+i*92;px(n,y,30,'#fff','l');px(String(num(v,t,.8+i*.25)),y,34,'#ffd23f','r');
    const llenos=Math.round(16*cl(v/m)*sale((t-.8-i*.25)/1.2));for(let k=0;k<16;k++){c.fillStyle=k<llenos?['#53c7ff','#4cff9a','#ffd23f','#ff5fa2'][i]:'#33335e';c.fillRect(70+k*36.5,y+16,31,24)}});
  px(d.nombre.toUpperCase()+' · '+d.rango.toUpperCase(),1165,28,'#fff');px(d.titulo.toUpperCase(),1210,32,'#4cff9a');firma(c,'#8c8cc8',H-22);
}},
{id:'vinilo',n:'Tu disco de la semana',draw(c,d,t){
  fondo(c,'#1e5c4f','#0e2b2a');
  txt(c,'EL DISCO DE TU SEMANA',360,100,30,{c:'#ffe9b0',w:700});txt(c,d.titulo,360,170,64,{max:660});txt(c,d.nombre+' · '+d.rango,360,215,28,{c:'#bfe6da',w:600});
  const e=rebote(t/.9);en(c,360,500,e,t*1.4,()=>{circ(c,0,0,240,'#0b0b0d');c.strokeStyle='#2c2c33';c.lineWidth=2;for(let r=115;r<232;r+=11){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
    c.strokeStyle='#ffffff30';c.lineWidth=60;c.beginPath();c.arc(0,0,175,-.5,.15);c.stroke();c.beginPath();c.arc(0,0,175,2.64,3.3);c.stroke();circ(c,0,0,100,grad(c,-100,-100,100,100,'#ff6a3d','#e8368f'));txt(c,'RUMBO',0,-66,24);txt(c,'LADO A',0,86,18,{w:700})});
  c.save();c.beginPath();c.arc(360,500,54,0,7);c.clip();aldo(c,360,614,196,t,{quieto:true,sombra:false});c.restore();
  cifras(d).forEach(([n,v],i)=>{const y=830+i*70,k=sale((t-1-i*.22)/.5);c.globalAlpha=k;txt(c,'0'+(i+1),60,y,28,{a:'left',c:'#ffb38a',f:MONO});txt(c,n[0].toUpperCase()+n.slice(1),130,y,34,{a:'left',w:700});txt(c,String(num(v,t,1+i*.22)),660,y,38,{a:'right',c:'#ffe9b0'});c.fillStyle='#ffffff22';c.fillRect(60,y+22,600,2);c.globalAlpha=1});
  for(let i=0;i<30;i++){const h=14+Math.abs(Math.sin(t*5+i*.7))*(20+az(i)*55);caja(c,62+i*20,1190-h,12,h,6,'#ff8a5c')}firma(c,'#bfe6da');
}},
{id:'comic',n:'Historieta',draw(c,d,t){
  fondo(c,'#ffd43b');c.fillStyle='#f59f00';for(let y=0;y<H;y+=34)for(let x=(y/34%2)*17;x<W;x+=34)circ(c,x,y,3+5*(y/H),'#f59f0099');
  const panel=(x,y,w,h,col,k,r)=>{en(c,x+w/2,y+h/2,rebote(k),r,()=>{caja(c,-w/2+10,-h/2+12,w,h,6,'#111');caja(c,-w/2,-h/2,w,h,6,col,'#111',8)})};
  const b=(x,y,r,col)=>{c.beginPath();for(let i=0;i<28;i++){const a=i/28*6.283,rr=i%2?r:r*.76;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();c.fillStyle=col;c.fill();c.lineWidth=7;c.strokeStyle='#111';c.stroke()};
  panel(30,30,660,150,'#fff',t/.5,-.015);txt(c,'LAS AVENTURAS DE '+d.nombre.toUpperCase(),360,100,44,{c:'#111',max:620});txt(c,'Episodio del '+d.rango,360,148,28,{c:'#e03131',w:700});
  panel(30,205,320,330,'#74c0fc',(t-.4)/.5,.02);if(t>.7){b(190,355,135*rebote((t-.7)/.5),'#fff');txt(c,String(num(d.tareas,t,.8)),190,390,104,{c:'#e03131',borde:['#111',9]});txt(c,'¡TAREAS!',190,508,36,{c:'#111'})}
  panel(372,205,318,330,'#ff8787',(t-.8)/.5,-.025);if(t>1.1){b(531,355,135*rebote((t-1.1)/.5),'#fff');txt(c,String(num(d.habitos,t,1.2)),531,390,104,{c:'#1971c2',borde:['#111',9]});txt(c,'¡HÁBITOS!',531,508,36,{c:'#111'})}
  panel(30,562,660,500,'#b2f2bb',(t-1.3)/.5,0);aldo(c,215,1045,450,t);
  if(t>1.8)en(c,500,700,rebote((t-1.8)/.45),0,()=>{caja(c,-170,-95,340,190,70,'#fff','#111',7);c.beginPath();c.moveTo(-90,88);c.lineTo(-170,160);c.lineTo(-30,92);c.fillStyle='#fff';c.fill();c.stroke();txt(c,d.activos+' de 7 días',0,-10,44,{c:'#111'});txt(c,d.frase,0,42,26,{c:'#111',w:700,max:300})});
  if(t>2.2)en(c,510,940,rebote((t-2.2)/.4),-.12,()=>{txt(c,'¡PUM!',0,0,108,{c:'#ffd43b',borde:['#111',16]});txt(c,'+'+d.xp+' XP',0,62,46,{c:'#fff',borde:['#111',10]})});
  panel(30,1090,660,130,'#111',(t-1.8)/.5,.012);txt(c,d.titulo.toUpperCase(),360,1172,50,{c:'#ffd43b',max:610});firma(c,'#111',H-18);
}},
{id:'ticket',n:'El ticket',draw(c,d,t){
  fondo(c,'#e8590c','#c2255c');const sal=1100*sale(t/2.2);
  c.save();c.beginPath();c.rect(0,110,W,H);c.clip();c.translate(0,110-1100+sal);
  c.fillStyle='#fffdf6';c.beginPath();c.moveTo(90,0);c.lineTo(630,0);c.lineTo(630,1060);for(let i=0;i<=18;i++)c.lineTo(630-i*30,i%2?1086:1060);c.closePath();c.fill();
  const l=(a,b,y,p=30)=>{txt(c,a,130,y,p,{a:'left',f:MONO,c:'#222',w:700});if(b!=null)txt(c,String(b),590,y,p,{a:'right',f:MONO,c:'#222',w:900})},rayas=y=>txt(c,'- '.repeat(15),360,y,28,{f:MONO,c:'#888'});
  txt(c,'RUMBO S.A.',360,90,52,{f:MONO,c:'#222'});txt(c,'almacén de logros',360,128,26,{f:MONO,c:'#555',w:400});rayas(170);
  l('CLIENTE',d.nombre.slice(0,14),215,26);l('SEMANA',d.rango,255,26);rayas(295);
  l('Tareas hechas',d.tareas,350);l('Hábitos marcados',d.habitos,400);l('Check-ins',d.checkins,450);l('Días activos',d.activos+'/7',500);l('Mejor día',d.mejor,550);rayas(600);
  l('TOTAL XP',d.xp,665,44);l('Racha',d.racha,720);l('Nivel',d.nivel,765);rayas(810);
  txt(c,d.titulo.toUpperCase(),360,865,36,{f:MONO,c:'#222',max:480});txt(c,d.frase,360,905,24,{f:MONO,c:'#555',w:400,max:480});
  for(let i=0,x=150;x<570;i++){const a=3+az(i)*9;c.fillStyle='#222';c.fillRect(x,940,a,70);x+=a+4+az(i+5)*6}txt(c,'rumbopa.com',360,1045,24,{f:MONO,c:'#222'});c.restore();
  caja(c,50,70,620,60,30,'#2b2b33');caja(c,80,106,560,14,7,'#000');if(t>2.2)aldo(c,652,1272,215*rebote((t-2.2)/.6),t);
}},
{id:'montana',n:'La cumbre',draw(c,d,t){
  fondo(c,'#ffb36b','#ffdca8','#bfe3f5');circ(c,560,260+120*(1-sale(t/1.5)),80,'#fff3c4');
  for(let i=0;i<5;i++){const x=(az(i)*900+t*(12+i*4))%900-90,y=250+i*48;c.globalAlpha=.8;circ(c,x,y,30,'#fff');circ(c,x+34,y+6,40,'#fff');circ(c,x+72,y,28,'#fff')}c.globalAlpha=1;
  const m=(pts,col)=>{c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.lineTo(W,H);c.lineTo(0,H);c.fillStyle=col;c.fill()};
  m([[0,780],[170,560],[330,800],[560,520],[720,720]],'#8b7bb5');m([[0,980],[400,400],[720,900]],'#5b4b8a');m([[318,519],[400,400],[476,519],[440,500],[405,535],[370,495]],'#fff');m([[0,1010],[240,900],[520,1040],[720,940]],'#2f6b4f');
  const ruta=[[90,1000],[260,880],[190,780],[330,700],[280,610],[400,405]],logro=cl(d.activos/7),pos=k=>{const s=k*(ruta.length-1),i=Math.min(ruta.length-2,Math.floor(s)),f=s-i;return[ruta[i][0]+(ruta[i+1][0]-ruta[i][0])*f,ruta[i][1]+(ruta[i+1][1]-ruta[i][1])*f]};
  c.setLineDash([14,12]);c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();ruta.forEach(p=>c.lineTo(...p));c.stroke();c.setLineDash([]);
  const k=logro*sale((t-.6)/2.2),[ax,ay]=pos(k);
  c.fillStyle='#3b2410';c.fillRect(398,320,7,85);c.fillStyle='#e8368f';c.beginPath();c.moveTo(405,322);c.lineTo(470,340+Math.sin(t*6)*5);c.lineTo(405,362);c.fill();
  aldo(c,ax,ay+8,170,t);
  txt(c,d.nombre+', subiste '+Math.round(logro*100*sale((t-.6)/2.2))+' %',360,115,48,{c:'#3b2410',max:660});txt(c,d.activos+' de 7 días · '+d.rango,360,164,28,{c:'#6b4115',w:700});
  cifras(d).forEach(([n,v],i)=>{const x=40+(i%2)*330,y=1050+Math.floor(i/2)*92;caja(c,x,y,310,80,18,'#ffffffee');txt(c,String(num(v,t,.8+i*.2)),x+22,y+55,46,{a:'left',c:'#2f6b4f'});txt(c,n,x+120,y+50,22,{a:'left',c:'#3b2410',w:700,max:175})});
  txt(c,d.titulo,360,230,36,{c:'#7a2e12'});firma(c,'#fff',H-20);
}},
{id:'fiesta',n:'Fiesta',draw(c,d,t){
  fondo(c,'#7048e8','#e8368f','#ff6a3d');
  for(let i=0;i<7;i++){const x=60+i*100+Math.sin(t+i)*14,y=((1500-t*(90+az(i)*60)-az(i+3)*600)%1500+1500)%1500-80;c.strokeStyle='#ffffff66';c.lineWidth=2;c.beginPath();c.moveTo(x,y+52);c.quadraticCurveTo(x+14,y+95,x,y+140);c.stroke();c.beginPath();c.ellipse(x,y,40,52,0,0,7);c.fillStyle=['#ffd43b','#63e6be','#74c0fc','#ffa8a8'][i%4]+'cc';c.fill()}
  for(let i=0;i<150;i++){const v=200+az(i+1)*260,y=(az(i+2)*H+t*v)%H,x=az(i)*W+Math.sin(t*3+i)*18;en(c,x,y,1,t*4+i,()=>{c.fillStyle=['#ffd43b','#63e6be','#fff','#74c0fc'][i%4];c.fillRect(-7,-3,14,7+Math.abs(Math.sin(t*5+i))*6)})}
  txt(c,'¡Bien ahí, '+d.nombre+'!',360,135,60,{max:660,borde:['#4a1d96',10]});
  const g=rebote((t-.5)/.7);en(c,360,370,g,Math.sin(t*2)*.03,()=>{circ(c,0,0,185,'#fff');txt(c,String(num(d.tareas+d.habitos,t,.6,1.6)),0,30,150,{c:'#e8368f'});txt(c,'logros en la semana',0,90,28,{c:'#4a1d96',max:320})});
  aldo(c,360,940,380,t*1.8);
  [[d.tareas,'tareas'],[d.habitos,'hábitos'],[d.xp,'XP']].forEach(([v,n],i)=>{const x=40+i*220;en(c,x+100,1040,rebote((t-1.2-i*.2)/.5),0,()=>{caja(c,-100,-65,200,130,24,'#ffffffee');txt(c,String(num(v,t,1.2+i*.2)),0,8,62,{c:'#4a1d96',max:180});txt(c,n,0,44,24,{c:'#e8368f'})})});
  txt(c,d.titulo,360,1165,46,{borde:['#4a1d96',8],max:660});txt(c,d.rango,360,1205,24,{w:700,borde:['#4a1d96',5]});firma(c,'#fff',H-22);
}},
{id:'jardin',n:'Tu jardín',draw(c,d,t){
  fondo(c,'#cdeffd','#e9fbe5');circ(c,120,150,62,'#ffd43b');c.strokeStyle='#ffd43b';c.lineWidth=8;for(let i=0;i<10;i++){const a=i*.628+t*.4;c.beginPath();c.moveTo(120+Math.cos(a)*80,150+Math.sin(a)*80);c.lineTo(120+Math.cos(a)*108,150+Math.sin(a)*108);c.stroke()}
  txt(c,'El jardín de',450,120,30,{c:'#2b5e3a',w:700});txt(c,d.nombre,450,178,58,{c:'#1f4d2c',max:400});txt(c,d.rango,450,220,26,{c:'#4b7a58',w:600});
  c.fillStyle='#8c5a33';c.fillRect(0,900,W,380);c.fillStyle='#69b34c';c.beginPath();c.moveTo(0,900);for(let x=0;x<=W;x+=60)c.quadraticCurveTo(x-30,866,x,900);c.lineTo(W,925);c.lineTo(0,925);c.fill();
  d.por.forEach((v,i)=>{const x=66+i*98,g=sale((t-.3-i*.18)/1.1),alto=v?(150+330*v/(d.max||1))*g:34*g,sx=Math.sin(t*1.7+i)*9*g;
    c.strokeStyle='#2f9e44';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(x,900);c.quadraticCurveTo(x-sx,900-alto*.55,x+sx,900-alto);c.stroke();
    if(v){[[-1,.35],[1,.55]].forEach(([s,h])=>{c.beginPath();c.ellipse(x+s*22,900-alto*h,26*g,12*g,s*-.5,0,7);c.fillStyle='#51cf66';c.fill()});
      const col=['#ff6a3d','#e8368f','#7048e8','#f59f00'][i%4],r=rebote((t-1.2-i*.18)/.5);en(c,x+sx,900-alto,r,t*.5+i,()=>{for(let k=0;k<6;k++){const a=k*1.047;circ(c,Math.cos(a)*27,Math.sin(a)*27,20,col)}circ(c,0,0,19,'#ffe066')})}
    txt(c,DIAS[i],x,958,32,{c:'#fff'})});
  aldo(c,610,1240,250,t);
  txt(c,d.activos+' flores esta semana',40,1040,42,{a:'left',max:500});txt(c,d.tareas+' tareas · '+d.habitos+' hábitos · '+d.xp+' XP',40,1092,28,{a:'left',c:'#ffe8cc',w:700,max:500});txt(c,d.titulo,40,1155,46,{a:'left',c:'#ffe066',max:460});txt(c,d.frase,40,1198,26,{a:'left',w:600,max:460});firma(c,'#ffe8cc',H-22);
}},
{id:'carta',n:'Carta coleccionable',draw(c,d,t){
  fondo(c,'#15121f','#2b2440');const rareza=d.puntos>=40?['LEGENDARIA','#ffd43b','#f08c00']:d.puntos>=22?['ÉPICA','#e599f7','#7048e8']:d.puntos>=8?['RARA','#74c0fc','#1971c2']:['COMÚN','#ced4da','#5c677a'];
  for(let i=0;i<26;i++){const a=i/26*6.283+t*.25;c.strokeStyle=rareza[1]+'22';c.lineWidth=16;c.beginPath();c.moveTo(360,640);c.lineTo(360+Math.cos(a)*900,640+Math.sin(a)*900);c.stroke()}
  const giro=sale(t/1.1),sx=Math.abs(Math.cos((1-giro)*9.42))*.97+.03;
  c.save();c.translate(360,640);c.scale(sx,1);c.translate(-360,-640);
  caja(c,55,80,610,1120,40,grad(c,55,80,665,1200,rareza[1],rareza[2],rareza[1]));caja(c,80,105,560,1070,26,'#fffaf0');
  txt(c,d.nombre,110,175,52,{a:'left',c:'#222',max:360});txt(c,'NV '+d.nivel,610,175,44,{a:'right',c:rareza[2]});
  caja(c,110,200,500,500,18,grad(c,0,200,0,700,rareza[2],'#1f1b33'));c.save();c.beginPath();c.roundRect(110,200,500,500,18);c.clip();for(let i=0;i<40;i++)circ(c,110+az(i)*500,200+((az(i+4)*500-t*40)%500+500)%500,2+az(i+8)*4,'#ffffffaa');aldo(c,360,690,500,t);c.restore();
  caja(c,190,680,340,54,27,rareza[2]);txt(c,rareza[0],360,718,30);
  [['Disciplina',d.habitos,40],['Acción',d.tareas,25],['Constancia',d.activos,7],['Poder (XP)',d.xp,400]].forEach(([n,v,m],i)=>{const y=795+i*68,k=sale((t-1.2-i*.2)/.9);txt(c,n,110,y,28,{a:'left',c:'#222',w:700});caja(c,300,y-22,240,24,12,'#e9e2d0');caja(c,300,y-22,Math.max(24,240*cl(v/m)*k),24,12,rareza[2]);txt(c,String(Math.round(v*k)),610,y,32,{a:'right',c:'#222'})});
  txt(c,d.titulo,360,1090,38,{c:'#222',max:500});txt(c,d.rango+' · rumbopa.com',360,1135,24,{c:'#666',w:600});
  const hx=((t*.45)%2)*900-250;c.save();c.beginPath();c.roundRect(55,80,610,1120,40);c.clip();c.fillStyle=grad(c,hx,0,hx+220,120,'#ffffff00','#ffffff55','#ffffff00');c.fillRect(0,0,W,H);c.restore();c.restore();
}}
];

const semilla=()=>{if(S.resumen==null)S.resumen={vistos:{},semilla:Math.floor(Math.random()*12)};return S.resumen};
const estiloDe=lun=>ESTILOS[(Math.round(lun.getTime()/6048e5)+semilla().semilla)%ESTILOS.length];
function pintar(cv,est,d,t){const c=cv.getContext('2d');c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.globalAlpha=1;c.setLineDash([]);est.draw(c,d,t)}

/* ---------- el cofre ---------- */
const clavos=(xs,y)=>xs.map(x=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#fff1b8" stroke="#7a4a0b" stroke-width="1.4"/>`).join('');
const COFRE=`<svg viewBox="0 0 220 190" aria-hidden="true">
<defs><linearGradient id="cfM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9702f"/><stop offset="1" stop-color="#6e3b14"/></linearGradient>
<linearGradient id="cfO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset=".5" stop-color="#f4b527"/><stop offset="1" stop-color="#b9730a"/></linearGradient>
<radialGradient id="cfL"><stop offset="0" stop-color="#fff6c4"/><stop offset="1" stop-color="#fff6c4" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="110" cy="178" rx="92" ry="9" fill="#000" opacity=".25"/>
<ellipse class="luz" cx="110" cy="84" rx="105" ry="70" fill="url(#cfL)"/>
<g class="tesoro"><circle cx="72" cy="86" r="13" fill="url(#cfO)" stroke="#8a5708" stroke-width="2"/><circle cx="96" cy="78" r="15" fill="url(#cfO)" stroke="#8a5708" stroke-width="2"/><circle cx="125" cy="80" r="14" fill="url(#cfO)" stroke="#8a5708" stroke-width="2"/><circle cx="148" cy="87" r="12" fill="url(#cfO)" stroke="#8a5708" stroke-width="2"/><path d="M110 56l12 15-12 17-12-17z" fill="#59d5ff" stroke="#1673a8" stroke-width="2"/></g>
<g stroke="#4a2408" stroke-width="3" stroke-linejoin="round">
<path d="M24 92h172v72q0 10-10 10H34q-10 0-10-10z" fill="url(#cfM)"/>
<path d="M27 118h166M27 144h166" fill="none" stroke-width="2" opacity=".55"/>
<path d="M44 92h20v82H44zM156 92h20v82h-20z" fill="url(#cfO)"/>
<path d="M24 92h172v12H24z" fill="url(#cfO)"/>
<path d="M24 160h16v14h-6q-10 0-10-10zM196 160h-16v14h6q10 0 10-10z" fill="url(#cfO)"/></g>
${clavos([54,166],116)}${clavos([54,166],142)}${clavos([54,166],163)}${clavos([34,84,136,186],98)}
<g class="tapa"><g stroke="#4a2408" stroke-width="3" stroke-linejoin="round">
<path d="M24 92V66Q26 24 70 20h80q44 4 46 46v26z" fill="url(#cfM)"/>
<path d="M30 48q80-12 160 0M25 70q85-10 170 0" fill="none" stroke-width="2" opacity=".55"/>
<path d="M44 92V30q9-7 20-9v71zM156 92V21q11 2 20 9v62z" fill="url(#cfO)"/>
<path d="M24 80h172v12H24z" fill="url(#cfO)"/></g>
<path d="M36 46q10-18 32-20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>
${clavos([54,166],36)}${clavos([54,166],60)}${clavos([34,84,136,186],86)}</g>
<g class="cerrojo" stroke="#4a2408" stroke-width="3" stroke-linejoin="round"><path d="M92 84h36v30q-4 14-18 18-14-4-18-18z" fill="url(#cfO)"/><circle cx="110" cy="102" r="6" fill="#4a2408"/><path d="M107 105h6l2 12h-10z" fill="#4a2408" stroke="none"/></g>
</svg>`;

/* ---------- sonido: cada estilo tiene su propia música ---------- */
const AIRES={neon:[104,110,'sawtooth',[0,8,3,10]],pergamino:[88,147,'triangle',[0,5,7,0]],cosmos:[76,131,'sine',[0,7,9,5]],revista:[118,131,'square',[0,5,9,7]],
  arcade:[140,165,'square',[0,5,7,5]],vinilo:[96,123,'triangle',[0,9,2,7]],comic:[132,147,'square',[0,3,5,7]],ticket:[110,131,'triangle',[0,7,5,7]],
  montana:[92,147,'triangle',[0,7,9,5]],fiesta:[126,165,'sawtooth',[0,5,7,5]],jardin:[84,175,'sine',[0,4,5,7]],carta:[100,110,'sawtooth',[0,8,5,7]]};
function partitura(ac,destinos,id){
  const [bpm,base,onda,prog]=AIRES[id],bus=ac.createGain(),t0=ac.currentTime+.06,paso=60/bpm/2,FIN=7;
  bus.gain.value=2.1;destinos.forEach(x=>bus.connect(x));
  bus.gain.setValueAtTime(2.1,t0+FIN-.8);bus.gain.linearRampToValueAtTime(.0001,t0+FIN);
  const st=n=>Math.pow(2,n/12);
  const nota=(f,t,dur,v,w='sine',f2)=>{const o=ac.createOscillator(),g=ac.createGain(),a=t0+t;o.type=w;o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+dur);
    g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.012);g.gain.exponentialRampToValueAtTime(.001,a+dur);o.connect(g).connect(bus);o.start(a);o.stop(a+dur+.02)};
  const ruido=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),datosR=ruido.getChannelData(0);for(let i=0;i<datosR.length;i++)datosR[i]=az(i%9973)*2-1;
  const soplo=(t,dur,v,f,f2,tipo='bandpass')=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),a=t0+t;s.buffer=ruido;q.type=tipo;q.frequency.setValueAtTime(f,a);if(f2)q.frequency.exponentialRampToValueAtTime(f2,a+dur);
    g.gain.setValueAtTime(.001,a);g.gain.linearRampToValueAtTime(v,a+Math.min(.04,dur/3));g.gain.exponentialRampToValueAtTime(.001,a+dur);s.connect(q).connect(g).connect(bus);s.start(a);s.stop(a+dur+.02)};
  /* base: bombo, platillo, bajo, acorde y melodía */
  const mel=[0,4,7,12,7,4,9,7];
  for(let i=0;i*paso<FIN-.3;i++){const t=i*paso,r=base*st(prog[Math.floor(i/4)%4]);
    if(i%2===0)nota(140,t,.16,.22,'sine',45);
    soplo(t,.05,i%2?.07:.03,7000,0,'highpass');
    if(i%4===0){nota(r/2,t,paso*3,.12,'triangle');[0,4,7].forEach(n=>nota(r*st(n),t,paso*3.6,.028,onda))}
    if(t>1)nota(r*2*st(mel[i%8]),t,paso*.9,onda==='sine'?.07:.032,onda)}
  /* efectos al compás de la animación */
  soplo(0,.45,.16,300,4000);
  [.5,.72,.94,1.16].forEach((t,i)=>nota(520*st([0,2,4,7][i]),t,.14,.14,'sine',900*st([0,2,4,7][i])));
  [0,4,7,12].forEach((n,i)=>nota(base*4*st(n),2.4+i*.08,.7,.07,'triangle'));
  if(id==='arcade')for(let i=0;i<20;i++)nota(880+(i%5)*110,.4+i*.09,.05,.05,'square');
  if(id==='ticket')for(let i=0;i<22;i++)soplo(i*.1,.05,.14,2500,1800);
  if(id==='comic'){nota(180,2.2,.45,.3,'sine',40);soplo(2.2,.3,.25,900,200)}
  if(id==='vinilo')for(let i=0;i<50;i++)soplo(az(i)*6.5,.012,.12,4000,0,'highpass');
  if(id==='cosmos')nota(220,0,2,.08,'sine',880);
  if(id==='fiesta')[1.6,2.9,4.3].forEach(t=>{soplo(t,.35,.18,1200,5000);nota(900,t,.3,.07,'sine',1800)});
  if(id==='jardin')for(let i=0;i<9;i++)nota(1800+az(i)*900,1.2+i*.55,.09,.04,'sine',2600);
  if(id==='carta')for(let i=0;i<10;i++)nota(base*8*st([0,4,7,11,12][i%5]),3+i*.09,.3,.035,'sine');
  return {parar(){try{bus.gain.cancelScheduledValues(0);bus.gain.value=0;bus.disconnect()}catch(e){}}};
}

/* ---------- apertura y compartir ---------- */
let AC=null;
const audio=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();return AC}catch(e){return null}};
const callado=()=>typeof snd!=='undefined'&&!snd;
const blobDe=(est,d)=>new Promise(r=>{const cv=document.createElement('canvas');cv.width=1080;cv.height=1920;pintar(cv,est,d,6);cv.toBlob(r,'image/png')});
function entregar(blob,nombre){
  const f=new File([blob],nombre,{type:blob.type});
  if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],text:'Mi semana en Rumbo · rumbopa.com'}).catch(()=>{});
  const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Guardado en tus descargas');
}
const tipoVideo=()=>window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4'].find(x=>MediaRecorder.isTypeSupported(x));

function abrir(lun,yaVisto){
  if(document.querySelector('.rsm'))return;
  const d=datos(lun),est=estiloDe(lun),R=semilla(),primera=!R.vistos[d.id];
  const o=document.createElement('div');o.className='rsm';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Tu resumen semanal');
  o.innerHTML=`<div class="rsm-w"><div class="row sp"><b>Tu resumen · ${esc(d.rango)}</b><button class="btn ghost sm" data-x>Cerrar</button></div>
    <button class="rsm-sello" ${yaVisto?'hidden':''}><span class="rsm-cofre">${COFRE}</span><b>¿Qué te tocó esta semana?</b><span>Tocá para abrir</span></button>
    <div class="rsm-ver" hidden><canvas width="${W}" height="${H}"></canvas><div class="sub" data-est></div>
      <button class="btn alt" data-img disabled>Compartir imagen</button>${tipoVideo()?'<button class="btn ghost" data-vid>Crear video animado</button>':''}
      <button class="btn ghost sm" data-otra>Ver la animación otra vez</button></div></div>`;
  document.body.appendChild(o);
  const cv=o.querySelector('canvas'),sello=o.querySelector('.rsm-sello');let t0=0,raf=0,img=null,video=null,grabando=null;
  const cuadro=ts=>{if(!o.isConnected)return;if(!t0)t0=ts;pintar(cv,est,d,(ts-t0)/1000);raf=requestAnimationFrame(cuadro)};
  let suena=null;
  const callar=()=>{if(suena){suena.parar();suena=null}};
  const reproducir=(grabar)=>{cancelAnimationFrame(raf);t0=0;raf=requestAnimationFrame(cuadro);callar();
    const ac=audio();if(!ac)return;const salidas=[];if(!callado())salidas.push(ac.destination);if(grabar)salidas.push(grabar);
    if(salidas.length)suena=partitura(ac,salidas,est.id)};
  const mostrar=async()=>{
    sello.classList.add('abre');if(!yaVisto)audio();await cargar();if(!o.isConnected)return;
    setTimeout(async()=>{if(!o.isConnected)return;sello.hidden=true;o.querySelector('.rsm-ver').hidden=false;reproducir();
      R.vistos[d.id]=est.id;save();
      o.querySelector('[data-est]').textContent=`Estilo «${est.n}» · descubriste ${new Set(Object.values(R.vistos)).size} de ${ESTILOS.length}`;
      img=await blobDe(est,d);const b=o.querySelector('[data-img]');if(b)b.disabled=false;
    },yaVisto?0:900);
  };
  sello.onclick=mostrar;if(yaVisto)mostrar();
  o.querySelector('[data-img]').onclick=()=>img&&entregar(img,'mi-semana-rumbo.png');
  o.querySelector('[data-otra]').onclick=()=>reproducir();
  const bv=o.querySelector('[data-vid]');
  if(bv)bv.onclick=()=>{
    if(video)return entregar(video,'mi-semana-rumbo.mp4');
    const tipo=tipoVideo(),partes=[];bv.disabled=true;bv.textContent='Grabando 7 segundos…';
    try{const ac=audio(),salida=ac&&ac.createMediaStreamDestination();reproducir(salida);
      const flujo=new MediaStream([...cv.captureStream(30).getVideoTracks(),...(salida?salida.stream.getAudioTracks():[])]);
      grabando=new MediaRecorder(flujo,{mimeType:tipo,videoBitsPerSecond:6e6,audioBitsPerSecond:128000});
      grabando.ondataavailable=e=>e.data.size&&partes.push(e.data);
      grabando.onstop=()=>{if(!o.isConnected)return;video=new Blob(partes,{type:'video/mp4'});bv.disabled=false;bv.textContent='Compartir video'};
      grabando.start();setTimeout(()=>grabando.state!=='inactive'&&grabando.stop(),7000)}
    catch(e){bv.hidden=true;toast('Este equipo no puede crear el video')}
  };
  const cerrar=()=>{callar();cancelAnimationFrame(raf);if(grabando&&grabando.state!=='inactive')grabando.stop();o.remove();render()};
  o.querySelector('[data-x]').onclick=cerrar;o.onkeydown=e=>{if(e.key==='Escape')cerrar()};
  o.querySelector('[data-x]').focus();
}

/* ---------- tarjeta en Hoy ---------- */
function falta(){const ms=proxima()-new Date(),d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.max(1,Math.floor(ms%36e5/6e4));return d?`${d} día${d>1?'s':''} y ${h} h`:h?`${h} h ${m} min`:`${m} min`}
function tarjeta(){
  const lun=semanaLista(),d=datos(lun),visto=!!semilla().vistos[d.id];
  const el=document.createElement('div');el.id='rsmCard';
  if(!d.vacio&&!visto){
    el.className='card rsm-lista';el.innerHTML=`<span class="rsm-cofre mini">${COFRE}</span><div style="flex:1;min-width:0"><b>¡Llegó tu resumen semanal!</b><div>Estilo sorpresa · ${esc(d.rango)}</div></div><button class="btn sm">Abrir</button>`;
    el.onclick=()=>abrir(lun);
    return {el,arriba:true};
  }
  const actual=datos(lunesDe(new Date())),enCurso=new Date()<apertura(lunesDe(new Date()));
  el.className='card rsm-espera';
  el.innerHTML=`<div class="row sp" style="gap:10px"><div style="min-width:0"><b>Tu resumen semanal</b><div class="sub">Se abre el domingo a las ${HORA}:00 · faltan ${falta()}</div></div><span class="rsm-candado" aria-hidden="true">?</span></div>
    <div class="rsm-dias">${DIAS.map((x,i)=>`<span class="${enCurso&&actual.por[i]?'on':''}">${x}</span>`).join('')}</div>
    <div class="sub">Cada día que hacés algo suma a tu resumen.</div>${!d.vacio&&visto?'<button class="btn ghost sm" data-ver>Ver el anterior</button>':''}`;
  const b=el.querySelector('[data-ver]');if(b)b.onclick=()=>abrir(lun,true);
  return {el,arriba:false};
}
/* el cofre aparece recién una semana después de empezar */
function reciente(){
  if(S.resumen&&Object.keys(S.resumen.vistos||{}).length)return false;
  if(!S.settings.desde){const f=[...Object.keys(S.rpg.xpDia||{}),...(S.rpg.events||[]).map(e=>e.ts)].filter(Boolean).sort();S.settings.desde=f[0]||day();save()}
  return S.settings.desde>day(-7);
}
const _bv=bindView;
bindView=function(){
  _bv();if(UI.route!=='today'||reciente())return;
  const cont=document.querySelector('#view .container')||document.getElementById('view'),hero=cont&&cont.querySelector('.hero');
  if(!hero||document.getElementById('rsmCard'))return;
  const {el,arriba}=tarjeta();
  if(arriba){const plan=cont.querySelector('.plan-card')||cont.querySelector('.mnw')||hero;el.style.marginBottom='14px';plan.parentNode.insertBefore(el,plan)}
  else{el.style.marginTop='14px';const legales=document.querySelector('#view .legal');legales?legales.before(el):cont.appendChild(el)}   /* los enlaces legales van siempre al final */
};
window.verResumen=()=>{if(reciente())return toast('Tu primer resumen aparece cuando cumplas una semana en Rumbo');const l=semanaLista(),d=datos(l);if(d.vacio)return toast('Tu primer resumen se abre el domingo a las '+HORA+':00');abrir(l,!!semilla().vistos[d.id])};
/* para pruebas y para armar muestras */
window.rumboResumen={partitura,ESTILOS,datos,pintar,cargar,semanaLista,proxima,abrir};
addEventListener('load',()=>{if(/[?&]resumen=1/.test(location.search))setTimeout(window.verResumen,1200)});
render();
})();
