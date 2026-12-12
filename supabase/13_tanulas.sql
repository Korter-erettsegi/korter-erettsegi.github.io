-- =====================================================================
-- KorTér – 13. lépés: tananyag-adatbank (fejezetek, kivonatok) és egyéni tanulási haladás
-- A kivonatokat a kortar-ai függvény készíti a lektorált PDF-ekből (service_role ír).
-- =====================================================================
create table if not exists public.material_digests (
  material_id uuid primary key references public.materials(id) on delete cascade,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists public.material_chapters (
  material_id uuid not null references public.materials(id) on delete cascade,
  idx int not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  primary key (material_id, idx)
);
create table if not exists public.study_progress (
  member_id uuid not null references public.class_members(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  idx int not null,
  step int not null default 0,
  done boolean not null default false,
  correct int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (member_id, material_id, idx)
);
alter table public.material_digests enable row level security;
alter table public.material_chapters enable row level security;
alter table public.study_progress enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'material_digests' and policyname = 'digests: olvasas') then
    create policy "digests: olvasas" on public.material_digests for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'material_chapters' and policyname = 'chapters: olvasas') then
    create policy "chapters: olvasas" on public.material_chapters for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'study_progress' and policyname = 'study: tanar') then
    create policy "study: tanar" on public.study_progress for select using (public.is_teacher());
  end if;
end $$;
grant select on public.material_digests, public.material_chapters to anon, authenticated;
grant select on public.study_progress to authenticated;
grant all on public.material_digests, public.material_chapters, public.study_progress to service_role;

-- Diák: haladás mentése; az első befejezett fejezetért jutalom (arany + XP)
create or replace function public.study_mark(p_token uuid, p_material uuid, p_idx int, p_step int, p_done boolean, p_correct int default 0)
returns json language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; was boolean; av public.avatars%rowtype; got int := 0;
begin
  m := public._member_by_token(p_token);
  select done into was from public.study_progress where member_id = m.id and material_id = p_material and idx = p_idx;
  insert into public.study_progress (member_id, material_id, idx, step, done, correct, updated_at)
  values (m.id, p_material, p_idx, greatest(0, p_step), coalesce(p_done, false), greatest(0, least(100, coalesce(p_correct, 0))), now())
  on conflict (member_id, material_id, idx) do update
    set step = greatest(public.study_progress.step, excluded.step),
        done = public.study_progress.done or excluded.done,
        correct = greatest(public.study_progress.correct, excluded.correct),
        updated_at = now();
  if coalesce(p_done, false) and not coalesce(was, false) then
    select * into av from public.avatars where member_id = m.id for update;
    if found then
      got := 15;
      av.coins := av.coins + got; av.xp := av.xp + 25;
      perform public._save_avatar(av);
    end if;
  end if;
  return json_build_object('reward', got);
end $$;

create or replace function public.study_my(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return coalesce((select json_agg(json_build_object('material_id', material_id, 'idx', idx, 'step', step, 'done', done, 'correct', correct))
    from public.study_progress where member_id = m.id), '[]'::json);
end $$;

grant execute on function public.study_mark(uuid, uuid, int, int, boolean, int), public.study_my(uuid) to anon, authenticated;
