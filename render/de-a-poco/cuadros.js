// node cuadros.js salida desde hasta   |  node cuadros.js salida t1,t2,…
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const W=__dirname,[out,a,b]=process.argv.slice(2);
const srv=http.createServer((q,r)=>{const p=path.join(W,q.url.split('?')[0]);fs.readFile(p,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',p.endsWith('.png')?'image/png':p.endsWith('.jpg')?'image/jpeg':p.endsWith('.woff2')?'font/woff2':'text/html;charset=utf-8');r.end(d)})});
(async()=>{fs.mkdirSync(out,{recursive:true});await new Promise(r=>srv.listen(0,r));const br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${srv.address().port}/film.html`);await p.evaluate(()=>window.listo);
 const L=b?Array.from({length:Math.min(1380,Math.round(b*24))-Math.round(a*24)},(_,i)=>i+Math.round(a*24)):a.split(',').map(x=>Math.round(x*24));
 for(const f of L){await p.evaluate(t=>draw(t),f/24);await p.screenshot({path:`${out}/f${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:94})}
 await br.close();srv.close()})();
