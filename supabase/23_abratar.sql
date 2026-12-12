-- Ábratár: a tananyag-PDF-ekből kinyert ábrák, térképek, képek (a tanár böngészője vágja ki és tölti fel őket)
create table if not exists public.figures (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.materials(id) on delete cascade,
  subject text not null default 'foldrajz',
  page int not null default 0,
  n int not null default 0,
  kind text not null default 'abra' check (kind in ('abra','terkep','kep','oldal')),
  caption text not null default '',
  context text not null default '',
  path text not null,
  width int, height int,
  linked uuid[] not null default '{}',   -- további tananyagok, amelyeknél megjelenik
  hidden boolean not null default false, -- a diákok nem látják
  created_at timestamptz not null default now(),
  unique (material_id, page, n)
);
create index if not exists figures_material_idx on public.figures(material_id, page);
alter table public.figures enable row level security;
drop policy if exists "figures: olvasas" on public.figures;
create policy "figures: olvasas" on public.figures for select using (public.is_teacher() or not hidden);
drop policy if exists "figures: tanar ir" on public.figures;
create policy "figures: tanar ir" on public.figures for all using (public.is_teacher()) with check (public.is_teacher());
grant select on public.figures to anon, authenticated;
grant insert, update, delete on public.figures to authenticated;
