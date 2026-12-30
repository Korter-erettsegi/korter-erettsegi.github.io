-- Látogatottság fül (/tanar/latogatottsag): hányan nyitották meg a KorTért, hány diák új és aktív.
-- Projekt: nuqrauhmykwzbstryhmo. A látogatóazonosító véletlen, nem kapcsolódik a diák becenevéhez.
-- Az összesítést csak tanár kérheti le. A tanár saját látogatásai nem számítanak bele.

create table if not exists public.site_visits (
  id bigint generated always as identity primary key,
  visitor_id text not null check (char_length(visitor_id) between 8 and 80),
  day date not null default ((now() at time zone 'Europe/Budapest')::date),
  created_at timestamptz not null default now(),
  unique (visitor_id, day)
);
alter table public.site_visits enable row level security;
create index if not exists site_visits_day_idx on public.site_visits (day);
revoke all on public.site_visits from anon, authenticated;

create or replace function public.site_visit(p_visitor text)
returns void language plpgsql security definer set search_path = public as $$
declare ma date := (now() at time zone 'Europe/Budapest')::date;
begin
  if char_length(coalesce(p_visitor, '')) not between 8 and 80 or public.is_teacher() then return; end if;
  if (select count(*) from site_visits where day = ma) >= 20000 then return; end if; -- elárasztás ellen
  insert into site_visits (visitor_id, day) values (p_visitor, ma) on conflict (visitor_id, day) do nothing;
end $$;

create or replace function public.latogatottsag()
returns json language plpgsql stable security definer set search_path = public as $$
declare ma date := (now() at time zone 'Europe/Budapest')::date;
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return json_build_object(
    'latogatok', (select json_build_object(
        'ma', count(distinct visitor_id) filter (where day = ma),
        'd7', count(distinct visitor_id) filter (where day > ma - 7),
        'd30', count(distinct visitor_id) filter (where day > ma - 30),
        'ossz', count(distinct visitor_id), 'kezdet', min(day)) from site_visits),
    'napok', (select json_agg(json_build_object('nap', d::date,
        'latogato', (select count(*) from site_visits v where v.day = d::date),
        'uj', (select count(*) from class_members m where not m.is_teacher and (m.first_seen at time zone 'Europe/Budapest')::date = d::date)) order by d)
      from generate_series(ma - 29, ma, interval '1 day') d),
    'diakok', (select json_build_object('ossz', count(*),
        'uj7', count(*) filter (where (first_seen at time zone 'Europe/Budapest')::date > ma - 7),
        'ma', count(*) filter (where (last_seen at time zone 'Europe/Budapest')::date = ma),
        'd7', count(*) filter (where (last_seen at time zone 'Europe/Budapest')::date > ma - 7),
        'd30', count(*) filter (where (last_seen at time zone 'Europe/Budapest')::date > ma - 30)) from class_members where not is_teacher)
  );
end $$;

revoke all on function public.site_visit(text), public.latogatottsag() from public, anon, authenticated;
grant execute on function public.site_visit(text) to anon, authenticated;
grant execute on function public.latogatottsag() to authenticated;
