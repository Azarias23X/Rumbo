// Rumbo · IA integrada. La clave vive solo acá (secreto GEMINI_API_KEY), nunca en la app.
// En Supabase, desactivá "Verify JWT" para esta función: la sesión se comprueba adentro.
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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return json({ error: 'sin sesión' }, 401);

  const b = await req.json().catch(() => ({}));
  // Con el cobro activado, la IA es parte de la versión completa (si planes.sql no está, no se limita).
  const { data: plan } = await admin.rpc('plan_de', { p_user: user.id });
  const libre = !plan?.paywall || plan.pro;
  if (b.action === 'status') return json({ ai: libre && !!env('GEMINI_API_KEY'), gif: libre && !!env('GIPHY_API_KEY') });
  if (!libre) return json({ error: 'es parte de Rumbo completo' }, 403);

  const take = async () => (await admin.rpc('ai_take', {
    p_user: user.id,
    p_user_max: Number(env('AI_DAILY_LIMIT') || 40),
    p_total_max: Number(env('AI_TOTAL_LIMIT') || 1000)
  })).data === true;

  if (b.action === 'gif') {
    const key = env('GIPHY_API_KEY'), q = String(b.q ?? '').slice(0, 60);
    if (!key || !q) return json({ url: null });
    const u = new URL('https://api.giphy.com/v1/gifs/search');
    u.search = new URLSearchParams({ api_key: key, q, limit: '15', rating: 'g', lang: 'es' }).toString();
    const r = await fetch(u);
    const list = r.ok ? (await r.json()).data ?? [] : [];
    const g = list[Math.floor(Math.random() * list.length)];
    return json({ url: g?.images?.downsized_medium?.url ?? null });
  }

  const key = env('GEMINI_API_KEY');
  if (!key) return json({ error: 'sin clave' }, 503);
  const system = String(b.system ?? '').slice(0, 4000), text = String(b.text ?? '').slice(0, 8000);
  if (!text) return json({ error: 'vacío' }, 400);
  if (!(await take())) return json({ error: 'límite diario' }, 429);

  const models = [env('GEMINI_MODEL'), 'gemini-flash-lite-latest', 'gemini-flash-latest'].filter(Boolean);
  let detail = '';
  for (const model of models) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text }] }],
        generationConfig: { maxOutputTokens: 2048 }
      })
    });
    if (!r.ok) {
      const body = await r.text();
      console.error(model, r.status, body);
      try { detail = `Gemini ${r.status}: ${JSON.parse(body).error?.message ?? ''}`.slice(0, 200); } catch { detail = `Gemini ${r.status}`; }
      if (r.status === 404) continue;        // ese modelo ya no existe: probar el siguiente
      break;
    }
    const j = await r.json();
    const out = j.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('').trim();
    if (out) return json({ text: out });
    break;
  }
  return json({ error: 'la IA no respondió', detail }, 502);
});
