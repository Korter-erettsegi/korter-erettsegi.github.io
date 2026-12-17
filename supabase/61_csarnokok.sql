-- Korszakok csarnokai: tanulási állapot a meglévő lexikai azonosítókhoz (nem új lexikon),
-- emlékezeti rekordok jutalmazási tiltása szerveroldalon.
create table if not exists public.lex_state (
  member_id uuid not null references public.class_members(id) on delete cascade,
  item_id text not null,
  state text not null check (state in ('gyakorlom','tudom','megtekintve')),
  stage int not null default 0,          -- sikeres felidézések száma (késleltetett ismétlés)
  due date,                              -- következő ismétlés napja
  last_ok date,
  updated_at timestamptz not null default now(),
  primary key (member_id, item_id)
);
alter table public.lex_state enable row level security;
drop policy if exists "lex_state: tanar" on public.lex_state;
create policy "lex_state: tanar" on public.lex_state for select using (public.is_teacher());

-- az emlékezeti szárny másodlagos hivatkozásai: ezekért SEMMILYEN jutalom nem jár, bárhonnan nyitják meg őket
create table if not exists public.lex_memorial (id text primary key);
insert into public.lex_memorial (id) values ('a284'),('a285'),('a307'),('a310'),('a327'),('a329'),('a330'),('a331'),('a337'),('a338'),('a374'),('a375'),('a410'),('t1073'),('t1074'),('t1075'),('t1081'),('t1082'),('t1090'),('t1091'),('t1093'),('t1099'),('t1102'),('t1103'),('t1110'),('t1122'),('t1123'),('t1126'),('t1127'),('t1130'),('t1132'),('t1133'),('t1144'),('t1148'),('t1149'),('t1162'),('t1163'),('t1164'),('t1173'),('t1175'),('t1176'),('t1185'),('t1188'),('t548'),('t552'),('t555'),('t586'),('t587'),('t588'),('t589'),('t590'),('t591'),('t592'),('t593'),('t597'),('t598'),('t599'),('t600'),('t601'),('t602'),('t603'),('t604'),('t605'),('t607'),('t608'),('t609'),('t610'),('t611'),('t612'),('t613'),('t614'),('t621'),('t638'),('t639'),('t640'),('t641'),('t642'),('t643'),('t656'),('t657'),('t658'),('t662'),('t663'),('t671'),('t688'),('t693'),('t734'),('t735'),('t736'),('t737'),('t738'),('t741'),('t742'),('t743'),('t751'),('t753'),('t754'),('t755'),('t756'),('t757'),('t758'),('t759'),('t760'),('t761'),('t762'),('t763'),('t764'),('t765'),('t766'),('t767'),('t768'),('t769'),('t770'),('t771'),('t772'),('t773') on conflict do nothing;
alter table public.lex_memorial enable row level security;
drop policy if exists "lex_memorial: olvas" on public.lex_memorial;
create policy "lex_memorial: olvas" on public.lex_memorial for select using (true);
grant select on public.lex_memorial to anon, authenticated;

create or replace function public.lex_state_get(p_token uuid) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype;
begin
  m := public._member_by_token(p_token);
  return coalesce((select json_object_agg(item_id, json_build_object('s', state, 'st', stage, 'due', due, 'ok', last_ok)) from public.lex_state where member_id = m.id), '{}'::json);
end $$;

-- p_result: 'nyitott' (csak megnézte – NEM számít tudásnak), 'hiba' (felidézés nem sikerült), 'jo' (sikeres felidézés)
create or replace function public.lex_state_set(p_token uuid, p_item text, p_result text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare m public.class_members%rowtype; r public.lex_state%rowtype; today date := public._today(); mem boolean; gap int[] := array[1, 3, 7, 21]; adv boolean := false;
begin
  m := public._member_by_token(p_token);
  if p_result not in ('nyitott', 'hiba', 'jo') then raise exception 'Ismeretlen eredmény.'; end if;
  if length(coalesce(p_item, '')) = 0 or length(p_item) > 20 then raise exception 'Hibás azonosító.'; end if;
  mem := exists (select 1 from public.lex_memorial where id = p_item);
  select * into r from public.lex_state where member_id = m.id and item_id = p_item;
  if not found then
    r.member_id := m.id; r.item_id := p_item; r.state := case when p_result = 'nyitott' then 'megtekintve' else 'gyakorlom' end; r.stage := 0;
  end if;
  if p_result = 'hiba' then
    r.state := 'gyakorlom'; r.stage := greatest(0, r.stage - 1); r.due := today + 1;
  elsif p_result = 'jo' then
    -- ugyanazon a napon az ismételt helyes válasz nem lépteti a szintet
    if r.last_ok is distinct from today then r.stage := least(4, r.stage + 1); r.last_ok := today; adv := true; end if;
    r.due := today + gap[greatest(1, r.stage)];
    r.state := case when r.stage >= 3 then 'tudom' else 'gyakorlom' end;
  end if;
  insert into public.lex_state (member_id, item_id, state, stage, due, last_ok, updated_at) values (r.member_id, r.item_id, r.state, r.stage, r.due, r.last_ok, now())
  on conflict (member_id, item_id) do update set state = excluded.state, stage = excluded.stage, due = excluded.due, last_ok = excluded.last_ok, updated_at = now();
  return json_build_object('s', r.state, 'st', r.stage, 'due', r.due, 'ok', r.last_ok, 'memorial', mem, 'reward', (adv and not mem));
end $$;

-- tanári összesítő: osztályonként a tanulási állapotok száma
create or replace function public.lex_state_class(p_class uuid) returns json
language sql security definer set search_path to 'public' as $$
  select case when public.is_teacher() then coalesce(json_agg(x), '[]'::json) else null end from (
    select cm.nickname, count(*) filter (where s.state = 'tudom') tudom, count(*) filter (where s.state = 'gyakorlom') gyakorlom,
           count(*) filter (where s.due <= public._today()) esedekes
    from public.class_members cm left join public.lex_state s on s.member_id = cm.id
    where cm.class_id = p_class group by cm.nickname order by cm.nickname) x;
$$;
grant execute on function public.lex_state_get(uuid), public.lex_state_set(uuid, text, text) to anon, authenticated;
grant execute on function public.lex_state_class(uuid) to authenticated;

-- jutalom: 'csarnok' – a ref = azonosító:szint:nap; emlékezeti rekordért soha
do $do$
declare d text;
begin
  d := pg_get_functiondef('public.hero_earn'::regproc);
  if position('''csarnok''' in d) = 0 then
    d := replace(d, 'when ''kidont'' then 4', 'when ''kidont'' then 4 when ''csarnok'' then 1');
    d := replace(d, 'if p_kind in (''kidont'', ''birodalom'') and exists', 'if p_kind = ''csarnok'' and exists (select 1 from public.lex_memorial where id = split_part(coalesce(p_ref, ''''), '':'', 1)) then
    return json_build_object(''coins'', 0, ''memorial'', true, ''avatar'', public._save_avatar(a));
  end if;
  if p_kind in (''kidont'', ''birodalom'', ''csarnok'') and exists');
    execute d;
  end if;
end $do$;
