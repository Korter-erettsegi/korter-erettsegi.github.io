-- Tanári áttekintés: minden diáktevékenység osztályonként (összesítés + idővonal)
create or replace function public.class_activity(p_class uuid)
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return coalesce((select json_agg(r order by r.nickname) from (
    select m.id, m.nickname,
      (select count(*) from oral_attempts a where a.member_id = m.id) oral_n,
      (select round(avg(a.score)) from oral_attempts a where a.member_id = m.id and a.score is not null) oral_avg,
      (select count(*) from oral_progress o where o.member_id = m.id) oral_topics,
      (select count(*) from source_attempts a where a.member_id = m.id) src_n,
      (select round(100.0 * sum(a.score) / nullif(sum(a.max), 0)) from source_attempts a where a.member_id = m.id) src_pct,
      (select count(*) from quiz_attempts a where a.member_id = m.id and a.finished_at is not null) quiz_n,
      (select round(100.0 * sum(a.score) / nullif(sum(a.max), 0)) from quiz_attempts a where a.member_id = m.id and a.finished_at is not null) quiz_pct,
      (select count(*) from study_progress s where s.member_id = m.id and s.done) study_done,
      (select round(avg(s.correct)) from study_progress s where s.member_id = m.id and s.done) study_pct,
      (select count(*) from ladder_games l where l.member_id = m.id) ladder_n,
      (select max(l.k) from ladder_games l where l.member_id = m.id) ladder_best,
      (select count(*) from arena_players p where p.member_id = m.id) arena_n,
      (select coalesce(sum(p.correct), 0) from arena_players p where p.member_id = m.id) arena_ok,
      (select coalesce(sum(p.wrong), 0) from arena_players p where p.member_id = m.id) arena_bad,
      (select count(*) from game_players g where g.member_id = m.id) live_n,
      (select e.era from empires e where e.member_id = m.id) empire_era,
      m.active_seconds, m.active_week_s, m.last_seen
    from class_members m where m.class_id = p_class and not coalesce(m.is_teacher, false)) r), '[]'::json);
end $$;

create or replace function public.class_feed(p_class uuid, p_member uuid default null, p_limit int default 200)
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return coalesce((select json_agg(f order by f.at desc) from (
    select * from (
      select a.finished_at at, m.nickname, m.id member, 'teszt' kind, coalesce(q.title, 'Teszt') what, a.score::numeric score, a.max::numeric max
        from quiz_attempts a join class_members m on m.id = a.member_id
        left join quiz_assignments qa on qa.id = a.assignment_id left join quizzes q on q.id = qa.quiz_id
        where m.class_id = p_class and a.finished_at is not null
      union all
      select a.created_at, m.nickname, m.id, 'forrás', s.title, a.score, a.max
        from source_attempts a join class_members m on m.id = a.member_id left join sources s on s.id = a.source_id where m.class_id = p_class
      union all
      select a.created_at, m.nickname, m.id, 'szóbeli', coalesce(t.title, 'Tétel') || ' (' || coalesce(a.kind, '') || ', ' || coalesce(a.seconds, 0) / 60 || ' perc)', a.score, 100
        from oral_attempts a join class_members m on m.id = a.member_id left join oral_topics t on t.id = a.topic_id where m.class_id = p_class
      union all
      select s.updated_at, m.nickname, m.id, 'tanulás', coalesce(mt.title, '') || ' – ' || coalesce(d.data->'chapters'->s.idx->>'title', (s.idx + 1) || '. fejezet') || case when s.done then ' ✓' else ' (folyamatban)' end, s.correct, 100
        from study_progress s join class_members m on m.id = s.member_id left join materials mt on mt.id = s.material_id
        left join material_digests d on d.material_id = s.material_id where m.class_id = p_class
      union all
      select coalesce(l.finished_at, l.created_at), m.nickname, m.id, 'toronyostrom', coalesce(l.status, '') || ' – ' || coalesce(l.k, 0) || '. emelet', l.k, null
        from ladder_games l join class_members m on m.id = l.member_id where m.class_id = p_class
      union all
      select p.joined_at, m.nickname, m.id, 'térkép-aréna', coalesce(ar.title, 'Aréna'), p.correct, (p.correct + p.wrong)
        from arena_players p join class_members m on m.id = p.member_id left join arenas ar on ar.id = p.arena_id where m.class_id = p_class
      union all
      select g.joined_at, m.nickname, m.id, 'élő játék', coalesce(q.title, 'Kvíz'), g.score, null
        from game_players g join class_members m on m.id = g.member_id left join games gm on gm.id = g.game_id left join quizzes q on q.id = gm.quiz_id where m.class_id = p_class
    ) x where p_member is null or x.member = p_member
    order by at desc nulls last limit p_limit) f), '[]'::json);
end $$;

grant execute on function public.class_activity(uuid) to authenticated;
grant execute on function public.class_feed(uuid, uuid, int) to authenticated;
