-- =====================================================================
-- KorTér – 3. lépés: történelmi hősök
-- Diák-PIN, hősök, arany, étel, bolt, ruhatár, képességek, napi láda.
-- Futtatás: Supabase → SQL Editor → New query → bemásolni → Run
-- (Előtte a 02_osztalyok.sql-nek lefutva kell lennie.) Többször is futtatható.
-- =====================================================================

-- ---------- Diákazonosítás: PIN + belépési token ----------
alter table public.class_members add column if not exists pin_hash  text;
alter table public.class_members add column if not exists token     uuid;
alter table public.class_members add column if not exists fails     int not null default 0;
alter table public.class_members add column if not exists locked_until timestamptz;
create unique index if not exists class_members_token_idx on public.class_members (token);

create or replace function public._today() returns date
language sql stable as $$ select (now() at time zone 'Europe/Budapest')::date $$;

create or replace function public._pin_hash(p_member uuid, p_pin text) returns text
language sql immutable as $$ select encode(sha256(convert_to(p_member::text || ':kortar:' || p_pin, 'UTF8')), 'hex') $$;

drop function if exists public.join_class(text, text);

-- Belépés osztálykóddal, becenévvel és 4 jegyű PIN-nel.
-- Első belépéskor a PIN-t a diák választja; később ezzel védi a hősét.
create or replace function public.join_class(p_code text, p_nickname text, p_pin text)
returns json
language plpgsql security definer set search_path = public as $$
declare
  c    public.classes%rowtype;
  m    public.class_members%rowtype;
  nick text := btrim(coalesce(p_nickname, ''));
  is_new boolean := false;
begin
  select * into c from public.classes
   where upper(code) = upper(btrim(coalesce(p_code, ''))) and active;
  if not found then return null; end if;
  if length(nick) < 2 or length(nick) > 30 then
    raise exception 'A becenév 2–30 karakter legyen.';
  end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then
    raise exception 'A PIN pontosan 4 számjegy legyen.';
  end if;

  select * into m from public.class_members where class_id = c.id and lower(nickname) = lower(nick);
  if not found then
    insert into public.class_members (class_id, nickname) values (c.id, nick) returning * into m;
    is_new := true;
  end if;

  if m.locked_until is not null and m.locked_until > now() then
    return json_build_object('error', 'Túl sok hibás PIN. Próbáld újra 10 perc múlva, vagy kérd a tanárod segítségét.');
  end if;

  if m.pin_hash is null then
    update public.class_members set pin_hash = public._pin_hash(m.id, p_pin) where id = m.id;
    is_new := true;
  elsif m.pin_hash <> public._pin_hash(m.id, p_pin) then
    update public.class_members
       set fails = fails + 1,
           locked_until = case when fails + 1 >= 8 then now() + interval '10 minutes' else null end
     where id = m.id;
    -- nem dobunk hibát, mert az visszavonná a hibaszámláló növelését
    return json_build_object('error', 'Hibás PIN ehhez a becenévhez. Ha új vagy, válassz másik becenevet.');
  end if;

  update public.class_members
     set fails = 0, locked_until = null, last_seen = now(),
         visits = case when is_new then visits else visits + 1 end,
         token = coalesce(token, gen_random_uuid())
   where id = m.id
  returning * into m;

  return json_build_object('class_id', c.id, 'class_name', c.name, 'member_id', m.id,
                           'nickname', m.nickname, 'token', m.token, 'new', is_new);
end $$;

revoke all on function public.join_class(text, text, text) from public;
grant execute on function public.join_class(text, text, text) to anon, authenticated;

-- A tárolt belépés még érvényes-e
create or replace function public.student_check(p_token uuid)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('class_id', c.id, 'class_name', c.name, 'member_id', m.id,
                           'nickname', m.nickname, 'token', m.token)
    from public.class_members m join public.classes c on c.id = m.class_id
   where m.token = p_token and c.active
$$;
grant execute on function public.student_check(uuid) to anon, authenticated;

