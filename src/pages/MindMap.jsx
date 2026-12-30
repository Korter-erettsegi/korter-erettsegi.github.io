// Interaktív gondolattérkép, minden tananyaghoz ugyanazzal a módszerrel:
// színkódolt főágak időrendben, kulcsszavas elemek ikonnal, kattintásra magyarázó kártya,
// három tanulási szint (áttekintés – megértés – érettségi), összefüggések nyilakkal,
// gyakorlás (hiányos térkép, memóriaüzemmód) és saját tudásszint-jelölés (🟢🟡🔴).
import { useEffect, useMemo, useState } from 'react';

export const CATS = {
  politika: ['Politika', '#234E70'], allam: ['Államszervezet', '#234E70'], gazdasag: ['Gazdaság', '#167D60'],
  tarsadalom: ['Társadalom', '#C65D12'], konfliktus: ['Konfliktus, válság', '#A83246'], kultura: ['Kultúra, oktatás', '#70489B'], termeszet: ['Természetföldrajz', '#2F7D4F'],
};
const catOf = (c) => CATS[c] || ['Egyéb', '#7a5c2e'];
const NUM = '①②③④⑤⑥⑦⑧⑨';
const clean = (it) => {
  const when = String(it.when || '').trim();
  let t = String(it.t || '').replace(/\*\*/g, '').trim();
  if (when && t.startsWith(when)) t = t.slice(when.length).replace(/^[\s:.–-]+/, '');
  return { ...it, when, t };
};
const stripWhen = (label, when) => (when && label.includes(when) ? label : label);
const yearOf = (w) => { const m = String(w || '').match(/(Kr\. ?e\. ?)?(\d{1,4})/); return m ? (m[1] ? -Number(m[2]) : Number(m[2])) : 99999; };

const STATES = [['tudom', '🟢', 'Tudom'], ['bizonytalan', '🟡', 'Bizonytalan vagyok'], ['tanulni', '🔴', 'Még tanulnom kell']];

