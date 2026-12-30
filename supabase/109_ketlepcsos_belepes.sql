-- Kétlépcsős tanári belépés és megjegyzett eszközök. Amíg a tanár nem kapcsolja be, semmi nem változik. Többször is lefuttatható.
create table if not exists public.biztos_eszkoz (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users (id) on delete cascade,
  jegy_hash text not null unique, nev text not null default 'Eszköz', letrehozva timestamptz not null default now(), utolso timestamptz not null default now(), lejar timestamptz not null
);
create table if not exists public.biztos_munkamenet (
  session_id uuid primary key, user_id uuid not null references auth.users (id) on delete cascade,
  eszkoz_id uuid not null references public.biztos_eszkoz (id) on delete cascade, at timestamptz not null default now()
);
alter table public.biztos_eszkoz enable row level security; -- szándékosan nincs szabály: csak a lenti függvények érik el
alter table public.biztos_munkamenet enable row level security;
revoke all on public.biztos_eszkoz, public.biztos_munkamenet from anon, authenticated;

create or replace function public._van_ketlepcso() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from auth.mfa_factors where user_id = auth.uid() and status::text = 'verified')
$$;
create or replace function public._ketlepcso_ok() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2' or not _van_ketlepcso()
    or exists (select 1 from biztos_munkamenet m join biztos_eszkoz e on e.id = m.eszkoz_id where m.session_id::text = auth.jwt() ->> 'session_id' and m.user_id = auth.uid() and e.user_id = m.user_id and e.lejar > now())
$$;
create or replace function public.is_teacher() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.teachers where user_id = auth.uid()) and public._ketlepcso_ok()
$$;

create or replace function public.ketlepcso_allapot() returns json language sql stable security definer set search_path = public as $$
  select json_build_object('tanar', exists (select 1 from teachers where user_id = auth.uid()), 'be', _van_ketlepcso(), 'kod_kell', not _ketlepcso_ok(),
    'eszkozok', case when _ketlepcso_ok() then (select coalesce(json_agg(json_build_object('id', id, 'nev', nev, 'utolso', utolso, 'lejar', lejar) order by utolso desc), '[]') from biztos_eszkoz where user_id = auth.uid() and lejar > now()) else '[]'::json end)
$$;
-- csak friss, kóddal igazolt belépésből jegyezhető meg az eszköz, 90 napra
create or replace function public.eszkoz_megjegyez(p_nev text default null) returns text language plpgsql security definer set search_path = public as $$
declare j text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''); e uuid;
begin
  if auth.uid() is null or coalesce(auth.jwt() ->> 'aal', '') <> 'aal2' then raise exception 'Az eszköz megjegyzéséhez előbb add meg a kódot.'; end if;
  delete from biztos_eszkoz where user_id = auth.uid() and lejar <= now();
  insert into biztos_eszkoz (user_id, jegy_hash, nev, lejar) values (auth.uid(), encode(sha256(convert_to(j, 'UTF8')), 'hex'), coalesce(nullif(left(btrim(p_nev), 80), ''), 'Eszköz'), now() + interval '90 days') returning id into e;
  return j;
end $$;
create or replace function public.eszkoz_igazol(p_jegy text) returns boolean language plpgsql security definer set search_path = public as $$
declare e uuid; s text := auth.jwt() ->> 'session_id';
begin
  if auth.uid() is null or s is null or length(coalesce(p_jegy, '')) <> 64 then return false; end if;
  update biztos_eszkoz set utolso = now() where user_id = auth.uid() and jegy_hash = encode(sha256(convert_to(p_jegy, 'UTF8')), 'hex') and lejar > now() returning id into e;
  if e is null then return false; end if;
  delete from biztos_munkamenet where user_id = auth.uid() and at < now() - interval '120 days';
  insert into biztos_munkamenet (session_id, user_id, eszkoz_id) values (s::uuid, auth.uid(), e) on conflict (session_id) do update set eszkoz_id = excluded.eszkoz_id, at = now() where biztos_munkamenet.user_id = auth.uid();
  return true;
end $$;
create or replace function public.eszkoz_torol(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not _ketlepcso_ok() then raise exception 'Előbb add meg a kódot.'; end if;
  delete from biztos_eszkoz where id = p_id and user_id = auth.uid();
end $$;

do $m$ begin
  if to_regprocedure('public._uzemelteto()') is not null then
    execute $f$create or replace function public._uzemelteto() returns boolean language sql stable security definer set search_path = public as $x$
      select coalesce(auth.uid() = (select user_id from teachers order by created_at, user_id limit 1), false) and _ketlepcso_ok() $x$ $f$;
  end if;
end $m$;

revoke all on function public._van_ketlepcso(), public._ketlepcso_ok() from public, anon, authenticated;
revoke all on function public.ketlepcso_allapot(), public.eszkoz_megjegyez(text), public.eszkoz_igazol(text), public.eszkoz_torol(uuid) from public, anon;
grant execute on function public.ketlepcso_allapot(), public.eszkoz_megjegyez(text), public.eszkoz_igazol(text), public.eszkoz_torol(uuid) to authenticated;
