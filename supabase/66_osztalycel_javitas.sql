-- KorTér: a heti osztálycél kifizetésének javítása. Többször is lefuttatható.
-- Hiba: amikor egy osztály elérte a heti célt, a „coins” név kétértelmű volt (változó és oszlop), ezért a célt átlépő
-- helyes válasz mentése minden modulban hibával elakadt, és a bónuszt soha senki nem kapta meg.
do $z$
declare d text; regi text := 'update public.avatars set coins = coins + goalbonus'; uj text := 'update public.avatars av0 set coins = av0.coins + goalbonus';
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = '_hero_grant';
  if position(uj in d) > 0 then raise notice 'Már javítva van.'; return; end if;
  if position(regi in d) = 0 then raise exception 'A javítandó sor nem található, nem változtattam semmit.'; end if;
  execute replace(d, regi, uj);
end $z$;
