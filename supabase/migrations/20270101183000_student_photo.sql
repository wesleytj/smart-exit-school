-- Smart Exit School: foto do aluno (carômetro da escola)
-- Migração aditiva. NÃO aplicada em produção nesta etapa.
-- A foto fica em bucket PRIVADO; exibição somente por URL assinada curta.
-- Caminho do objeto: <school_id>/<student_id>.<ext>

alter table public.students
  add column if not exists photo_path text;

comment on column public.students.photo_path is
  'Caminho da foto do aluno no bucket privado student-photos (<school_id>/<student_id>.<ext>). Nulo quando a escola não forneceu foto.';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-photos',
  'student-photos',
  false,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Acesso somente para membros ativos da escola dona da pasta.
-- A primeira pasta do caminho é o school_id.
drop policy if exists "student_photos_select_school_member" on storage.objects;
create policy "student_photos_select_school_member"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'student-photos'
    and public.is_active_school_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "student_photos_insert_school_member" on storage.objects;
create policy "student_photos_insert_school_member"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'student-photos'
    and public.is_active_school_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "student_photos_update_school_member" on storage.objects;
create policy "student_photos_update_school_member"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'student-photos'
    and public.is_active_school_member(((storage.foldername(name))[1])::uuid)
  )
  with check (
    bucket_id = 'student-photos'
    and public.is_active_school_member(((storage.foldername(name))[1])::uuid)
  );

drop policy if exists "student_photos_delete_school_member" on storage.objects;
create policy "student_photos_delete_school_member"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'student-photos'
    and public.is_active_school_member(((storage.foldername(name))[1])::uuid)
  );
