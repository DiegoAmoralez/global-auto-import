create extension if not exists pgcrypto;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cms-images', 'cms-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 10485760, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'cms_images_public_select') then
    create policy cms_images_public_select on storage.objects for select using (bucket_id = 'cms-images');
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = 'cms_images_public_insert') then
    create policy cms_images_public_insert on storage.objects for insert with check (bucket_id = 'cms-images');
  end if;
end $$;

create table if not exists public.cms_content (
  id text primary key default 'main',
  content jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  username text not null unique,
  password_hash text not null,
  role text not null check (role in ('admin', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_sessions (
  token uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.cms_users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.cms_content enable row level security;
alter table public.cms_users enable row level security;
alter table public.cms_sessions enable row level security;

insert into public.cms_users (id, name, username, password_hash, role)
values ('00000000-0000-0000-0000-000000000001', 'Главный администратор', 'admin', encode(convert_to('pkmotors:admin123', 'UTF8'), 'base64'), 'admin')
on conflict (username) do nothing;

create or replace function public.cms_seed_content(p_content jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare existing_content jsonb;
begin
  select content into existing_content from public.cms_content where id = 'main';
  if existing_content is null then
    insert into public.cms_content (id, content) values ('main', p_content) on conflict (id) do nothing;
    return p_content;
  end if;
  return existing_content;
end;
$$;

create or replace function public.cms_login(p_username text, p_password_hash text)
returns table (token uuid, id uuid, name text, username text, role text, created_at timestamptz, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare found_user public.cms_users%rowtype; session_token uuid;
begin
  select * into found_user from public.cms_users where lower(cms_users.username) = lower(trim(p_username)) and cms_users.password_hash = p_password_hash limit 1;
  if found_user.id is null then return; end if;
  insert into public.cms_sessions (user_id) values (found_user.id) returning cms_sessions.token into session_token;
  token := session_token; id := found_user.id; name := found_user.name; username := found_user.username; role := found_user.role; created_at := found_user.created_at; updated_at := found_user.updated_at; return next;
end;
$$;

create or replace function public.cms_logout(p_token uuid) returns void language sql security definer set search_path = public as $$ delete from public.cms_sessions where token = p_token; $$;

create or replace function public.cms_session_user(p_token uuid)
returns table (id uuid, name text, username text, role text, created_at timestamptz, updated_at timestamptz)
language sql security definer set search_path = public as $$
  select u.id, u.name, u.username, u.role, u.created_at, u.updated_at from public.cms_sessions s join public.cms_users u on u.id = s.user_id where s.token = p_token limit 1;
$$;

create or replace function public.cms_save_content(p_token uuid, p_content jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare actor_role text;
begin
  select u.role into actor_role from public.cms_sessions s join public.cms_users u on u.id = s.user_id where s.token = p_token limit 1;
  if actor_role not in ('admin', 'editor') then raise exception 'Недостаточно прав для сохранения контента.'; end if;
  insert into public.cms_content (id, content, updated_at) values ('main', p_content, now()) on conflict (id) do update set content = excluded.content, updated_at = now();
  return p_content;
end;
$$;

create or replace function public.cms_list_users(p_token uuid)
returns table (id uuid, name text, username text, role text, created_at timestamptz, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare actor_role text;
begin
  select u.role into actor_role from public.cms_sessions s join public.cms_users u on u.id = s.user_id where s.token = p_token limit 1;
  if actor_role <> 'admin' then raise exception 'Недостаточно прав для просмотра учеток.'; end if;
  return query select u.id, u.name, u.username, u.role, u.created_at, u.updated_at from public.cms_users u order by u.created_at asc;
end;
$$;

create or replace function public.cms_create_user(p_token uuid, p_name text, p_username text, p_password_hash text, p_role text)
returns table (id uuid, name text, username text, role text, created_at timestamptz, updated_at timestamptz)
language plpgsql security definer set search_path = public as $$
declare actor_role text; created_user public.cms_users%rowtype;
begin
  select u.role into actor_role from public.cms_sessions s join public.cms_users u on u.id = s.user_id where s.token = p_token limit 1;
  if actor_role <> 'admin' then raise exception 'Недостаточно прав для создания учеток.'; end if;
  insert into public.cms_users (name, username, password_hash, role) values (coalesce(nullif(trim(p_name), ''), trim(p_username)), lower(trim(p_username)), p_password_hash, p_role) returning * into created_user;
  id := created_user.id; name := created_user.name; username := created_user.username; role := created_user.role; created_at := created_user.created_at; updated_at := created_user.updated_at; return next;
end;
$$;

create or replace function public.cms_delete_user(p_token uuid, p_user_id uuid) returns uuid language plpgsql security definer set search_path = public as $$
declare actor_id uuid; actor_role text; target_role text;
begin
  select u.id, u.role into actor_id, actor_role from public.cms_sessions s join public.cms_users u on u.id = s.user_id where s.token = p_token limit 1;
  if actor_role <> 'admin' then raise exception 'Недостаточно прав для удаления учеток.'; end if;
  if actor_id = p_user_id then raise exception 'Нельзя удалить текущую учетку.'; end if;
  select role into target_role from public.cms_users where id = p_user_id;
  if target_role = 'admin' then raise exception 'Нельзя удалить админскую учетку.'; end if;
  delete from public.cms_users where id = p_user_id;
  return p_user_id;
end;
$$;

grant execute on function public.cms_seed_content(jsonb) to anon, authenticated;
grant execute on function public.cms_login(text, text) to anon, authenticated;
grant execute on function public.cms_logout(uuid) to anon, authenticated;
grant execute on function public.cms_session_user(uuid) to anon, authenticated;
grant execute on function public.cms_save_content(uuid, jsonb) to anon, authenticated;
grant execute on function public.cms_list_users(uuid) to anon, authenticated;
grant execute on function public.cms_create_user(uuid, text, text, text, text) to anon, authenticated;
grant execute on function public.cms_delete_user(uuid, uuid) to anon, authenticated;
