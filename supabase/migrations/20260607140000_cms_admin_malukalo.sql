update public.cms_users
set
  username = 'malukalo',
  password_hash = encode(convert_to('pkmotors:malukalo', 'UTF8'), 'base64'),
  updated_at = now()
where id = '00000000-0000-0000-0000-000000000001'
   or lower(username) = 'admin';
