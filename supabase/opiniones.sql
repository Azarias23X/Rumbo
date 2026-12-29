-- Rumbo: opiniones de la gente (valoración a los 3 días de uso y pregunta a la semana).
-- Ejecutar una vez en el editor SQL de Supabase, después de planes.sql. Se puede volver a ejecutar.
create table if not exists public.opiniones (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,     -- vacío si respondió sin cuenta
  tipo text not null check (tipo in ('valoracion','semana')),
  estrellas int check (estrellas between 1 and 5),
  sentir text check (length(sentir) <= 40),
  util text check (length(util) <= 40),
  comentario text check (length(comentario) <= 1000),
  creado timestamptz not null default now()
);
create unique index if not exists opiniones_una on public.opiniones (user_id, tipo) where user_id is not null;
alter table public.opiniones enable row level security;          -- sin políticas: solo se entra por las funciones
revoke all on public.opiniones from anon, authenticated;

create or replace function public.enviar_opinion(p_tipo text, p_estrellas int default null, p_sentir text default null,
  p_util text default null, p_comentario text default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_tipo = 'valoracion' and p_estrellas is null then raise exception 'faltan las estrellas'; end if;
  if auth.uid() is null and (select count(*) from public.opiniones where user_id is null and creado > now() - interval '1 day') >= 200 then
    raise exception 'demasiadas opiniones por hoy';              -- freno contra envíos automáticos
  end if;
  insert into public.opiniones (user_id, tipo, estrellas, sentir, util, comentario)
  values (auth.uid(), p_tipo, p_estrellas, p_sentir, p_util, nullif(left(trim(p_comentario), 1000), ''))
  on conflict (user_id, tipo) where user_id is not null do update
    set estrellas = excluded.estrellas, sentir = excluded.sentir, util = excluded.util, comentario = excluded.comentario, creado = now();
end $$;
revoke all on function public.enviar_opinion(text, int, text, text, text) from public;
grant execute on function public.enviar_opinion(text, int, text, text, text) to anon, authenticated;

create or replace function public.ver_opiniones()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.administradores where user_id = auth.uid()) then
    raise exception 'no autorizado';
  end if;
  return jsonb_build_object(
    'promedio', (select round(avg(estrellas), 1) from public.opiniones where tipo = 'valoracion'),
    'valoraciones', (select count(*) from public.opiniones where tipo = 'valoracion'),
    'sentir', coalesce((select jsonb_object_agg(sentir, n) from (select sentir, count(*) n from public.opiniones where sentir is not null group by sentir) a), '{}'::jsonb),
    'util', coalesce((select jsonb_object_agg(util, n) from (select util, count(*) n from public.opiniones where util is not null group by util) b), '{}'::jsonb),
    'ultimas', coalesce((select jsonb_agg(to_jsonb(c)) from (
        select o.tipo, o.estrellas, o.sentir, o.util, o.comentario, o.creado, u.email
        from public.opiniones o left join auth.users u on u.id = o.user_id order by o.creado desc limit 50) c), '[]'::jsonb));
end $$;
revoke all on function public.ver_opiniones() from public, anon;
grant execute on function public.ver_opiniones() to authenticated;
