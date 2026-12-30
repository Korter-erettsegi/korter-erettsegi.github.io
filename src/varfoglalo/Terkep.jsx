// A hadjárat térképe: színes birodalmak, régiók, helyőrségek. A jelölő mérete képpontban állandó, így telefonon is koppintható.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { grafika } from '../grafika/index.js';

// a grafikai csomag cserélhető képei (src/grafika/KIIRAS.md), hiányukban a rajzolt jelek látszanak
const JEL = grafika('varfoglalo/jel-helyorseg'); const FOVAR = grafika('varfoglalo/jel-fovar'); const SZOVET = grafika('varfoglalo/terulet-textura'); const OSTROM = grafika('varfoglalo/jel-ostrom');
// a főváros vára a helyőrséggel nő, a tetején a birodalom zászlója lobog
const VARAK = [0, 1, 2, 3].map((n) => grafika(`varfoglalo/var-${n}`)); export const VAN_VAR = VARAK.every(Boolean);
const varKep = (n) => VARAK[n < 4 ? 0 : n < 7 ? 1 : n < 11 ? 2 : 3];

// a birodalom címere: képe a csomagból, különben az emoji
const CIMER = { '🦅': 'solymok', '🐺': 'farkasok', '🐻': 'medvek', '🦁': 'oroszlanok', '🦌': 'szarvasok', '🐱': 'hiuzok', '🐗': 'vadkanok', '🦊': 'rokak' };
const zaszlo = (j) => grafika(`varfoglalo/zaszlo-${CIMER[j]}`);
export function Jel({ j }) { const u = grafika(`varfoglalo/cimer-${CIMER[j]}`); return u ? <img className="vf-jelkep" src={u} alt="" width="24" height="24" /> : j; }
// állapotkép (ostrom, vedelem, gyozelem, vereseg): csak akkor látszik, ha a csomagban van
export function Allapot({ mi, nagy = false, pot = null }) { const u = grafika(`varfoglalo/allapot-${mi}`); return u ? <img className={`vf-allapot${nagy ? ' nagy' : ''}`} src={u} alt="" /> : pot; }

const tar = {};
export function useTerkep(id) {
  const [m, setM] = useState(tar[id] || null);
  useEffect(() => { let on = true; if (tar[id]) { setM(tar[id]); return undefined; } setM(null); fetch(`./map/varfoglalo/${id}.json`).then((r) => r.json()).then((d) => { tar[id] = d; if (on) setM(d); }).catch(() => {}); return () => { on = false; }; }, [id]);
  return m?.id === id ? m : null;
}
export const TERKEPEK = [['magyar', 'Magyarország', '20 megye, 7 régió'], ['europa', 'Európa', '28 ország és országcsoport'], ['vilag', 'Világ', '33 terület, 6 földrész']];

