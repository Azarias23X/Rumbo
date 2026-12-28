// Rumbo · envía las notificaciones pendientes, aunque la app esté cerrada.
// En Supabase, desactivá "Verify JWT" para esta función (se protege adentro).
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const env = (k: string) => Deno.env.get(k) ?? '';
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'));
const CONTACT = env('PUSH_CONTACT') || 'https://azarias23x.github.io/Rumbo/';

async function config() {
  const read = async () => (await admin.from('push_config').select('*').eq('id', 1).single()).data;
  let c = await read();
  if (c && !c.public_key) {
    const k = webpush.generateVAPIDKeys();
    await admin.from('push_config').update({ public_key: k.publicKey, private_key: k.privateKey })
      .eq('id', 1).is('public_key', null);
    c = await read();
  }
  return c;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const c = await config();
  if (!c) return json({ error: 'falta ejecutar extras.sql' }, 500);
  const b = await req.json().catch(() => ({}));
  if (b.action === 'key') return json({ key: c.public_key });       // la clave pública no es secreta
  if (req.headers.get('x-cron-secret') !== c.cron_secret) return json({ error: 'no autorizado' }, 401);

  const { data: due, error } = await admin.rpc('push_claim');
  if (error) return json({ error: error.message }, 500);
  if (!due?.length) return json({ sent: 0 });
  webpush.setVapidDetails(CONTACT, c.public_key, c.private_key);
  const { data: subs } = await admin.from('push_subs').select('*')
    .in('user_id', [...new Set(due.map((x: { user_id: string }) => x.user_id))]);
  let sent = 0;
  await Promise.all(due.flatMap((n: any) => (subs ?? []).filter((s: any) => s.user_id === n.user_id).map(async (s: any) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ id: n.id, title: n.title, body: n.body, url: n.url }), { TTL: 6 * 3600, urgency: 'high' });
      sent++;
    } catch (e: any) {
      if (e?.statusCode === 404 || e?.statusCode === 410)
        await admin.from('push_subs').delete().eq('user_id', s.user_id).eq('endpoint', s.endpoint);
      else console.error('push', e?.statusCode, e?.body);
    }
  })));
  return json({ sent });
});
