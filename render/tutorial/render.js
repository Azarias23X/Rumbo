// Arma el video cuadro por cuadro. Uso: node render.js carpeta_de_trabajo salida.mp4 [segundos sueltos para revisar]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const [W, OUT, ...stills] = process.argv.slice(2), R = path.resolve(__dirname, '../..');
const T = JSON.parse(fs.readFileSync(path.join(W, 'tiempos.json')));
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]);
  const f = p.startsWith('/cap/') ? path.join(W, path.basename(p)) : p === '/' ? path.join(__dirname, 'player.html') : path.join(R, p);
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', f.endsWith('.webp') ? 'image/webp' : f.endsWith('.png') ? 'image/png' : 'text/html;charset=utf-8'); r.end(d); });
});
(async () => {
  await new Promise(r => srv.listen(8793, r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 720, height: 1280 } });
  p.on('pageerror', e => console.log(e.message));
  await p.goto('http://localhost:8793/');
  await p.evaluate(([t, s]) => load(t, s), [T, ['pan', 'okr', 'form0', 'form1', 'form2', 'check']]);
  const at = async t => { await p.evaluate(t => frame(t), t); await p.evaluate(() => document.querySelector('#shot').decode().catch(() => {})); };
  if (stills.length) {
    for (const s of stills) { await at(+s); await p.screenshot({ path: path.join(W, `q${s}.png`) }); }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(T.fps), '-i', '-', '-i', path.join(W, 'voz.wav'),
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', '-shortest', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.ceil(T.dur * T.fps);
    for (let i = 0; i < n; i++) { await at(i / T.fps); if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 92 }))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('listo', n, 'cuadros');
  }
  await b.close(); srv.close();
})();
