-- =====================================================================
-- KorTér – 8. lépés: Birodalom (várak, épületek, korszakok) és Aréna (területfoglaló játék téttel)
-- Előfeltétel: 03_hosok.sql (avatars). A kérdésbankot (lexikon) a tanár böngészője tölti fel az első Aréna-látogatáskor.
-- Többször is lefuttatható, nem töröl adatot.
-- =====================================================================

-- ---------- Lexikon a szerveren (az Aréna kérdéseihez; így nem lehet csalni) ----------
create table if not exists public.lexikon (
  id text primary key,
  s  text not null,      -- tortenelem | foldrajz
  c  text not null,      -- fogalom | évszám | személy | topográfia
  l  text not null,      -- kozep | emelt
  tk text,               -- témakör
  t  text not null,      -- kifejezés / évszám
  e  text,               -- évszámnál: az esemény
  x  text,               -- magyarázat
  y  int                 -- évszámnál: az év számként (Kr. e. negatív)
);
create index if not exists lexikon_c_idx on public.lexikon (c, s, tk);
alter table public.lexikon enable row level security;
grant all on public.lexikon to service_role;

-- =====================================================================
-- BIRODALOM
-- =====================================================================
create table if not exists public.empire_buildings (
  id    text primary key,
  era   int  not null,
  name  text not null,
  kind  text not null,        -- a rajz típusa
  cost  int  not null,
  pop   int  not null default 0,
  income int not null default 0,
  role  text,                 -- ha csak egy szerep építheti (uralkodo | nemes | polgar)
  info  text not null
);
alter table public.empire_buildings enable row level security;
grant all on public.empire_buildings to service_role;

insert into public.empire_buildings (id, era, name, kind, cost, pop, income, role, info) values
  ('vályogház', 1, 'Vályogház', 'house', 15, 4, 0, null, 'Napon szárított agyagtéglából épült lakóház – a folyamvölgyekben ez volt a fő építőanyag.'),
  ('csatorna', 1, 'Öntözőcsatorna', 'canal', 25, 0, 2, null, 'Az öntözéses földművelés alapja: a folyók áradását csatornák és gátak vezették a földekre.'),
  ('magtár', 1, 'Magtár', 'granary', 30, 0, 2, null, 'A központi raktár a termés elosztását szolgálta; az írásbeliség részben a nyilvántartásból fejlődött ki.'),
  ('zikkurat', 1, 'Zikkurat', 'ziggurat', 80, 0, 3, null, 'Lépcsőzetes templomtorony Mezopotámiában; a tetején álló szentély az istenség lakóhelye volt.'),
  ('palota1', 1, 'Uralkodói palota', 'palace', 90, 2, 4, 'uralkodo', 'Az isteni eredetűnek tartott uralkodó központja, innen irányították az öntözést és az adózást.'),
  ('irnokiskola', 1, 'Írnokiskola', 'school', 60, 1, 2, 'polgar', 'Itt tanulták az ékírást vagy a hieroglifákat – az írnok megbecsült ember volt.'),
  ('agora', 2, 'Agora / fórum', 'forum', 70, 0, 4, null, 'A polisz piactere és közéleti központja; Rómában a fórum töltötte be ezt a szerepet.'),
  ('szinhaz', 2, 'Színház', 'theater', 90, 0, 3, null, 'A görög színház vallási ünnepekhez kötődött; tragédiák és komédiák szóltak a közösség kérdéseiről.'),
  ('aquaeductus', 2, 'Aquaeductus', 'aqueduct', 110, 0, 4, null, 'Római vízvezeték, amely gravitációval szállította a vizet a városokba.'),
  ('villa', 2, 'Villa', 'villa', 80, 6, 3, 'nemes', 'Vidéki birtokközpont, ahol a gazdaság nagy részét rabszolgák munkája tartotta fenn.'),
  ('tabor', 2, 'Légiós tábor', 'camp', 100, 4, 2, 'uralkodo', 'A római határvédelem alapja; sok mai város – például Aquincum – légiós táborból nőtt ki.'),
  ('jobbagytelek', 3, 'Jobbágytelek', 'farm', 40, 6, 3, null, 'A jobbágy a földesúr földjét használta, ezért járadékot fizetett: terményt, pénzt és robotot.'),
  ('malom', 3, 'Vízimalom', 'mill', 60, 0, 4, 'nemes', 'A malom földesúri jog volt (malomjog), a jobbágy ott őrölt és fizetett érte.'),
  ('kolostor', 3, 'Kolostor', 'monastery', 90, 3, 3, null, 'A szerzetesrendek a hit mellett írást, gyógyítást és mezőgazdasági tudást őriztek.'),
  ('katedralis', 3, 'Katedrális', 'cathedral', 140, 0, 5, null, 'Román, majd gótikus stílusú püspöki templom; a gótika csúcsíves boltozatai magasba törnek.'),
  ('cehmuhely', 3, 'Céhes műhely', 'workshop', 70, 3, 5, 'polgar', 'A céh szabályozta a minőséget, az árakat és azt, hogy ki lehet mester.'),
  ('nyomda', 4, 'Nyomda', 'press', 110, 2, 5, 'polgar', 'Gutenberg könyvnyomtatása olcsóbbá tette a könyvet, és segítette a reformáció terjedését.'),
  ('manufaktura', 4, 'Manufaktúra', 'workshop', 130, 6, 7, null, 'Munkamegosztáson alapuló kézi üzem – a gyáripar előfutára.'),
  ('kikoto', 4, 'Kikötő', 'harbor', 150, 4, 8, null, 'A földrajzi felfedezések után a világkereskedelem központjai a kikötővárosok lettek.'),
  ('kastely', 4, 'Barokk kastély', 'palace', 160, 4, 6, 'nemes', 'A 18. században a főnemesek fényűző kastélyokat építettek, például Fertődön.'),
  ('ercbanya', 3, 'Ércbánya', 'mine', 90, 3, 6, null, 'A bányák a hegyvidékeken nyíltak: a Felvidék ércei (arany, ezüst, réz) a középkori Magyar Királyság gazdagságának alapjai voltak.'),
  ('szenbanya', 5, 'Szénbánya', 'mine', 140, 5, 9, null, 'Az ipari forradalom fő energiaforrása a kőszén volt; a gyárak a szénmezők közelébe települtek (pl. Pécs, Tatabánya).'),
  ('gyar', 5, 'Gyár', 'factory', 180, 10, 10, null, 'Gépi nagyüzem gőzgéppel: itt jelent meg a munkásság mint új társadalmi csoport.'),
  ('vasut', 5, 'Vasútállomás', 'station', 160, 2, 8, null, 'Az első magyar vasútvonal 1846-ban nyílt Pest és Vác között.'),
  ('bank', 5, 'Bank', 'bank', 170, 1, 10, 'polgar', 'A tőke gyűjtése és hitelezése tette lehetővé a nagy beruházásokat.'),
  ('parlament', 5, 'Parlament', 'parliament', 220, 0, 8, 'uralkodo', 'A népképviselet háza; 1848-ban Magyarországon is népképviseleti országgyűlés jött létre.'),
  ('iskola', 5, 'Népiskola', 'school', 120, 2, 4, null, 'Eötvös József 1868-as népiskolai törvénye kötelezővé tette az elemi oktatást.'),
  ('eromu', 6, 'Erőmű', 'factory', 220, 6, 12, null, 'A villamosítás a 20. században alakította át a termelést és a mindennapi életet.'),
  ('korhaz', 6, 'Kórház', 'hospital', 200, 4, 6, null, 'A modern egészségügy jelentősen növelte a várható élettartamot.'),
  ('egyetem', 6, 'Egyetem', 'university', 240, 4, 8, null, 'A tudás és a kutatás központja – a jelenkor gazdaságában a legfontosabb erőforrás.')
