-- Rumbo: pago único (1 mes o 1 año, sin renovación) con Mercado Pago Checkout Pro.
-- Ejecutar DESPUÉS de planes.sql e invitaciones.sql. Se puede repetir sin problema.
-- Si alguna vez volvés a ejecutar planes.sql o invitaciones.sql, ejecutá este de nuevo.

do $$ begin
  if to_regprocedure('public.fin_prueba(uuid)') is null then
    raise exception 'Primero ejecutá supabase/invitaciones.sql';
  end if;
end $$;

create table if not exists public.pagos (
  id       text primary key,               -- número de pago de Mercado Pago
  user_id  uuid references auth.users (id) on delete set null,
  plan     text not null check (plan in ('mensual', 'anual')),
  estado   text not null,
  monto    numeric not null,
  aprobado timestamptz,
  base     timestamptz,                    -- hasta cuándo ya tenía acceso al pagar
  creado   timestamptz not null default now()
);
alter table public.pagos enable row level security;
revoke all on public.pagos from anon, authenticated;
grant select on public.pagos to service_role;

-- Hasta cuándo cubren los pagos aprobados, uno a continuación del otro.
-- Si uno se devuelve, deja de contar y los demás se acomodan solos.
create or replace function public.fin_pagos(p_user uuid)
returns timestamptz language plpgsql stable security definer set search_path = '' as $$
declare r record; fin timestamptz;
begin
  for r in select plan, aprobado, base from public.pagos
           where user_id = p_user and estado = 'approved' order by aprobado, id loop
    fin := greatest(fin, r.aprobado, r.base) + case when r.plan = 'anual' then interval '1 year' else interval '1 month' end;
  end loop;
  return fin;
end $$;
revoke all on function public.fin_pagos(uuid) from public, anon, authenticated;
grant execute on function public.fin_pagos(uuid) to service_role;

-- La llama la función "pago" con lo que responde Mercado Pago. Repetir el aviso no suma tiempo.
create or replace function public.registrar_pago(p_id text, p_user uuid, p_plan text, p_estado text, p_monto numeric)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from auth.users where id = p_user) then return; end if;
  insert into public.pagos (id, user_id, plan, estado, monto) values (p_id, p_user, p_plan, p_estado, p_monto)
    on conflict (id) do update set estado = excluded.estado;
  if p_estado = 'approved' then
    update public.pagos set aprobado = now(),
      base = greatest(public.fin_prueba(p_user), (select s.hasta from public.suscripciones s where s.user_id = p_user))
      where id = p_id and aprobado is null;
  end if;
end $$;
revoke all on function public.registrar_pago(text, uuid, text, text, numeric) from public, anon, authenticated;
grant execute on function public.registrar_pago(text, uuid, text, text, numeric) to service_role;

create or replace function public.plan_de(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare es_admin boolean; es_cortesia boolean; s public.suscripciones%rowtype; sus boolean; unico boolean; prueba boolean; fp timestamptz; fu timestamptz;
begin
  es_admin := exists (select 1 from public.administradores a where a.user_id = p_user);
  es_cortesia := exists (select 1 from auth.users u join public.cortesias c on c.email = lower(u.email)
                         where u.id = p_user and u.email_confirmed_at is not null);
  select * into s from public.suscripciones where user_id = p_user;
  sus := coalesce(s.estado = 'authorized' or s.hasta > now(), false);
  fu := public.fin_pagos(p_user); unico := coalesce(fu > now(), false);
  fp := public.fin_prueba(p_user); prueba := coalesce(fp > now(), false);
  return jsonb_build_object(
    'paywall', (select activo from public.planes_config where id = 1),
    'pro', es_admin or es_cortesia or sus or unico or prueba,
    'why', case when es_admin then 'admin' when es_cortesia then 'cortesia'
                when coalesce(s.estado = 'authorized', false) then 'suscripcion'
                when unico then 'pago' when sus then 'suscripcion' when prueba then 'prueba' else 'gratis' end,
    'admin', es_admin, 'estado', s.estado, 'plan', s.plan,
    'hasta', case when unico and not coalesce(s.estado = 'authorized', false) then fu when sus then s.hasta when prueba then fp else s.hasta end);
end $$;
revoke all on function public.plan_de(uuid) from public, anon, authenticated;
grant execute on function public.plan_de(uuid) to service_role;
