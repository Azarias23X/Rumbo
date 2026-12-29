// Arma el video cuadro por cuadro. Uso: node render.js carpeta_de_trabajo salida.mp4 [segundos sueltos para revisar]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const [W, OUT, ...stills] = process.argv.slice(2), R = path.resolve(__dirname, '../..');
const T = JSON.parse(fs.readFileSync(path.join(W, 'tiempos.json')));
const gen = fs.existsSync(path.join(W, 'shots.json')), J = n => JSON.parse(fs.readFileSync(path.join(W, n)));   // con shots.json usa el motor genérico
const PORT = +(process.env.PORT || 8793);
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]);
  const f = p.startsWith('/cap/') ? path.join(W, path.basename(p)) : p === '/' ? path.join(__dirname, gen ? 'motor.html' : 'player.html') : path.join(R, p);
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('.webp') ? 'image/webp' : f.endsWith('.png') ? 'image/png' : 'text/html;charset=utf-8'); r.end(d); });
});
(async () => {
  await new Promise(r => srv.listen(PORT, r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  p.on('pageerror', e => console.log(e.message));
  await p.goto(`http://localhost:${PORT}/`);
  const shots = ['pan', 'okr', 'check', ...Array.from({ length: 21 }, (_, i) => 'ty' + i), ...Array.from({ length: 11 }, (_, i) => 'kr' + i)];
  if (gen) await p.evaluate(([t, g, s]) => load(t, g, s), [T, J('guion.json'), J('shots.json')]);
  else await p.evaluate(([t, s]) => load(t, s), [T, shots]);
  // los efectos de sonido salen de la misma línea de tiempo que la animación
  fs.writeFileSync(path.join(W, 'eventos.json'), JSON.stringify(await p.evaluate(() => events())));
  if (!stills.length) require('child_process').execFileSync(process.env.PY || 'python3', ['-I', path.join(__dirname, 'mezcla.py'), W], { stdio: 'inherit' });
  const at = async t => { await p.evaluate(t => frame(t), t); await p.evaluate(() => document.querySelector('#shot').decode().catch(() => {})); };
  if (stills.length) {
    for (const s of stills) { await at(+s); await p.screenshot({ path: path.join(W, `q${s}.png`) }); }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(T.fps), '-i', '-', '-i', path.join(W, 'mezcla.wav'),
      '-c:v', 'libx264', '-preset', 'slow', '-crf', process.env.CRF || (gen ? '28' : '24'), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', gen ? '96k' : '112k', '-movflags', '+faststart', '-shortest', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.ceil(T.dur * T.fps);
    for (let i = 0; i < n; i++) { await at(i / T.fps); if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 92 }))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('listo', n, 'cuadros');
  }
  await b.close(); srv.close();
})();
