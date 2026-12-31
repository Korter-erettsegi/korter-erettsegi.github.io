-- Üzenőfal 2.0: tanári közlemények tárggyal, kategóriával, kiemeléssel, időzítéssel, archívummal és olvasottsággal,
-- valamint diáküzenetek: hozzászólás a közleményekhez és üzenet a tanárnak.
-- Többször is lefuttatható. A meglévő üzeneteket megtartja, a régi felület is működik vele tovább.
-- chat_messages.kind: class (osztályfal) | announce (közlemény) | reply (hozzászólás, parent_id) | direct (diák és tanár közti üzenet, private_member)
begin;

alter table public.chat_messages
  add column if not exists subject text,
  add column if not exists category text not null default 'general',
  add column if not exists pinned boolean not null default false,
  add column if not exists publish_at timestamptz,
  add column if not exists archived_at timestamptz,
  add column if not exists updated_at timestamptz,
  add column if not exists version integer not null default 1,
  add column if not exists replies_on boolean not null default true,
  add column if not exists author_id uuid,
  add column if not exists client_id uuid,
  add column if not exists parent_id bigint references public.chat_messages(id) on delete cascade,
  add column if not exists private_member uuid references public.class_members(id) on delete cascade;

alter table public.chat_messages drop constraint if exists chat_messages_body_check;
alter table public.chat_messages add constraint chat_messages_body_check check (char_length(body) between 1 and 1500);
alter table public.chat_messages drop constraint if exists chat_messages_kind_check;
alter table public.chat_messages add constraint chat_messages_kind_check check (kind in ('class', 'announce', 'reply', 'direct')
  and (kind <> 'reply' or parent_id is not null) and (kind <> 'direct' or private_member is not null));
alter table public.chat_messages drop constraint if exists chat_messages_subject_check;
alter table public.chat_messages add constraint chat_messages_subject_check check (subject is null or char_length(subject) between 1 and 120);
alter table public.chat_messages drop constraint if exists chat_messages_category_check;
alter table public.chat_messages add constraint chat_messages_category_check check (category in ('general', 'task', 'deadline', 'event', 'system'));

create unique index if not exists chat_messages_client_idx on public.chat_messages (client_id) where client_id is not null;
create index if not exists chat_messages_parent_idx on public.chat_messages (parent_id, id) where kind = 'reply';
create index if not exists chat_messages_direct_idx on public.chat_messages (private_member, id) where kind = 'direct';
create index if not exists chat_messages_member_idx on public.chat_messages (member_id, created_at) where member_id is not null;

alter table public.chat_reads add column if not exists last_direct bigint not null default 0;
alter table public.chat_reads add column if not exists last_reply bigint not null default 0;

-- közleményenkénti olvasottság; a szöveg vagy a tárgy módosítása új változat, azt újra el kell olvasni
do $$ begin
  if to_regclass('public.chat_ann_reads') is null then
    create table public.chat_ann_reads (
      message_id bigint not null references public.chat_messages(id) on delete cascade,
      member_id uuid not null references public.class_members(id) on delete cascade,
      version integer not null, read_at timestamptz not null default now(),
      primary key (message_id, member_id, version));
    -- amit a diák eddig látott, az olvasott marad
    insert into public.chat_ann_reads (message_id, member_id, version)
      select x.id, r.member_id, 1 from public.chat_reads r join public.class_members m on m.id = r.member_id
      join public.chat_messages x on x.kind = 'announce' and x.id <= r.last_announce and (cardinality(x.targets) = 0 or m.class_id = any(x.targets));
  end if;
end $$;
create index if not exists chat_ann_reads_member_idx on public.chat_ann_reads (member_id);
-- a közlemények módosításainak naplója (csak szerveroldalon olvasható)
create table if not exists public.chat_audit (
  id bigint generated always as identity primary key, message_id bigint not null references public.chat_messages(id) on delete cascade,
  at timestamptz not null default now(), by_user uuid, action text not null, old jsonb);
create index if not exists chat_audit_message_idx on public.chat_audit (message_id);
alter table public.chat_ann_reads enable row level security;
alter table public.chat_audit enable row level security;
revoke all on public.chat_ann_reads, public.chat_audit from anon, authenticated;

