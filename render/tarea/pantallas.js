// Pantalla real del modo sencillo (datos de ejemplo) y tarjetas de la tarea.  node pantallas.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = '/home/user/Rumbo', b64 = f => fs.readFileSync(f).toString('base64');
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; if (p === '/config.js') return r.end('window.RUMBO_CONFIG={}');
  fs.readFile(path.join(R, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : p.endsWith('.svg') ? 'image/svg+xml' : 'text/html;charset=utf-8'); r.end(d); }); });
setTimeout(() => process.exit(1), 60000);
(async () => {
  await new Promise(r => srv.listen(8884, r)); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await p.goto('http://localhost:8884/'); await p.waitForTimeout(700);
  await p.evaluate(() => { S.settings.userName = 'Ana'; S.settings.theme = 'light'; S.settings.nameAsked = true; S.settings.preSeen = day(); S.settings.wrapSeen = day().slice(0, 7); S.settings.caminos = ['todo']; S.settings.modo = 'simple'; S.settings.mnPop = day(); S.settings.tutBoton = false; S.settings.tutAuto = {}; (window.RUMBO_TUTORIAL || []).forEach(v => S.settings.tutAuto[v.id] = 1);
    S.rpg.xp = 780; S.tasks = []; S.inbox = []; S.minor = [['Llamar al dentista', 1], ['Pagar la luz', 1], ['Ir a entrenar', 1], ['Comprar yerba', 0], ['Responder mails', 0]].map(([title, star], i) => ({ id: 'v' + i, title, star: !!star, done: false, due: day(), min: 5 })); save(); closeModal(); UI.route = 'today'; render(); });
  await p.addStyleTag({ content: '#tutBtn,#rsmCard,.coach,.abub,.toast,.tvid,.namegate,.caminos{display:none!important}*{animation:none!important;transition:none!important}' }); await p.waitForTimeout(500);
  console.log(await p.evaluate(() => [...document.querySelectorAll('.sm-fila')].map(e => { const r = e.getBoundingClientRect(); return [e.innerText.replace(/\n/g, ' '), r.x, r.y, r.width, r.height].join(' | '); }).join('\n')));
  await p.screenshot({ path: 'tex/hoy.png' });
  const F = [500, 700, 800].map(x => `@font-face{font-family:P;font-weight:${x};src:url(data:font/woff2;base64,${b64(`fuentes/plus-jakarta-sans-latin-${x}-normal.woff2`)})}`).join('');
  const q = await b.newPage({ deviceScaleFactor: 2 }); const st = `<style>${F}*{margin:0;box-sizing:border-box}body{font-family:P;background:#fff;color:#15131f;height:100vh;overflow:hidden}</style>`;
  const cap = async (n, w, h, html) => { await q.setViewportSize({ width: w, height: h }); await q.setContent(st + html); await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: `tex/${n}.png` }); };
  await cap('pant', 780, 1680, `<div style="height:100%;background:#f5f5f4;position:relative"><div style="height:80px;display:flex;justify-content:space-between;padding:22px 64px 0;font-size:32px;font-weight:700">9:41<span style="font-size:24px">●●● ▮</span></div><div style="position:absolute;left:280px;top:20px;width:220px;height:54px;border-radius:40px;background:#000"></div><img src="data:image/png;base64,${b64('tex/hoy.png')}" style="display:block;width:780px"></div>`);
  const fila = (t, st) => `<div style="height:100%;display:flex;align-items:center;padding:0 0 0 210px;font-size:74px;font-weight:800;letter-spacing:-.035em;${st}">${t}</div>`;
  await cap('t0', 960, 200, fila('Llamar al dentista', '')); await cap('t1', 960, 200, fila('<span style="background:linear-gradient(#22a45d,#22a45d) 0 56%/100% 7px no-repeat">Llamar al dentista</span>', 'color:#6d7a72;background:#eafff2'));
  process.exit(0);
})();
