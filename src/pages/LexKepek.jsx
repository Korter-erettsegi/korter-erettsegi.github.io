// Képes lexikon: kereshető képtár a meglévő lexikon rekordjaihoz, és tanári adminisztráció
// (kész / ellenőrzendő / készítendő / forráshiányos). Új tartalmi adat nem keletkezik: a szöveg a lexikonból jön.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { supabase } from '../supabase.js';
import { loadLexikaAll } from '../data.js';
import { useLexImages, adminStatus, ADMIN_NAME, refreshLexReviews } from '../lexImages.js';
import { LexVisual, catOf } from '../LexVisual.jsx';
import { toast } from '../hero.jsx';
import './halls.css';

const CATS = [['', 'Minden típus'], ['fogalom', 'Fogalom'], ['szemely', 'Személy'], ['evszam', 'Évszám'], ['topografia', 'Topográfia']];
const LEVELS = [['', 'Minden szint'], ['kozep', 'Közép'], ['emelt', 'Emelt'], ['alt', 'Alapozó (5–8.)']];
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const PAGE = 48;
const TYPES = [['', 'Minden képtípus'], ['g', 'Generált illusztráció'], ['gis', 'GIS-térkép'], ['tl', 'Idővonal'], ['d', 'Sematikus ábra']];

