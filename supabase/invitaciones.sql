-- Rumbo: 14 días de Rumbo completo para quien invita y para quien llega con la invitación.
-- Ejecutar DESPUÉS de planes.sql en Supabase → SQL Editor. Se puede repetir sin problema.
-- Si alguna vez volvés a ejecutar planes.sql, ejecutá este archivo de nuevo.
-- Los 14 días empiezan a correr recién cuando el cobro está encendido (antes todo está abierto).

alter table public.planes_config add column if not exists activado_en timestamptz;
update public.planes_config set activado_en = now() where activo and activado_en is null;

create or replace function public.planes_marcar_inicio()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.activo and new.activado_en is null then new.activado_en := now(); end if;
  return new;
end $$;
drop trigger if exists planes_marcar_inicio on public.planes_config;
create trigger planes_marcar_inicio before update on public.planes_config
  for each row execute function public.planes_marcar_inicio();

create table if not exists public.invitaciones (
  user_id uuid primary key references auth.users (id) on delete cascade,
  codigo  text not null unique
);
create table if not exists public.referidos (
  invitado  uuid primary key references auth.users (id) on delete cascade,
  invitador uuid references auth.users (id) on delete set null,
  creado    timestamptz not null default now()
);
create table if not exists public.pruebas (
  user_id uuid primary key references auth.users (id) on delete cascade,
  desde   timestamptz not null default now()
);
-- Huella del email (no el email): evita repetir la prueba borrando y creando la cuenta.
create table if not exists public.pruebas_usadas (huella text primary key);

alter table public.invitaciones   enable row level security;
alter table public.referidos      enable row level security;
alter table public.pruebas        enable row level security;
alter table public.pruebas_usadas enable row level security;
revoke all on public.invitaciones, public.referidos, public.pruebas, public.pruebas_usadas from anon, authenticated;

-- En Gmail, los puntos y lo que va después de "+" son la misma casilla.
create or replace function public.huella_email(p_email text)
returns text language sql immutable set search_path = '' as $$
  select md5(case when split_part(lower(p_email), '@', 2) in ('gmail.com', 'googlemail.com')
    then replace(split_part(split_part(lower(p_email), '@', 1), '+', 1), '.', '') || '@gmail.com'
    else split_part(split_part(lower(p_email), '@', 1), '+', 1) || '@' || split_part(lower(p_email), '@', 2) end);
$$;

-- Cuándo termina la prueba: null si no tiene o si el cobro todavía no arrancó.
create or replace function public.fin_prueba(p_user uuid)
returns timestamptz language sql stable security definer set search_path = '' as $$
  select greatest(p.desde, c.activado_en) + interval '14 days'
  from public.pruebas p, public.planes_config c
  where p.user_id = p_user and c.id = 1 and c.activado_en is not null;
$$;
revoke all on function public.fin_prueba(uuid) from public, anon, authenticated;

create or replace function public.dar_prueba(p_user uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare h text; n int;
begin
  select public.huella_email(email) into h from auth.users where id = p_user and email is not null;
  if h is null then return false; end if;
  insert into public.pruebas_usadas (huella) values (h) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return false; end if;
  insert into public.pruebas (user_id) values (p_user) on conflict do nothing;
  return true;
end $$;
revoke all on function public.dar_prueba(uuid) from public, anon, authenticated;

-- Mi código y cómo voy.
create or replace function public.mi_invitacion()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c text;
begin
  if u is null then raise exception 'sin sesion'; end if;
  select codigo into c from public.invitaciones where user_id = u;
  if c is null then
    loop
      c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
      insert into public.invitaciones (user_id, codigo) values (u, c) on conflict do nothing;
      select codigo into c from public.invitaciones where user_id = u;
      exit when c is not null;
    end loop;
  end if;
  return jsonb_build_object(
    'codigo', c,
    'amigos', (select count(*) from public.referidos where invitador = u),
    'prueba', exists (select 1 from public.pruebas where user_id = u),
    'hasta', public.fin_prueba(u),
    'puede_usar', not exists (select 1 from public.referidos where invitado = u)
      and exists (select 1 from auth.users where id = u and created_at > now() - interval '7 days'));
end $$;
revoke all on function public.mi_invitacion() from public, anon;
grant execute on function public.mi_invitacion() to authenticated;

-- La usa quien llega invitado. Solo cuentas nuevas y con email confirmado.
create or replace function public.usar_invitacion(p_codigo text)
returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); quien uuid; me auth.users%rowtype;
begin
  if u is null then return 'sin_sesion'; end if;
  select * into me from auth.users where id = u;
  if me.email_confirmed_at is null then return 'sin_confirmar'; end if;
  select user_id into quien from public.invitaciones where codigo = upper(trim(p_codigo));
  if quien is null then return 'codigo_invalido'; end if;
  if quien = u or public.huella_email(me.email) = (select public.huella_email(email) from auth.users where id = quien) then return 'propio'; end if;
  if me.created_at < now() - interval '7 days' then return 'cuenta_vieja'; end if;
  insert into public.referidos (invitado, invitador) values (u, quien) on conflict do nothing;
  if not found then return 'ya_usada'; end if;
  if not public.dar_prueba(u) then return 'ya_usada'; end if;
  if public.dar_prueba(quien) then
    begin   -- aviso a quien invitó, si tiene notificaciones activadas
      insert into public.push_queue (user_id, id, send_at, title, body)
        values (quien, 'inv-' || u, now(), 'Se sumó alguien con tu invitación', 'Los dos tienen 14 días de Rumbo completo.');
    exception when others then null;
    end;
  end if;
  return 'ok';
end $$;
revoke all on function public.usar_invitacion(text) from public, anon;
grant execute on function public.usar_invitacion(text) to authenticated;

-- El acceso ahora también cuenta la prueba.
create or replace function public.plan_de(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare es_admin boolean; es_cortesia boolean; s public.suscripciones%rowtype; paga boolean; fp timestamptz; prueba boolean;
begin
  es_admin := exists (select 1 from public.administradores a where a.user_id = p_user);
  es_cortesia := exists (select 1 from auth.users u join public.cortesias c on c.email = lower(u.email)
                         where u.id = p_user and u.email_confirmed_at is not null);
  select * into s from public.suscripciones where user_id = p_user;
  paga := coalesce(s.estado = 'authorized' or s.hasta > now(), false);
  fp := public.fin_prueba(p_user);
  prueba := coalesce(fp > now(), false);
  return jsonb_build_object(
    'paywall', (select activo from public.planes_config where id = 1),
    'pro', es_admin or es_cortesia or paga or prueba,
    'why', case when es_admin then 'admin' when es_cortesia then 'cortesia' when paga then 'suscripcion' when prueba then 'prueba' else 'gratis' end,
    'admin', es_admin, 'estado', s.estado, 'plan', s.plan,
    'hasta', case when prueba and not paga then fp else s.hasta end);
end $$;
revoke all on function public.plan_de(uuid) from public, anon, authenticated;
grant execute on function public.plan_de(uuid) to service_role;