-- ---------------------------------------------------------------- közös segédfüggvények
create or replace function public._chat_json(x public.chat_messages, me uuid) returns json language sql immutable as $$
  select json_build_object('id', x.id, 'kind', x.kind, 'class_id', x.class_id, 'targets', x.targets,
    'author', x.author, 'teacher', x.from_teacher, 'mine', (me is not null and x.member_id is not distinct from me),
    'body', case when x.deleted_at is null then x.body else '' end, 'deleted', x.deleted_at is not null,
    'at', coalesce(x.publish_at, x.created_at), 'subject', case when x.deleted_at is null then x.subject end, 'category', x.category,
    'pinned', x.pinned, 'version', x.version, 'replies_on', x.replies_on, 'parent', x.parent_id)
$$;

-- látja-e most ez az osztály a közleményt
create or replace function public._chat_visible(x public.chat_messages, cls uuid) returns boolean language sql stable set search_path = public as $$
  select x.kind = 'announce' and x.archived_at is null and coalesce(x.publish_at, x.created_at) <= now()
    and coalesce(x.publish_at, x.created_at) > now() - interval '120 days' and (cardinality(x.targets) = 0 or cls = any(x.targets))
$$;

-- a diák üzeneteinek közös korlátja; tranzakciónként egyszerre csak egy kérést enged át diákonként
create or replace function public._chat_limit(m uuid, b text) returns void language plpgsql security definer set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('chat:' || m::text, 0));
  if b = '' then raise exception 'Üres üzenet.'; end if;
  if char_length(b) > 1000 then raise exception 'Legfeljebb 1000 karakter.'; end if;
  if exists (select 1 from public.chat_messages where member_id = m and created_at > now() - interval '3 seconds') then
    raise exception 'Kicsit lassabban: várj pár másodpercet.'; end if;
  if (select count(*) from public.chat_messages where member_id = m and created_at > now() - interval '10 minutes') >= 40 then
    raise exception 'Túl sok üzenet rövid idő alatt. Próbáld később.'; end if;
end $$;

-- ---------------------------------------------------------------- diák
create or replace function public.chat_feed(p_token uuid, p_after_class bigint default 0, p_after_ann bigint default 0)
returns json language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; cls json; ann json; rep json; dir json; rd json;
begin
  m := public._chat_member(p_token);
  select coalesce(json_agg(public._chat_json(x, m.id) order by x.id), '[]') into cls from (
    select * from public.chat_messages where kind = 'class' and class_id = m.class_id and id > coalesce(p_after_class, 0)
    order by id desc limit 200) x;
  select coalesce(json_agg(public._chat_json(x, m.id) order by coalesce(x.publish_at, x.created_at), x.id), '[]') into ann from (
    select c.* from public.chat_messages c where c.kind = 'announce' and public._chat_visible(c, m.class_id) and c.id > coalesce(p_after_ann, 0)
    order by coalesce(c.publish_at, c.created_at) desc limit 100) x;
  -- hozzászólások: a saját osztályé és a tanár mindenkinek szóló válaszai
  select coalesce(json_agg(public._chat_json(x, m.id) order by x.id), '[]') into rep from (
    select r.* from public.chat_messages r join public.chat_messages p on p.id = r.parent_id
    where r.kind = 'reply' and r.deleted_at is null and p.deleted_at is null and public._chat_visible(p, m.class_id) and (r.class_id is null or r.class_id = m.class_id)
    order by r.id desc limit 400) x;
  select coalesce(json_agg(public._chat_json(x, m.id) order by x.id), '[]') into dir from (
    select * from public.chat_messages where kind = 'direct' and private_member = m.id order by id desc limit 200) x;
  select coalesce(json_agg(r.message_id), '[]') into rd from public.chat_ann_reads r join public.chat_messages x on x.id = r.message_id and x.version = r.version where r.member_id = m.id;
  return json_build_object('class', cls, 'announce', ann, 'replies', rep, 'direct', dir, 'read', rd, 'v', 2);
end $$;

