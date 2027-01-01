// Tanári „Tananyag” panel a térkép mellett (Történelmi atlasz, GeoFlow Földlabor): az éppen látható témához, réteghez tartozó tankönyvi lecke
// szövege, oldalai és atlaszlapjai. Csak tanárnak látszik. A térkép állapotát a beágyazott keretből olvassa (tananyagHozza.js).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AtlasMaps from './AtlasMaps.jsx';
import TananyagSzoveg from './TananyagSzoveg.jsx';
import { TankonyvOldalak, leckeCim, leckeTerkepei, leckeUt } from './LeckeTar.jsx';
import { keszSzakaszok, leckeSzoveg } from './leckeSzoveg.js';
import { loadKonyv } from './lessonsData.js';
import { supabase } from './supabase.js';
import { atlaszHozza, laborHozza, leckekHozza, terkepAllapot } from './tananyagHozza.js';
import { useAsync } from './useAsync.js';
import './lecketar.css';

const MERET = 'kortar-tananyagpanel-meret';
const olvasMeret = () => { try { return Math.min(4, Math.max(0, Number(localStorage.getItem(MERET) ?? 1))); } catch { return 1; } };
const FULEK = [['szoveg', 'Tananyag'], ['oldal', 'Tankönyv oldalai'], ['lap', 'Atlaszlapok']];

function Szoveg({ l, mats }) {
  const [a, setA] = useState(null);
  useEffect(() => {
    let on = true; setA(null);
    (async () => {
      const d = mats.find((m) => m.id === l.mid)?.digest; const { data: m } = await supabase.from('materials').select('id,title,subject,topic,body,folder,level').eq('id', l.mid).single();
      const { full } = await leckeSzoveg({ mid: l.mid, i: Math.floor((l.idx - 1000) / 50), al: (l.idx - 1000) % 50, d, m }); if (on) setA(full);
    })().catch((e) => on && setA({ error: e.message }));
    return () => { on = false; };
  }, [l, mats]);
  const kesz = useMemo(() => keszSzakaszok(a?.secs || []), [a]);
  if (!a) return <p className="muted"><span className="spinner" /> A lecke szövegének betöltése…</p>;
  if (a.images?.length) return a.images.map((k) => <img key={k.url} src={k.url} alt={k.name} style={{ width: '100%', height: 'auto' }} />); // képes tanulólap
  if (a.error || (!kesz && !a.body)) return <p className="notice">A lecke szövege most nem olvasható be. Nézd meg a tankönyv oldalait.</p>;
  return <TananyagSzoveg kesz={kesz || undefined} body={a.body} subject={l.subject} from={l.s?.from} to={l.s?.to} emelt={l.s?.emelt} />;
}

// keret: az a doboz, amelyben a térkép iframe-je van, film: az animált térkép neve, id: a Földlabor térképe
export default function TananyagPanel({ targy, keret, film = '', id = '', magyar = false, onClose }) {
  const konyv = useAsync(loadKonyv, []); const leckek = useMemo(() => (konyv.data?.lessons || []).filter((l) => l.subject === targy), [konyv.data, targy]);
  const [hozza, setHozza] = useState(() => (film ? atlaszHozza(film) : { szamok: [] })); const [kezi, setKezi] = useState(''); const [rogzit, setRogzit] = useState(false); const [ful, setFul] = useState('szoveg'); const [meret, setMeret] = useState(olvasMeret); const test = useRef(null); const sorrend = useRef([]);
  // amíg a panel nyitva van, követi, mit mutat a térkép
  useEffect(() => {
    if (rogzit) return undefined;
    const nez = () => {
      const w = keret.current?.querySelector('iframe:not([hidden])')?.contentWindow; const a = w && terkepAllapot(w); if (!a && !film) return;
      if (a?.retegek) { const regi = sorrend.current.filter((r) => a.retegek.includes(r)); a.retegek = sorrend.current = [...a.retegek.filter((r) => !regi.includes(r)), ...regi]; } // a most bekapcsolt réteg leckéi kerülnek előre
      const uj = targy === 'foldrajz' ? laborHozza(id, a) : atlaszHozza(film, a); setHozza((r) => (JSON.stringify(r) === JSON.stringify(uj) ? r : uj));
    };
    nez(); const t = setInterval(nez, 900); return () => clearInterval(t);
  }, [rogzit, film, id, targy, keret]);
  const talalat = useMemo(() => leckekHozza(leckek, hozza, targy, magyar), [leckek, hozza, targy, magyar]);
  useEffect(() => { setKezi(''); }, [talalat]);
  const l = leckek.find((x) => x.key === kezi) || talalat[0] || null; useEffect(() => { test.current?.scrollTo({ top: 0 }); }, [l?.key, ful]);
  const terkepek = useMemo(() => (l ? leckeTerkepei([l]) : []), [l]);
  const nagy = (d) => setMeret((m) => { const n = Math.min(4, Math.max(0, m + d)); try { localStorage.setItem(MERET, String(n)); } catch { /* nincs tárhely */ } return n; });
  return (
    <aside className={`tp-panel tp-m${meret}`} aria-label="Tananyag a térképhez">
      <header>
        <h2>Tananyag a térképhez</h2>
        <button type="button" onClick={() => nagy(-1)} disabled={meret === 0} aria-label="Kisebb betű">A−</button><button type="button" onClick={() => nagy(1)} disabled={meret === 4} aria-label="Nagyobb betű">A+</button>
        <button type="button" aria-pressed={rogzit} className={rogzit ? 'on' : ''} onClick={() => setRogzit(!rogzit)} title="Rögzítve a lecke nem vált, ha a térképen mást nyitsz meg">Rögzítés</button>
        <button type="button" onClick={onClose}>Bezárás</button>
      </header>
      {konyv.error ? <p className="notice error">A tananyag most nem tölthető be. Frissítsd az oldalt!</p> : !konyv.data ? <p className="muted">Betöltés…</p> : (
        <>
          <div className="tp-leckek" role="group" aria-label="A térképhez tartozó leckék">
            {talalat.map((x) => <button key={x.key} type="button" className={x === l ? 'on' : ''} aria-pressed={x === l} onClick={() => setKezi(x.key)}>{leckeCim(x)}</button>)}
            {!talalat.length && <p className="muted">Ehhez a nézethez nincs hozzárendelt lecke. Válassz a listából.</p>}
            <select aria-label="Másik lecke választása" value={kezi} onChange={(e) => { setKezi(e.target.value); }}><option value="">Másik lecke…</option>{leckek.map((x) => <option key={x.key} value={x.key}>{leckeCim(x)}</option>)}</select>
          </div>
          {l && (
            <>
              <nav className="tp-fulek" aria-label="A lecke részei">{FULEK.filter(([f]) => f !== 'lap' || terkepek.length).map(([f, n]) => <button key={f} type="button" className={ful === f ? 'on' : ''} aria-current={ful === f ? 'page' : undefined} onClick={() => setFul(f)}>{n}</button>)}<Link to={leckeUt(l)}>Teljes lecke</Link></nav>
              <div className="tp-test" ref={test} tabIndex={0} role="region" aria-label={leckeCim(l)}>
                <h3>{leckeCim(l)}</h3>
                {ful === 'szoveg' ? <Szoveg l={l} mats={konyv.data.mats} /> : ful === 'oldal' || !terkepek.length ? <TankonyvOldalak l={l} /> : <AtlasMaps maps={terkepek} />}
              </div>
            </>
          )}
        </>
      )}
    </aside>
  );
}
