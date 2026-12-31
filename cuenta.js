/* Rumbo · cuentas (email y Google) y sincronización entre equipos. */
(function (root) {
'use strict';

/* ---------- Combinar cambios (base = última versión sincronizada) ---------- */
// Comparación sin importar el orden de las claves (la base de datos las reordena).
const same = (a, b) => {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const k = Object.keys(a);
  return k.length === Object.keys(b).length && k.every(x => Object.prototype.hasOwnProperty.call(b, x) && same(a[x], b[x]));
};
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const SUMAR = new Set(['rpg.xp', 'rpg.coins']);   // si ambos ganaron, se suman las ganancias

function keyOf(arrs) {
  const all = arrs.flat();
  if (!all.length) return null;
  if (all.every(x => typeof x === 'string' || typeof x === 'number')) return x => String(x);
  for (const k of ['id', 'date']) {
    if (all.every(x => isObj(x) && x[k] != null) && arrs.every(a => new Set(a.map(x => x[k])).size === a.length))
      return x => String(x[k]);
  }
  return null;
}

function merge(base, mine, theirs, path = '') {
  if (SUMAR.has(path) && typeof mine === 'number' && typeof theirs === 'number')
    return theirs + mine - (Number(base) || 0);       // incluso si ambos ganaron lo mismo
  if (same(mine, theirs)) return mine;
  if (same(mine, base)) return theirs;
  if (same(theirs, base)) return mine;
  if (isObj(mine) && isObj(theirs)) {
    const b = isObj(base) ? base : {}, out = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const v = merge(b[k], mine[k], theirs[k], path ? path + '.' + k : k);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const b = Array.isArray(base) ? base : [], key = keyOf([b, mine, theirs]);
    if (key) {
      const idx = a => new Map(a.map(x => [key(x), x]));
      const B = idx(b), M = idx(mine), T = idx(theirs);
      const order = [...mine.map(key).filter(k => !T.has(k) && !B.has(k)), ...theirs.map(key), ...mine.map(key)];
      const out = [];
      for (const k of new Set(order)) {
        const v = merge(B.get(k), M.get(k), T.get(k), path + '[]');
        if (v !== undefined) out.push(v);
      }
      return out;
    }
  }
  return mine === undefined ? theirs : mine;   // choque real: gana este equipo
}

if (typeof module !== 'undefined') { module.exports = { merge }; return; }

const cfg = root.RUMBO_CONFIG || {};
if (!cfg.supabaseUrl || !cfg.supabaseKey || !root.supabase) return;   // sin configurar: la app sigue igual

const sb = root.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
  auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});
const HOME = location.origin + location.pathname;
let user = null, state = 'off', timer = 0, running = null, again = false, ready = false;

/* Si el ingreso externo falla, el motivo vuelve en la dirección: hay que mostrarlo. */
const back = new URLSearchParams(location.search + '&' + location.hash.slice(1));
let loginError = back.get('error_description') || back.get('error') || '';
/* Enlaces de los correos: traen un código de un solo uso que sirve en cualquier navegador. Se usa recién cuando la
   persona toca el botón, porque algunos correos (Outlook, Hotmail) abren los enlaces solos para revisarlos. */
let mailLink = back.get('token_hash') ? { token_hash: back.get('token_hash'), type: back.get('type') === 'recovery' ? 'recovery' : 'email' } : null;
const cameBack = back.has('code');
if (loginError || mailLink) history.replaceState(null, '', location.pathname);

