-- Idempotent repair: cms_leads + submit_lead RPC (если db push остановился на первой миграции)

create table if not exists public.cms_leads (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  contact jsonb not null default '{}'::jsonb,
  context jsonb not null default '{}'::jsonb,
  page_url text,
  recipient_email text,
  created_at timestamptz not null default now()
);

create index if not exists cms_leads_created_at_idx on public.cms_leads (created_at desc);
create index if not exists cms_leads_source_idx on public.cms_leads (source);

alter table public.cms_leads enable row level security;

insert into public.cms_users (id, name, username, password_hash, role)
values (
  '00000000-0000-0000-0000-000000000001',
  'Главный администратор',
  'malukalo',
  encode(convert_to('pkmotors:malukalo', 'UTF8'), 'base64'),
  'admin'
)
on conflict (id) do update set
  username = excluded.username,
  password_hash = excluded.password_hash,
  name = excluded.name,
  role = excluded.role,
  updated_at = now();

create or replace function public.cms_submit_lead(
  p_source text,
  p_contact jsonb,
  p_context jsonb default '{}'::jsonb,
  p_page_url text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recipient text;
  v_content jsonb;
  v_name text := coalesce(trim(p_contact->>'name'), '');
  v_phone text := coalesce(trim(p_contact->>'phone'), '');
  v_email text := coalesce(trim(p_contact->>'email'), '');
  v_messenger text := coalesce(trim(p_contact->>'messenger'), '');
begin
  if p_source not in ('calculator', 'vip_calculator', 'contacts', 'in_stock_booking', 'chat') then
    return jsonb_build_object('ok', false, 'error', 'Некорректный источник заявки.');
  end if;

  if v_name = '' and v_phone = '' and v_email = '' and v_messenger = '' and p_context = '{}'::jsonb then
    return jsonb_build_object('ok', false, 'error', 'Пустая заявка.');
  end if;

  select content into v_content from public.cms_content where id = 'main';
  v_recipient := coalesce(
    nullif(trim(v_content->'siteSettings'->>'leadsEmail'), ''),
    nullif(trim(v_content->'siteSettings'->>'email'), ''),
    'info@pkmotors.com'
  );

  insert into public.cms_leads (source, contact, context, page_url, recipient_email)
  values (
    p_source,
    coalesce(p_contact, '{}'::jsonb),
    coalesce(p_context, '{}'::jsonb),
    nullif(trim(p_page_url), ''),
    v_recipient
  );

  return jsonb_build_object('ok', true, 'stored', true);
end;
$$;

grant execute on function public.cms_submit_lead(text, jsonb, jsonb, text) to anon, authenticated;
