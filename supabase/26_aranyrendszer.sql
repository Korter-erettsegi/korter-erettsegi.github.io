-- 26. Aranyrendszer: arany minden tevékenységért, napi korlát nélkül, teljesítménnyel arányosan.
-- Napló (hero_ledger), osztálycél, közös játékbónusz, napi küldetések, tanári dicséret, belépési jutalom.

create table if not exists public.hero_ledger (
  id bigserial primary key,
  member_id uuid not null references public.class_members(id) on delete cascade,
  class_id uuid,
  source text not null,
  ref text,
  units int not null default 0,
  coins int not null default 0,
  note text,
  seen boolean not null default true,
  day date not null default public._today(),
  created_at timestamptz not null default now()
);
create index if not exists hero_ledger_member on public.hero_ledger(member_id, created_at desc);
create index if not exists hero_ledger_class on public.hero_ledger(class_id, day);
create unique index if not exists hero_ledger_ref on public.hero_ledger(member_id, source, ref, day) where ref is not null;
alter table public.hero_ledger enable row level security;

create table if not exists public.class_goals (
  class_id uuid primary key references public.classes(id) on delete cascade,
  weekly_target int,
  bonus int not null default 30
);
alter table public.class_goals enable row level security;
create table if not exists public.class_goal_paid (
  class_id uuid not null, week date not null, paid_at timestamptz default now(),
  primary key (class_id, week)
);
alter table public.class_goal_paid enable row level security;

-- az osztály heti célja (ha a tanár nem állított be: aktív hősönként 150 arany, legalább 300)
create or replace function public._class_goal(p_class uuid)
returns json language plpgsql security definer set search_path = public as $$
declare wk date := date_trunc('week', public._today())::date; tgt int; bon int; got int; paid boolean;
begin
  select weekly_target, bonus into tgt, bon from public.class_goals where class_id = p_class;
  if tgt is null then
    select greatest(300, 150 * count(*)) into tgt from public.avatars a join public.class_members m on m.id = a.member_id where m.class_id = p_class;
  end if;
  bon := coalesce(bon, 30);
  select coalesce(sum(coins), 0) into got from public.hero_ledger
    where class_id = p_class and day >= wk and source not in ('osztalycel', 'dicseret', 'kuldetes');
  paid := exists (select 1 from public.class_goal_paid where class_id = p_class and week = wk);
  return json_build_object('target', tgt, 'bonus', bon, 'sum', got, 'paid', paid, 'week', wk);
end $$;

-- arany jóváírása a (már betöltött, zárolt) hősnek + napló + osztálycél ellenőrzése
create or replace function public._hero_grant(a public.avatars, p_units int, p_source text, p_category text, p_ref text, p_note text, p_flat int default null)
returns json language plpgsql security definer set search_path = public as $$
declare
  f public.hero_figures%rowtype;
  today date := public._today();
  n int := greatest(0, coalesce(p_units, 0));
  mult real := 1.0; xpmult real := 1.0;
  coins int; xp int; bonus int := 0; levels int := 0; revived boolean := false;
  cls uuid; g json; goalbonus int := 0;