/* ---------- Memoria local de sincronización ---------- */
let dbp;
const db = () => dbp || (dbp = new Promise((res, rej) => {
  const r = indexedDB.open('rumbo-cloud', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
}));
const kv = async (mode, fn) => {
  const t = (await db()).transaction('kv', mode), q = fn(t.objectStore('kv'));
  return new Promise((res, rej) => { t.oncomplete = () => res(q.result); t.onerror = () => rej(t.error); });
};
const getMeta = async () => (await kv('readonly', s => s.get('meta'))) || null;
const setMeta = m => kv('readwrite', s => s.put(m, 'meta'));

/* ---------- Datos ---------- */
const payload = () => { const d = JSON.parse(JSON.stringify(S)); if (d.settings) delete d.settings.geminiKey; return d; };
function apply(data) {
  const key = (S.settings || {}).geminiKey;
  S = { ...blankState(), ...data };
  S.settings = S.settings || {};
  if (key) S.settings.geminiKey = key;
  if (S.settings.userName) document.querySelector('.namegate')?.remove();
  save(); render();
}
const busyUI = () => !!(document.querySelector('#modalRoot')?.firstElementChild || document.querySelector('.coach,.cap,.talk'));

/* ---------- Adjuntos ---------- */
function fileRefs(o, out = new Set()) {
  if (Array.isArray(o)) o.forEach(x => fileRefs(x, out));
  else if (isObj(o)) {
    if (typeof o.id === 'string' && 'n' in o && 't' in o && 's' in o) out.add(o.id);
    else Object.values(o).forEach(x => fileRefs(x, out));
  }
  return out;
}
async function syncFiles(meta) {
  const files = root.rumboFiles; if (!files) return 0;
  const bucket = sb.storage.from('adjuntos'), up = new Set(meta.up || []);
  let failed = 0;
  for (const id of fileRefs(S)) {
    try {
      const local = await files.get(id);
      if (local && !up.has(id)) {
        const body = new Blob([local.blob], { type: local.type });
        const { error } = await bucket.upload(user.id + '/' + id, body, { upsert: true, contentType: local.type, metadata: { name: local.name } });
        if (error) throw error;
        up.add(id);
      } else if (!local) {
        const { data, error } = await bucket.download(user.id + '/' + id);
        if (error) throw error;
        await files.put({ id, name: id, type: data.type, blob: data });
        up.add(id);
      }
    } catch (e) { failed++; console.warn('adjunto', id, e); }
  }
  meta.up = [...up]; await setMeta(meta);
  return failed;
}

/* ---------- Sincronización ---------- */
const table = () => sb.from('rumbo_data');
async function fetchRow() {
  if (!navigator.onLine) throw new Error('sin conexión');
  // sin una sesión vigente la base contesta «no hay nada»: nunca tomarlo como una cuenta vacía
  const { data: { session } } = await sb.auth.getSession();
  if (!session || session.user.id !== user?.id) throw new Error('sesión sin renovar');
  const { data, error } = await table().select('data,version').eq('user_id', user.id).maybeSingle();
  if (error) throw error;
  return data;
}
async function cycle() {
  for (let attempt = 0; attempt < 4; attempt++) {
    const meta = await getMeta();
    if (!meta || meta.owner !== user.id) return;
    const row = await fetchRow();
    let local = payload();
    if (row && row.version !== meta.version) {
      if (busyUI()) { setTimeout(changed, 4000); return 'espera'; }   // no pisar un formulario abierto
      // Si ya son iguales (p. ej. se guardó pero no llegó la respuesta) no hay nada que combinar.
      const merged = same(local, row.data) ? row.data : merge(meta.base ? JSON.parse(meta.base) : {}, local, row.data);
      apply(merged);
      local = payload();
      meta.version = row.version; meta.base = JSON.stringify(row.data);
      await setMeta(meta);
    }
    const text = JSON.stringify(local);
    if (row && same(local, row.data)) { meta.version = row.version; meta.base = text; await setMeta(meta); }
    else if (!row) {
      const { error } = await table().insert({ user_id: user.id, data: local, version: 1 });
      if (error) { if (error.code === '23505') continue; throw error; }
      meta.version = 1; meta.base = text; await setMeta(meta);
    } else {
      const { data, error } = await table()
        .update({ data: local, version: row.version + 1, updated_at: new Date().toISOString() })
        .eq('user_id', user.id).eq('version', row.version).select('version');
      if (error) throw error;
      if (!data.length) continue;                       // otro equipo guardó antes: volver a combinar
      meta.version = row.version + 1; meta.base = text; await setMeta(meta);
    }
    const failed = await syncFiles(meta);
    return failed ? 'adjuntos' : 'ok';
  }
  throw new Error('demasiados cambios simultáneos');
}
function sync() {
  if (!user || !ready) return Promise.resolve(false);
  if (running) { again = true; return running; }
  setState('subiendo');
  running = (async () => {
    try { const r = await cycle(); setState(r || 'ok'); return r === 'ok' || r === 'adjuntos'; }
    catch (e) { console.warn('sync', e); setState(navigator.onLine ? 'error' : 'sinred'); if (navigator.onLine) pronto(); return false; }
    finally { running = null; if (again) { again = false; changed(); } }
  })();
  return running;
}
/* tras un fallo con internet se insiste a los 8 segundos. La biblioteca recuerda un minuto que no pudo renovar
   la sesión: se borra ese recuerdo para no hacer esperar a quien recién recupera la conexión. */
let pronta = 0;
const olvidarFallo = () => { sb.auth.lastRefreshFailure = null; };
function pronto() { clearTimeout(pronta); pronta = setTimeout(() => { olvidarFallo(); sync(); }, 8000); }
function changed() { if (!user || !ready) return; clearTimeout(timer); timer = setTimeout(sync, 2000); }

const STATE = { off: '', subiendo: 'Sincronizando…', ok: 'Todo sincronizado', espera: 'Esperando que cierres el formulario',
  adjuntos: 'Datos sincronizados, pero algún adjunto no subió', sinred: 'Sin conexión: se subirá al volver', error: 'No se pudo sincronizar. Se reintentará.' };
window.rumboSync = () => linking ? 'subiendo' : state;
function setState(s) { state = s; const el = document.getElementById('ctaState'); if (el) { el.textContent = STATE[s]; el.dataset.s = s; } }

/* ---------- Primer ingreso en un equipo ---------- */
function ask(title, text, options) {
  return new Promise(res => {
    const o = overlay(`<h2>${esc(title)}</h2><p>${esc(text)}</p>${options.map((x, i) => `<button class="btn ${i ? 'ghost' : ''}" data-i="${i}">${esc(x[0])}</button>`).join('')}`);
    o.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { o.remove(); res(options[+b.dataset.i][1]); });
  });
}
const soloEjemplos = () => { const s = root.rumboState(); return !Object.keys(s).some(k => ['tasks', 'minor', 'habits', 'inbox', 'projects', 'finance', 'knowledge', 'goals', 'clients', 'debts'].includes(k)
  && (s[k] || []).some(x => !/^Ejemplo:/.test(x.title || x.name || x.text || ''))); };
