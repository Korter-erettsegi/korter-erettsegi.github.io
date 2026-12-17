-- =====================================================================
-- 27. A Mentor tananyag-keresése (pgvector)
-- A feldolgozott tankönyvi fejezetek (material_chapters) szövegét kisebb darabokra bontjuk,
-- és mindegyikhez eltároljuk a Gemini által készített „jelentés-vektort”. A Mentor a kérdéshez
-- leginkább illő darabokat keresi meg, és azokra építve, forrásmegjelöléssel válaszol.
-- A táblát csak a kortar-ai függvény (service role) olvassa és írja.
-- =====================================================================
create extension if not exists vector with schema extensions;

create table if not exists public.tananyag_darabok (
  id            text primary key,              -- material_id:fejezet:rész
  material_id   uuid not null references public.materials(id) on delete cascade,
  chapter_idx   integer not null,
  subject       text,
  szint         text not null default 'erettsegi',   -- 'erettsegi' | 'alt'
  material_title text,
  chapter_title text,
  content       text not null,
  hash          text not null,
  embedding     extensions.vector(768),
  updated_at    timestamptz not null default now()
);

create index if not exists tananyag_darabok_material_idx on public.tananyag_darabok(material_id);
create index if not exists tananyag_darabok_emb_idx on public.tananyag_darabok
  using hnsw (embedding extensions.vector_cosine_ops);

alter table public.tananyag_darabok enable row level security;
-- nincs policy: diák és tanár közvetlenül nem éri el, csak a függvényen keresztül
revoke all on public.tananyag_darabok from anon, authenticated;

create or replace function public.mentor_kereses(
  q extensions.vector(768),
  p_szint text default 'erettsegi',
  p_subject text default null,
  p_k integer default 6
) returns table (
  id text, material_id uuid, chapter_idx integer, subject text, material_title text,
  chapter_title text, content text, hasonlosag double precision
)
language sql stable
set search_path = public, extensions
as $$
  select d.id, d.material_id, d.chapter_idx, d.subject, d.material_title, d.chapter_title, d.content,
         1 - (d.embedding <=> q) as hasonlosag
  from public.tananyag_darabok d
  join public.materials m on m.id = d.material_id and m.status = 'published'
  where d.embedding is not null
    and d.szint = coalesce(p_szint, 'erettsegi')
  -- a kiválasztott tantárgy darabjai kis előnyt kapnak, de a másik tantárgyból is jöhet találat
  order by (d.embedding <=> q) - case when p_subject is not null and d.subject = p_subject then 0.03 else 0 end
  limit greatest(1, least(p_k, 12));
$$;

revoke all on function public.mentor_kereses(extensions.vector, text, text, integer) from public, anon, authenticated;
grant execute on function public.mentor_kereses(extensions.vector, text, text, integer) to service_role;

-- A tanári felület állapotjelzőjéhez: hány fejezetdarab van kész és hány vár még
create or replace function public.mentor_index_allapot()
returns json
language sql stable security definer
set search_path = public
as $$
  select json_build_object(
    'darabok', (select count(*) from public.tananyag_darabok where embedding is not null),
    'fejezetek', (select count(distinct (material_id, chapter_idx)) from public.tananyag_darabok where embedding is not null),
    'osszes_fejezet', (select count(*) from public.material_chapters c join public.materials m on m.id = c.material_id
                       where m.status = 'published' and coalesce(m.folder, '') not like 'Szóbeli%' and c.data ? 'steps')
  )
  where exists (select 1 from public.teachers t where t.user_id = auth.uid());
$$;
revoke all on function public.mentor_index_allapot() from public, anon;
grant execute on function public.mentor_index_allapot() to authenticated;
