const V='rumbo-v66',SHELL=['./','index.html','config.js','cuenta.js','portada.js','portada/hero.webp','portada/hoy.webp','portada/plata.webp','portada/habitos.webp','portada/reino.webp','portada/qr.svg','servidor.js','planes.js','legal/datos.js','tutorial.js','hoy.js','caminos.js','resumen.js','ajustes.js','rapido.js','asistente.js','compartir.js','progresivo.js','novedades.js','simple.js','recordar.js','foco.js','gestos.js','invitar.js','opiniones.js','tutorial/lista.js','vendor/supabase.js','vendor/google.svg','manifest.webmanifest','icons/logo.svg','icons/favicon-48.png','icons/icon-192.png','icons/icon-512.png','icons/badge-96.png','mapa/isla0.webp','mapa/isla1.webp','mapa/isla2.webp','mapa/isla3.webp','mapa/isla4.webp','mapa/isla5.webp','mapa/puente0.webp','mapa/puente1.webp','mapa/puente2.webp','mapa/puente3.webp','mapa/puente4.webp','mapa/aspas.webp','mapa/aldo_body.webp','mapa/aldo_brows.webp','mapa/aldo_browsi.webp','mapa/aldo_capa.webp','mapa/aldo_capaReal.webp','mapa/aldo_capaRoja.webp','mapa/aldo_eyes.webp','mapa/aldo_eyesc.webp','mapa/aldo_frown.webp','mapa/aldo_gem.webp','mapa/aldo_goggles.webp','mapa/aldo_hat_base.webp','mapa/aldo_hat_laurel.webp','mapa/aldo_hat_tricorn.webp','mapa/aldo_hat_wizard.webp','mapa/aldo_lantern.webp','mapa/aldo_open.webp','mapa/aldo_smile.webp','mapa/aldo_smirk.webp','mapa/aldo_staff.webp','mapa/aldo_sun.webp','mapa/barco.webp','mapa/golem.webp','mapa/rey.webp','mapa/treant.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
/* Compartir desde otra app: se guarda lo que llegó y se abre Rumbo, que lo lee (compartir.js) */
const recibir=async r=>{const destino=Response.redirect(new URL('./?compartido=1',self.registration.scope).href,303);
 try{const f=await r.formData(),t=k=>{const v=f.get(k);return typeof v==='string'?v.slice(0,2e5):''},x={at:Date.now(),titulo:t('title').slice(0,300),texto:t('text'),url:t('url').slice(0,2000),archivos:f.getAll('archivos').filter(a=>typeof a!=='string').slice(0,5)};
  const d=await new Promise((ok,no)=>{const q=indexedDB.open('rumbo-share',1);q.onupgradeneeded=()=>q.result.createObjectStore('q',{keyPath:'id',autoIncrement:true});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
  await new Promise((ok,no)=>{const w=d.transaction('q','readwrite');w.objectStore('q').clear();w.objectStore('q').add(x);w.oncomplete=ok;w.onerror=()=>no(w.error)});d.close()}catch(_){}
 return destino};
self.addEventListener('fetch',e=>{const r=e.request;
if(r.method==='POST'&&r.mode==='navigate'&&r.url===new URL('compartir',self.registration.scope).href)return e.respondWith(recibir(r));
if(r.method!=='GET')return;
if(/\/tutorial\/[^/]+\.mp4$/.test(new URL(r.url).pathname))return; /* los videos se piden a la red, sin guardarlos */
const u=new URL(r.url),propio=u.origin===location.origin;if(!propio&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
/* './' y no 'index.html': el servidor redirige ese nombre y el navegador no acepta una respuesta redirigida al abrir la app */
const inicio=new URL(self.registration.scope).pathname,app=r.mode==='navigate'&&(u.pathname===inicio||u.pathname===inicio+'index.html');
const guardado=()=>app?caches.match('./'):caches.match(r,{ignoreSearch:propio});
const red=fetch(r).then(res=>{if(res.ok&&!res.redirected){const cp=res.clone();caches.open(V).then(c=>c.put(app?inicio:propio?u.pathname:r,cp))}return res});
/* con wifi pero sin internet la red no contesta: a los 4 segundos se abre lo guardado */
e.respondWith(new Promise(ok=>{const t=setTimeout(()=>guardado().then(m=>m&&ok(m)),4000);
red.then(x=>{clearTimeout(t);ok(x)},()=>{clearTimeout(t);guardado().then(m=>ok(m||Response.error()))})}))});

/* ---------- Notificaciones ---------- */
const db=()=>new Promise((res,rej)=>{const r=indexedDB.open('rumbo-sw',1);r.onupgradeneeded=()=>{const d=r.result;['cfg','fired'].forEach(s=>d.createObjectStore(s));d.createObjectStore('inbox',{keyPath:'id',autoIncrement:true})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const op=async(store,mode,fn)=>{const d=await db();return new Promise((res,rej)=>{const t=d.transaction(store,mode),q=fn(t.objectStore(store));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)})};
const show=x=>{const reply=/plan=1/.test(x.url||'');return self.registration.showNotification(x.title||'Rumbo',{body:x.body||'',tag:x.id,icon:'icons/icon-192.png',badge:'icons/badge-96.png',data:{url:x.url||'./',id:x.id},requireInteraction:reply,actions:reply?[{action:'reply',type:'text',title:'Escribir',placeholder:'Escribí acá…'},{action:'open',title:'Abrir Rumbo'}]:[]})};

self.addEventListener('push',e=>{let x={};try{x=e.data.json()}catch(_){x={body:e.data&&e.data.text()}}
 e.waitUntil(Promise.all([show(x),x.id?op('fired','readwrite',s=>s.put(Date.now(),x.id)).catch(()=>{}):null]))});

/* Respaldo en Android: revisa los avisos guardados cuando el sistema despierta a la app */
self.addEventListener('periodicsync',e=>{if(e.tag!=='rumbo-tick')return;e.waitUntil((async()=>{const list=await op('cfg','readonly',s=>s.get('sched'))||[],now=Date.now();
 for(const x of list){if(x.at>now||x.at<now-18*36e5)continue;if(await op('fired','readonly',s=>s.get(x.id)))continue;await op('fired','readwrite',s=>s.put(now,x.id));await show(x)}})())});

self.addEventListener('notificationclick',e=>{const n=e.notification,url=new URL((n.data&&n.data.url)||'./',self.registration.scope).href,text=(e.reply||'').trim();n.close();
 e.waitUntil((async()=>{if(text)await op('inbox','readwrite',s=>s.add({text,at:Date.now()}));
  const wins=await self.clients.matchAll({type:'window',includeUncontrolled:true}),w=wins.find(c=>c.url.startsWith(self.registration.scope));
  if(w){await w.focus().catch(()=>{});w.postMessage(text?{t:'inbox'}:{t:'go',url});return}
  await self.clients.openWindow(text?self.registration.scope:url)})())});
