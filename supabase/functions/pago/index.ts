// Rumbo · suscripciones y pagos únicos con Mercado Pago. El token vive solo acá (secreto MP_ACCESS_TOKEN).
// En Supabase, desactivá "Verify JWT" para esta función: la sesión se comprueba adentro
// y los avisos de Mercado Pago llegan sin sesión.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const env = (k: string) => Deno.env.get(k) ?? '';
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));

const precios = () => ({
  mensual: Number(env('MP_PRECIO_MENSUAL') || 5000),   // pesos argentinos
  anual: Number(env('MP_PRECIO_ANUAL') || 50000)
});

async function mp(path: string, method = 'GET', body?: unknown) {
  const r = await fetch('https://api.mercadopago.com' + path, {
    method,
    headers: { Authorization: 'Bearer ' + env('MP_ACCESS_TOKEN'), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error(method, path, r.status, JSON.stringify(j));
    throw new Error(`Mercado Pago ${r.status}: ${j.message ?? ''}`.slice(0, 200));
  }
  return j;
}

const fila = async (uid: string) =>
  (await admin.from('suscripciones').select('*').eq('user_id', uid).maybeSingle()).data;

// Copia a la base el estado real, preguntándoselo a Mercado Pago (nunca se confía en el aviso).
async function sincronizar(id: string) {
  const s = await mp('/preapproval/' + encodeURIComponent(id));
  const uid = String(s.external_reference ?? '');
  if (!/^[0-9a-f-]{36}$/.test(uid)) return;
  const actual = await fila(uid);
  if (actual && actual.mp_id !== s.id && actual.estado === 'authorized') {
    if (s.status !== 'authorized') return;                                   // un intento viejo no pisa al activo
    await mp('/preapproval/' + actual.mp_id, 'PUT', { status: 'cancelled' }); // pagó dos veces: queda una sola
  }
  const meses = Number(s.auto_recurring?.frequency ?? 1);
  let hasta = actual?.hasta ?? null;
  const ultimo = s.summarized?.last_charged_date;
  if (Number(s.summarized?.charged_quantity) > 0 && ultimo) {
    const d = new Date(ultimo);
    d.setMonth(d.getMonth() + meses);
    d.setDate(d.getDate() + 3);                                              // margen por demoras del cobro
    hasta = d.toISOString();
  }
  const { error } = await admin.from('suscripciones').upsert({
    user_id: uid, mp_id: s.id, estado: s.status, plan: meses >= 12 ? 'anual' : 'mensual',
    hasta, actualizado: new Date().toISOString()
  });
  if (error) throw error;
}

// Pago único: igual que arriba, se le pregunta a Mercado Pago y se guarda lo que conteste.
async function sincronizarPago(id: string, solo?: string) {
  const p = await mp('/v1/payments/' + encodeURIComponent(id));
  const [uid, plan] = String(p.external_reference ?? '').split('|');
  // Los cobros de las suscripciones no llevan "|plan": se ignoran acá.
  if (!/^[0-9a-f-]{36}$/.test(uid) || !['mensual', 'anual'].includes(plan) || p.currency_id !== 'ARS') return;
  if (solo && uid !== solo) return;
  const { error } = await admin.rpc('registrar_pago', {
    p_id: String(p.id), p_user: uid, p_plan: plan, p_estado: String(p.status), p_monto: Number(p.transaction_amount)
  });
  if (error) throw error;
}

// Hasta cuándo tiene tiempo pagado de una sola vez (null si no tiene o falta pagos.sql).
async function finPagos(uid: string) {
  const { data } = await admin.rpc('fin_pagos', { p_user: uid });
  return data && new Date(data) > new Date() ? String(data) : null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const url = new URL(req.url);
  const b = await req.json().catch(() => ({}));
  try {
    // Aviso de Mercado Pago
    const tipo = String(b.type ?? url.searchParams.get('type') ?? url.searchParams.get('topic') ?? '');
    if (tipo === 'payment') {
      const id = String(b.data?.id ?? url.searchParams.get('data.id') ?? url.searchParams.get('id') ?? '');
      if (/^\d{1,32}$/.test(id)) await sincronizarPago(id);
      return json({ ok: true });
    }
    if (tipo.startsWith('subscription') || tipo === 'preapproval') {
      const id = String(b.data?.id ?? url.searchParams.get('data.id') ?? url.searchParams.get('id') ?? '');
      if (!/^[\w-]{1,64}$/.test(id)) return json({ ok: true });
      if (tipo === 'subscription_authorized_payment') {
        const cobro = await mp('/authorized_payments/' + id);
        if (cobro.preapproval_id) await sincronizar(cobro.preapproval_id);
      } else if (tipo !== 'subscription_preapproval_plan') await sincronizar(id);
      return json({ ok: true });
    }

    // Botones de arrepentimiento y de baja: la ley pide que funcionen sin iniciar sesión.
    if (b.action === 'solicitud') {
      const nombre = String(b.nombre ?? '').trim().slice(0, 100);
      const email = String(b.email ?? '').trim().slice(0, 200);
      const detalle = String(b.detalle ?? '').trim().slice(0, 600);
      if (!['arrepentimiento', 'baja'].includes(b.tipo) || !nombre || !/^\S+@\S+\.\S+$/.test(email)) {
        return json({ error: 'Completá tu nombre y un email válido.' }, 400);
      }
      const { data, error } = await admin.rpc('crear_solicitud', { p_tipo: b.tipo, p_nombre: nombre, p_email: email, p_detalle: detalle });
      if (error) { console.error(error); return json({ error: 'No se pudo registrar la solicitud.' }, 503); }
      if (!data) return json({ error: 'Ya recibimos varias solicitudes. Probá más tarde.' }, 429);
      return json({ codigo: data });
    }

    if (b.action === 'info') return json({ listo: !!env('MP_ACCESS_TOKEN'), precios: precios() });

    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user) return json({ error: 'Iniciá sesión de nuevo.' }, 401);
    if (!env('MP_ACCESS_TOKEN')) return json({ error: 'Los pagos todavía no están disponibles.' }, 503);
    const actual = await fila(user.id);

    if (b.action === 'pagar') {
      if (actual?.estado === 'authorized') return json({ error: 'Ya tenés una suscripción activa.' }, 409);
      // Si pagos.sql no se ejecutó, no se cobra: el pago no daría acceso.
      const { error } = await admin.rpc('fin_pagos', { p_user: user.id });
      if (error) { console.error(error); return json({ error: 'El pago único todavía no está disponible.' }, 503); }
      const plan = b.plan === 'anual' ? 'anual' : 'mensual';
      const vuelta = env('APP_URL') || 'https://rumbopa.com/?pago=1';
      const pref = await mp('/checkout/preferences', 'POST', {
        items: [{ title: 'Rumbo completo · 1 ' + (plan === 'anual' ? 'año' : 'mes'), quantity: 1, currency_id: 'ARS', unit_price: precios()[plan] }],
        external_reference: user.id + '|' + plan,
        back_urls: { success: vuelta, pending: vuelta, failure: vuelta },
        auto_return: 'approved',
        notification_url: env('SUPABASE_URL') + '/functions/v1/pago?source_news=webhooks'
      });
      return json({ url: pref.init_point });
    }
    if (b.action === 'crear') {
      if (actual?.estado === 'authorized') return json({ error: 'Ya tenés una suscripción activa.' }, 409);
      if (await finPagos(user.id)) return json({ error: 'Todavía tenés tiempo pagado. Podés suscribirte cuando termine.' }, 409);
      const anual = b.plan === 'anual';
      const email = String(b.email ?? '').trim().slice(0, 254);
      if (!/^\S+@\S+\.\S+$/.test(email)) return json({ error: 'Escribí el email de tu cuenta de Mercado Pago.' }, 400);
      const s = await mp('/preapproval', 'POST', {
        reason: 'Rumbo completo · ' + (anual ? 'anual' : 'mensual'),
        external_reference: user.id,
        payer_email: email,
        auto_recurring: {
          frequency: anual ? 12 : 1, frequency_type: 'months',
          transaction_amount: precios()[anual ? 'anual' : 'mensual'], currency_id: 'ARS'
        },
        back_url: env('APP_URL') || 'https://rumbopa.com/?pago=1',
        status: 'pending'
      });
      await sincronizar(s.id);
      return json({ url: s.init_point });
    }
    if (b.action === 'actualizar') {
      if (actual) await sincronizar(actual.mp_id);
      if (/^\d{1,32}$/.test(String(b.pago ?? ''))) await sincronizarPago(String(b.pago), user.id);
      return json({ ok: true });
    }
    if (b.action === 'cancelar') {
      if (!actual) return json({ error: 'No tenés una suscripción.' }, 404);
      await mp('/preapproval/' + actual.mp_id, 'PUT', { status: 'cancelled' });
      await sincronizar(actual.mp_id);
      return json({ ok: true });
    }
    return json({ error: 'acción desconocida' }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message?.slice(0, 200) || 'error' }, 502);
  }
});