create or replace function public.chat_send(p_token uuid, p_body text) returns json language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; b text := btrim(coalesce(p_body, '')); r public.chat_messages%rowtype;
begin
  m := public._chat_member(p_token); perform public._chat_limit(m.id, b);
  insert into public.chat_messages (kind, class_id, member_id, author, body) values ('class', m.class_id, m.id, m.nickname, b) returning * into r;
  return public._chat_json(r, m.id);
end $$;

-- hozzászólás egy látható közleményhez: a saját osztály és a tanár látja
create or replace function public.chat_reply(p_token uuid, p_parent bigint, p_body text) returns json language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; b text := btrim(coalesce(p_body, '')); p public.chat_messages%rowtype; r public.chat_messages%rowtype;
begin
  m := public._chat_member(p_token);
  select * into p from public.chat_messages where id = p_parent and deleted_at is null;
  if not found or not public._chat_visible(p, m.class_id) then raise exception 'Ez a közlemény már nem érhető el.'; end if;
  if not p.replies_on then raise exception 'Ehhez a közleményhez nem lehet hozzászólni.'; end if;
  perform public._chat_limit(m.id, b);
  insert into public.chat_messages (kind, parent_id, class_id, member_id, author, body) values ('reply', p.id, m.class_id, m.id, m.nickname, b) returning * into r;
  return public._chat_json(r, m.id);
end $$;

-- üzenet a tanárnak: az osztálytársak nem látják
create or replace function public.chat_direct(p_token uuid, p_body text) returns json language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; b text := btrim(coalesce(p_body, '')); r public.chat_messages%rowtype;
begin
  m := public._chat_member(p_token); perform public._chat_limit(m.id, b);
  insert into public.chat_messages (kind, class_id, private_member, member_id, author, body) values ('direct', m.class_id, m.id, m.id, m.nickname, b) returning * into r;
  return public._chat_json(r, m.id);
end $$;

create or replace function public.chat_ann_read(p_token uuid, p_id bigint) returns void language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; p public.chat_messages%rowtype;
begin
  m := public._chat_member(p_token);
  select * into p from public.chat_messages where id = p_id and deleted_at is null;
  if not found or not public._chat_visible(p, m.class_id) then raise exception 'Ez a közlemény már nem érhető el.'; end if;
  insert into public.chat_ann_reads (message_id, member_id, version) values (p.id, m.id, p.version) on conflict do nothing;
end $$;

-- a régi felület hívja: a fül megnyitása az addigi közleményeket olvasottá teszi
create or replace function public.chat_mark_read(p_token uuid, p_class bigint, p_announce bigint) returns void language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._chat_member(p_token);
  insert into public.chat_reads (member_id, last_class, last_announce) values (m.id, coalesce(p_class, 0), coalesce(p_announce, 0))
  on conflict (member_id) do update set last_class = greatest(chat_reads.last_class, excluded.last_class),
    last_announce = greatest(chat_reads.last_announce, excluded.last_announce);
  if coalesce(p_announce, 0) > 0 then
    insert into public.chat_ann_reads (message_id, member_id, version)
      select x.id, m.id, x.version from public.chat_messages x where x.kind = 'announce' and x.id <= p_announce and public._chat_visible(x, m.class_id) on conflict do nothing;
  end if;
end $$;

create or replace function public.chat_mark_seen(p_token uuid, p_direct bigint, p_reply bigint) returns void language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype;
begin
  m := public._chat_member(p_token);
  insert into public.chat_reads (member_id, last_direct, last_reply) values (m.id, coalesce(p_direct, 0), coalesce(p_reply, 0))
  on conflict (member_id) do update set last_direct = greatest(chat_reads.last_direct, excluded.last_direct),
    last_reply = greatest(chat_reads.last_reply, excluded.last_reply);
end $$;

