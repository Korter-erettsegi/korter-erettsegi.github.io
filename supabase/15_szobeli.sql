-- KorTér: szóbeli érettségi modul és osztályonkénti funkció-láthatóság

-- Melyik osztály lát egy adott (nem mindenkinek szóló) funkciót, pl. 'szobeli'
create table if not exists public.feature_classes (
  feature text not null,
  class_id uuid not null references public.classes(id) on delete cascade,
  primary key (feature, class_id)
);
alter table public.feature_classes enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'feature_classes' and policyname = 'features: tanar') then
    create policy "features: tanar" on public.feature_classes for all using (public.is_teacher()) with check (public.is_teacher());
  end if;
end $$;
grant select, insert, update, delete on public.feature_classes to authenticated;
grant all on public.feature_classes to service_role;

-- alapból a 12.C látja a szóbeli modult
insert into public.feature_classes (feature, class_id)
select 'szobeli', id from public.classes where name = '12.C'
on conflict do nothing;

-- A tételek
create table if not exists public.oral_topics (
  id uuid primary key default gen_random_uuid(),
  idx int not null default 0,
  title text not null,
  theme text,
  level text not null default 'kozep',
  data jsonb not null default '{}'::jsonb,
  material_id uuid references public.materials(id) on delete set null,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.oral_attempts (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references public.class_members(id) on delete cascade,
  topic_id uuid not null references public.oral_topics(id) on delete cascade,
  kind text not null default 'mondd',
  seconds int not null default 0,
  transcript text,
  result jsonb,
  score int,
  created_at timestamptz not null default now()
);
create table if not exists public.oral_progress (
  member_id uuid not null references public.class_members(id) on delete cascade,
  topic_id uuid not null references public.oral_topics(id) on delete cascade,
  cards jsonb not null default '{}'::jsonb,
  best int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (member_id, topic_id)
);
alter table public.oral_topics enable row level security;
alter table public.oral_attempts enable row level security;
alter table public.oral_progress enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'oral_topics' and policyname = 'oral: tanar') then
    create policy "oral: tanar" on public.oral_topics for all using (public.is_teacher()) with check (public.is_teacher());
  end if;
  if not exists (select 1 from pg_policies where tablename = 'oral_attempts' and policyname = 'oral att: tanar') then
    create policy "oral att: tanar" on public.oral_attempts for select using (public.is_teacher());
  end if;
  if not exists (select 1 from pg_policies where tablename = 'oral_progress' and policyname = 'oral prog: tanar') then
    create policy "oral prog: tanar" on public.oral_progress for select using (public.is_teacher());
  end if;
end $$;
grant select, insert, update, delete on public.oral_topics to authenticated;
grant select on public.oral_attempts, public.oral_progress to authenticated;
grant all on public.oral_topics, public.oral_attempts, public.oral_progress to service_role;

-- A diák osztálya által látható funkciók
create or replace function public.features_my(p_token uuid) returns text[]
language plpgsql stable security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return coalesce((select array_agg(feature) from public.feature_classes where class_id = m.class_id), '{}');
end $$;

create or replace function public._oral_allowed(p_token uuid) returns public.class_members
language plpgsql stable security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  if not exists (select 1 from public.feature_classes where feature = 'szobeli' and class_id = m.class_id) then
    raise exception 'A szóbeli modul ennek az osztálynak nincs megnyitva.';
  end if;
  return m;
end $$;

-- Tételek listája a diáknak (a saját haladásával)
create or replace function public.oral_list(p_token uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._oral_allowed(p_token);
  return coalesce((select json_agg(json_build_object('id', t.id, 'idx', t.idx, 'title', t.title, 'theme', t.theme, 'level', t.level, 'data', t.data,
      'best', coalesce(p.best, 0), 'cards', coalesce(p.cards, '{}'::jsonb),
      'tries', (select count(*) from public.oral_attempts a where a.member_id = m.id and a.topic_id = t.id)) order by t.idx, t.title)
    from public.oral_topics t left join public.oral_progress p on p.topic_id = t.id and p.member_id = m.id
    where t.published), '[]'::json);
end $$;

-- Kulcsszókártyák állása (ismétlő rendszer: dobozszám kártyánként)
create or replace function public.oral_cards(p_token uuid, p_topic uuid, p_cards jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._oral_allowed(p_token);
  insert into public.oral_progress (member_id, topic_id, cards, updated_at) values (m.id, p_topic, coalesce(p_cards, '{}'::jsonb), now())
  on conflict (member_id, topic_id) do update set cards = excluded.cards, updated_at = now();
  return json_build_object('ok', true);
end $$;

-- Tanári áttekintés
create or replace function public.oral_overview(p_class uuid) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return coalesce((select json_agg(r order by r.nickname) from (
    select m.id, m.nickname,
      (select count(*) from public.oral_attempts a where a.member_id = m.id) tries,
      (select round(avg(p.best)) from public.oral_progress p where p.member_id = m.id and p.best > 0) avg_best,
      (select json_object_agg(p.topic_id, p.best) from public.oral_progress p where p.member_id = m.id) best,
      (select max(a.created_at) from public.oral_attempts a where a.member_id = m.id) last_at
    from public.class_members m where m.class_id = p_class and not coalesce(m.is_teacher, false)) r), '[]'::json);
end $$;

grant execute on function public.features_my(uuid), public.oral_list(uuid), public.oral_cards(uuid, uuid, jsonb) to anon, authenticated;
grant execute on function public.oral_overview(uuid) to authenticated;
