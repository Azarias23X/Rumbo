// Pantallas de escritorio de los módulos de trabajo, con datos de ejemplo. Uso: node pantallas_pro.js carpeta_img
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W = process.argv[2], R = path.resolve(__dirname, '../..');
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; if (p === '/config.js') return r.end('window.RUMBO_CONFIG={}');
  fs.readFile(path.join(R, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : p.endsWith('.svg') ? 'image/svg+xml' : 'text/html;charset=utf-8'); r.end(d); }); });
(async () => {
  await new Promise(r => srv.listen(8882, r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
  await p.goto('http://localhost:8882/'); await p.waitForTimeout(800);
  await p.evaluate(() => { S = demoState(); S.settings.userName = 'Ana'; S.settings.theme = 'light'; S.settings.nameAsked = true; S.settings.preSeen = day(); S.settings.wrapSeen = day().slice(0, 7); S.settings.caminos = ['todo']; S.settings.tutBoton = false;
    S.settings.modules = Object.fromEntries(MOD_LIST.map(m => [m.id, true])); S.settings.tutAuto = {}; (window.RUMBO_TUTORIAL || []).forEach(v => S.settings.tutAuto[v.id] = 1); save(); closeModal(); });
  await p.addStyleTag({ content: '#tutBtn,#rsmCard,#capFab,.coach,.abub,.toast,.tvid,.namegate,.caminos{display:none!important}' });
  const limpio = () => p.evaluate(() => { document.querySelectorAll('.coach,.namegate,.caminos,.tvid,.abub').forEach(e => e.remove()); closeModal(); });
  for (const [n, r, t] of [['pc_okr', 'strategy'], ['pc_gantt', 'projects', 'Gantt'], ['pc_kanban', 'projects', 'Kanban'], ['pc_crm', 'crm'], ['pc_contenido', 'marketing'], ['pc_kpis', 'kpis'], ['pc_finanzas', 'finance', /Emprendimiento/]]) {
    await limpio(); await p.evaluate(r => { go(r); window.scrollTo(0, 0); }, r); await p.waitForTimeout(1100); await limpio();
    if (t) { await p.getByRole('button', { name: t }).first().click(); await p.waitForTimeout(700); await limpio(); }
    await p.screenshot({ path: path.join(W, n + '.png') });
  }
  await b.close(); srv.close(); console.log('listo');
})();
