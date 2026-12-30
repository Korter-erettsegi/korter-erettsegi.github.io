-- A nagy hőspróba – Az időkapuk őre
-- Szerveroldali versenymotor a meglévő lexikon (public.lexikon) rekordjaira. Nem új lexikon:
-- a kérdés szövege és a helyes válasz mindig az adott lexikai kártyából jön, a téves opciók más, ellenőrzött kártyákból.
-- A megoldókulcs (hp_q.key) csak itt, a szerveren van; a kliens kérdésenként kapja a feladatot, kulcs nélkül.
-- Az útvonal adatai: 62b_hosproba_utvonal.sql (utvonal_keretrendszer.json, 3198 ID).

-- ---------- Táblák ----------
create table if not exists public.hp_route (
  id text primary key,              -- lexikai forrásazonosító (sourceId)
  subject text not null,            -- tortenelem | foldrajz
  stage text not null,              -- időkapu / földrajzi tematika
  topic text,                       -- csarnok-téma (topicId), földrajznál üres
  level text not null,              -- kozep | emelt
  category text not null,           -- fogalom | szemely | evszam | topografia
  mode text not null default 'tanulas', -- tanulas | dokumentacio | emlekezet
  seq int not null
);
alter table public.hp_route enable row level security;
drop policy if exists "hp_route: olvas" on public.hp_route;
create policy "hp_route: olvas" on public.hp_route for select using (true);
grant select on public.hp_route to anon, authenticated;

-- tanár által kizárt kérdés (pl. hibás maszkolás) és jóváhagyott névváltozatok
create table if not exists public.hp_flag (id text primary key, disabled boolean not null default false, note text, variants text[] not null default '{}', updated_at timestamptz not null default now());
alter table public.hp_flag enable row level security;

create table if not exists public.hp_comp (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null,
  subject text not null default 'tortenelem',
  course text not null default 'kozep' check (course in ('kozep','emelt')),
  target int not null default 80 check (target in (80,90,100)),
  stages text[] not null default '{}',     -- üres = minden kapu
  qtypes text[] not null default '{}',     -- üres = minden feladatforma
  minutes int,                             -- tanórai szakasz (10/20/40) – tájékoztató
  starts_at timestamptz, ends_at timestamptz,
  max_attempts int not null default 1,
  time_mult numeric not null default 1 check (time_mult between 0.5 and 4),
  extra jsonb not null default '{}',       -- egyéni időszorzó: {member_id: 1.5}
  paused boolean not null default false,
  focus_note boolean not null default false, -- előre jelzett, egyszerű ablakváltás-számláló
  created_at timestamptz not null default now()
);
alter table public.hp_comp enable row level security;

create table if not exists public.hp_campaign (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.class_members(id) on delete cascade,
  class_id uuid,
  subject text not null,
  course text not null check (course in ('kozep','emelt')),
  target int not null check (target in (80,90,100)),
  mode text not null check (mode in ('verseny','gyakorlas')),
  scope_stage text, scope_topic text,
  comp_id uuid references public.hp_comp(id) on delete set null,
  qtypes text[] not null default '{}',
  bank_version text not null,
  time_mult numeric not null default 1,
  flawless boolean not null default true,
  status text not null default 'aktiv' check (status in ('aktiv','lezart','archiv')),
  created_at timestamptz not null default now(), closed_at timestamptz
);
create index if not exists hp_campaign_member on public.hp_campaign(member_id, subject);
alter table public.hp_campaign enable row level security;

create table if not exists public.hp_item (
  campaign_id uuid not null references public.hp_campaign(id) on delete cascade,
  source_id text not null,
  stage text not null, topic text, category text not null,
  block_no int,                    -- null = emlékezeti rekord (nem verseny)
  ord int not null,
  memorial boolean not null default false,
  first_correct boolean, first_at timestamptz,
  fixed boolean not null default false,
  primary key (campaign_id, source_id)
);
create index if not exists hp_item_block on public.hp_item(campaign_id, stage, block_no);
alter table public.hp_item enable row level security;

create table if not exists public.hp_block (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.hp_campaign(id) on delete cascade,
  stage text not null, block_no int not null, attempt_no int not null,
  total int not null, need int not null,
  lives_init int, lives int,
  correct int not null default 0, answered int not null default 0,
  valid100 boolean not null default true,
  net_retries int not null default 0, focus_lost int not null default 0,
  status text not null default 'fut' check (status in ('fut','teljesitett','sikertelen','megszakadt')),
  started_at timestamptz not null default now(), finished_at timestamptz
);
create index if not exists hp_block_c on public.hp_block(campaign_id, stage, block_no);
alter table public.hp_block enable row level security;

create table if not exists public.hp_q (
  id uuid primary key default gen_random_uuid(),   -- egyszer használható kérdésazonosító
  campaign_id uuid not null references public.hp_campaign(id) on delete cascade,
  block_id uuid references public.hp_block(id) on delete cascade,
  member_id uuid not null,
  source_id text not null,
  kind text not null check (kind in ('blokk','javito')),
  qtype text not null, variant text not null,
  payload jsonb not null, key jsonb not null,       -- key: CSAK szerveroldalon
  served_at timestamptz not null default now(), deadline_at timestamptz,
  answered_at timestamptz, given jsonb, correct boolean,
  status text not null default 'nyitott' check (status in ('nyitott','valaszolt','lejart','halozat'))
);
create index if not exists hp_q_block on public.hp_q(block_id, status);
create index if not exists hp_q_campaign on public.hp_q(campaign_id, kind);
alter table public.hp_q enable row level security;

create table if not exists public.hp_award (
  member_id uuid not null references public.class_members(id) on delete cascade,
  subject text not null, course text not null, level int not null,
  campaign_id uuid, awarded_at timestamptz not null default now(),
  primary key (member_id, subject, course, level)
);
alter table public.hp_award enable row level security;
-- Az összes hp_* táblán RLS van, policy nélkül: diák csak a lenti security definer függvényeken át ér hozzájuk.

-- ---------- Segédfüggvények ----------
create or replace function public._hp_norm(p text) returns text language sql immutable as $$
  select trim(regexp_replace(regexp_replace(lower(translate(coalesce(p, ''),
    'áéíóöőúüűÁÉÍÓÖŐÚÜŰàâäçèêëîïôùûÀÂÄÇÈÊËÎÏÔÙÛñÑãõ', 'aeiooouuuaeiooouuuaaaceeeiiouuaaaceeeiiouunnao')),
    '[^a-z0-9 ]', ' ', 'g'), '\s+', ' ', 'g'));
