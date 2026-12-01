-- Etapa 2: bucket privado de comprovantes e políticas (plano, seção 4.5)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comprovantes', 'comprovantes', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = 5242880,
      allowed_mime_types = excluded.allowed_mime_types;

create policy comprovantes_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'comprovantes'
              and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy comprovantes_select on storage.objects
  for select to authenticated
  using (bucket_id = 'comprovantes'
         and (storage.foldername(name))[1] = (select auth.uid())::text);
