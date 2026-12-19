-- Gépi szintek és a tanulás hatása: 4 játék, 10 gép, 135 kör. Két haladó „tanul” a 40 arany / 15 kutatási pont keretig.
\set QUIET 1
insert into classes(name) values ('A'); insert into class_members(class_id, nickname) select id, 'A0' from classes;
do $$
#variable_conflict use_column
declare w uuid; r jsonb := _bv_rules(); t uuid; th text; begin
 for j in 1..4 loop
 w := bv_create((select token from class_members limit 1), null, '{"tipus":"kozos","camp":"free","perc":45,"capg":40,"capk":15,"bots":[1,1,2,2,3,3,3,3,4,4]}'); delete from bv_town where world_id = w and member_id is not null; perform _bv_start(w);
 for i in 1..135 loop update bv_world set next_at = now() - interval '1 second' where id = w and state = 'running'; perform _bv_tick(w);
  for t in select id from bv_town where world_id = w and bot = 3 order by color limit 2 loop
   if i % 6 = 0 then update bv_town set gold = gold + least(4, 40 - tg), tg = tg + least(4, 40 - tg), kp = kp || jsonb_build_object('alt', (kp->>'alt')::int + least(2, 15 - tk)), tk = tk + least(2, 15 - tk) where id = t; end if;
   foreach th in array '{nyomasos,ceh,irasbeli}'::text[] loop perform _bv_try((select z from bv_world z where id = w), t, 'tech', jsonb_build_object('id', th), r); end loop;
   perform _bv_try((select z from bv_world z where id = w), t, 'goldbuy', '{"r":3}', r);
  end loop; end loop;
 raise info '%', (select string_agg(z, '  ') from (select bot || case when tk > 0 then '+tanul' else '' end || ': ' || round(avg(score)) || ' (' || min(score) || '–' || max(score) || ', stratégia ' || round(avg(score - 2 * (m->>'k')::int)) || ')' z from bv_town where world_id = w group by bot, tk > 0 order by avg(score)) q);
 end loop; end $$;
