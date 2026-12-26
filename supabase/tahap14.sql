alter table public.pengajuan_sk add column file_sk text;
alter table public.pengajuan_sk add constraint terbit_wajib_file check (status <> 'terbit' or file_sk is not null) not valid;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('sk-resmi', 'sk-resmi', false, 10485760, array['application/pdf']),
  ('sk-format', 'sk-format', false, 10485760, array['application/pdf',
    'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']);

-- SK terbit: diunggah pengurus cabang, diunduh hanya oleh komisariat pemohon
create policy sk_resmi_kelola on storage.objects for all to authenticated
  using (bucket_id = 'sk-resmi' and public.pengurus_cabang()) with check (bucket_id = 'sk-resmi' and public.pengurus_cabang());
create policy sk_resmi_unduh on storage.objects for select to authenticated
  using (bucket_id = 'sk-resmi' and exists (select 1 from public.pengajuan_sk s
    where s.file_sk = storage.objects.name and s.status = 'terbit' and s.komisariat_id = public.pk_saya()));

-- format/contoh berkas: dikelola pengurus cabang, bisa diunduh admin komisariat
create policy sk_format_kelola on storage.objects for all to authenticated
  using (bucket_id = 'sk-format' and public.pengurus_cabang()) with check (bucket_id = 'sk-format' and public.pengurus_cabang());
create policy sk_format_unduh on storage.objects for select to authenticated
  using (bucket_id = 'sk-format' and public.pk_saya() is not null);
