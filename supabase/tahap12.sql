-- pengajuan SK hanya untuk admin Komisariat (jalankan setelah tahap11.sql)
create function public.pk_saya() returns uuid language sql stable security definer set search_path = public as $$
  select unit_id from profil where id = auth.uid() and status = 'disetujui' and peran = 'pk'
$$;
drop function public.ajukan_sk(text, text, uuid, uuid);
drop function public.cek_sk(text);
drop function public.sk_aktif(uuid);

create function public.ajukan_sk(p_nama text, p_hp text, p_folder uuid) returns text language plpgsql security definer set search_path = public as $$
declare k text := 'SK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)); u uuid := pk_saya();
begin
  if u is null then raise exception 'Hanya admin Komisariat yang bisa mengajukan SK'; end if;
  if exists (select 1 from pengajuan_sk where komisariat_id = u and status in ('diajukan','diproses')) then
    raise exception 'Komisariat Anda masih punya pengajuan aktif';
  end if;
  if (select count(*) from storage.objects where bucket_id = 'sk' and name like p_folder::text || '/%') < 10 then
    raise exception 'Berkas belum lengkap';
  end if;
  insert into pengajuan_sk (kode, nama, hp, komisariat_id, folder) values (k, p_nama, p_hp, u, p_folder);
  return k;
end $$;

create policy baca_milik on public.pengajuan_sk for select to authenticated using (komisariat_id = public.pk_saya());

drop policy unggah_sk on storage.objects;
create policy unggah_sk on storage.objects for insert to authenticated
  with check (bucket_id = 'sk' and public.pk_saya() is not null and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
  and storage.filename(name) in ('surat-pengajuan.pdf','ba-rtk.pdf','ba-formatur.pdf','struktur.pdf','lpj.pdf','dokumentasi.pdf','sertifikat-pkd.pdf','cv-pengurus.pdf','cv-bph.pdf','database-anggota.pdf'));
create policy baca_sk_milik on storage.objects for select to authenticated
  using (bucket_id = 'sk' and exists (select 1 from public.pengajuan_sk s where s.komisariat_id = public.pk_saya() and s.folder::text = (storage.foldername(storage.objects.name))[1]));