create or replace function public.chat_unread(p_token uuid) returns json language plpgsql security definer set search_path = public as $$
declare m public.class_members%rowtype; rd public.chat_reads%rowtype;
begin
  select cm.* into m from public.class_members cm join public.classes c on c.id = cm.class_id where cm.token = p_token and c.active;
  if not found or exists (select 1 from public.feature_classes where class_id = m.class_id and feature = 'nincs_chat') then
    return json_build_object('off', true, 'class', 0, 'announce', 0, 'direct', 0, 'reply', 0);
  end if;
  select * into rd from public.chat_reads where member_id = m.id;
  return json_build_object('off', false,
    'class', (select count(*) from public.chat_messages where kind = 'class' and class_id = m.class_id and deleted_at is null
              and id > coalesce(rd.last_class, 0) and member_id is distinct from m.id),
    'announce', (select count(*) from public.chat_messages x where x.kind = 'announce' and x.deleted_at is null and public._chat_visible(x, m.class_id)
              and not exists (select 1 from public.chat_ann_reads a where a.message_id = x.id and a.member_id = m.id and a.version = x.version)),
    'direct', (select count(*) from public.chat_messages where kind = 'direct' and private_member = m.id and from_teacher and deleted_at is null and id > coalesce(rd.last_direct, 0)),
    'reply', (select count(*) from public.chat_messages r join public.chat_messages p on p.id = r.parent_id where r.kind = 'reply' and r.from_teacher and r.deleted_at is null
              and p.deleted_at is null and r.id > coalesce(rd.last_reply, 0) and (r.class_id is null or r.class_id = m.class_id) and public._chat_visible(p, m.class_id)));
end $$;

-- ---------------------------------------------------------------- tanár
-- a régi felület listája: az archivált és az időzített közlemények nélkül
create or replace function public.chat_t_announces(p_after bigint default 0) returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return coalesce((select json_agg(public._chat_json(x, null) order by x.id) from (
    select * from public.chat_messages where kind = 'announce' and archived_at is null and coalesce(publish_at, created_at) <= now()
      and id > coalesce(p_after, 0) order by id desc limit 200) x), '[]');
end $$;

-- minden közlemény a hozzászólásokkal és az összesített olvasottsággal (nevek nélkül)
create or replace function public.chat_t_board() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return coalesce((select json_agg((public._chat_json(x, null)::jsonb || jsonb_build_object(
      'archived', x.archived_at is not null, 'scheduled', coalesce(x.publish_at, x.created_at) > now(), 'edited', x.updated_at,
      'audience', (select count(*) from public.class_members m join public.classes c on c.id = m.class_id and c.active
        where not coalesce(m.is_teacher, false) and (cardinality(x.targets) = 0 or m.class_id = any(x.targets))
          and not exists (select 1 from public.feature_classes f where f.class_id = c.id and f.feature = 'nincs_chat')),
      'read', (select count(*) from public.chat_ann_reads a join public.class_members m on m.id = a.member_id join public.classes c on c.id = m.class_id and c.active
        where a.message_id = x.id and a.version = x.version and not coalesce(m.is_teacher, false) and (cardinality(x.targets) = 0 or m.class_id = any(x.targets))
          and not exists (select 1 from public.feature_classes f where f.class_id = c.id and f.feature = 'nincs_chat')),
      'replies', coalesce((select jsonb_agg(public._chat_json(r, null)::jsonb order by r.id) from public.chat_messages r
        where r.kind = 'reply' and r.parent_id = x.id and r.deleted_at is null), '[]'))) order by x.id)
    from (select * from public.chat_messages where kind = 'announce' and deleted_at is null order by id desc limit 300) x), '[]');
end $$;

-- új közlemény (p_id null) vagy szerkesztés. p_all: mindenki; különben legalább egy osztály kell.
create or replace function public.chat_t_save(p_id bigint, p_version integer, p_all boolean, p_targets uuid[], p_subject text, p_body text,
  p_category text, p_pinned boolean, p_publish_at timestamptz, p_replies boolean, p_client uuid) returns json language plpgsql security definer set search_path = public as $$