export default function MindMap({ map, storeKey = 'x' }) {
  const [level, setLevel] = useState(2);
  const [open, setOpen] = useState(null); // [bi, ii]
  const [mode, setMode] = useState('normal'); // normal | hianyos | memoria | osszefugges
  const [hidden, setHidden] = useState(new Set());
  const [shown, setShown] = useState(new Set());
  const [timer, setTimer] = useState(0);
  const [onlyWeak, setOnlyWeak] = useState(false);
  const sk = `kortar-mm-state:${storeKey}`;
  const [st, setSt] = useState(() => { try { return JSON.parse(localStorage.getItem(sk) || '{}'); } catch { return {}; } });
  const mark = (id, v) => { const n = { ...st, [id]: st[id] === v ? undefined : v }; setSt(n); try { localStorage.setItem(sk, JSON.stringify(n)); } catch { /* nincs tárhely */ } };

  const branches = useMemo(() => (map?.branches || []).map((b) => ({ ...b, items: (b.items || []).map(clean) })), [map]);
  const all = useMemo(() => branches.flatMap((b, bi) => b.items.map((it, ii) => ({ ...it, id: `${bi}-${ii}`, bi, cat: b.cat }))), [branches]);

  // memóriaüzemmód: 60 másodperc nézés, utána eltűnnek az elemek
  useEffect(() => {
    if (mode !== 'memoria' || timer <= 0) return undefined;
    const t = setTimeout(() => {
      if (timer === 1) { setHidden(new Set(all.map((x) => x.id))); setShown(new Set()); }
      setTimer(timer - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [mode, timer, all]);

  if (!branches.length) return null;
  const startHole = () => {
    const ids = all.map((x) => x.id).sort(() => Math.random() - 0.5).slice(0, Math.max(2, Math.round(all.length * 0.4)));
    setHidden(new Set(ids)); setShown(new Set()); setMode('hianyos'); setTimer(0);
  };
  const startMemory = () => { setHidden(new Set()); setShown(new Set()); setMode('memoria'); setTimer(60); };
  const stop = () => { setMode('normal'); setHidden(new Set()); setShown(new Set()); setTimer(0); };
  const isHidden = (id) => hidden.has(id) && !shown.has(id);
  const reveal = (id) => setShown((s) => new Set(s).add(id));
  const doneCount = [...hidden].filter((id) => shown.has(id)).length;

  const keyList = all.filter((x) => x.key || all.length <= 8).sort((a, b) => yearOf(a.when) - yearOf(b.when));
  const weakIds = new Set(Object.entries(st).filter(([, v]) => v && v !== 'tudom').map(([k]) => k));
  const sel = open ? branches[open[0]]?.items[open[1]] : null;

  const Item = ({ it, id }) => {
    if (onlyWeak && !weakIds.has(id) && Object.keys(st).length) return null;
    const hid = isHidden(id);
    const s = st[id];
    return (
      <li className={`mm2-item${hid ? ' hid' : ''}`}>
        <button className="mm2-it" onClick={() => (hid ? reveal(id) : setOpen(open && open.join() === id.replace('-', ',') ? null : id.split('-').map(Number)))}>
          {it.when && <span className="mm2-yr">{it.when}</span>}
          <span className="mm2-t">{hid ? '❓ Mi volt ez? – kattints' : <>{it.icon ? `${it.icon} ` : ''}{it.t}</>}</span>
          {s && <span className="mm2-st">{STATES.find((x) => x[0] === s)?.[1]}</span>}
        </button>
        {level === 3 && !hid && it.x && <p className="mm2-x">{it.x}{it.result ? <><br /><b>Következmény:</b> {it.result}</> : null}</p>}
      </li>
    );
  };

  return (
    <div className="mm2">
      <div className="mm2-bar no-print">
        <b className="tl2-title" style={{ margin: 0 }}>🧠 Gondolattérkép</b>
        <div className="seg" role="group" aria-label="Szint">
          <button className={level === 1 ? 'on' : ''} onClick={() => setLevel(1)}>🟢 Áttekintés</button>
          <button className={level === 2 ? 'on' : ''} onClick={() => setLevel(2)}>🔵 Megértés</button>
          <button className={level === 3 ? 'on' : ''} onClick={() => setLevel(3)}>🟣 Érettségi</button>
        </div>
        {level !== 1 && (
          <div className="row gap wrap">
            {mode === 'normal' ? <>
              <button className="btn btn-sm" onClick={startHole}>🧩 Hiányos térkép</button>
              <button className="btn btn-sm" onClick={startMemory}>👁️ Memória (60 mp)</button>
              {map.links?.length ? <button className="btn btn-sm" onClick={() => setMode('osszefugges')}>🔗 Összefüggések</button> : null}
              {Object.keys(st).length ? <button className={`btn btn-sm${onlyWeak ? ' btn-primary' : ''}`} onClick={() => setOnlyWeak((v) => !v)}>🔴🟡 Csak amit még tanulnom kell</button> : null}
            </> : <button className="btn btn-sm btn-primary" onClick={stop}>✓ Vissza a teljes térképhez</button>}
          </div>
        )}
      </div>
      {mode === 'hianyos' && <p className="small mm2-hint">🧩 Néhány elem eltűnt. Gondold végig, mi hiányzik, aztán kattints rá az ellenőrzéshez. ({doneCount}/{hidden.size})</p>}
      {mode === 'memoria' && (timer > 0
        ? <p className="small mm2-hint">👁️ Jegyezd meg a térképet! Még <b>{timer}</b> másodperc, utána az elemek eltűnnek.</p>
        : <p className="small mm2-hint">👁️ Idézd fel emlékezetből az elemeket, és kattints rájuk az ellenőrzéshez. ({doneCount}/{hidden.size})</p>)}

      {level === 1 ? (
        <div className="mm2-quick">
          <p className="small muted">Gyors áttekintés – dolgozat előtti ismétléshez.</p>
          <div className="mm2-center sm">{map.center}</div>
          <ul>{keyList.map((x) => <li key={x.id}><b>{x.when || '–'}</b> – {x.icon ? `${x.icon} ` : ''}{x.t}</li>)}</ul>
        </div>
      ) : mode === 'osszefugges' ? (
        <div className="mm2-links">
          <div className="mm2-center sm">{map.center}</div>
          {map.links.map((l, k) => (
            <div key={k} className="mm2-link">
              <span className="mm2-box">{l.a}</span>
              <span className="mm2-arrow"><small>{l.rel}</small>➜</span>
              <span className="mm2-box">{l.b}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="mm2-grid" style={{ '--n': branches.length }}>
          <div className="mm2-center">{map.center}</div>
          {branches.map((b, bi) => {
            const [cname, col] = catOf(b.cat);
            return (
              <section key={bi} className="mm2-branch" style={{ '--c': col }}>
                <header><span className="mm2-num">{NUM[bi] || bi + 1}</span><b>{stripWhen(b.label, b.when)}</b>{b.when && !b.label.includes(b.when) ? <em>{b.when}</em> : null}<small>{cname}</small></header>
                <ul>{b.items.map((it, ii) => <Item key={ii} it={it} id={`${bi}-${ii}`} />)}</ul>
              </section>
            );
          })}
        </div>
      )}

      {sel && level !== 1 && (
        <div className="mm2-card" role="dialog" aria-label={sel.t}>
          <button className="mm2-close" onClick={() => setOpen(null)} aria-label="Bezárás">✕</button>
          <h4>{sel.icon} {sel.t}</h4>
          {sel.when && <p className="mm2-yr big">{sel.when}</p>}
          {sel.x && <p>{sel.x}</p>}
          {sel.who && <p><b>Kik?</b> {sel.who}</p>}
          {sel.why && <p><b>Mi volt a célja, oka?</b> {sel.why}</p>}
          {sel.result && <p><b>Mi lett a következménye?</b> {sel.result}</p>}
          {(map.links || []).filter((l) => l.a === sel.t || l.b === sel.t).map((l, k) => <p key={k} className="small">🔗 {l.a} <b>{l.rel}</b> ➜ {l.b}</p>)}
          <div className="row gap wrap mt-s">
            {STATES.map(([v, ic, lab]) => <button key={v} className={`btn btn-sm${st[open.join('-')] === v ? ' btn-primary' : ''}`} onClick={() => mark(open.join('-'), v)}>{ic} {lab}</button>)}
          </div>
        </div>
      )}
      <p className="small muted mm2-legend">
        {Object.entries(CATS).filter(([k]) => k !== 'allam').map(([k, [n, c]]) => <span key={k}><i style={{ background: c }} /> {n}</span>)}
      </p>
    </div>
  );
}