async function link() {
  const meta = await getMeta();
  if (meta && meta.owner === user.id) { ready = true; return sync(); }
  const row = await fetchRow();
  const otherOwner = meta && meta.owner !== user.id;
  if (row) {
    const c = await ask('Ya tenés datos en tu cuenta', 'Se van a usar en este equipo. ¿Querés guardar antes una copia de lo que hay acá?',
      [['Descargar copia y continuar', 'copy'], ['Continuar sin copia', 'go']]);
    if (c === 'copy') await root.rumboBackup.exportar();
    await setMeta({ owner: user.id, version: row.version, base: JSON.stringify(row.data), up: [] });
    apply(row.data);
  } else {
    let keep = false;
    if (otherOwner) {
      const c = await ask('Este equipo tiene datos de otra cuenta', 'Tu cuenta empieza en blanco. ¿Querés guardar antes una copia de lo que hay acá?',
        [['Descargar copia y continuar', 'copy'], ['Continuar sin copia', 'go']]);
      if (c === 'copy') await root.rumboBackup.exportar();
    } else if (soloEjemplos()) keep = true;       // recién llega: no hay nada que elegir
    else keep = await ask('Tu cuenta está vacía', '¿Qué querés guardar en ella?',
      [['Lo que tengo en este equipo', true], ['Empezar en blanco', false]]);
    if (!keep) apply(starterState());
    await setMeta({ owner: user.id, version: 0, base: null, up: [] });
  }
  ready = true;
  return sync();
}

