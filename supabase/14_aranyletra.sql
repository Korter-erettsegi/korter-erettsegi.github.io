-- KorTér: Aranylétra – 15 kérdéses tudáslétra a lektorált tananyagok fejezeteiből és a Követelmények lexikonból.
-- A helyes válaszok csak a szerveren vannak; a diák csak a kérdést és a válaszlehetőségeket kapja meg.

create table if not exists public.ladder_games (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references public.class_members(id) on delete cascade,
  teacher_id uuid,
  cfg jsonb not null default '{}'::jsonb,
  qs jsonb not null,
  k int not null default 0,
  used text[] not null default '{}',
  status text not null default 'play',
  prize int not null default 0,
  reward int not null default 0,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists ladder_games_member on public.ladder_games (member_id, created_at desc);
alter table public.ladder_games enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'ladder_games' and policyname = 'ladder: tanar') then
    create policy "ladder: tanar" on public.ladder_games for select using (public.is_teacher());
  end if;
end $$;
grant select on public.ladder_games to authenticated;
grant all on public.ladder_games to service_role;

-- A létra pontértékei és a biztos szintek (5. és 10. kérdés)
create or replace function public._ladder_values() returns int[] language sql immutable as $$
  select array[5,10,20,30,50, 75,100,150,200,300, 400,500,650,800,1000] $$;

-- Korszakok (1–7) évhatárai, ahogy a lexikon témakörei is számozódnak
create or replace function public._era_range(e int) returns int[] language sql immutable as $$
  select case e when 1 then array[-4000,476] when 2 then array[476,1492] when 3 then array[1492,1789]
    when 4 then array[1789,1914] when 5 then array[1914,1945] when 6 then array[1945,1991] else array[1991,2100] end $$;

-- A kérdés válaszainak összekeverése: a helyes válasz helye véletlenszerű legyen
create or replace function public._ladder_shuffle(q jsonb) returns jsonb language plpgsql volatile as $$
declare o jsonb; ok text; arr jsonb := '[]'::jsonb; c int := 0; r record; i int := 0;
begin
  o := q->'o';
  ok := o->>(coalesce((q->>'c')::int, 0));
  for r in select value from jsonb_array_elements_text(o) order by random() loop
    arr := arr || to_jsonb(r.value);
    if r.value = ok then c := i; end if;
    i := i + 1;
  end loop;
  return q || jsonb_build_object('o', arr, 'c', c);
end $$;

-- Ki játszik? Diák a tokenjével, vagy bejelentkezett tanár (jutalom nélkül)
create or replace function public._ladder_game(p_token uuid, p_id uuid) returns public.ladder_games
language plpgsql security definer set search_path = public as $$
declare g public.ladder_games%rowtype; m public.class_members%rowtype;
begin
  select * into g from public.ladder_games where id = p_id for update;
  if not found then raise exception 'Nincs ilyen játék.'; end if;
  if p_token is not null then
    m := public._member_by_token(p_token);
    if g.member_id is distinct from m.id then raise exception 'Ez nem a te játékod.'; end if;
  elsif not (public.is_teacher() and g.teacher_id = auth.uid()) then
    raise exception 'Lépj be újra.';
  end if;
  return g;
end $$;

