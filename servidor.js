/* Rumbo · funciones que usan el servidor: IA integrada y notificaciones con la app cerrada.
   Si no hay cuenta o el servidor no está configurado, la app sigue funcionando como siempre. */
(function () {
'use strict';
const cloud = window.rumboCloud;
if (!cloud || !cloud.sb) return;
const sb = cloud.sb;
let has = { ai: false, gif: false }, pushState = 'off', lastHash = '', checkedFor = '';

const call = async (name, body) => {
  const { data, error } = await sb.functions.invoke(name, { body });
  if (error) throw error;
  return data;
};

/* ---------- IA ---------- */
const AI = window.RumboAI;
if (AI) {
  const ask0 = AI.ask, on0 = AI.on;
  AI.server = () => has.ai && !!cloud.user();
  AI.on = () => AI.server() || on0();
  AI.ask = async (system, text, ctx, opts) => {
    // La IA incluida va primero; la búsqueda web solo existe con clave propia.
    if (cloud.user() && !(opts && opts.tools) && !(checkedFor && !has.ai)) {
      try {
        const r = await askServer(system, text, ctx);
        if (r) { AI.last = 'servidor'; return r; }
      } catch (e) {
        if (e && e.context && e.context.status === 429) window.toast && toast('Llegaste al límite de IA de hoy');
      }
    }
    return ask0(system, text, ctx, opts);
  };
}
async function askServer(system, text, ctx) {
  const name = ((window.rumboState && window.rumboState().settings.userName) || '').trim();
  const r = await call('ai', {
    system: system + (name ? ' La persona se llama ' + name + '.' : ''),
    text: text + (ctx ? '\n\nContexto: ' + JSON.stringify(ctx) : '')
  });
  return (r && r.text) || '';
}
window.rumboChat = { on: () => !!cloud.user() && (checkedFor ? !!has.chat : localStorage.getItem('rumbo_ia') === cloud.user().id), pedir: body => call('ai', { action: 'chat', ...body }) };
/* Diagnóstico: dice en palabras por qué la IA incluida responde o no. */
async function testAI() {
  if (!cloud.user()) return 'Iniciá sesión para usar la IA incluida.';
  try {
    const st = await call('ai', { action: 'status' });
    if (!st.ai && window.rumboPlan && window.rumboPlan.paywall && !window.rumboPlan.pro) return 'La IA incluida es parte de Rumbo completo.';
    if (!st.ai) return 'Falta el secreto GEMINI_API_KEY en Supabase (Edge Functions → Secrets). El nombre tiene que ser exactamente ese.';
    has = st; checkedFor = cloud.user().id;
    const r = await askServer('Respondé en una frase corta, en español.', 'Saludá a quien está probando la conexión.');
    return r ? '✅ Funciona. La IA respondió: «' + r + '»' : 'La función no devolvió texto.';
  } catch (e) {
    let body = {};
    try { body = await e.context.json(); } catch (x) { /* sin detalle */ }
    const code = e && e.context && e.context.status;
    return 'No funcionó (' + (code || 'sin conexión') + '): ' + (body.error || e.message) + (body.detail ? ' · ' + body.detail : '');
  }
}
window.rumboGif = async q => {
  if (!has.gif || !cloud.user()) return null;
  try { return (await call('ai', { action: 'gif', q })).url || null; } catch (e) { return null; }
};

/* ---------- Notificaciones ---------- */
const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const wanted = () => { const s = window.rumboState && window.rumboState().settings; return !!(s && s.notif && s.notif.on); };
const b64 = s => Uint8Array.from(atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

async function subscription(create) {
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub && create) {
    const { key } = await call('push', { action: 'key' });
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) });
  }
  return sub;
}
async function unsubscribe() {
  const sub = await subscription(false);
  if (!sub) return;
  await sb.from('push_subs').delete().eq('endpoint', sub.endpoint);
  await sub.unsubscribe();
  lastHash = '';
}
/* Sube al servidor los avisos de los próximos días para que él los envíe a su hora. */
async function upload() {
  const list = window.buildSchedule().filter(x => x.at > Date.now() - 6e5).slice(0, 150);
  const rows = list.map(x => ({
    user_id: cloud.user().id, id: String(x.id).slice(0, 119), send_at: new Date(x.at).toISOString(),
    title: String(x.title).slice(0, 199), body: String(x.body || '').slice(0, 399), url: String(x.url || './').slice(0, 99)
  }));
  const hash = JSON.stringify(rows);
  if (hash === lastHash) return;
  const { data: old, error } = await sb.from('push_queue').select('id').is('sent_at', null);
  if (error) throw error;
  const keep = new Set(rows.map(r => r.id)), gone = old.map(r => r.id).filter(id => !keep.has(id) && !id.startsWith('adm-'));
  if (gone.length) await sb.from('push_queue').delete().in('id', gone);
  if (rows.length) { const r = await sb.from('push_queue').upsert(rows); if (r.error) throw r.error; }
  lastHash = hash;
}
let busy = false;
async function tick() {
  if (busy) return;
  busy = true;
  try {
    const user = cloud.user();
    if (user && checkedFor !== user.id) {
      try { has = (await call('ai', { action: 'status' })) || has; const antes = window.rumboChat.on(); checkedFor = user.id; has.chat ? localStorage.setItem('rumbo_ia', user.id) : localStorage.removeItem('rumbo_ia'); if (antes !== window.rumboChat.on() && window.rumboRedraw && !document.querySelector('#modalRoot > *')) window.rumboRedraw(); } catch (e) { /* se reintenta */ }
    }
    if (!supported) pushState = 'nosupport';
    else if (!user) pushState = 'login';
    else if (!wanted()) { pushState = 'off'; await unsubscribe(); }
    else if (Notification.permission !== 'granted') pushState = 'perm';
    else {
      const sub = await subscription(true), j = sub.toJSON();
      const { error } = await sb.from('push_subs').upsert(
        { user_id: user.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth });
      if (error) throw error;
      await upload();
      pushState = 'on';
    }
  } catch (e) { pushState = 'server'; }
  busy = false;
}
setTimeout(tick, 3500);
setInterval(tick, 30000);
document.addEventListener('visibilitychange', tick);

