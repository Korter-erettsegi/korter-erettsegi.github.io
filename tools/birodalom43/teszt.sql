-- A 4.3-as motor szabálytesztje (helyi Postgres, stub.sql + lex.py + 65_birodalom43.sql után). Hiba esetén megáll.
\set QUIET 1
\pset pager off
create or replace function tk(n text) returns uuid language sql as $$ select token from class_members where nickname = n $$;
create or replace function kor(w uuid, n int) returns void language plpgsql as $$ begin for i in 1..n loop update bv_world set next_at = now() - interval '1 second' where id = w and state = 'running'; perform _bv_tick(w); end loop; end $$;
create or replace function hiba(q text, minta text) returns void language plpgsql as $$ begin execute q; raise exception 'NEM DOBOTT HIBÁT: %', q; exception when others then if sqlerrm not like minta then raise exception 'más hiba: % (várt: %) %', sqlerrm, minta, q; end if; end $$;
create or replace function ok(b boolean, m text) returns void language plpgsql as $$ begin if b is not true then raise exception 'HIBA: %', m; end if; raise info 'jó: %', m; end $$;
insert into classes(name) values ('A'), ('B'); insert into class_members(class_id, nickname, is_teacher) select id, name || g, g = 0 from classes, generate_series(0, 34) g; insert into avatars(member_id) select id from class_members;
do $$
#variable_conflict use_column
declare w uuid; w2 uuid; w3 uuid; s json; t bv_town%rowtype; o bv_town%rowtype; k int; a json; g0 int; n int; tid uuid; r jsonb := _bv_rules(); cr int; wr int;
begin
  -- egyjátékos
  w := bv_create(tk('A1'), null, '{"tipus":"solo","camp":"tatar","perc":0,"capg":200,"capk":60,"bots":[1,4],"szint":"kozep"}'); s := bv_state(tk('A1'), w, true);
  perform ok(s->>'state' = 'running' and json_array_length(s->'towns') = 3 and json_array_length(s->'map') = 48, 'egyjátékos világ elindul');
  perform hiba(format('select bv_state(tk(%L), %L)', 'A2', w), '%saját világa%'); perform hiba(format('select bv_state(tk(%L), %L)', 'B1', w), '%másik osztály%'); perform hiba(format('select bv_state(null, %L)', w), 'Lépj be%');
  -- nevek
  perform bv_admin(tk('A1'), w, 'name', '{"town":"  Új   Nagykálló ","empire":"Szabolcsi Birodalom"}'); select * into t from bv_town where world_id = w and bot is null;
  perform ok(t.town = 'Új Nagykálló' and t.empire = 'Szabolcsi Birodalom' and (select name from bv_tile where world_id = w and n = t.tile) = t.town, 'település és birodalom elnevezése');
  perform hiba(format('select bv_admin(tk(%L), %L, %L, %L)', 'A1', w, 'name', '{"town":"<b>x</b>"}'), '%2–24%'); perform hiba(format('select bv_admin(tk(%L), %L, %L, %L)', 'A1', w, 'name', json_build_object('town', (select town from bv_town where world_id = w and bot = 4))), 'Ilyen nevű%');
  perform ok((select count(*) from bv_tile where world_id = w and kind = 'rev') = 6 and (select s->>'lay' from bv_world where id = w) = '0', 'a mezők a tájképből jönnek');
  -- építés, hibák, gyorsítás, visszavonás
  perform bv_act(tk('A1'), w, 'build', '{"b":"house","p":0}'); select * into t from bv_town where world_id = w and bot is null;
  perform ok(jsonb_array_length(t.q) = 1 and t.res[2] = 78, 'építés levonja a költséget');
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'build', '{"b":"farm","p":1}'), '%építőcsoport%'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'build', '{"b":"farm","p":99}'), '%telek%');
  perform bv_act(tk('A1'), w, 'cancel', '{"p":0}'); select * into t from bv_town where id = t.id; perform ok(t.q = '[]' and t.res[2] = 89, 'lemondás: a fele visszajön');
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'market', '{"r":1,"n":-5,"d":"sell"}'), '%mennyiség%');
  -- sorba tett építkezés
  perform bv_act(tk('A1'), w, 'build', '{"b":"house","p":0}'); perform bv_act(tk('A1'), w, 'plan', '{"b":"farm","p":1}'); perform kor(w, 4); select * into t from bv_town where id = t.id;
  perform ok(t.plan = '[]' and exists (select 1 from jsonb_array_elements(t.b || t.q) e where e->>'b' = 'farm' and e->>'p' = '1'), 'T01/T02 sorba tett építkezés magától elindul, a világ kattintás nélkül halad');
  -- megismételt parancs
  update bv_town set res = '{150,150,150,150,150}', q = '[]' where id = t.id; update bv_town set b = b || '[{"p":8,"b":"market","l":1}]' where id = t.id;
  perform bv_act(tk('A1'), w, 'market', '{"r":2,"n":5,"d":"sell"}', 'k1'); perform bv_act(tk('A1'), w, 'market', '{"r":2,"n":5,"d":"sell"}', 'k1'); select * into t from bv_town where id = t.id; perform ok(t.res[2] = 145, 'T08 azonos kulcsú parancs egyszer von le');
  -- tanulás: a szerver kérdez és ellenőriz
  g0 := t.gold; cr := 0; wr := 0;
  for i in 1..24 loop a := bv_ask(tk('A1'), w, (array['ved','all','gaz','kul'])[1 + i % 4], (array['fogalom','evszam','krono','terkep'])[1 + (i / 4) % 4]);
    perform ok(json_array_length(a->'o') = 4 and length(a->>'q') > 10 and not (a::jsonb ? 'c'), 'kérdés: ' || left(a->>'q', 70));
    select (data->>'c')::int into k from bv_ask where town = t.id; if i % 6 = 0 then k := (k + 1) % 4; end if;
    a := bv_answer(tk('A1'), w, k); if (a->>'ok')::boolean then cr := cr + 1; else wr := wr + 1; if (a->>'gold')::int <> 0 then raise exception 'rossz válasz fizetett'; end if; end if; update bv_ask set at = now() - interval '5 s' where town = t.id;
  end loop;
  select * into t from bv_town where id = t.id; perform ok(cr = 20 and wr = 4 and t.learned = 20 and t.gold - g0 = (select sum(gold) from bv_earn where town = t.id) and t.res[5] = 155, 'L01 jóváírás pontos, a pénz külön: +' || (t.gold - g0) || ' arany, ' || t.kp);
  perform hiba(format('select bv_answer(tk(%L), %L, 0)', 'A1', w), 'Nincs nyitott%');
  update bv_ask set open = true, ref = (select ref from bv_earn where town = t.id and src = 'tudas' limit 1), attempt = gen_random_uuid() where town = t.id; g0 := t.gold; perform bv_answer(tk('A1'), w, (select (data->>'c')::int from bv_ask where town = t.id)); select * into t from bv_town where id = t.id; perform ok(t.gold = g0, 'L06 ugyanaz a feladat új próbával nem fizet');
  -- igazolt KorTér-értékelések
  tid := t.member_id; insert into hero_ledger(member_id, source, ref, units) select tid, 'porgeto', null, 1 from generate_series(1, 30); insert into hero_ledger(member_id, source, ref, units) values (tid, 'essze', null, 10);
  perform bv_state(tk('A1'), w); select * into o from bv_town where id = t.id; perform ok(o.gold = t.gold and o.kp = t.kp, 'L03 csak böngészőből jelentett eredmény: 0 arany, 0 kutatás');
  insert into source_attempts(member_id, source_id, score, max) values (tid, '00000000-0000-0000-0000-0000000000f1', 8, 10), (tid, '00000000-0000-0000-0000-0000000000f2', 2, 10), ((select id from class_members where nickname = 'A9'), '00000000-0000-0000-0000-0000000000f3', 9, 10);
  insert into quiz_attempts(member_id, assignment_id, score, max, finished_at) values (tid, gen_random_uuid(), 4, 10, clock_timestamp()); insert into hp_q(member_id, source_id, correct, answered_at) values (tid, 't5', true, clock_timestamp()), (tid, 't6', false, clock_timestamp());
  perform bv_state(tk('A1'), w); select * into o from bv_town where id = t.id; perform ok(o.gold - t.gold = 12 + 4 * 5 + 5 and (o.kp->>'alt')::int - (t.kp->>'alt')::int = 4 + 4 + 1, 'L01/L03 igazolt forráselemzés, kvíz, Hőspróba fizet; gyenge és más tanulóé nem');
  insert into source_attempts(member_id, source_id, score, max) values (tid, '00000000-0000-0000-0000-0000000000f1', 10, 10); perform bv_state(tk('A1'), w); perform bv_state(tk('A1'), w); select * into t from bv_town where id = t.id; perform ok(t.gold = o.gold, 'L02/L06 ismételt megoldás és ismételt lekérdezés nem fizet újra');
  -- két világ: csak a megnyitott kapja
  w3 := bv_create(tk('A1'), null, '{"tipus":"solo","camp":"free","perc":0,"capg":10,"capk":3,"bots":[1]}'); perform bv_state(tk('A1'), w3); insert into source_attempts(member_id, source_id, score, max) values (tid, '00000000-0000-0000-0000-0000000000f4', 10, 10);
  perform bv_state(tk('A1'), w3); perform bv_state(tk('A1'), w); select * into o from bv_town where id = t.id; perform ok(o.gold = t.gold and (select tg = 10 and tk = 3 from bv_town where world_id = w3 and member_id = tid), 'L05/L07 egy megoldás egy világban fizet, a keretig');
  -- esszé
  perform hiba(format('select bv_essay_send(tk(%L), %L, %L, %L)', 'A1', w, 'Mátyás', 'rövid'), '%300%'); perform bv_essay_send(tk('A1'), w, 'Mátyás király', repeat('A király jövedelmei nőttek. ', 20)); perform bv_state(tk('A1'), w); select * into o from bv_town where id = t.id; perform ok(o.gold = t.gold, 'L04 beadott esszé függőben: nincs jutalom');
  perform hiba(format('select bv_essays(tk(%L), %L)', 'A1', w), 'Csak tanár%'); perform hiba(format('select bv_admin(tk(%L), %L, %L, %L)', 'A1', w, 'essay', json_build_object('id', (select id from bv_essay), 'ok', true)), '%csak tanár%');
  perform set_config('t.uid', '00000000-0000-0000-0000-000000000001', true); insert into teachers values ('00000000-0000-0000-0000-000000000001'); perform bv_admin(null, w, 'essay', jsonb_build_object('id', (select id from bv_essay), 'ok', true, 'note', 'Jó!')); perform hiba(format('select bv_admin(null, %L, %L, %L)', w, 'essay', json_build_object('id', (select id from bv_essay), 'ok', true)), '%már értékelted%'); perform set_config('t.uid', '', true);
  select * into o from bv_town where id = t.id; perform ok(o.gold = t.gold + 18 and o.tk = t.tk + 6, 'L04 elfogadott esszé: +18 arany, +6 kutatás, egyszer');
  -- elköltés
  update bv_town set res = '{300,300,300,300,300}', b = b || '[{"p":12,"b":"storage","l":4}]', q = '[]', plan = '[]' where id = t.id; g0 := o.gold;
  perform bv_act(tk('A1'), w, 'goldbuy', '{"r":3}'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'goldbuy', '{"r":3}'), '%Körönként egyszer%'); select * into t from bv_town where id = t.id; perform ok(t.res[3] = 310 and t.gold = g0 - 5, '5 arany = 10 kő, körönként egyszer');
  perform bv_act(tk('A1'), w, 'build', '{"b":"stone","p":14}'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'speed', '{"p":14}'), '%legalább 4 körös%'); perform bv_act(tk('A1'), w, 'cancel', '{"p":14}');
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'tech', '{"id":"bastya"}'), 'Előbb%'); perform bv_act(tk('A1'), w, 'disc', '{"br":"gaz"}'); update bv_town set res = '{300,300,300,300,300}' where id = t.id; perform bv_act(tk('A1'), w, 'build', '{"b":"house","p":15}'); select * into t from bv_town where id = t.id; perform ok(t.res[2] = 300 - 20 and t.disc is null, '10% anyagkedvezmény egyszer'); perform bv_act(tk('A1'), w, 'cancel', '{"p":15}');
  update bv_town set fort = 1 where id = t.id;
  perform bv_act(tk('A1'), w, 'public', '{"k":"wall"}'); g0 := (select gold from bv_town where id = t.id); perform bv_act(tk('A1'), w, 'speed', '{"p":-1}'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'speed', '{"p":-1}'), '%már gyorsítottad%'); select * into t from bv_town where id = t.id; perform ok((t.q->0->>'left')::int = 3 and t.gold = g0 - 8, 'L09 gyorsítás: egyszer, legfeljebb 25%, 8 arany és 2 pont');
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'offer', '{"give":6,"give_n":5,"want":2,"want_n":5}'), 'Érvénytelen%'); perform kor(w, 3); select * into t from bv_town where id = t.id; perform ok(t.fort = 2, 'L11 arany nem adható át; a fal elkészült');
  -- távollét: a tanács épít; kikapcsolva nem
  update bv_town set seen = -50, auto = false, plan = '[]', q = '[]' where id = t.id; select * into t from bv_town where id = t.id; perform kor(w, 6); select * into o from bv_town where id = t.id; perform ok(o.b = t.b and o.q = '[]' and o.pop >= t.pop, 'L08 kérés nélkül nem épül semmi, de a népesség és a termelés nő'); update bv_town set auto = true where id = t.id; perform kor(w, 12); select * into o from bv_town where id = t.id; perform ok(jsonb_array_length(o.q) + jsonb_array_length(o.b) > 6 or o.b <> t.b, 'távollétben a tanács épít');
  -- megismételhető gépi döntések (A02)
  select json_agg(z order by color) into s from (select color, b, q, res, trust, tax, gov, loc, guard from bv_town where world_id = w) z; 
  begin perform kor(w, 8); select json_agg(z order by color) into a from (select color, b, q, res, trust, tax, gov, loc, guard from bv_town where world_id = w) z; raise exception 'vissza'; exception when raise_exception then if sqlerrm <> 'vissza' then raise; end if; end;
  perform kor(w, 8); select json_agg(z order by color) into s from (select color, b, q, res, trust, tax, gov, loc, guard from bv_town where world_id = w) z; perform ok(a::text = s::text, 'A02 azonos kezdőállapotból azonos gépi döntések');
  -- idő: éjszaka nem halad, hosszú távollét korlátos
  update bv_world set fast_until = '2000-01-01' where id = w; perform ok((_bv_next((select z from bv_world z where id = w), timestamptz '2027-01-12 19:45+01')) = timestamptz '2027-01-13 07:00+01' and (_bv_next((select z from bv_world z where id = w), timestamptz '2027-01-12 10:00+01')) = timestamptz '2027-01-12 10:30+01', 'T09 otthoni tempó csak 7 és 20 óra között');
  update bv_world set next_at = now() - interval '5 days' where id = w; select round into n from bv_world where id = w; for i in 1..6 loop perform _bv_tick(w); end loop; perform ok((select round from bv_world where id = w) - n between 20 and 28, 'öt nap távollét: legfeljebb egy nap pótlás (' || ((select round from bv_world where id = w) - n) || ' kör)');
  -- kézi körös mód
  w3 := bv_create(tk('A3'), null, '{"tipus":"solo","camp":"free","perc":0,"tick":0,"bots":[2]}'); update bv_world set created_at = now() - interval '1 day' where id = w3; s := bv_state(tk('A3'), w3); perform ok((s->>'round')::int = 0 and s->>'next_in' is null, 'kézi mód: magától nem telik'); perform bv_admin(tk('A3'), w3, 'next'); perform ok((select round from bv_world where id = w3) = 1, 'kézi körléptetés');
  -- közös világ: tanár és 31 diák, csapatok
  perform set_config('t.uid', '00000000-0000-0000-0000-000000000001', true); w2 := bv_create(null, (select id from classes where name = 'A'), '{"tipus":"kozos","camp":"hunyadi","perc":45,"teams":2,"rival":true,"capg":40,"capk":15}'); perform set_config('t.uid', '', true);
  perform bv_admin(tk('A0'), w2, 'join'); for i in 1..31 loop perform bv_admin(tk('A' || i), w2, 'join'); end loop; perform hiba(format('select bv_admin(tk(%L), %L, %L)', 'A32', w2, 'join'), '%megtelt%');
  perform set_config('t.uid', '00000000-0000-0000-0000-000000000001', true); for i in 1..8 loop perform bv_admin(null, w2, 'bot', '{"lvl":2}'); end loop; perform hiba(format('select bv_admin(null, %L, %L, %L)', w2, 'bot', '{"lvl":2}'), '%megtelt (40%'); perform set_config('t.uid', '', true);
  perform hiba(format('select bv_admin(tk(%L), %L, %L)', 'A3', w2, 'start'), '%vezetője%'); perform bv_admin(tk('A0'), w2, 'start');
  perform ok((select count(*) = 40 and count(distinct tile) = 40 and count(*) filter (where team = 1) = 20 from bv_town where world_id = w2), 'W01/W02 tanár, 31 diák és 8 gép, mindenki külön helyen');
  perform ok((select min(_bv_dist(a.hq, a.hr, b.hq, b.hr)) >= 2 from bv_tile a, bv_tile b where a.world_id = w2 and b.world_id = w2 and a.owner is not null and b.owner is not null and a.n < b.n), 'a központok nem szomszédosak');
  perform bv_admin(tk('A0'), w2, 'pause'); update bv_world set next_at = now() - interval '10 minutes' where id = w2; perform bv_state(tk('A4'), w2); perform ok((select round from bv_world where id = w2) = 0, 'T03 szünetben nem telik az idő'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'build', '{"b":"house","p":0}'), 'Szünet%'); perform bv_admin(tk('A0'), w2, 'resume'); perform bv_state(tk('A4'), w2); perform ok((select round from bv_world where id = w2) = 0, 'T03 folytatáskor nem zúdul rá az elmaradt idő');
  -- diplomácia, vásár, csatlakozás, határvita
  update bv_town set b = '[{"p":5,"b":"hall","l":3},{"p":1,"b":"market","l":1},{"p":2,"b":"farm","l":4},{"p":3,"b":"watch","l":2}]', res = '{400,400,400,400,400}', pop = 100, trust = 90 where world_id = w2;
  select * into t from bv_town where world_id = w2 and member_id = (select id from class_members where nickname = 'A1'); select * into o from bv_town z where z.world_id = w2 and z.team <> t.team limit 1;
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'pact', json_build_object('to', (select id from bv_town where world_id = w2 and team = t.team and id <> t.id limit 1))), '%csapatban%');
  perform bv_act(tk('A1'), w2, 'pact', jsonb_build_object('to', o.id)); perform bv_act((select token from class_members where id = o.member_id), w2, 'pact', jsonb_build_object('to', t.id)); perform ok((select ok from bv_pact where world_id = w2), 'szövetség létrejött');
  perform bv_act(tk('A1'), w2, 'offer', '{"give":2,"give_n":20,"want":3,"want_n":10}'); perform bv_act((select token from class_members where id = o.member_id), w2, 'take', jsonb_build_object('id', (select max(id) from bv_offer)));
  select * into o from bv_town where id = o.id; select * into t from bv_town where id = t.id; perform ok(t.res[2] = 380 and t.res[3] = 410 and o.res[2] = 420 and o.res[3] = 390, 'a vásár pontosan cserél');
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'offer', '{"give":2,"give_n":60,"want":3,"want_n":1}'), '%1:4%');
  select b.n into k from bv_tile b where b.world_id = w2 and b.owner is null and exists (select 1 from bv_tile m where m.world_id = w2 and m.owner = t.id and _bv_dist(m.hq, m.hr, b.hq, b.hr) = 1) limit 1;
  perform bv_act(tk('A1'), w2, 'annex', jsonb_build_object('n', k)); perform ok((select owner = t.id from bv_tile where world_id = w2 and n = k), 'falu csatlakozott');
  perform bv_act(tk('A1'), w2, 'gov', '{"id":"monarchy"}'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'gov', '{"id":"constitutional"}'), '%korhoz nem illik%'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'gov', '{"id":"estates"}'), '%kevés idő%');
  select * into o from bv_town z where z.world_id = w2 and z.team <> t.team and z.id <> o.id limit 1; update bv_tile set owner = o.id, safe_until = 0 where world_id = w2 and n = k; 
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'push', json_build_object('n', k)), 'Kezdővédelem%'); update bv_world set round = 40 where id = w2; update bv_town set score = 100 where world_id = w2; update bv_town set score = 10 where id = o.id; perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'push', json_build_object('n', k)), '%sokkal gyengébb%'); update bv_town set score = 100, gold = 33, kp = '{"gaz":0,"ved":5,"all":0,"kul":0,"alt":2}' where id = o.id; perform bv_admin(tk('A0'), w2, 'rule', '{"rival":false}'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'push', json_build_object('n', k)), '%nincs határvita%'); perform bv_admin(tk('A0'), w2, 'rule', '{"rival":true}'); perform ok((select s->>'capg' from bv_world where id = w2) = '40', 'P03 tanári kapcsoló');
  update bv_town set guard = 8 where id = t.id; perform bv_act(tk('A1'), w2, 'push', jsonb_build_object('n', k)); perform ok((select owner = t.id from bv_tile where world_id = w2 and n = k), 'erősebb fél megnyeri a határvitát'); perform ok(bv_state(tk('A2'), w2)->'moves'->0->>0 = k::text, 'a határvita látszik a térképen'); perform ok((select gold = 33 and kp->>'ved' = '5' and tile is not null from bv_town where id = o.id), 'P02/L11 a vesztes aranya, kutatása és központja megmarad');
  perform bv_admin(tk('A2'), w2, 'name', jsonb_build_object('town', 'Kisvár', 'id', t.id)); perform ok((select town from bv_town where id = t.id) <> 'Kisvár' and (select town from bv_town where world_id = w2 and member_id = (select id from class_members where nickname = 'A2')) = 'Kisvár', 'diák csak a sajátját nevezheti át'); perform bv_admin(tk('A0'), w2, 'name', jsonb_build_object('town', 'Javított', 'id', t.id)); perform ok((select town from bv_town where id = t.id) = 'Javított', 'a tanár javíthat nevet');
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'push', json_build_object('n', (select tile from bv_town where id = o.id))), '%szomszédos%');
  perform bv_act(tk('A1'), w2, 'set', '{"k":"tribute","v":"high"}'); perform bv_act(tk('A1'), w2, 'program', '{"k":"food"}'); perform bv_act(tk('A1'), w2, 'loc', '{"id":"town"}'); perform bv_act(tk('A1'), w2, 'guard', '{"n":-1}');
  perform kor(w2, 1); perform bv_act(tk('A1'), w2, 'event', '{"i":0}'); perform bv_act(tk('A1'), w2, 'pact', jsonb_build_object('to', (select case when a = t.id then c else a end from bv_pact where world_id = w2 and ok), 'k', 'break'));
  perform kor(w2, 100); s := bv_state(tk('A5'), w2); perform ok(s->>'state' = 'ended' and json_array_length(s->'result'->'towns') = 40 and json_array_length(s->'result'->'teams') = 2 and (select round from bv_world where id = w2) = 135, 'T07 a 45 perces óra a 135. körben véget ér, csapateredménnyel'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'guard', '{"n":1}'), '%véget ért%'); perform ok((select max(score) <= 1000 and min(score) > 0 from bv_town where world_id = w2) and (select bool_and(m ? 'k') from bv_town where world_id = w2), 'U05 a pontszám öt mutatóból áll');
  perform ok((select bool_and((z->>'learned') is null and (z->>'tg') is null and (z->>'wrong') is null) from json_array_elements(s->'towns') z where z->>'name' <> 'A5'), 'U03 diák nem látja mások próbálkozásait');
  perform ok(not exists (select 1 from bv_town where (select min(v) from unnest(res) v) < 0 or pop < 0 or trust not between 0 and 100), 'nincs negatív készlet');
  perform ok((s->>'me')::jsonb ? 'net' and not (s->>'me')::jsonb ? 'member_id', 'az állapot nem ad ki belső azonosítót');
end $$;
set role anon; select hiba('select * from bv_town', '%permission denied%'), hiba('select _bv_rules()', '%permission denied%'), hiba('select _bv_finish(gen_random_uuid())', '%permission denied%'); reset role;
\echo MINDEN TESZT RENDBEN
