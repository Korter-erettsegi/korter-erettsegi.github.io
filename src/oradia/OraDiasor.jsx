// Tanári óradiasor-készítő: egy konkrét leckéhez a tananyagból, a tankönyvi képekből, az atlaszból és a válogatott forrásokból.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSubject, SubjectTabs } from '../subject.jsx';
import { toast } from '../hero.jsx';
import { leckeLista, leckeAnyag, kepAdat, kepVagva, kepUrit } from './betolt.js';
import { diak, pptxKeszit, STILUS } from './deck.js';
import { rovid } from './valogat.js';
import './oradia.css';

const q = (v) => `${(v / 13.333) * 100}cqw`;
function Kep({ e }) {
  const [d, setD] = useState(null);
  useEffect(() => { let off = false; setD(null); kepAdat(e.kep).then((x) => { if (!off) setD(x || { hiba: true }); }); return () => { off = true; }; }, [e.kep.id]);
  const st = { left: q(e.x), top: q(e.y), width: q(e.w), height: q(e.h) };
  if (!d || d.hiba) return <span className={`od-ures${d ? ' hiba' : ''}`} style={st}>{d ? 'A kép nem tölthető be' : ''}</span>;
  return <img src={d.data} alt={e.kep.cim} style={{ ...st, objectFit: e.fit === 'cover' ? 'cover' : 'contain', objectPosition: '50% 30%' }} />;
}
export function Dia({ d }) {
  return (
    <div className="od-dia" style={{ background: `#${d.bg}` }}>
      {d.p.map((e, i) => {
        if (e.k === 'img') return <Kep key={`${i}${e.kep.id}`} e={e} />;
        if (e.k === 'vonal') return <svg key={i} viewBox="0 0 13.333 7.5" className="od-svg"><line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke={`#${e.color}`} strokeWidth=".028" /></svg>;
        const st = { left: q(e.x), top: q(e.y), width: q(e.w), height: q(e.h) };
        if (e.k === 'nyil') return <i key={i} style={{ ...st, background: `#${e.fill}`, clipPath: 'polygon(0 25%,70% 25%,70% 0,100% 50%,70% 100%,70% 75%,0 75%)' }} />;
        if (e.k !== 'text') return <i key={i} style={{ ...st, background: `#${e.fill}`, borderRadius: e.k === 'oval' ? '50%' : q(e.r || 0), ...(e.line ? { border: `1px solid #${e.line}` } : {}) }} />;
        return (
          <div key={i} className="od-t" style={{ ...st, fontSize: q(e.size / 72), color: `#${e.color}`, fontFamily: e.font === 'Georgia' ? 'Georgia, "Times New Roman", serif' : 'Calibri, Carlito, "Segoe UI", sans-serif', fontWeight: e.bold ? 700 : 400, fontStyle: e.italic ? 'italic' : undefined, textAlign: e.align, justifyContent: { middle: 'center', bottom: 'flex-end' }[e.valign] || 'flex-start', letterSpacing: e.sp ? q(e.sp / 72) : undefined }}>
            <span>{Array.isArray(e.text) ? e.text.map((r, j) => <span key={j} style={{ fontWeight: r.b ? 700 : undefined, color: r.color ? `#${r.color}` : undefined }}>{r.t}</span>) : e.text}</span>
          </div>
        );
      })}
    </div>
  );
}

