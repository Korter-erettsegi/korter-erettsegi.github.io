// A Várfoglaló osztálymód élő kapcsolata: a kivetítő és a telefonok horgai. Az állapotlépések az osztaly.js-ben vannak.
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../supabase.js';
import { csatorna, eloBelep, ir, kuldo, olvas } from '../games/elo.js';
import { NAP, nevTiszta } from '../games/oraAllapot.js';
import { befogad, jelzes } from './osztaly.js';

const csat = (kod, r) => csatorna('varfoglalo', kod, r); const KULCS = 'tf-var-ora'; const DIAK = 'tf-var-diak';
export const mentettHadjarat = () => { const A = olvas(KULCS); if (!A || Date.now() - A.kezdve > NAP) { ir(KULCS, null); return null; } return A; };
export const mentHadjarat = (A) => ir(KULCS, A);
export function useKivetito(M, kezdo) {
  const R = useRef(kezdo); const [A, setA] = useState(kezdo); const [elo, setElo] = useState(false); const ki = useRef(null); const zar = useRef(false); const kes = useRef(null);
  const jelez = useCallback(() => { if (!zar.current) ki.current?.send({ type: 'broadcast', event: 'allas', payload: jelzes(R.current) }); }, []);
  // a szavazatok sűrűn jönnek, ezért ezekről legfeljebb 0,7 másodpercenként megy körbe üzenet
  const kesve = useCallback(() => { if (!kes.current) kes.current = setTimeout(() => { kes.current = null; jelez(); }, 700); }, []);
  const all = useCallback((uj, azonnal = true) => { R.current = uj; ir(KULCS, uj); setA(uj); if (azonnal) jelez(); }, []);
  useEffect(() => {
    if (!supabase) return undefined;
    const be = csat(kezdo.kod, 'be').on('broadcast', { event: 'me' }, ({ payload: u }) => {
      if (zar.current) return; const r = befogad(M, R.current, u); if (r.A !== R.current) all(r.A, false); if (r.valasz) ki.current?.send({ type: 'broadcast', event: 'valasz', payload: r.valasz }); if (u?.kerek || u?.cel || u?.val != null) kesve();
    }).subscribe();
    ki.current = csat(kezdo.kod, 'ki'); ki.current.subscribe((x) => { setElo(x === 'SUBSCRIBED'); if (x === 'SUBSCRIBED') jelez(); });
    const t = setInterval(jelez, 3500); return () => { clearInterval(t); clearTimeout(kes.current); supabase.removeChannel(be); supabase.removeChannel(ki.current); };
  }, []);
  const zarol = useCallback(async () => { zar.current = true; ir(KULCS, null); for (let i = 0; i < 3; i++) { ki.current?.send({ type: 'broadcast', event: 'vege', payload: { kod: kezdo.kod } }); await new Promise((r) => { setTimeout(r, 350); }); } }, []);
  return { A, R, elo, all, zarol };
}
export const mentettKatona = (kod) => { const x = olvas(DIAK); return x?.kod === kod && Date.now() - x.mikor < NAP ? x : null; };
export const felejtKatona = () => ir(DIAK, null);
export async function csatlakozik(kod, nev) { const x = await eloBelep('varfoglalo', kod, nevTiszta(nev), 'Nem találom ezt a hadjáratot. Ellenőrizd a kódot, és hogy a kivetítőn nyitva van-e a játék!'); ir(DIAK, x); return x; }
export function useTelefon(en) {
  const [st, setSt] = useState(null); const [net, setNet] = useState(false); const kuld = useRef(null); const uzen = useRef({}); const utolso = useRef(Date.now()); const kapta = useRef(true);
  const me = useCallback((x = {}) => { kuld.current?.('me', { id: en.id, pid: en.pid, nev: en.nev, ...uzen.current, ...x }); }, []);
  useEffect(() => {
    if (!supabase) return undefined; const be = csat(en.kod, 'be'); kuld.current = kuldo(be);
    const ki = csat(en.kod, 'ki').on('broadcast', { event: 'allas' }, ({ payload: p }) => {
      if (!p || p.kod !== en.kod) return; utolso.current = Date.now(); setNet(false); if (p.ban?.includes(en.pid)) { setSt({ kizarva: true }); return; }
      kapta.current = p.kaptuk.includes(en.pid) || !(uzen.current.kor === p.S.kor && ((p.faz === 'cel' && uzen.current.cel) || (p.faz === 'kerdes' && uzen.current.val != null))); setSt(p);
    }).on('broadcast', { event: 'vege' }, () => { setSt({ nincs: true }); ir(DIAK, null); }).subscribe((x) => { if (x === 'SUBSCRIBED') me({ kerek: true }); });
    // ha a kivetítő nem igazolta vissza a szavazatot vagy a választ, újraküldjük
    let n = 0; const t = setInterval(() => { n += 1; if (!kapta.current || n % 3 === 0) me(); setNet(Date.now() - utolso.current > 14000); }, 2000 + Math.random() * 500);
    return () => { clearInterval(t); kuld.current = null; supabase.removeChannel(ki); supabase.removeChannel(be); };
  }, [en.pid]);
  const mond = useCallback((x) => { uzen.current = x; kapta.current = false; me(); }, []);
  return { st, net, mond };
}
