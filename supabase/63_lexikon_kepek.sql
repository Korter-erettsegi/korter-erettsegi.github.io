-- Képes lexikon: tanári jóváhagyás a képekhez (a lexikon és a képjegyzék nem változik; ez csak ellenőrzési állapot)
create table if not exists public.lex_kep_review (
  id text primary key,                       -- lexikai forrásazonosító
  status text not null check (status in ('jovahagyva', 'javitando')),
  note text,
  updated_at timestamptz not null default now()
);
alter table public.lex_kep_review enable row level security;
drop policy if exists "lex_kep_review: olvas" on public.lex_kep_review;
create policy "lex_kep_review: olvas" on public.lex_kep_review for select using (true);
grant select on public.lex_kep_review to anon, authenticated;

create or replace function public.lex_kep_review_set(p_id text, p_status text, p_note text default null) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_teacher() then raise exception 'Csak tanár.'; end if;
  if p_status is null or p_status = '' then delete from public.lex_kep_review where id = p_id; return; end if;
  insert into public.lex_kep_review (id, status, note, updated_at) values (p_id, p_status, p_note, now())
  on conflict (id) do update set status = excluded.status, note = excluded.note, updated_at = now();
end $$;
grant execute on function public.lex_kep_review_set(text, text, text) to authenticated;
