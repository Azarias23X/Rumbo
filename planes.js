/* Rumbo · versión gratis y completa: pantalla de suscripción y panel del administrador.
   Sin el archivo supabase/planes.sql ejecutado, o con el cobro apagado, todo queda desbloqueado. */
(function () {
'use strict';
const cloud = window.rumboCloud;
if (!cloud || !cloud.sb) return;
const sb = cloud.sb;
const KEY = 'rumbo_plan';
let real = null, preview = false, panel = null, info = null;
try { real = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* sin copia */ }

const call = async body => {
  const { data, error } = await sb.functions.invoke('pago', { body });
  if (error) {
    let d = {};
    try { d = await error.context.json(); } catch (e) { /* sin detalle */ }
    throw new Error(d.error || 'No se pudo conectar con el servidor de pagos.');
  }
  return data;
};

/* Lo que mira la app. "Ver como gratis" solo lo usa el administrador para probar. */
function publish() {
  window.rumboPlan = real ? (preview ? { ...real, paywall: true, pro: false, why: 'gratis' } : real) : null;
}
publish();
function redraw() {
  if (document.querySelector('#modalRoot')?.firstElementChild || document.querySelector('.talk,.coach,.cap')) return;
  window.rumboRedraw ? window.rumboRedraw() : window.render();
}
async function refresh() {
  if (cloud.user()) {                             // con la sesión sin renovar contestaría «gratis»
    const { data: { session } } = await sb.auth.getSession().catch(() => ({ data: {} }));
    if (!session) return;
  }
  const { data, error } = await sb.rpc('my_plan');
  if (error || !data) return;                     // sin conexión o sin planes.sql: queda la última copia
  const before = JSON.stringify(window.rumboPlan);
  real = data; localStorage.setItem(KEY, JSON.stringify(data));
  if (!data.admin) { preview = false; panel = null; }
  publish();
  if (JSON.stringify(window.rumboPlan) !== before) redraw();
}
async function loadPanel(accion = 'ver', email = null, activo = null) {
  const { data, error } = await sb.rpc('admin_panel', { p_accion: accion, p_email: email, p_activo: activo });
  if (error) return toast('No se pudo. ' + error.message);
  panel = data; await refresh(); redraw();
}

/* ---------- Enlaces legales ---------- */
const completo = () => ['titular', 'cuit', 'domicilio', 'email'].every(k => (window.RUMBO_LEGAL || {})[k]);
// Se muestran cuando ya cargaste tus datos o cuando el cobro está encendido.
window.rumboLegal = () => !(completo() || window.rumboPlan?.paywall) ? '' :
  '<div class="legal" style="display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;font-size:13px;margin:14px 0">'
  + [['arrepentimiento', 'Botón de arrepentimiento'], ['baja', 'Botón de baja'], ['terminos', 'Términos'], ['privacidad', 'Privacidad'], ['seguridad', 'Tus datos']]
    .map(([p, t]) => `<a href="legal/${p}.html" style="color:inherit;text-decoration:underline">${t}</a>`).join('') + '</div>';

/* ---------- Suscripción ---------- */
const pesos = n => '$' + Number(n).toLocaleString('es-AR');
window.rumboPaywall = async function () {
  openModal('<div class="grid" id="plBox" style="gap:10px"><b>Cargando…</b></div>');
  try { info = await call({ action: 'info' }); } catch (e) { info = { listo: false }; }
  const box = document.getElementById('plBox');
  if (!box) return;
  const user = cloud.user();
  const ahorro = info.listo ? Math.round((1 - info.precios.anual / (info.precios.mensual * 12)) * 100) : 0;
  const unico = window.rumboPlan?.why === 'pago';   // con tiempo pagado solo se puede sumar más
  box.innerHTML = `<b style="font-size:20px">⭐ Rumbo completo</b>
    <div class="sub">Clientes, Metas y Estrategia, Finanzas detalladas, Marketing, Manuales y Stock, Sprints, Revisiones, Segundo Cerebro, Números clave, Automatizaciones y todo el mapa de Aldo.</div>
    <div class="card-in grid" style="gap:4px"><b>Próximamente</b><div class="sub">La IA de Rumbo, entrenada para ayudarte · Complementos · Misiones y desafíos con recompensas · Y más</div></div>
    <div class="sub">Tus datos se conservan siempre, pagues o no.</div>
    ${window.rumboInvitar?.disponible() ? '<button class="btn ghost" data-inv="compartir">Probalo 14 días gratis invitando a alguien</button>' : ''}
    ${!info.listo ? '<div class="sub"><b>Los pagos todavía no están disponibles.</b></div>'
      : !user ? '<button class="btn" id="plIn">Iniciá sesión o creá tu cuenta para suscribirte</button>'
      : `<label class="fl ck"><input type="checkbox" id="plOk"> <span>Acepto los <a href="legal/terminos.html" target="_blank">Términos</a> y la <a href="legal/privacidad.html" target="_blank">Política de privacidad</a></span></label>
         ${unico ? '' : `<div class="card-in grid" style="gap:8px"><b>Suscripción · se renueva sola</b>
         <label class="sub" for="plMail">Email de tu cuenta de Mercado Pago</label>
         <input type="email" id="plMail" value="${esc(user.email || '')}" autocomplete="email">
         <button class="btn" data-plan="mensual">Mensual · ${pesos(info.precios.mensual)}</button>
         <button class="btn alt" data-plan="anual">Anual · ${pesos(info.precios.anual)}${ahorro > 0 ? ` (ahorrás ${ahorro}%)` : ''}</button>
         <div class="sub">Se cobra sola hasta que la canceles desde Datos y Ajustes.</div></div>`}
         <div class="card-in grid" style="gap:8px"><b>${unico ? 'Sumar más tiempo' : 'Pagar una sola vez'}</b>
         <button class="btn ghost" data-unico="mensual">1 mes · ${pesos(info.precios.mensual)}</button>
         <button class="btn ghost" data-unico="anual">1 año · ${pesos(info.precios.anual)}</button>
         <div class="sub">Sin renovación ni cuenta obligatoria: tarjeta, dinero en Mercado Pago o efectivo.</div></div>
         <div class="pl-seguro"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><div><b>Pago procesado por Mercado Pago</b><br>Rumbo nunca ve tu tarjeta. <a href="legal/seguridad.html" target="_blank">Cómo cuidamos tus datos</a></div></div>`}
    <div class="sub" id="plMsg" aria-live="polite" style="color:#d9371b"></div>`;
  const login = box.querySelector('#plIn');
  if (login) login.onclick = () => { closeModal(); localStorage.removeItem('rumbo_sin_cuenta'); cloud.login(); };
  box.querySelectorAll('[data-plan],[data-unico]').forEach(b => b.onclick = async () => {
    const msg = box.querySelector('#plMsg');
    if (!box.querySelector('#plOk').checked) { msg.textContent = 'Para seguir, aceptá los términos.'; return; }
    msg.textContent = 'Abriendo Mercado Pago…'; b.disabled = true;
    try {
      const r = await call(b.dataset.unico ? { action: 'pagar', plan: b.dataset.unico }
        : { action: 'crear', plan: b.dataset.plan, email: box.querySelector('#plMail').value });
      if (!/^https:\/\//.test(r.url || '')) throw new Error('Mercado Pago no devolvió el enlace de pago.');
      location.href = r.url;
    } catch (e) { msg.textContent = e.message; b.disabled = false; }
  });
};
window.rumboPlanRefresh = () => refresh();
window.rumboPlanActivo = () => real?.estado === 'authorized';

/* ---------- Tarjetas en Datos y Ajustes ---------- */
const fecha = d => new Date(d).toLocaleDateString('es-AR');
function card() {
  const p = window.rumboPlan;
  if (!p || (!p.paywall && !p.admin && !p.estado)) return '';
  const sub = p.estado === 'authorized';
  const texto = p.why === 'admin' ? 'Sos administrador: tenés todo sin pagar.'
    : p.why === 'cortesia' ? 'Tenés acceso completo de cortesía.'
    : p.why === 'pago' ? `Pago único: tenés todo hasta el ${fecha(p.hasta)}. No se renueva solo.`
    : p.why === 'prueba' ? `Prueba gratis: tenés todo hasta el ${fecha(p.hasta)}.`
    : sub ? `Suscripción ${esc(p.plan)} activa.`
    : p.why === 'suscripcion' ? `Suscripción cancelada: tenés todo hasta el ${fecha(p.hasta)}.`
    : !p.paywall ? '' : 'Estás en la versión gratis.';
  let html = `<div class="card grid" style="margin-bottom:14px"><b>⭐ Tu plan</b><div class="sub">${texto}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap">${!p.pro || p.why === 'prueba' || p.why === 'pago' ? `<button class="btn sm" id="plGo">${p.why === 'pago' ? 'Sumar más tiempo' : 'Ver Rumbo completo'}</button>` : ''}
    </div>${sub || p.estado === 'paused' ? `<button class="btn ghost" id="plCancel">Dar de baja la renovación ${p.plan === 'anual' ? 'anual' : 'mensual'}</button>
    <div class="sub">No se te vuelve a cobrar. Lo que ya pagaste lo seguís usando hasta que termine.</div>` : ''}</div>`;
  if (real?.admin) {
    html += `<div class="card grid" style="margin-bottom:14px"><b>🛠️ Administrador</b>
      <label class="fl ck"><input type="checkbox" id="plPrev" ${preview ? 'checked' : ''}> Ver la app como usuario gratis (solo en este equipo)</label>
      ${window.rumboProg ? window.rumboProg.admin() : ''}
      ${!panel ? '<div class="sub">Cargando…</div>' : `
      <label class="fl ck"><input type="checkbox" id="plOn" ${panel.activo ? 'checked' : ''}> Cobro activado para todos</label>
      <div class="sub">Suscripciones activas: ${Number(panel.suscriptores)}</div>
      ${completo() ? '' : '<div class="sub" style="color:#d9371b">Antes de cobrar, completá tus datos en legal/datos.js.</div>'}
      ${(panel.solicitudes || []).length ? '<b>Solicitudes pendientes (responder en 24 h)</b><div class="sub">Antes de actuar, confirmá por email que la pidió el titular.</div>' : ''}
      ${(panel.solicitudes || []).map(s => `<div class="card-in grid" style="gap:4px"><b>${esc(s.tipo)} · ${esc(s.codigo)}</b><div class="sub" style="overflow-wrap:anywhere">${esc(s.nombre)} · ${esc(s.email)} · ${new Date(s.creado).toLocaleString('es-AR')}</div>${s.detalle ? `<div class="sub" style="overflow-wrap:anywhere">${esc(s.detalle)}</div>` : ''}<button class="btn ghost sm" data-resolver="${esc(s.codigo)}">Marcar resuelta</button></div>`).join('')}
      <b>Acceso gratis (cortesía)</b>
      <form id="plAdd" class="row" style="gap:8px"><input type="email" id="plNew" placeholder="email@ejemplo.com" required style="flex:1;min-width:0"><button class="btn sm">Dar acceso</button></form>
      ${panel.cortesias.map(c => `<div class="row sp"><span class="sub" style="min-width:0;overflow-wrap:anywhere">${esc(c)}</span><button class="btn ghost sm" data-quitar="${esc(c)}">Quitar</button></div>`).join('') || '<div class="sub">Nadie todavía.</div>'}`}
    </div>`;
  }
  return html;
}
if (typeof vSettings === 'function') {
  const view = vSettings;
  vSettings = function () {
    if (real?.admin && !panel) loadPanel();
    return card() + view() + window.rumboLegal();
  };
  if (typeof vToday === 'function') { const hoy = vToday; vToday = function () { return hoy() + window.rumboLegal(); }; }
  const bind = bindView;
  bindView = function () {
    bind();
    const on = (id, ev, f) => { const e = document.getElementById(id); if (e) e[ev] = f; };
    on('plGo', 'onclick', window.rumboPaywall);
    on('plPrev', 'onchange', e => { preview = e.target.checked; publish(); redraw(); });
    on('plOn', 'onchange', e => {
      if (e.target.checked && !confirm('Desde ahora, quien no pague ni tenga cortesía verá la versión gratis. ¿Activar?')) { e.target.checked = false; return; }
      loadPanel('activar', null, e.target.checked);
    });
    on('plAdd', 'onsubmit', e => { e.preventDefault(); loadPanel('dar', document.getElementById('plNew').value); });
    document.querySelectorAll('[data-quitar]').forEach(b => b.onclick = () => loadPanel('quitar', b.dataset.quitar));
    document.querySelectorAll('[data-resolver]').forEach(b => b.onclick = () => loadPanel('resolver', b.dataset.resolver));
    on('plCancel', 'onclick', async () => {
      if (!confirm('¿Dar de baja la renovación? No se te vuelve a cobrar y seguís con todo hasta el fin del período ya pagado.')) return;
      try { await call({ action: 'cancelar' }); await refresh(); redraw(); toast('Listo: la renovación quedó dada de baja'); }
      catch (e) { toast(e.message); }
    });
  };
}

/* ---------- Arranque ---------- */
async function start() {
  const q = new URLSearchParams(location.search), volvio = q.has('pago'), pago = q.get('payment_id');
  if (volvio && cloud.user()) {
    history.replaceState(null, '', location.pathname);
    try { await call({ action: 'actualizar', pago }); } catch (e) { /* llegará el aviso */ }
    await refresh();
    toast(real?.why !== 'gratis' ? '⭐ ¡Listo! Tenés Rumbo completo.' : 'Estamos esperando la confirmación del pago.');
    return;
  }
  await refresh();
}
sb.auth.onAuthStateChange(event => {
  if (['INITIAL_SESSION', 'SIGNED_IN', 'SIGNED_OUT'].includes(event)) {
    if (event === 'SIGNED_OUT') { localStorage.removeItem(KEY); real = null; preview = false; panel = null; publish(); }
    setTimeout(start, 600);
  }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