on conflict (id) do update set era = excluded.era, name = excluded.name, kind = excluded.kind, cost = excluded.cost,
  pop = excluded.pop, income = excluded.income, role = excluded.role, info = excluded.info;

create table if not exists public.empires (
  member_id  uuid primary key references public.class_members(id) on delete cascade,
  name       text not null,
  role       text not null check (role in ('uralkodo', 'nemes', 'polgar')),
  era        int  not null default 1,
  castles    jsonb not null default '[{"name":"Első vár","level":1}]'::jsonb,
  buildings  jsonb not null default '[]'::jsonb,   -- [{"id":"vályogház","x":1,"y":2}]
  provinces  int  not null default 0,               -- Arénában szerzett tartományok (új vár helye)
  collect_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.empires enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'empires' and policyname = 'empires: tanar') then
    create policy "empires: tanar" on public.empires for select using (public.is_teacher());
  end if;
end $$;
grant select on public.empires to authenticated;
grant all on public.empires to service_role;

-- Korszakkapuk: ennyi helyes válasz (összesen) és arany kell a belépéshez
create or replace function public._era_gate(p_era int) returns json language sql immutable as $$
  select case p_era
    when 2 then json_build_object('correct', 60, 'cost', 80)
    when 3 then json_build_object('correct', 150, 'cost', 150)
    when 4 then json_build_object('correct', 300, 'cost', 250)
    when 5 then json_build_object('correct', 500, 'cost', 350)
    when 6 then json_build_object('correct', 800, 'cost', 500)
    else null end;
$$;

-- Földrajzi réteg: a mező domborzata (a vár mindig a (2,2) mezőn áll)
--   viz  = folyópart (y = 0): itt lehet csatorna, malom, kikötő
--   hegy = hegyvidék (x, y >= 3 és x + y = 8 vagy 9): csak bánya épülhet ide
--   sik  = minden más
create or replace function public._empire_terrain(p_x int, p_y int) returns text language sql immutable as $$
  select case when p_y = 0 then 'viz' when p_x >= 3 and p_y >= 3 and p_x + p_y between 8 and 9 then 'hegy' else 'sik' end;
$$;

create or replace function public._empire_json(e public.empires, a public.avatars) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'name', e.name, 'role', e.role, 'era', e.era, 'castles', e.castles, 'buildings', e.buildings,
    'provinces', e.provinces, 'collect_date', e.collect_date, 'today', public._today(),
    'coins', a.coins, 'total_correct', a.total_correct, 'hero', a.name,
    'next_gate', public._era_gate(e.era + 1),
    'pop', (select coalesce(sum(b.pop), 0) + 3 * (select coalesce(sum((c->>'level')::int), 0) from jsonb_array_elements(e.castles) c)
              from jsonb_array_elements(e.buildings) x join public.empire_buildings b on b.id = x->>'id'),
    'income', (select coalesce(sum(b.income), 0) + 2 * jsonb_array_length(e.castles)
              from jsonb_array_elements(e.buildings) x join public.empire_buildings b on b.id = x->>'id'),
    'catalog', (select json_agg(b order by b.era, b.cost) from public.empire_buildings b));
$$;