create or replace function public.ladder_start(p_token uuid, p_cfg jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare
  m public.class_members%rowtype; mid uuid; tid uuid;
  cats text[]; eras int[]; lvl text; diff text; uselex boolean;
  mats uuid[]; chs jsonb; n_pool int; slot int; target int; picked jsonb := '[]'::jsonb;
  rr record; g_id uuid; base int[]; pool jsonb := '[]'::jsonb; usedi int[] := '{}';
begin
  if p_token is not null then m := public._member_by_token(p_token); mid := m.id;
  elsif public.is_teacher() then tid := auth.uid();
  else raise exception 'Lépj be újra.'; end if;

  cats := coalesce((select array_agg(x) from jsonb_array_elements_text(p_cfg->'cats') x), '{}');
  if cardinality(cats) = 0 then cats := array['evszam','fogalom','szemely','topografia','kronologia','egyeb']; end if;
  eras := coalesce((select array_agg(x::int) from jsonb_array_elements_text(p_cfg->'eras') x), '{}');
  lvl := coalesce(p_cfg->>'lvl', 'vegyes');
  diff := coalesce(p_cfg->>'diff', 'kozepes');
  uselex := coalesce((p_cfg->>'lex')::boolean, true);
  mats := coalesce((select array_agg(x::uuid) from jsonb_array_elements_text(p_cfg->'materials') x), '{}');
  chs := coalesce(p_cfg->'chapters', '[]'::jsonb);

  -- 1) a feldolgozott tananyag-fejezetek kérdései
  select coalesce(jsonb_agg(jsonb_build_object('q', jsonb_build_object('q', x->>'q', 'o', x->'o', 'c', (x->>'c')::int, 'e', coalesce(x->>'e', ''),
           'src', mc.data->>'title', 'cat', x->>'cat'), 'd', greatest(1, least(3, coalesce((x->>'d')::int, 2))))), '[]'::jsonb)
    into pool
    from public.material_chapters mc, jsonb_array_elements(mc.data->'quiz') x
   where jsonb_array_length(x->'o') >= 2
     and (case when jsonb_array_length(chs) > 0
            then exists (select 1 from jsonb_array_elements(chs) c where (c->>'m')::uuid = mc.material_id and (c->>'i')::int = mc.idx)
          when cardinality(mats) > 0 then mc.material_id = any(mats) else true end)
     and coalesce(x->>'cat', 'egyeb') = any(cats)
     and (lvl = 'vegyes' or lvl = 'emelt' or coalesce(x->>'lvl', 'kozep') = 'kozep')
     and (cardinality(eras) = 0 or exists (select 1 from unnest(eras) e
            where coalesce((mc.data->>'from')::int, 0) <= (public._era_range(e))[2]
              and coalesce((mc.data->>'to')::int, 0) >= (public._era_range(e))[1]));

  -- 2) a Követelmények lexikon (történelem) – ha kéri, vagy ha kevés a fejezetkérdés
  n_pool := jsonb_array_length(pool);
  if uselex and (n_pool < 25 or jsonb_array_length(chs) = 0 and cardinality(mats) = 0) then
    select pool || coalesce(jsonb_agg(jsonb_build_object('q', jsonb_build_object(
             'q', case l.c
                    when 'évszám' then 'Melyik évszámhoz tartozik? ' || replace(l.x, l.t, '…')
                    when 'személy' then 'Kiről szól a leírás? ' || replace(replace(l.x, l.t, '…'), upper(left(l.t, 1)) || substr(l.t, 2), '…')
                    when 'topográfia' then 'Melyik helyszínről van szó? ' || replace(replace(l.x, l.t, '…'), upper(left(l.t, 1)) || substr(l.t, 2), '…')
                    else 'Melyik fogalom meghatározása? ' || replace(replace(l.x, l.t, '…'), upper(left(l.t, 1)) || substr(l.t, 2), '…') end,
             'o', to_jsonb(array[l.t] || dist.o), 'c', 0, 'e', l.t || ': ' || l.x, 'src', 'Követelmények – ' || l.tk,
             'cat', case l.c when 'évszám' then 'evszam' when 'személy' then 'szemely' when 'topográfia' then 'topografia' else 'fogalom' end),
           'd', case when l.l = 'emelt' then 3 when l.c = 'fogalom' then 1 else 2 end)), '[]'::jsonb)
      into pool
      from (select * from public.lexikon l0
             where l0.s = 'tortenelem' and l0.x is not null and length(l0.x) between 25 and 260
               and (case l0.c when 'évszám' then 'evszam' when 'személy' then 'szemely' when 'topográfia' then 'topografia' else 'fogalom' end) = any(cats)
               and (lvl = 'vegyes' or lvl = 'emelt' or l0.l = 'kozep')
               and (cardinality(eras) = 0 or nullif(substring(l0.tk from '^(\d+)'), '')::int = any(eras))
             order by random() limit 120) l
      cross join lateral (
        select array_agg(z2.t) o from (
          select z.t from (select distinct l2.t from public.lexikon l2
                            where l2.s = l.s and l2.c = l.c and l2.t <> l.t and l2.tk = l.tk) z
           order by random() limit 3) z2
      ) dist
     where cardinality(dist.o) = 3;
  end if;

  n_pool := jsonb_array_length(pool);
  if n_pool < 15 then
    raise exception 'Ehhez a beállításhoz még csak % kérdés van. Válassz több fejezetet vagy témát, kapcsold be a lexikont, vagy nyisd meg előbb a fejezetet a Tanulás fülön, hogy a Mentor feldolgozza.', n_pool;
  end if;

  -- 3) a 15 lépcső: a nehézség lépcsőnként nő, a beállítás eltolja
  base := case diff when 'konnyu' then array[1,1,1,1,1,1,1,2,2,2,2,2,3,3,3]
                    when 'nehez' then array[1,1,1,2,2,2,2,2,3,3,3,3,3,3,3]
                    else array[1,1,1,1,1,2,2,2,2,2,3,3,3,3,3] end;
  for slot in 1..15 loop
    target := base[slot];
    select e, i into rr from jsonb_array_elements(pool) with ordinality t(e, i)
     where not (i::int = any(usedi)) order by abs((e->>'d')::int - target), random() limit 1;
    usedi := usedi || rr.i::int;
    picked := picked || public._ladder_shuffle(rr.e->'q');
  end loop;

  insert into public.ladder_games (member_id, teacher_id, cfg, qs)
  values (mid, tid, p_cfg, picked) returning id into g_id;

  return json_build_object('id', g_id, 'values', public._ladder_values(), 'pool', n_pool,
    'questions', (select json_agg(json_build_object('q', e->>'q', 'o', e->'o', 'src', e->>'src', 'cat', e->>'cat') order by i)
                    from jsonb_array_elements(picked) with ordinality t(e, i)));
