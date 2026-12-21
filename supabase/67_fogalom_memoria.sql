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
  if p_item is null or length(p_item) > 40 then raise exception 'Hibás elem.'; end if;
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

grant execute on function public.lexmem_my(uuid), public.lexmem_mark(uuid, text, boolean) to anon, authenticated;
grant execute on function public.lexmem_class(uuid) to authenticated;