export default function Terkep({ M, S, valaszthato, onVal, jelolt = null, nyil = null, villan = null, fokusz = null, nev = '', nagyithato = false }) {
  // Induláskor mindig a teljes térkép látszik. Nagyítani és mozgatni csak a játékos tud, a „Teljes térkép” gomb visszaállítja.
  const keret = useRef(null); const doboz = useRef(null); const kozep = useRef(null); const [alap, setAlap] = useState(0); const [z, setZ] = useState(1); const ar = M.w / M.h;
  useLayoutEffect(() => {
    const e = keret.current; if (!e) return undefined; setZ(1);
    const f = () => { const w = e.clientWidth - 6; if (w <= 0) return; const mh = parseFloat(getComputedStyle(doboz.current).maxHeight) || 9999; setAlap(Math.floor(Math.min(w, (mh - 6) * ar))); }; f();
    const o = new ResizeObserver(f); o.observe(e); window.addEventListener('resize', f); return () => { o.disconnect(); window.removeEventListener('resize', f); };
  }, [M]);
  const szel = alap * z; const k = (szel || 500) / M.w;
  const hol = useMemo(() => Object.fromEntries(M.tiles.map((t) => [t.id, t])), [M]);
  const nagyit = (uj) => { const e = doboz.current; const t = hol[fokusz]; const u = Math.min(4, Math.max(1, uj)); if (u === z) return; kozep.current = z === 1 && t ? [t.x / M.w, t.y / M.h] : [(e.scrollLeft + e.clientWidth / 2) / szel, (e.scrollTop + e.clientHeight / 2) / (szel / ar)]; setZ(u); };
  useLayoutEffect(() => { const e = doboz.current; const c = kozep.current; if (!e || !c) return; e.scrollLeft = c[0] * szel - e.clientWidth / 2; e.scrollTop = c[1] * (szel / ar) - e.clientHeight / 2; kozep.current = null; }, [z]);
  const r = Math.max(9, Math.min(13, Math.max({ magyar: 11, europa: 9.5, vilag: 8.5 }[M.id] || 10, szel / 46)) / k); // kis képernyőn kisebb jelölő, hogy ne fedjék egymást
  const varR = r * 2.15; // a vár képének fél szélessége
  const bs = r * 1.15; const lehet = (id) => Boolean(valaszthato?.has(id));
  // a koppintható kör legfeljebb a legközelebbi választható szomszéd feléig ér
  const gyuru = (t) => { let d = 20 / k; M.tiles.forEach((u) => { if (u.id !== t.id && lehet(u.id)) d = Math.min(d, Math.hypot(u.x - t.x, u.y - t.y) / 2); }); return Math.max(r * 1.2, d); };
  const hatterKep = grafika(`varfoglalo/hatter-${M.id}`); const szele = (a, b) => Math.abs(hol[a].x - hol[b].x) > M.w * 0.5;
  return (
    <div className="vf-tkeret" ref={keret}>
    <div className={`vf-terkep${z > 1 ? ' nagy' : ''}`} ref={doboz} style={alap ? { width: alap + 6, height: Math.round(alap / ar) + 6 } : undefined}>
      <svg viewBox={`0 0 ${M.w} ${M.h}`} style={{ width: szel || '100%', height: szel ? szel / ar : undefined }} role="group" aria-label={`Térkép: ${M.name}. ${nev}`}>
        <defs>
          <pattern id="vf-viz" width="26" height="14" patternUnits="userSpaceOnUse"><path d="M0 7q6.5-5 13 0t13 0" fill="none" stroke="#7ea3ad" strokeWidth="1" opacity=".55" /></pattern>
          <filter id="vf-arny" x="-3%" y="-3%" width="106%" height="106%"><feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#16303a" floodOpacity=".45" /></filter>
          {SZOVET && <pattern id="vf-szovet" width="256" height="256" patternUnits="userSpaceOnUse"><image href={SZOVET} width="256" height="256" /></pattern>}
        </defs>
        <rect width={M.w} height={M.h} fill="#a8c3c9" />{hatterKep ? <image href={hatterKep} width={M.w} height={M.h} preserveAspectRatio="none" /> : <rect width={M.w} height={M.h} fill="url(#vf-viz)" />}
        {M.hatter && <path d={M.hatter} fill="#cdc6b4" stroke="#b3aa94" />}
        {M.tenger.map(([a, b]) => (szele(a, b) ? [a, b].map((q) => { const x = hol[q].x < M.w / 2 ? 0 : M.w; return <line key={a + b + q} x1={hol[q].x} y1={hol[q].y} x2={x} y2={(hol[a].y + hol[b].y) / 2} className="vf-tenger" />; }) : <line key={a + b} x1={hol[a].x} y1={hol[a].y} x2={hol[b].x} y2={hol[b].y} className="vf-tenger" />))}
        <g filter="url(#vf-arny)">{M.tiles.map((t) => <path key={t.id} d={t.d} fill={M.zones[t.z].szin} />)}</g>
        {M.tiles.map((t) => { const [o] = S.t[t.id]; const c = o >= 0 ? S.jat[o].szin : null; const kat = lehet(t.id); return (
          <path key={t.id} d={t.d} fill={c || M.zones[t.z].szin} fillOpacity={c ? 0.86 : 0.55} stroke={kat ? '#fff3b0' : '#2b2219'} strokeWidth={(kat ? 3 : 1.1) / Math.max(k, 0.45)} className={`vf-t${kat ? ' kat' : ''}${jelolt === t.id ? ' jel' : ''}${villan === t.id ? ' villan' : ''}`} onClick={kat ? () => onVal(t.id) : undefined}><title>{`${t.name}${o >= 0 ? `, ${S.jat[o].nev}` : ', szabad'}, helyőrség ${S.t[t.id][1]}`}</title></path>); })}
        {SZOVET && <g pointerEvents="none" style={{ mixBlendMode: 'multiply' }}>{M.tiles.map((t) => <path key={t.id} d={t.d} fill="url(#vf-szovet)" />)}</g>}
        {(M.folyok || []).map((d, i) => <path key={i} d={d} fill="none" stroke="#5f93a8" strokeWidth="1.6" opacity=".8" pointerEvents="none" />)}{(M.tavak || []).map((d, i) => <path key={i} d={d} fill="#8fb6c2" pointerEvents="none" />)}
        {k > 0.85 && M.tiles.map((t) => <text key={t.id} x={t.x} y={t.y + r + 13} className="vf-nev" pointerEvents="none">{t.name}</text>)}
        {nyil && hol[nyil.honnan] && hol[nyil.cel] && !szele(nyil.honnan, nyil.cel) && <line x1={hol[nyil.honnan].x} y1={hol[nyil.honnan].y} x2={hol[nyil.cel].x} y2={hol[nyil.cel].y} className="vf-nyil" stroke={nyil.szin} strokeWidth={6 / k} />}
        {VAN_VAR && M.tiles.filter((t) => S.var[t.id] != null).map((t) => { const [o, n] = S.t[t.id]; const z = o >= 0 ? zaszlo(S.jat[o].jel) : null; return (
          <g key={t.id} transform={`translate(${t.x} ${t.y})`} pointerEvents="none"><image href={varKep(n)} x={-varR} y={-varR * 1.75} width={varR * 2} height={varR * 2} />{z && <image href={z} x={-varR * 0.14} y={-varR * 2.35} width={varR * 1.15} height={varR * 1.15} />}</g>); })}
        {OSTROM && nyil && hol[nyil.cel] && <image href={OSTROM} x={hol[nyil.cel].x - r * 3} y={hol[nyil.cel].y - r * 3} width={r * 6} height={r * 6} className="vf-ostrom" pointerEvents="none" />}
        {M.tiles.map((t) => { const [o, n] = S.t[t.id]; const j = o >= 0 ? S.jat[o] : null; const kat = lehet(t.id); const var_ = S.var[t.id] != null && !VAN_VAR; return (
          <g key={t.id} transform={`translate(${t.x} ${t.y})`} className={`vf-j${kat ? ' kat' : ''}${jelolt === t.id ? ' jel' : ''}`} {...(kat ? { role: 'button', tabIndex: 0, 'aria-label': `${t.name}, helyőrség ${n}${j ? `, ${j.nev}` : ', szabad'}`, onClick: () => onVal(t.id), onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onVal(t.id); } } } : { pointerEvents: 'none' })}>
            {kat && <circle r={gyuru(t)} className="vf-gyuru" style={VAN_VAR && S.var[t.id] != null ? { fillOpacity: 0.35 } : undefined} />}
            {/* a fővárat bástya, a többi területet pajzs jelzi, így a jel színek nélkül is olvasható */}
            <path d={!var_ && JEL ? `M0 ${-1.045 * r}L${0.915 * r} ${-0.74 * r}V${0.17 * r}Q${0.8 * r} ${0.95 * r} 0 ${1.37 * r}Q${-0.8 * r} ${0.95 * r} ${-0.915 * r} ${0.17 * r}V${-0.74 * r}Z` : var_ ? `M${-bs} ${bs}V${-bs}h${bs * 0.45}v${bs * 0.4}h${bs * 0.33}v${-bs * 0.4}h${bs * 0.44}v${bs * 0.4}h${bs * 0.33}v${-bs * 0.4}H${bs}V${bs}Z` : `M${-r} ${-r * 0.9}H${r}V${r * 0.15}Q${r} ${r * 0.85} 0 ${r * 1.2}Q${-r} ${r * 0.85} ${-r} ${r * 0.15}Z`} fill={j ? j.szin : '#efe6cf'} stroke={j ? '#fff' : '#4a3d2c'} strokeWidth={1.8 / k} />
            {(var_ ? FOVAR : JEL) && <image href={var_ ? FOVAR : JEL} x={-1.5 * r} y={(var_ ? -1.5 : -1.35) * r} width={3 * r} height={3 * r} pointerEvents="none" />}
            <text y={r * (var_ ? 0.62 : 0.38)} fontSize={r * 1.15} textAnchor="middle" fontWeight="800" fill={j ? '#fff' : '#2b2219'}>{n}</text>
          </g>); })}
      </svg>
    </div>
    {nagyithato && <div className="vf-nagyito" role="group" aria-label="A térkép nagyítása">
      <button type="button" onClick={() => nagyit(z / 1.5)} disabled={z <= 1} aria-label="Kicsinyítés">−</button>
      <button type="button" onClick={() => nagyit(z * 1.5)} disabled={z >= 4} aria-label="Nagyítás">+</button>
      <button type="button" onClick={() => nagyit(1)} disabled={z <= 1}>Teljes térkép</button>
    </div>}
    </div>
  );
}
