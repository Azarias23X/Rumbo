-- Rumbo: refuerzo de seguridad. Ejecutar ÚLTIMO en Supabase → SQL Editor. Se puede repetir sin problema.
-- No borra ni cambia datos de nadie. Al final muestra una tabla con el estado de cada candado.

/* ---------- 1. Candado en todas las tablas, también en las que se creen mañana ---------- */
do $$ declare t record; begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity loop
    execute format('alter table public.%I enable row level security', t.relname);
  end loop;
end $$;

-- Lo nuevo nace cerrado: hay que dar cada permiso a mano.
alter default privileges in schema public revoke all on tables    from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

create or replace function public.candado_automatico()
returns event_trigger language plpgsql security definer set search_path = '' as $$
declare o record;
begin
  for o in select * from pg_event_trigger_ddl_commands()
           where command_tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO') and schema_name = 'public'
             and object_type in ('table', 'partitioned table') loop
    execute format('alter table %s enable row level security', o.object_identity);
  end loop;
end $$;
revoke all on function public.candado_automatico() from public, anon, authenticated;
do $$ begin
  drop event trigger if exists candado_automatico;
  create event trigger candado_automatico on ddl_command_end
    when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO') execute function public.candado_automatico();
exception when insufficient_privilege then
  raise notice 'Este proyecto no permite el candado automático: los permisos por defecto ya protegen lo nuevo.';
end $$;

/* ---------- 2. Funciones internas que no hace falta que nadie llame ---------- */
revoke all on function public.huella_email(text), public.push_limit(), public.planes_marcar_inicio(),
  public.suscripcion_no_borrar() from public, anon, authenticated;

/* ---------- 3. Adjuntos: que una sola persona no pueda llenar el espacio de todos ---------- */
create or replace function public.adjuntos_con_lugar()
returns boolean language sql stable security definer set search_path = '' as $$
  select count(*) < 1000 and coalesce(sum((metadata->>'size')::bigint), 0) < 300 * 1024 * 1024
  from storage.objects where bucket_id = 'adjuntos' and (storage.foldername(name))[1] = auth.uid()::text;
$$;
revoke all on function public.adjuntos_con_lugar() from public, anon;
grant execute on function public.adjuntos_con_lugar() to authenticated;
drop policy if exists rumbo_adjuntos_tope on storage.objects;
create policy rumbo_adjuntos_tope on storage.objects as restrictive
  for insert to authenticated
  with check (bucket_id <> 'adjuntos' or (select public.adjuntos_con_lugar()));

/* ---------- 4. Botones de arrepentimiento y baja: que nadie los pueda trabar ni llenarte de avisos ---------- */
create or replace function public.crear_solicitud(p_tipo text, p_nombre text, p_email text, p_detalle text)
returns text language plpgsql security definer set search_path = '' as $$
declare c text := 'R-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)); hoy int;
begin
  select count(*) into hoy from public.solicitudes where creado > now() - interval '1 day';
  if hoy >= 5000 or (select count(*) from public.solicitudes where email = lower(p_email) and creado > now() - interval '1 day') >= 5 then
    return null;
  end if;
  insert into public.solicitudes (codigo, tipo, nombre, email, detalle)
    values (c, p_tipo, p_nombre, lower(p_email), coalesce(p_detalle, ''));
  if hoy < 20 then
    begin   -- aviso al celular del administrador, si tiene notificaciones activadas (máximo 20 por día)
      insert into public.push_queue (user_id, id, send_at, title, body)
        select user_id, 'adm-' || c, now(), 'Rumbo: solicitud de ' || p_tipo, 'Código ' || c || '. Respondé antes de 24 horas.'
        from public.administradores;
    exception when others then null;
    end;
  end if;
  return c;
end $$;
revoke all on function public.crear_solicitud(text, text, text, text) from public, anon, authenticated;
grant execute on function public.crear_solicitud(text, text, text, text) to service_role;

/* ---------- 5. Resultado: todas las filas tienen que decir "cerrado" ---------- */
select c.relname as tabla,
  case when c.relrowsecurity then 'cerrado' else 'ABIERTO' end as candado,
  case when has_table_privilege('anon', c.oid, 'select, insert, update, delete') then 'REVISAR' else 'nadie' end as sin_cuenta,
  case when has_table_privilege('authenticated', c.oid, 'select, insert, update, delete')
    then 'solo lo propio (' || (select count(*) from pg_policy p where p.polrelid = c.oid) || ' regla)' else 'nadie' end as con_cuenta
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r', 'p') order by 1;
