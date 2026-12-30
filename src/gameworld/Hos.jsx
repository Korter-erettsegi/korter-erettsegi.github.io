// A „Saját hős” karakterlapja: alak, szint, rang, osztály, felszerelés, trófeaterem. Minden adat a tanulásból jön (fejlodes.js, model.js).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EARNS, ERAS, ROLES, SKILLS, skillCounts, xpOf } from './model.js';
import { HELYEK, RANGOK, TARGYAK, allas, jelvenyek, kovetkezoTargyak, viselheti } from './fejlodes.js';
import { useWorld } from './World.jsx';
import './hos.css';

const alak = (role) => `./assets/gameworld/hos2/${role}.webp`; const itemUrl = (id) => `./assets/korter/jatek/tort_ruha/${id}.webp`;
const JEL = { outfit: 'M9 4 4 7l2 4 2-1v10h8V10l2 1 2-4-5-3a3 3 0 0 1-6 0Z', cloak: 'M12 3a3 3 0 0 0-3 3L5 20c4 2 10 2 14 0L15 6a3 3 0 0 0-3-3Zm0 6v11', accessory: 'M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-3-6h6l-1 6h-4Z', emblem: 'M12 3 5 5v6c0 5 3 8 7 10 4-2 7-5 7-10V5Z', prop: 'M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3Zm0 13a3 3 0 0 1 3-3h10' };
const Ikon = ({ hely }) => <svg className="h2-ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={JEL[hely]} /></svg>;
export function XpSav({ a }) {
  return <div className="h2-sav"><div className="h2-sav-fej"><b>{a.szint}. szint</b><span>{a.max ? 'Elérted a legmagasabb szintet' : `${a.van} / ${a.kell} XP`}</span></div>
    <div className="h2-csik" role="progressbar" aria-label="Haladás a következő szintig" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(a.arany * 100)}><i style={{ width: `${a.arany * 100}%` }} /></div></div>;
}
const LAPOK = [['megjelenes', 'Megjelenés'], ['felszereles', 'Felszerelés'], ['jelvenyek', 'Jelvények']];

