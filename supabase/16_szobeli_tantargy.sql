-- Szóbeli modul: tantárgy (történelem / földrajz) a tételeken. Élesben alkalmazva: "szobeli_tantargy".
alter table public.oral_topics add column if not exists subject text not null default 'tortenelem';
create or replace function public._oral_topic_subject() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.material_id is not null then
    select coalesce(m.subject, new.subject) into new.subject from public.materials m where m.id = new.material_id;
  end if;
  return new;
end $$;
do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'oral_topic_subject') then
    create trigger oral_topic_subject before insert or update of material_id on public.oral_topics
      for each row execute function public._oral_topic_subject();
  end if;
end $$;
-- oral_list: a 'subject' mezővel bővítve (lásd 15_szobeli.sql)
