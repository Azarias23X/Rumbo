// Saca las pantallas reales de la app, con datos de ejemplo, según el guion. Uso: node captura.js guion.json carpeta
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [GF, W] = process.argv.slice(2), R = path.resolve(__dirname, '../..'), PORT = +(process.env.PORT || 8791);
const G = JSON.parse(fs.readFileSync(GF));
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; if (p === '/config.js') return r.end('window.RUMBO_CONFIG={}');
  fs.readFile(path.join(R, p), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : p.endsWith('.css') ? 'text/css' : 'text/html;charset=utf-8'); r.end(d); }); });
(async () => {
  await new Promise(r => srv.listen(PORT, r));
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, serviceWorkers: 'block', isMobile: true, hasTouch: true });
  const p = await c.newPage(); await p.clock.install({ time: new Date('2027-01-20T10:00:00') });   // a mitad de mes: los ejemplos de plata caen dentro del mes
  p.on('pageerror', e => console.log('error de la app:', e.message));
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(800);
  await p.evaluate((extra) => { S = demoState(); __fin(); S.settings.userName = 'Ana'; S.settings.theme = 'light'; S.settings.preSeen = day(); S.settings.wrapSeen = day().slice(0, 7);
    S.settings.modules = Object.fromEntries(MOD_LIST.map(m => [m.id, true])); S.settings.nameAsked = true; S.settings.caminos = ['todo']; S.settings.tutBoton = false; S.settings.tutAuto = {}; (window.RUMBO_TUTORIAL || []).forEach(v => S.settings.tutAuto[v.id] = 1); window.RUMBO_TUTORIAL && ['04-habitos','05-reino','06-sprints','08-revisiones','09-cerebro','10-crm','11-finanzas','12-operaciones','13-marketing','15-automatizaciones','16-cuenta'].forEach(i => S.settings.tutAuto[i] = 1);
    if (extra) eval(extra); save(); closeModal(); }, G.datos || '');
  await p.addStyleTag({ content: '#tutBtn,#rsmCard{display:none!important}' });
  let fijos = false;          // el menú de abajo y el micrófono se ven solo cuando la frase habla de ellos
  const limpiar = () => p.evaluate(f => { document.querySelectorAll('.namegate,.coach,.abub,.toast,.tvid,.caminos,.rsm').forEach(e => e.remove());
    for (const e of document.querySelectorAll('#capFab,#mobNavInner')) { const x = e.id === 'mobNavInner' ? e.parentElement : e; x.style.visibility = f ? '' : 'hidden'; } }, fijos);
  // objetivo: selector CSS, "t:texto" (botón), "card:texto" / "in:texto" (tarjeta que lo contiene), "ph:texto" (campo)
  const buscar = q => p.evaluateHandle(q => {
    const raiz = document.querySelector('.cap') || document.querySelector('.sheet') || (document.querySelector('#modalRoot').children.length ? document.querySelector('#modalRoot') : null) || (q.startsWith('#') ? document : document.querySelector('#view'));
    const vis = e => e.getBoundingClientRect().width > 0;
    const m = q.match(/^(t|card|in|ph|x):(.*)$/s);
    if (!m) return [...raiz.querySelectorAll(q)].find(vis) || null;
    const [, k, txt] = m, low = s => (s || '').toLowerCase();
    if (k === 'ph') return [...raiz.querySelectorAll('input,textarea')].find(e => vis(e) && low(e.placeholder).includes(low(txt))) || null;
    const sel = k === 'x' ? 'div,section,span,p,h2,h3' : k === 't' ? 'button,label,summary,a,b,[data-act]' : k === 'card' ? '.card' : '.card-in';
    const L = [...raiz.querySelectorAll(sel)].filter(e => vis(e) && low(e.innerText).includes(low(txt)));
    L.sort((a, b) => a.innerText.length - b.innerText.length);
    if (k === 'x') return L.find(e => e.getBoundingClientRect().width > 140) || L[0] || null;
    return L[0] || null;
  }, q);
  const shots = {}; let ruta = '';
  for (const [i, e] of G.escenas.entries()) {
    if (e.tipo !== 'app') continue;
    for (const [f, fr] of e.frases.entries()) {
      const v = fr.v || {}, k = i + '_' + f, s = shots[k] = { imgs: [] };
      fijos = !!v.fijos;
      if (v.ir && !v.igual) { await p.evaluate(r => { closeModal(); document.querySelectorAll('.cap,.sheet,.talk').forEach(e => e.remove()); go(r); window.scrollTo(0, 0); }, v.ir); await p.waitForTimeout(500); ruta = v.ir; }
      await limpiar();
      for (const a of [v.tab && 't:' + v.tab, ...(v.clic || [])].filter(Boolean)) {
        const h = await buscar(a); const el = h.asElement();
        if (!el) { console.log('NO ENCONTRADO (clic)', k, a); continue; }
        await el.evaluate(x => x.click()); await p.waitForTimeout(450); await limpiar();
      }
      if (v.js) { await p.evaluate(v.js); await p.waitForTimeout(400); await limpiar(); }
      let el = null;
      if (v.js) await limpiar();
      if (v.marca) { el = (await buscar(v.marca)).asElement(); if (!el) console.log('NO ENCONTRADO (marca)', k, v.marca); }
      if (el) await el.evaluate(x => x.scrollIntoView({ block: x.getBoundingClientRect().height > 600 ? 'start' : 'center' }));
      await p.waitForTimeout(350); await limpiar();
      const foto = async () => { const n = `s${k}_${s.imgs.length}`; await p.screenshot({ path: path.join(W, n + '.png') }); s.imgs.push(n); };
      if (v.escribe) {
        const [q, txt] = v.escribe, campo = (await buscar(q)).asElement();
        if (!campo) { console.log('NO ENCONTRADO (campo)', k, q); await foto(); }
        else { await campo.evaluate(x => x.scrollIntoView({ block: 'center' })); await limpiar(); el = el || campo;
          for (let n = 0; n <= 12; n++) { await campo.fill(txt.slice(0, Math.round(txt.length * n / 12))); await foto(); } }
      } else await foto();
      if (el) { const r = await el.boundingBox(); if (r) { const h = Math.min(r.height, 780 - Math.max(0, r.y));
        s.box = [r.x, Math.max(0, r.y), r.width, h].map(Math.round); if (v.toca) s.tap = [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]; } }
    }
  }
  fs.writeFileSync(path.join(W, 'shots.json'), JSON.stringify(shots));
  console.log('pantallas', Object.keys(shots).length);
  await b.close(); srv.close();
})();
