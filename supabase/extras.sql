-- Rumbo: IA integrada y notificaciones con la app cerrada.
-- Ejecutar DESPUÉS de schema.sql en Supabase → SQL Editor. Se puede repetir sin problema.

create extension if not exists pg_cron;
create extension if not exists pg_net;

/* ---------- Límite de uso de la IA ---------- */
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null default current_date,
  n       int  not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;

-- Suma un uso y dice si todavía está dentro de los límites (por persona y total del día).
create or replace function public.ai_take(p_user uuid, p_user_max int, p_total_max int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare mine int;
begin
  if (select coalesce(sum(n), 0) from public.ai_usage where day = current_date) >= p_total_max then
    return false;
  end if;
  insert into public.ai_usage (user_id, day, n) values (p_user, current_date, 1)
  on conflict (user_id, day) do update set n = public.ai_usage.n + 1
  returning n into mine;
  return mine <= p_user_max;
end $$;
revoke all on function public.ai_take(uuid, int, int) from public, anon, authenticated;
grant execute on function public.ai_take(uuid, int, int) to service_role;

/* ---------- Notificaciones ---------- */
create table if not exists public.push_subs (
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint text not null,
  p256dh   text not null,
  auth     text not null,
  primary key (user_id, endpoint),
  -- solo servicios de notificaciones de los navegadores
  constraint push_endpoint check (length(endpoint) < 1000 and endpoint ~
    '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)/')
);

create table if not exists public.push_queue (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id      text not null,
  send_at timestamptz not null,
  title   text not null,
  body    text not null default '',
  url     text not null default './',
  sent_at timestamptz,
  primary key (user_id, id),
  constraint push_queue_size check (length(id) < 120 and length(title) < 200 and length(body) < 400 and length(url) < 100)
);
create index if not exists push_queue_due on public.push_queue (send_at) where sent_at is null;

alter table public.push_subs enable row level security;
alter table public.push_queue enable row level security;
revoke all on public.push_subs, public.push_queue from anon;
grant select, insert, update, delete on public.push_subs, public.push_queue to authenticated;
drop policy if exists push_subs_propio on public.push_subs;
create policy push_subs_propio on public.push_subs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists push_queue_propio on public.push_queue;
create policy push_queue_propio on public.push_queue for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Tope por persona, para que nadie llene la cola del resto.
create or replace function public.push_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'push_queue' then
    if (select count(*) from public.push_queue where user_id = new.user_id) >= 200 then return null; end if;
  elsif (select count(*) from public.push_subs where user_id = new.user_id) >= 10
        and not exists (select 1 from public.push_subs where user_id = new.user_id and endpoint = new.endpoint) then
    return null;
  end if;
  return new;
end $$;
drop trigger if exists push_queue_limit on public.push_queue;
create trigger push_queue_limit before insert on public.push_queue for each row execute function public.push_limit();
drop trigger if exists push_subs_limit on public.push_subs;
create trigger push_subs_limit before insert on public.push_subs for each row execute function public.push_limit();

-- Claves del envío: solo las lee el servidor. Se generan solas.
create table if not exists public.push_config (
  id          int primary key check (id = 1),
  public_key  text,
  private_key text,
  cron_secret text not null
);
alter table public.push_config enable row level security;
revoke all on public.push_config from anon, authenticated;
insert into public.push_config (id, cron_secret)
values (1, gen_random_uuid()::text || gen_random_uuid()::text)
on conflict (id) do nothing;
-- El servidor necesita permiso explícito (algunos proyectos no lo dan solo).
grant usage on schema public to service_role;
grant select, update on public.push_config to service_role;
grant select, delete on public.push_subs to service_role;

-- Toma los avisos vencidos (una sola vez cada uno).
create or replace function public.push_claim()
returns setof public.push_queue language sql security definer set search_path = '' as $$
  delete from public.push_queue where send_at < now() - interval '3 days';
  update public.push_queue q set sent_at = now()
  where (q.user_id, q.id) in (
    select user_id, id from public.push_queue
    where sent_at is null and send_at <= now() and send_at > now() - interval '6 hours'
    order by send_at limit 200 for update skip locked)
  returning q.*;
$$;
revoke all on function public.push_claim() from public, anon, authenticated;
grant execute on function public.push_claim() to service_role;

-- Cada minuto se envían los avisos que correspondan.
-- Si usás otro proyecto de Supabase, cambiá la dirección.
select cron.schedule('rumbo-push', '* * * * *', $$
  select net.http_post(
    url     := 'https://bsagmcpaeagwmomrllyy.supabase.co/functions/v1/push',
    headers := jsonb_build_object('Content-Type', 'application/json',
                 'x-cron-secret', (select cron_secret from public.push_config where id = 1)),
    body    := '{}'::jsonb);
$$);