$$;

-- a kártya saját nevét/fogalmát kitakarja a leírásból (toldalékos alakkal együtt)
create or replace function public._hp_mask(p_x text, p_t text) returns text language plpgsql immutable as $$
declare w text; st text; r text := coalesce(p_x, '');
begin
  for w in select x from regexp_split_to_table(coalesce(p_t, ''), '[\s,;:()/–—\-]+') x loop
    w := regexp_replace(w, '[.!?"„”]', '', 'g');
    continue when char_length(w) < 3 or w ~ '^[IVXLC]+$' or w ~ '^[0-9]+$' or lower(w) in ('kr', 'és', 'the', 'von', 'van', 'der', 'des', 'del', 'de', 'la', 'le', 'a', 'az');
    st := case when char_length(w) >= 6 then left(w, char_length(w) - 1) else w end;
    st := regexp_replace(st, '([.*+?^${}()|\[\]\\])', '\\\1', 'g');
    r := regexp_replace(r, '\m' || st || '\w*', '…', 'gi');
  end loop;
  return r;
end $$;

-- első mondat (a „Kr. e.” típusú rövidítéseknél nem vág)
create or replace function public._hp_first(p text, p_max int default 170) returns text language sql immutable as $$
  select case when char_length(s) > p_max then left(s, p_max - 1) || '…' else s end
  from (select coalesce(substring(p from '^(.*?[[:lower:]]{3}[.!?])(\s|$)'), p) s) z;
$$;
create or replace function public._hp_lead(p text) returns text language sql immutable as $$
  select case when char_length(p) <= 260 then p
    else coalesce(substring(left(p, 260) from '^(.*[[:lower:]]{3}[.!?])(\s|$)'), public._hp_first(p, 260)) end;
$$;

create or replace function public._hp_year(p text) returns int language sql immutable as $$
  select case when substring(p from '([0-9]{1,4})') is null then null
    when p ~* '^\s*kr\.?\s*e\.' then -substring(p from '([0-9]{1,4})')::int
    else substring(p from '([0-9]{1,4})')::int end;
$$;

create or replace function public._hp_bank() returns text language sql stable as $$
  select 'hp1-' || left(md5(string_agg(id || '|' || t || '|' || coalesce(e, '') || '|' || x, '#' order by id)), 10) from public.lexikon;
$$;

create or replace function public._hp_is_memorial(p text) returns boolean language sql stable as $$
  select exists (select 1 from public.hp_route where id = p and mode = 'emlekezet') or exists (select 1 from public.lex_memorial where id = p);
$$;

-- ---------- Kérdés összeállítása egy lexikai kártyából ----------
-- p_hint: változatválasztó (sorszám + próbálkozás), p_allowed: tanár által engedett feladatformák
create or replace function public._hp_make(p_src text, p_hint int, p_mult numeric, p_allowed text[]) returns jsonb
language plpgsql volatile set search_path to 'public' as $$
declare L public.lexikon%rowtype; cands text[]; f text[]; qt text; opts text[]; corr text; arr text[]; pos int; sec int;
  prompt text; pl jsonb; k jsonb; st text; o record; items jsonb := '[]'; ord jsonb; cat text; acc text[];
