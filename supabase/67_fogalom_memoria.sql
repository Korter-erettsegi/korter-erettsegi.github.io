-- =====================================================================
-- KorTér – Érettségi fogalmak: a diák „tudom” jelzései, amelyek idővel halványulnak.
-- Futtatás: Supabase → SQL Editor → New query → másold be → Run. Többször is lefuttatható.
-- =====================================================================
create table if not exists public.lex_memory (
  owner uuid not null,          -- class_members.id (osztálykódos diák) vagy auth.uid() (egyéni fiók)
  item text not null,           -- a lexika.json elemének azonosítója (pl. t32)
  box int not null default 0,   -- dobozszint: 1, 3, 7, 14, 30, 60 napos intervallum
  last_at timestamptz not null default now(),
  primary key (owner, item)
);
alter table public.lex_memory enable row level security;  -- csak a lenti függvények érik el
grant all on public.lex_memory to service_role;

create or replace function public._lexmem_owner(p_token uuid) returns uuid
language plpgsql stable security definer set search_path = public as $$
begin
  if p_token is not null then return (public._member_by_token(p_token)).id; end if;
  if auth.uid() is not null then return auth.uid(); end if;
  raise exception 'Nincs belépve.';
end $$;

create or replace function public.lexmem_my(p_token uuid default null) returns json
language plpgsql stable security definer set search_path = public as $$
declare o uuid := public._lexmem_owner(p_token);
begin
  return coalesce((select json_agg(json_build_object('item', item, 'box', box, 'last_at', last_at))
    from public.lex_memory where owner = o), '[]'::json);
end $$;

-- p_ok = igaz: tudta → egy dobozzal feljebb (új elem: 0); hamis: törlés (újra kell tanulni).
-- 5 mp-en belüli ismételt „tudtam” nem léptet (dupla kattintás).
create or replace function public.lexmem_mark(p_token uuid, p_item text, p_ok boolean) returns json
language plpgsql security definer set search_path = public as $$
declare o uuid := public._lexmem_owner(p_token); r public.lex_memory%rowtype;
begin
  if p_item is null or p_item !~ '^[a-z]{1,4}[0-9]{1,6}$' then raise exception 'Hibás elem.'; end if;
  if not coalesce(p_ok, false) then
    delete from public.lex_memory where owner = o and item = p_item;
    return json_build_object('deleted', true);
  end if;
  insert into public.lex_memory (owner, item, box, last_at) values (o, p_item, 0, now())
  on conflict (owner, item) do update
    set box = case when public.lex_memory.last_at > now() - interval '5 seconds' then public.lex_memory.box
                   else public.lex_memory.box + 1 end,
        last_at = now()
  returning * into r;
  return json_build_object('box', r.box, 'last_at', r.last_at);
end $$;

-- Tanár: egy osztály összes diákjának jelzései
create or replace function public.lexmem_class(p_class uuid) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return coalesce((select json_agg(json_build_object('member_id', m.id, 'nickname', m.nickname, 'item', x.item, 'box', x.box, 'last_at', x.last_at))
    from public.class_members m join public.lex_memory x on x.owner = m.id
    where m.class_id = p_class and not coalesce(m.is_teacher, false)), '[]'::json);
end $$;

-- Helyben (offline vagy a SQL futtatása előtt) tett jelölések feltöltése.
-- p_rows: [{item, box, last_at}] – csak akkor írja felül, ha a helyi újabb; p_del: a helyben törölt elemek
create or replace function public.lexmem_put(p_token uuid, p_rows json, p_del text[] default '{}') returns json
language plpgsql security definer set search_path = public as $$
declare o uuid := public._lexmem_owner(p_token); n int;
begin
  if json_array_length(coalesce(p_rows, '[]'::json)) > 4000 or coalesce(array_length(p_del, 1), 0) > 4000 then raise exception 'Túl sok elem.'; end if;
  insert into public.lex_memory (owner, item, box, last_at)
  select o, r.item, least(greatest(r.box, 0), 20), least(r.last_at, now())
    from json_to_recordset(coalesce(p_rows, '[]'::json)) as r(item text, box int, last_at timestamptz)
    where r.item ~ '^[a-z]{1,4}[0-9]{1,6}$' and r.box is not null and r.last_at is not null
  on conflict (owner, item) do update set box = excluded.box, last_at = excluded.last_at
    where public.lex_memory.last_at < excluded.last_at;
  delete from public.lex_memory where owner = o and item = any(coalesce(p_del, '{}'));
  select count(*) into n from public.lex_memory where owner = o;
  if n > 5000 then raise exception 'Túl sok elem.'; end if;
  return public.lexmem_my(p_token);
end $$;

revoke all on function public._lexmem_owner(uuid) from public, anon, authenticated;
revoke all on function public.lexmem_my(uuid), public.lexmem_mark(uuid, text, boolean), public.lexmem_put(uuid, json, text[]), public.lexmem_class(uuid) from public;
grant execute on function public.lexmem_my(uuid), public.lexmem_mark(uuid, text, boolean), public.lexmem_put(uuid, json, text[]) to anon, authenticated;
grant execute on function public.lexmem_class(uuid) to authenticated;

-- Jutalom: halványuló vagy lejárt elem sikeres ismétléséért 1 arany ('ismetles'), ugyanazzal a lassítással,
-- mint a Fogalomtárnál (10 perc alatt legfeljebb 15 jutalmazott elem). Csak ha a hős-rendszer (26) már fut.
do $do$ begin
  if to_regprocedure('public._hero_grant(public.avatars, int, text, text, text, text, int)') is null then return; end if;
  execute $f$
create or replace function public.hero_earn(p_token uuid, p_kind text, p_ref text, p_units int default null)
returns json language plpgsql security definer set search_path = public as $$
declare a public.avatars%rowtype; u int; cat text; recent int;
begin
  a := public._load_avatar(p_token);
  u := case p_kind
    when 'tanulas_fejezet' then 5 when 'tanulas_lepes' then 1 when 'vazlat' then least(10, greatest(3, coalesce(p_units, 5)))
    when 'szobeli' then least(8, greatest(2, coalesce(p_units, 3))) when 'felfedezes' then 1 when 'forras' then least(10, greatest(1, coalesce(p_units, 3)))
    when 'plakat' then 3 when 'diasor' then 2 when 'fogalom' then 1 when 'ismetles' then 1
    else null end;
  if u is null then raise exception 'Ismeretlen tevékenység.'; end if;
  if p_kind in ('felfedezes', 'fogalom', 'ismetles') then
    select count(*) into recent from public.hero_ledger
      where member_id = a.member_id and source in ('felfedezes', 'fogalom', 'ismetles') and created_at > now() - interval '10 minutes';
    if recent >= 15 then return json_build_object('coins', 0, 'slow', true, 'avatar', public._save_avatar(a)); end if;
  end if;
  cat := case when p_kind in ('vazlat', 'szobeli', 'forras') then 'forras' else 'ismeret' end;
  return public._hero_grant(a, u, p_kind, cat, left(coalesce(p_ref, p_kind), 120), null);
end $$;
$f$;
end $do$;
