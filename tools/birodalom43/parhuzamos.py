#!/usr/bin/env python3
"""Párhuzamos hívások valódi, külön kapcsolatokkal (T04, T08, L02, W02) és terhelés (U04). A teszt.sql után, ugyanazon a helyi adatbázison."""
import psycopg, threading, time, json, sys
DSN = sys.argv[1] if len(sys.argv) > 1 else 'host=/tmp port=5544 user=postgres dbname=k'
c = lambda: psycopg.connect(DSN, autocommit=True); m = c(); q = lambda s, a=(): m.execute(s, a).fetchone()
def par(jobs):
    out = [None] * len(jobs)
    def f(i, s, a):
        with c() as k:
            try: out[i] = k.execute(s, a).fetchone()[0]
            except psycopg.Error as e: out[i] = 'HIBA: ' + (e.diag.message_primary or '')
    T = [threading.Thread(target=f, args=(i, *j)) for i, j in enumerate(jobs)]; [t.start() for t in T]; [t.join() for t in T]; return out
tok = lambda n: q("select token from class_members where nickname=%s", (n,))[0]
A = tok('B1'); w = q("select bv_create(%s,null,%s)", (A, '{"tipus":"solo","camp":"free","perc":45,"bots":[2,3]}'))[0]; t = q("select id from bv_town where world_id=%s and member_id is not null", (w,))[0]
m.execute("update bv_world set next_at=now()-interval '1 second' where id=%s", (w,)); par([("select (bv_state(%s,%s)->>'round')", (A, w))] * 8); assert q("select round from bv_world where id=%s", (w,))[0] == 1; print('T04 nyolc egyidejű hívás: egyetlen kör')
m.execute("update bv_town set res='{150,40,20,0,10}', b='[{\"p\":5,\"b\":\"hall\",\"l\":2}]' where id=%s", (t,)); r = par([("select bv_act(%s,%s,'build',%s)->>'msg'", (A, w, '{"b":"storage","p":%d}' % i)) for i in (1, 2)]); assert sum(str(x).startswith('HIBA') for x in r) == 1 and q("select min(v) from bv_town, unnest(res) v where id=%s", (t,))[0] >= 0, r; print('T08 két egyidejű vásárlás: egy siker, egy elutasítás')
g = q("select gold from bv_town where id=%s", (t,))[0]; m.execute("insert into source_attempts(member_id,source_id,score,max) select member_id, gen_random_uuid(), 9, 10 from bv_town where id=%s", (t,)); par([("select bv_state(%s,%s)->>'round'", (A, w))] * 8); assert q("select gold from bv_town where id=%s", (t,))[0] == g + 12; print('L02 nyolc egyidejű lekérdezés: egy jóváírás')
# 32 ember + 8 gép
cl = q("select id from classes where name='B'")[0]; H = tok('B0'); w = q("select bv_create(%s,null,%s)", (H, json.dumps(dict(tipus='kozos', camp='free', perc=45, bots=[1, 2, 3, 4] * 2))))[0]; P = [tok(f'B{i}') for i in range(0, 32)]
assert not [x for x in par([("select bv_admin(%s,%s,'join')", (p, w)) for p in P[1:]]) if str(x).startswith('HIBA')]; q("select bv_admin(%s,%s,'start')", (H, w)); assert q("select count(distinct tile), count(*) from bv_town where world_id=%s", (w,)) == (40, 40); print('W02 31 egyidejű csatlakozás: 40 külön hely')
L = []
for n in range(40):
    m.execute("update bv_world set next_at=now()-interval '1 second' where id=%s", (w,)); t0 = time.time(); r = par([("select bv_state(%s,%s)->>'round'", (p, w)) for p in P]); L.append(time.time() - t0); assert set(r) == {str(n + 1)}, set(r)
t0 = time.time(); [q("select bv_state(%s,%s)", (p, w)) for p in P]; print(f'U04 32 játékos egyszerre + 8 gép, 40 kör: a teljes osztály kiszolgálása átlag {sum(L)/40*1000:.0f} ms, legrosszabb {max(L)*1000:.0f} ms; egy lekérdezés {(time.time()-t0)/32*1000:.0f} ms (2 magos tesztgép)')
