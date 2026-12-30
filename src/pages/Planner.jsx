// Óratervező és vázlatkészítő: egy tananyag-fejezetből (a Mentor kidolgozásából) többféle füzet-/táblavázlat és 45 perces óraterv.
// A vázlattípusok az érettségi értékelési szempontjait követik: tájékozódás térben és időben, szaknyelv (fogalmak),
// források használata, az eseményeket alakító tényezők (ok – következmény), személyek szerepe.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSubject, SubjectTabs, subjOf, getSubject, isExamMat, isDemikMat } from '../subject.jsx';
import { useExamAccess, useDemikAccess } from '../features.js';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { askAI } from '../ai.js';
import { useHero } from '../hero.jsx';
import { toast } from '../hero.jsx';
import { lessonPool } from '../lessonPool.js';
import { publicUrl } from '../upload.js';
import Plakat, { buildAndSave, loadSaved } from './Plakat.jsx';
import { Illusztralt, Kepregeny, Jegyzet, OkLanc, OtKerdes, Kartyak } from './PlannerExtra.jsx';

const yl = (y) => (y == null ? '' : y < 0 ? `Kr. e. ${-y}` : `${y}`);
const TYPES = [
  ['illusztralt', '🎨 Illusztrált vázlat (plakát)', 'Színes, rajzos összefoglaló dobozokkal, képpel, idővonallal – kérésre MI-vel rajzolt plakát is.'],
  ['kepregeny', '💬 Képregény', 'A téma 4–8 kockás képregényben, szövegbuborékokkal – kérésre megrajzolva is.'],
  ['jegyzet', '✍️ Órai jegyzet (füzetbe)', 'Rövid, lemásolható jegyzet vonalas lapon: dátum, cím, pontok, „Jegyezd meg!”, összefoglalás.'],
  ['oklanc', '➡️ Ok–okozati lánc', 'Folyamatábra: ok → következmény, ahogy az érettségin kifejtenéd.'],
  ['5kerdes', '❓ 5 kérdéses vázlat', 'Ki? Mi? Mikor? Hol? Miért? Mi lett belőle? – a legegyszerűbb magyarázáshoz.'],
  ['kartyak', '🃏 Tanulókártyák', 'Kivágható kártyák: elöl évszám / fogalom / név, hátul a magyarázat.'],
  ['pontokba', '📋 Klasszikus füzetvázlat', 'Címek, alpontok (I. / 1. / a), a kulcsfogalmak kiemelve – ahogy a táblára írnád.'],
  ['erettsegi', '🎯 Érettségi-szempontú vázlat', 'Az értékelési útmutató szempontjai szerint: idő, tér, fogalmak, személyek, okok és következmények.'],
  ['tablazat', '🧩 Táblázatos vázlat', 'Ok – esemény – következmény táblázat és a fogalmak két oszlopban.'],
  ['idovonal', '⏳ Idővonalas vázlat', 'Az események időrendben, a fő szakaszok elválasztva.'],
  ['terkep', '🕸️ Gondolattérkép', 'A téma középen, ágakon a fő pontok és a kulcsszavak.'],
  ['cornell', '🗒️ Cornell-jegyzet', 'Bal oldalt kérdések, jobb oldalt jegyzet, alul összegzés – önálló tanuláshoz.'],
  ['hianyos', '✏️ Hiányos vázlat (kitöltendő)', 'A klasszikus vázlat kipontozott fogalmakkal és évszámokkal – órai munkához, megoldókulccsal.'],
  ['oraterv', '🧑‍🏫 45 perces óraterv', 'Ráhangolás, feldolgozás, forráselemzés, rögzítés, ellenőrzés, házi feladat – időkerettel.'],
];

// diákok csak ezeket a vázlattípusokat használhatják; a többi (plakát, képregény, 5 kérdéses, hiányos vázlat, óraterv) csak a tanáré
const STUDENT_TYPES = ['jegyzet', 'oklanc', 'kartyak', 'pontokba', 'erettsegi', 'tablazat', 'idovonal', 'terkep', 'cornell'];

function cut(s, n) { const t = String(s || '').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; }