declare s text := btrim(coalesce(p_subject, '')); b text := btrim(coalesce(p_body, '')); t uuid[]; o public.chat_messages%rowtype; r public.chat_messages%rowtype;
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  if s = '' or char_length(s) > 120 then raise exception 'A tárgy 1–120 karakter lehet.'; end if;
  if b = '' or char_length(b) > 1500 then raise exception 'Az üzenet 1–1500 karakter lehet.'; end if;
  if coalesce(p_category, '') not in ('general', 'task', 'deadline', 'event', 'system') then raise exception 'Ismeretlen kategória.'; end if;
  if coalesce(p_all, false) then t := '{}'; else
    t := array(select distinct u from unnest(coalesce(p_targets, '{}')) u where u is not null);
    if cardinality(t) = 0 then raise exception 'Válassz legalább egy címzettet.'; end if;
  end if;
  if p_id is null then
    if exists (select 1 from unnest(t) u where not exists (select 1 from public.classes c where c.id = u and c.active)) then raise exception 'Ismeretlen osztály a címzettek között.'; end if;
    if p_publish_at is not null and p_publish_at <= now() then raise exception 'Az időzítéshez jövőbeli időpontot válassz.'; end if;
    insert into public.chat_messages (kind, targets, from_teacher, author, author_id, subject, body, category, pinned, publish_at, replies_on, client_id)
    values ('announce', t, true, public._chat_teacher_name(), auth.uid(), s, b, p_category, coalesce(p_pinned, false), p_publish_at, coalesce(p_replies, true), p_client)
    on conflict (client_id) where client_id is not null do nothing returning * into r;
    if not found then select * into r from public.chat_messages where client_id = p_client; end if; -- ismételt beküldés: nem duplázunk
  else
    select * into o from public.chat_messages where id = p_id and kind = 'announce' and deleted_at is null for update;
    if not found then raise exception 'Ez a közlemény már nem létezik.'; end if;
    if o.version is distinct from p_version then raise exception 'A közleményt közben módosították. Nyisd meg újra a szerkesztést.'; end if;
    if exists (select 1 from unnest(t) u where u <> all(o.targets) and not exists (select 1 from public.classes c where c.id = u and c.active)) then raise exception 'Ismeretlen osztály a címzettek között.'; end if;
    -- a már megjelent közlemény időpontja nem változik, az időzítetté módosítható vagy azonnalivá tehető
    if coalesce(o.publish_at, o.created_at) <= now() then p_publish_at := o.publish_at;
    elsif p_publish_at is null then p_publish_at := now();
    elsif p_publish_at <= now() then raise exception 'Az időzítéshez jövőbeli időpontot válassz.'; end if;
    insert into public.chat_audit (message_id, by_user, action, old) values (o.id, auth.uid(), 'edit', to_jsonb(o));
    update public.chat_messages set targets = t, subject = s, body = b, category = p_category, pinned = coalesce(p_pinned, false), publish_at = p_publish_at,
      replies_on = coalesce(p_replies, true), updated_at = now(), version = o.version + (case when o.body <> b or o.subject is distinct from s then 1 else 0 end)
      where id = o.id returning * into r;
  end if;
  return public._chat_json(r, null);
end $$;

-- kiemelés és archiválás ki- és bekapcsolása (null: nem változik)
create or replace function public.chat_t_set(p_id bigint, p_pinned boolean, p_archived boolean) returns void language plpgsql security definer set search_path = public as $$
declare o public.chat_messages%rowtype;
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  select * into o from public.chat_messages where id = p_id and kind = 'announce' and deleted_at is null for update;
  if not found then raise exception 'Ez a közlemény már nem létezik.'; end if;
  insert into public.chat_audit (message_id, by_user, action, old) values (o.id, auth.uid(),
    case when p_archived is true then 'archive' when p_archived is false then 'restore' else 'pin' end, jsonb_build_object('pinned', o.pinned, 'archived_at', o.archived_at));
  update public.chat_messages set pinned = coalesce(p_pinned, pinned),
    archived_at = case when p_archived is null then archived_at when p_archived then coalesce(archived_at, now()) end, updated_at = now() where id = o.id;
end $$;