begin
  select * into L from public.lexikon where id = p_src;
  if not found then raise exception 'Hiányzó lexikai rekord: %', p_src; end if;
  cat := L.c;
  cands := case cat when 'fogalom' then array['def2term','term2def'] when 'személy' then array['bio2person','person2role']
                    when 'évszám' then array['year2event','event2year','order'] else array['desc2place'] end;
  if cat in ('fogalom','topográfia') and array_length(regexp_split_to_array(trim(L.t), '\s+'), 1) <= 3 and char_length(L.t) <= 32 and L.t !~ '[0-9]' then
    cands := cands || 'input'::text;
  end if;
  if coalesce(array_length(p_allowed, 1), 0) > 0 then
    select array_agg(x) into f from unnest(cands) x where x = any(p_allowed);
    if f is not null then cands := f; end if;
  end if;
  qt := cands[1 + (abs(p_hint) % array_length(cands, 1))];

  if qt = 'order' then
    select stage into st from public.hp_route where id = p_src;
    select jsonb_agg(jsonb_build_object('id', id, 'text', e, 'y', y) order by random()) into items from (
      select id, e, y from (select L.id id, L.e e, public._hp_year(L.t) y
        union all (select x.id, x.e, public._hp_year(x.t) from public.lexikon x join public.hp_route r on r.id = x.id
          where x.c = 'évszám' and x.id <> L.id and r.stage = st and public._hp_year(x.t) is not null
            and public._hp_year(x.t) <> coalesce(public._hp_year(L.t), -99999) and x.e is not null
          order by random() limit 8)) z) zz;
    -- különböző évszámú 4 tétel kell; ha nincs meg, évszám→esemény kérdés lesz
    select jsonb_agg(v order by random()) into items from (
      select distinct on ((v->>'y')::int) v from jsonb_array_elements(items) v where v->>'y' is not null
      order by (v->>'y')::int, (v->>'id' = L.id) desc) d;
    if public._hp_year(L.t) is null or jsonb_array_length(coalesce(items, '[]')) < 4 then qt := 'year2event';
    else
      select jsonb_agg(v) into items from (select v from jsonb_array_elements(items) v order by (v->>'id' = L.id) desc, random() limit 4) q;
      select jsonb_agg(v order by random()) into items from jsonb_array_elements(items) v;
      select jsonb_agg(i - 1 order by (v->>'y')::int) into ord from jsonb_array_elements(items) with ordinality t(v, i);
      pl := jsonb_build_object('prompt', 'Állítsd időrendbe az eseményeket, a legkorábbival kezdve!',
        'order', (select jsonb_agg(v->>'text' order by i) from jsonb_array_elements(items) with ordinality t(v, i)));
      k := jsonb_build_object('order', ord, 'years', (select jsonb_agg(v->>'y' order by (v->>'y')::int) from jsonb_array_elements(items) v));
      sec := 35;
    end if;
  end if;

  if qt in ('def2term', 'bio2person', 'desc2place', 'event2year') then
    corr := L.t;
    select array_agg(t) into opts from (
      select t from (select distinct on (lower(x.t)) x.t, x.tk, x.e from public.lexikon x
        where x.s = L.s and x.c = L.c and x.id <> L.id and lower(x.t) <> lower(L.t)
          and position(lower(x.t) in lower(L.t)) = 0 and position(lower(L.t) in lower(x.t)) = 0
          and split_part(lower(x.t), '-', 1) <> split_part(lower(L.t), '-', 1)
        order by lower(x.t), random()) d
      order by (d.tk = L.tk) desc, random() limit 3) z;
    prompt := case qt
      when 'def2term' then 'Melyik fogalomra illik a meghatározás? ' || public._hp_mask(public._hp_lead(L.x), L.t)
      when 'bio2person' then 'Kire illik a rövid életút? ' || public._hp_mask(public._hp_lead(L.x), L.t)
      when 'desc2place' then 'Melyik helyszínre illik a leírás? ' || public._hp_mask(public._hp_lead(L.x), L.t)
      else 'Mikor történt: ' || coalesce(L.e, L.t) || '?' end;
    sec := case qt when 'def2term' then (case when char_length(public._hp_lead(L.x)) > 180 then 18 else 15 end) when 'bio2person' then 20 when 'desc2place' then 22 else 18 end;
  elsif qt = 'year2event' then
    corr := L.e;
    select array_agg(e) into opts from (select e from (select distinct on (lower(x.e)) x.e, x.tk from public.lexikon x
      where x.s = L.s and x.c = 'évszám' and x.id <> L.id and x.e is not null and lower(x.e) <> lower(L.e) and x.t <> L.t order by lower(x.e), random()) d
      order by (d.tk = L.tk) desc, random() limit 3) z;
    prompt := 'Melyik esemény köthető ehhez az időponthoz: ' || L.t || '?';
    sec := 18;
  elsif qt in ('term2def', 'person2role') then
    corr := public._hp_mask(public._hp_first(L.x), L.t);
    select array_agg(public._hp_mask(public._hp_first(x), t)) into opts from (
      select t, x from (select distinct on (lower(x.t)) x.t, x.x, x.tk from public.lexikon x
        where x.s = L.s and x.c = L.c and x.id <> L.id and lower(x.t) <> lower(L.t)
          and position(lower(x.t) in lower(L.t)) = 0 and position(lower(L.t) in lower(x.t)) = 0
          and split_part(lower(x.t), '-', 1) <> split_part(lower(L.t), '-', 1)
        order by lower(x.t), random()) d
      order by (d.tk = L.tk) desc, random() limit 3) z;
    prompt := case qt when 'term2def' then 'Mit jelent: ' || L.t || '?' else 'Mi volt a szerepe: ' || L.t || '?' end;
    sec := case qt when 'term2def' then 18 else 20 end;
  elsif qt = 'input' then
    acc := array[public._hp_norm(L.t), public._hp_norm(regexp_replace(L.t, '\s*\(.*\)', ''))]
      || coalesce((select array_agg(public._hp_norm(v)) from public.hp_flag f, unnest(f.variants) v where f.id = L.id), '{}');
    pl := jsonb_build_object('prompt', (case cat when 'topográfia' then 'Írd be a helyszín nevét! ' else 'Írd be a fogalmat! ' end)
      || public._hp_mask(public._hp_lead(L.x), L.t), 'input', true);
    k := jsonb_build_object('accept', to_jsonb(acc), 'show', L.t);
    sec := 30;
  end if;

  if corr is not null then
    arr := array[corr] || coalesce(opts, '{}');
    select array_agg(v order by random()) into arr from unnest(arr) v;
    pos := array_position(arr, corr) - 1;
    pl := jsonb_build_object('prompt', prompt, 'options', to_jsonb(arr));
    k := jsonb_build_object('i', pos, 'show', corr);
  end if;
  sec := ceil(sec * coalesce(p_mult, 1));
  return jsonb_build_object('qtype', qt, 'variant', qt || ':' || left(md5(pl::text), 8), 'sec', sec,
    'payload', pl || jsonb_build_object('qtype', qt, 'cat', cat, 'sec', sec), 'key', k);
end $$;

create or replace function public._hp_check(p_key jsonb, p_ans jsonb) returns boolean language sql immutable as $$
  select case
    when p_key ? 'i' then (p_ans->>'i') is not null and (p_ans->>'i') ~ '^[0-9]+$' and (p_ans->>'i')::int = (p_key->>'i')::int
    when p_key ? 'order' then coalesce(p_ans->'order' = p_key->'order', false)
    when p_key ? 'accept' then char_length(public._hp_norm(p_ans->>'text')) > 0 and p_key->'accept' ? public._hp_norm(p_ans->>'text')
    else false end;
$$;

-- ---------- Kampány indítása ----------
create or replace function public.hp_start(p_token uuid, p_subject text, p_course text, p_target int, p_mode text,
  p_stage text default null, p_topic text default null, p_comp uuid default null) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype; c public.hp_comp%rowtype; cid uuid; mult numeric := 1; qtypes text[] := '{}'; n int;