export default function LexKepek() {
  const { isTeacher } = useAuth();
  const { map, rev } = useLexImages();
  const [lex, setLex] = useState(null);
  const [q, setQ] = useState(''); const [subj, setSubj] = useState(''); const [cat, setCat] = useState(''); const [lvl, setLvl] = useState(''); const [typ, setTyp] = useState('');
  const [adm, setAdm] = useState(isTeacher ? 'ellenorzendo' : 'kepes');
  const [open, setOpen] = useState(null); const [limit, setLimit] = useState(PAGE);
  useEffect(() => { loadLexikaAll().then(setLex).catch((e) => toast(e.message, 'bad')); }, []);
  useEffect(() => setLimit(PAGE), [q, subj, cat, lvl, typ, adm]);

  const rows = useMemo(() => {
    if (!lex || !map) return [];
    return lex.filter((x) => map.has(x.id)).map((x) => ({ ...x, img: map.get(x.id), st: adminStatus(map.get(x.id), rev.get(x.id)) }));
  }, [lex, map, rev]);
  const counts = useMemo(() => rows.reduce((c, r) => { c[r.st] = (c[r.st] || 0) + 1; return c; }, {}), [rows]);
  const files = useMemo(() => new Set(rows.filter((r) => r.img.i).map((r) => r.img.i)).size, [rows]);
  const list = useMemo(() => {
    const nq = norm(q);
    return rows.filter((r) => (adm === 'kepes' ? !!r.img.i : adm === 'mind' || r.st === adm)
      && (isTeacher || r.img.m !== 'emlekezet')            // emlékezeti tétel diáknak csak a szárny figyelmeztetésén át
      && (!subj || r.s === subj) && (!cat || catOf(r) === cat)
      && (!typ || r.img.t === typ)
      && (!lvl || (lvl === 'alt' ? r.id.startsWith('a') : r.l === lvl))
      && (!nq || norm(`${r.id} ${r.t} ${r.e || ''} ${r.tk || ''} ${r.tm || ''}`).includes(nq)));
  }, [rows, q, subj, cat, lvl, typ, adm, isTeacher]);

  const setReview = async (id, status) => {
    const note = status === 'javitando' ? window.prompt('Mi a hiba? (pl. téves tárgy, pontatlan nyílirány, anakronizmus)') : null;
    if (status === 'javitando' && note == null) return;
    const { error } = await supabase.rpc('lex_kep_review_set', { p_id: id, p_status: status, p_note: note });
    if (error) return toast(error.message, 'bad');
    refreshLexReviews();
  };

  return (
    <div className="hl-page">
      <nav className="hl-crumbs"><Link to="/csarnokok">Korszakok csarnokai</Link> › <b>Képes lexikon</b></nav>
      <h1 className="hl-title">Képes lexikon</h1>
      <p className="muted">A képek a meglévő lexikai rekordokhoz tartoznak; a megnevezés, az évszám és a magyarázat mindig a lexikonból jön. Képtípusok: generált, szemléltető illusztráció (nem korabeli forrás, nem hiteles arckép); statikus GIS-referenciatérkép (mai, generalizált határok, nem történeti); idővonal a lexikon évszámából; sematikus földrajzi ábra. A kép önmagában nem tudás: a felidézést a csarnokok kártyáin gyakorolhatod.</p>
      {map && (
        <p className="small">
          Rekord a képjegyzékben: <b>{map.size}</b> · létező képfájl: <b>{files}</b> · képes rekord: <b>{rows.filter((r) => r.img.i).length}</b>
          {' '}(ebből azonos tétel képét használja: {rows.filter((r) => r.img.s === 'r').length}) · még készítendő vagy forráshiányos: <b>{(counts.keszitendo || 0) + (counts.forrashianyos || 0)}</b>
          {' '}· mai térképi referenciapont: {[...map.values()].filter((e) => e.p).length} / térképet igénylő tétel: {[...map.values()].filter((e) => e.q).length}
        </p>)}

      <div className="toolbar">
        <div className="seg wrap">
          {[['kepes', 'Képes tételek'], ...(isTeacher ? Object.keys(ADMIN_NAME).map((k) => [k, `${ADMIN_NAME[k]} (${counts[k] || 0})`]) : []), ['mind', 'Mind']].map(([k, l]) => (
            <button key={k} className={adm === k ? 'on' : ''} onClick={() => setAdm(k)}>{l}</button>))}
        </div>
        <input className="input grow" placeholder="Keresés névre, fogalomra, korszakra, témára vagy azonosítóra" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={subj} onChange={(e) => setSubj(e.target.value)} aria-label="Tantárgy"><option value="">Mindkét tantárgy</option><option value="tortenelem">Történelem</option><option value="foldrajz">Földrajz</option></select>
        <select className="input" value={lvl} onChange={(e) => setLvl(e.target.value)} aria-label="Szint">{LEVELS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <select className="input" value={typ} onChange={(e) => setTyp(e.target.value)} aria-label="Képtípus">{TYPES.map(([k, l]) => <option key={k} value={k}>{l}{k && map ? ` (${[...map.values()].filter((x) => x.i && x.t === k).length})` : ''}</option>)}</select>
        <select className="input" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Lexikai kategória">{CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      </div>
      {!lex || !map ? <p className="muted">Betöltés…</p> : <p className="small muted">{list.length} tétel</p>}

      <div className="lk-grid">
        {list.slice(0, limit).map((r) => (
          <article key={r.id} className={`lk-item${open === r.id ? ' open' : ''}`}>
            <button className="lk-head" onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id}>
              {r.img.i && !(r.img.m === 'emlekezet' && catOf(r) === 'szemely') ? <img src={`./assets/lexikon/${r.img.i}.webp`} alt="" loading="lazy" width="205" height="152" /> : <span className="lk-noimg">kép még nincs</span>}
              <b>{catOf(r) === 'evszam' && r.e ? `${r.t} – ${r.e}` : r.t}</b>
              <small>{r.id} · {r.tk}{r.img.t ? ` · ${TYPES.find(([k]) => k === r.img.t)?.[1]}` : ''}{isTeacher ? ` · ${ADMIN_NAME[r.st]}` : ''}</small>
            </button>
            {open === r.id && (
              <div className="lk-body">
                <div className={`lv-card ${catOf(r)}`}>
                  <LexVisual item={r} />
                  <div>{catOf(r) === 'evszam' && <p className="lv-year">{r.t}</p>}{r.e && <p className="hl-e">{r.e}</p>}<p>{r.x}</p>
                    <p className="small muted">Témakör: {r.tk}{r.tm ? ` › ${r.tm}` : ''} · azonosító: {r.id} · képtípus: {r.img.v}{r.img.m ? ` · ${r.img.m}` : ''}</p></div>
                </div>
                {isTeacher && (
                  <div className="hp-row">
                    {r.img.i && <button className="btn btn-sm btn-primary" onClick={() => setReview(r.id, 'jovahagyva')}>Kép jóváhagyása</button>}
                    {r.img.i && <button className="btn btn-sm" onClick={() => setReview(r.id, 'javitando')}>Javítandó</button>}
                    {rev.get(r.id) && <button className="btn btn-sm" onClick={() => setReview(r.id, '')}>Jelölés törlése</button>}
                    {r.img.pr ? <span className="small">Arcfelismeréshez forrásolt, hiteles portré szükséges (szerző, cím, évszám, licenc, URL).</span> : null}
                  </div>)}
              </div>)}
          </article>
        ))}
      </div>
      {list.length > limit && <p className="center"><button className="btn" onClick={() => setLimit(limit + PAGE)}>Továbbiak ({list.length - limit})</button></p>}
      {isTeacher && <p className="small muted">Gyártási lista a hiányzó képekhez: <a href="./data/lexikon_kepek/kepigeny_sor.json" target="_blank" rel="noreferrer">kepigeny_sor.json</a> · források: <a href="./data/lexikon_kepek/FORRASOK.md" target="_blank" rel="noreferrer">FORRASOK.md</a> · kizárt képcellák: <a href="./data/lexikon_kepek/elutasitott_kepcellak.json" target="_blank" rel="noreferrer">elutasitott_kepcellak.json</a> (pl. Szent Korona – forrásolt múzeumi tárgyfotó kell). Új képet csak eredeti azonosítóval és valódi fájllal lehet hozzárendelni (tools/lexikon_kepek/build_manifest.py – a manifest csak létező fájlt jelöl képesnek).</p>}
    </div>
  );
}
