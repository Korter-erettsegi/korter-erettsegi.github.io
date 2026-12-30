 create schema auth; create extension if not exists pgcrypto;
create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('t.uid',true),'')::uuid $$;
create table classes(id uuid primary key default gen_random_uuid(), name text, active boolean default true);
create table class_members(id uuid primary key default gen_random_uuid(), class_id uuid references classes(id), nickname text, token uuid default gen_random_uuid(), is_teacher boolean not null default false);
create table teachers(user_id uuid); create function is_teacher() returns boolean language sql as $$ select exists(select 1 from teachers where user_id=auth.uid()) $$;
create table avatars(member_id uuid primary key, coins int default 0);
create table hero_ledger(id bigint generated always as identity primary key, member_id uuid, source text, ref text, units int, coins int default 0, created_at timestamptz default now(), day date default current_date);
create unique index on hero_ledger(member_id,source,ref,day) where ref is not null;
create table lexikon(id text primary key,s text,c text,l text,tk text,t text,e text,x text,y int,tm text,kind text); create table lex_memorial(id text);
create function _decay(a avatars) returns avatars language sql as $$ select a $$;
create function _hero_grant(a avatars,p_units int,p_source text,p_category text,p_ref text,p_note text,p_flat int default null) returns json language plpgsql as $$ begin insert into hero_ledger(member_id,source,ref,units) values(a.member_id,p_source,p_ref,p_units); return '{}'; end $$;
create function _member_by_token(p_token uuid) returns class_members language plpgsql stable as $$ declare m class_members; begin select * into m from class_members where token=p_token; if not found then raise exception 'Lépj be újra.'; end if; return m; end $$;
-- azonos az éles változattal
create function _lex_wrong(p_id text, p_fld text, p_n int, p_prompt text default '') returns text[] language sql stable as $$
  with it as (select * from public.lexikon where id = p_id),
  c as (select v, max(sc) sc from (
      select case p_fld when 'e' then l.e else l.t end v, random() * 2.2
        + case when it.c = 'évszám' and it.y is not null and l.y is not null then 9.0 / (1 + abs(l.y - it.y) / 25.0) else 0 end
        + case when coalesce(it.kind, '') <> '' and l.kind = it.kind then 6 else 0 end + case when it.tm is not null and l.tm = it.tm then 3 else 0 end
        + case when l.tk = it.tk then 2 else 0 end + case when (left(l.t, 1) ~ '[A-ZÁÉÍÓÖŐÚÜŰ]') = (left(it.t, 1) ~ '[A-ZÁÉÍÓÖŐÚÜŰ]') then 2.5 else 0 end sc
      from public.lexikon l, it where l.s = it.s and l.c = it.c and l.id <> it.id and (it.c <> 'évszám' or l.y is distinct from it.y)) z
    where v is not null and v <> (select case p_fld when 'e' then e else t end from it) and (coalesce(p_prompt, '') = '' or length(v) <= 3 or position(lower(v) in lower(p_prompt)) = 0) group by v)
  select array_agg(v) from (select v from c order by sc desc limit p_n) q;
$$;
grant usage on schema public to anon, authenticated;
create function _today() returns date language sql stable as $$ select (now() at time zone 'Europe/Budapest')::date $$;
create table source_attempts(id uuid primary key default gen_random_uuid(), source_id uuid, member_id uuid, score numeric, max numeric, created_at timestamptz default clock_timestamp());
create table quiz_attempts(id uuid primary key default gen_random_uuid(), assignment_id uuid, member_id uuid, score int, max int, finished_at timestamptz);
create table oral_attempts(id uuid primary key default gen_random_uuid(), member_id uuid, topic_id uuid, score int, created_at timestamptz default clock_timestamp());
create table hp_q(id uuid primary key default gen_random_uuid(), member_id uuid, source_id text, correct boolean, answered_at timestamptz);
create table ladder_games(id uuid primary key default gen_random_uuid(), member_id uuid, k int, finished_at timestamptz);
create table arenas(id uuid primary key default gen_random_uuid(), finished_at timestamptz); create table arena_players(id uuid primary key default gen_random_uuid(), arena_id uuid, member_id uuid, correct int);
