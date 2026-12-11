-- =====================================================================
-- KorTér – 5. lépés: kvízek (élő játék, kiadott teszt, gyakorló kvíz) és MI-asszisztens
-- Futtatás: Supabase → SQL Editor → New query → bemásolni → Run
-- Többször is lefuttatható, nem töröl adatot.
-- Előfeltétel: schema.sql, 02_osztalyok.sql, 03_hosok.sql
-- =====================================================================

-- ---------- Kvízek ----------
-- questions: [{ "q": "kérdés", "o": ["A","B","C","D"], "c": 0, "e": "magyarázat", "t": 20 }]
create table if not exists public.quizzes (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  subject     text not null default 'tortenelem',
  topic       text,
  material_id uuid references public.materials(id) on delete set null,
  questions   jsonb not null default '[]'::jsonb,
  created_by  uuid default auth.uid() references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists quizzes_touch on public.quizzes;
create trigger quizzes_touch before update on public.quizzes
  for each row execute function public.touch_updated_at();

-- ---------- Kiadások (teszt határidővel vagy gyakorló kvíz) ----------
create table if not exists public.quiz_assignments (
  id           uuid primary key default gen_random_uuid(),
  quiz_id      uuid not null references public.quizzes(id) on delete cascade,
  class_id     uuid not null references public.classes(id) on delete cascade,
  mode         text not null default 'test' check (mode in ('test', 'practice')),
  due_at       timestamptz,
  show_answers boolean not null default true,
  active       boolean not null default true,
  created_at   timestamptz not null default now()
);
create index if not exists quiz_assignments_class_idx on public.quiz_assignments (class_id, active);

create table if not exists public.quiz_attempts (
  id            uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.quiz_assignments(id) on delete cascade,
  member_id     uuid not null references public.class_members(id) on delete cascade,
  answers       jsonb not null default '[]'::jsonb,
  score         int not null default 0,
  max           int not null default 0,
  finished_at   timestamptz not null default now()
);
create index if not exists quiz_attempts_assignment_idx on public.quiz_attempts (assignment_id, member_id);

-- ---------- Élő játék ----------
create table if not exists public.games (
  id           uuid primary key default gen_random_uuid(),
  quiz_id      uuid not null references public.quizzes(id) on delete cascade,
  pin          text not null,
  state        text not null default 'lobby' check (state in ('lobby', 'question', 'reveal', 'end')),
  q_index      int not null default -1,
  q_started_at timestamptz,
  created_by   uuid default auth.uid() references auth.users(id) on delete set null,
  created_at   timestamptz not null default now()
);
create index if not exists games_pin_idx on public.games (pin) where state <> 'end';

create table if not exists public.game_players (
  id         uuid primary key default gen_random_uuid(),
  game_id    uuid not null references public.games(id) on delete cascade,
  member_id  uuid references public.class_members(id) on delete cascade,
  nickname   text not null,
  score      int not null default 0,
  joined_at  timestamptz not null default now(),
  unique (game_id, member_id)
);

create table if not exists public.game_answers (
  game_id   uuid not null references public.games(id) on delete cascade,
  player_id uuid not null references public.game_players(id) on delete cascade,
  q_index   int not null,
  choice    int not null,
  correct   boolean not null,
  points    int not null default 0,
  ms        int not null default 0,
  created_at timestamptz not null default now(),
  primary key (player_id, q_index)
);
create index if not exists game_answers_game_idx on public.game_answers (game_id, q_index);

-- ---------- MI-használat napi korlátja ----------
create table if not exists public.ai_usage (
  day  date not null,
  who  text not null,
  n    int not null default 0,
  primary key (day, who)
);

-- ---------- Jogosultságok: a táblákat csak a tanár látja, a diák csak függvényeken át ----------
alter table public.quizzes          enable row level security;
alter table public.quiz_assignments enable row level security;
alter table public.quiz_attempts    enable row level security;
alter table public.games            enable row level security;
alter table public.game_players     enable row level security;
alter table public.game_answers     enable row level security;
alter table public.ai_usage         enable row level security;

do $$
declare t text;
begin
  foreach t in array array['quizzes','quiz_assignments','quiz_attempts','games','game_players','game_answers'] loop
    execute format('drop policy if exists "%s: tanar" on public.%I', t, t);
    execute format('create policy "%s: tanar" on public.%I for all using (public.is_teacher()) with check (public.is_teacher())', t, t);
  end loop;
end $$;

grant select, insert, update, delete on public.quizzes, public.quiz_assignments, public.quiz_attempts,
  public.games, public.game_players, public.game_answers to authenticated;

-- Élő frissítés a tanári kivetítőnek (játékosok és válaszok)
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'game_players') then
    alter publication supabase_realtime add table public.game_players;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'game_answers') then
    alter publication supabase_realtime add table public.game_answers;
  end if;