end $$;

-- Jutalom: a pontok tizede aranyban, naponta legfeljebb 5 jutalmazott játék
create or replace function public._ladder_finish(g public.ladder_games, p_status text, p_prize int)
returns int language plpgsql security definer set search_path = public as $$
declare av public.avatars%rowtype; got int := 0; today_n int;
begin
  if g.member_id is not null and p_prize > 0 then
    select count(*) into today_n from public.ladder_games
     where member_id = g.member_id and reward > 0 and finished_at >= date_trunc('day', now());
    if today_n < 5 then
      select * into av from public.avatars where member_id = g.member_id for update;
      if found then
        got := greatest(1, p_prize / 10);
        av.coins := av.coins + got; av.xp := av.xp + least(60, 5 + g.k * 3);
        perform public._save_avatar(av);
      end if;
    end if;
  end if;
  update public.ladder_games set status = p_status, prize = p_prize, reward = got, finished_at = now() where id = g.id;
  return got;
end $$;

create or replace function public.ladder_answer(p_token uuid, p_id uuid, p_pick int)
returns json language plpgsql security definer set search_path = public as $$
declare g public.ladder_games%rowtype; q jsonb; ok boolean; v int[] := public._ladder_values(); prize int := 0; got int := 0; st text;
begin
  g := public._ladder_game(p_token, p_id);
  if g.status <> 'play' then raise exception 'A játék már véget ért.'; end if;
  q := g.qs->g.k;
  ok := p_pick = (q->>'c')::int;
  if ok then
    g.k := g.k + 1;
    update public.ladder_games set k = g.k where id = g.id;
    if g.k >= 15 then st := 'won'; prize := v[15]; got := public._ladder_finish(g, st, prize); else st := 'play'; end if;
  else
    st := 'lost';
    prize := case when g.k >= 10 then v[10] when g.k >= 5 then v[5] else 0 end;
    got := public._ladder_finish(g, st, prize);
  end if;
  return json_build_object('ok', ok, 'c', (q->>'c')::int, 'e', q->>'e', 'k', g.k, 'status', st, 'prize', prize, 'reward', got);
end $$;