-- tanári hozzászólás: p_class null = a közlemény minden címzettje látja
create or replace function public.chat_t_reply(p_parent bigint, p_class uuid, p_body text) returns json language plpgsql security definer set search_path = public as $$
declare b text := btrim(coalesce(p_body, '')); p public.chat_messages%rowtype; r public.chat_messages%rowtype;
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  if b = '' or char_length(b) > 1000 then raise exception 'Az üzenet 1–1000 karakter lehet.'; end if;
  select * into p from public.chat_messages where id = p_parent and kind = 'announce' and deleted_at is null;
  if not found then raise exception 'Ez a közlemény már nem létezik.'; end if;
  if p_class is not null and cardinality(p.targets) > 0 and p_class <> all(p.targets) then raise exception 'Ez az osztály nem címzettje a közleménynek.'; end if;
  insert into public.chat_messages (kind, parent_id, class_id, from_teacher, author, author_id, body) values ('reply', p.id, p_class, true, public._chat_teacher_name(), auth.uid(), b) returning * into r;
  return public._chat_json(r, null);
end $$;

-- a diákok tanárnak írt üzenetei, beszélgetésenként
create or replace function public.chat_t_directs() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return coalesce((select json_agg(json_build_object('member', m.id, 'name', m.nickname, 'class', c.name, 'class_id', c.id, 'last', l.last, 'last_student', l.ls,
      'messages', (select json_agg(public._chat_json(x, null) order by x.id) from (select * from public.chat_messages where kind = 'direct' and private_member = m.id order by id desc limit 100) x)) order by l.last desc)
    from (select private_member, max(id) last, max(id) filter (where not from_teacher and deleted_at is null) ls from public.chat_messages where kind = 'direct' group by 1 order by 2 desc limit 200) l
    join public.class_members m on m.id = l.private_member join public.classes c on c.id = m.class_id), '[]');
end $$;

-- a tanár csak annak a diáknak válaszolhat, aki írt neki
create or replace function public.chat_t_direct_send(p_member uuid, p_body text) returns json language plpgsql security definer set search_path = public as $$
declare b text := btrim(coalesce(p_body, '')); m public.class_members%rowtype; r public.chat_messages%rowtype;
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  if b = '' or char_length(b) > 1000 then raise exception 'Az üzenet 1–1000 karakter lehet.'; end if;
  select * into m from public.class_members where id = p_member;
  if not found or not exists (select 1 from public.chat_messages where kind = 'direct' and private_member = p_member) then raise exception 'Nincs ilyen beszélgetés.'; end if;
  insert into public.chat_messages (kind, class_id, private_member, from_teacher, author, author_id, body) values ('direct', m.class_id, m.id, true, public._chat_teacher_name(), auth.uid(), b) returning * into r;
  return public._chat_json(r, null);
end $$;

-- a legutóbbi diáküzenetek sorszáma, a tanári olvasatlan-jelzéshez
create or replace function public.chat_t_inbox() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  return (select json_build_object('direct', coalesce(max(id) filter (where kind = 'direct'), 0), 'reply', coalesce(max(id) filter (where kind = 'reply'), 0))
    from public.chat_messages where kind in ('direct', 'reply') and not from_teacher and deleted_at is null);
end $$;

-- ---------------------------------------------------------------- jogosultságok
revoke all on function public._chat_visible(public.chat_messages, uuid), public._chat_limit(uuid, text) from public, anon, authenticated;
revoke all on function public.chat_reply(uuid, bigint, text), public.chat_direct(uuid, text), public.chat_ann_read(uuid, bigint), public.chat_mark_seen(uuid, bigint, bigint) from public;
grant execute on function public.chat_reply(uuid, bigint, text), public.chat_direct(uuid, text), public.chat_ann_read(uuid, bigint), public.chat_mark_seen(uuid, bigint, bigint) to anon, authenticated;
revoke all on function public.chat_t_board(), public.chat_t_save(bigint, integer, boolean, uuid[], text, text, text, boolean, timestamptz, boolean, uuid), public.chat_t_set(bigint, boolean, boolean),
  public.chat_t_reply(bigint, uuid, text), public.chat_t_directs(), public.chat_t_direct_send(uuid, text), public.chat_t_inbox() from public, anon;
grant execute on function public.chat_t_board(), public.chat_t_save(bigint, integer, boolean, uuid[], text, text, text, boolean, timestamptz, boolean, uuid), public.chat_t_set(bigint, boolean, boolean),
  public.chat_t_reply(bigint, uuid, text), public.chat_t_directs(), public.chat_t_direct_send(uuid, text), public.chat_t_inbox() to authenticated;
commit;
notify pgrst, 'reload schema';
