-- Восстановление Storage для CMS (bucket cms-images + политики RLS).
-- Запустите в Supabase Dashboard → SQL Editor, если загрузка фото перестала работать.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cms-images',
  'cms-images',
  true,
  10485760,
  null
)
on conflict (id) do update set
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = null;

drop policy if exists cms_images_public_select on storage.objects;
drop policy if exists cms_images_public_insert on storage.objects;
drop policy if exists cms_images_public_update on storage.objects;
drop policy if exists cms_images_public_delete on storage.objects;

create policy cms_images_public_select
  on storage.objects
  for select
  to public
  using (bucket_id = 'cms-images');

create policy cms_images_public_insert
  on storage.objects
  for insert
  to public
  with check (bucket_id = 'cms-images');

create policy cms_images_public_update
  on storage.objects
  for update
  to public
  using (bucket_id = 'cms-images')
  with check (bucket_id = 'cms-images');

create policy cms_images_public_delete
  on storage.objects
  for delete
  to public
  using (bucket_id = 'cms-images');
