-- Rumbo: ejecutar completo en Supabase → SQL Editor. Se puede repetir sin problema.

create table if not exists public.rumbo_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  version    bigint not null default 1,
  updated_at timestamptz not null default now(),
  constraint rumbo_data_size check (pg_column_size(data) < 5 * 1024 * 1024)
);

alter table public.rumbo_data enable row level security;

revoke all on public.rumbo_data from anon;
grant select, insert, update, delete on public.rumbo_data to authenticated;

-- Cada persona solo puede ver y cambiar su propia fila.
drop policy if exists rumbo_propio on public.rumbo_data;
create policy rumbo_propio on public.rumbo_data
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Adjuntos: bucket privado, una carpeta por usuario.
insert into storage.buckets (id, name, public)
values ('adjuntos', 'adjuntos', false)
on conflict (id) do update set public = false;

drop policy if exists rumbo_adjuntos on storage.objects;
create policy rumbo_adjuntos on storage.objects
  for all to authenticated
  using (bucket_id = 'adjuntos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'adjuntos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Permite que cada persona borre su propia cuenta (y sus datos en cascada).
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
