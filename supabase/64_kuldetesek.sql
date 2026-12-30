-- Tanári küldetések: feladatsor összeállítása, kiadása osztálynak, haladás.
-- Csak új táblákat és függvényeket hoz létre, meglévőhöz nem nyúl. Többször is lefuttatható.
-- Visszavonás: a fájl végén.
begin;

create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 160),
  subject text not null default 'tortenelem' check (subject in ('tortenelem', 'foldrajz')),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 400000),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.mission_assignments (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  due_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (mission_id, class_id)
);
create index if not exists mission_assignments_class on public.mission_assignments(class_id);
-- steps: { "<lépés azonosítója>": { "t": próbálkozások, "h": segítségek } }
create table if not exists public.mission_progress (
  assignment_id uuid not null references public.mission_assignments(id) on delete cascade,
  member_id uuid not null references public.class_members(id) on delete cascade,
  steps jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  primary key (assignment_id, member_id)
);
create index if not exists mission_progress_member on public.mission_progress(member_id);

-- közvetlenül csak a tanár éri el őket; a diák kizárólag a lenti függvényeken át
do $$ declare t text; begin
  foreach t in array array['missions', 'mission_assignments', 'mission_progress'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%s: tanar" on public.%I', t, t);
    execute format('create policy "%s: tanar" on public.%I for all to authenticated using (public.is_teacher()) with check (public.is_teacher())', t, t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- a diák osztályának kiadott küldetések
create or replace function public.mission_my(p_token uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return coalesce((select json_agg(json_build_object(
      'id', a.id, 'title', s.title, 'subject', s.subject, 'due_at', a.due_at,
      'count', jsonb_array_length(coalesce(s.data -> 'steps', '[]'::jsonb)), 'minutes', s.data -> 'minutes',
      'solved', (select count(*) from jsonb_array_elements(coalesce(s.data -> 'steps', '[]'::jsonb)) e where p.steps ? (e ->> 'id')),
      'finished_at', p.finished_at) order by a.created_at desc)
    from public.mission_assignments a join public.missions s on s.id = a.mission_id
    left join public.mission_progress p on p.assignment_id = a.id and p.member_id = m.id
    where a.class_id = m.class_id and a.active), '[]'::json);
end $$;

create or replace function public.mission_get(p_token uuid, p_assignment uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare m public.class_members%rowtype; r json;
begin
  m := public._member_by_token(p_token);
  select json_build_object('id', a.id, 'title', s.title, 'subject', s.subject, 'data', s.data, 'due_at', a.due_at,
      'steps', coalesce(p.steps, '{}'::jsonb), 'finished_at', p.finished_at) into r
    from public.mission_assignments a join public.missions s on s.id = a.mission_id
    left join public.mission_progress p on p.assignment_id = a.id and p.member_id = m.id
    where a.id = p_assignment and a.class_id = m.class_id and a.active;
  if r is null then raise exception 'Ez a küldetés nem érhető el.'; end if;
  return r;
end $$;

-- egy megoldott lépés rögzítése; az első megoldás adatai maradnak meg, a befejezés egyszer ér aranyat
create or replace function public.mission_save(p_token uuid, p_assignment uuid, p_step text, p_tries int, p_hints int) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; d jsonb; pr public.mission_progress%rowtype; n int; left_n int; av public.avatars%rowtype; gold json; just boolean := false;
begin
  m := public._member_by_token(p_token);
  select s.data into d from public.mission_assignments a join public.missions s on s.id = a.mission_id
    where a.id = p_assignment and a.class_id = m.class_id and a.active;
  if d is null then raise exception 'Ez a küldetés nem érhető el.'; end if;
  if not exists (select 1 from jsonb_array_elements(coalesce(d -> 'steps', '[]'::jsonb)) e where e ->> 'id' = p_step) then
    raise exception 'A feladatsor közben megváltozott. Nyisd meg újra!';
  end if;
  insert into public.mission_progress(assignment_id, member_id) values (p_assignment, m.id) on conflict do nothing;
  select * into pr from public.mission_progress where assignment_id = p_assignment and member_id = m.id for update;
  if not (pr.steps ? p_step) then
    pr.steps := pr.steps || jsonb_build_object(p_step, jsonb_build_object('t', least(99, greatest(1, coalesce(p_tries, 1))), 'h', least(9, greatest(0, coalesce(p_hints, 0)))));
  end if;
  select count(*), count(*) filter (where not (pr.steps ? (e ->> 'id'))) into n, left_n from jsonb_array_elements(d -> 'steps') e;
  if left_n = 0 and pr.finished_at is null then pr.finished_at := now(); just := true; end if;
  update public.mission_progress set steps = pr.steps, finished_at = pr.finished_at where assignment_id = p_assignment and member_id = m.id;
  if just then
    begin -- akinek még nincs hőse, annál a jutalom elmarad, a haladás megmarad
      av := public._load_avatar(p_token);
      gold := public._hero_grant(av, least(10, n), 'feladatsor', 'ismeret', p_assignment::text, null);
    exception when others then gold := null; end;
  end if;
  return json_build_object('steps', pr.steps, 'finished_at', pr.finished_at, 'coins', coalesce((gold ->> 'coins')::int, 0));
end $$;

revoke all on function public.mission_my(uuid), public.mission_get(uuid, uuid), public.mission_save(uuid, uuid, text, int, int) from public;
grant execute on function public.mission_my(uuid), public.mission_get(uuid, uuid), public.mission_save(uuid, uuid, text, int, int) to anon, authenticated;
commit;

-- Visszavonás (a küldetések és a haladás is törlődik):
-- drop function if exists public.mission_my(uuid), public.mission_get(uuid, uuid), public.mission_save(uuid, uuid, text, int, int);
-- drop table if exists public.mission_progress, public.mission_assignments, public.missions;