begin
  select class_id into cls from public.class_members where id = a.member_id;
  -- ugyanazért a hivatkozásért naponta csak egyszer jár
  if p_ref is not null and exists (select 1 from public.hero_ledger where member_id = a.member_id and source = p_source and ref = p_ref and day = today) then
    return json_build_object('coins', 0, 'xp', 0, 'dup', true, 'avatar', public._save_avatar(a));
  end if;
  select * into f from public.hero_figures where id = a.figure;
  if p_flat is not null then
    coins := greatest(0, p_flat); xp := coins;
  else
    if n = 0 then return json_build_object('coins', 0, 'xp', 0, 'avatar', public._save_avatar(a)); end if;
    if f.perk = 'hitel' then mult := mult + 0.15; end if;
    if f.perk = 'venividi' and p_source = 'porgeto' then mult := mult + 0.25; end if;
    if f.perk = 'szonok' and p_source in ('essze', 'szabaduloszoba', 'szobeli', 'vazlat') then mult := mult + 0.25; end if;
    if f.perk = 'strateg' and p_source in ('szabaduloszoba', 'verseny', 'toronyostrom', 'arena') then mult := mult + 0.25; end if;
    mult := mult + 0.05 * coalesce((a.skills ->> p_category)::int, 0);
    if f.skills ? coalesce(p_category, '') then mult := mult + 0.10; end if;
    if f.perk = 'ratio' then xpmult := 1.2; end if;
    coins := round(n * 3 * mult);
    if f.perk = 'igazsagos' and a.first_win_date is distinct from today then
      bonus := round(3 * mult); a.first_win_date := today;
    end if;
    coins := coins + bonus;
    xp := round(n * 10 * xpmult);
    -- napos sorozat és a nap helyes válaszai (statisztika, nem korlát)
    if a.correct_day is distinct from today then a.correct_day := today; a.correct_today := 0; end if;
    a.correct_today := a.correct_today + n;
    a.total_correct := a.total_correct + n;
    if a.last_play is distinct from today then
      if a.last_play = today - 1 then a.streak := a.streak + 1;
      elsif a.last_play = today - 2 and f.perk = 'nemzetidal' and a.shield_week is distinct from extract(week from today)::int then
        a.streak := a.streak + 1; a.shield_week := extract(week from today)::int;
      else a.streak := 1; end if;
      a.last_play := today;
    end if;
    if a.dead then
      a.revive_progress := a.revive_progress + n;
      if a.revive_progress >= (case when a.figure = 'hunyadi' then 3 else 5 end) then
        a.dead := false; a.hp := 50; a.food := greatest(a.food, 40); a.revive_progress := 0; revived := true;
      end if;
    else
      a.hp := least(public._max_hp(a), a.hp + 2 * n);
    end if;
  end if;
  a.coins := a.coins + coins;
  a.xp := a.xp + xp;
  while a.xp >= a.level * 100 loop
    a.xp := a.xp - a.level * 100; a.level := a.level + 1;
    a.skill_pts := a.skill_pts + case when f.perk = 'polihisztor' then 2 else 1 end;
    a.coins := a.coins + 15 * a.level; levels := levels + 1;
  end loop;
  insert into public.hero_ledger(member_id, class_id, source, ref, units, coins, note)
    values (a.member_id, cls, p_source, p_ref, n, coins, p_note) on conflict do nothing;

  -- osztálycél: ha most teljesült a heti cél, mindenki megkapja a bónuszt
  if cls is not null and p_source not in ('osztalycel', 'dicseret', 'kuldetes') then
    g := public._class_goal(cls);
    if not (g ->> 'paid')::boolean and (g ->> 'sum')::int >= (g ->> 'target')::int then
      insert into public.class_goal_paid(class_id, week) values (cls, (g ->> 'week')::date) on conflict do nothing;
      if found then
        goalbonus := (g ->> 'bonus')::int;
        a.coins := a.coins + goalbonus;
        update public.avatars av0 set coins = av0.coins + goalbonus
          where member_id in (select id from public.class_members where class_id = cls) and member_id <> a.member_id;
        insert into public.hero_ledger(member_id, class_id, source, coins, note, seen)
          select m.id, cls, 'osztalycel', goalbonus, 'Teljesítettétek az osztály heti célját! 🎉', false
          from public.class_members m join public.avatars av on av.member_id = m.id where m.class_id = cls;
      end if;
    end if;
  end if;
  return json_build_object('coins', coins, 'xp', xp, 'levelUp', levels, 'revived', revived,
    'classGoal', goalbonus, 'avatar', public._save_avatar(a));
end $$;

-- helyes válaszokért járó jutalom: nincs napi korlát, csak a visszaélés elleni lassítás (5 perc alatt legfeljebb 150 egység)
create or replace function public.hero_reward(p_token uuid, p_correct int, p_source text, p_category text)
returns json language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; recent int; n int;
begin
  a := public._load_avatar(p_token);
  select coalesce(sum(units), 0) into recent from public.hero_ledger
    where member_id = a.member_id and created_at > now() - interval '5 minutes';
  n := greatest(0, least(coalesce(p_correct, 0), 30, 150 - recent));
  if n = 0 then return json_build_object('coins', 0, 'xp', 0, 'slow', true, 'avatar', public._save_avatar(a)); end if;
  return public._hero_grant(a, n, coalesce(p_source, 'egyeb'), p_category, null, null);
