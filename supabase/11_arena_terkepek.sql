-- =====================================================================
-- KorTér – 11. lépés: választható csataterek az Arénában (korszakonként valódi térképek)
-- Előfeltétel: 08_birodalom_arena.sql, 10_arena_terkepek_adat.sql
-- =====================================================================

create or replace function public.arena_map_list_get() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', l.id, 'name', l.name, 'period', l.period,
           'tiles', (select count(*) from public.arena_maps m where m.map = l.id)) order by l.sort), '[]'::json)
  from public.arena_map_list l;
$$;

create or replace function public._arena_mapid(a public.arenas) returns text
language sql immutable as $$ select coalesce(a.settings->>'map', 'hex') $$;

create or replace function public.arena_create(p_token uuid, p_class uuid, p_settings jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; cls uuid; s jsonb; a public.arenas%rowtype; t text; mp text;
begin
  if p_token is not null then
    m := public._member_by_token(p_token); cls := m.class_id;
  else
    if not public.is_teacher() then raise exception 'Lépj be újra.'; end if;
    cls := p_class;
    if cls is null then raise exception 'Válassz osztályt.'; end if;
  end if;
  mp := coalesce(nullif(p_settings->>'map', ''), 'hex');
  if not exists (select 1 from public.arena_map_list where id = mp) then raise exception 'Ismeretlen csatatér.'; end if;
  s := jsonb_build_object(
    'map', mp,
    'subject', coalesce(p_settings->>'subject', 'tortenelem'),
    'cats', coalesce(p_settings->'cats', '[]'::jsonb),
    'eras', coalesce(p_settings->'eras', '[]'::jsonb),
    'level', coalesce(p_settings->>'level', 'vegyes'),
    'mode', case when p_settings->>'mode' = 'points' then 'points' else 'time' end,
    'minutes', greatest(2, least(45, coalesce((p_settings->>'minutes')::int, 8))),
    'target', greatest(50, least(1000, coalesce((p_settings->>'target')::int, 200))),
    'stake', greatest(0, least(50, coalesce((p_settings->>'stake')::int, 10))),
    'seconds', greatest(10, least(60, coalesce((p_settings->>'seconds')::int, 20))));
  perform public._arena_q(s);
  t := left(coalesce(nullif(btrim(p_settings->>'title'), ''), 'Aréna'), 50);
  insert into public.arenas (class_id, title, settings, host_member) values (cls, t, s, m.id) returning * into a;
  insert into public.arena_tiles (arena_id, tile) select a.id, tile from public.arena_maps where map = mp;
  if m.id is not null then perform public._arena_join_row(a, m); end if;
  return a.id;
end $$;

-- Kezdőmezők: az első a legnyugatibb, a többi mindig a lehető legtávolabb a már kiosztottaktól
create or replace function public.arena_start(p_token uuid, p_arena uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c record; n int; p record; mp text; chosen int[] := '{}'; pick int;
begin
  select * into c from public._arena_caller(p_token, p_arena);
  if not c.teacher and (c.a).host_member is distinct from (c.m).id then raise exception 'Csak a meccs létrehozója indíthatja.'; end if;
  if (c.a).state <> 'lobby' then raise exception 'A meccs már elindult.'; end if;
  select count(*) into n from public.arena_players where arena_id = p_arena and not gone;
  if n < 2 then raise exception 'Legalább 2 játékos kell.'; end if;
  mp := public._arena_mapid(c.a);
  for p in select id from public.arena_players where arena_id = p_arena and not gone order by joined_at loop
    if array_length(chosen, 1) is null then
      select tile into pick from public.arena_maps where map = mp order by x, y limit 1;
    else
      select m.tile into pick from public.arena_maps m
       where m.map = mp and not (m.tile = any(chosen))
       order by (select min((m.x - o.x) ^ 2 + (m.y - o.y) ^ 2) from public.arena_maps o where o.map = mp and o.tile = any(chosen)) desc
       limit 1;
    end if;
    exit when pick is null;
    chosen := chosen || pick;
    update public.arena_tiles set owner = p.id where arena_id = p_arena and tile = pick;
  end loop;
  update public.arenas set state = 'running', started_at = now(),
    ends_at = now() + make_interval(mins => case when settings->>'mode' = 'time' then (settings->>'minutes')::int else 30 end)
   where id = p_arena;
end $$;

create or replace function public._arena_adjacent(p_arena uuid, p_player uuid, p_tile int) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.arena_tiles t
      join public.arenas a on a.id = t.arena_id
      join public.arena_maps m on m.map = coalesce(a.settings->>'map', 'hex') and m.tile = t.tile
     where t.arena_id = p_arena and t.owner = p_player and p_tile = any(m.nb));
$$;

create or replace function public.arena_state(p_token uuid, p_arena uuid) returns json
language plpgsql security definer set search_path = public as $$
declare c record; a public.arenas%rowtype; me public.arena_players%rowtype; ask public.arena_asks%rowtype; lim int; mp text;
begin
  select * into c from public._arena_caller(p_token, p_arena);
  a := c.a;
  if a.state = 'running' and (now() > a.ends_at or (a.settings->>'mode' = 'points' and
      exists (select 1 from public.arena_players where arena_id = a.id and score >= (a.settings->>'target')::int))) then
    perform public._arena_finish(a.id);
    select * into a from public.arenas where id = p_arena;
  end if;
  if not c.teacher then
    select * into me from public.arena_players where arena_id = a.id and member_id = (c.m).id and not gone;
    select * into ask from public.arena_asks where player_id = me.id and open;
  end if;
  lim := (a.settings->>'seconds')::int;
  mp := coalesce(a.settings->>'map', 'hex');
  return json_build_object(
    'id', a.id, 'title', a.title, 'state', a.state, 'settings', a.settings, 'pot', a.pot, 'result', a.result,
    'started_at', a.started_at, 'ends_at', a.ends_at, 'now', now(), 'teacher', c.teacher,
    'host', (not c.teacher and a.host_member = (c.m).id),
    'me', case when me.id is null then null else me.id end,
    'map', mp,
    'players', coalesce((select json_agg(json_build_object('id', p.id, 'nickname', p.nickname, 'hero', p.hero, 'color', p.color,
                 'score', p.score, 'correct', p.correct, 'wrong', p.wrong,
                 'tiles', (select count(*) from public.arena_tiles t where t.arena_id = a.id and t.owner = p.id))
                 order by p.score desc, p.joined_at) from public.arena_players p where p.arena_id = a.id and not p.gone), '[]'::json),
    'tiles', (select json_agg(json_build_object('tile', m2.tile, 'name', m2.name, 'nb', m2.nb, 'x', m2.x, 'y', m2.y, 'zone', m2.zone, 'owner', t.owner) order by m2.tile)
                from public.arena_maps m2 join public.arena_tiles t on t.tile = m2.tile and t.arena_id = a.id where m2.map = mp),
    'ask', case when ask.player_id is null then null else json_build_object(
              'tile', ask.tile, 'q', ask.question->>'q', 'o', ask.question->'o', 'cat', ask.question->>'cat',
              'left', greatest(0, lim - extract(epoch from now() - ask.asked_at))) end);
end $$;

revoke all on function public._arena_adjacent(uuid, uuid, int), public._arena_mapid(public.arenas) from public, anon, authenticated;
grant execute on function public.arena_map_list_get() to anon, authenticated;
grant execute on function public.arena_create(uuid, uuid, jsonb), public.arena_start(uuid, uuid), public.arena_state(uuid, uuid) to anon, authenticated;
