-- =====================================================================
-- KorTér – 2. lépés: osztályok és diákbelépés (osztálykód + becenév)
-- Futtatás: Supabase → SQL Editor → New query → bemásolni → Run
-- Többször is lefuttatható.
-- =====================================================================

create table if not exists public.classes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,                 -- pl. "12.E esti"
  code        text not null unique,          -- a diákok ezzel lépnek be
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.class_members (
  id          uuid primary key default gen_random_uuid(),
  class_id    uuid not null references public.classes(id) on delete cascade,
  nickname    text not null,
  first_seen  timestamptz not null default now(),
  last_seen   timestamptz not null default now(),
  visits      int not null default 1,
  unique (class_id, nickname)
);

alter table public.classes       enable row level security;
alter table public.class_members enable row level security;

drop policy if exists "classes: tanar" on public.classes;
create policy "classes: tanar" on public.classes
  for all using (public.is_teacher()) with check (public.is_teacher());

drop policy if exists "members: tanar" on public.class_members;
create policy "members: tanar" on public.class_members
  for all using (public.is_teacher()) with check (public.is_teacher());

grant select, insert, update, delete on public.classes, public.class_members to authenticated;

-- Diákbelépés: ellenőrzi az osztálykódot, és naplózza a becenevet.
-- A diák nem látja a táblákat, csak ezt a függvényt hívhatja.
create or replace function public.join_class(p_code text, p_nickname text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  c    public.classes%rowtype;
  nick text := btrim(coalesce(p_nickname, ''));
begin
  select * into c from public.classes
   where upper(code) = upper(btrim(coalesce(p_code, ''))) and active;
  if not found then
    return null;
  end if;
  if length(nick) < 2 or length(nick) > 30 then
    raise exception 'A becenév 2–30 karakter legyen.';
  end if;
  insert into public.class_members (class_id, nickname)
  values (c.id, nick)
  on conflict (class_id, nickname)
  do update set last_seen = now(), visits = public.class_members.visits + 1;
  return json_build_object('class_id', c.id, 'class_name', c.name);
end;
$$;

revoke all on function public.join_class(text, text) from public;
grant execute on function public.join_class(text, text) to anon, authenticated;