end $$;

-- egyszeri tevékenységek (fejezet, vázlat, felfedezés, szóbeli gyakorlás…) – hivatkozásonként naponta egyszer
create or replace function public.hero_earn(p_token uuid, p_kind text, p_ref text, p_units int default null)
returns json language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; u int; cat text;
begin
  a := public._load_avatar(p_token);
  u := case p_kind
    when 'tanulas_fejezet' then 5 when 'tanulas_lepes' then 1 when 'vazlat' then least(10, greatest(3, coalesce(p_units, 5)))
    when 'szobeli' then least(8, greatest(2, coalesce(p_units, 3))) when 'felfedezes' then 1 when 'forras' then least(10, greatest(1, coalesce(p_units, 3)))
    when 'plakat' then 3 when 'diasor' then 2 when 'fogalom' then 1
    else null end;
  if u is null then raise exception 'Ismeretlen tevékenység.'; end if;
  cat := case when p_kind in ('vazlat', 'szobeli', 'forras') then 'forras' else 'ismeret' end;
  return public._hero_grant(a, u, p_kind, cat, left(coalesce(p_ref, p_kind), 120), null);
end $$;

-- napi belépés: 5 arany + a sorozattal növekvő bónusz
create or replace function public.hero_daily(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; c int; r json; days int;
begin
  a := public._load_avatar(p_token);
  if exists (select 1 from public.hero_ledger where member_id = a.member_id and source = 'belepes' and day = public._today()) then
    return json_build_object('coins', 0, 'already', true);
  end if;
  -- egymás utáni belépési napok
  with d as (select distinct day from public.hero_ledger where member_id = a.member_id and source = 'belepes' and day > public._today() - 30),
       s as (select day, public._today() - day as k, row_number() over (order by day desc) as rn from d)
  select count(*) into days from s where k = rn;
  c := 5 + 2 * least(days, 10);
  r := public._hero_grant(a, 0, 'belepes', null, 'nap', null, c);
  return json_build_object('coins', c, 'days', days + 1, 'avatar', r -> 'avatar');
end $$;

-- közös arany az élő játékban: a csapat pontossága szerint mindenkinek
create or replace function public.hero_team_game(p_token uuid, p_game uuid)
returns json language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; acc real; nq int; c int; r json;
begin
  a := public._load_avatar(p_token);
  if not exists (select 1 from public.game_players where game_id = p_game and member_id = a.member_id) then raise exception 'Nem voltál a játékban.'; end if;
  select avg(case when correct then 1.0 else 0 end), count(distinct q_index) into acc, nq from public.game_answers where game_id = p_game;
  if coalesce(nq, 0) < 3 then return json_build_object('coins', 0); end if;
  c := round(5 + nq * 2 * coalesce(acc, 0));
  r := public._hero_grant(a, 0, 'kozos_jatek', null, p_game::text, format('Közös arany: a csapat %s%%-ot ért el', round(acc * 100)), c);
  return json_build_object('coins', (r ->> 'coins')::int, 'acc', round(acc * 100), 'avatar', r -> 'avatar');
end $$;

-- közös arany a Térkép-arénában
create or replace function public.hero_team_arena(p_token uuid, p_arena uuid)
returns json language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; ok int; bad int; c int; r json;
begin
  a := public._load_avatar(p_token);
  if not exists (select 1 from public.arena_players where arena_id = p_arena and member_id = a.member_id) then raise exception 'Nem voltál az arénában.'; end if;
  select coalesce(sum(correct), 0), coalesce(sum(wrong), 0) into ok, bad from public.arena_players where arena_id = p_arena;
  if ok + bad < 3 then return json_build_object('coins', 0); end if;
  c := round(5 + least(ok, 40) * (ok::real / (ok + bad)));
  r := public._hero_grant(a, 0, 'kozos_arena', null, p_arena::text, format('Közös arany: a csapat %s helyes válasza', ok), c);
  return json_build_object('coins', (r ->> 'coins')::int, 'avatar', r -> 'avatar');
end $$;

-- napi küldetések, statisztika a jelvényekhez, osztálycél
create or replace function public.hero_missions(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; t date := public._today(); answers int; games int; chapters int; claimed text[]; st json;
begin
  m := public._member_by_token(p_token);
  select coalesce(sum(units) filter (where source in ('porgeto','kviz','toronyostrom','arena','topografia','abratar','jatek','tanulas','essze','szabaduloszoba','szobeli_kartya')), 0),
         count(distinct source) filter (where source in ('porgeto','kviz','toronyostrom','arena','topografia','abratar','jatek','kozos_jatek','kozos_arena','szobeli_kartya','tanulas')),
         count(*) filter (where source = 'tanulas_fejezet')
    into answers, games, chapters from public.hero_ledger where member_id = m.id and day = t;
  select coalesce(array_agg(ref), '{}') into claimed from public.hero_ledger where member_id = m.id and day = t and source = 'kuldetes';
  select json_build_object(
    'earned', coalesce(sum(coins) filter (where coins > 0), 0),
    'chapters', count(*) filter (where source = 'tanulas_fejezet'),
    'vazlat', count(*) filter (where source = 'vazlat'),
    'szobeli', count(*) filter (where source = 'szobeli'),
    'logins', count(*) filter (where source = 'belepes'),
    'team', count(*) filter (where source in ('kozos_jatek','kozos_arena')),
    'explore', count(*) filter (where source = 'felfedezes'),
    'praise', count(*) filter (where source = 'dicseret'),
    'goals', count(*) filter (where source = 'osztalycel'))
    into st from public.hero_ledger where member_id = m.id;
  return json_build_object(
    'missions', json_build_array(
      json_build_object('key','valasz30','title','30 helyes válasz ma bármelyik játékban','have',answers,'need',30,'coins',30,'done',('valasz30' = any(claimed))),
      json_build_object('key','porgeto10','title','10 helyes válasz a Pörgetőben','have',(select coalesce(sum(units),0) from public.hero_ledger where member_id=m.id and day=t and source='porgeto'),'need',10,'coins',20,'done',('porgeto10' = any(claimed))),
      json_build_object('key','fejezet1','title','Tanulj végig egy fejezetet','have',chapters,'need',1,'coins',20,'done',('fejezet1' = any(claimed))),
      json_build_object('key','jatek3','title','Játssz 3 különböző játékkal','have',games,'need',3,'coins',25,'done',('jatek3' = any(claimed)))),
    'stats', st,
    'classGoal', case when m.class_id is null then null else public._class_goal(m.class_id) end);
end $$;

create or replace function public.hero_mission_claim(p_token uuid, p_key text)
returns json language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; ms json; x json; r json;
begin
  a := public._load_avatar(p_token);
  ms := public.hero_missions(p_token) -> 'missions';
  select e into x from json_array_elements(ms) e where e ->> 'key' = p_key;
  if x is null then raise exception 'Nincs ilyen küldetés.'; end if;
  if (x ->> 'done')::boolean then raise exception 'Ezt már beváltottad ma.'; end if;
  if (x ->> 'have')::int < (x ->> 'need')::int then raise exception 'Még nincs kész a küldetés.'; end if;
  r := public._hero_grant(a, 0, 'kuldetes', null, p_key, x ->> 'title', (x ->> 'coins')::int);
  return json_build_object('coins', (x ->> 'coins')::int, 'avatar', r -> 'avatar');
end $$;

-- új értesítések (tanári dicséret, osztálycél) a diáknak
create or replace function public.hero_inbox(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; res json;
begin
  m := public._member_by_token(p_token);
  select coalesce(json_agg(json_build_object('source', source, 'coins', coins, 'note', note) order by id), '[]') into res
    from public.hero_ledger where member_id = m.id and not seen;
  update public.hero_ledger set seen = true where member_id = m.id and not seen;
  return res;
end $$;

-- tanár: dicséret arannyal
create or replace function public.hero_t_praise(p_member uuid, p_coins int, p_msg text)
returns json language plpgsql security definer set search_path = public as $$
declare c int := greatest(1, least(coalesce(p_coins, 10), 200)); cls uuid;
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  select class_id into cls from public.class_members where id = p_member;
  if not exists (select 1 from public.avatars where member_id = p_member) then raise exception 'A diáknak még nincs hőse.'; end if;
  update public.avatars set coins = coins + c where member_id = p_member;
  insert into public.hero_ledger(member_id, class_id, source, coins, note, seen)
    values (p_member, cls, 'dicseret', c, coalesce(nullif(trim(left(p_msg, 200)), ''), 'Szép munka! 👏'), false);
  return json_build_object('coins', c);
end $$;

-- tanár: osztálycél beállítása és lekérdezése
create or replace function public.hero_t_goal(p_class uuid, p_target int default null, p_bonus int default null)
returns json language plpgsql security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  if p_target is not null or p_bonus is not null then
    insert into public.class_goals(class_id, weekly_target, bonus) values (p_class, nullif(p_target, 0), coalesce(p_bonus, 30))
      on conflict (class_id) do update set weekly_target = nullif(coalesce(p_target, class_goals.weekly_target), 0), bonus = coalesce(p_bonus, class_goals.bonus);
  end if;
  return public._class_goal(p_class);
end $$;

-- tanár: az osztály aranyszerzése (heti összesítés diákonként)
create or replace function public.hero_t_class_gold(p_class uuid)
returns json language plpgsql security definer set search_path = public as $$
declare wk date := date_trunc('week', public._today())::date; res json;
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  select coalesce(json_agg(x order by x.week desc nulls last), '[]') into res from (
    select m.id, m.nickname, av.coins, av.level,
      (select coalesce(sum(coins), 0) from public.hero_ledger l where l.member_id = m.id and l.day >= wk) as week,
      (select coalesce(sum(coins), 0) from public.hero_ledger l where l.member_id = m.id and l.day = public._today()) as today
    from public.class_members m join public.avatars av on av.member_id = m.id where m.class_id = p_class and not coalesce(m.is_teacher, false)) x;
  return json_build_object('students', res, 'goal', public._class_goal(p_class));
end $$;

revoke all on function public._hero_grant(public.avatars, int, text, text, text, text, int), public._class_goal(uuid) from public, anon, authenticated;
grant execute on function public.hero_reward(uuid, int, text, text), public.hero_earn(uuid, text, text, int), public.hero_daily(uuid),
  public.hero_team_game(uuid, uuid), public.hero_team_arena(uuid, uuid), public.hero_missions(uuid), public.hero_mission_claim(uuid, text),
  public.hero_inbox(uuid) to anon, authenticated;
grant execute on function public.hero_t_praise(uuid, int, text), public.hero_t_goal(uuid, int, int), public.hero_t_class_gold(uuid) to authenticated;
-- felfedezésnél és Fogalomtárnál lassítás (10 perc alatt legfeljebb 15 jutalmazott elem), hogy ne lehessen kattintgatással gyűjteni
create or replace function public.hero_earn(p_token uuid, p_kind text, p_ref text, p_units int default null)
returns json language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; u int; cat text; recent int;
begin
  a := public._load_avatar(p_token);
  u := case p_kind
    when 'tanulas_fejezet' then 5 when 'tanulas_lepes' then 1 when 'vazlat' then least(10, greatest(3, coalesce(p_units, 5)))
    when 'szobeli' then least(8, greatest(2, coalesce(p_units, 3))) when 'felfedezes' then 1 when 'forras' then least(10, greatest(1, coalesce(p_units, 3)))
    when 'plakat' then 3 when 'diasor' then 2 when 'fogalom' then 1
    else null end;
  if u is null then raise exception 'Ismeretlen tevékenység.'; end if;
  if p_kind in ('felfedezes', 'fogalom') then
    select count(*) into recent from public.hero_ledger
      where member_id = a.member_id and source in ('felfedezes', 'fogalom') and created_at > now() - interval '10 minutes';
    if recent >= 15 then return json_build_object('coins', 0, 'slow', true, 'avatar', public._save_avatar(a)); end if;
  end if;
  cat := case when p_kind in ('vazlat', 'szobeli', 'forras') then 'forras' else 'ismeret' end;
  return public._hero_grant(a, u, p_kind, cat, left(coalesce(p_ref, p_kind), 120), null);
end $$;
