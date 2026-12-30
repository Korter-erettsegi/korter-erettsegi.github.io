-- KorTér: a tankönyvi oldalak, atlaszlapok és kivágott ábrák is a zárt tárhelyre tartoznak. Adatot nem töröl, többször is lefuttatható. Projekt: nuqrauhmykwzbstryhmo.
create or replace function public._vedendo(p text) returns boolean language sql immutable set search_path = public as $$
  select p ~* '^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|tetelek|diasor|abrak|atlasz|tortk|altort|fold|fgy|fgy-e)/'
$$;
-- a felsoroltak közül melyik nincs még a zárt tárhelyen: csak a szerverfüggvény kérheti
create or replace function public.hianyzo_fajlok(p_utak text[], p_db int default 40) returns json language sql stable security definer set search_path = public as $$
  with h as (select u from unnest(p_utak) u where not exists (select 1 from storage.objects o where o.bucket_id = 'tananyag-vedett' and o.name = u))
  select json_build_object('osszes', (select count(*) from h), 'utak', (select coalesce(json_agg(u), '[]') from (select u from h order by u limit greatest(1, least(p_db, 100))) x))
$$;
revoke all on function public._vedendo(text) from public, anon, authenticated;
revoke all on function public.hianyzo_fajlok(text[], int) from public, anon, authenticated;
grant execute on function public.hianyzo_fajlok(text[], int) to service_role;
