// A Látogatottság fül két része: honnan érkeztek a látogatók, és minden regisztrált egy listában. Az adatot a szerver csak tanárnak adja ki.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../supabase.js';

const szam = (n) => Number(n || 0).toLocaleString('hu-HU');
const nap = (s) => (s ? new Date(s).toLocaleDateString('hu-HU', { year: 'numeric', month: 'short', day: 'numeric' }) : '–');
const isoNap = (d) => d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Budapest' });
const elott = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return isoNap(d); };
const IDOSZAK = [['7', '7 nap', 6], ['30', '30 nap', 29], ['90', '90 nap', 89], ['mind', 'Teljes idő', null], ['sajat', 'Saját dátumok', null]];
const SZEREP = { tanar: 'Tanár', fiok: 'Egyéni diákfiók', diak: 'Osztálykódos diák', befejezetlen: 'Félbehagyott regisztráció', arva: 'Fiók nélküli profil', vendeg: 'Vendégjátékos', teszt: 'Tesztfiók' };
const NEM_REG = ['vendeg', 'teszt'];

export function Forrasok({ cim }) {
  const [i, setI] = useState('30'); const [tol, setTol] = useState(elott(29)); const [ig, setIg] = useState(isoNap(new Date()));
  const [a, setA] = useState(null); const [hiba, setHiba] = useState('');
  useEffect(() => {
    let el = true; const n = IDOSZAK.find(([k]) => k === i)[2];
    const k = i === 'sajat' ? { p_tol: tol || null, p_ig: ig || null } : { p_tol: n === null ? null : elott(n), p_ig: null };
    setHiba(''); supabase.rpc('forras_osszesito', k).then(({ data, error }) => { if (!el) return; if (error) setHiba(error.message); else setA(data); });
    return () => { el = false; };
  }, [i, tol, ig]);
  const max = Math.max(1, ...(a?.forrasok || []).map((x) => x.db));
  return (
    <section aria-labelledby="lt-forras">
      <h2 id="lt-forras" className="h3">Honnan érkeztek?</h2>
      <div className="lt-chipek" role="group" aria-label="Időszak">{IDOSZAK.map(([k, l]) => <button key={k} type="button" className={`chip${i === k ? ' active' : ''}`} aria-pressed={i === k} onClick={() => setI(k)}>{l}</button>)}</div>
      {i === 'sajat' && <div className="lt-datum"><label>Ettől <input className="input" type="date" value={tol} max={ig} onChange={(e) => setTol(e.target.value)} /></label><label>Eddig <input className="input" type="date" value={ig} min={tol} onChange={(e) => setIg(e.target.value)} /></label></div>}
      {hiba && <p className="notice error" role="alert">Nem sikerült betölteni a forrásokat: {hiba}</p>}
      {!a && !hiba && <p className="muted">Betöltés…</p>}
      {a && (a.latogato === 0 ? <p className="muted">Ebben az időszakban nem volt látogató.</p> : (
        <>
          <table className="lt-forras"><thead><tr><th>Forrás</th><th aria-hidden="true" /><th>Látogató</th></tr></thead>
            <tbody>{a.forrasok.map((x) => <tr key={x.forras}><td>{x.forras}</td><td aria-hidden="true"><i style={{ width: `${(x.db / max) * 100}%` }} /></td><td>{szam(x.db)} <span className="muted small">({Math.round((x.db / a.latogato) * 100)}%)</span></td></tr>)}</tbody></table>
          {a.kampanyok.length > 0 && <><h3 className="h3">Megjelölt linkek</h3>
            <div className="lt-gorget"><table className="lt-tabla lt-szeles"><thead><tr><th>Forrás</th><th>Típus</th><th>Kampány</th><th>Látogató</th></tr></thead><tbody>{a.kampanyok.map((k) => <tr key={`${k.utm_source}|${k.utm_medium}|${k.utm_campaign}`}><td>{k.utm_source || '–'}</td><td>{k.utm_medium || '–'}</td><td>{k.utm_campaign || '–'}</td><td>{szam(k.db)}</td></tr>)}</tbody></table></div></>}
          {a.oldalak.length > 0 && <details className="lt-reszlet"><summary>Melyik oldalra érkeztek először</summary><table className="lt-tabla"><thead><tr><th>Oldal</th><th>Látogató</th></tr></thead><tbody>{a.oldalak.map((o) => <tr key={o.oldal}><td>{o.oldal === '/' ? 'Kezdőlap' : o.oldal}</td><td>{szam(o.db)}</td></tr>)}</tbody></table></details>}
        </>
      ))}
      <p className="small muted">{a?.meres_kezdete ? `A forrást ${nap(a.meres_kezdete)} óta mentjük.` : 'A forrást mostantól mentjük, eddig még nem érkezett mért látogatás.'} A korábbi látogatók forrása nem állapítható meg, ők a „Nem ismert” sorban vannak. A „Közvetlen vagy ismeretlen” azt jelenti, hogy a böngésző nem adott át hivatkozó oldalt: beírták a címet, könyvjelzőből, QR-kódból vagy olyan alkalmazásból jöttek, amely ezt elhallgatja (például Messenger vagy levelező).</p>
      <LinkKeszito cim={cim} />
    </section>
  );
}

