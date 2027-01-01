// Egy kereső mindenhez: leckék, fogalmak (lexikon), szóbeli tételek, érettségi feladatok, topográfia.
// A diák témát keres (pl. „Anjou”, „1848”), nem menüpontot – a találatok csoportosítva jönnek.
import { lapCim } from './fajlJegy.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from './supabase.js';
import { loadLexikaAll, normalize } from './data.js';
import { useAuth } from './App.jsx';
import { useFeatures, useEmeltAccess, useDemikAccess } from './features.js';
import { useAllowed, useSubject } from './subject.jsx';
import { EMELT_MID, DEMIK_MID } from './subject.jsx';

const abs = lapCim;
let indexP = null;

async function buildIndex({ token, teacher, oral, emelt, demik }) {
  const out = [];
  const add = (g, t, x, to, s) => out.push({ g, t, x, to, s, n: normalize(`${t} ${x || ''}`) });
  // a DEMIK-tananyag nem tantárgyhoz kötött: akkor is kereshető, ha az osztály a történelmet nem látja
  const subjOfMat = (m) => (m.m === DEMIK_MID ? null : m.s);
  const jobs = [
    supabase?.rpc('search_lessons').then(({ data }) => (data || []).filter((m) => (emelt || m.m !== EMELT_MID) && (demik || m.m !== DEMIK_MID)).forEach((m) => (m.ch || []).forEach((c) => {
      if (c.sub?.length) c.sub.forEach((lab, k) => add('lecke', lab, c.t, `/tanulas/${m.m}/${c.i}?al=${k}`, subjOfMat(m)));
      else add('lecke', c.t, m.l === 'alt' ? '5–8. évfolyam' : '', `/tanulas/${m.m}/${c.i}`, subjOfMat(m));
    }))),
    loadLexikaAll().then((lex) => lex.forEach((i) => add(i.c === 'évszám' ? 'evszam' : i.c === 'személy' ? 'szemely' : i.c === 'topográfia' ? 'hely' : 'fogalom', i.t, i.x, `/kovetelmenyek?q=${encodeURIComponent(i.t)}&s=${i.s}&c=${encodeURIComponent(i.c)}${i.l === 'alt' ? '&l=alt' : ''}`, i.s))),
    ...[['fgy', 'közép'], ['fgy-e', 'emelt']].map(([dir, lv]) => fetch(abs(`${dir}/tasks.json`)).then((r) => (r.ok ? r.json() : [])).then((ts) => {
      const seen = new Set();
      ts.forEach((t) => {
        if (t.topic) add('feladat', `${t.num}. feladat – ${t.topic}`, `${t.secT} · ${lv}szint`, `/erettsegi-feladatok/${t.id}`, 'tortenelem');
        if (!seen.has(t.sec + t.ch)) { seen.add(t.sec + t.ch); add('feladat', `${t.secT}`, `érettségi feladatok, ${lv}szint`, `/erettsegi-feladatok/${t.id}`, 'tortenelem'); }
      });
    }).catch(() => {})),
    import('./data/toriTopo.js').then(({ TOPO }) => TOPO.forEach((c) => c.items.forEach((p) => add('hely', p[0], `${c.title} – topográfia gyakorló`, '/erettsegi-feladatok/topografia', 'tortenelem')))).catch(() => {}),
  ];
  if (supabase && (oral || token)) {
    jobs.push((teacher
      ? supabase.from('oral_topics').select('id,idx,title,subject').eq('published', true)
      : supabase.rpc('oral_list', { p_token: token })
    ).then(({ data }) => (data || []).forEach((t) => add('szobeli', `${t.idx}. tétel: ${t.title}`, t.subject === 'foldrajz' ? 'szóbeli tétel, földrajz' : 'szóbeli tétel, történelem', `/szobeli/${t.id}`, t.subject))));
  }
  await Promise.all(jobs.map((j) => Promise.resolve(j).catch(() => {})));
  return out;
}

