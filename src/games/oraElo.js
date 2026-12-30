// A 40 perces osztálymód élő csatornája (Supabase Realtime, mint a Tatár-verseny). Az állapot szabályai: oraAllapot.js
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../supabase.js';
import { csatorna, eloBelep, ir, kuldo, olvas } from './elo.js';
import { befogad, jelzes, kizar, lejart, leptet, NAP, nevTiszta, nezet, ujKod, ujOra } from './oraAllapot.js';

// ---------- élő csatorna ----------
const csat = (kod, r) => csatorna('osztalymod', kod, r);
const UT = 3000;
const KULCS = 'tf-ora-allapot';
export const mentettOra = () => { const S = olvas(KULCS); if (lejart(S)) { ir(KULCS, null); return null; } return S; };
export function inditOra(beall) { const S = ujOra(beall, ujKod()); ir(KULCS, S); return S; }

export function useOraTanar(kezdo) {
  const S = useRef(kezdo); const [st, setSt] = useState(() => nezet(kezdo)); const [el, setEl] = useState(false); const ki = useRef(null); const teljes = useRef(Date.now() + 15000); const zar = useRef(false);
  const jelez = useCallback(() => { if (!zar.current) ki.current?.send({ type: 'broadcast', event: 'ora', payload: jelzes(S.current, Date.now() < teljes.current) }); }, []);
  const all = useCallback((uj) => { S.current = uj; ir(KULCS, uj); setSt(nezet(uj)); }, []);
  useEffect(() => {
    if (!supabase) return undefined;
    const be = csat(kezdo.kod, 'be').on('broadcast', { event: 'me' }, ({ payload: u }) => {
      if (zar.current) return; const r = befogad(S.current, u); if (r.S !== S.current) all(r.S);
      if (r.valasz) ki.current?.send({ type: 'broadcast', event: 'valasz', payload: r.valasz });
      if (u?.kerek) { const volt = Date.now() < teljes.current - 5000; teljes.current = Date.now() + 7000; if (!volt) jelez(); }
    }).subscribe();
    ki.current = csat(kezdo.kod, 'ki'); ki.current.subscribe((x) => { setEl(x === 'SUBSCRIBED'); if (x === 'SUBSCRIBED') jelez(); });
    const t = setInterval(jelez, UT); const n = setInterval(() => setSt(nezet(S.current)), 2500);
    return () => { clearInterval(t); clearInterval(n); supabase.removeChannel(be); supabase.removeChannel(ki.current); };
  }, []);
  const lep = useCallback((i, mp, szunet = false) => { all(leptet(S.current, i, mp, szunet)); jelez(); }, []);
  const ki1 = useCallback((pid) => { all(kizar(S.current, pid)); jelez(); }, []);
  const vege = useCallback(async () => { zar.current = true; ir(KULCS, null); for (let i = 0; i < 3; i++) { ki.current?.send({ type: 'broadcast', event: 'vege', payload: { kod: kezdo.kod } }); await new Promise((r) => { setTimeout(r, 350); }); } }, []);
  return { st, el, lep, kizar: ki1, vege };
}

const DIAK = 'tf-ora-diak';
export const mentettDiak = (kod) => { const x = olvas(DIAK); return x?.kod === kod && Date.now() - x.mikor < NAP ? x : null; };
export const felejtDiak = () => ir(DIAK, null);
export async function belep(kod, nev) {
  const x = { ...(await eloBelep('osztalymod', kod, nevTiszta(nev), 'Nem találom ezt az órát. Ellenőrizd a kódot, és hogy a kivetítőn nyitva van-e az óra!')), menetek: [] }; ir(DIAK, x); return x;
}
export function useOraDiak(en) {
  const [st, setSt] = useState(() => (en.beall ? { beall: en.beall, fazis: en.fazis ?? -1, mp: null, szunet: true, menetek: en.menetek, nev: en.nev } : null)); const [net, setNet] = useState(false);
  const X = useRef({ menetek: [], ...en }); const megvan = useRef(new Set()); const kuld = useRef(null); const utolso = useRef(Date.now());
  const me = useCallback(() => { kuld.current?.('me', { id: X.current.id, pid: X.current.pid, nev: X.current.nev, kerek: !X.current.beall, menetek: X.current.menetek.filter((m) => !megvan.current.has(m.f)) }); }, []);
  useEffect(() => {
    if (!supabase) return undefined;
    const be = csat(en.kod, 'be'); kuld.current = kuldo(be);
    const ki = csat(en.kod, 'ki').on('broadcast', { event: 'ora' }, ({ payload: p }) => {
      if (!p || p.kod !== en.kod) return; utolso.current = Date.now(); setNet(false);
      if (p.ban?.includes(X.current.pid)) { setSt({ kizarva: true }); return; }
      megvan.current = new Set(p.megvan?.[X.current.pid] || []);
      X.current = { ...X.current, fazis: p.fazis, ...(p.beall ? { beall: p.beall } : {}) }; ir(DIAK, X.current);
      if (!X.current.beall) { me(); return; }
      setSt({ beall: X.current.beall, fazis: p.fazis, mp: p.mp, szunet: p.szunet, menetek: X.current.menetek, nev: X.current.nev });
    }).on('broadcast', { event: 'vege' }, () => { setSt({ nincs: true }); ir(DIAK, null); }).subscribe((x) => { if (x === 'SUBSCRIBED') me(); });
    const t = setInterval(() => { me(); setNet(Date.now() - utolso.current > 15000); }, 5000 + Math.random() * 1500);
    return () => { clearInterval(t); kuld.current = null; supabase.removeChannel(ki); supabase.removeChannel(be); };
  }, [en.pid]);
  const bead = useCallback((f, m) => { if (X.current.menetek.some((x) => x.f === f)) return; X.current = { ...X.current, menetek: [...X.current.menetek, { f, ...m }] }; ir(DIAK, X.current); setSt((s) => (s?.beall ? { ...s, menetek: X.current.menetek } : s)); me(); }, []);
  return { st, net, bead };
}