const logout0 = cloud.logout;
cloud.logout = async () => { try { await unsubscribe(); } catch (e) { /* sin conexión */ } return logout0(); };
document.addEventListener('click', e => { if (e.target.closest('[data-act^="nt."]')) setTimeout(tick, 1500); });

const TXT = {
  on: '✅ Activadas también con la app cerrada en este equipo.',
  off: 'Tocá «Activar notificaciones» para recibirlas también con la app cerrada.',
  login: 'Iniciá sesión para recibirlas con la app cerrada.',
  perm: 'Falta dar permiso de notificaciones en este equipo.',
  server: 'El envío con la app cerrada todavía no está disponible.',
  nosupport: 'Este navegador no permite avisos con la app cerrada. En iPhone: Compartir → «Agregar a inicio» y abrila desde ese ícono.'
};
if (typeof vSettings === 'function') {
  const view = vSettings;
  vSettings = function () {
    const ai = cloud.user() ? '<div class="card grid" style="margin-bottom:14px"><b>🤖 IA incluida</b><div class="sub">No hace falta poner ninguna clave. Lo que le preguntás a la IA se procesa con Google Gemini.</div><button class="btn sm" id="srvTest">Probar IA incluida</button><div class="sub" id="srvRes" aria-live="polite"></div></div>' : '';
    let html = view().replace('<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn alt sm" data-act="nt.on">',
      '<div class="sub"><b>' + TXT[pushState] + '</b></div>$&');
    if (ai) html = html.replace('Modo local (sin IA)', 'IA incluida');
    return ai + html;
  };
}
document.addEventListener('click', async e => {
  if (!e.target.closest('#srvTest')) return;
  const out = document.getElementById('srvRes');
  out.textContent = 'Probando…';
  out.textContent = await testAI();
});
window.rumboServer = { tick, state: () => ({ pushState, ...has }) };
})();