end $$;

-- ---------- Segédfüggvény: kérdések a helyes válasz nélkül ----------
create or replace function public._quiz_public(p_questions jsonb)
returns jsonb language sql immutable as $$
  select coalesce(jsonb_agg(jsonb_build_object('q', q->'q', 'o', q->'o', 't', coalesce(q->'t', '20'::jsonb)) order by i), '[]'::jsonb)
  from jsonb_array_elements(p_questions) with ordinality as x(q, i)
$$;

-- =====================================================================
-- Diák: kiadott tesztek és gyakorló kvízek
-- =====================================================================
create or replace function public.quiz_my_assignments(p_token uuid)
returns json language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return coalesce((
    select json_agg(json_build_object(
      'id', a.id, 'mode', a.mode, 'due_at', a.due_at, 'created_at', a.created_at,
      'title', q.title, 'subject', q.subject, 'topic', q.topic,
      'count', jsonb_array_length(q.questions),
      'past_due', a.due_at is not null and a.due_at < now(),
      'attempts', (select count(*) from public.quiz_attempts t where t.assignment_id = a.id and t.member_id = m.id),
      'best', (select max(t.score) from public.quiz_attempts t where t.assignment_id = a.id and t.member_id = m.id),
      'max', jsonb_array_length(q.questions)
    ) order by a.created_at desc)
    from public.quiz_assignments a join public.quizzes q on q.id = a.quiz_id
    where a.class_id = m.class_id and a.active
  ), '[]'::json);
end $$;

create or replace function public.quiz_start(p_token uuid, p_assignment uuid)
returns json language plpgsql security definer set search_path = public as $$
declare
  m public.class_members%rowtype;
  a public.quiz_assignments%rowtype;
  q public.quizzes%rowtype;
begin
  m := public._member_by_token(p_token);
  select * into a from public.quiz_assignments where id = p_assignment and class_id = m.class_id and active;
  if not found then raise exception 'Ez a feladat nem érhető el.'; end if;
  select * into q from public.quizzes where id = a.quiz_id;
  if a.mode = 'test' then
    if exists (select 1 from public.quiz_attempts where assignment_id = a.id and member_id = m.id) then
      raise exception 'Ezt a tesztet már beadtad.';
    end if;
    if a.due_at is not null and a.due_at < now() then raise exception 'Lejárt a határidő.'; end if;
    return json_build_object('mode', a.mode, 'title', q.title, 'due_at', a.due_at, 'questions', public._quiz_public(q.questions));
  end if;
  -- gyakorló kvíz: azonnali visszajelzéshez a megoldás is jár
  return json_build_object('mode', a.mode, 'title', q.title, 'questions', q.questions);
end $$;

-- p_answers: a választott lehetőségek sorszáma kérdésenként (-1 = nem válaszolt)
create or replace function public.quiz_submit(p_token uuid, p_assignment uuid, p_answers jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare
  m public.class_members%rowtype;
  a public.quiz_assignments%rowtype;
  q public.quizzes%rowtype;
  n int; i int; score int := 0; pick int;
begin
  m := public._member_by_token(p_token);
  select * into a from public.quiz_assignments where id = p_assignment and class_id = m.class_id and active;
  if not found then raise exception 'Ez a feladat nem érhető el.'; end if;
  select * into q from public.quizzes where id = a.quiz_id;
  if a.mode = 'test' then
    if exists (select 1 from public.quiz_attempts where assignment_id = a.id and member_id = m.id) then
      raise exception 'Ezt a tesztet már beadtad.';
    end if;
    if a.due_at is not null and a.due_at < now() - interval '2 minutes' then raise exception 'Lejárt a határidő.'; end if;
  end if;
  n := jsonb_array_length(q.questions);
  for i in 0 .. n - 1 loop
    pick := coalesce((p_answers->>i)::int, -1);
    if pick = (q.questions->i->>'c')::int then score := score + 1; end if;
  end loop;
  insert into public.quiz_attempts (assignment_id, member_id, answers, score, max)
  values (a.id, m.id, coalesce(p_answers, '[]'::jsonb), score, n);
  return json_build_object('score', score, 'max', n,
    'solutions', case when a.mode = 'practice' or a.show_answers then q.questions else null end);
end $$;

-- =====================================================================
-- Élő játék
-- =====================================================================
-- Tanár: új játék egy kvízből, egyedi 6 jegyű PIN-nel
create or replace function public.game_create(p_quiz uuid)
returns json language plpgsql security definer set search_path = public as $$
declare g public.games%rowtype; p text; tries int := 0;
begin
  if not public.is_teacher() then raise exception 'Csak tanár indíthat játékot.'; end if;
  loop
    p := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from public.games where pin = p and state <> 'end');
    tries := tries + 1;
    if tries > 50 then raise exception 'Nem sikerült PIN-t adni, próbáld újra.'; end if;
  end loop;
  insert into public.games (quiz_id, pin) values (p_quiz, p) returning * into g;
  return row_to_json(g);
