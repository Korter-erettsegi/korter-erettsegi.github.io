-- KorTér: honnan érkeznek a látogatók és a regisztrálók, és minden regisztrált egy listában (/tanar/latogatottsag). Projekt: nuqrauhmykwzbstryhmo.
-- Csak bővít, többször is lefuttatható. A visszamenőleges sorok forrása ismeretlen marad.

-- 1. A látogatás forrása. mert = false: a mérés bevezetése előtti sor, a forrása nem ismert.
alter table public.site_visits add column if not exists ref_host text;
alter table public.site_visits add column if not exists utm_source text;
alter table public.site_visits add column if not exists utm_medium text;
alter table public.site_visits add column if not exists utm_campaign text;
alter table public.site_visits add column if not exists landing text;
alter table public.site_visits add column if not exists mert boolean not null default false;

-- 2. A fiók vagy diákprofil első érintése. Nem kapcsolódik a látogatóazonosítóhoz.
create table if not exists public.fiok_forras (
  user_id uuid unique references auth.users (id) on delete cascade,
  member_id uuid unique references public.class_members (id) on delete cascade,
  ref_host text, utm_source text, utm_medium text, utm_campaign text, landing text,
  elso_at timestamptz, elozo boolean not null default false,
  created_at timestamptz not null default now(),
  check (num_nonnulls(user_id, member_id) = 1)
);
alter table public.fiok_forras enable row level security; -- szándékosan nincs szabály: csak a lenti függvények érik el
revoke all on public.site_visits, public.fiok_forras from anon, authenticated;

-- a böngészőtől kapott adat tisztítása: csak tartománynév, rövid kampányszöveg és paraméter nélküli útvonal maradhat
create or replace function public._forras_tiszta(p jsonb)
returns table (ref_host text, utm_source text, utm_medium text, utm_campaign text, landing text)
language sql immutable set search_path = public as $$
  select case when lower(p->>'ref') ~ '^[a-z0-9.-]{1,100}$' then regexp_replace(lower(p->>'ref'), '^(www|m|l|lm)\.', '') end,
    nullif(left(btrim(regexp_replace(lower(p->>'utm_source'), '[[:cntrl:]<>]', '', 'g')), 80), ''),
    nullif(left(btrim(regexp_replace(lower(p->>'utm_medium'), '[[:cntrl:]<>]', '', 'g')), 80), ''),
    nullif(left(btrim(regexp_replace(p->>'utm_campaign', '[[:cntrl:]<>]', '', 'g')), 80), ''),
    left(split_part(coalesce(nullif(p->>'landing', ''), '/'), '?', 1), 120)
$$;

-- megjeleníthető forrásnév: a kampány forrása az első, utána a hivatkozó oldal
create or replace function public._forras_nev(p_utm text, p_ref text, p_mert boolean)
returns text language sql immutable set search_path = public as $$
  select case
    when not coalesce(p_mert, false) then 'Nem ismert'
    when s is null then 'Közvetlen vagy ismeretlen'
    when s ~ '(^|\.)google\.' or s in ('google', 'com.google.android.gm', 'com.google.android.googlequicksearchbox') then 'Google'
    when s ~ '(^|\.)bing\.com$' or s = 'bing' then 'Bing'
    when s ~ '(^|\.)duckduckgo\.com$' then 'DuckDuckGo'
    when s ~ 'messenger' then 'Messenger'
    when s ~ '(^|\.)(facebook\.com|fb\.com|fb\.me)$' or s in ('facebook', 'fb') then 'Facebook'
    when s ~ '(^|\.)instagram\.com$' or s in ('instagram', 'ig') then 'Instagram'
    when s ~ '(^|\.)(youtube\.com|youtu\.be)$' or s = 'youtube' then 'YouTube'
    when s ~ '(^|\.)tiktok\.com$' or s = 'tiktok' then 'TikTok'
    when s ~ '(^|\.)(chatgpt\.com|openai\.com)$' then 'ChatGPT'
    when s ~ 'e-?kreta\.hu$' or s in ('kreta', 'kréta') then 'KRÉTA'
    when s ~ '(^|\.)(teams\.microsoft\.com|teams\.live\.com|teams\.cdn\.office\.net)$' or s = 'teams' then 'Teams'
    when s in ('email', 'e-mail') then 'E-mail'
    when s = 'qr' then 'QR-kód'
    else s end
  from (select coalesce(nullif(p_utm, ''), nullif(p_ref, '')) s) x
$$;

