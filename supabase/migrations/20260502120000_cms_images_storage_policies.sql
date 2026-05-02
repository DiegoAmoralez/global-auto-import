-- Явные политики Storage для загрузки из браузера под anon-ключом (CMS без Supabase Auth JWT).
-- Имя bucket: cms-images (не cms-image).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cms-images',
  'cms-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists cms_images_public_select on storage.objects;
drop policy if exists cms_images_public_insert on storage.objects;

create policy cms_images_public_select
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'cms-images');

create policy cms_images_public_insert
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'cms-images');