/* ---------- Salir y borrar ---------- */
async function wipeDevice() {
  root.rumboStop = true;
  localStorage.removeItem('rumbo_os_v1');
  localStorage.removeItem('rumbo_os_v1_danado');
  root.rumboFiles?.close(); (await db()).close();
  await Promise.all(['rumbo-cloud', 'rumbo-att', 'rumbo-sw', 'rumbo-share'].map(n => new Promise(r => {
    const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r();
  })));
  location.replace(HOME);
}
async function logout() {
  clearTimeout(timer);
  if (running) await running;
  const ok = await sync();
  if ((!ok || state !== 'ok') && !confirm('Hay datos o adjuntos que todavía no se subieron y se perderán. ¿Cerrar sesión igual?')) return;
  if (ok && state === 'ok' && !confirm('Se cerrará la sesión y se borrarán los datos de este equipo. Siguen guardados en tu cuenta.')) return;
  ready = false;
  await sb.auth.signOut({ scope: 'local' });
  await wipeDevice();
}
async function removeAccount() {
  if (root.rumboPlanActivo?.()) return toast('Primero cancelá tu suscripción, en «Tu plan».');
  if (prompt('Esto borra tu cuenta y TODOS tus datos, sin vuelta atrás. Escribí BORRAR para confirmar.') !== 'BORRAR') return;
  ready = false; clearTimeout(timer);
  const bucket = sb.storage.from('adjuntos');
  for (;;) {
    const { data, error } = await bucket.list(user.id, { limit: 100 });
    if (error) { ready = true; return toast('No se pudo borrar. Probá de nuevo.'); }
    if (!data.length) break;
    const r = await bucket.remove(data.map(f => user.id + '/' + f.name));
    if (r.error) { ready = true; return toast('No se pudo borrar. Probá de nuevo.'); }
  }
  const { error } = await sb.rpc('delete_my_account');
  if (error) { ready = true; return toast('No se pudo borrar. Probá de nuevo.'); }
  await sb.auth.signOut({ scope: 'local' });
  await wipeDevice();
}