export const GROUPS = { lecke: '📚 Leckék', szobeli: '🎓 Szóbeli tételek', fogalom: '💡 Fogalmak', evszam: '📅 Évszámok', szemely: '👤 Személyek', hely: '📍 Helyek, topográfia', feladat: '✍️ Érettségi feladatok' };

// elore: ennek a tananyagnak a leckéi kerülnek a találatok elejére (Tanulok → Mesterséges intelligencia fül)
export default function Kereso({ autoFocus = false, compact = false, elore = '' }) {
  const { isTeacher, student } = useAuth();
  const has = useFeatures();
  const ok = useAllowed();
  // mindig csak a kiválasztott tantárgyban keres
  const [valasztott] = useSubject();
  const targy = ok.includes(valasztott) ? valasztott : ok[0] || 'tortenelem';
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(null);
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const nav = useNavigate();
  const oral = has('szobeli');
  const emelt = useEmeltAccess();
  const demik = useDemikAccess();
  const load = () => {
    if (idx) return;
    if (!indexP) indexP = buildIndex({ token: student?.token, teacher: isTeacher, oral, emelt, demik });
    indexP.then(setIdx);
  };
  useEffect(() => { const c = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); }; document.addEventListener('pointerdown', c); return () => document.removeEventListener('pointerdown', c); }, []);
  const res = useMemo(() => {
    const nq = normalize(q.trim());
    if (!idx || nq.length < 2) return [];
    const words = nq.split(/\s+/).filter(Boolean);
    const hits = idx.filter((r) => (!r.s || r.s === targy) && words.every((w) => r.n.includes(w)));
    // a címben (elején) talált előrébb
    const score = (r) => { const t = normalize(r.t); return (elore && r.to.includes(elore) ? -10 : 0) + (t.startsWith(words[0]) ? 0 : t.includes(words[0]) ? 1 : 2); };
    const by = {};
    hits.sort((a, b) => score(a) - score(b)).forEach((r) => { (by[r.g] ||= []).push(r); });
    return Object.keys(GROUPS).filter((g) => by[g]).map((g) => [g, by[g]]);
  }, [q, idx, targy, elore]);
  const first = res[0]?.[1]?.[0];
  return (
    <div className={`kereso${compact ? ' compact' : ''}`} ref={box}>
      <input type="search" value={q} autoFocus={autoFocus} placeholder={elore ? '🔍 Mit keresel? (pl. prompt, PRISMA, szerzői jog)' : (targy === 'foldrajz' ? '🔍 Mit keresel? (pl. monszun, korfa, Duna)' : '🔍 Mit keresel? (pl. Anjou, 1848, reformáció)')}
        onFocus={() => { load(); setOpen(true); }} onChange={(e) => { setQ(e.target.value); setOpen(true); load(); }}
        onKeyDown={(e) => { if (e.key === 'Enter' && first) { setOpen(false); nav(first.to); } if (e.key === 'Escape') setOpen(false); }}
        aria-label="Keresés a KorTérben" />
      {open && q.trim().length >= 2 && (
        <div className="kereso-res" role="listbox">
          {!idx && <p className="muted">Keresés előkészítése…</p>}
          {idx && !res.length && <p className="muted">{targy === 'foldrajz' ? 'Nincs találat a földrajzban. Próbálj rövidebb szót.' : 'Nincs találat a történelemben. Próbálj rövidebb szót (pl. „Anjou” az „Anjou-kor” helyett).'}</p>}
          {res.map(([g, list]) => (
            <div key={g} className="kereso-g">
              <b>{GROUPS[g]} <span className="muted">({list.length})</span></b>
              {list.slice(0, g === 'lecke' || g === 'szobeli' ? 6 : 4).map((r, k) => (
                <Link key={k} to={r.to} onClick={() => setOpen(false)}>
                  <span>{r.t}</span>{r.x && <small>{r.x.length > 110 ? `${r.x.slice(0, 108)}…` : r.x}</small>}
                </Link>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
