-- Forrás-gyakorló: idővonalas szűréshez évszámok és sáv (élesben: "forras_idovonal").
alter table public.sources add column if not exists year_from int;
alter table public.sources add column if not exists year_to int;
alter table public.sources add column if not exists scope text;   -- 'egyetemes' | 'magyar' | 'vegyes'
alter table public.sources add column if not exists origin text;  -- honnan származik (pl. „Érettségi 2012. május, középszint”)
create index if not exists sources_years on public.sources (year_from, year_to);
