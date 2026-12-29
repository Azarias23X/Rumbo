/* Completa los datos legales y envía las solicitudes de arrepentimiento y baja (sin necesidad de cuenta). */
(function () {
'use strict';
const L = window.RUMBO_LEGAL || {};
document.querySelectorAll('[data-legal]').forEach(e => {
  const v = L[e.dataset.legal];
  e.textContent = v || '[completar]';
  if (!v) e.className = 'falta';
});
const nav = document.querySelector('nav');
if (nav) nav.innerHTML = '<a href="../">Volver a Rumbo</a><a href="terminos.html">Términos</a><a href="privacidad.html">Privacidad</a><a href="arrepentimiento.html">Botón de arrepentimiento</a><a href="baja.html">Botón de baja</a>';

const form = document.querySelector('form[data-tipo]');
if (!form) return;
form.onsubmit = async e => {
  e.preventDefault();
  const btn = form.querySelector('button'), out = document.getElementById('res'), cfg = window.RUMBO_CONFIG || {};
  btn.disabled = true; out.textContent = 'Enviando…';
  try {
    const r = await fetch(cfg.supabaseUrl + '/functions/v1/pago', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'solicitud', tipo: form.dataset.tipo, nombre: form.nombre.value, email: form.email.value, detalle: form.detalle.value })
    });
    const j = await r.json();
    if (!r.ok || !j.codigo) throw new Error(j.error || 'No se pudo enviar.');
    out.className = 'ok';
    out.textContent = 'Recibimos tu solicitud. Tu código es ' + j.codigo + '. Guardalo: te respondemos al email que indicaste dentro de las 24 horas.';
    form.hidden = true;
  } catch (err) {
    btn.disabled = false;
    out.textContent = (err.message === 'Failed to fetch' ? 'Sin conexión.' : err.message) + (L.email ? ' También podés escribir a ' + L.email + '.' : '');
  }
};
})();
