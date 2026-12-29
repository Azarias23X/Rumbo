// Pantallas reales de la app con datos de ejemplo. Uso: node pantallas.js carpeta
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W = process.argv[2], R = path.resolve(__dirname, '../..');
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; if (p === '/config.js') return r.end('window.RUMBO_CONFIG={}');
  fs.readFile(path.join(R, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : p.endsWith('.svg') ? 'image/svg+xml' : 'text/html;charset=utf-8'); r.end(d); }); });
(async () => {
  await new Promise(r => srv.listen(8881, r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 3, serviceWorkers: 'block', isMobile: true, hasTouch: true });
  await p.goto('http://localhost:8881/'); await p.waitForTimeout(800);
  await p.evaluate(() => { S = demoState(); S.settings.userName = 'Ana'; S.settings.theme = 'light'; S.settings.nameAsked = true; S.settings.preSeen = day(); S.settings.wrapSeen = day().slice(0, 7); S.settings.caminos = ['todo']; S.settings.tutBoton = false;
    S.settings.modules = Object.fromEntries(MOD_LIST.map(m => [m.id, true])); S.settings.tutAuto = {}; (window.RUMBO_TUTORIAL || []).forEach(v => S.settings.tutAuto[v.id] = 1);
    [['Sueldo','ingreso','Sueldo',900000,'necesario',0],['Supermercado','egreso','Comida',180000,'necesario',1],['Alquiler','egreso','Vivienda',300000,'necesario',2],['Cafés','egreso','Comida',24000,'hormiga',3],['Salidas','egreso','Ocio',60000,'opcional',4]].forEach(x => S.finance.push({ id:'px'+x[5], title:x[0], type:x[1], scope:'personal', category:x[2], amount:x[3], nature:x[4], kind:'variable', status:'pagado', date:day(-x[5]) }));
    for (let i = 1; i <= 20; i++) { S.dailyLogs.push({ date: day(-i), energy: 2 + (i * 7) % 4, mood: 2 + (i * 5) % 4, sleep: 6 + (i % 3), openDone: true, closeDone: true }); S.habits.forEach((h, k) => { if ((i + k) % 3) h.checks.push(day(-i)); }); }
    save(); closeModal(); });
  await p.addStyleTag({ content: '#tutBtn,#rsmCard,.coach,.abub,.toast,.tvid,.namegate,.caminos{display:none!important}' });
  const limpio = () => p.evaluate(() => { document.querySelectorAll('.coach,.namegate,.caminos,.tvid,.abub').forEach(e => e.remove()); closeModal(); });
  for (const [n, r, t] of [['hoy', 'today'], ['habitos', 'habits'], ['finanzas', 'finance', 'Personal'], ['proyectos', 'projects'], ['estrategia', 'strategy'], ['reino', 'rpg']]) {
    await limpio(); await p.evaluate(r => { go(r); window.scrollTo(0, 0); }, r); await p.waitForTimeout(1200); await limpio();
    if (t) { await p.getByRole('button', { name: t }).first().click(); await p.waitForTimeout(600); }
    await p.screenshot({ path: path.join(W, n + '.png') });
  }
  /* el mapa solo, sin tarjetas ni menús */
  const mapa = await p.evaluateHandle(() => [...document.querySelectorAll('#view svg')].sort((a, b) => b.getBoundingClientRect().height * b.getBoundingClientRect().width - a.getBoundingClientRect().height * a.getBoundingClientRect().width)[0]);
  await p.addStyleTag({ content: '#capFab,#mobNav,header,#mainWrap>header,.toast{visibility:hidden!important}' });
  await mapa.asElement().screenshot({ path: path.join(W, 'mapa-todo.png') });
  require('child_process').execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(W, 'mapa-todo.png'), '-vf', 'crop=1040:1610:14:3900', path.join(W, 'mapa.png')]);
  fs.cpSync(path.join(R, 'mapa'), path.join(W, '..', 'mapa'), { recursive: true });   /* imágenes de Aldo */
  await limpio(); await p.setViewportSize({ width: 1280, height: 800 }); await p.evaluate(() => { go('today'); window.scrollTo(0, 0); }); await p.waitForTimeout(1500); await limpio();
  await p.addStyleTag({ content: '#capFab{display:none!important}' });
  await p.screenshot({ path: path.join(W, 'escritorio.png') });
  const aldo = await p.evaluate(() => window.rumboAvatar ? window.rumboAvatar() : '');
  fs.writeFileSync(path.join(W, 'aldo.svg'), aldo.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  fs.copyFileSync(path.join(R, 'icons/logo.svg'), path.join(W, 'logo.svg'));
  await b.close(); srv.close(); console.log('listo');
})();