// a kulcsfogalmak kiemelése egy szövegben (vastag) vagy kipontozása (hiányos vázlat)
function mark(text, terms, blank) {
  if (!terms.length) return text;
  const esc = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
  const re = new RegExp(`(${esc.join('|')})`, 'gi');
  return String(text).split(re).map((part, i) => (i % 2 ? (blank ? <span key={i} className="pl-blank" data-k={part}>{'_'.repeat(Math.max(6, Math.min(16, part.length)))}</span> : <b key={i}>{part}</b>) : part));
}

export default function Planner() {
  const { isTeacher, student } = useAuth();
  const hero = useHero();
  const [imgs, setImgs] = useState([]);
  const [mats, setMats] = useState([]);
  const [subject] = useSubject();
  const examOk = useExamAccess();
  const [mat, setMat] = useState('');
  const [dg, setDg] = useState(null);
  const [chi, setChi] = useState('');
  const [ch, setCh] = useState(null);
  const [busy, setBusy] = useState('');
  const [type, setType] = useState(isTeacher ? 'illusztralt' : 'jegyzet');
  const [size, setSize] = useState('kozepes');
  const [key, setKey] = useState(false);
  const [srcs, setSrcs] = useState([]);
  const demikOk = useDemikAccess();

  useEffect(() => { let q = supabase.from('materials').select('id,title,folder,status,subject').order('title'); if (!isTeacher) q = q.eq('status', 'published'); q.then(({ data }) => setMats((data || []).filter((m) => !/^Diasorok/.test(m.folder || '')))); }, [isTeacher]);
  const loadDigest = async (id) => {
    setMat(id); setDg(null); setChi(''); setCh(null);
    if (!id) return;
    setBusy('A Mentor feldolgozza a tananyagot (első alkalommal kb. fél perc)…');
    try { setDg(await askAI({ action: 'digest', material_id: id })); } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };
  const loadChapter = async (i) => {
    setChi(i); setCh(null); setSrcs([]); setImgs([]);
    if (i === '') return;
    setBusy('A fejezet kidolgozása (első alkalommal kb. 30–60 mp)…');
    try {
      const chd = await askAI({ action: 'chapter', material_id: mat, idx: Number(i) });
      setCh(chd);
      if (student && !isTeacher) hero?.earn?.('vazlat', `${mat}:${i}`, 5, 'a vázlat elkészítéséért ✍️');
      const m = dg.chapters?.[Number(i)];
      // képek a vázlathoz: a téma tananyagaiból, diasoraiból és képi forrásaiból
      lessonPool({ ch: chd, meta: m || {}, matId: mat }).then((p) => setImgs([
        ...p.srcs.filter((x) => x.images?.length).slice(0, 4).map((x) => ({ url: publicUrl(x.images[0].path), caption: x.title })),
        ...p.imgs.slice(0, 4).map((x) => ({ url: x.url, caption: '' })),
      ]), () => {});
      if (m?.from != null) {
        let q = supabase.from('sources').select('id,title,year_from,year_to,scope,images').lte('year_from', m.to ?? m.from).gte('year_to', m.from).limit(40);
        if (m.scope === 'magyar' || m.scope === 'egyetemes') q = q.or(`scope.eq.${m.scope},scope.is.null`);
        const { data } = await q; setSrcs(data || []);
      }
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };

  const meta = dg?.chapters?.[Number(chi)] || {};
  const n = { rovid: [3, 3, 4], kozepes: [5, 4, 6], reszletes: [8, 6, 10] }[size]; // pontok / fejezetrész, fogalmak, évszámok
  const d = useMemo(() => {
    if (!ch) return null;
    const outline = (ch.outline || []).map((o) => ({ h: o.h, points: (o.points || []).slice(0, n[0]) }));
    const concepts = (ch.concepts || []).slice(0, n[1] * 2);
    const dates = [...(ch.dates || [])].sort((a, b) => (a.year ?? 0) - (b.year ?? 0)).slice(0, n[2]);
    const people = (ch.people || []).slice(0, n[1]);
    const places = (ch.places || []).slice(0, n[1]);
    const causes = (ch.causes || []).slice(0, n[1]);
    const terms = [...new Set([...concepts.map((c) => c.t), ...people.map((p) => p.n), ...dates.map((x) => x.when)].filter((t) => t && t.length > 2))];
    return { outline, concepts, dates, people, places, causes, terms, quiz: ch.quiz || [], steps: ch.steps || [] };
  }, [ch, size]);

  const title = meta.title || 'Vázlat';
  const matSubj = mats.find((m) => m.id === mat)?.subject || 'tortenelem';
  // tanár: a tananyag összes fejezetéhez plakát (a már mentetteket kihagyja); az ingyenes generátor miatt fejezetenként kb. 5 perc
  const [batch, setBatch] = useState(null);
  const stopBatch = useRef(false);
  const runBatch = async () => {
    if (!dg?.chapters?.length) return;
    if (!confirm(`Elkészítsem és elmentsem a plakátot mind a(z) ${dg.chapters.length} fejezethez? Fejezetenként kb. 5 perc; a már mentetteket kihagyom. Közben maradj ezen az oldalon (a lap lehet háttérben).`)) return;
    stopBatch.current = false;
    let made = 0;
    for (const c of dg.chapters) {
      if (stopBatch.current) break;
      if (await loadSaved(mat, c.idx)) continue;
      try {
        setBatch(`${c.idx + 1}/${dg.chapters.length}. ${c.title} – fejezet kidolgozása`);
        const chd = await askAI({ action: 'chapter', material_id: mat, idx: c.idx });
        await buildAndSave({ mat, idx: c.idx, title: c.title, subject: matSubj, ch: chd, meta: c, onStep: (st) => setBatch(`${c.idx + 1}/${dg.chapters.length}. ${c.title} – ${st}`) });
        made += 1;
      } catch (e) { toast(`${c.title}: ${e.message}`, 'bad'); }
    }
    setBatch(null);
    toast(`${made} plakát elkészült és elmentve.`, 'ok');
  };
  const copy = () => { const el = document.getElementById('pl-out'); if (el) navigator.clipboard.writeText(el.innerText).then(() => toast('Szöveg a vágólapon.', 'ok')); };

  if (!isTeacher && !student) return <div className="container page"><p>Lépj be a vázlatkészítéshez.</p></div>;
  const types = isTeacher ? TYPES : TYPES.filter(([k]) => STUDENT_TYPES.includes(k));
  const shown = types.some(([k]) => k === type) ? type : types[0][0];
  return (
    <div className="container page">
      {isTeacher && <p className="no-print"><Link to="/tanar">← Tanári felület</Link></p>}
      <h1 className="no-print">{isTeacher ? '📝 Óratervező és vázlatkészítő' : '📝 Vázlatkészítő'}</h1>
      <p className="lead no-print">Válassz egy feltöltött tananyagot és fejezetet: a Mentor kidolgozásából többféle füzetvázlatot és 45 perces óratervet készítek, az érettségi értékelési szempontjai szerint (idő és tér, fogalmak, források, okok és következmények). Nyomtatható és másolható.</p>

      <section className="panel no-print">
        <div className="row gap wrap center-v">
          <select className="input" value={mat} onChange={(e) => loadDigest(e.target.value)}>
            <option value="">1. Válassz tananyagot…</option>
            {mats.filter((m) => subjOf(m) === subject && !isExamMat(m) && (demikOk || !isDemikMat(m))).map((m) => <option key={m.id} value={m.id}>{m.folder ? `${m.folder} / ` : ''}{m.title}</option>)}
          </select>
          {dg && <select className="input" value={chi} onChange={(e) => loadChapter(e.target.value)}>
            <option value="">2. Válassz témát (fejezetet)…</option>
            {(dg.chapters || []).map((c, i) => <option key={i} value={i}>{i + 1}. {c.title}</option>)}
          </select>}
        </div>
        {busy && <div className="notice mt"><span className="spinner" /> {busy}</div>}
        {isTeacher && dg && shown === 'illusztralt' && (
          <div className="row gap wrap center-v mt-s">
            {!batch && <button className="btn" onClick={runBatch}>🖼️ Plakát a tananyag összes fejezetéhez</button>}
            {batch && <><span className="small"><span className="spinner" /> {batch}</span><button className="btn btn-sm btn-ghost" onClick={() => { stopBatch.current = true; }}>Leállítás a fejezet végén</button></>}
          </div>
        )}
        <div className="pl-types mt">
          {types.map(([k, l, x]) => <button key={k} className={`pl-type${shown === k ? ' on' : ''}`} onClick={() => setType(k)}><b>{l}</b><small>{x}</small></button>)}
        </div>
        <div className="row gap wrap center-v mt-s">
          <b>Terjedelem:</b>
          <div className="seg">{[['rovid', 'Rövid (táblavázlat)'], ['kozepes', 'Közepes (füzet)'], ['reszletes', 'Részletes (ismétléshez)']].map(([k, l]) => <button key={k} className={size === k ? 'on' : ''} onClick={() => setSize(k)}>{l}</button>)}</div>
          {d && <><button className="btn" onClick={() => window.print()}>🖨️ Nyomtatás / PDF</button><button className="btn" onClick={copy}>📋 Szöveg másolása</button></>}
          {d && shown === 'hianyos' && <label className="sl-chk"><input type="checkbox" checked={key} onChange={() => setKey(!key)} /> megoldókulcs mutatása</label>}
        </div>
      </section>

      {d && (
        <article id="pl-out" className={`pl-sheet mt pl-${type}`}>
          {!['illusztralt', 'jegyzet'].includes(shown) && <header className="pl-head"><h2>{title}</h2><span>{meta.from != null ? `${yl(meta.from)}–${yl(meta.to)}` : ''}</span></header>}
          {shown === 'illusztralt' && <Plakat key={`${mat}-${chi}`} ch={ch} meta={meta} title={title} mat={mat} idx={Number(chi)} subject={matSubj} isTeacher={isTeacher} />}
          {shown === 'kepregeny' && <Kepregeny key={`${mat}-${chi}`} d={d} title={title} meta={meta} />}
          {shown === 'jegyzet' && <Jegyzet d={d} meta={meta} title={title} />}
          {shown === 'oklanc' && <OkLanc d={d} />}
          {shown === '5kerdes' && <OtKerdes d={d} meta={meta} title={title} />}
          {shown === 'kartyak' && <Kartyak d={d} />}
          {shown === 'pontokba' && <Outline d={d} />}
          {shown === 'hianyos' && <Outline d={d} blank={!key} />}
          {shown === 'erettsegi' && <Erettsegi d={d} />}
          {shown === 'tablazat' && <Tablazat d={d} />}
          {shown === 'idovonal' && <Idovonal d={d} />}
          {shown === 'terkep' && <MindMap d={d} title={title} />}
          {shown === 'cornell' && <Cornell d={d} summary={meta.summary} />}
          {shown === 'oraterv' && <Oraterv d={d} meta={meta} srcs={srcs} />}
          {shown === 'hianyos' && !key && <p className="pl-note">Szótár a kitöltéshez: {[...d.terms].sort(() => 0.5 - Math.random()).join(' · ')}</p>}
        </article>
      )}
    </div>
  );
}

const ROM = ['I.', 'II.', 'III.', 'IV.', 'V.', 'VI.', 'VII.', 'VIII.', 'IX.', 'X.'];
function Outline({ d, blank }) {
  return (
    <>
      {d.outline.map((o, i) => (
        <section key={i}><h3>{ROM[i] || `${i + 1}.`} {o.h}</h3>
          <ol>{o.points.map((p, j) => <li key={j}>{mark(p, d.terms, blank)}</li>)}</ol></section>
      ))}
      {d.dates.length > 0 && <p className="pl-line"><b>Évszámok:</b> {d.dates.map((x, i) => <span key={i}>{blank ? <span className="pl-blank">______</span> : <b>{x.when}</b>} – {x.e}{i < d.dates.length - 1 ? '; ' : ''}</span>)}</p>}
    </>
  );
}

function Erettsegi({ d }) {
  return (
    <div className="pl-grid">
      <div className="pl-box"><h4>⏳ Tájékozódás időben</h4><ul>{d.dates.map((x, i) => <li key={i}><b>{x.when}</b> – {x.e}</li>)}</ul></div>
      <div className="pl-box"><h4>🗺️ Tájékozódás térben</h4><ul>{d.places.map((x, i) => <li key={i}><b>{x.n}</b> – {cut(x.x, 90)}</li>)}{!d.places.length && <li className="muted">(térkép: a fejezet helyszínei az atlaszban)</li>}</ul></div>
      <div className="pl-box"><h4>📖 Szaknyelv – fogalmak</h4><ul>{d.concepts.map((x, i) => <li key={i}><b>{x.t}</b>: {cut(x.x, 110)}</li>)}</ul></div>
      <div className="pl-box"><h4>👤 Személyek szerepe</h4><ul>{d.people.map((x, i) => <li key={i}><b>{x.n}</b> – {cut(x.x, 110)}</li>)}</ul></div>
      <div className="pl-box pl-wide"><h4>⚙️ Az eseményeket alakító tényezők</h4>
        <table><thead><tr><th>Ok / előzmény</th><th>→ Következmény</th></tr></thead><tbody>{d.causes.map((c, i) => <tr key={i}><td>{c.cause}</td><td>{c.effect}</td></tr>)}</tbody></table></div>
      <div className="pl-box pl-wide"><h4>🧭 A felelet / esszé gerince</h4><ol>{d.outline.map((o, i) => <li key={i}><b>{o.h}</b>: {o.points.slice(0, 2).join('; ')}</li>)}</ol>
        <p className="small">Érettségin: <b>rögzítés + megállapítás</b> – minden tény mellé egy következtetés (pl. „…, ezért / emiatt …”).</p></div>
    </div>
  );
}

function Tablazat({ d }) {
  return (
    <>
      <table className="pl-table"><thead><tr><th>Ok / előzmény</th><th>Esemény / folyamat</th><th>Következmény</th></tr></thead>
        <tbody>{d.causes.map((c, i) => <tr key={i}><td>{c.cause}</td><td>{d.outline[i]?.h || ''}</td><td>{c.effect}</td></tr>)}</tbody></table>
      <table className="pl-table mt"><thead><tr><th>Fogalom / személy</th><th>Jelentése, szerepe</th></tr></thead>
        <tbody>{[...d.concepts.map((c) => [c.t, c.x]), ...d.people.map((p) => [p.n, p.x])].map(([a, b], i) => <tr key={i}><td><b>{a}</b></td><td>{cut(b, 160)}</td></tr>)}</tbody></table>
    </>
  );
}

function Idovonal({ d }) {
  return (
    <div className="pl-tl">
      {d.dates.map((x, i) => <div key={i} className="pl-tl-item"><span className="pl-tl-y">{x.when}</span><span className="pl-tl-dot" /><span>{x.e}</span></div>)}
      <div className="pl-tl-sum"><b>Szakaszok:</b> {d.outline.map((o) => o.h).join(' → ')}</div>
    </div>
  );
}

function MindMap({ d, title }) {
  const br = d.outline.slice(0, 7); const W = 1000; const H = 640; const cx = W / 2; const cy = H / 2;
  const wrap = (t, n) => { const w = String(t).split(' '); const out = ['']; w.forEach((x) => { if ((out[out.length - 1] + x).length > n) out.push(''); out[out.length - 1] += `${x} `; }); return out.slice(0, 4); };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="pl-mind" role="img" aria-label="Gondolattérkép">
      {br.map((o, i) => {
        const a = (i / br.length) * Math.PI * 2 - Math.PI / 2; const x = cx + Math.cos(a) * 215; const y = cy + Math.sin(a) * 190;
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="#c9a04a" strokeWidth="3" />
            {o.points.slice(0, 3).map((p, j) => { const b = a + (j - 1) * 0.32; const px = cx + Math.cos(b) * 330; const py = cy + Math.sin(b) * 268;
              return <g key={j}><line x1={x} y1={y} x2={px} y2={py} stroke="#d9c79c" strokeWidth="1.5" />
                <text x={px} y={py} fontSize="12" textAnchor={Math.cos(b) > 0.2 ? 'start' : Math.cos(b) < -0.2 ? 'end' : 'middle'} fill="#3a2e1d">{wrap(cut(p, 64), 19).map((l, k) => <tspan key={k} x={px} dy={k ? 14 : 0}>{l}</tspan>)}</text></g>; })}
            <rect x={x - 85} y={y - 22} width="170" height="44" rx="10" fill="#f6efdc" stroke="#1f3a33" strokeWidth="2" />
            <text x={x} y={y - 3} fontSize="13" fontWeight="700" textAnchor="middle" fill="#1f3a33">{wrap(cut(o.h, 44), 22).map((l, k) => <tspan key={k} x={x} dy={k ? 15 : 0}>{l}</tspan>)}</text>
          </g>
        );
      })}
      <ellipse cx={cx} cy={cy} rx="120" ry="48" fill="#1f3a33" />
      <text x={cx} y={cy + 5} fontSize="16" fontWeight="700" textAnchor="middle" fill="#fff">{wrap(cut(title, 50), 22).map((l, k) => <tspan key={k} x={cx} dy={k ? 18 : 0}>{l}</tspan>)}</text>
    </svg>
  );
}

