-- Поддержка email администратора из CMS (в т.ч. если контент ещё не синхронизирован в cms_content).
create or replace function public.cms_submit_lead(
  p_source text,
  p_contact jsonb,
  p_context jsonb default '{}'::jsonb,
  p_page_url text default null,
  p_leads_email text default null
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
  v_client_email text := nullif(trim(p_leads_email), '');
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
    case
      when v_client_email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then v_client_email
      else null
    end,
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

  return jsonb_build_object(
    'ok', true,
    'stored', true,
    'emailSent', false,
    'recipient', v_recipient,
    'warning', 'Заявка сохранена в базе. Для письма на Gmail задеплойте Edge Function submit-lead и задайте GMAIL_USER + GMAIL_APP_PASSWORD в Secrets.'
  );
end;
$$;

grant execute on function public.cms_submit_lead(text, jsonb, jsonb, text, text) to anon, authenticated;
