// „Vissza a játékba” sáv: ha a játékos a Közös Birodalomból átment egy feladatra, minden oldalon ott a visszaút.
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './vissza.css';

const K = 'kortar-vilag-nyitva';   // lapfülenként: { id, nev }
export const nyitva = (id, nev) => { try { sessionStorage.setItem(K, JSON.stringify({ id, nev })); } catch { /* nincs tárhely */ } };
export const zarva = (id) => { try { if (!id || olvas()?.id === id) sessionStorage.removeItem(K); } catch { /* nincs tárhely */ } };
const olvas = () => { try { return JSON.parse(sessionStorage.getItem(K) || 'null'); } catch { return null; } };

export default function VisszaJatek() {
  const { pathname } = useLocation(); const [v, setV] = useState(null);
  useEffect(() => { setV(olvas()); }, [pathname]);
  if (!v?.id || /^\/(birodalom\/vilag\/|jatek\/|tanar\/jatek\/)/.test(pathname)) return null;
  return <div className="vissza-jatek no-print" role="navigation" aria-label="Vissza a játékba"><span>🏰 <b>{v.nev}</b> közben is fejlődik.</span><Link className="btn btn-sm btn-primary" to={`/birodalom/vilag/${v.id}`}>← Vissza a játékba</Link><button type="button" className="btn btn-sm" aria-label="A sáv elrejtése" onClick={() => { zarva(); setV(null); }}>✕</button></div>;
}
