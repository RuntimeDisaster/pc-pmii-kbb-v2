create table public.pengajuan_sk (
  id uuid primary key default gen_random_uuid(),
  kode text not null unique,
  nama text not null check (length(nama) between 3 and 100),
  hp text not null check (hp ~ '^08[0-9]{8,12}$'),
  komisariat_id uuid not null references public.unit(id),
  folder uuid not null unique,
  status text not null default 'diajukan' check (status in ('diajukan','diproses','terbit','ditolak')),
  catatan text,
  dibuat timestamptz not null default now(),
  diubah timestamptz not null default now()
);
-- satu komisariat hanya boleh punya satu pengajuan aktif
create unique index satu_aktif on public.pengajuan_sk (komisariat_id) where status in ('diajukan','diproses');
alter table public.pengajuan_sk enable row level security;
create policy baca on public.pengajuan_sk for select to authenticated using (public.pengurus_cabang());
create policy ubah on public.pengajuan_sk for update to authenticated using (public.pengurus_cabang()) with check (public.pengurus_cabang());
grant select, update on public.pengajuan_sk to authenticated;

create function public.sk_aktif(p_komisariat uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from pengajuan_sk where komisariat_id = p_komisariat and status in ('diajukan','diproses'))
$$;
create function public.ajukan_sk(p_nama text, p_hp text, p_komisariat uuid, p_folder uuid) returns text language plpgsql security definer set search_path = public as $$
declare k text := 'SK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
begin
  if not exists (select 1 from unit where id = p_komisariat and tingkat = 'PK') then raise exception 'Komisariat tidak valid'; end if;
  if sk_aktif(p_komisariat) then raise exception 'Komisariat ini masih punya pengajuan aktif'; end if;
  if (select count(*) from storage.objects where bucket_id = 'sk' and name like p_folder::text || '/%') < 10 then
    raise exception 'Berkas belum lengkap';
  end if;
  insert into pengajuan_sk (kode, nama, hp, komisariat_id, folder) values (k, p_nama, p_hp, p_komisariat, p_folder);
  return k;
end $$;
create function public.cek_sk(p_kode text) returns table (komisariat text, status text, catatan text, dibuat timestamptz, diubah timestamptz)
language sql stable security definer set search_path = public as $$
  select u.nama, s.status, s.catatan, s.dibuat, s.diubah from pengajuan_sk s join unit u on u.id = s.komisariat_id where s.kode = upper(trim(p_kode))
$$;

-- tempat berkas: tertutup, hanya PDF, maksimal 10 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('sk', 'sk', false, 10485760, array['application/pdf']);
create policy unggah_sk on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'sk' and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$' and storage.filename(name) in ('surat-pengajuan.pdf','ba-rtk.pdf','ba-formatur.pdf','struktur.pdf','lpj.pdf','dokumentasi.pdf','sertifikat-pkd.pdf','cv-pengurus.pdf','cv-bph.pdf','database-anggota.pdf'));
create policy baca_sk on storage.objects for select to authenticated using (bucket_id = 'sk' and public.pengurus_cabang());