function Megjelenes({ p, change }) {
  return <>
    <h3>Válassz hősosztályt</h3><p className="h2-halk">Bármikor válthatsz. Mindegyik osztály ugyanúgy fejlődik, és semmi sem vész el.</p>
    <div className="h2-osztalyok">{Object.entries(ROLES).map(([k, r]) => <button type="button" key={k} aria-pressed={p.role === k} onClick={() => change({ role: k })}><img src={alak(k)} alt="" loading="lazy" /><b>{r.name}</b><small>{p.role === k ? '✓ Kiválasztva' : r.ability}</small></button>)}</div>
    <h3>Kedvenc korszakod</h3>
    <div className="h2-gombok">{Object.entries(ERAS).map(([k, e]) => <button type="button" key={k} aria-pressed={p.era === k} onClick={() => change({ era: k })}>{e.mark} {e.name}</button>)}</div>
    <button type="button" className="h2-gomb" aria-pressed={p.hidden} onClick={() => change({ hidden: !p.hidden })}>{p.hidden ? 'Hős megjelenítése a játékokban' : 'Hős elrejtése a játékokban'}</button>
  </>;
}
function Felszereles({ p, change, a }) {
  const [hely, setHely] = useState('outfit'); const [mind, setMind] = useState(false); const lista = TARGYAK.filter((t) => t.hely === hely && (!t.osztaly || t.osztaly === p.role)); const latszik = mind ? lista : lista.filter((t, i) => t.szint <= a.szint || i < lista.findIndex((x) => x.szint > a.szint) + 3);
  const vesz = (t) => { const gear = { ...p.gear }; if (gear[t.hely] === t.id) delete gear[t.hely]; else gear[t.hely] = t.id; change({ gear }); };
  return <>
    <h3>Felszerelésgyűjtemény</h3><p className="h2-halk">Minden 5. szinten két új darabot kapsz. A tárgyak díszek, a játékban nem adnak előnyt. A figura rajzán egyelőre nem látszanak, a neved mellett a kiválasztott darabok listája jelenik meg.</p>
    <div className="h2-gombok" role="group" aria-label="Felszerelés fajtája">{Object.entries(HELYEK).map(([k, n]) => <button type="button" key={k} aria-pressed={hely === k} onClick={() => setHely(k)}><Ikon hely={k} /> {n}</button>)}</div>
    <div className="h2-racs">{latszik.map((t) => { const jo = viselheti(t.id, a.szint, p.role); const rajta = p.gear[t.hely] === t.id; return <button type="button" key={t.id} disabled={!jo} aria-pressed={rajta} onClick={() => vesz(t)}><Ikon hely={t.hely} /><b>{t.nev}</b><small>{!jo ? `🔒 ${t.szint}. szinten` : rajta ? '✓ Kiválasztva' : 'Kiválasztom'}</small></button>; })}</div>
    {lista.length > latszik.length && <button type="button" className="h2-gomb" onClick={() => setMind(true)}>Mind a {lista.length} darab megmutatása</button>}
    <h3>Küldetésemlékek</h3>
    <div className="h2-racs">{EARNS.map((it) => <button type="button" key={it.image} disabled={a.xp < it.at} aria-pressed={p.equipped === it.image} onClick={() => change({ equipped: it.image })}><img src={itemUrl(it.image)} alt="" /><b>{it.name}</b><small>{a.xp < it.at ? `🔒 ${it.at} XP-től` : p.equipped === it.image ? '✓ Kiválasztva' : 'Kiválasztom'}</small></button>)}</div>
  </>;
}
function Jelvenyek({ p, a }) {
  const [szuro, setSzuro] = useState('mind'); const l = jelvenyek(a.szint, p.mastered); const kesz = l.filter((j) => j.kesz).length; const lista = l.filter((j) => szuro === 'mind' || (szuro === 'kesz' ? j.kesz : j.fajta === szuro));
  return <>
    <h3>Trófeaterem</h3><p className="h2-halk">{kesz} / {l.length} jelvény a tiéd. Ezt csak te látod.</p>
    <div className="h2-gombok" role="group" aria-label="Jelvények szűrése">{[['mind', 'Mind'], ['kesz', 'Megszerzett'], ['tanulas', 'Tanulási'], ['szint', 'Szint']].map(([k, n]) => <button type="button" key={k} aria-pressed={szuro === k} onClick={() => setSzuro(k)}>{n}</button>)}</div>
    {lista.length ? <ul className="h2-ermek">{lista.map((j) => <li key={j.id} className={j.kesz ? 'kesz' : ''}><span className="h2-erem" aria-hidden="true">{j.fajta === 'szint' ? j.cel : '✦'}</span><div><b>{j.nev}</b><small>{j.kesz ? `✓ Megszerezted: ${j.feltetel}` : j.feltetel}</small>{!j.kesz && !j.varo && <small>{j.van} / {j.cel}</small>}</div></li>)}</ul> : <p>Még nincs megszerzett jelvényed. Az első tanulási jelvényhez öt jól megoldott elem kell.</p>}
  </>;
}
export function HeroJourney() {
  const { p, change } = useWorld(); const [lap, setLap] = useState('megjelenes'); const a = allas(xpOf(p), p.floor); const role = ROLES[p.role]; const kov = kovetkezoTargyak(a.szint); const counts = skillCounts(p); const visel = Object.values(p.gear).map((id) => TARGYAK.find((t) => t.id === id)?.nev).filter(Boolean);
  return <section className="h2" aria-label="Saját hősöm">
    <div className="h2-szinpad"><img src={alak(p.role)} alt={`${role.name}, a saját hősöd`} width="640" height="1252" /></div>
    <div className="h2-lap">
      <h2>Saját hős</h2><p className="h2-osztaly">{role.name} <span className="h2-rang" style={{ '--rang': a.rang.szin }}>{a.rang.nev}</span></p>
      <XpSav a={a} />
      <p className="h2-halk">{a.max ? `${a.xp} XP. A jelvényeket továbbra is gyűjtheted.` : a.orzott ? `A korábban elért szinted megmaradt. Összesen ${a.xp} XP-d van, a következő szinthez még ${a.hatra} kell.` : `Még ${a.hatra} XP a következő szintig. Minden új, helyesen megoldott tudáselem 10 XP.`}</p>
      {visel.length > 0 && <p className="h2-visel"><b>Felszerelésed:</b> {visel.join(', ')}</p>}
      <div className="h2-fulek" role="tablist" aria-label="Karakterem részei">{LAPOK.map(([k, n]) => <button type="button" role="tab" id={`h2-f-${k}`} aria-controls="h2-tartalom" aria-selected={lap === k} key={k} onClick={() => setLap(k)}>{n}</button>)}</div>
      <div id="h2-tartalom" role="tabpanel" aria-labelledby={`h2-f-${lap}`}>{lap === 'megjelenes' ? <Megjelenes p={p} change={change} /> : lap === 'felszereles' ? <Felszereles p={p} change={change} a={a} /> : <Jelvenyek p={p} a={a} />}</div>
      {kov && <div className="h2-kov"><b>Következő jutalom: {kov.szint}. szint</b><span>{kov.targyak.map((t) => t.nev).join(', ')}</span></div>}
      <Link className="h2-fo" to="/jatek/gyors/hos">Hőspróba indítása</Link>
    </div>
    <div className="h2-also">
      <section><h3>Tanulási készségek</h3>{Object.entries(SKILLS).map(([k, s]) => <p className="h2-keszseg" key={k}><span>{s}</span><b>{counts[k]} megoldott elem</b></p>)}</section>
      <section><h3>A tíz rang</h3><ol className="h2-rangok">{RANGOK.map((r) => <li key={r.nev} aria-current={r === a.rang ? 'step' : undefined} style={{ '--rang': r.szin }}><b>{r.nev}</b><small>{r.tol}. szinttől</small></li>)}</ol></section>
      <p className="h2-halk">A küldetés-XP és a jelvények ebben a böngészőben maradnak meg, és elkülönülnek a fiókhős szintjétől. A szint nem osztályzat.</p>
    </div>
  </section>;
}