create or replace function public.ladder_quit(p_token uuid, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare g public.ladder_games%rowtype; v int[] := public._ladder_values(); prize int; got int; q jsonb;
begin
  g := public._ladder_game(p_token, p_id);
  if g.status <> 'play' then raise exception 'A játék már véget ért.'; end if;
  prize := case when g.k = 0 then 0 else v[g.k] end;
  q := g.qs->g.k;
  got := public._ladder_finish(g, 'quit', prize);
  return json_build_object('status', 'quit', 'prize', prize, 'reward', got, 'c', (q->>'c')::int, 'e', q->>'e');
end $$;

-- Segítségek: felezés, osztály szavazata, Mentor-tipp (ez utóbbit az MI adja, itt csak elhasználjuk)
create or replace function public.ladder_life(p_token uuid, p_id uuid, p_kind text)
returns json language plpgsql security definer set search_path = public as $$
declare g public.ladder_games%rowtype; q jsonb; c int; n int; wrong int[]; pct int[]; strong int; rest int; i int; r int;
begin
  g := public._ladder_game(p_token, p_id);
  if g.status <> 'play' then raise exception 'A játék már véget ért.'; end if;
  if p_kind not in ('half', 'vote', 'hint') then raise exception 'Ismeretlen segítség.'; end if;
  if p_kind = any(g.used) then raise exception 'Ezt a segítséget már felhasználtad.'; end if;
  update public.ladder_games set used = used || p_kind where id = g.id;
  q := g.qs->g.k; c := (q->>'c')::int; n := jsonb_array_length(q->'o');
  if p_kind = 'half' then
    select array_agg(x) into wrong from (select x from generate_series(0, n - 1) x where x <> c order by random() limit greatest(0, n - 2)) z;
    return json_build_object('remove', coalesce(wrong, '{}'));
  elsif p_kind = 'vote' then
    -- minél későbbi a kérdés, annál bizonytalanabb az osztály
    strong := greatest(30, 78 - g.k * 3 + (random() * 14)::int - 7);
    rest := 100 - strong; pct := array_fill(0, array[n]); pct[c + 1] := strong;
    for i in 0..n - 1 loop
      if i <> c then
        r := case when i = (select max(x) from generate_series(0, n - 1) x where x <> c) then rest else (random() * rest)::int end;
        pct[i + 1] := r; rest := rest - r;
      end if;
    end loop;
    return json_build_object('votes', pct);
  end if;
  return json_build_object('ok', true);
end $$;

create or replace function public.ladder_my(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return coalesce((select json_agg(json_build_object('k', k, 'status', status, 'prize', prize, 'reward', reward, 'at', created_at) order by created_at desc)
    from (select * from public.ladder_games where member_id = m.id and status <> 'play' order by created_at desc limit 10) z), '[]'::json);
end $$;

grant execute on function public.ladder_start(uuid, jsonb), public.ladder_answer(uuid, uuid, int), public.ladder_quit(uuid, uuid),
  public.ladder_life(uuid, uuid, text), public.ladder_my(uuid) to anon, authenticated;

-- Tanári áttekintés: egyéni tanulás (fejezetek) és Aranylétra osztályonként, diákonként
create or replace function public.learning_overview(p_class uuid) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return coalesce((select json_agg(r order by r.nickname) from (
    select m.id, m.nickname,
      (select count(*) from public.study_progress s where s.member_id = m.id and s.done) chapters_done,
      (select round(avg(s.correct)) from public.study_progress s where s.member_id = m.id and s.done) avg_correct,
      (select json_agg(json_build_object('m', s.material_id, 'i', s.idx, 'title',
                coalesce(d.data->'chapters'->s.idx->>'title', 'Fejezet'), 'mat', mt.title, 'correct', s.correct, 'done', s.done, 'at', s.updated_at)
              order by s.updated_at desc)
         from public.study_progress s left join public.material_digests d on d.material_id = s.material_id
         left join public.materials mt on mt.id = s.material_id where s.member_id = m.id) chapters,
      (select count(*) from public.ladder_games g where g.member_id = m.id and g.status <> 'play') games,
      (select max(g.k) from public.ladder_games g where g.member_id = m.id) best_k,
      (select count(*) from public.ladder_games g where g.member_id = m.id and g.status = 'won') wins,
      (select max(g.created_at) from public.ladder_games g where g.member_id = m.id) last_game
    from public.class_members m where m.class_id = p_class and not coalesce(m.is_teacher, false)) r), '[]'::json);
end $$;
grant execute on function public.learning_overview(uuid) to authenticated;