-- 3. Mentés. Naponta és böngészőnként egy sor, a nap első külső forrásával.
create or replace function public.site_visit_forras(p_visitor text, p_adat jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare ma date := (now() at time zone 'Europe/Budapest')::date; f record;
begin
  if char_length(coalesce(p_visitor, '')) not between 8 and 80 or public.is_teacher() or jsonb_typeof(p_adat) is distinct from 'object' or length(p_adat::text) > 2000 then return; end if;
  if (select count(*) from site_visits where day = ma) >= 20000 then return; end if; -- elárasztás ellen
  select * into f from public._forras_tiszta(p_adat);
  insert into site_visits as v (visitor_id, day, ref_host, utm_source, utm_medium, utm_campaign, landing, mert)
  values (p_visitor, ma, f.ref_host, f.utm_source, f.utm_medium, f.utm_campaign, f.landing, true)
  on conflict (visitor_id, day) do update
    set ref_host = excluded.ref_host, utm_source = excluded.utm_source, utm_medium = excluded.utm_medium, utm_campaign = excluded.utm_campaign, landing = excluded.landing, mert = true
    where v.mert and coalesce(v.utm_source, v.ref_host) is null and coalesce(excluded.utm_source, excluded.ref_host) is not null;
end $$;

-- Új regisztrálónál az első érintés. Csak egynapos vagy frissebb fiókhoz, és csak egyszer: régi fiókhoz nem írhat utólag kitalált forrást.
create or replace function public.fiok_forras_ment(p_adat jsonb, p_token uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid; mid uuid; f record; mikor timestamptz;
begin
  if public.is_teacher() or jsonb_typeof(p_adat) is distinct from 'object' or length(p_adat::text) > 2000 then return; end if;
  if p_token is not null then
    select m.id into mid from class_members m where m.token = p_token and not m.is_teacher and m.first_seen > now() - interval '1 day';
  else
    select u.id into uid from auth.users u where u.id = auth.uid() and u.created_at > now() - interval '1 day';
  end if;
  if uid is null and mid is null then return; end if;
  select * into f from public._forras_tiszta(p_adat);
  begin mikor := (p_adat->>'at')::timestamptz; exception when others then mikor := null; end;
  if mikor > now() or mikor < now() - interval '2 years' then mikor := null; end if;
  insert into fiok_forras (user_id, member_id, ref_host, utm_source, utm_medium, utm_campaign, landing, elso_at, elozo)
  values (uid, mid, f.ref_host, f.utm_source, f.utm_medium, f.utm_campaign, f.landing, mikor, coalesce(p_adat->>'elozo', '') = 'true')
  on conflict do nothing;
end $$;

-- 4. Tanári összesítő a kért időszakra. Egy látogató egyszer számít: az időszak első külső forrásával, ha volt ilyen.
create or replace function public.forras_osszesito(p_tol date default null, p_ig date default null)
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return (with s as (
      select * from site_visits where (p_tol is null or day >= p_tol) and (p_ig is null or day <= p_ig)),
    l as (
      select distinct on (visitor_id) *, public._forras_nev(utm_source, ref_host, mert) forras from s
      order by visitor_id, (coalesce(utm_source, ref_host) is null), (not mert), day)
    select json_build_object(
      'latogato', (select count(*) from l),
      'meres_kezdete', (select min(day) from site_visits where mert),
      'forrasok', (select coalesce(json_agg(x order by x.db desc, x.forras), '[]') from (select forras, count(*) db from l group by 1) x),
      'kampanyok', (select coalesce(json_agg(x order by x.db desc), '[]') from (select utm_source, utm_medium, utm_campaign, count(distinct visitor_id) db from s where utm_source is not null or utm_campaign is not null group by 1, 2, 3 order by 4 desc limit 50) x),
      'oldalak', (select coalesce(json_agg(x order by x.db desc), '[]') from (select landing oldal, count(*) db from l where mert group by 1 order by 2 desc limit 15) x)));
end $$;

-- 5. Minden regisztrált egy listában: tanári fiók, diákprofil, és az olyan fiók is, amelyhez nem tartozik semmi.
create or replace function public.regisztraltak()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return (select coalesce(json_agg(r order by r.reg desc), '[]') from (
    select u.id, coalesce(t.name, left(u.email, 2) || '***@' || split_part(u.email, '@', 2)) nev, case when t.user_id is not null then 'tanar' else 'befejezetlen' end szerep, null::text osztaly,
      u.created_at reg, u.last_sign_in_at utolso, public._forras_nev(ff.utm_source, ff.ref_host, ff.created_at is not null and not (ff.elozo and coalesce(ff.utm_source, ff.ref_host) is null)) forras, ff.landing, ff.utm_campaign kampany
    from auth.users u left join teachers t on t.user_id = u.id left join fiok_forras ff on ff.user_id = u.id
    union all
    select m.id, m.nickname, 'diak', c.name, m.first_seen, m.last_seen, public._forras_nev(ff.utm_source, ff.ref_host, ff.created_at is not null and not (ff.elozo and coalesce(ff.utm_source, ff.ref_host) is null)), ff.landing, ff.utm_campaign
    from class_members m left join classes c on c.id = m.class_id left join fiok_forras ff on ff.member_id = m.id where not m.is_teacher) r);
end $$;

revoke all on function public._forras_tiszta(jsonb), public._forras_nev(text, text, boolean), public.site_visit_forras(text, jsonb), public.fiok_forras_ment(jsonb, uuid), public.forras_osszesito(date, date), public.regisztraltak() from public, anon, authenticated;
grant execute on function public.site_visit_forras(text, jsonb), public.fiok_forras_ment(jsonb, uuid) to anon, authenticated;
grant execute on function public.forras_osszesito(date, date), public.regisztraltak() to authenticated;
notify pgrst, 'reload schema';
