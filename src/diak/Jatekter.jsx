// Játékok: egy kiemelt gyors játék, fajta szerinti szűrő és minden játék egyforma kártyán.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { JATEK } from '../games/adat.js';
import { betolt, gyakorolhato, hibak } from '../games/tudas.js';
import { useKi } from '../games/Menet.jsx';
import { Csoport, Oldal } from './elemek.jsx';

// kepek: útvonal szerinti kép, fajtak: [[név, [útvonalak]]], list: a látható játékok a Hub FEATURES sorai szerint
export default function Jatekter({ cim, list, kepek, fajtak }) {
  const [fajta, setFajta] = useState('');
  const ki = useKi();
  const n = useMemo(() => hibak(betolt(ki)).filter(gyakorolhato).length, [ki]);
  const fajtaja = (to) => fajtak.find(([, utak]) => utak.includes(to))?.[0];
  const lathato = list.filter(([, to]) => !fajta || fajtaja(to) === fajta);
  const van = fajtak.filter(([f]) => list.some(([, to]) => fajtaja(to) === f));
  return (
    <Oldal cim={cim}>
      <section className="dk-fo dk-gyors">
        <img src={kepek['/porgeto']} alt="" width="84" height="84" />
        <div><h2>Korpörgető</h2><p className="dk-al">8 kérdés, 3 perc</p><Link className="dk-gomb" to={JATEK['/porgeto'].gyors}>Gyors játék</Link></div>
      </section>
      <div className="dk-szurok" role="group" aria-label="Játék fajtája">
        {['', ...van.map(([f]) => f)].map((f) => <button key={f || 'mind'} type="button" aria-pressed={fajta === f} className={fajta === f ? 'on' : ''} onClick={() => setFajta(f)}>{f || 'Mind'}</button>)}
      </div>
      <div className="dk-jatekok">
        {lathato.map(([, to, jel, nev, leiras]) => {
          const a = JATEK[to];
          return (
            <article key={to} className="dk-jatek">
              <Link to={to} className="dk-jatek-fo">
                {kepek[to] ? <img src={kepek[to]} alt="" width="76" height="76" loading="lazy" /> : <span className="dk-jatek-jel" aria-hidden="true">{jel}</span>}
                <b>{nev}</b><small>{fajtaja(to) || 'Játék'}{a ? `, ${a.teljes}` : ''}</small><span className="dk-jatek-l">{leiras}</span>
              </Link>
              {a && <Link to={a.gyors} className="dk-jatek-gy" aria-label={`Gyors játék: ${nev}, körülbelül ${a.gyorsPerc} perc`}>Gyors, {a.gyorsPerc} perc</Link>}
            </article>
          );
        })}
      </div>
      <Csoport cim="Gyakorlás játékosan" sorok={[
        n > 0 && { to: '/gyors/hibaim', ikon: 'folytatom', cim: 'Hibáim', al: 'Csak azt gyakorlod, amit eddig elrontottál', jel: n },
        { to: '/jatek/villam', ikon: 'gyakorlok', cim: 'Villámküldetés', al: '8 kérdés a választott korszakból' },
        { to: '/jatek/gyors/hos', ikon: 'haladas', cim: 'Témapróba', al: 'Rövid próba egy témából' },
      ]} />
      <Csoport cim="Tanórára, az osztállyal" sorok={[
        { to: '/osztalymod', ikon: 'iskola', cim: '40 perces osztálymód', al: 'Kész óraterv, kivetítő és telefonok kóddal' },
        { to: '/varfoglalo/osztaly', ikon: 'terkep', cim: 'Várfoglaló osztálymód', al: 'Közös hadjárat a teremben' },
        { to: '/jatek/tanora', ikon: 'diasorok', cim: 'Tanórai mód', al: 'Közös feladat kivetítőn' },
      ]} />
    </Oldal>
  );
}