begin
  m := public._member_by_token(p_token);
  if p_subject not in ('tortenelem','foldrajz') or p_course not in ('kozep','emelt') or p_target not in (80,90,100) or p_mode not in ('verseny','gyakorlas') then
    raise exception 'Hibás beállítás.'; end if;
  if p_comp is not null then
    select * into c from public.hp_comp where id = p_comp and class_id = m.class_id;
    if not found then raise exception 'Ez a verseny nem a te osztályodé.'; end if;
    if c.paused then raise exception 'A verseny szünetel – várd meg a tanár indítását.'; end if;
    if (c.starts_at is not null and now() < c.starts_at) or (c.ends_at is not null and now() > c.ends_at) then raise exception 'A verseny most nincs nyitva.'; end if;
    select count(*) into n from public.hp_campaign where comp_id = c.id and member_id = m.id;
    if n >= c.max_attempts then raise exception 'Elfogyott a próbálkozásod ebben a versenyben.'; end if;
    p_subject := c.subject; p_course := c.course; p_target := c.target; p_mode := 'verseny'; p_topic := null;
    p_stage := case when cardinality(c.stages) = 1 then c.stages[1] else null end;
    mult := c.time_mult * coalesce((c.extra->>m.id::text)::numeric, 1); qtypes := c.qtypes;
  end if;
  -- ugyanarra a beállításra a korábbi aktív kísérlet archiválódik (az eredménye megmarad)
  update public.hp_campaign set status = 'archiv', closed_at = now()
   where member_id = m.id and subject = p_subject and course = p_course and target = p_target and mode = p_mode
     and status = 'aktiv' and comp_id is not distinct from p_comp and scope_stage is not distinct from p_stage and scope_topic is not distinct from p_topic;
  insert into public.hp_campaign (member_id, class_id, subject, course, target, mode, scope_stage, scope_topic, comp_id, qtypes, bank_version, time_mult)
  values (m.id, m.class_id, p_subject, p_course, p_target, p_mode, p_stage, p_topic, p_comp, qtypes, public._hp_bank(), mult) returning id into cid;

  with src as (
    select r.*, public._hp_is_memorial(r.id) mem from public.hp_route r
    where r.subject = p_subject and (p_course = 'emelt' or r.level = 'kozep')
      and (p_stage is null or r.stage = p_stage) and (p_topic is null or r.topic = p_topic)
      and (c.id is null or cardinality(c.stages) = 0 or r.stage = any(c.stages))
      and r.id in (select id from public.lexikon)
      and not exists (select 1 from public.hp_flag f where f.id = r.id and f.disabled)),
  ranked as (
    select s.*, row_number() over (partition by stage, coalesce(topic, ''), category order by seq) k from src s where not mem),
  numbered as (
    select r.*, row_number() over (partition by stage order by coalesce(topic, ''), k, category, seq) - 1 rn from ranked r)
  insert into public.hp_item (campaign_id, source_id, stage, topic, category, block_no, ord, memorial)
  select cid, id, stage, topic, category, rn / 10, rn, false from numbered
  union all select cid, id, stage, topic, category, null, seq, true from src where mem;
  return public._hp_overview(m.id, cid);
end $$;

-- ---------- Áttekintés ----------
create or replace function public._hp_overview(p_member uuid, p_campaign uuid) returns json
language sql stable security definer set search_path to 'public' as $$
  select json_build_object(
    'campaign', (select row_to_json(c) from (select id, subject, course, target, mode, scope_stage, scope_topic, comp_id, bank_version, time_mult, flawless, status, created_at, qtypes
                   from public.hp_campaign where id = p_campaign) c),
    'stages', (select json_agg(s order by s.first_ord) from (
       select i.stage, min(i.ord) first_ord,
         count(*) filter (where not i.memorial) items,
         count(*) filter (where i.memorial) memorial,
         count(*) filter (where i.memorial and exists (select 1 from public.lex_state ls where ls.member_id = p_member and ls.item_id = i.source_id and ls.stage >= 1)) memorial_done,
         count(*) filter (where not i.memorial and i.first_at is not null) covered,
         count(*) filter (where not i.memorial and i.first_correct) correct,
         count(*) filter (where i.first_correct = false and not i.fixed) to_fix,
         (select json_agg(b order by b.no) from (
            select ii.block_no no, count(*) total, (count(*) * c2.target + 99) / 100 need,
              array_agg(distinct ii.topic) filter (where ii.topic is not null) topics,
              (select count(*) from public.hp_block hb where hb.campaign_id = p_campaign and hb.stage = i.stage and hb.block_no = ii.block_no) attempts,
              (select hb.status from public.hp_block hb where hb.campaign_id = p_campaign and hb.stage = i.stage and hb.block_no = ii.block_no
                 order by (hb.status = 'teljesitett') desc, (hb.status = 'fut') desc, hb.started_at desc limit 1) status,
              (select max(hb.correct) from public.hp_block hb where hb.campaign_id = p_campaign and hb.stage = i.stage and hb.block_no = ii.block_no) best
            from public.hp_item ii, public.hp_campaign c2 where c2.id = p_campaign and ii.campaign_id = p_campaign and ii.stage = i.stage and not ii.memorial
            group by ii.block_no, c2.target) b) blocks
       from public.hp_item i where i.campaign_id = p_campaign group by i.stage) s),
    'memorial_ids', (select json_agg(source_id order by ord) from public.hp_item where campaign_id = p_campaign and memorial),
    'open_block', (select id from public.hp_block where campaign_id = p_campaign and status = 'fut' order by started_at desc limit 1)
  );
$$;