create or replace function public.empire_get(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; e public.empires%rowtype; a public.avatars%rowtype;
begin
  m := public._member_by_token(p_token);
  select * into a from public.avatars where member_id = m.id;
  if not found then return json_build_object('nohero', true); end if;
  select * into e from public.empires where member_id = m.id;
  if not found then return json_build_object('none', true, 'coins', a.coins, 'hero', a.name); end if;
  return public._empire_json(e, a);
end $$;

create or replace function public.empire_create(p_token uuid, p_name text, p_role text) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; e public.empires%rowtype; a public.avatars%rowtype;
begin
  m := public._member_by_token(p_token);
  select * into a from public.avatars where member_id = m.id;
  if not found then raise exception 'Előbb hozd létre a hősödet.'; end if;
  if p_role not in ('uralkodo', 'nemes', 'polgar') then raise exception 'Ismeretlen szerep.'; end if;
  insert into public.empires (member_id, name, role)
  values (m.id, left(coalesce(nullif(btrim(p_name), ''), a.name || ' birodalma'), 40), p_role)
  on conflict (member_id) do nothing;
  select * into e from public.empires where member_id = m.id;
  return public._empire_json(e, a);
end $$;

-- Épület építése egy szabad mezőre
create or replace function public.empire_build(p_token uuid, p_building text, p_x int, p_y int) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; e public.empires%rowtype; a public.avatars%rowtype;
  b public.empire_buildings%rowtype; sz int;
begin
  m := public._member_by_token(p_token);
  select * into e from public.empires where member_id = m.id for update;
  if not found then raise exception 'Még nincs birodalmad.'; end if;
  select * into a from public.avatars where member_id = m.id for update;
  select * into b from public.empire_buildings where id = p_building;
  if not found then raise exception 'Ismeretlen épület.'; end if;
  if b.era > e.era then raise exception 'Ez az épület egy későbbi korszakban érhető el.'; end if;
  if b.role is not null and b.role <> e.role then raise exception 'Ezt az épületet más szerep építheti.'; end if;
  sz := least(9, 5 + 2 * (jsonb_array_length(e.buildings) / 6));
  if p_x < 0 or p_y < 0 or p_x >= sz or p_y >= sz then raise exception 'Ez a mező még nem a tiéd.'; end if;
  if p_x = 2 and p_y = 2 then raise exception 'Itt áll a várad.'; end if;
  -- földrajzi feltételek
  if b.id in ('csatorna', 'malom', 'kikoto') and public._empire_terrain(p_x, p_y) <> 'viz' then
    raise exception '% csak folyóparton épülhet: víz kell hozzá.', b.name;
  end if;
  if b.kind = 'mine' and public._empire_terrain(p_x, p_y) <> 'hegy' then
    raise exception 'Bánya csak a hegyvidéken nyitható: ott van az érc és a szén.';
  end if;
  if b.kind <> 'mine' and public._empire_terrain(p_x, p_y) = 'hegy' then
    raise exception 'A hegyvidékre csak bánya épülhet.';
  end if;
  if b.id in ('gyar', 'eromu') and not exists (select 1 from jsonb_array_elements(e.buildings) x where x->>'id' = 'szenbanya') then
    raise exception 'A gyárhoz energia kell: előbb nyiss szénbányát a hegyvidéken!';
  end if;
  if exists (select 1 from jsonb_array_elements(e.buildings) x where (x->>'x')::int = p_x and (x->>'y')::int = p_y) then
    raise exception 'Ez a mező már foglalt.';
  end if;
  if a.coins < b.cost then raise exception 'Ehhez % arany kell (most % van).', b.cost, a.coins; end if;
  a.coins := a.coins - b.cost;
  perform public._save_avatar(a);
  e.buildings := e.buildings || jsonb_build_array(jsonb_build_object('id', b.id, 'x', p_x, 'y', p_y));
  update public.empires set buildings = e.buildings, updated_at = now() where member_id = m.id;
  return public._empire_json(e, a);
end $$;

-- Épület lebontása (az ár fele visszajár)
create or replace function public.empire_demolish(p_token uuid, p_x int, p_y int) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; e public.empires%rowtype; a public.avatars%rowtype; refund int;
begin
  m := public._member_by_token(p_token);
  select * into e from public.empires where member_id = m.id for update;
  if not found then raise exception 'Még nincs birodalmad.'; end if;
  select * into a from public.avatars where member_id = m.id for update;
  select coalesce(sum(b.cost) / 2, 0) into refund from jsonb_array_elements(e.buildings) x
    join public.empire_buildings b on b.id = x->>'id' where (x->>'x')::int = p_x and (x->>'y')::int = p_y;
  e.buildings := coalesce((select jsonb_agg(x) from jsonb_array_elements(e.buildings) x
                  where not ((x->>'x')::int = p_x and (x->>'y')::int = p_y)), '[]'::jsonb);
  a.coins := a.coins + refund;
  perform public._save_avatar(a);
  update public.empires set buildings = e.buildings, updated_at = now() where member_id = m.id;
  return public._empire_json(e, a);
end $$;

-- Vár fejlesztése (1–5. szint; a 4–5. szinthez legalább kora újkor kell)
create or replace function public.empire_castle(p_token uuid, p_index int) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; e public.empires%rowtype; a public.avatars%rowtype; lvl int; cost int;
begin
  m := public._member_by_token(p_token);
  select * into e from public.empires where member_id = m.id for update;
  if not found then raise exception 'Még nincs birodalmad.'; end if;
  select * into a from public.avatars where member_id = m.id for update;
  if p_index < 0 or p_index >= jsonb_array_length(e.castles) then raise exception 'Nincs ilyen vár.'; end if;
  lvl := (e.castles->p_index->>'level')::int;
  if lvl >= 5 then raise exception 'Ez a vár már a legmagasabb szinten van.'; end if;
  if lvl + 1 > e.era + 1 then raise exception 'A következő szinthez előbb lépj új korszakba.'; end if;
  if lvl + 1 >= 4 and e.era < 4 then raise exception 'Bástyás erődöt csak a kora újkortól építhetsz.'; end if;
  cost := 60 * lvl * (case when e.role = 'uralkodo' then 4 else 5 end) / 5;
  if a.coins < cost then raise exception 'A fejlesztéshez % arany kell (most % van).', cost, a.coins; end if;
  a.coins := a.coins - cost;
  perform public._save_avatar(a);
  e.castles := jsonb_set(e.castles, array[p_index::text, 'level'], to_jsonb(lvl + 1));
  update public.empires set castles = e.castles, updated_at = now() where member_id = m.id;
  return public._empire_json(e, a);
end $$;

-- Új vár alapítása: tartomány kell hozzá (Aréna-győzelem), legfeljebb 5 vár
create or replace function public.empire_new_castle(p_token uuid, p_name text) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; e public.empires%rowtype; a public.avatars%rowtype; n int;
begin
  m := public._member_by_token(p_token);
  select * into e from public.empires where member_id = m.id for update;
  if not found then raise exception 'Még nincs birodalmad.'; end if;
  select * into a from public.avatars where member_id = m.id for update;
  n := jsonb_array_length(e.castles);
  if n >= 5 then raise exception 'Legfeljebb 5 várad lehet.'; end if;
  if e.provinces < n then raise exception 'Új várhoz új tartomány kell: nyerj egy meccset az Arénában!'; end if;
  if a.coins < 150 then raise exception 'Az új vár 150 aranyba kerül (most % van).', a.coins; end if;
  a.coins := a.coins - 150;
  perform public._save_avatar(a);
  e.castles := e.castles || jsonb_build_array(jsonb_build_object('name', left(coalesce(nullif(btrim(p_name), ''), (n + 1) || '. vár'), 30), 'level', 1));
  update public.empires set castles = e.castles, updated_at = now() where member_id = m.id;
  return public._empire_json(e, a);
end $$;

-- Új korszak
create or replace function public.empire_advance(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; e public.empires%rowtype; a public.avatars%rowtype; g json;
begin
  m := public._member_by_token(p_token);
  select * into e from public.empires where member_id = m.id for update;
  if not found then raise exception 'Még nincs birodalmad.'; end if;
  select * into a from public.avatars where member_id = m.id for update;
  g := public._era_gate(e.era + 1);
  if g is null then raise exception 'Elérted az utolsó korszakot.'; end if;
  if a.total_correct < (g->>'correct')::int then
    raise exception 'Az új korszakhoz összesen % helyes válasz kell (most %). Tanulj még!', g->>'correct', a.total_correct;
  end if;
  if a.coins < (g->>'cost')::int then raise exception 'Az új korszakhoz % arany kell (most % van).', g->>'cost', a.coins; end if;
  a.coins := a.coins - (g->>'cost')::int;
  perform public._save_avatar(a);
  e.era := e.era + 1;
  update public.empires set era = e.era, updated_at = now() where member_id = m.id;
  return public._empire_json(e, a);
end $$;

-- Napi adó: az épületek bevétele naponta egyszer
create or replace function public.empire_collect(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; e public.empires%rowtype; a public.avatars%rowtype; inc int;
begin
  m := public._member_by_token(p_token);
  select * into e from public.empires where member_id = m.id for update;
  if not found then raise exception 'Még nincs birodalmad.'; end if;
  if e.collect_date = public._today() then raise exception 'A mai adót már beszedted. Holnap újra!'; end if;
  select * into a from public.avatars where member_id = m.id for update;
  select coalesce(sum(b.income), 0) + 2 * jsonb_array_length(e.castles) into inc
    from jsonb_array_elements(e.buildings) x join public.empire_buildings b on b.id = x->>'id';
  inc := least(inc, 60);
  a.coins := a.coins + inc;
  perform public._save_avatar(a);
  e.collect_date := public._today();
  update public.empires set collect_date = e.collect_date where member_id = m.id;
  return json_build_object('got', inc, 'empire', public._empire_json(e, a));
end $$;

-- Az osztály birodalmai (diák és tanár is láthatja)
create or replace function public.empire_class(p_token uuid, p_class uuid default null) returns json
language plpgsql security definer set search_path = public as $$
declare cls uuid; me uuid;
begin
  if p_token is not null then
    select class_id, id into cls, me from public._member_by_token(p_token);
  else
    if not public.is_teacher() then raise exception 'Nincs jogosultság.'; end if;
    cls := p_class;
  end if;
  return coalesce((select json_agg(r order by r.era desc, r.score desc) from (
    select cm.nickname, e.name, e.role, e.era, e.provinces, jsonb_array_length(e.buildings) as buildings,
           (select coalesce(sum((c->>'level')::int), 0) from jsonb_array_elements(e.castles) c) as castle_levels,
           jsonb_array_length(e.castles) as castles,
           e.era * 100 + jsonb_array_length(e.buildings) * 10 + e.provinces * 25 as score,
           cm.id = me as me
      from public.empires e join public.class_members cm on cm.id = e.member_id
     where cm.class_id = cls) r), '[]'::json);
end $$;

-- =====================================================================
-- ARÉNA
-- =====================================================================
create table if not exists public.arena_map (
  tile int primary key, q int not null, r int not null, name text not null
);
alter table public.arena_map enable row level security;
grant all on public.arena_map to service_role;
insert into public.arena_map (tile, q, r, name) values
  (0,2,0,'Pozsony'),(1,3,0,'Nyitra'),(2,4,0,'Selmecbánya'),(3,5,0,'Kassa'),(4,6,0,'Ungvár'),(5,7,0,'Munkács'),
  (6,1,1,'Sopron'),(7,2,1,'Győr'),(8,3,1,'Esztergom'),(9,4,1,'Eger'),(10,5,1,'Tokaj'),(11,6,1,'Szatmár'),(12,7,1,'Máramarossziget'),
  (13,0,2,'Veszprém'),(14,1,2,'Székesfehérvár'),(15,2,2,'Buda'),(16,3,2,'Pest'),(17,4,2,'Debrecen'),(18,5,2,'Nagyvárad'),(19,6,2,'Kolozsvár'),
  (20,0,3,'Zágráb'),(21,1,3,'Pécs'),(22,2,3,'Kalocsa'),(23,3,3,'Szeged'),(24,4,3,'Arad'),(25,5,3,'Gyulafehérvár'),
  (26,-1,4,'Fiume'),(27,0,4,'Mohács'),(28,1,4,'Pétervárad'),(29,2,4,'Temesvár'),(30,3,4,'Déva'),(31,4,4,'Brassó')
on conflict (tile) do update set q = excluded.q, r = excluded.r, name = excluded.name;

create table if not exists public.arenas (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.classes(id) on delete cascade,
  title       text not null,
  settings    jsonb not null,           -- {subject, cats[], eras[], level, mode, minutes, target, stake}
  state       text not null default 'lobby' check (state in ('lobby', 'running', 'end')),
  host_member uuid references public.class_members(id) on delete set null,
  started_at  timestamptz,
  ends_at     timestamptz,
  finished_at timestamptz,
  pot         int not null default 0,
  result      jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists arenas_class_idx on public.arenas (class_id, state, created_at desc);

create table if not exists public.arena_players (
  id        uuid primary key default gen_random_uuid(),
  arena_id  uuid not null references public.arenas(id) on delete cascade,
  member_id uuid not null references public.class_members(id) on delete cascade,
  nickname  text not null,
  hero      text,
  color     int not null,
  score     int not null default 0,
  stake     int not null default 0,
  correct   int not null default 0,
  wrong     int not null default 0,
  gone      boolean not null default false,   -- kilépett a váróteremből
  joined_at timestamptz not null default now(),
  unique (arena_id, member_id)
);

create table if not exists public.arena_tiles (
  arena_id uuid not null references public.arenas(id) on delete cascade,
  tile     int not null,
  owner    uuid references public.arena_players(id) on delete set null,
  primary key (arena_id, tile)
);

create table if not exists public.arena_asks (
  player_id uuid primary key references public.arena_players(id) on delete cascade,
  arena_id  uuid not null references public.arenas(id) on delete cascade,
  tile      int not null,
  question  jsonb not null,
  asked_at  timestamptz not null default now(),
  open      boolean not null default true
);

alter table public.arenas enable row level security;
alter table public.arena_players enable row level security;
alter table public.arena_tiles enable row level security;
alter table public.arena_asks enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'arenas' and policyname = 'arenas: tanar') then
    create policy "arenas: tanar" on public.arenas for select using (public.is_teacher());
  end if;
end $$;
grant select on public.arenas to authenticated;
grant all on public.arenas, public.arena_players, public.arena_tiles, public.arena_asks to service_role;

-- Kérdés készítése a beállítások szerint
create or replace function public._arena_q(s jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  cats text[] := coalesce(array(select jsonb_array_elements_text(s->'cats')), '{}');
  eras text[] := coalesce(array(select jsonb_array_elements_text(s->'eras')), '{}');
  subj text := coalesce(s->>'subject', 'mind');
  lvl  text := coalesce(s->>'level', 'vegyes');
  cat text; tries int := 0; it public.lexikon%rowtype; q text; ans text; wrong text[]; opts text[]; ci int;
  ys int[]; k int; later boolean;
begin
  if array_length(cats, 1) is null then cats := array['fogalom', 'évszám', 'személy', 'kronologia', 'topográfia']; end if;
  loop
    tries := tries + 1;
    if tries > 25 then raise exception 'Ezekkel a beállításokkal nincs elég kérdés. Válassz több témát vagy korszakot.'; end if;
    cat := cats[1 + floor(random() * array_length(cats, 1))::int];

    if cat = 'kronologia' then
      select array_agg(d.e order by d.o), array_agg(d.y order by d.o) into opts, ys from (
        select l.e, l.y, random() o from (
          select distinct on (l2.y) l2.* from public.lexikon l2
           where l2.c = 'évszám' and l2.y is not null and l2.e is not null
             and (subj = 'mind' or l2.s = subj)
             and (array_length(eras, 1) is null or l2.tk = any(eras))
             and (lvl = 'vegyes' or (lvl = 'konnyu' and l2.l = 'kozep') or (lvl = 'nehez' and l2.l = 'emelt'))
           order by l2.y, random()) l
         order by random() limit 4) d;
      if coalesce(array_length(opts, 1), 0) < 4 then continue; end if;
      later := random() < 0.4;
      q := case when later then 'Melyik történt a legkésőbb?' else 'Melyik történt a legkorábban?' end;
      ci := 0;
      for k in 2..4 loop
        if (later and ys[k] > ys[ci + 1]) or (not later and ys[k] < ys[ci + 1]) then ci := k - 1; end if;
      end loop;
      return jsonb_build_object('q', q, 'o', to_jsonb(opts), 'c', ci, 'cat', 'Kronológia');
    end if;

    select * into it from public.lexikon l
     where l.c = cat
       and (subj = 'mind' or l.s = subj)
       and (array_length(eras, 1) is null or l.tk = any(eras))
       and (lvl = 'vegyes' or (lvl = 'konnyu' and l.l = 'kozep') or (lvl = 'nehez' and l.l = 'emelt'))
       and (cat <> 'évszám' or l.e is not null)
     order by random() limit 1;
    if not found then continue; end if;

    if cat = 'évszám' then
      if random() < 0.5 then
        q := 'Mikor történt: ' || it.e || '?'; ans := it.t;
        select array_agg(t) into wrong from (select t from (select distinct on (l.t) l.t, (l.tk = it.tk) same from public.lexikon l
          where l.c = 'évszám' and l.s = it.s and l.t <> it.t) d order by same desc, random() limit 3) z;
      else
        q := 'Mi történt ekkor: ' || it.t || '?'; ans := it.e;
        select array_agg(e) into wrong from (select e from (select distinct on (l.e) l.e, (l.tk = it.tk) same from public.lexikon l
          where l.c = 'évszám' and l.s = it.s and l.e is not null and l.e <> it.e) d order by same desc, random() limit 3) z;
      end if;
    else
      q := (case cat when 'személy' then 'Kire illik a leírás? ' when 'topográfia' then 'Melyik helyre illik a leírás? '
                     else 'Melyik fogalomra illik a leírás? ' end) || left(coalesce(it.x, ''), 240);
      ans := it.t;
      select array_agg(t) into wrong from (select t from (select distinct on (l.t) l.t, (l.tk = it.tk) same from public.lexikon l
        where l.c = it.c and l.s = it.s and l.t <> it.t) d order by same desc, random() limit 3) z;
    end if;
    if coalesce(array_length(wrong, 1), 0) < 3 then continue; end if;
    select array_agg(v order by random()) into opts from unnest(wrong || ans) v;
    select i - 1 into ci from unnest(opts) with ordinality u(v, i) where v = ans limit 1;
    return jsonb_build_object('q', q, 'o', to_jsonb(opts), 'c', ci,
      'cat', case cat when 'évszám' then 'Évszám' when 'személy' then 'Személy' when 'topográfia' then 'Topográfia' else 'Fogalom' end);
  end loop;
end $$;

-- Ki hív? (diák token, vagy tanár)
create or replace function public._arena_caller(p_token uuid, p_arena uuid, out a public.arenas, out m public.class_members, out teacher boolean)
language plpgsql security definer set search_path = public as $$
begin
  select * into a from public.arenas where id = p_arena;
  if not found then raise exception 'Nincs ilyen aréna.'; end if;
  if p_token is not null then
    m := public._member_by_token(p_token);
    if m.class_id <> a.class_id then raise exception 'Ez az aréna egy másik osztályé.'; end if;
    teacher := false;
  else
    if not public.is_teacher() then raise exception 'Lépj be újra.'; end if;
    teacher := true;
  end if;
end $$;

create or replace function public._arena_join_row(a public.arenas, m public.class_members) returns void
language plpgsql security definer set search_path = public as $$
declare av public.avatars%rowtype; st int := coalesce((a.settings->>'stake')::int, 0); col int;
begin
  if exists (select 1 from public.arena_players where arena_id = a.id and member_id = m.id and not gone) then return; end if;
  select * into av from public.avatars where member_id = m.id for update;
  if st > 0 then
    if not found then raise exception 'A téthez hős kell: előbb hozd létre a hősödet.'; end if;
    if av.coins < st then raise exception 'A tét % arany, neked most % van.', st, av.coins; end if;
    av.coins := av.coins - st;
    perform public._save_avatar(av);
  end if;
  select coalesce(max(color) + 1, 0) into col from public.arena_players where arena_id = a.id;
  insert into public.arena_players (arena_id, member_id, nickname, hero, color, stake)
  values (a.id, m.id, m.nickname, av.name, col % 12, st)
  on conflict (arena_id, member_id) do update set gone = false, stake = excluded.stake, joined_at = now();
  update public.arenas set pot = pot + st where id = a.id;
end $$;

create or replace function public.arena_create(p_token uuid, p_class uuid, p_settings jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; cls uuid; s jsonb; a public.arenas%rowtype; t text;
begin
  if p_token is not null then
    m := public._member_by_token(p_token); cls := m.class_id;
  else
    if not public.is_teacher() then raise exception 'Lépj be újra.'; end if;
    cls := p_class;
    if cls is null then raise exception 'Válassz osztályt.'; end if;
  end if;
  s := jsonb_build_object(
    'subject', coalesce(p_settings->>'subject', 'tortenelem'),
    'cats', coalesce(p_settings->'cats', '[]'::jsonb),
    'eras', coalesce(p_settings->'eras', '[]'::jsonb),
    'level', coalesce(p_settings->>'level', 'vegyes'),
    'mode', case when p_settings->>'mode' = 'points' then 'points' else 'time' end,
    'minutes', greatest(2, least(45, coalesce((p_settings->>'minutes')::int, 8))),
    'target', greatest(50, least(1000, coalesce((p_settings->>'target')::int, 200))),
    'stake', greatest(0, least(50, coalesce((p_settings->>'stake')::int, 10))),
    'seconds', greatest(10, least(60, coalesce((p_settings->>'seconds')::int, 20))));
  perform public._arena_q(s);  -- van-e elég kérdés
  t := left(coalesce(nullif(btrim(p_settings->>'title'), ''), 'Aréna'), 50);
  insert into public.arenas (class_id, title, settings, host_member) values (cls, t, s, m.id) returning * into a;
  insert into public.arena_tiles (arena_id, tile) select a.id, tile from public.arena_map;
  if m.id is not null then perform public._arena_join_row(a, m); end if;
  return a.id;
end $$;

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
           a.host_member = me as host
      from public.arenas a
     where a.class_id = cls and (a.state <> 'end' or a.finished_at > now() - interval '3 days')
     order by a.created_at desc limit 20) r), '[]'::json);
end $$;

create or replace function public.arena_join(p_token uuid, p_arena uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c record;
begin
  select * into c from public._arena_caller(p_token, p_arena);
  if c.teacher then raise exception 'A tanár nem játszik, csak vezeti a meccset.'; end if;
  if (c.a).state = 'end' then raise exception 'Ez a meccs már véget ért.'; end if;
  perform 1 from public.arenas where id = p_arena for update;
  perform public._arena_join_row(c.a, c.m);
end $$;

create or replace function public.arena_leave(p_token uuid, p_arena uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c record; p public.arena_players%rowtype; av public.avatars%rowtype;
begin
  select * into c from public._arena_caller(p_token, p_arena);
  if (c.a).state <> 'lobby' then raise exception 'Elindult meccsből nem lehet kilépni.'; end if;
  select * into p from public.arena_players where arena_id = p_arena and member_id = (c.m).id and not gone;
  if not found then return; end if;
  if p.stake > 0 then
    select * into av from public.avatars where member_id = p.member_id for update;
    av.coins := av.coins + p.stake; perform public._save_avatar(av);
    update public.arenas set pot = pot - p.stake where id = p_arena;
  end if;
  update public.arena_players set gone = true, stake = 0 where id = p.id;
end $$;

-- Kezdőmezők: a térkép szélein, egymástól távol
create or replace function public.arena_start(p_token uuid, p_arena uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c record; n int; starts int[] := array[0, 31, 26, 5, 13, 12, 22, 9, 19, 6, 29, 2]; p record; i int := 0;
begin
  select * into c from public._arena_caller(p_token, p_arena);
  if not c.teacher and (c.a).host_member is distinct from (c.m).id then raise exception 'Csak a meccs létrehozója indíthatja.'; end if;
  if (c.a).state <> 'lobby' then raise exception 'A meccs már elindult.'; end if;
  select count(*) into n from public.arena_players where arena_id = p_arena and not gone;
  if n < 2 then raise exception 'Legalább 2 játékos kell.'; end if;
  for p in select id from public.arena_players where arena_id = p_arena and not gone order by joined_at loop
    i := i + 1;
    if i <= array_length(starts, 1) then
      update public.arena_tiles set owner = p.id where arena_id = p_arena and tile = starts[i];
    end if;
  end loop;
  update public.arenas set state = 'running', started_at = now(),
    ends_at = now() + make_interval(mins => case when settings->>'mode' = 'time' then (settings->>'minutes')::int else 30 end)
   where id = p_arena;
end $$;

-- Meccs vége: a győztes(ek) elviszik a teljes tétet, és új tartományt kapnak
create or replace function public._arena_finish(p_arena uuid) returns void
language plpgsql security definer set search_path = public as $$
declare a public.arenas%rowtype; top int; winners uuid[]; share int; rest int; p record; av public.avatars%rowtype; n int;
begin
  select * into a from public.arenas where id = p_arena for update;
  if a.state = 'end' then return; end if;
  select max(score) into top from public.arena_players where arena_id = a.id and not gone;
  select count(*) into n from public.arena_players where arena_id = a.id and not gone;
  if coalesce(top, 0) = 0 or n < 2 then
    -- senki sem szerzett pontot: mindenki visszakapja a tétjét
    for p in select * from public.arena_players where arena_id = a.id and stake > 0 and not gone loop
      select * into av from public.avatars where member_id = p.member_id for update;
      if found then av.coins := av.coins + p.stake; perform public._save_avatar(av); end if;
    end loop;
    update public.arenas set state = 'end', finished_at = now(),
      result = jsonb_build_object('refund', true, 'winners', '[]'::jsonb) where id = a.id;
    update public.arena_asks set open = false where arena_id = a.id;
    return;
  end if;
  select array_agg(id order by joined_at) into winners from public.arena_players where arena_id = a.id and score = top and not gone;
  share := a.pot / array_length(winners, 1);
  rest := a.pot - share * array_length(winners, 1);
  for p in select * from public.arena_players where id = any(winners) order by joined_at loop
    select * into av from public.avatars where member_id = p.member_id for update;
    if found then
      av.coins := av.coins + share + rest; rest := 0;
      av.xp := av.xp + 20;
      perform public._save_avatar(av);
    end if;
    update public.empires set provinces = least(provinces + 1, 4) where member_id = p.member_id;
  end loop;
  update public.arenas set state = 'end', finished_at = now(),
    result = jsonb_build_object('winners', (select jsonb_agg(jsonb_build_object('nickname', nickname, 'hero', hero, 'score', score))
                                             from public.arena_players where id = any(winners)),
                                'share', share, 'pot', a.pot, 'top', top)
   where id = a.id;
  update public.arena_asks set open = false where arena_id = a.id;
end $$;

create or replace function public.arena_end(p_token uuid, p_arena uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c record; p public.arena_players%rowtype; av public.avatars%rowtype;
begin
  select * into c from public._arena_caller(p_token, p_arena);
  if not c.teacher and (c.a).host_member is distinct from (c.m).id then raise exception 'Csak a meccs létrehozója zárhatja le.'; end if;
  if (c.a).state = 'lobby' then
    for p in select * from public.arena_players where arena_id = p_arena and stake > 0 and not gone loop
      select * into av from public.avatars where member_id = p.member_id for update;
      if found then av.coins := av.coins + p.stake; perform public._save_avatar(av); end if;
    end loop;
    update public.arenas set state = 'end', finished_at = now(), result = '{"cancelled":true}'::jsonb where id = p_arena;
  else
    perform public._arena_finish(p_arena);
  end if;
end $$;

create or replace function public.arena_state(p_token uuid, p_arena uuid) returns json
language plpgsql security definer set search_path = public as $$
declare c record; a public.arenas%rowtype; me public.arena_players%rowtype; ask public.arena_asks%rowtype; lim int;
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
  return json_build_object(
    'id', a.id, 'title', a.title, 'state', a.state, 'settings', a.settings, 'pot', a.pot, 'result', a.result,
    'started_at', a.started_at, 'ends_at', a.ends_at, 'now', now(), 'teacher', c.teacher,
    'host', (not c.teacher and a.host_member = (c.m).id),
    'me', case when me.id is null then null else me.id end,
    'players', coalesce((select json_agg(json_build_object('id', p.id, 'nickname', p.nickname, 'hero', p.hero, 'color', p.color,
                 'score', p.score, 'correct', p.correct, 'wrong', p.wrong,
                 'tiles', (select count(*) from public.arena_tiles t where t.arena_id = a.id and t.owner = p.id))
                 order by p.score desc, p.joined_at) from public.arena_players p where p.arena_id = a.id and not p.gone), '[]'::json),
    'tiles', (select json_agg(json_build_object('tile', m2.tile, 'q', m2.q, 'r', m2.r, 'name', m2.name, 'owner', t.owner) order by m2.tile)
                from public.arena_map m2 join public.arena_tiles t on t.tile = m2.tile and t.arena_id = a.id),
    'ask', case when ask.player_id is null then null else json_build_object(
              'tile', ask.tile, 'q', ask.question->>'q', 'o', ask.question->'o', 'cat', ask.question->>'cat',
              'left', greatest(0, lim - extract(epoch from now() - ask.asked_at))) end);
end $$;

-- Szomszédos-e két mező (hatszögrács, tengelyes koordináták)
create or replace function public._arena_adjacent(p_arena uuid, p_player uuid, p_tile int) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.arena_tiles t join public.arena_map a on a.tile = t.tile
      join public.arena_map b on b.tile = p_tile
     where t.arena_id = p_arena and t.owner = p_player
       and ((a.q - b.q, a.r - b.r) in ((1,0),(-1,0),(0,1),(0,-1),(1,-1),(-1,1))));
$$;

create or replace function public.arena_ask(p_token uuid, p_arena uuid, p_tile int) returns json
language plpgsql security definer set search_path = public as $$
declare c record; me public.arena_players%rowtype; t public.arena_tiles%rowtype; mine int; free int; q jsonb; prev public.arena_asks%rowtype;
begin
  select * into c from public._arena_caller(p_token, p_arena);
  if c.teacher then raise exception 'A tanár nem játszik.'; end if;
  perform public.arena_state(p_token, p_arena);  -- lejárt idő ellenőrzése
  if (select state from public.arenas where id = p_arena) <> 'running' then raise exception 'A meccs nem fut.'; end if;
  select * into me from public.arena_players where arena_id = p_arena and member_id = (c.m).id and not gone;
  if not found then raise exception 'Nem vagy ennek a meccsnek a játékosa.'; end if;
  select * into prev from public.arena_asks where player_id = me.id;
  if found and prev.open and now() - prev.asked_at < make_interval(secs => ((c.a).settings->>'seconds')::int + 2) then
    raise exception 'Előbb válaszolj a nyitott kérdésre.';
  end if;
  if found and not prev.open and now() - prev.asked_at < interval '2 seconds' then raise exception 'Egy pillanat…'; end if;
  select * into t from public.arena_tiles where arena_id = p_arena and tile = p_tile;
  if not found then raise exception 'Nincs ilyen mező.'; end if;
  if t.owner = me.id then raise exception 'Ez már a tiéd.'; end if;
  select count(*) into mine from public.arena_tiles where arena_id = p_arena and owner = me.id;
  select count(*) into free from public.arena_tiles where arena_id = p_arena and owner is null;
  if mine > 0 then
    if not public._arena_adjacent(p_arena, me.id, p_tile) then raise exception 'Csak a területeddel szomszédos mezőt támadhatod.'; end if;
  elsif free > 0 and t.owner is not null then
    raise exception 'Elvesztetted a területeidet: foglalj egy szabad mezőt!';
  end if;
  q := public._arena_q((c.a).settings);
  insert into public.arena_asks (player_id, arena_id, tile, question, asked_at, open)
  values (me.id, p_arena, p_tile, q, now(), true)
  on conflict (player_id) do update set tile = excluded.tile, question = excluded.question, asked_at = now(), open = true;
  return json_build_object('tile', p_tile, 'q', q->>'q', 'o', q->'o', 'cat', q->>'cat', 'left', ((c.a).settings->>'seconds')::int);
end $$;

create or replace function public.arena_answer(p_token uuid, p_arena uuid, p_choice int) returns json
language plpgsql security definer set search_path = public as $$
declare c record; me public.arena_players%rowtype; ask public.arena_asks%rowtype; t public.arena_tiles%rowtype;
  ok boolean; late boolean; gain int := 0; prev uuid; lim int;
begin
  select * into c from public._arena_caller(p_token, p_arena);
  perform 1 from public.arenas where id = p_arena for update;   -- a foglalások sorban történnek
  if (select state from public.arenas where id = p_arena) <> 'running' then raise exception 'A meccs már véget ért.'; end if;
  select * into me from public.arena_players where arena_id = p_arena and member_id = (c.m).id and not gone;
  select * into ask from public.arena_asks where player_id = me.id and open for update;
  if not found then raise exception 'Nincs nyitott kérdésed.'; end if;
  lim := ((c.a).settings->>'seconds')::int;
  late := now() - ask.asked_at > make_interval(secs => lim + 2);
  ok := not late and p_choice = (ask.question->>'c')::int;
  update public.arena_asks set open = false where player_id = me.id;
  if ok then
    select * into t from public.arena_tiles where arena_id = p_arena and tile = ask.tile for update;
    prev := t.owner;
    if prev is distinct from me.id then
      gain := case when prev is null then 10 else 15 end;
      update public.arena_tiles set owner = me.id where arena_id = p_arena and tile = ask.tile;
      if prev is not null then
        update public.arena_players set score = greatest(0, score - 5) where id = prev;
      end if;
    end if;
    update public.arena_players set score = score + gain, correct = correct + 1 where id = me.id;
  else
    update public.arena_players set wrong = wrong + 1 where id = me.id;
  end if;
  perform public.arena_state(p_token, p_arena);  -- pontcél ellenőrzése
  return json_build_object('ok', ok, 'late', late, 'correct', (ask.question->>'c')::int, 'gain', gain,
                           'stolen', ok and prev is not null and prev <> me.id);
end $$;

-- ---------- Jogosultságok ----------
revoke all on function public._era_gate(int), public._empire_terrain(int, int), public._empire_json(public.empires, public.avatars), public._arena_q(jsonb),
  public._arena_caller(uuid, uuid), public._arena_join_row(public.arenas, public.class_members),
  public._arena_finish(uuid), public._arena_adjacent(uuid, uuid, int) from public, anon, authenticated;
grant execute on function public.empire_get(uuid), public.empire_create(uuid, text, text), public.empire_build(uuid, text, int, int),
  public.empire_demolish(uuid, int, int), public.empire_castle(uuid, int), public.empire_new_castle(uuid, text),
  public.empire_advance(uuid), public.empire_collect(uuid), public.empire_class(uuid, uuid),
  public.arena_create(uuid, uuid, jsonb), public.arena_list(uuid, uuid), public.arena_join(uuid, uuid),
  public.arena_leave(uuid, uuid), public.arena_start(uuid, uuid), public.arena_end(uuid, uuid),
  public.arena_state(uuid, uuid), public.arena_ask(uuid, uuid, int), public.arena_answer(uuid, uuid, int)
  to anon, authenticated;

-- ---------- Kérdésbank feltöltése a böngészőből (a tanár első Aréna-látogatásakor magától lefut) ----------
create or replace function public.lexikon_count() returns int
language sql stable security definer set search_path = public as $$ select count(*)::int from public.lexikon $$;

create or replace function public.lexikon_import(p_rows jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_teacher() then raise exception 'Csak tanár töltheti fel a kérdésbankot.'; end if;
  insert into public.lexikon (id, s, c, l, tk, t, e, x, y)
  select id, s, c, l, tk, t, e, x, y from jsonb_to_recordset(p_rows)
    as r(id text, s text, c text, l text, tk text, t text, e text, x text, y int)
  on conflict (id) do update set s = excluded.s, c = excluded.c, l = excluded.l, tk = excluded.tk,
    t = excluded.t, e = excluded.e, x = excluded.x, y = excluded.y;
  get diagnostics n = row_count;
  return n;
end $$;
grant execute on function public.lexikon_count() to anon, authenticated;
revoke all on function public.lexikon_import(jsonb) from public, anon;
grant execute on function public.lexikon_import(jsonb) to authenticated;

-- Tanár: egy diák birodalmának megtekintése, és az osztály listája tagazonosítóval
create or replace function public.empire_view(p_member uuid) returns json
language plpgsql security definer set search_path = public as $$
declare e public.empires%rowtype; a public.avatars%rowtype;
begin
  if not public.is_teacher() then raise exception 'Nincs jogosultság.'; end if;
  select * into e from public.empires where member_id = p_member;
  if not found then raise exception 'Ennek a diáknak még nincs birodalma.'; end if;
  select * into a from public.avatars where member_id = p_member;
  return public._empire_json(e, a);
end $$;

create or replace function public.empire_class_t(p_class uuid) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Nincs jogosultság.'; end if;
  return coalesce((select json_agg(r order by r.era desc, r.score desc) from (
    select cm.id as member_id, cm.nickname, e.name, e.role, e.era, e.provinces, jsonb_array_length(e.buildings) as buildings,
           (select coalesce(max((c->>'level')::int), 1) from jsonb_array_elements(e.castles) c) as castle_max,
           (select coalesce(sum((c->>'level')::int), 0) from jsonb_array_elements(e.castles) c) as castle_levels,
           jsonb_array_length(e.castles) as castles, a.coins, a.total_correct,
           e.era * 100 + jsonb_array_length(e.buildings) * 10 + e.provinces * 25 as score
      from public.empires e join public.class_members cm on cm.id = e.member_id
      left join public.avatars a on a.member_id = e.member_id
     where cm.class_id = p_class) r), '[]'::json);
end $$;
grant execute on function public.empire_view(uuid), public.empire_class_t(uuid) to authenticated;
