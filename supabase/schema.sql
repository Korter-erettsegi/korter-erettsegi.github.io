-- =====================================================================
-- KorTér – Supabase adatbázis és tárhely (1. szakasz: tananyagok)
-- Futtatás: Supabase → SQL Editor → New query → ide bemásolni → Run
-- Többször is lefuttatható, nem töröl adatot.
-- =====================================================================

-- ---------- Tanárok (csak ők szerkeszthetnek) ----------
create table if not exists public.teachers (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  name       text,
  created_at timestamptz not null default now()
);

create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.teachers where user_id = auth.uid());
$$;

-- ---------- Tananyagok ----------
create table if not exists public.materials (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  subject     text not null default 'tortenelem'
                check (subject in ('tortenelem', 'foldrajz')),
  topic       text,                       -- témakör, pl. "1. Az ókor"
  level       text not null default 'kozos'
                check (level in ('kozep', 'emelt', 'kozos')),
  summary     text,                       -- rövid leírás a listában
  body        text,                       -- a tananyag szövege (Markdown)
  status      text not null default 'draft'
                check (status in ('draft', 'published')),
  created_by  uuid default auth.uid() references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists materials_status_idx on public.materials (status, updated_at desc);

-- ---------- Tananyaghoz csatolt fájlok ----------
create table if not exists public.material_files (
  id           uuid primary key default gen_random_uuid(),
  material_id  uuid not null references public.materials(id) on delete cascade,
  path         text not null,             -- útvonal a "tananyag" tárolóban
  name         text not null,             -- eredeti fájlnév
  mime         text,
  size         bigint,
  sort         int not null default 0,
  created_at   timestamptz not null default now()
);

create index if not exists material_files_material_idx on public.material_files (material_id, sort);

-- updated_at automatikus frissítése
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists materials_touch on public.materials;
create trigger materials_touch before update on public.materials
for each row execute function public.touch_updated_at();

-- ---------- Jogosultságok (Row Level Security) ----------
alter table public.teachers       enable row level security;
alter table public.materials      enable row level security;
alter table public.material_files enable row level security;

drop policy if exists "teachers: sajat sor" on public.teachers;
create policy "teachers: sajat sor" on public.teachers
  for select using (user_id = auth.uid());

-- Közzétett tananyagot bárki láthat, piszkozatot csak tanár.
drop policy if exists "materials: olvasas" on public.materials;
create policy "materials: olvasas" on public.materials
  for select using (status = 'published' or public.is_teacher());

drop policy if exists "materials: tanar ir" on public.materials;
create policy "materials: tanar ir" on public.materials
  for all using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists "files: olvasas" on public.material_files;
create policy "files: olvasas" on public.material_files
  for select using (
    public.is_teacher()
    or exists (select 1 from public.materials m
               where m.id = material_id and m.status = 'published')
  );

drop policy if exists "files: tanar ir" on public.material_files;
create policy "files: tanar ir" on public.material_files
  for all using (public.is_teacher()) with check (public.is_teacher());

-- ---------- Táblaszintű jogok (az újabb Supabase-projektek nem adják meg maguktól) ----------
grant usage on schema public to anon, authenticated;
grant select on public.materials, public.material_files to anon, authenticated;
grant insert, update, delete on public.materials, public.material_files to authenticated;
grant select on public.teachers to authenticated;
grant execute on function public.is_teacher() to anon, authenticated;

-- ---------- Fájltárhely ----------
-- Nyilvános olvasású tároló: a fájlok véletlenszerű (kitalálhatatlan) útvonalon
-- érhetők el; feltölteni, módosítani, törölni csak tanár tud.
insert into storage.buckets (id, name, public, file_size_limit)
values ('tananyag', 'tananyag', true, 52428800)   -- 50 MB / fájl
on conflict (id) do update set public = true, file_size_limit = 52428800;

drop policy if exists "tananyag: tanar feltolt" on storage.objects;
create policy "tananyag: tanar feltolt" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'tananyag' and public.is_teacher());

drop policy if exists "tananyag: tanar modosit" on storage.objects;
create policy "tananyag: tanar modosit" on storage.objects
  for update to authenticated
  using (bucket_id = 'tananyag' and public.is_teacher());

drop policy if exists "tananyag: tanar torol" on storage.objects;
create policy "tananyag: tanar torol" on storage.objects
  for delete to authenticated
  using (bucket_id = 'tananyag' and public.is_teacher());

-- =====================================================================
-- ELSŐ TANÁR FELVÉTELE
-- 1) Authentication → Users → Add user → Create new user
--    (e-mail + jelszó, „Auto Confirm User” bekapcsolva)
-- 2) Az alábbi sorban írd át az e-mail-címet, és futtasd le:
--
-- insert into public.teachers (user_id, name)
-- select id, 'GEra' from auth.users where email = 'IDE@AZ-EMAIL.HU'
-- on conflict do nothing;
-- =====================================================================