create or replace function public.hp_overview(p_token uuid, p_subject text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return json_build_object(
    'campaigns', coalesce((select json_agg(json_build_object('id', id, 'course', course, 'target', target, 'mode', mode, 'stage', scope_stage, 'topic', scope_topic,
        'comp', comp_id, 'status', status, 'created', created_at, 'flawless', flawless,
        'covered', (select count(*) filter (where first_at is not null) from public.hp_item where campaign_id = c.id and not memorial),
        'items', (select count(*) from public.hp_item where campaign_id = c.id and not memorial),
        'correct', (select count(*) filter (where first_correct) from public.hp_item where campaign_id = c.id and not memorial)) order by created_at desc)
      from public.hp_campaign c where member_id = m.id and subject = p_subject and status <> 'archiv'), '[]'),
    'awards', coalesce((select json_agg(json_build_object('course', course, 'level', level, 'at', awarded_at)) from public.hp_award where member_id = m.id and subject = p_subject), '[]'),
    'comps', coalesce((select json_agg(json_build_object('id', id, 'title', title, 'course', course, 'target', target, 'stages', stages, 'minutes', minutes,
        'starts_at', starts_at, 'ends_at', ends_at, 'paused', paused, 'focus_note', focus_note, 'max_attempts', max_attempts,
        'used', (select count(*) from public.hp_campaign x where x.comp_id = hc.id and x.member_id = m.id),
        'mult', time_mult * coalesce((extra->>m.id::text)::numeric, 1)))
      from public.hp_comp hc where class_id = m.class_id and subject = p_subject and (ends_at is null or ends_at > now() - interval '1 day')), '[]'),
    'member', m.id);
end $$;

create or replace function public.hp_campaign_get(p_token uuid, p_campaign uuid) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  if not exists (select 1 from public.hp_campaign where id = p_campaign and member_id = m.id) then raise exception 'Nincs ilyen próba.'; end if;
  return public._hp_overview(m.id, p_campaign);
end $$;

-- ---------- Blokk indítása / folytatása ----------
create or replace function public.hp_block_start(p_token uuid, p_campaign uuid, p_stage text, p_block int) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype; c public.hp_campaign%rowtype; b public.hp_block%rowtype; tot int; comp public.hp_comp%rowtype;
begin
  m := public._member_by_token(p_token);
  select * into c from public.hp_campaign where id = p_campaign and member_id = m.id for update;
  if not found or c.status <> 'aktiv' then raise exception 'Ez a próba már nem aktív.'; end if;
  if c.comp_id is not null then
    select * into comp from public.hp_comp where id = c.comp_id;
    if comp.paused then raise exception 'A verseny szünetel – a tanár indítja a következő szakaszt.'; end if;
    if comp.ends_at is not null and now() > comp.ends_at then raise exception 'A verseny ideje lejárt.'; end if;
  end if;
  select * into b from public.hp_block where campaign_id = p_campaign and status = 'fut' order by started_at desc limit 1;
  if found then
    if b.stage = p_stage and b.block_no = p_block then return json_build_object('block', b.id, 'resumed', true); end if;
    return json_build_object('busy', b.id, 'stage', b.stage, 'block_no', b.block_no);
  end if;
  if exists (select 1 from public.hp_block where campaign_id = p_campaign and stage = p_stage and block_no = p_block and status = 'teljesitett') and c.mode = 'verseny' then
    raise exception 'Ezt a szakaszt már teljesítetted ebben a próbában.'; end if;
  select count(*) into tot from public.hp_item where campaign_id = p_campaign and stage = p_stage and block_no = p_block and not memorial;
  if tot = 0 then raise exception 'Nincs ilyen szakasz.'; end if;
  insert into public.hp_block (campaign_id, stage, block_no, attempt_no, total, need, lives_init, lives)
  values (p_campaign, p_stage, p_block,
    1 + (select count(*) from public.hp_block where campaign_id = p_campaign and stage = p_stage and block_no = p_block),
    tot, (tot * c.target + 99) / 100,
    case when c.mode = 'gyakorlas' then null when c.target = 80 then 3 else 2 end,
    case when c.mode = 'gyakorlas' then null when c.target = 80 then 3 else 2 end)
  returning * into b;
  return json_build_object('block', b.id, 'resumed', false);
end $$;

create or replace function public.hp_block_quit(p_token uuid, p_block uuid) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  update public.hp_block b set status = 'megszakadt', finished_at = now()
   from public.hp_campaign c where b.id = p_block and c.id = b.campaign_id and c.member_id = m.id and b.status = 'fut';
  update public.hp_q set status = 'lejart', answered_at = now(), correct = false where block_id = p_block and status = 'nyitott';
  return json_build_object('ok', true);
end $$;

-- pontozás egy kérdés lezárásakor (helyes / hibás / lejárt)
create or replace function public._hp_settle(p_q uuid, p_ok boolean, p_status text, p_given jsonb) returns public.hp_block
language plpgsql security definer set search_path to 'public' as $$
declare q public.hp_q%rowtype; b public.hp_block%rowtype; c public.hp_campaign%rowtype;
begin
  update public.hp_q set status = p_status, correct = p_ok, given = p_given, answered_at = now() where id = p_q returning * into q;
  select * into c from public.hp_campaign where id = q.campaign_id;
  update public.hp_item set first_correct = p_ok, first_at = now() where campaign_id = q.campaign_id and source_id = q.source_id and first_at is null;
  if q.kind = 'javito' then
    if p_ok then update public.hp_item set fixed = true where campaign_id = q.campaign_id and source_id = q.source_id; end if;
    return null;
  end if;
  select * into b from public.hp_block where id = q.block_id for update;
  b.answered := b.answered + 1;
  if p_ok then b.correct := b.correct + 1;
  elsif c.mode = 'verseny' then
    b.lives := b.lives - 1;
    if c.target = 100 then b.valid100 := false; update public.hp_campaign set flawless = false where id = c.id; end if;
  end if;
  if c.mode = 'verseny' and b.lives <= 0 then b.status := 'megszakadt'; b.finished_at := now();
  elsif b.answered >= b.total then
    b.status := case when b.correct >= b.need and (c.mode = 'gyakorlas' or b.lives > 0) then 'teljesitett' else 'sikertelen' end;
    b.finished_at := now();
  end if;
  update public.hp_block set answered = b.answered, correct = b.correct, lives = b.lives, valid100 = b.valid100, status = b.status, finished_at = b.finished_at where id = b.id;
  return b;
end $$;

create or replace function public._hp_block_json(b public.hp_block) returns json language sql stable as $$
  select json_build_object('id', b.id, 'stage', b.stage, 'block_no', b.block_no, 'attempt', b.attempt_no, 'total', b.total, 'need', b.need,
    'lives', b.lives, 'lives_init', b.lives_init, 'correct', b.correct, 'answered', b.answered, 'valid100', b.valid100, 'status', b.status);
$$;

-- következő kérdés: mindig egy, kulcs nélkül; frissítéskor ugyanazt adja vissza a megmaradt idővel
create or replace function public.hp_next(p_token uuid, p_block uuid) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype; b public.hp_block%rowtype; c public.hp_campaign%rowtype; q public.hp_q%rowtype; it public.hp_item%rowtype; g jsonb; hint int;
begin
  m := public._member_by_token(p_token);
  select b2.* into b from public.hp_block b2 join public.hp_campaign c2 on c2.id = b2.campaign_id where b2.id = p_block and c2.member_id = m.id for update of b2;
  if not found then raise exception 'Nincs ilyen szakasz.'; end if;
  select * into c from public.hp_campaign where id = b.campaign_id;
  loop
    if b.status <> 'fut' then return json_build_object('done', true, 'block', public._hp_block_json(b)); end if;
    select * into q from public.hp_q where block_id = b.id and status = 'nyitott' limit 1;
    exit when not found;
    if q.deadline_at is not null and now() > q.deadline_at + interval '3 seconds' then
      b := public._hp_settle(q.id, false, 'lejart', null);   -- frissítés/visszalépés nem állítja vissza a lejáratot
    else
      return json_build_object('q', q.id, 'payload', q.payload, 'source', q.source_id,
        'remaining_ms', case when q.deadline_at is null then null else greatest(0, floor(extract(epoch from (q.deadline_at - now())) * 1000)) end,
        'block', public._hp_block_json(b));
    end if;
  end loop;
  select i.* into it from public.hp_item i where i.campaign_id = b.campaign_id and i.stage = b.stage and i.block_no = b.block_no and not i.memorial
    and not exists (select 1 from public.hp_q x where x.block_id = b.id and x.source_id = i.source_id and x.status in ('valaszolt','lejart'))
    order by i.ord limit 1;
  if not found then
    update public.hp_block set status = case when correct >= need and (c.mode = 'gyakorlas' or lives > 0) then 'teljesitett' else 'sikertelen' end, finished_at = now()
      where id = b.id returning * into b;
    return json_build_object('done', true, 'block', public._hp_block_json(b));
  end if;
  hint := it.ord + b.attempt_no + (select count(*) from public.hp_q x where x.campaign_id = b.campaign_id and x.source_id = it.source_id)::int;
  g := public._hp_make(it.source_id, hint, c.time_mult, c.qtypes);
  insert into public.hp_q (campaign_id, block_id, member_id, source_id, kind, qtype, variant, payload, key, deadline_at)
  values (b.campaign_id, b.id, m.id, it.source_id, 'blokk', g->>'qtype', g->>'variant', g->'payload', g->'key',
          case when c.mode = 'verseny' then now() + make_interval(secs => (g->>'sec')::int) end)
  returning * into q;
  return json_build_object('q', q.id, 'payload', q.payload, 'source', q.source_id,
    'remaining_ms', case when q.deadline_at is null then null else (g->>'sec')::int * 1000 end, 'block', public._hp_block_json(b));
end $$;

-- válasz: idempotens; a második beküldés a tárolt eredményt adja vissza, nem számol újra
create or replace function public.hp_answer(p_token uuid, p_q uuid, p_answer jsonb) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype; q public.hp_q%rowtype; c public.hp_campaign%rowtype; b public.hp_block%rowtype; ok boolean; late boolean; L public.lexikon%rowtype; reveal boolean; rep boolean;
begin
  m := public._member_by_token(p_token);
  select * into q from public.hp_q where id = p_q and member_id = m.id for update;
  if not found then raise exception 'Ismeretlen kérdés.'; end if;
  select * into c from public.hp_campaign where id = q.campaign_id;
  rep := q.status <> 'nyitott';
  if q.status = 'nyitott' then
    late := q.deadline_at is not null and now() > q.deadline_at + interval '3 seconds';
    ok := not late and public._hp_check(q.key, p_answer);
    b := public._hp_settle(q.id, ok, case when late then 'lejart' else 'valaszolt' end, p_answer);
    select * into q from public.hp_q where id = p_q;
  elsif q.block_id is not null then
    select * into b from public.hp_block where id = q.block_id;
  end if;
  -- versenyben a magyarázat csak a szakasz végén jár; gyakorlásban és javításnál azonnal
  reveal := c.mode = 'gyakorlas' or q.kind = 'javito';
  if reveal then select * into L from public.lexikon where id = q.source_id; end if;
  return json_build_object('correct', q.correct, 'status', q.status, 'repeat', rep,
    'block', case when b.id is null then null else public._hp_block_json(b) end,
    'show', case when reveal then q.key->'show' end, 'years', case when reveal then q.key->'years' end,
    'explain', case when reveal then json_build_object('t', L.t, 'e', L.e, 'x', L.x) end);
end $$;

-- hálózati hiba: nem veszít életet, a tétel új változatban újra jön (szakaszonként legfeljebb 3, naplózva)
create or replace function public.hp_net(p_token uuid, p_q uuid) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype; q public.hp_q%rowtype; n int;
begin
  m := public._member_by_token(p_token);
  select * into q from public.hp_q where id = p_q and member_id = m.id for update;
  if not found or q.status <> 'nyitott' then return json_build_object('ok', false); end if;
  if q.block_id is not null then
    select net_retries into n from public.hp_block where id = q.block_id;
    if n >= 3 then return json_build_object('ok', false, 'reason', 'Ebben a szakaszban már háromszor kértél új kérdést hálózati hiba miatt.'); end if;
    update public.hp_block set net_retries = net_retries + 1 where id = q.block_id;
  end if;
  update public.hp_q set status = 'halozat', answered_at = now() where id = q.id;
  return json_build_object('ok', true);
end $$;

create or replace function public.hp_focus(p_token uuid, p_block uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  update public.hp_block b set focus_lost = focus_lost + 1 from public.hp_campaign c, public.hp_comp k
   where b.id = p_block and c.id = b.campaign_id and c.member_id = m.id and k.id = c.comp_id and k.focus_note and b.status = 'fut';
end $$;

-- szakasz vége: a teljes megoldás csak lezárt szakaszra
create or replace function public.hp_block_result(p_token uuid, p_block uuid) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype; b public.hp_block%rowtype;
begin
  m := public._member_by_token(p_token);
  select b2.* into b from public.hp_block b2 join public.hp_campaign c on c.id = b2.campaign_id where b2.id = p_block and c.member_id = m.id;
  if not found then raise exception 'Nincs ilyen szakasz.'; end if;
  if b.status = 'fut' then raise exception 'A szakasz még fut – a megoldások a végén láthatók.'; end if;
  return json_build_object('block', public._hp_block_json(b), 'rows', coalesce((select json_agg(json_build_object(
      'source', q.source_id, 'prompt', q.payload->>'prompt', 'qtype', q.qtype, 'status', q.status, 'correct', q.correct,
      'given', q.given, 'options', q.payload->'options', 'order', q.payload->'order', 'show', q.key->'show', 'key', q.key - 'accept',
      't', l.t, 'e', l.e, 'x', l.x) order by q.served_at)
    from public.hp_q q join public.lexikon l on l.id = q.source_id where q.block_id = b.id and q.status <> 'halozat'), '[]'));
end $$;

-- javító gyakorlás: az első próbán hibázott tételek, időkorlát nélkül; az eredeti versenyeredmény nem változik
create or replace function public.hp_fix_next(p_token uuid, p_campaign uuid) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype; c public.hp_campaign%rowtype; it public.hp_item%rowtype; q public.hp_q%rowtype; g jsonb; left_n int;
begin
  m := public._member_by_token(p_token);
  select * into c from public.hp_campaign where id = p_campaign and member_id = m.id;
  if not found then raise exception 'Nincs ilyen próba.'; end if;
  select * into q from public.hp_q where campaign_id = c.id and kind = 'javito' and status = 'nyitott' limit 1;
  select count(*) into left_n from public.hp_item where campaign_id = c.id and first_correct = false and not fixed;
  if q.id is not null then return json_build_object('q', q.id, 'payload', q.payload, 'source', q.source_id, 'left', left_n); end if;
  select * into it from public.hp_item where campaign_id = c.id and first_correct = false and not fixed order by random() limit 1;
  if not found then return json_build_object('done', true, 'left', 0); end if;
  g := public._hp_make(it.source_id, (random() * 100)::int, 1, '{}');
  insert into public.hp_q (campaign_id, member_id, source_id, kind, qtype, variant, payload, key)
  values (c.id, m.id, it.source_id, 'javito', g->>'qtype', g->>'variant', g->'payload', g->'key') returning * into q;
  return json_build_object('q', q.id, 'payload', q.payload, 'source', q.source_id, 'left', left_n);
end $$;

-- ---------- Lezárás és kozmetikai jutalom (idempotens) ----------
create or replace function public.hp_claim(p_token uuid, p_campaign uuid) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype; c public.hp_campaign%rowtype; miss text[] := '{}'; tot int; cor int; n int; lvl int;
begin
  m := public._member_by_token(p_token);
  select * into c from public.hp_campaign where id = p_campaign and member_id = m.id for update;
  if not found then raise exception 'Nincs ilyen próba.'; end if;
  if c.mode <> 'verseny' then miss := miss || 'Jutalom csak versenypróbáért jár (a gyakorlás szabad).'::text; end if;
  if c.scope_stage is not null or c.scope_topic is not null then miss := miss || 'Ez korszak- vagy témapróba: a teljes kampányjutalomhoz a teljes út kell.'::text; end if;
  select count(*) into n from (select distinct stage, block_no from public.hp_item where campaign_id = c.id and not memorial) z
   where not exists (select 1 from public.hp_block b where b.campaign_id = c.id and b.stage = z.stage and b.block_no = z.block_no and b.status = 'teljesitett');
  if n > 0 then miss := miss || (n || ' szakasz még nincs teljesítve.'); end if;
  select count(*), count(*) filter (where first_correct) into tot, cor from public.hp_item where campaign_id = c.id and not memorial;
  select count(*) into n from public.hp_item where campaign_id = c.id and not memorial and first_at is null;
  if n > 0 then miss := miss || (n || ' tételre még nem volt válasz.'); end if;
  if cor * 100 < c.target * tot then miss := miss || ('Az első válaszok pontossága ' || round(100.0 * cor / greatest(tot, 1), 1) || '%, a cél ' || c.target || '%.'); end if;
  if c.target = 100 and not c.flawless then miss := miss || 'A hibátlan cím csak hibátlan versenypróbával érhető el – indíthatsz új kísérletet.'::text; end if;
  if c.target < 100 then
    select count(*) into n from public.hp_item where campaign_id = c.id and first_correct = false and not fixed;
    if n > 0 then miss := miss || (n || ' hibás tételt még a javító gyakorlásban önállóan meg kell oldanod.'); end if;
  end if;
  select count(*) into n from public.hp_item i where i.campaign_id = c.id and i.memorial
    and not exists (select 1 from public.lex_state s where s.member_id = m.id and s.item_id = i.source_id and s.stage >= 1);
  if n > 0 then miss := miss || (n || ' emlékezeti tudásállomás még hátravan (felidézés, verseny nélkül).'); end if;
  if cardinality(miss) > 0 then return json_build_object('ok', false, 'missing', to_jsonb(miss)); end if;
  insert into public.hp_award (member_id, subject, course, level, campaign_id) values (m.id, c.subject, c.course, c.target, c.id) on conflict do nothing;
  get diagnostics n = row_count;
  update public.hp_campaign set status = 'lezart', closed_at = coalesce(closed_at, now()) where id = c.id;
  return json_build_object('ok', true, 'new', n > 0, 'level', c.target, 'accuracy', round(100.0 * cor / greatest(tot, 1), 1));
end $$;

-- ---------- Tanári funkciók ----------
create or replace function public.hp_comp_save(p jsonb) returns json
language plpgsql security definer set search_path to 'public' as $$
declare r public.hp_comp%rowtype;
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  if p ? 'id' and (p->>'id') is not null then
    update public.hp_comp set title = coalesce(p->>'title', title), course = coalesce(p->>'course', course), target = coalesce((p->>'target')::int, target),
      subject = coalesce(p->>'subject', subject),
      stages = case when p ? 'stages' then array(select jsonb_array_elements_text(p->'stages')) else stages end,
      qtypes = case when p ? 'qtypes' then array(select jsonb_array_elements_text(p->'qtypes')) else qtypes end,
      minutes = case when p ? 'minutes' then (p->>'minutes')::int else minutes end,
      starts_at = case when p ? 'starts_at' then (p->>'starts_at')::timestamptz else starts_at end,
      ends_at = case when p ? 'ends_at' then (p->>'ends_at')::timestamptz else ends_at end,
      max_attempts = coalesce((p->>'max_attempts')::int, max_attempts), time_mult = coalesce((p->>'time_mult')::numeric, time_mult),
      extra = coalesce(p->'extra', extra), paused = coalesce((p->>'paused')::boolean, paused), focus_note = coalesce((p->>'focus_note')::boolean, focus_note)
    where id = (p->>'id')::uuid returning * into r;
  else
    insert into public.hp_comp (class_id, title, subject, course, target, stages, qtypes, minutes, starts_at, ends_at, max_attempts, time_mult, extra, paused, focus_note)
    values ((p->>'class_id')::uuid, coalesce(p->>'title', 'Hőspróba'), coalesce(p->>'subject', 'tortenelem'), coalesce(p->>'course', 'kozep'), coalesce((p->>'target')::int, 80),
      coalesce(array(select jsonb_array_elements_text(p->'stages')), '{}'), coalesce(array(select jsonb_array_elements_text(p->'qtypes')), '{}'),
      (p->>'minutes')::int, (p->>'starts_at')::timestamptz, (p->>'ends_at')::timestamptz, coalesce((p->>'max_attempts')::int, 1),
      coalesce((p->>'time_mult')::numeric, 1), coalesce(p->'extra', '{}'), coalesce((p->>'paused')::boolean, false), coalesce((p->>'focus_note')::boolean, false))
    returning * into r;
  end if;
  return row_to_json(r);
end $$;

create or replace function public.hp_comp_delete(p_id uuid) returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  delete from public.hp_comp where id = p_id;
end $$;

create or replace function public.hp_comp_list() returns json language sql security definer set search_path to 'public' as $$
  select case when public.is_teacher() then coalesce((select json_agg(row_to_json(k) order by k.created_at desc) from (
    select hc.*, cl.name class_name from public.hp_comp hc join public.classes cl on cl.id = hc.class_id) k), '[]') end;
$$;

-- eredmény-export: lefedettség és első válasz pontossága tanulónként (versenyben nem a gyorsaság a fő mérce)
create or replace function public.hp_results(p_class uuid, p_comp uuid default null, p_subject text default 'tortenelem') returns json
language sql security definer set search_path to 'public' as $$
  select case when public.is_teacher() then coalesce((select json_agg(x order by x.nickname, x.created_at) from (
    select cm.id member_id, cm.nickname, c.id campaign, c.course, c.target, c.mode, c.scope_stage, c.status, c.flawless, c.created_at, c.bank_version,
      count(i.*) filter (where not i.memorial) items,
      count(i.*) filter (where not i.memorial and i.first_at is not null) covered,
      count(i.*) filter (where not i.memorial and i.first_correct) correct,
      count(i.*) filter (where i.first_correct = false and not i.fixed) to_fix,
      count(i.*) filter (where i.memorial) memorial,
      (select count(distinct (b.stage, b.block_no)) from public.hp_block b where b.campaign_id = c.id and b.status = 'teljesitett') blocks_ok,
      (select count(distinct (ii.stage, ii.block_no)) from public.hp_item ii where ii.campaign_id = c.id and not ii.memorial) blocks,
      (select coalesce(sum(b.net_retries), 0) from public.hp_block b where b.campaign_id = c.id) net_retries,
      (select coalesce(sum(b.focus_lost), 0) from public.hp_block b where b.campaign_id = c.id) focus_lost,
      exists (select 1 from public.hp_award a where a.campaign_id = c.id) awarded
    from public.class_members cm join public.hp_campaign c on c.member_id = cm.id left join public.hp_item i on i.campaign_id = c.id
    where cm.class_id = p_class and c.subject = p_subject and (p_comp is null or c.comp_id = p_comp)
    group by cm.id, cm.nickname, c.id) x), '[]') end;
$$;

create or replace function public.hp_flag_set(p_id text, p_disabled boolean, p_note text, p_variants text[]) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  insert into public.hp_flag (id, disabled, note, variants, updated_at) values (p_id, p_disabled, p_note, coalesce(p_variants, '{}'), now())
  on conflict (id) do update set disabled = excluded.disabled, note = excluded.note, variants = excluded.variants, updated_at = now();
end $$;

create or replace function public.hp_flag_list() returns json language sql security definer set search_path to 'public' as $$
  select case when public.is_teacher() then coalesce((select json_agg(row_to_json(f)) from public.hp_flag f), '[]') end;
$$;

-- tanári előnézet: egy rekordból készülő kérdésváltozatok (jóváhagyáshoz); a kulcsot is mutatja
create or replace function public.hp_preview(p_id text) returns json language plpgsql security definer set search_path to 'public' as $$
declare r jsonb := '[]'; i int;
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  for i in 0..3 loop r := r || jsonb_build_array(public._hp_make(p_id, i, 1, '{}')); end loop;
  return r;
end $$;

-- útvonal ↔ éles lexikon ellenőrzés
create or replace function public.hp_coverage() returns json language sql stable security definer set search_path to 'public' as $$
  select json_build_object(
    'route', (select count(*) from public.hp_route),
    'unique', (select count(distinct id) from public.hp_route),
    'missing', (select coalesce(json_agg(r.id), '[]') from public.hp_route r where not exists (select 1 from public.lexikon l where l.id = r.id)),
    'subject_mismatch', (select coalesce(json_agg(r.id), '[]') from public.hp_route r join public.lexikon l on l.id = r.id where l.s <> r.subject),
    'empty', (select coalesce(json_agg(r.id), '[]') from public.hp_route r join public.lexikon l on l.id = r.id where coalesce(trim(l.x), '') = '' or coalesce(trim(l.t), '') = ''),
    'by_subject', (select json_object_agg(k, v) from (select subject || ':' || level k, count(*) v from public.hp_route group by 1) z),
    'memorial_route', (select count(*) from public.hp_route where mode = 'emlekezet'),
    'memorial_extra', (select coalesce(json_agg(r.id), '[]') from public.hp_route r where r.mode <> 'emlekezet' and exists (select 1 from public.lex_memorial m where m.id = r.id)),
    'disabled', (select coalesce(json_agg(id), '[]') from public.hp_flag where disabled),
    'bank', public._hp_bank());
$$;

revoke all on function public._hp_make(text, int, numeric, text[]), public._hp_settle(uuid, boolean, text, jsonb), public._hp_overview(uuid, uuid) from public, anon, authenticated;
grant execute on function public.hp_start(uuid, text, text, int, text, text, text, uuid), public.hp_overview(uuid, text), public.hp_campaign_get(uuid, uuid),
  public.hp_block_start(uuid, uuid, text, int), public.hp_block_quit(uuid, uuid), public.hp_next(uuid, uuid), public.hp_answer(uuid, uuid, jsonb),
  public.hp_net(uuid, uuid), public.hp_focus(uuid, uuid), public.hp_block_result(uuid, uuid), public.hp_fix_next(uuid, uuid), public.hp_claim(uuid, uuid),
  public.hp_coverage() to anon, authenticated;
grant execute on function public.hp_comp_save(jsonb), public.hp_comp_delete(uuid), public.hp_comp_list(), public.hp_results(uuid, uuid, text),
  public.hp_flag_set(text, boolean, text, text[]), public.hp_flag_list(), public.hp_preview(text) to authenticated;