/* ---------- Pantallas ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
.cta{position:fixed;inset:0;z-index:300;overflow:auto;display:flex;padding:20px;color:var(--ink);
  background:radial-gradient(circle at 12% 8%,#ffd45e 0,transparent 42%),radial-gradient(circle at 92% 18%,#ff8fc4 0,transparent 45%),radial-gradient(circle at 80% 95%,#7db4ff 0,transparent 50%),radial-gradient(circle at 8% 92%,#8fe0a6 0,transparent 45%),var(--bg)}
.cta.recover{z-index:310}
.cta>div{margin:auto;width:100%;max-width:390px;display:grid;gap:11px;background:var(--card);border-radius:28px;padding:26px 24px;box-shadow:0 24px 60px #00000030}
.cta h2{margin:0;text-align:center;font-size:26px}.cta p{margin:0;text-align:center;color:var(--mut)}
.cta input{width:100%;min-height:46px}.cta input:focus{border-color:#e8368f;outline:2px solid #e8368f55}
.cta .btn{justify-content:center;width:100%;min-height:46px}
.cta .btn:not(.ghost):not(.gbtn){background:linear-gradient(95deg,#d9480f,#c2257a);border-color:transparent;color:#fff}
.cta .btn.ghost{border:2px solid #e8368f;color:var(--ink);background:transparent}
.cta .gbtn{background:#fff;color:#1f1f1f;border:1px solid #c9c9c9;gap:10px;box-shadow:0 2px 8px #0000001a}
.cta .or{display:flex;align-items:center;gap:10px;color:var(--mut);font-size:13px}.cta .or::before,.cta .or::after{content:'';flex:1;height:1px;background:var(--line)}
.cta .hero{width:104px;height:104px;margin:0 auto;border-radius:50%;background:linear-gradient(160deg,#8fd3ff,#ffe29a);border:4px solid #ff6a3d;overflow:hidden}
.cta .hero svg:last-child{width:100%;height:100%}
.cta .msg{min-height:1.4em;font-size:13px;font-weight:600;text-align:center;color:var(--danger)}
.cta .lnk{background:none;border:0;color:var(--mut);text-decoration:underline;cursor:pointer;padding:6px;font:inherit;font-size:13px}</style>`);
function overlay(html) {
  const o = document.createElement('div');
  o.className = 'cta'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
  o.innerHTML = `<div>${html}</div>`; document.body.appendChild(o); return o;
}
const ERR = [[/invalid login/i, 'Email o contraseña incorrectos.'], [/already registered/i, 'Ese email ya tiene cuenta.'],
  [/password should|weak/i, 'La contraseña es muy débil: usá al menos 8 caracteres.'], [/not confirmed/i, 'Confirmá tu email antes de entrar.'],
  [/not.authorized|sending .*(email|mail)/i, 'No pudimos enviar el correo a esa dirección. Probá de nuevo en un rato o entrá con «Continuar con Google».'],
  [/rate limit|too many|over_\w+_rate|security purposes/i, 'Demasiados intentos. Esperá un rato.'], [/fetch|network/i, 'Sin conexión.']];
const errText = e => {
  const why = (e.code || '') + ' ' + (e.message || ''), known = ERR.find(x => x[0].test(why));
  return known ? known[1] : `No se pudo completar. Detalle: ${e.message || e.code || 'error ' + e.status}`;
};

function loginScreen(aviso) {
  document.querySelector('.cta.login')?.remove();
  const hero = root.rumboAvatar ? `<div class="hero" aria-hidden="true">${root.rumboAvatar().replace('viewBox="-40 -92 80 100"', 'viewBox="-27 -82 54 54"')}</div>` : '';
  const o = overlay(`${document.querySelector('.ptd') ? '<button class="lnk" id="ctaBack" style="justify-self:start;margin:-8px 0 -30px">← Volver</button>' : ''}${hero}<h2>Entrá a Rumbo</h2><p>Guardá tu progreso y usalo en todos tus equipos.</p>
  ${cfg.google ? '<div id="ctaG" hidden style="display:none;gap:10px"><button class="btn gbtn" id="ctaGoogle" type="button"><img src="vendor/google.svg" alt="" width="20" height="20">Continuar con Google</button><div class="or">o con tu email</div></div>' : ''}
  <form style="display:grid;gap:10px"><input type="email" id="ctaMail" placeholder="tu@email.com" autocomplete="email" required>
  <input type="password" id="ctaPass" placeholder="Contraseña (8 o más)" autocomplete="current-password" minlength="8" required>
  <button class="btn" type="submit">Entrar</button></form>
  <button class="btn ghost" id="ctaNew">Crear cuenta nueva</button>
  <button class="lnk" id="ctaForgot">Olvidé mi contraseña</button><div class="msg" aria-live="polite"></div><button class="lnk" id="ctaAgain" hidden>No me llegó: enviar de nuevo</button>
  <button class="lnk" id="ctaSkip">Seguir sin cuenta</button><a class="lnk" href="legal/seguridad.html" target="_blank">Cómo cuidamos tus datos</a>${root.rumboLegal?.() || ''}`);
  o.classList.add('login');
  const $o = s => o.querySelector(s), msg = t => $o('.msg').textContent = t;
  if (typeof aviso === 'string') msg(aviso);
  if (loginError) { msg('No se pudo entrar. Detalle: ' + loginError.slice(0, 200)); loginError = ''; }
  const creds = () => $o('form').reportValidity() ? { email: $o('#ctaMail').value.trim(), password: $o('#ctaPass').value } : null;
  // El botón de Google aparece solo si el proveedor está activado en Supabase.
  if (cfg.google) fetch(cfg.supabaseUrl + '/auth/v1/settings', { headers: { apikey: cfg.supabaseKey } })
    .then(r => r.json()).then(x => { if (x.external?.google) { $o('#ctaG').hidden = false; $o('#ctaG').style.display = 'grid'; } }).catch(() => {});
  if (cfg.google) $o('#ctaGoogle').onclick = async () => {
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: HOME } });
    if (error) msg(errText(error));
  };
  $o('form').onsubmit = async e => {
    e.preventDefault(); const c = creds(); if (!c) return; msg('Entrando…');
    const { error } = await sb.auth.signInWithPassword(c);
    if (error) { msg(errText(error)); if (/not confirmed/i.test(error.message || '')) { again(); $o('#ctaAgain').hidden = false; } }
  };
  const again = () => {
    const b = $o('#ctaAgain'), mail = $o('#ctaMail').value.trim(); b.hidden = true;
    setTimeout(() => { b.hidden = false; }, 60000);   // Supabase acepta un reenvío por minuto
    b.onclick = async () => {
      b.hidden = true; const { error } = await sb.auth.resend({ type: 'signup', email: mail, options: { emailRedirectTo: HOME } });
      msg(error ? errText(error) : 'Te lo enviamos de nuevo. Mirá también en Correo no deseado.'); again();
    };
  };
  $o('#ctaNew').onclick = async () => {
    const c = creds(); if (!c) return; msg('Creando cuenta…');
    const { data, error } = await sb.auth.signUp({ ...c, options: { emailRedirectTo: HOME } });
    if (error) msg(errText(error));
    // Supabase no avisa que el email ya existe: devuelve la cuenta sin identidades y no manda correo.
    else if (data.user && data.user.identities && !data.user.identities.length) msg('Ese email ya tiene cuenta. Tocá «Entrar» o «Olvidé mi contraseña».');
    else if (!data.session) { msg(`Te enviamos un correo a ${c.email}. Abrilo y tocá el enlace para confirmar tu cuenta. Si no está, mirá en Correo no deseado.`); again(); }
  };
  $o('#ctaForgot').onclick = async () => {
    const m = $o('#ctaMail'); if (!m.value || !m.checkValidity()) return msg('Escribí tu email arriba.');
    const { error } = await sb.auth.resetPasswordForEmail(m.value.trim(), { redirectTo: HOME });
    msg(error ? errText(error) : 'Si ese email tiene cuenta, te llegará un enlace. Mirá también en Correo no deseado.');
  };
  $o('#ctaSkip').onclick = () => { localStorage.setItem('rumbo_sin_cuenta', '1'); o.remove(); root.rumboPortada?.cerrar(); };
  const volver = $o('#ctaBack'); if (volver) volver.onclick = () => o.remove();
}
function mailScreen() {
  const link = mailLink, rec = link.type === 'recovery'; mailLink = null;
  const hero = root.rumboAvatar ? `<div class="hero" aria-hidden="true">${root.rumboAvatar().replace('viewBox="-40 -92 80 100"', 'viewBox="-27 -82 54 54"')}</div>` : '';
  const o = overlay(`${hero}<h2>${rec ? 'Recuperá tu cuenta' : '¡Ya casi estás!'}</h2><p>${rec ? 'Tocá el botón y elegí una contraseña nueva.' : 'Tocá el botón para confirmar tu email y entrar a Rumbo.'}</p>
  <button class="btn" id="ctaMailOk" type="button">${rec ? 'Elegir contraseña nueva' : 'Confirmar y entrar'}</button><div class="msg" aria-live="polite"></div>`);
  o.classList.add('mail');
  const b = o.querySelector('#ctaMailOk'), m = o.querySelector('.msg'); b.focus();
  b.onclick = async () => {
    b.disabled = true; m.textContent = 'Un momento…';
    const { error } = await sb.auth.verifyOtp(link);
    if (!error) { o.remove(); if (!rec) toast('Email confirmado. ¡Ya estás en Rumbo!'); return; }
    if (/fetch|network/i.test(error.message || '')) { b.disabled = false; m.textContent = 'Sin conexión. Probá de nuevo.'; return; }
    o.remove(); if (user) return toast('Ese enlace ya se usó o venció.');
    loginScreen(rec ? 'El enlace ya se usó o venció. Tocá «Olvidé mi contraseña» para pedir otro.' : 'El enlace ya se usó o venció. Si ya confirmaste tu email, entrá con tu contraseña.');
  };
}
function newPassword() {
  if (document.querySelector('.cta.recover')) return;
  const o = overlay(`<h2>Nueva contraseña</h2><form style="display:grid;gap:10px"><input type="password" minlength="8" required autocomplete="new-password" placeholder="Contraseña (8 o más)"><button class="btn" type="submit">Guardar</button></form><div class="msg" aria-live="polite"></div>`);
  o.classList.add('recover');
  o.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const { error } = await sb.auth.updateUser({ password: o.querySelector('input').value });
    if (error) o.querySelector('.msg').textContent = errText(error); else { o.remove(); toast('Contraseña actualizada'); }
  };
}

/* Tarjeta en Datos y Ajustes */
const nube = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.6 4.2 4.2 0 0 0 7 18z"/></svg>';
/* la misma brújula del mapa del Reino, en la esquina de la tarjeta */
const brujula = '<svg class="cta-bru" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="#ecdcae" stroke="#6b4115" stroke-width="4"/><g class="ag"><path d="M0-40l8 40-8 40-8-40z" fill="#b3261e"/><path d="M-40 0l40-8 40 8-40 8z" fill="#6b4115" opacity=".8"/></g><text y="-30" text-anchor="middle" font-size="13" font-family="Cinzel,serif" font-weight="900" fill="#3b2410">N</text></svg>';
const card = () => {
  if (!user) return `<div class="card cta-card" style="margin-bottom:14px">${brujula}<div class="cta-top"><span class="cta-av">${nube}</span><div><b>Tu cuenta</b><div>Tus datos están solo en este equipo.</div></div></div>
    <div class="cta-p">Con una cuenta los guardás a salvo y los ves en todos tus equipos.</div><button class="btn cta-w" id="ctaIn">Iniciar sesión o crear cuenta</button></div>`;
  const nom = ((window.rumboState?.() || {}).settings?.userName || '').trim(), mail = user.email || '';
  return `<div class="card cta-card" style="margin-bottom:14px">${brujula}<div class="cta-top"><span class="cta-av">${esc((nom || mail || 'R').charAt(0).toUpperCase())}</span><div><b>${esc(nom || 'Tu cuenta')}</b><div>${esc(mail)}</div></div></div>
    <div class="cta-st" id="ctaState" data-s="${state}">${STATE[state]}</div>
    <div class="cta-bot"><button class="btn sm cta-w" id="ctaSync">Sincronizar ahora</button><button class="btn sm cta-g" id="ctaOut">Cerrar sesión</button></div>
    <button class="cta-del" id="ctaDel">Borrar mi cuenta</button><a class="cta-del" href="legal/seguridad.html" target="_blank">Cómo cuidamos tus datos</a></div>`;
};
const _vs = vSettings; vSettings = function () { return card() + _vs(); };
const _bv = bindView; bindView = function () {
  _bv();
  const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
  on('ctaIn', loginScreen); on('ctaSync', sync); on('ctaOut', logout); on('ctaDel', removeAccount);
};
document.addEventListener('click', e => {   // con sesión, "demo" y "en blanco" también cambian la nube
  if (user && e.target.closest('#btnDemo,#btnBlank') && !confirm('Esto reemplaza tus datos en TODOS tus equipos. ¿Continuar?')) {
    e.preventDefault(); e.stopImmediatePropagation();
  }
}, true);