end $$;

-- Tanár: léptetés. p_action: next (következő kérdés) | reveal (megoldás) | end (vége)
create or replace function public.game_step(p_game uuid, p_action text)
returns json language plpgsql security definer set search_path = public as $$
declare g public.games%rowtype; n int;
begin
  if not public.is_teacher() then raise exception 'Csak tanár irányíthatja a játékot.'; end if;
  select * into g from public.games where id = p_game for update;
  if not found then raise exception 'Nincs ilyen játék.'; end if;
  select jsonb_array_length(questions) into n from public.quizzes where id = g.quiz_id;
  if p_action = 'next' then
    if g.q_index + 1 >= n then
      update public.games set state = 'end' where id = g.id returning * into g;
    else
      update public.games set state = 'question', q_index = g.q_index + 1, q_started_at = now()
       where id = g.id returning * into g;
    end if;
  elsif p_action = 'reveal' then
    update public.games set state = 'reveal' where id = g.id returning * into g;
  elsif p_action = 'end' then
    update public.games set state = 'end' where id = g.id returning * into g;
  end if;
  return row_to_json(g);
end $$;

-- Diák: belépés PIN-nel
create or replace function public.game_join(p_token uuid, p_pin text)
returns json language plpgsql security definer set search_path = public as $$
declare
  m public.class_members%rowtype;
  g public.games%rowtype;
  pl public.game_players%rowtype;
begin
  m := public._member_by_token(p_token);
  select * into g from public.games where pin = btrim(p_pin) and state <> 'end' order by created_at desc limit 1;
  if not found then raise exception 'Nincs ilyen PIN-kódú játék, vagy már véget ért.'; end if;
  insert into public.game_players (game_id, member_id, nickname) values (g.id, m.id, m.nickname)
  on conflict (game_id, member_id) do update set nickname = excluded.nickname
  returning * into pl;
  return json_build_object('game_id', g.id, 'player_id', pl.id, 'nickname', pl.nickname, 'pin', g.pin);
end $$;

-- Diák: a játék aktuális állapota (a helyes válasz csak a megoldás után)
create or replace function public.game_state(p_token uuid, p_game uuid)
returns json language plpgsql security definer set search_path = public as $$
declare
  m public.class_members%rowtype;
  g public.games%rowtype;
  q public.quizzes%rowtype;
  pl public.game_players%rowtype;
  cur jsonb; mine public.game_answers%rowtype; lim int; rank int; total int;
begin
  m := public._member_by_token(p_token);
  select * into g from public.games where id = p_game;
  if not found then raise exception 'Nincs ilyen játék.'; end if;
  select * into pl from public.game_players where game_id = g.id and member_id = m.id;
  if not found then raise exception 'Előbb lépj be a játékba.'; end if;
  select * into q from public.quizzes where id = g.quiz_id;
  total := jsonb_array_length(q.questions);
  select count(*) + 1 into rank from public.game_players where game_id = g.id and score > pl.score;
  if g.q_index >= 0 and g.q_index < total then
    cur := q.questions->g.q_index;
    lim := coalesce((cur->>'t')::int, 20);
    select * into mine from public.game_answers where player_id = pl.id and q_index = g.q_index;
  end if;
  return json_build_object(
    'state', g.state, 'q_index', g.q_index, 'total', total, 'title', q.title,
    'score', pl.score, 'rank', rank,
    'players', (select count(*) from public.game_players where game_id = g.id),
    'question', case when g.state in ('question', 'reveal') then jsonb_build_object('q', cur->'q', 'o', cur->'o', 't', lim) end,
    'remaining_ms', case when g.state = 'question' then greatest(0, lim * 1000 - (extract(epoch from (now() - g.q_started_at)) * 1000)::int) end,
    'answered', mine.choice is not null,
    'my_choice', mine.choice,
    'correct', case when g.state = 'reveal' then (cur->>'c')::int end,
    'my_correct', case when g.state = 'reveal' then mine.correct end,
    'my_points', case when g.state = 'reveal' then coalesce(mine.points, 0) end,
    'top', case when g.state in ('reveal', 'end') then
      (select json_agg(json_build_object('n', nickname, 's', score) order by score desc) from
        (select nickname, score from public.game_players where game_id = g.id order by score desc limit 5) t) end
  );