const ALAP = { level: 'emelt', nyito: true, ido: true, terkep: 2, kepelemzes: 2, szoveg: 2, ok: true, szemely: true, fogalom: true, hely: true, terkep2: true, kviz: 5 };
export default function OraDiasor() {
  const [subject] = useSubject();
  const [lista, setLista] = useState(null); const [mat, setMat] = useState(''); const [key, setKey] = useState('');
  const [A, setA] = useState(null); const [hiba, setHiba] = useState(''); const [tolt, setTolt] = useState(false); const [busy, setBusy] = useState(false);
  const [opt, setOpt] = useState(ALAP); const [stilus, setStilus] = useState('ejkek');
  const [ki, setKi] = useState([]); const [csere, setCsere] = useState({}); const [kihagy, setKihagy] = useState([]);
  const [valaszt, setValaszt] = useState(null); const [nagy, setNagy] = useState(null); const ker = useRef(0);

  useEffect(() => { setLista(null); setMat(''); setKey(''); setA(null); leckeLista(subject).then(setLista, (e) => { setLista([]); setHiba(e.message); }); }, [subject]);
  const M = lista?.find((m) => m.id === mat);
  useEffect(() => {
    const n = ++ker.current; setA(null); setHiba(''); setKi([]); setCsere({}); setKihagy([]); setNagy(null); kepUrit();
    const l = M?.leckek.find((x) => String(x.key) === key); if (!l) return;
    setTolt(true);
    (async () => {
      try {
        const a = await leckeAnyag({ mat: M, lecke: l, level: opt.level });
        // a feltöltött forrásképek valódi mérete kell a tördeléshez
        await Promise.all(a.forrasok.filter((f) => f.kep).map(async (f) => { const d = await kepAdat(f.kep); if (d) { f.kep.w = d.w; f.kep.h = d.h; } else f.kep = null; }));
        a.terkepek = (await Promise.all(a.terkepek.map(async (k) => { if (!k.meretlen) return k; const d = await kepAdat(k); return d ? { ...k, w: d.w, h: d.h } : null; }))).filter(Boolean);
        if (n === ker.current) setA(a);
      } catch (e) { if (n === ker.current) setHiba(e.message); } finally { if (n === ker.current) setTolt(false); }
    })();
  }, [mat, key, opt.level, lista]);

  const mind = useMemo(() => (A ? diak(A, { ...opt, stilus, kihagy, ki }, csere) : []), [A, opt, stilus, kihagy, ki, csere]);
  const D = mind.filter((d) => !ki.includes(d.id));
  const kepek = A ? [...A.terkepek, ...A.kepek, ...A.forrasok.filter((f) => f.kep?.w).map((f) => f.kep)] : [];
  const lexKepek = useMemo(() => (A ? mind.flatMap((d) => d.p).filter((e) => e.k === 'img' && e.kep.fajta === 'illusztracio').map((e) => e.kep).filter((k, i, a) => a.findIndex((x) => x.id === k.id) === i) : []), [A, mind]);
  const let_ = async () => {
    setBusy(true);
    try {
      const nev = `${A.cim.replace(/[^\p{L}\p{N} ._-]+/gu, '').trim().slice(0, 60) || 'KorTer'}.pptx`;
      const h = await pptxKeszit(D, (k, a) => kepVagva(k, a), nev);
      toast(h ? `Letöltve, de ${h} kép nem töltődött be. Próbáld újra!` : 'Letöltve!', h ? 'bad' : 'ok');
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(false); }
  };
  useEffect(() => {
    if (nagy == null) return undefined;
    const f = (e) => { if (e.key === 'Escape') setNagy(null); if (e.key === 'ArrowRight') setNagy((x) => Math.min(D.length - 1, x + 1)); if (e.key === 'ArrowLeft') setNagy((x) => Math.max(0, x - 1)); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [nagy, D.length]);
  const chk = (k, l) => <label className="sl-chk"><input type="checkbox" checked={!!opt[k]} onChange={() => setOpt({ ...opt, [k]: !opt[k] })} /> {l}</label>;
  const db = (k, l, v) => <label className="od-db">{l} <select className="input input-sm" value={opt[k]} onChange={(e) => setOpt({ ...opt, [k]: Number(e.target.value) })}>{v.map((n) => <option key={n} value={n}>{n || 'nem kell'}</option>)}</select></label>;
  return (
    <>
      <section className="panel">
        <SubjectTabs />
        <div className="row gap wrap center-v">
          <select className="input" aria-label="Tananyag" value={mat} onChange={(e) => { setMat(e.target.value); setKey(''); }}>
            <option value="">{lista ? '1. Válassz tananyagot…' : 'Betöltés…'}</option>{(lista || []).map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
          {M && <select className="input" aria-label="Lecke" value={key} onChange={(e) => setKey(e.target.value)}><option value="">2. Válassz leckét…</option>{M.leckek.map((l) => <option key={l.key} value={l.key}>{l.meta.label || l.meta.title}</option>)}</select>}
          <select className="input input-sm" aria-label="Szint" value={opt.level} onChange={(e) => setOpt({ ...opt, level: e.target.value })}><option value="emelt">közép + emelt szint</option><option value="kozep">csak középszint</option></select>
        </div>
        {tolt && <div className="notice mt"><span className="spinner" /> A lecke képeit, térképeit és forrásait gyűjtöm össze…</div>}
        {hiba && <p className="error mt">{hiba}</p>}
        {A && <>
          <p className="od-mi mt"><b>Ehhez a leckéhez van:</b> {A.reszek.length} leckerész · {A.kepek.length} tankönyvi kép · {A.terkepek.length} atlasztérkép · {A.forrasok.length} válogatott forrás{subject === 'foldrajz' ? ` · ${A.ch.places.length} földrajzi név` : ` · ${A.ch.dates.length} évszám · ${A.ch.people.length} személy`} · {A.ch.concepts.length} fogalom</p>
          <div className="row gap wrap center-v">{db('terkep', 'Térkép', [0, 1, 2])}{db('kepelemzes', 'Képelemzés', [0, 1, 2, 3, 4])}{db('szoveg', 'Szöveges forrás', [0, 1, 2, 3, 4, 6])}{db('kviz', 'Ellenőrző kérdés', [0, 3, 5, 8])}</div>
          <div className="row gap wrap mt-s center-v">{chk('nyito', 'nyitókérdés')}{chk('ido', 'idővonal')}{chk('ok', 'ok–következmény')}{chk('szemely', 'személyek')}{chk('fogalom', 'fogalmak')}{subject === 'foldrajz' && chk('hely', 'földrajzi nevek')}{chk('terkep2', 'gondolattérkép')}</div>
          <div className="row gap wrap mt-s center-v"><b>Stílus:</b>{Object.entries(STILUS).map(([k, t]) => <button key={k} type="button" className={`sl-theme${stilus === k ? ' on' : ''}`} onClick={() => setStilus(k)} style={{ background: `#${t.papir}`, color: `#${t.tinta}`, borderColor: `#${t.arany}` }}><i style={{ background: `#${t.sotet}` }} /> {t.nev}</button>)}</div>
        </>}
      </section>
      {A && <section className="mt">
        <div className="row space wrap center-v mb">
          <h2 className="m0">{D.length} dia</h2>
          <div className="row gap wrap"><button className="btn btn-lg" onClick={() => setNagy(0)}>▶ Megnézem nagyban</button><button className="btn btn-primary btn-lg" disabled={busy || !D.length} onClick={let_}>{busy ? 'Készül…' : '⬇ PowerPoint letöltése'}</button></div>
        </div>
        <p className="small muted">Amit itt látsz, az lesz a fájlban is. A jegyzetrovatban ott a részletes tananyag, a források megoldása és a helyes válasz. A letöltött fájl PowerPointban, Canvában és Preziben is megnyitható.</p>
        <div className="od-racs">
          {mind.map((d) => { const rejt = ki.includes(d.id); return (
            <figure key={d.id} className={rejt ? 'rejt' : ''}>
              <button type="button" className="od-nyit" onClick={() => !rejt && setNagy(D.indexOf(d))} aria-label={`${d.cim} – nagyítás`}><Dia d={d} /></button>
              <figcaption><span>{rejt ? 'kihagyva' : `${D.indexOf(d) + 1}.`} {d.cim}</span>
                {d.kepes && !rejt && <button type="button" className="btn btn-sm" onClick={() => setValaszt(d.kepes)}>🖼 Kép</button>}
                {d.forras && !rejt && <button type="button" className="btn btn-sm" onClick={() => setKihagy([...kihagy, d.forras])}>↻ Másik forrás</button>}
                <button type="button" className="btn btn-sm" onClick={() => setKi(rejt ? ki.filter((x) => x !== d.id) : [...ki, d.id])}>{rejt ? '＋ Vissza' : '✕ Kihagyom'}</button></figcaption>
            </figure>); })}
        </div>
      </section>}
      {valaszt && <div className="room-picker" role="dialog" aria-modal="true" aria-label="Kép választása" onClick={() => setValaszt(null)}><div className="rp-box od-valaszto" onClick={(e) => e.stopPropagation()}>
        <div className="rp-head"><h2>Melyik kép kerüljön erre a diára?</h2><button className="icon-btn" onClick={() => setValaszt(null)} aria-label="Bezárás">✕</button></div>
        <div className="od-kepek">
          {!/^(kep|terkep)/.test(valaszt) && <button type="button" onClick={() => { setCsere({ ...csere, [valaszt]: null }); setValaszt(null); }}><span className="od-nincs">kép nélkül</span></button>}
          {[...kepek, ...lexKepek].map((k) => <button type="button" key={k.id} onClick={() => { setCsere({ ...csere, [valaszt]: k.id }); setValaszt(null); }}><span className="od-kis"><Kep e={{ kep: k, x: 0, y: 0, w: 13.333, h: 9, fit: 'contain' }} /></span><small>{rovid(k.cim, 80)}</small></button>)}
        </div></div></div>}
      {nagy != null && D[nagy] && <div className="od-nagy" role="dialog" aria-modal="true" aria-label="Dia nagyban"><div className="od-vaszon"><Dia d={D[nagy]} /></div>
        <div className="od-lepes"><button className="btn" disabled={!nagy} onClick={() => setNagy(nagy - 1)}>← Előző</button><span>{nagy + 1} / {D.length}</span><button className="btn" disabled={nagy >= D.length - 1} onClick={() => setNagy(nagy + 1)}>Következő →</button><button className="btn" onClick={() => setNagy(null)}>✕ Bezárás</button></div></div>}
    </>
  );
}
