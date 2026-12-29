// Pantallas reales de Finanzas con datos de ejemplo.  node pantallas.js carpeta_img
// arriba.png (pantalla), larga.png (página entera), barras/NN.png y dona/NN.png (tarjetas que se llenan)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const W = path.resolve(process.argv[2]), R = path.resolve(__dirname, '../..');
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; if (p === '/config.js') return r.end('window.RUMBO_CONFIG={}');
  fs.readFile(path.join(R, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : p.endsWith('.svg') ? 'image/svg+xml' : 'text/html;charset=utf-8'); r.end(d); }); });
setTimeout(() => { console.log('demasiado lento'); process.exit(1); }, 80000);
(async () => {
  for (const d of ['barras', 'dona']) fs.mkdirSync(W + '/' + d, { recursive: true });
  await new Promise(r => srv.listen(8883, r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await p.goto('http://localhost:8883/'); await p.waitForTimeout(800);
  await p.evaluate(() => { S = demoState(); S.settings.userName = 'Ana'; S.settings.theme = 'light'; S.settings.nameAsked = true; S.settings.preSeen = day(); S.settings.wrapSeen = day().slice(0, 7); S.settings.caminos = ['todo']; S.settings.tutBoton = false;
    S.settings.modules = Object.fromEntries(MOD_LIST.map(m => [m.id, true])); S.settings.tutAuto = {}; (window.RUMBO_TUTORIAL || []).forEach(v => S.settings.tutAuto[v.id] = 1);
    const M = day().slice(0, 7), D = [], a = (dia, title, amount, category, nature, kind = 'variable', type = 'egreso') => D.push({ id: 'x' + D.length, type, scope: 'personal', title, amount, date: M + '-' + String(dia).padStart(2, '0'), status: 'pagado', category, nature, party: '', kind, sub: '', method: 'Débito', rec: '', files: { files: [], links: [] } });
    a(1, 'Sueldo', 1450000, 'Sueldo', '', 'fijo', 'ingreso'); a(2, 'Alquiler', 480000, 'Vivienda', 'necesario', 'fijo'); a(3, 'Supermercado', 148000, 'Alimentación', 'necesario'); a(14, 'Supermercado', 131000, 'Alimentación', 'necesario'); a(5, 'Luz, gas e internet', 96000, 'Servicios', 'necesario', 'fijo'); a(8, 'Transporte', 72000, 'Transporte', 'necesario'); a(10, 'Farmacia', 38000, 'Salud', 'necesario'); a(17, 'Cuota de la tarjeta', 90000, 'Pago de deudas', 'obligacion'); a(20, 'Salida con amigos', 54000, 'Ocio y salidas', 'opcional');
    for (let i = 0; i < 18; i++) a(1 + i, 'Cafecito', 3500, 'Ocio y salidas', 'hormiga'); for (let i = 0; i < 9; i++) a(2 + i * 3, 'Delivery', 12500, 'Alimentación', 'hormiga'); a(6, 'Suscripción que no uso', 24500, 'Suscripciones', 'hormiga', 'fijo');
    S.finance = D; S.debts = []; S.plan = []; save(); closeModal(); });
  await p.addStyleTag({ content: '#tutBtn,#rsmCard,#capFab,.coach,.abub,.toast,.tvid,.namegate,.caminos{display:none!important}*{animation:none!important;transition:none!important}' });
  const limpio = () => p.evaluate(() => { document.querySelectorAll('.coach,.namegate,.caminos,.tvid,.abub').forEach(e => e.remove()); closeModal(); });
  await limpio(); await p.evaluate(() => { UI.finTab = 'per'; go('finance'); window.scrollTo(0, 0); }); await p.waitForTimeout(900); await limpio();
  console.log(await p.evaluate(() => [UI.finTab, ...[...document.querySelectorAll('[data-act="fin.tab"]')].map(x => x.dataset.id + ':' + x.innerText)].join(' ')));
  await p.locator('[data-act="fin.tab"]', { hasText: 'Personal' }).first().click({ timeout: 5000 }).catch(e => console.log('sin pestaña', e.message.slice(0, 80))); await p.waitForTimeout(400); await limpio();
  await p.screenshot({ path: W + '/arriba.png' });
  console.log(await p.evaluate(() => [...document.querySelectorAll('.card')].map(c => { const r = c.getBoundingClientRect(); return [c.innerText.slice(0, 70).replace(/\n/g, ' | '), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(' ; '); }).join('\n')));
  await p.addStyleTag({ content: 'body{padding-bottom:300px!important}' });
  await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed' && e.innerText.includes('Estrategia')).forEach(e => e.style.visibility = 'hidden'));
  for (const [t, d, n] of [['¿En qué gasto?', 'barras', 12], ['Tipo de gasto', 'dona', 12]]) {
    const c = p.locator('.card', { has: p.locator('b', { hasText: t }) }).last(); await c.scrollIntoViewIfNeeded();
    for (let i = 0; i <= n; i++) {
      await c.evaluate((e, k) => { const o = x => 1 - (1 - x) ** 3;
        e.querySelectorAll('.hb2').forEach((h, j) => { const i = h.querySelector('i'), m = h.querySelector('.mono'); i.dataset.w ??= i.style.width; m.dataset.v ??= m.innerText; const q = o(Math.max(0, Math.min(1, k * 1.7 - j * .09))); i.style.width = parseFloat(i.dataset.w) * q + '%'; m.innerText = '$' + Math.round(+m.dataset.v.replace(/\D/g, '') * q).toLocaleString('es-AR'); });
        const cs = [...e.querySelectorAll('svg circle')], C = 2 * Math.PI * 40; let ac = 0; cs.forEach(x => { x.dataset.l ??= x.getAttribute('stroke-dasharray').split(' ')[0]; const l = Math.max(0, Math.min(+x.dataset.l, o(k) * C - ac)); ac += +x.dataset.l; x.setAttribute('stroke-dasharray', l + ' ' + (C - l)); }); }, i / n);
      await c.screenshot({ path: `${W}/${d}/${String(i).padStart(2, '0')}.png` });
    }
  }
  await b.close(); srv.close(); process.exit(0);
})();
