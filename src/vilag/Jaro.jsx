// Birodalom 4.3 – mozgó lakók: munkahelyükön dolgoznak, aztán elsétálnak a raktárhoz, piacra, térre vagy az építkezéshez, és vissza.
import { useEffect, useRef, useState } from 'react';
import { IMG } from './api.js';

const ALLO = ['kovacs', 'kofarago', 'banyasz']; const DOLG = [...ALLO, 'foldmuves', 'favago', 'epito'];   // kinek van munkamozdulata
const V = 4.2;   // séta: a település szélességének hány százaléka másodpercenként
// Út a központi tér szélén át, hogy ne a házakon gázoljanak keresztül
export const jarat = (a, b) => {
  if (!b) return [a]; const ter = ([x, y]) => { const t = Math.atan2((y - 55) * 1.7, x - 50); return [50 + 11.5 * Math.cos(t), 56 + 8 * Math.sin(t)]; };
  return Math.hypot(a[0] - b[0], a[1] - b[1]) < 16 ? [a, b] : [a, ter(a), ter(b), b];
};
// Járőrút a fal előtt: minden őrnek saját szakasza van
export const orjarat = (i) => { const p = []; for (let x = 12 + i * 15; x <= 28 + i * 15; x += 4) p.push([x, 55 + 37 * Math.sqrt(1 - ((x - 50) / 47) ** 2)]); return i % 2 ? p.reverse() : p; };

export function Jaro({ n, ut, i = 0, z = 0 }) {
  const el = useRef(null); const kulcs = ut.map((p) => p.map((v) => v.toFixed(1)).join()).join(';'); const all = ALLO.includes(n) || ut.length < 2;
  const [m, setM] = useState('m'); const [bal, setBal] = useState(false); const [nyugi] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (all || nyugi || !el.current?.animate) return undefined; let vege = false; let an; let t; const var_ = (ms) => new Promise((ok) => { t = setTimeout(ok, ms); });
    const menj = async (p) => {
      setM('j');
      for (let k = 1; k < p.length && !vege; k++) {
        const [a, b] = [p[k - 1], p[k]]; const d = Math.hypot(b[0] - a[0], (b[1] - a[1]) / 1.6); if (d < .3) continue; if (Math.abs(b[0] - a[0]) > .5) setBal(b[0] < a[0]);
        an = el.current?.animate([a, b].map(([x, y]) => ({ left: `${x}%`, top: `${y}%`, zIndex: z || Math.round(4.4 + y) })), { duration: (d / V) * 1000, fill: 'forwards' }); if (!an) return;
        await an.finished.catch(() => {});
      }
    };
    (async () => { const or = n === 'or'; if (!or) await var_(900 + i * 1300); while (!vege) { await menj(ut); if (vege) break; setM('a'); await var_(or ? 900 : 2200); if (vege) break; await menj([...ut].reverse()); if (vege) break; setM('m'); await var_(or ? 900 : 5000 + i * 700); } })();
    return () => { vege = true; clearTimeout(t); an?.cancel(); };
  }, [kulcs, all, nyugi]); // eslint-disable-line react-hooks/exhaustive-deps
  const kep = nyugi || (m === 'a' || (m === 'm' && !DOLG.includes(n))) ? 'a' : m;
  return <span ref={el} className="bv-jaro" data-f={n} data-m={kep} style={{ left: `${ut[0][0]}%`, top: `${ut[0][1]}%`, zIndex: z || Math.round(4.4 + ut[0][1]) }}><img src={`${IMG}m_${n}_${kep}.webp`} alt="" draggable="false" style={bal && !all ? { transform: 'scaleX(-1)' } : undefined} /></span>;
}
