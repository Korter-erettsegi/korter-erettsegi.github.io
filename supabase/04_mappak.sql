-- KorTér: mappák a tananyagokhoz (pl. Tananyagok, Magyarázó lapok, Illusztrált tanulólapok)
-- Futtasd le egyszer a Supabase SQL Editorban. Többször is lefuttatható.
alter table public.materials
  add column if not exists folder text not null default 'Tananyagok';

create index if not exists materials_folder_idx on public.materials (folder, subject, topic);
