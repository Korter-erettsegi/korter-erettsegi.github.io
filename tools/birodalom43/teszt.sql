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
declare w uuid; w2 uuid; s json; t bv_town%rowtype; o bv_town%rowtype; k int; a json; g0 int; n int; tid uuid; r jsonb := _bv_rules(); cr int; wr int;
begin
  -- egyjátékos
  w := bv_create(tk('A1'), null, '{"tipus":"solo","camp":"tatar","perc":0,"bots":[1,4],"szint":"kozep"}'); s := bv_state(tk('A1'), w, true);
  perform ok(s->>'state' = 'running' and json_array_length(s->'towns') = 3 and json_array_length(s->'map') = 37, 'egyjátékos világ elindul');
  perform hiba(format('select bv_state(tk(%L), %L)', 'A2', w), '%saját világa%'); perform hiba(format('select bv_state(tk(%L), %L)', 'B1', w), '%másik osztály%'); perform hiba(format('select bv_state(null, %L)', w), 'Lépj be%');
  -- építés, hibák, gyorsítás, visszavonás
  perform bv_act(tk('A1'), w, 'build', '{"b":"house","p":0}'); select * into t from bv_town where world_id = w and bot is null;
  perform ok(jsonb_array_length(t.q) = 1 and t.res[2] = 78, 'építés levonja a költséget');
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'build', '{"b":"farm","p":1}'), '%építőcsoport%'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'build', '{"b":"farm","p":99}'), '%telek%');
  perform bv_act(tk('A1'), w, 'cancel', '{"p":0}'); select * into t from bv_town where id = t.id; perform ok(t.q = '[]' and t.res[2] = 89, 'lemondás: a fele visszajön');
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'market', '{"r":1,"n":-5,"d":"sell"}'), '%mennyiség%');
  -- tanulás
  g0 := t.res[5]; cr := 0; wr := 0;
  for i in 1..24 loop a := bv_ask(tk('A1'), w, (array['ved','all','gaz','kul'])[1 + i % 4], (array['fogalom','evszam','krono','terkep'])[1 + (i / 4) % 4]);
    perform ok(json_array_length(a->'o') = 4 and length(a->>'q') > 10 and not (a::jsonb ? 'c'), 'kérdés: ' || left(a->>'q', 70));
    select (data->>'c')::int into k from bv_ask where town = t.id; if i % 6 = 0 then k := (k + 1) % 4; end if;
    a := bv_answer(tk('A1'), w, k); if (a->>'ok')::boolean then cr := cr + 1; else wr := wr + 1; end if; update bv_ask set at = now() - interval '5 s' where town = t.id;
  end loop;
  select * into t from bv_town where id = t.id; perform ok(cr = 20 and wr = 4 and t.learned = 20 and t.res[5] - g0 = (select sum(gold) from bv_earn where town = t.id), '20 jó válasz aranya pontos: +' || (t.res[5] - g0) || ', kutatás: ' || t.kp);
  perform hiba(format('select bv_answer(tk(%L), %L, 0)', 'A1', w), 'Nincs nyitott%');
  -- ismételt feladat csak jelképesen fizet
  update bv_ask set open = false, at = now() - interval '9 s' where town = t.id; perform bv_ask(tk('A1'), w, 'ved', 'fogalom'); select data->>'g' into g0 from bv_ask where town = t.id; perform ok(g0 = 4, 'új fogalom: 4 arany');
  -- KorTér-feladatok a háttérben
  select t2.member_id into tid from bv_town t2 where id = t.id; select * into t from bv_town where id = t.id;
  insert into hero_ledger(member_id, source, ref, units) values (tid, 'forras', 'x1', 5), (tid, 'forras', 'x1b', 5), (tid, 'belepes', 'nap', 0); insert into hero_ledger(member_id, source, ref, units) select tid, 'porgeto', null, 1 from generate_series(1, 30);
  insert into hero_ledger(member_id, source, ref, units) select tid, 'essze', null, 10 from generate_series(1, 5); insert into hero_ledger(member_id, source, ref, units, day) values (tid, 'forras', 'x1', 5, current_date + 1);
  perform bv_state(tk('A1'), w); select * into o from bv_town where id = t.id;
  perform ok(o.res[5] - t.res[5] = 2 * 12 + 12 * 5 + 3 * 18 and (o.kp->>'alt')::int - (t.kp->>'alt')::int = 2 * 4 + 12 + 3 * 6, 'háttérben szerzett jutalom: ismétlés és tömeges kattintás korlátozva');
  perform bv_state(tk('A1'), w); select * into t from bv_town where id = t.id; perform ok(t.res = o.res, 'ugyanaz nem fizet kétszer');
  -- kutatás és gyorsítás
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w, 'tech', '{"id":"bastya"}'), 'Előbb%'); perform bv_act(tk('A1'), w, 'tech', '{"id":"kovar"}');
  update bv_town set res = '{900,900,900,900,900}' where id = t.id; perform bv_act(tk('A1'), w, 'public', '{"k":"wall"}'); select * into t from bv_town where id = t.id; perform ok((t.q->0->>'left')::int = 2 and t.res[2] = 900 - 41, 'a kővárépítés olcsóbb és gyorsabb');
  perform bv_act(tk('A1'), w, 'speed', '{"p":-1,"n":5}'); select * into o from bv_town where id = t.id; perform ok((o.q->0->>'left')::int = 1, 'kutatási pont gyorsít');
  perform kor(w, 1); select * into t from bv_town where id = t.id; perform ok(t.fort = 1 and t.q = '[]', 'a fal elkészült');
  -- távollét: a tanács épít; kikapcsolva nem
  update bv_town set seen = -10 where id = t.id; perform kor(w, 12); select * into o from bv_town where id = t.id; perform ok(jsonb_array_length(o.q) + jsonb_array_length(o.b) > 6 or o.b <> t.b, 'távollétben a tanács épít');
  -- hosszú távollét
  update bv_world set fast_until = now() - interval '5 days', next_at = now() - interval '5 days' where id = w; select round into n from bv_world where id = w; for i in 1..6 loop perform _bv_tick(w); end loop;
  perform ok((select round from bv_world where id = w) between n + 48 and n + 49, 'öt nap távollét: 48 kör pótlás');
  -- közös világ: tanár és 31 diák, csapatok
  perform set_config('t.uid', '00000000-0000-0000-0000-000000000001', true); insert into teachers values ('00000000-0000-0000-0000-000000000001');
  w2 := bv_create(null, (select id from classes where name = 'A'), '{"tipus":"kozos","camp":"hunyadi","perc":45,"teams":2,"rival":true}'); perform set_config('t.uid', '', true);
  perform bv_admin(tk('A0'), w2, 'join'); for i in 1..31 loop perform bv_admin(tk('A' || i), w2, 'join'); end loop; perform hiba(format('select bv_admin(tk(%L), %L, %L)', 'A32', w2, 'join'), '%megtelt%');
  perform hiba(format('select bv_admin(tk(%L), %L, %L)', 'A3', w2, 'start'), '%vezetője%'); perform bv_admin(tk('A0'), w2, 'start');
  perform ok((select count(*) = 32 and count(distinct tile) = 32 and count(*) filter (where team = 1) = 16 from bv_town where world_id = w2), 'tanár + 31 diák két csapatban, mindenki külön helyen');
  perform ok((select min(_bv_dist(a.hq, a.hr, b.hq, b.hr)) >= 2 from bv_tile a, bv_tile b where a.world_id = w2 and b.world_id = w2 and a.owner is not null and b.owner is not null and a.n < b.n), 'a központok nem szomszédosak');
  perform bv_admin(tk('A0'), w2, 'pause'); perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'build', '{"b":"house","p":0}'), 'Szünet%'); perform bv_admin(tk('A0'), w2, 'resume');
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
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'push', json_build_object('n', k)), '%25 kör%'); update bv_world set round = 40 where id = w2;
  update bv_town set guard = 8 where id = t.id; perform bv_act(tk('A1'), w2, 'push', jsonb_build_object('n', k)); perform ok((select owner = t.id from bv_tile where world_id = w2 and n = k), 'erősebb fél megnyeri a határvitát');
  perform hiba(format('select bv_act(tk(%L), %L, %L, %L)', 'A1', w2, 'push', json_build_object('n', (select tile from bv_town where id = o.id))), '%szomszédos%');
  perform bv_act(tk('A1'), w2, 'set', '{"k":"tribute","v":"high"}'); perform bv_act(tk('A1'), w2, 'program', '{"k":"food"}'); perform bv_act(tk('A1'), w2, 'loc', '{"id":"town"}'); perform bv_act(tk('A1'), w2, 'guard', '{"n":-1}');
  perform kor(w2, 10); perform bv_act(tk('A1'), w2, 'event', '{"i":0}'); perform bv_act(tk('A1'), w2, 'pact', jsonb_build_object('to', (select case when a = t.id then c else a end from bv_pact where world_id = w2 and ok), 'k', 'break'));
  perform kor(w2, 100); s := bv_state(tk('A5'), w2); perform ok(s->>'state' = 'ended' and json_array_length(s->'result'->'towns') = 32 and json_array_length(s->'result'->'teams') = 2 and (select round from bv_world where id = w2) = 135, 'a 45 perces óra a 135. körben véget ér, csapateredménnyel');
  perform ok(not exists (select 1 from bv_town where (select min(v) from unnest(res) v) < 0 or pop < 0 or trust not between 0 and 100), 'nincs negatív készlet');
  perform ok((s->>'me')::jsonb ? 'net' and not (s->>'me')::jsonb ? 'member_id', 'az állapot nem ad ki belső azonosítót');
end $$;
set role anon; select hiba('select * from bv_town', '%permission denied%'), hiba('select _bv_rules()', '%permission denied%'), hiba('select _bv_finish(gen_random_uuid())', '%permission denied%'); reset role;
\echo MINDEN TESZT RENDBEN
