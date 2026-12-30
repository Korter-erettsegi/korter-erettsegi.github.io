-- KorTér: a fájllista csak belépett diáknak és tanárnak látszik. AZ ÚJ HONLAPVÁLTOZAT KÖZZÉTÉTELE UTÁN futtatandó,
-- mert a diák belépési azonosítóját a régi változat még nem küldi el fejlécben.
create or replace function public._belepett() returns boolean language sql stable security definer set search_path = public as $$
  select is_teacher() or exists (select 1 from class_members m join classes c on c.id = m.class_id where c.active
    and m.token::text = (nullif(current_setting('request.headers', true), '')::json ->> 'x-kt-token'))
$$;
grant execute on function public._belepett() to anon, authenticated;
alter policy "files: olvasas" on public.material_files using ((select public._belepett()) and (public.is_teacher() or exists (select 1 from public.materials m where m.id = material_files.material_id and m.status = 'published')));
