// A lecke fölötti sor: nyomtatás, és emelt szinten jelzés arról, van-e a leckében külön emelt szintű rész.
import { useVizsgaszint } from '../vizsgaszint.js';

export default function LeckeSor({ tab, emeltVan, nyomtathato = true }) {
  const [szint] = useVizsgaszint();
  const jelez = szint === 'emelt' && ['teljes', 'vazlat'].includes(tab);
  const gomb = nyomtathato && !['cornell', 'kerdezz', 'video', 'lepesek', 'dontes'].includes(tab); // a Cornell-jegyzetnek saját nyomtatógombja van
  if (!jelez && !gomb) return null;
  return (
    <div className="ln-sor no-print">
      {jelez ? <p>{emeltVan ? 'Az emelt szintű többletet az „Emelt szint:” felirat jelöli a szövegben.' : 'Ebben a leckében nincs külön emelt szintű rész, a szöveg mindkét szinten ugyanaz.'}</p> : <span />}
      {gomb && <button type="button" className="ln-nyomtat" onClick={() => window.print()}>🖨️ Nyomtatás</button>}
    </div>
  );
}
