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