-- Tanár: PIN törlése (ha a diák elfelejtette) – a következő belépéskor újat választ
create or replace function public.reset_member_pin(p_member uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Nincs jogosultság.'; end if;
  update public.class_members set pin_hash = null, fails = 0, locked_until = null, token = null where id = p_member;
end $$;
grant execute on function public.reset_member_pin(uuid) to authenticated;

-- ---------- Katalógus ----------
create table if not exists public.hero_items (
  id text primary key, slot text not null, price int not null, lvl int not null, rarity text not null
);
create table if not exists public.hero_foods (
  id text primary key, price int not null, food int not null, hp int not null
);
create table if not exists public.hero_figures (
  id text primary key, name text not null, unlock int not null, perk text not null,
  skills jsonb not null, look jsonb not null
);
alter table public.hero_items   enable row level security;
alter table public.hero_foods   enable row level security;
alter table public.hero_figures enable row level security;
drop policy if exists "items: olvas" on public.hero_items;
create policy "items: olvas" on public.hero_items for select using (true);
drop policy if exists "foods: olvas" on public.hero_foods;
create policy "foods: olvas" on public.hero_foods for select using (true);
drop policy if exists "figures: olvas" on public.hero_figures;
create policy "figures: olvas" on public.hero_figures for select using (true);
grant select on public.hero_items, public.hero_foods, public.hero_figures to anon, authenticated;

-- ---------- Tanári beállítások ----------
create table if not exists public.hero_settings (
  id     int primary key default 1 check (id = 1),
  modes  text not null default 'both' check (modes in ('both', 'hos', 'sajat')),
  paused boolean not null default false
);
insert into public.hero_settings (id) values (1) on conflict do nothing;
alter table public.hero_settings enable row level security;
drop policy if exists "settings: olvas" on public.hero_settings;
create policy "settings: olvas" on public.hero_settings for select using (true);
drop policy if exists "settings: tanar" on public.hero_settings;
create policy "settings: tanar" on public.hero_settings for update using (public.is_teacher()) with check (public.is_teacher());
grant select on public.hero_settings to anon, authenticated;
grant update on public.hero_settings to authenticated;

-- ---------- Hősök ----------
create table if not exists public.avatars (
  member_id   uuid primary key references public.class_members(id) on delete cascade,
  mode        text not null check (mode in ('hos', 'sajat')),
  figure      text not null references public.hero_figures(id),
  name        text not null,
  look        jsonb not null,
  owned       text[] not null default '{}',
  unlocked    text[] not null default '{}',
  coins       int  not null default 30,
  xp          int  not null default 0,
  level       int  not null default 1,
  skill_pts   int  not null default 0,
  skills      jsonb not null default '{}',
  food        real not null default 80,
  hp          real not null default 100,
  dead        boolean not null default false,
  revive_progress int not null default 0,
  streak      int  not null default 0,
  last_play   date,
  chest_date  date,
  first_win_date date,
  shield_week int,
  correct_day date,
  correct_today int not null default 0,
  total_correct int not null default 0,
  decay_at    timestamptz not null default now(),
  created_at  timestamptz not null default now()
);
alter table public.avatars enable row level security;
drop policy if exists "avatars: tanar" on public.avatars;
create policy "avatars: tanar" on public.avatars for all using (public.is_teacher()) with check (public.is_teacher());
grant select, update, delete on public.avatars to authenticated;
-- (generált katalógus – az eredeti alkalmazás adataiból)
insert into public.hero_items (id, slot, price, lvl, rarity) values
  ('f_alap','arc',0,1,'alap'),
  ('f_vidam','arc',0,1,'alap'),
  ('f_komoly','arc',30,1,'alap'),
  ('f_vagany','arc',60,2,'ritka'),
  ('f_csillag','arc',90,3,'ritka'),
  ('f_szeplos','arc',70,2,'ritka'),
  ('f_harcos','arc',160,5,'epikus'),
  ('h_rovid','haj',0,1,'alap'),
  ('h_kocos','haj',0,1,'alap'),
  ('h_hosszu','haj',0,1,'alap'),
  ('h_lofarok','haj',0,1,'alap'),
  ('h_kopasz','haj',0,1,'alap'),
  ('h_oldalt','haj',40,1,'alap'),
  ('h_gondor','haj',50,1,'alap'),
  ('h_copf','haj',50,1,'alap'),
  ('h_undercut','haj',80,2,'ritka'),
  ('h_hullam','haj',120,3,'ritka'),
  ('h_konty','haj',140,3,'epikus'),
  ('h_bubi','haj',140,3,'epikus'),
  ('b_none','szakall',0,1,'alap'),
  ('b_borosta','szakall',30,1,'alap'),
  ('b_bajusz','szakall',50,1,'alap'),
  ('b_kecske','szakall',60,1,'alap'),
  ('b_pofa','szakall',90,2,'ritka'),
  ('b_kor','szakall',110,3,'ritka'),
  ('b_hosszu','szakall',160,4,'epikus'),
  ('o_polo','ruha',0,1,'alap'),
  ('o_kapucnis','ruha',0,1,'alap'),
  ('o_mez','ruha',90,2,'ritka'),
  ('o_toga','ruha',150,3,'ritka'),
  ('o_egyiptomi','ruha',180,3,'ritka'),
  ('o_reneszansz','ruha',180,3,'ritka'),
  ('o_frakk','ruha',200,4,'ritka'),
  ('o_pancel','ruha',260,5,'epikus'),
  ('o_huszar','ruha',280,5,'epikus'),
  ('o_diszmagyar','ruha',320,6,'epikus'),
  ('o_egyenruha','ruha',320,6,'epikus'),
  ('o_udvari','ruha',360,7,'epikus'),
  ('o_palast_kek','ruha',480,8,'legendas'),
  ('o_palast_voros','ruha',520,9,'legendas'),
  ('s_sport','cipo',0,1,'alap'),
  ('s_elegans','cipo',40,1,'alap'),
  ('s_szandal','cipo',50,1,'alap'),
  ('s_bakancs','cipo',70,2,'alap'),
  ('s_csizma','cipo',110,3,'ritka'),
  ('s_neon','cipo',150,4,'epikus'),
  ('s_arany','cipo',300,7,'legendas'),
  ('x_none','fejfedo',0,1,'alap'),
  ('x_baseball','fejfedo',40,1,'alap'),
  ('x_fejhallgato','fejfedo',80,2,'ritka'),
  ('x_svajci','fejfedo',70,2,'alap'),
  ('x_cilinder','fejfedo',130,3,'ritka'),
  ('x_baber','fejfedo',150,3,'ritka'),
  ('x_diadem','fejfedo',200,4,'epikus'),
  ('x_sisak','fejfedo',200,4,'epikus'),
  ('x_ketcsucsu','fejfedo',220,5,'epikus'),
  ('x_kalpag','fejfedo',240,5,'epikus'),
  ('x_tiara','fejfedo',300,6,'epikus'),
  ('x_korona','fejfedo',600,10,'legendas'),
  ('g_none','szemuveg',0,1,'alap'),
  ('g_kerek','szemuveg',40,1,'alap'),
  ('g_nap','szemuveg',90,2,'ritka'),
  ('g_monokli','szemuveg',120,3,'ritka'),
  ('k_none','kellek',0,1,'alap'),
  ('k_konyv','kellek',30,1,'alap'),
  ('k_toll','kellek',50,1,'alap'),
  ('k_tekercs','kellek',60,1,'alap'),
  ('k_labda','kellek',80,2,'ritka'),
  ('k_foldgomb','kellek',100,3,'ritka'),
  ('k_zaszlo','kellek',150,4,'epikus'),
  ('k_kard','kellek',220,5,'epikus'),
  ('bg_alap','hatter',0,1,'alap'),
  ('bg_pergamen','hatter',40,1,'alap'),
  ('bg_kosar','hatter',90,2,'ritka'),
  ('bg_csillag','hatter',90,2,'ritka'),
  ('bg_piramis','hatter',140,3,'ritka'),
  ('bg_lanchid','hatter',180,4,'epikus'),
  ('bg_parlament','hatter',220,5,'epikus'),
  ('bg_csata','hatter',220,5,'epikus')
on conflict (id) do update set slot=excluded.slot, price=excluded.price, lvl=excluded.lvl, rarity=excluded.rarity;
insert into public.hero_foods (id, price, food, hp) values
  ('alma',8,10,0),
  ('kifli',14,18,0),
  ('pogacsa',24,28,3),
  ('langos',38,42,6),
  ('gulyas',60,60,15),
  ('dobos',90,70,25),
  ('gyogyfu',55,5,45)
on conflict (id) do update set price=excluded.price, food=excluded.food, hp=excluded.hp;
insert into public.hero_figures (id, name, unlock, perk, skills, look) values
  ('istvan','Szent István',0,'allam','["kronologia", "fogalom"]'::jsonb,'{"haj": "h_hosszu", "szakall": "b_hosszu", "hairColor": "#8a5a34", "ruha": "o_palast_kek", "fejfedo": "x_korona", "cipo": "s_arany", "kellek": "k_kard", "arc": "f_komoly"}'::jsonb),
  ('matyas','Hunyadi Mátyás',0,'igazsagos','["forras", "ismeret"]'::jsonb,'{"haj": "h_hosszu", "szakall": "b_none", "hairColor": "#c58b4a", "ruha": "o_palast_voros", "fejfedo": "x_baber", "cipo": "s_csizma", "kellek": "k_konyv", "arc": "f_vagany"}'::jsonb),
  ('hunyadi','Hunyadi János',60,'nandor','["topografia", "kronologia"]'::jsonb,'{"haj": "h_rovid", "szakall": "b_bajusz", "hairColor": "#5a3a26", "ruha": "o_pancel", "fejfedo": "x_sisak", "cipo": "s_csizma", "kellek": "k_kard", "arc": "f_komoly"}'::jsonb),
  ('maria','Mária Terézia',80,'ratio','["fogalom", "abra"]'::jsonb,'{"haj": "h_konty", "szakall": "b_none", "hairColor": "#e3c27a", "ruha": "o_udvari", "fejfedo": "x_tiara", "cipo": "s_elegans", "kellek": "k_tekercs", "arc": "f_alap"}'::jsonb),
  ('szechenyi','Széchenyi István',0,'hitel','["abra", "forras"]'::jsonb,'{"haj": "h_oldalt", "szakall": "b_pofa", "hairColor": "#2b211c", "ruha": "o_frakk", "fejfedo": "x_cilinder", "cipo": "s_elegans", "szemuveg": "g_monokli", "kellek": "k_toll", "arc": "f_alap"}'::jsonb),
  ('kossuth','Kossuth Lajos',60,'szonok','["forras", "fogalom"]'::jsonb,'{"haj": "h_oldalt", "szakall": "b_kor", "hairColor": "#3d2e24", "ruha": "o_diszmagyar", "fejfedo": "x_none", "cipo": "s_csizma", "kellek": "k_tekercs", "arc": "f_komoly"}'::jsonb),
  ('petofi','Petőfi Sándor',60,'nemzetidal','["fogalom", "ismeret"]'::jsonb,'{"haj": "h_gondor", "szakall": "b_kecske", "hairColor": "#2b211c", "ruha": "o_huszar", "fejfedo": "x_none", "cipo": "s_csizma", "kellek": "k_toll", "arc": "f_csillag"}'::jsonb),
  ('zrinyiilona','Zrínyi Ilona',80,'munkacs','["kronologia", "forras"]'::jsonb,'{"haj": "h_copf", "szakall": "b_none", "hairColor": "#5a3a26", "ruha": "o_udvari", "fejfedo": "x_kalpag", "cipo": "s_csizma", "kellek": "k_kard", "arc": "f_komoly"}'::jsonb),
  ('caesar','Julius Caesar',80,'venividi','["kronologia", "topografia"]'::jsonb,'{"haj": "h_rovid", "szakall": "b_none", "hairColor": "#5a3a26", "ruha": "o_toga", "fejfedo": "x_baber", "cipo": "s_szandal", "kellek": "k_tekercs", "arc": "f_vagany"}'::jsonb),
  ('kleopatra','Kleopátra',100,'nilus','["topografia", "ismeret"]'::jsonb,'{"haj": "h_bubi", "szakall": "b_none", "hairColor": "#1d1714", "ruha": "o_egyiptomi", "fejfedo": "x_diadem", "cipo": "s_szandal", "kellek": "k_tekercs", "arc": "f_csillag"}'::jsonb),
  ('leonardo','Leonardo da Vinci',100,'polihisztor','["abra", "ismeret"]'::jsonb,'{"haj": "h_hullam", "szakall": "b_hosszu", "hairColor": "#e8e4dc", "ruha": "o_reneszansz", "fejfedo": "x_svajci", "cipo": "s_bakancs", "kellek": "k_toll", "arc": "f_alap"}'::jsonb),
  ('napoleon','Napóleon',120,'strateg','["topografia", "kronologia"]'::jsonb,'{"haj": "h_rovid", "szakall": "b_none", "hairColor": "#2b211c", "ruha": "o_egyenruha", "fejfedo": "x_ketcsucsu", "cipo": "s_csizma", "kellek": "k_foldgomb", "arc": "f_komoly"}'::jsonb)
on conflict (id) do update set name=excluded.name, unlock=excluded.unlock, perk=excluded.perk, skills=excluded.skills, look=excluded.look;

-- ---------- Belső segédfüggvények ----------
create or replace function public._member_by_token(p_token uuid)
returns public.class_members language plpgsql stable security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  select m2.* into m from public.class_members m2 join public.classes c on c.id = m2.class_id
   where m2.token = p_token and c.active;
  if not found then raise exception 'Lépj be újra.'; end if;
  return m;
end $$;

create or replace function public._max_hp(a public.avatars) returns int
language sql stable as $$ select case when a.figure = 'zrinyiilona' then 120 else 100 end $$;

-- Idő múlása: naponta kb. 20 egység étel fogy; üres gyomornál az életerő csökken (kb. 35/nap).
create or replace function public._decay(a public.avatars) returns public.avatars
language plpgsql security definer set search_path = public as $$
declare
  days real;
  need real;
  starve real;
  hp_rate real;
  s public.hero_settings%rowtype;
begin
  select * into s from public.hero_settings where id = 1;
  days := extract(epoch from (now() - a.decay_at)) / 86400.0;
  if s.paused or a.dead or days <= 0 then
    a.decay_at := now();
    return a;
  end if;
  need := 20 * days;
  if a.food >= need then
    a.food := a.food - need;
  else
    starve := (need - a.food) / 20.0;           -- éhezéssel töltött napok
    a.food := 0;
    hp_rate := case when a.figure = 'istvan' then 26 else 35 end;
    a.hp := a.hp - hp_rate * starve;
  end if;
  a.decay_at := now();
  if a.hp <= 0 then
    a.hp := 0;
    a.dead := true;
    a.revive_progress := 0;
    a.coins := floor(a.coins * 0.85);
  end if;
  return a;
end $$;

create or replace function public._avatar_json(a public.avatars) returns json
language plpgsql stable security definer set search_path = public as $$
declare s public.hero_settings%rowtype;
begin
  select * into s from public.hero_settings where id = 1;
  return json_build_object(
    'mode', a.mode, 'figure', a.figure, 'name', a.name, 'look', a.look,
    'owned', a.owned, 'unlocked', a.unlocked,
    'coins', a.coins, 'xp', a.xp, 'level', a.level, 'xpNext', a.level * 100,
    'skillPts', a.skill_pts, 'skills', a.skills,
    'food', round(a.food), 'hp', round(a.hp), 'maxHp', public._max_hp(a),
    'dead', a.dead, 'reviveProgress', a.revive_progress,
    'reviveNeed', case when a.figure = 'hunyadi' then 3 else 5 end,
    'streak', a.streak,
    'playedToday', a.last_play = public._today(),
    'chestReady', a.last_play = public._today() and a.chest_date is distinct from public._today(),
    'chestOpened', a.chest_date = public._today(),
    'totalCorrect', a.total_correct,
    'paused', s.paused, 'modes', s.modes);
end $$;

create or replace function public._load_avatar(p_token uuid) returns public.avatars
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; a public.avatars%rowtype;
begin
  m := public._member_by_token(p_token);
  select * into a from public.avatars where member_id = m.id for update;
  if not found then raise exception 'Még nincs hősöd.'; end if;
  return public._decay(a);
end $$;

create or replace function public._save_avatar(a public.avatars) returns json
language plpgsql security definer set search_path = public as $$
begin
  update public.avatars set
    mode = a.mode, figure = a.figure, name = a.name, look = a.look, owned = a.owned, unlocked = a.unlocked,
    coins = a.coins, xp = a.xp, level = a.level, skill_pts = a.skill_pts, skills = a.skills,
    food = a.food, hp = a.hp, dead = a.dead, revive_progress = a.revive_progress,
    streak = a.streak, last_play = a.last_play, chest_date = a.chest_date, first_win_date = a.first_win_date,
    shield_week = a.shield_week, correct_day = a.correct_day, correct_today = a.correct_today,
    total_correct = a.total_correct, decay_at = a.decay_at
  where member_id = a.member_id;
  return public._avatar_json(a);
end $$;

-- A megjelenés ellenőrzése: csak ingyenes vagy megvett darab, a palettából választott szín.
drop function if exists public._clean_look(jsonb, text[]);
create or replace function public._clean_look(p_look jsonb, p_owned text[], p_prev jsonb default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  base jsonb := '{"skin":"#efc3a4","hairColor":"#5a3a26","haj":"h_kocos","szakall":"b_none","arc":"f_vidam","ruha":"o_kapucnis","cipo":"s_sport","fejfedo":"x_none","szemuveg":"g_none","kellek":"k_none","hatter":"bg_alap"}';
  res jsonb := base || coalesce(p_prev, '{}'::jsonb);
  sl text;
  v text;
  it public.hero_items%rowtype;
begin
  foreach sl in array array['arc','haj','szakall','ruha','cipo','fejfedo','szemuveg','kellek','hatter'] loop
    v := p_look ->> sl;
    if v is null then continue; end if;
    select * into it from public.hero_items hi where hi.id = v and hi.slot = sl;
    if found and (it.price = 0 or v = any(p_owned)) then
      res := jsonb_set(res, array[sl], to_jsonb(v));
    end if;
  end loop;
  v := p_look ->> 'skin';
  if v = any(array['#f6d7c3','#efc3a4','#e0a986','#c68863','#9a6446','#6e4430']) then res := jsonb_set(res, '{skin}', to_jsonb(v)); end if;
  v := p_look ->> 'hairColor';
  if v = any(array['#2b211c','#5a3a26','#8a5a34','#c58b4a','#e3c27a','#b3412e','#e8e4dc','#3d4a7a']) then res := jsonb_set(res, '{hairColor}', to_jsonb(v)); end if;
  return res;
end $$;

-- ---------- Diák-függvények ----------
create or replace function public.hero_get(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; a public.avatars%rowtype; s public.hero_settings%rowtype;
begin
  m := public._member_by_token(p_token);
  select * into s from public.hero_settings where id = 1;
  select * into a from public.avatars where member_id = m.id for update;
  if not found then
    return json_build_object('none', true, 'modes', s.modes, 'paused', s.paused);
  end if;
  return public._save_avatar(public._decay(a));
end $$;

create or replace function public.hero_create(p_token uuid, p_mode text, p_figure text, p_name text, p_look jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare
  m public.class_members%rowtype;
  s public.hero_settings%rowtype;
  f public.hero_figures%rowtype;
  a public.avatars%rowtype;
  nm text := btrim(coalesce(p_name, ''));
  owned text[];
begin
  m := public._member_by_token(p_token);
  select * into s from public.hero_settings where id = 1;
  if exists (select 1 from public.avatars where member_id = m.id) then raise exception 'Már van hősöd.'; end if;
  if p_mode not in ('hos', 'sajat') or (s.modes <> 'both' and s.modes <> p_mode) then
    raise exception 'Ez a lehetőség most nem választható.';
  end if;
  select * into f from public.hero_figures where id = p_figure;
  if not found or f.unlock > 0 then raise exception 'Ezt a hőst még nem választhatod.'; end if;

  if p_mode = 'hos' then
    owned := array(select jsonb_each_text.value from jsonb_each_text(f.look) where jsonb_each_text.key not in ('hairColor','skin'));
    a.name := f.name;
    a.look := public._clean_look(coalesce(p_look, '{}') || f.look || jsonb_build_object('hatter', 'bg_alap'), owned);
  else
    if length(nm) < 2 or length(nm) > 24 then raise exception 'A hős neve 2–24 karakter legyen.'; end if;
    owned := '{}';
    a.name := nm;
    a.look := public._clean_look(coalesce(p_look, '{}'), owned);
  end if;

  insert into public.avatars (member_id, mode, figure, name, look, owned, unlocked)
  values (m.id, p_mode, f.id, a.name, a.look, owned, array[f.id])
  returning * into a;
  return public._avatar_json(a);
end $$;

-- Jutalom helyes válaszokért. p_source: porgeto | essze | hadjarat | verseny | szabaduloszoba
-- p_category: ismeret | fogalom | kronologia | forras | abra | topografia
create or replace function public.hero_reward(p_token uuid, p_correct int, p_source text, p_category text)
returns json language plpgsql security definer set search_path = public as $$
declare
  a public.avatars%rowtype;
  f public.hero_figures%rowtype;
  today date := public._today();
  n int;
  mult real := 1.0;
  xpmult real := 1.0;
  coins int;
  xp int;
  bonus int := 0;
  levels int := 0;
  revived boolean := false;
  lvl_skill int;
begin
  a := public._load_avatar(p_token);
  select * into f from public.hero_figures where id = a.figure;

  -- napi korlát: legfeljebb 200 jutalmazott helyes válasz
  if a.correct_day is distinct from today then a.correct_day := today; a.correct_today := 0; end if;
  n := greatest(0, least(coalesce(p_correct, 0), 30, 200 - a.correct_today));
  if n = 0 then return json_build_object('coins', 0, 'xp', 0, 'avatar', public._save_avatar(a)); end if;

  -- szorzók a hős különleges képessége és a fejlesztett képességek alapján
  if f.perk = 'hitel' then mult := mult + 0.15; end if;
  if f.perk = 'venividi' and p_source = 'porgeto' then mult := mult + 0.25; end if;
  if f.perk = 'szonok' and p_source in ('essze', 'szabaduloszoba') then mult := mult + 0.25; end if;
  if f.perk = 'strateg' and p_source in ('szabaduloszoba', 'verseny') then mult := mult + 0.25; end if;
  lvl_skill := coalesce((a.skills ->> p_category)::int, 0);
  mult := mult + 0.05 * lvl_skill;
  if f.skills ? coalesce(p_category, '') then mult := mult + 0.10; end if;
  if f.perk = 'ratio' then xpmult := 1.2; end if;

  coins := round(n * 3 * mult);
  if f.perk = 'igazsagos' and a.first_win_date is distinct from today then
    bonus := round(3 * mult);   -- a nap első helyes feladata dupla aranyat ér
    a.first_win_date := today;
  end if;
  coins := coins + bonus;
  xp := round(n * 10 * xpmult);

  -- napos sorozat
  if a.last_play is distinct from today then
    if a.last_play = today - 1 then
      a.streak := a.streak + 1;
    elsif a.last_play = today - 2 and f.perk = 'nemzetidal'
          and a.shield_week is distinct from extract(week from today)::int then
      a.streak := a.streak + 1;
      a.shield_week := extract(week from today)::int;
    else
      a.streak := 1;
    end if;
    a.last_play := today;
  end if;

  a.coins := a.coins + coins;
  a.xp := a.xp + xp;
  a.correct_today := a.correct_today + n;
  a.total_correct := a.total_correct + n;

  if a.dead then
    a.revive_progress := a.revive_progress + n;
    if a.revive_progress >= (case when a.figure = 'hunyadi' then 3 else 5 end) then
      a.dead := false; a.hp := 50; a.food := greatest(a.food, 40); a.revive_progress := 0; revived := true;
    end if;
  else
    a.hp := least(public._max_hp(a), a.hp + 2 * n);
  end if;

  while a.xp >= a.level * 100 loop
    a.xp := a.xp - a.level * 100;
    a.level := a.level + 1;
    a.skill_pts := a.skill_pts + case when f.perk = 'polihisztor' then 2 else 1 end;
    a.coins := a.coins + 15 * a.level;
    levels := levels + 1;
  end loop;

  return json_build_object('coins', coins, 'xp', xp, 'levelUp', levels, 'revived', revived,
                           'avatar', public._save_avatar(a));
end $$;

create or replace function public.hero_chest(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; got int;
begin
  a := public._load_avatar(p_token);
  if a.last_play is distinct from public._today() then raise exception 'A láda egy helyes feladat után nyílik.'; end if;
  if a.chest_date = public._today() then raise exception 'A mai ládát már kinyitottad.'; end if;
  got := 20 + floor(random() * 41)::int;
  a.coins := a.coins + got;
  a.chest_date := public._today();
  return json_build_object('coins', got, 'avatar', public._save_avatar(a));
end $$;

create or replace function public.hero_feed(p_token uuid, p_food text) returns json
language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; fd public.hero_foods%rowtype; price int;
begin
  a := public._load_avatar(p_token);
  if a.dead then raise exception 'Az elesett hős nem eszik. Oldj meg feladatokat, hogy visszatérjen.'; end if;
  select * into fd from public.hero_foods where id = p_food;
  if not found then raise exception 'Nincs ilyen étel.'; end if;
  price := case when a.figure = 'kleopatra' then round(fd.price * 0.75) else fd.price end;
  if a.coins < price then raise exception 'Nincs elég aranyad.'; end if;
  if a.food >= 100 and a.hp >= public._max_hp(a) then raise exception 'A hősöd most jóllakott.'; end if;
  a.coins := a.coins - price;
  a.food := least(100, a.food + fd.food);
  a.hp := least(public._max_hp(a), a.hp + fd.hp);
  return public._save_avatar(a);
end $$;

create or replace function public.hero_buy(p_token uuid, p_item text) returns json
language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; it public.hero_items%rowtype;
begin
  a := public._load_avatar(p_token);
  select * into it from public.hero_items where id = p_item;
  if not found then raise exception 'Nincs ilyen darab.'; end if;
  if it.price = 0 or p_item = any(a.owned) then raise exception 'Ez már a tiéd.'; end if;
  if a.level < it.lvl then raise exception 'Ehhez %. szint kell.', it.lvl; end if;
  if a.coins < it.price then raise exception 'Nincs elég aranyad.'; end if;
  a.coins := a.coins - it.price;
  a.owned := array_append(a.owned, p_item);
  a.look := jsonb_set(a.look, array[it.slot], to_jsonb(p_item));
  return public._save_avatar(a);
end $$;

create or replace function public.hero_equip(p_token uuid, p_look jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype;
begin
  a := public._load_avatar(p_token);
  a.look := public._clean_look(a.look || coalesce(p_look, '{}'), a.owned, a.look);
  return public._save_avatar(a);
end $$;

create or replace function public.hero_skill(p_token uuid, p_skill text) returns json
language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; cur int;
begin
  a := public._load_avatar(p_token);
  if p_skill not in ('ismeret','fogalom','kronologia','forras','abra','topografia') then raise exception 'Nincs ilyen képesség.'; end if;
  if a.skill_pts < 1 then raise exception 'Nincs szabad képességpontod.'; end if;
  cur := coalesce((a.skills ->> p_skill)::int, 0);
  if cur >= 5 then raise exception 'Ez a képesség már a csúcson van.'; end if;
  a.skills := jsonb_set(a.skills, array[p_skill], to_jsonb(cur + 1));
  a.skill_pts := a.skill_pts - 1;
  return public._save_avatar(a);
end $$;

-- Hős vagy mentor váltása / feloldása aranyért
create or replace function public.hero_switch(p_token uuid, p_figure text) returns json
language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; f public.hero_figures%rowtype; extra text[];
begin
  a := public._load_avatar(p_token);
  select * into f from public.hero_figures where id = p_figure;
  if not found then raise exception 'Nincs ilyen hős.'; end if;
  if not (p_figure = any(a.unlocked)) then
    if a.coins < f.unlock then raise exception 'A feloldáshoz % arany kell.', f.unlock; end if;
    a.coins := a.coins - f.unlock;
    a.unlocked := array_append(a.unlocked, p_figure);
  end if;
  a.figure := p_figure;
  if a.mode = 'hos' then
    extra := array(select value from jsonb_each_text(f.look) where key not in ('hairColor', 'skin'));
    a.owned := array(select distinct unnest(a.owned || extra));
    a.name := f.name;
    a.look := public._clean_look(a.look || f.look, a.owned);
  end if;
  return public._save_avatar(a);
end $$;

-- Osztály-ranglista (becenév, hős, szint, összes helyes válasz)
create or replace function public.hero_leaderboard(p_token uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return coalesce((
    select json_agg(r order by r.level desc, r.total desc)
      from (select cm.nickname, av.name, av.figure, av.look, av.level, av.total_correct as total, av.streak,
                   cm.id = m.id as me
              from public.avatars av join public.class_members cm on cm.id = av.member_id
             where cm.class_id = m.class_id
             order by av.level desc, av.total_correct desc limit 50) r), '[]'::json);
end $$;

-- Tanár: elesett hős visszahozása
create or replace function public.hero_revive(p_member uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Nincs jogosultság.'; end if;
  update public.avatars set dead = false, hp = 60, food = 60, revive_progress = 0, decay_at = now()
   where member_id = p_member;
end $$;

revoke all on function public._member_by_token(uuid), public._decay(public.avatars), public._avatar_json(public.avatars),
  public._load_avatar(uuid), public._save_avatar(public.avatars), public._clean_look(jsonb, text[], jsonb) from public, anon, authenticated;
grant execute on function public.hero_get(uuid), public.hero_create(uuid, text, text, text, jsonb),
  public.hero_reward(uuid, int, text, text), public.hero_chest(uuid), public.hero_feed(uuid, text),
  public.hero_buy(uuid, text), public.hero_equip(uuid, jsonb), public.hero_skill(uuid, text),
  public.hero_switch(uuid, text), public.hero_leaderboard(uuid) to anon, authenticated;
grant execute on function public.hero_revive(uuid) to authenticated;