function Cornell({ d, summary }) {
  return (
    <div className="pl-cornell">
      {d.outline.map((o, i) => (
        <div key={i} className="pl-crow"><div className="pl-cq">{['Mi volt…?', 'Miért…?', 'Hogyan…?', 'Mi lett a következménye…?', 'Ki…?'][i % 5].replace('…', ` – ${o.h}`)}</div>
          <div className="pl-cn"><b>{o.h}</b><ul>{o.points.map((p, j) => <li key={j}>{p}</li>)}</ul></div></div>
      ))}
      <div className="pl-csum"><b>Összegzés (2–3 mondat):</b> {summary || '……………………………………………………………………………………'}</div>
    </div>
  );
}

function Oraterv({ d, meta, srcs }) {
  const s3 = srcs.slice(0, 3);
  const rows = [
    ['0–5', 'Ráhangolás', `Kérdés a táblára: „${d.causes[0]?.cause ? `Mi vezetett ahhoz, hogy ${d.causes[0].effect.charAt(0).toLowerCase()}${d.causes[0].effect.slice(1)}?` : `Mit tudunk már erről: ${meta.title}?`}” – 2-3 tipp gyűjtése.`, 'frontális, beszélgetés'],
    ['5–20', 'Új ismeret feldolgozása', d.outline.slice(0, 3).map((o) => o.h).join(' → ') + ` (évszámok: ${d.dates.slice(0, 3).map((x) => x.when).join(', ')}).`, 'tanári magyarázat, térkép, idővonal'],
    ['20–30', 'Forráselemzés', s3.length ? `Párokban: ${s3.map((s) => `„${s.title}”`).join(', ')} – tény rögzítése + megállapítás.` : 'Párokban egy szöveges vagy képi forrás: tény rögzítése + megállapítás.', 'páros munka, KorTér Források'],
    ['30–38', 'Rögzítés: vázlat', 'A füzetvázlat közös elkészítése (klasszikus vagy hiányos változat).', 'tábla / kivetítés'],
    ['38–43', 'Ellenőrzés', d.quiz.slice(0, 3).map((q) => q.q).join(' / ') || 'Gyorskvíz 3 kérdéssel.', 'KorTér kvíz vagy élő játék'],
    ['43–45', 'Házi feladat', `Egy rövid (8–10 mondatos) kifejtés: „${d.outline[1]?.h || meta.title}” – legalább két fogalom és egy évszám használatával.`, ''],
  ];
  return (
    <>
      <p><b>Cél:</b> a tanulók tudják elhelyezni a témát térben és időben, használják a kulcsfogalmakat ({d.concepts.slice(0, 4).map((c) => c.t).join(', ')}), és forrás alapján fogalmazzanak meg következtetést.</p>
      <table className="pl-table"><thead><tr><th>Perc</th><th>Szakasz</th><th>Tartalom, feladat</th><th>Módszer, eszköz</th></tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{j === 1 ? <b>{c}</b> : c}</td>)}</tr>)}</tbody></table>
      {s3.length > 0 && <p className="small mt-s">Javasolt források a KorTérből: {s3.map((s, i) => <span key={s.id}><Link to={`/forrasok/${s.id}`}>{s.title}</Link>{i < s3.length - 1 ? ' · ' : ''}</span>)}</p>}
    </>
  );
}
