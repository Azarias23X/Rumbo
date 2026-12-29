const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const R='/home/user/Rumbo',X=__dirname;
const EXP=`;import('three/addons/exporters/GLTFExporter.js').then(async({GLTFExporter:G})=>{sc.traverse(n=>{});const rm=[];sc.traverse(n=>{if(n.isLight)rm.push(n)});rm.forEach(n=>n.removeFromParent());sc.updateMatrixWorld(true);const b=await new G().parseAsync(sc,{binary:true,onlyVisible:true});let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));window.glb=btoa(s)});`;
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);let f=u.startsWith('/arte/')?R+u:u.startsWith('/three/')?X+'/node_modules'+u:R+'/render'+u;
 fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end()}
  if(u=='/personajes.js'){d=d.toString();d=d.slice(0,d.indexOf('if(aldo){'))+"if(aldo){body();cape(capes.capa);hats.base();face.eyes();face.brows();face.smile()}else bosses[P]();"+EXP}
  if(u=='/mapa.html'){d=d.toString();if(!d.includes('window.done'))console.log('sin done');d=d.replace(/window\.done\s*=\s*(1|true)/,m=>m+EXP)}
  r.setHeader('content-type',/\.m?js$/.test(f)?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');r.end(d)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 for(const [n,u] of [['aldo','personajes.html?p=aldo&l=body'],['golem','personajes.html?p=golem'],['barco','personajes.html?p=barco'],['isla0','mapa.html?k=0'],['isla1','mapa.html?k=1']].filter(x=>process.argv[2]==x[0])){const p=await b.newPage();p.on('pageerror',e=>console.log(n,e.message));await p.goto('http://localhost:'+srv.address().port+'/'+u);await p.waitForFunction('window.glb',null,{timeout:100000});fs.writeFileSync(X+'/../glb/'+n+'.glb',Buffer.from(await p.evaluate('window.glb'),'base64'));console.log(n,fs.statSync(X+'/../glb/'+n+'.glb').size)}
 await b.close();srv.close()})().catch(e=>{console.log(e.message.slice(0,300));process.exit(1)});
