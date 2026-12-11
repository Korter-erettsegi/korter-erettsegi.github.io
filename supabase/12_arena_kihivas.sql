-- =====================================================================
-- KorTér – 12. lépés: a tanár is játszhat az Arénában, és ki lehet hívni a társakat
-- Előfeltétel: 11_arena_terkepek.sql
-- =====================================================================
alter table public.class_members add column if not exists is_teacher boolean not null default false;
alter table public.arenas add column if not exists invited uuid[] not null default '{}';

-- A tanár játékosa az adott osztályban (diákként nem lehet belépni vele: a PIN-je soha nem egyezik)
create or replace function public.teacher_arena_token(p_class uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; nick text := 'Tanár';
begin
  if not public.is_teacher() then raise exception 'Nincs jogosultság.'; end if;
  select * into m from public.class_members where class_id = p_class and is_teacher;
  if not found then
    if exists (select 1 from public.class_members where class_id = p_class and lower(nickname) = lower(nick)) then nick := 'Tanár (tanár)'; end if;
    insert into public.class_members (class_id, nickname, is_teacher, token, pin_hash)
    values (p_class, nick, true, gen_random_uuid(), 'tanari-jatekos-nem-lephet-be')
    returning * into m;
  end if;
  if m.token is null then
    update public.class_members set token = gen_random_uuid() where id = m.id returning * into m;
  end if;
  if not exists (select 1 from public.avatars where member_id = m.id) then
    insert into public.avatars (member_id, mode, figure, name, look, coins)
    values (m.id, 'hos', (select id from public.hero_figures order by id limit 1), 'Tanár', '{}'::jsonb, 200);
  end if;
  return m.token;
end $$;

-- Osztálytársak listája (kihíváshoz)
create or replace function public.class_roster(p_token uuid, p_class uuid default null) returns json
language plpgsql security definer set search_path = public as $$
declare cls uuid; me uuid;
begin
  if p_token is not null then select class_id, id into cls, me from public._member_by_token(p_token);
  else if not public.is_teacher() then raise exception 'Nincs jogosultság.'; end if; cls := p_class; end if;
  return coalesce((select json_agg(json_build_object('id', m.id, 'nickname', m.nickname, 'teacher', m.is_teacher,
            'hero', a.name, 'level', a.level, 'recent', m.last_seen > now() - interval '15 minutes') order by m.is_teacher desc, m.nickname)
    from public.class_members m left join public.avatars a on a.member_id = m.id
   where m.class_id = cls and m.id is distinct from me), '[]'::json);
end $$;

-- Meghívottak mentése létrehozáskor (az arena_create után hívja a kliens)
create or replace function public.arena_invite(p_token uuid, p_arena uuid, p_members uuid[]) returns void
language plpgsql security definer set search_path = public as $$
declare c record;
begin
  select * into c from public._arena_caller(p_token, p_arena);
  if not c.teacher and (c.a).host_member is distinct from (c.m).id then raise exception 'Csak a meccs létrehozója hívhat ki játékosokat.'; end if;
  update public.arenas set invited = array(
    select distinct x from unnest(invited || coalesce(p_members, '{}')) x
     where exists (select 1 from public.class_members cm where cm.id = x and cm.class_id = (c.a).class_id))
   where id = p_arena;
end $$;

-- Rám váró kihívások (a kezdőlapon és az Aréna tetején)
create or replace function public.arena_my_challenges(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return coalesce((select json_agg(json_build_object('id', a.id, 'title', a.title, 'stake', a.settings->'stake', 'map', a.settings->>'map',
            'from', coalesce((select nickname from public.class_members where id = a.host_member), 'Tanár')) order by a.created_at desc)
    from public.arenas a
   where a.class_id = m.class_id and a.state = 'lobby' and m.id = any(a.invited)
     and not exists (select 1 from public.arena_players p where p.arena_id = a.id and p.member_id = m.id and not p.gone)), '[]'::json);
end $$;

-- A lista jelzi, ha engem hívtak ki
create or replace function public.arena_list(p_token uuid, p_class uuid default null) returns json
language plpgsql security definer set search_path = public as $$
declare cls uuid; me uuid;
begin
  if p_token is not null then select class_id, id into cls, me from public._member_by_token(p_token);
  else if not public.is_teacher() then raise exception 'Lépj be újra.'; end if; cls := p_class; end if;
  return coalesce((select json_agg(r order by r.state = 'end', r.created_at desc) from (
    select a.id, a.title, a.state, a.settings, a.pot, a.created_at, a.ends_at, a.result,
           (select count(*) from public.arena_players p where p.arena_id = a.id and not p.gone) as players,
           exists (select 1 from public.arena_players p where p.arena_id = a.id and p.member_id = me and not p.gone) as joined,
           a.host_member = me as host,
           me = any(a.invited) as invited,
           (select nickname from public.class_members where id = a.host_member) as host_name,
           (select coalesce(json_agg(nickname), '[]'::json) from public.class_members where id = any(a.invited)) as invited_names
      from public.arenas a
     where a.class_id = cls and (a.state <> 'end' or a.finished_at > now() - interval '3 days')
     order by a.created_at desc limit 20) r), '[]'::json);
end $$;

-- Az aréna állapota a tanárnak is megmondja az osztályt (a „beszállok én is” gombhoz)
create or replace function public.arena_class_of(p_arena uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select class_id from public.arenas where id = p_arena and public.is_teacher();
$$;

grant execute on function public.teacher_arena_token(uuid), public.arena_class_of(uuid) to authenticated;
grant execute on function public.class_roster(uuid, uuid), public.arena_invite(uuid, uuid, uuid[]), public.arena_my_challenges(uuid), public.arena_list(uuid, uuid) to anon, authenticated;