/* ---------- Arranque ---------- */
let linking = null, provisoria = false;
/* La llave de la sesión vence cada hora y sin conexión no se puede renovar. Si este equipo ya estaba vinculado
   a la cuenta, se entra con lo guardado y se sincroniza cuando vuelve internet. */
const sesionGuardada = () => { try { const x = JSON.parse(localStorage.getItem(sb.auth.storageKey)); return x && x.refresh_token && x.user && x.user.id ? x.user : null; } catch (e) { return null; } };
{
  const u = !mailLink && !cameBack && !loginError && sesionGuardada();
  if (u) {
    user = u; provisoria = true; if (!navigator.onLine) setState('sinred');
    getMeta().then(m => { if (provisoria && m && m.owner === u.id) ready = true; }).catch(() => {});
  }
}
sb.auth.onAuthStateChange((event, session) => setTimeout(() => {   // setTimeout: no llamar a Supabase dentro del aviso
  if (event === 'PASSWORD_RECOVERY') newPassword();
  const next = session?.user || null;
  if (event === 'INITIAL_SESSION' && mailLink) mailScreen();
  if (next) {
    document.querySelector('.cta.login')?.remove(); root.rumboPortada?.cerrar();
    if (user?.id === next.id && !provisoria) { user = next; return; }
    provisoria = false; user = next; ready = false;
    linking = linking || link().catch(e => { console.warn('cuenta', e); setState('error'); }).finally(() => { linking = null; render(); });
  } else if (event === 'INITIAL_SESSION' && provisoria && sesionGuardada()) {
    setState(navigator.onLine ? 'error' : 'sinred');   // no se pudo renovar por falta de conexión: la sesión sigue siendo suya
  } else {
    provisoria = false; user = null; ready = false; setState('off');
    if (event === 'INITIAL_SESSION' && cameBack && !loginError) { history.replaceState(null, '', location.pathname); loginScreen('Si recién confirmaste tu email, ya está listo: entrá con tu contraseña.'); }
    else if (event === 'INITIAL_SESSION' && !document.querySelector('.cta.mail') && (loginError || !localStorage.getItem('rumbo_sin_cuenta'))) { if (loginError || !root.rumboPortada?.abrir()) loginScreen(); }
  }
}, 0));
const retry = () => { if (user && provisoria) return changed(); if (user && !ready && !linking) linking = link().catch(() => setState('error')).finally(() => { linking = null; }); else sync(); };
addEventListener('online', () => { olvidarFallo(); sb.auth.getSession().catch(() => {}).then(retry); });
addEventListener('offline', () => { if (user) setState('sinred'); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) retry(); else if (ready) sync(); });
setInterval(() => { if (!document.hidden) retry(); }, 60000);

root.rumboCloud = { login: () => loginScreen(), changed, sync, logout, removeAccount, state: () => state, sb, user: () => user };
})(typeof window !== 'undefined' ? window : globalThis);
