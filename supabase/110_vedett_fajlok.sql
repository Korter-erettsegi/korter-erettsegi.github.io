-- KorTér: a tananyagfájlok zárt tárhelye. Csak bővít, többször is lefuttatható. Projekt: nuqrauhmykwzbstryhmo.
insert into storage.buckets (id, name, public, file_size_limit) values ('tananyag-vedett', 'tananyag-vedett', false, 52428800) on conflict (id) do nothing;
do $m$ begin
  if not exists (select 1 from pg_policies where schemaname = 'storage' and policyname = 'vedett: tanar') then
    create policy "vedett: tanar" on storage.objects for all to authenticated using (bucket_id = 'tananyag-vedett' and public.is_teacher()) with check (bucket_id = 'tananyag-vedett' and public.is_teacher());
  end if;
end $m$;
create or replace function public._vedendo(p text) returns boolean language sql immutable set search_path = public as $$
  select p ~* '^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|tetelek|diasor)/'
$$;
-- a még nyilvános helyen lévő, védendő fájlok: csak a szerverfüggvény és a tanár kérheti
create or replace function public.vedendo_fajlok(p_db int default 25) returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not (coalesce(auth.role(), '') = 'service_role' or is_teacher()) then raise exception 'Csak tanár.'; end if;
  return json_build_object('osszes', (select count(*) from storage.objects where bucket_id = 'tananyag' and _vedendo(name)),
    'utak', (select coalesce(json_agg(name), '[]') from (select name from storage.objects where bucket_id = 'tananyag' and _vedendo(name) order by name limit greatest(1, least(p_db, 100))) x));
end $$;
revoke all on function public._vedendo(text) from public, anon, authenticated;
revoke all on function public.vedendo_fajlok(int) from public, anon;
grant execute on function public.vedendo_fajlok(int) to authenticated, service_role;
