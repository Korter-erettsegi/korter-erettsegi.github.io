-- =====================================================================
-- KorTér – 6. lépés: tanulási idő mérése és a diákok eredményei a tanárnak
-- Futtatás: Supabase → SQL Editor → New query → bemásolni → Run (többször is futtatható)
-- =====================================================================

alter table public.class_members add column if not exists active_seconds int not null default 0;
alter table public.class_members add column if not exists active_day     date;
alter table public.class_members add column if not exists active_today   int not null default 0;
alter table public.class_members add column if not exists active_week    date;  -- a hét hétfője
alter table public.class_members add column if not exists active_week_s  int not null default 0;
alter table public.class_members add column if not exists last_ping      timestamptz;

-- Diák: „itt vagyok” jelzés percenként, amíg az oldal előtérben van.
-- Legfeljebb percenként számol, így a több lapon nyitva hagyott oldal sem duplázza az időt.
create or replace function public.student_ping(p_token uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  m public.class_members%rowtype;
  today date := public._today();
  monday date := date_trunc('week', public._today())::date;
  add int := 60;
begin
  m := public._member_by_token(p_token);
  if m.last_ping is not null and m.last_ping > now() - interval '50 seconds' then return; end if;
  update public.class_members set
    active_seconds = active_seconds + add,
    active_today   = case when active_day = today then active_today + add else add end,
    active_day     = today,
    active_week_s  = case when active_week = monday then active_week_s + add else add end,
    active_week    = monday,
    last_ping      = now(),
    last_seen      = now()
  where id = m.id;
end $$;

revoke all on function public.student_ping(uuid) from public;
grant execute on function public.student_ping(uuid) to anon, authenticated;

-- Tanár: egy osztály diákjainak összesített eredményei
create or replace function public.teacher_progress(p_class uuid)
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár nézheti meg.'; end if;
  return coalesce((
    select json_agg(row_to_json(t) order by t.nickname) from (
      select
        m.id, m.nickname, m.first_seen, m.last_seen, m.visits,
        m.active_seconds,
        case when m.active_day = public._today() then m.active_today else 0 end as today_seconds,
        case when m.active_week = date_trunc('week', public._today())::date then m.active_week_s else 0 end as week_seconds,
        a.level, a.xp, a.coins, a.streak, a.total_correct, a.dead, a.name as hero_name,
        (select count(*) from public.quiz_attempts q where q.member_id = m.id) as quiz_count,
        (select round(100.0 * sum(q.score) / nullif(sum(q.max), 0)) from public.quiz_attempts q where q.member_id = m.id) as quiz_pct,
        (select count(distinct p.game_id) from public.game_players p where p.member_id = m.id) as games,
        (select max(p.score) from public.game_players p where p.member_id = m.id) as best_game
      from public.class_members m
      left join public.avatars a on a.member_id = m.id
      where m.class_id = p_class
    ) t
  ), '[]'::json);
end $$;

revoke all on function public.teacher_progress(uuid) from public;
grant execute on function public.teacher_progress(uuid) to authenticated;