end $$;

-- Diák: válasz. A pontot a szerver számolja az eltelt idő alapján (gyorsabb = több pont).
create or replace function public.game_answer(p_token uuid, p_game uuid, p_q int, p_choice int)
returns json language plpgsql security definer set search_path = public as $$
declare
  m public.class_members%rowtype;
  g public.games%rowtype;
  pl public.game_players%rowtype;
  cur jsonb; lim int; el int; ok boolean; pts int := 0;
begin
  m := public._member_by_token(p_token);
  select * into g from public.games where id = p_game;
  if not found or g.state <> 'question' or g.q_index <> p_q then
    return json_build_object('accepted', false, 'reason', 'Erre a kérdésre már nem lehet válaszolni.');
  end if;
  select * into pl from public.game_players where game_id = g.id and member_id = m.id;
  if not found then raise exception 'Előbb lépj be a játékba.'; end if;
  select questions->g.q_index into cur from public.quizzes where id = g.quiz_id;
  lim := coalesce((cur->>'t')::int, 20);
  el := (extract(epoch from (now() - g.q_started_at)) * 1000)::int;
  if el > lim * 1000 + 1500 then
    return json_build_object('accepted', false, 'reason', 'Lejárt az idő.');
  end if;
  ok := p_choice = (cur->>'c')::int;
  if ok then pts := round(1000 * (1 - least(el, lim * 1000)::numeric / (lim * 1000) / 2)); end if;
  insert into public.game_answers (game_id, player_id, q_index, choice, correct, points, ms)
  values (g.id, pl.id, p_q, p_choice, ok, pts, el)
  on conflict (player_id, q_index) do nothing;
  if found then
    update public.game_players set score = score + pts where id = pl.id;
  end if;
  return json_build_object('accepted', true);
end $$;

-- =====================================================================
-- MI-használat számlálója (csak a szerveroldali függvény hívhatja)
-- =====================================================================
create or replace function public.ai_bump(p_who text, p_limit int)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into public.ai_usage (day, who, n) values (public._today(), p_who, 1)
  on conflict (day, who) do update set n = public.ai_usage.n + 1
  returning public.ai_usage.n into n;
  return n <= p_limit;
end $$;

-- ---------- Függvényjogok ----------
revoke all on function public.quiz_my_assignments(uuid) from public;
revoke all on function public.quiz_start(uuid, uuid) from public;
revoke all on function public.quiz_submit(uuid, uuid, jsonb) from public;
revoke all on function public.game_create(uuid) from public;
revoke all on function public.game_step(uuid, text) from public;
revoke all on function public.game_join(uuid, text) from public;
revoke all on function public.game_state(uuid, uuid) from public;
revoke all on function public.game_answer(uuid, uuid, int, int) from public;
revoke all on function public.ai_bump(text, int) from public, anon, authenticated;
grant execute on function public.quiz_my_assignments(uuid) to anon, authenticated;
grant execute on function public.quiz_start(uuid, uuid) to anon, authenticated;
grant execute on function public.quiz_submit(uuid, uuid, jsonb) to anon, authenticated;
grant execute on function public.game_join(uuid, text) to anon, authenticated;
grant execute on function public.game_state(uuid, uuid) to anon, authenticated;
grant execute on function public.game_answer(uuid, uuid, int, int) to anon, authenticated;
grant execute on function public.game_create(uuid) to authenticated;
grant execute on function public.game_step(uuid, text) to authenticated;
grant execute on function public.ai_bump(text, int) to service_role;