const CSATORNA = [['facebook', 'Facebook'], ['messenger', 'Messenger'], ['kreta', 'KRÉTA'], ['teams', 'Teams'], ['email', 'E-mail'], ['qr', 'QR-kód, plakát'], ['instagram', 'Instagram'], ['tiktok', 'TikTok']];
export const jeloltLink = (cim, csat, kamp) => `${cim}?utm_source=${csat}${kamp.trim() ? `&utm_campaign=${encodeURIComponent(kamp.trim().toLowerCase().replace(/\s+/g, '-'))}` : ''}`;
function LinkKeszito({ cim }) {
  const [cs, setCs] = useState('facebook'); const [k, setK] = useState(''); const [ok, setOk] = useState(false); const link = jeloltLink(cim, cs, k);
  const masol = async () => { try { await navigator.clipboard.writeText(link); setOk(true); setTimeout(() => setOk(false), 2000); } catch { /* kézzel is kijelölhető */ } };
  return (
    <details className="lt-reszlet"><summary>Megjelölt link készítése</summary>
      <p className="small muted">Ha ezt a linket osztod meg, akkor is látod, honnan jöttek, ha az alkalmazás elhallgatja.</p>
      <div className="lt-datum"><label>Hol osztod meg? <select className="input" value={cs} onChange={(e) => setCs(e.target.value)}>{CSATORNA.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label>Megnevezés (nem kötelező) <input className="input" value={k} maxLength={60} placeholder="például januári poszt" onChange={(e) => setK(e.target.value)} /></label></div>
      <div className="lt-link"><input className="input" readOnly value={link} aria-label="A megjelölt link" onFocus={(e) => e.target.select()} /><button type="button" className="btn" onClick={masol}>{ok ? 'Másolva' : 'Másolás'}</button></div>
    </details>
  );
}

export default function Regisztraltak({ kiadas }) {
  const [l, setL] = useState(null); const [hiba, setHiba] = useState(''); const [sz, setSz] = useState('mind'); const [q, setQ] = useState(''); const [db, setDb] = useState(30);
  const tolt = useCallback(async () => { setHiba(''); const { data, error } = await supabase.rpc('regisztraltak'); if (error) setHiba(error.message); else setL(data || []); }, []);
  useEffect(() => { tolt(); }, [tolt]);
  const db_ = useMemo(() => { const m = { mind: 0 }; for (const r of l || []) { m[r.szerep] = (m[r.szerep] || 0) + 1; if (!NEM_REG.includes(r.szerep)) m.mind += 1; } return m; }, [l]);
  const lista = useMemo(() => { const k = q.trim().toLowerCase(); return (l || []).filter((r) => (sz === 'mind' ? !NEM_REG.includes(r.szerep) : r.szerep === sz) && (!k || `${r.nev} ${r.osztaly || ''} ${r.forras}`.toLowerCase().includes(k))); }, [l, sz, q]);
  const valt = (k) => { setSz(k); setDb(30); };
  return (
    <section aria-labelledby="lt-regl">
      <h2 id="lt-regl" className="h3">Minden regisztrált</h2>
      <p className="small muted">Itt mindenki szerepel, az is, aki egy osztályhoz sem tartozik. {kiadas === 'toriflow' ? 'A vendégjátékosok és a tesztfiókok külön szűrőben vannak, nem számítanak regisztráltnak.' : 'A diákok osztálykóddal és becenévvel lépnek be, e-mailes fiókja csak a tanárnak van.'}</p>
      {hiba && <p className="notice error" role="alert">Nem sikerült betölteni a listát: {hiba}</p>}
      {!l && !hiba && <p className="muted">Betöltés…</p>}
      {l && <>
        <div className="lt-chipek" role="group" aria-label="Szerepkör">{[['mind', 'Mind'], ...Object.entries(SZEREP).filter(([k]) => db_[k])].map(([k, n]) => <button key={k} type="button" className={`chip${sz === k ? ' active' : ''}`} aria-pressed={sz === k} onClick={() => valt(k)}>{n} ({szam(db_[k])})</button>)}</div>
        <label className="lt-keres">Keresés <input className="input" type="search" value={q} placeholder="név, osztály vagy forrás" onChange={(e) => { setQ(e.target.value); setDb(30); }} /></label>
        {!lista.length ? <p className="muted">Nincs találat. Írj be mást, vagy válaszd a Mind szűrőt.</p> : (
          <table className="lt-reg"><thead><tr><th>Név</th><th>Szerepkör</th><th>Osztály</th><th>Regisztrált</th><th>Utoljára itt</th><th>Forrás</th></tr></thead>
            <tbody>{lista.slice(0, db).map((r) => (
              <tr key={r.id}><td data-l="Név"><b>{r.nev || '–'}</b></td><td data-l="Szerepkör">{SZEREP[r.szerep] || r.szerep}</td><td data-l="Osztály">{r.osztaly || 'Nincs osztálya'}</td><td data-l="Regisztrált">{nap(r.reg)}</td><td data-l="Utoljára itt">{nap(r.utolso)}</td><td data-l="Forrás">{r.forras}{r.kampany ? <span className="muted small"> ({r.kampany})</span> : null}</td></tr>))}</tbody></table>)}
        {lista.length > db && <p><button type="button" className="btn" onClick={() => setDb((n) => n + 50)}>Továbbiak ({szam(lista.length - db)})</button></p>}
      </>}
    </section>
  );
}
