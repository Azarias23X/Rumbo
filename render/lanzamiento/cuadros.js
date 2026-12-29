// Saca los cuadros de un video. Uso: node cuadros.js carpeta_de_trabajo video carpeta_cuadros [segundos sueltos]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [W, v, out, sueltos] = process.argv.slice(2);
const srv = http.createServer((q, r) => { const p = path.join(W, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', p.endsWith('.svg') ? 'image/svg+xml' : p.endsWith('.png') ? 'image/png' : p.endsWith('.jpg') ? 'image/jpeg' : p.endsWith('.webp') ? 'image/webp' : p.endsWith('.woff2') ? 'font/woff2' : 'text/html;charset=utf-8'); r.end(d); }); });
(async () => {
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('error:', e.message));
  await p.goto(`http://localhost:${srv.address().port}/motor.html?v=${v}`);
  const info = await p.evaluate(() => window.listo);
  const lista = sueltos ? sueltos.split(',').map(Number) : Array.from({ length: Math.round(info.dur * 30) }, (_, i) => i / 30);
  for (const [i, t] of lista.entries()) {
    await p.evaluate(t => draw(t), t);
    await p.screenshot({ path: path.join(out, 'f' + String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
  }
  fs.writeFileSync(path.join(out, 'info.json'), JSON.stringify(info));
  await b.close(); srv.close();
})();
