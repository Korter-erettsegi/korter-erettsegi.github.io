-- A választott szoba megjegyzése diákonként / tanáronként (élesben: "szoba_megjegyzes").
create table if not exists public.room_prefs (owner text primary key, era text not null, updated_at timestamptz not null default now());
alter table public.room_prefs enable row level security;
create or replace function public._room_owner(p_token uuid) returns text
language plpgsql stable security definer set search_path = public as $$
declare mid uuid;
begin
  if p_token is not null then
    select m.id into mid from public.class_members m where m.token = p_token;
    if mid is null then raise exception 'Érvénytelen belépés.'; end if;
    return 'm:' || mid::text;
  end if;
  if auth.uid() is null then raise exception 'Nincs belépve.'; end if;
  return 't:' || auth.uid()::text;
end $$;
create or replace function public.room_get(p_token uuid default null) returns text
language plpgsql stable security definer set search_path = public as $$
begin return (select era from public.room_prefs where owner = public._room_owner(p_token)); end $$;
create or replace function public.room_set(p_token uuid, p_era text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_era !~ '^[a-z]{2,20}$' then raise exception 'Hibás szoba.'; end if;
  insert into public.room_prefs (owner, era, updated_at) values (public._room_owner(p_token), p_era, now())
  on conflict (owner) do update set era = excluded.era, updated_at = now();
end $$;
grant execute on function public.room_get(uuid) to anon, authenticated;
grant execute on function public.room_set(uuid, text) to anon, authenticated;
