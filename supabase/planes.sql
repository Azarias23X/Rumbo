-- Rumbo: versión gratis y completa (suscripciones, cortesías y administrador).
-- Ejecutar DESPUÉS de schema.sql y extras.sql en Supabase → SQL Editor. Se puede repetir sin problema.
-- Ejecutarlo NO bloquea nada: el cobro arranca apagado y lo encendés desde la app.

create table if not exists public.planes_config (
  id     int primary key default 1 check (id = 1),
  activo boolean not null default false
);
insert into public.planes_config (id) values (1) on conflict do nothing;

create table if not exists public.administradores (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table if not exists public.cortesias (
  email  text primary key check (email = lower(email) and length(email) < 255),
  creado timestamptz not null default now()
);

create table if not exists public.suscripciones (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  mp_id       text not null,
  estado      text not null,
  plan        text not null,
  hasta       timestamptz,          -- fin del período ya pagado
  actualizado timestamptz not null default now()
);

-- Nadie puede leer ni cambiar estas tablas desde la app.
alter table public.planes_config   enable row level security;
alter table public.administradores enable row level security;
alter table public.cortesias       enable row level security;
alter table public.suscripciones   enable row level security;
revoke all on public.planes_config, public.administradores, public.cortesias, public.suscripciones from anon, authenticated;
grant select on public.planes_config, public.administradores, public.cortesias to service_role;
grant select, insert, update on public.suscripciones to service_role;

-- No se puede borrar una cuenta con el cobro automático activo (seguiría cobrando).
create or replace function public.suscripcion_no_borrar()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.estado = 'authorized' then raise exception 'Cancelá la suscripción antes de borrar la cuenta'; end if;
  return old;
end $$;
drop trigger if exists suscripcion_no_borrar on public.suscripciones;
create trigger suscripcion_no_borrar before delete on public.suscripciones
  for each row execute function public.suscripcion_no_borrar();

-- Qué acceso tiene una persona. La cortesía exige el email confirmado.
create or replace function public.plan_de(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare es_admin boolean; es_cortesia boolean; s public.suscripciones%rowtype; paga boolean;
begin
  es_admin := exists (select 1 from public.administradores a where a.user_id = p_user);
  es_cortesia := exists (select 1 from auth.users u join public.cortesias c on c.email = lower(u.email)
                         where u.id = p_user and u.email_confirmed_at is not null);
  select * into s from public.suscripciones where user_id = p_user;
  paga := coalesce(s.estado = 'authorized' or s.hasta > now(), false);
  return jsonb_build_object(
    'paywall', (select activo from public.planes_config where id = 1),
    'pro', es_admin or es_cortesia or paga,
    'why', case when es_admin then 'admin' when es_cortesia then 'cortesia' when paga then 'suscripcion' else 'gratis' end,
    'admin', es_admin, 'estado', s.estado, 'plan', s.plan, 'hasta', s.hasta);
end $$;
revoke all on function public.plan_de(uuid) from public, anon, authenticated;
grant execute on function public.plan_de(uuid) to service_role;

create or replace function public.my_plan()
returns jsonb language sql stable security definer set search_path = '' as $$
  select public.plan_de(auth.uid());
$$;
revoke all on function public.my_plan() from public;
grant execute on function public.my_plan() to anon, authenticated;

/* ---------- Botones de arrepentimiento y de baja ---------- */
create table if not exists public.solicitudes (
  codigo   text primary key,
  tipo     text not null check (tipo in ('arrepentimiento', 'baja')),
  nombre   text not null check (length(nombre) between 1 and 100),
  email    text not null check (length(email) between 5 and 200),
  detalle  text not null default '' check (length(detalle) <= 600),
  creado   timestamptz not null default now(),
  resuelta timestamptz
);
alter table public.solicitudes enable row level security;
revoke all on public.solicitudes from anon, authenticated;

-- La llama la función "pago". Con topes para que nadie la llene de basura.
create or replace function public.crear_solicitud(p_tipo text, p_nombre text, p_email text, p_detalle text)
returns text language plpgsql security definer set search_path = '' as $$
declare c text := 'R-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
begin
  if (select count(*) from public.solicitudes where email = lower(p_email) and creado > now() - interval '1 day') >= 5
     or (select count(*) from public.solicitudes where creado > now() - interval '1 day') >= 200 then
    return null;
  end if;
  insert into public.solicitudes (codigo, tipo, nombre, email, detalle)
    values (c, p_tipo, p_nombre, lower(p_email), coalesce(p_detalle, ''));
  begin   -- aviso al celular del administrador, si tiene notificaciones activadas
    insert into public.push_queue (user_id, id, send_at, title, body)
      select user_id, 'adm-' || c, now(), 'Rumbo: solicitud de ' || p_tipo, 'Código ' || c || '. Respondé antes de 24 horas.'
      from public.administradores;
  exception when others then null;
  end;
  return c;
end $$;
revoke all on function public.crear_solicitud(text, text, text, text) from public, anon, authenticated;
grant execute on function public.crear_solicitud(text, text, text, text) to service_role;

/* ---------- Panel del administrador (dentro de la app) ---------- */
create or replace function public.admin_panel(p_accion text default 'ver', p_email text default null, p_activo boolean default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.administradores where user_id = auth.uid()) then
    raise exception 'no autorizado';
  end if;
  if p_accion = 'activar' and p_activo is not null then
    update public.planes_config set activo = p_activo where id = 1;
  elsif p_accion = 'dar' then
    insert into public.cortesias (email) values (lower(trim(p_email))) on conflict do nothing;
  elsif p_accion = 'quitar' then
    delete from public.cortesias where email = lower(trim(p_email));
  elsif p_accion = 'resolver' then
    update public.solicitudes set resuelta = now() where codigo = p_email;
  end if;
  return jsonb_build_object(
    'activo', (select activo from public.planes_config where id = 1),
    'cortesias', coalesce((select jsonb_agg(email order by email) from public.cortesias), '[]'::jsonb),
    'suscriptores', (select count(*) from public.suscripciones where estado = 'authorized'),
    'solicitudes', coalesce((select jsonb_agg(to_jsonb(s) order by s.creado) from public.solicitudes s where s.resuelta is null), '[]'::jsonb));
end $$;
revoke all on function public.admin_panel(text, text, boolean) from public, anon;
grant execute on function public.admin_panel(text, text, boolean) to authenticated;

/* ---------- Hacete administrador ----------
   Cambiá TU_EMAIL_AQUI por el email con el que entrás a Rumbo (solo en el editor de Supabase,
   no lo guardes en el repositorio) y ejecutá. */
insert into public.administradores (user_id)
  select id from auth.users where lower(email) = lower('TU_EMAIL_AQUI')
  on conflict do nothing;
