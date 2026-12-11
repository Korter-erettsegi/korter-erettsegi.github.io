-- =====================================================================
-- KorTér – 9. lépés: Forráselemző (forrás + nyílt kérdések + javítókulcs, MI-értékeléssel)
-- Többször is lefuttatható, nem töröl adatot. Előfeltétel: 03_hosok.sql
-- =====================================================================

-- images: [{ "path": "forrasok/…/kep.jpg", "name": "kep.jpg", "caption": "…" }]
-- questions: [{ "q": "Kérdés", "points": 2 }]   (a javítókulcs külön táblában, a diák nem látja előre)
create table if not exists public.sources (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  subject     text not null default 'tortenelem',
  topic       text,
  exam        text,                 -- pl. „2019. május, középszint, 5. feladat”
  level       text not null default 'kozep',
  intro       text,                 -- feladatleírás
  body        text,                 -- a forrás szövege
  images      jsonb not null default '[]'::jsonb,
  questions   jsonb not null default '[]'::jsonb,
  material_id uuid references public.materials(id) on delete set null,
  published   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create table if not exists public.source_keys (
  source_id uuid primary key references public.sources(id) on delete cascade,
  keys      jsonb not null default '[]'::jsonb   -- ["javítókulcs az 1. kérdéshez", …]
);
create table if not exists public.source_attempts (
  id         uuid primary key default gen_random_uuid(),
  source_id  uuid not null references public.sources(id) on delete cascade,
  member_id  uuid not null references public.class_members(id) on delete cascade,
  answers    jsonb not null,
  result     jsonb not null,
  score      numeric not null default 0,
  max        numeric not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists source_attempts_idx on public.source_attempts (source_id, member_id);

alter table public.sources enable row level security;
alter table public.source_keys enable row level security;
alter table public.source_attempts enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'sources' and policyname = 'sources: olvasas') then
    create policy "sources: olvasas" on public.sources for select using (published or public.is_teacher());
  end if;
  if not exists (select 1 from pg_policies where tablename = 'sources' and policyname = 'sources: tanar') then
    create policy "sources: tanar" on public.sources for all using (public.is_teacher()) with check (public.is_teacher());
  end if;
  if not exists (select 1 from pg_policies where tablename = 'source_keys' and policyname = 'source_keys: tanar') then
    create policy "source_keys: tanar" on public.source_keys for all using (public.is_teacher()) with check (public.is_teacher());
  end if;
  if not exists (select 1 from pg_policies where tablename = 'source_attempts' and policyname = 'source_attempts: tanar') then
    create policy "source_attempts: tanar" on public.source_attempts for select using (public.is_teacher());
  end if;
end $$;
grant select on public.sources to anon, authenticated;
grant insert, update, delete on public.sources to authenticated;
grant select, insert, update, delete on public.source_keys to authenticated;
grant select on public.source_attempts to authenticated;
grant all on public.sources, public.source_keys, public.source_attempts to service_role;

do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'sources_touch') then
    create trigger sources_touch before update on public.sources for each row execute function public.touch_updated_at();
  end if;
end $$;

-- Diák: saját korábbi megoldásai egy forráshoz (a javítókulccsal együtt, mert már beküldte)
create or replace function public.source_my_attempts(p_token uuid, p_source uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return json_build_object(
    'attempts', coalesce((select json_agg(json_build_object('answers', a.answers, 'result', a.result, 'score', a.score, 'max', a.max, 'at', a.created_at) order by a.created_at desc)
                 from public.source_attempts a where a.source_id = p_source and a.member_id = m.id), '[]'::json),
    'keys', case when exists (select 1 from public.source_attempts a where a.source_id = p_source and a.member_id = m.id)
                 then (select keys from public.source_keys where source_id = p_source) end);
end $$;

-- Diák: melyik forrást oldotta már meg (listához)
create or replace function public.source_my_scores(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return coalesce((select json_object_agg(source_id, best) from (
    select source_id, max(case when max > 0 then round(score * 100 / max) else 0 end) as best
      from public.source_attempts where member_id = m.id group by source_id) z), '{}'::json);
end $$;

-- Tanár: eredmények egy forráshoz
create or replace function public.source_results(p_source uuid) returns json
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Nincs jogosultság.'; end if;
  return coalesce((select json_agg(json_build_object('nickname', cm.nickname, 'class', c.name, 'score', a.score, 'max', a.max,
                    'answers', a.answers, 'result', a.result, 'at', a.created_at) order by a.created_at desc)
    from public.source_attempts a join public.class_members cm on cm.id = a.member_id join public.classes c on c.id = cm.class_id
   where a.source_id = p_source), '[]'::json);
end $$;

-- _quiz_public: az ábraelemző kérdések képe (img) is kimegy a diáknak
create or replace function public._quiz_public(p_questions jsonb)
returns jsonb language sql immutable as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('q', q->'q', 'o', q->'o', 't', coalesce(q->'t', '20'::jsonb), 'img', q->'img')) order by i), '[]'::jsonb)
  from jsonb_array_elements(p_questions) with ordinality as x(q, i)
$$;

grant execute on function public.source_my_attempts(uuid, uuid), public.source_my_scores(uuid) to anon, authenticated;
grant execute on function public.source_results(uuid) to authenticated;
