// A települési főtér: a rajzolómotor és a játék közti híd. Az állapot a szerveré, itt csak megjelenik; minden épület gombként is elérhető.
import { useEffect, useMemo, useRef, useState } from 'react';
import { FAZ, fazis, halad, name } from '../api.js';
import { createFoter } from './motor.js';
import { felt, szintOf, szintek } from './terv.js';
import './foter.css';

export default function Foter({ me, R, camp, kor, ido, sel, pick }) {
  const cv = useRef(null); const m = useRef(null); const cb = useRef(pick); cb.current = pick; const [z, setZ] = useState(1); const [nagy, setNagy] = useState(false);
  useEffect(() => {
    const mm = (q) => !!window.matchMedia?.(q).matches; const e = createFoter(cv.current, { onPick: (p) => cb.current(p), onCam: setZ, nyugi: mm('(prefers-reduced-motion: reduce)'), keves: mm('(max-width: 800px)') || (navigator.deviceMemory || 8) <= 4 }); m.current = e;
    const o = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([x]) => (x.isIntersecting ? e.indul() : e.allj())); o?.observe(cv.current);   // ha nem látszik, nem rajzol
    return () => { o?.disconnect(); e.destroy(); m.current = null; };
  }, []);
  useEffect(() => { if (!nagy) return undefined; const f = (e) => e.key === 'Escape' && setNagy(false); const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; window.addEventListener('keydown', f); return () => { document.body.style.overflow = o; window.removeEventListener('keydown', f); }; }, [nagy]);
  const SZINT = szintek(camp); const szint = szintOf(me, camp); const kov = szint < 6 ? felt(me, szint + 1, camp) : [];
  const nev = (p) => { if (p === -1) return me.fort ? R.wall[me.fort].n : 'Fal'; if (p === -2) return me.square > 1 ? R.square[me.square].n : 'Falutér'; const b = me.b.find((x) => x.p === p); return b ? `${name(R, b.b, b.l)}, ${b.l}. szint` : 'Szabad telek'; };
  const s = useMemo(() => ({ szint, b: me.b, q: me.q.map((q) => ({ p: q.p, b: q.b, l: q.l, h: halad(q, kor), ido: ido(q) })), fort: me.fort, square: me.square, pop: me.pop, guard: me.guard, camp, sel }), [me, kor, camp, sel, szint]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { m.current?.set({ ...s, nev }); }, [s]); // eslint-disable-line react-hooks/exhaustive-deps
  const elozo = useRef(szint); const [uj, setUj] = useState(false); useEffect(() => { if (szint > elozo.current) { setUj(true); const t = setTimeout(() => setUj(false), 6000); elozo.current = szint; return () => clearTimeout(t); } elozo.current = szint; return undefined; }, [szint]);
  const gomb = (p) => { const q = me.q.find((x) => x.p === p); const b = me.b.find((x) => x.p === p); const n = p >= 0 && !b && q ? `${name(R, q.b, q.l)}, épül` : p >= 0 && !b ? `Szabad telek (${p + 1}.)` : nev(p); return <button key={p} type="button" aria-pressed={sel === p} onClick={() => pick(p)}>{n}{q ? `. ${FAZ[fazis(halad(q, kor))]}, még ${ido(q)}` : ''}</button>; };
  return <div className={`ft${nagy ? ' ft-nagy' : ''}`}>
    <div className="ft-kep">
      <canvas ref={cv} role="img" aria-label={`${SZINT[szint].n} főtere: ${me.b.length} épület, ${me.pop} lakó. Az épületek listája a kép után következik.`} />
      <div className="ft-rang" title={SZINT[szint].d}><b>{SZINT[szint].n}</b><small>{szint}. fejlettségi fok a 6-ból</small></div>
      {uj && <p className="ft-uj" role="status">🎉 A település rangja: <b>{SZINT[szint].n}</b></p>}
      <div className="ft-esz"><button type="button" aria-label="Nagyítás" disabled={z >= 3.2} onClick={() => m.current?.zoom(1.35)}>＋</button><button type="button" aria-label="Kicsinyítés" disabled={z <= 1} onClick={() => m.current?.zoom(1 / 1.35)}>−</button>{z > 1.01 && <button type="button" aria-label="Teljes település" onClick={() => m.current?.alap()}>⤢</button>}<button type="button" aria-label={nagy ? 'Kilépés a nagy nézetből' : 'Nagy nézet'} aria-pressed={nagy} onClick={() => setNagy(!nagy)}>{nagy ? '✕' : '⛶'}</button></div>
    </div>
    <div className="ft-lista" role="group" aria-label="Épületek és telkek">{Array.from({ length: 16 }, (_, p) => gomb(p))}{gomb(-1)}{gomb(-2)}</div>
    <p className="ft-kov">{szint < 6 ? <><b>Következő fok: {SZINT[szint + 1].n}.</b> {kov.map(([n, ok]) => <span key={n} className={ok ? 'ok' : ''}>{ok ? '✓' : '○'} {n}</span>)}<small>{SZINT[szint].d}</small></> : <b>A település elérte a legmagasabb fokot.</b>}</p>
  </div>;
}
