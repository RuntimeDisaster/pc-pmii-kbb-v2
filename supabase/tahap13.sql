-- PB hanya mengelola PKC, PKC hanya PC, PC hanya PK, PK hanya PR, PR tidak ada
create or replace function public.boleh_kelola(p_induk uuid, p_tingkat text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from profil s left join unit m on m.id = s.unit_id
    where s.id = auth.uid() and s.status = 'disetujui' and (
      (s.peran = 'superadmin'
        and coalesce((select case tingkat when 'PB' then 'PKC' when 'PKC' then 'PC' when 'PC' then 'PK' when 'PK' then 'PR' else '-' end from unit where id = p_induk), 'PB') = p_tingkat)
      or
      (s.unit_id = p_induk and m.tingkat = upper(s.peran)
        and p_tingkat = case s.peran when 'pb' then 'PKC' when 'pkc' then 'PC' when 'pc' then 'PK' when 'pk' then 'PR' end)
    )
  )
$$;
