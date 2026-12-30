// Gyors kör (/gyors/:mod): nyolc kérdés azonnal. A hosszú építkezős játékok (KorHős, Trónra fel!) egykoppintásos menete,
// a /gyors/hibaim pedig a bármelyik játékban elrontott kérdéseket gyakoroltatja.
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { shuffle } from '../data.js';
import { QCard, useGameScope } from '../games/ui.jsx';
import { makeQuestion } from '../games/pool.js';
import { Indul, Ismetles, MenetVege, pontSzabaly, useKi, useMenet } from '../games/Menet.jsx';
import { betolt, gyakorolhato, hibak, kerdesBej, sorsol } from '../games/tudas.js';
import { useFelulre } from '../games/felulre.js';

const MOD = {
  hos: ['🦸 Hősedzés', 'Minden jó válasz aranyat és tapasztalatot ad a hősödnek.', '/hos', 'A hősöm'],
  birodalom: ['👑 Kincstári kör', 'Minden jó válasz arany a kincstárba, ebből építkezhetsz tovább.', '/birodalom', 'Tovább az építkezéshez'],
};

export function KerdesKor({ kerdesek, menet, onKesz, fej }) {
  const [i, setI] = useState(0); useFelulre(i);
  const q = kerdesek[i]; const jo = menet.log.filter((x) => x.ok).length;
  if (!q) return null;
  return (
    <>
      <div className="row space center-v mn-fej"><span className="muted">{fej} · {i + 1}. kérdés / {kerdesek.length}</span><span className="score">{jo} helyes</span></div>
      <div className="mn-sav" aria-hidden="true"><i style={{ width: `${(i / kerdesek.length) * 100}%` }} /></div>
      <QCard key={i} q={q} doneLabel={i + 1 < kerdesek.length ? 'Következő' : 'Eredmény'} onDone={(ok, opt) => { menet.valasz(ok, kerdesBej(q, opt)); setI(i + 1); if (i + 1 >= kerdesek.length) onKesz(); }} />
    </>
  );
}

function Kor({ mod }) {
  const [cim, leiras, ut, utCim] = MOD[mod]; const scope = useGameScope(); const ki = useKi(); const menet = useMenet(mod);
  const [kor, setKor] = useState(null); const [vege, setVege] = useState(false);
  const indit = () => { menet.uj(); setVege(false); setKor({ id: Date.now(), k: sorsol(scope.items, 10, betolt(ki), shuffle).map((i) => makeQuestion(i, scope.pool)).filter(Boolean).slice(0, 8) }); };
  useEffect(() => { if (!kor && !scope.loading && scope.items.length) indit(); }, [scope.loading, scope.items.length]);
  useFelulre(vege);
  if (!kor) return <Indul />;
  return (
    <div className="container page narrow">
      {!vege ? <><h1 className="mn-cim">{cim}</h1><KerdesKor key={kor.id} kerdesek={kor.k} menet={menet} onKesz={() => setVege(true)} fej={scope.title} /></>
        : <><h1>{menet.log.filter((x) => x.ok).length} / {kor.k.length} helyes 🏁</h1><p>{leiras}</p><MenetVege key={kor.id} menet={menet} onUj={indit} ujCim="▶ Új gyors kör"><Link className="btn" to={ut}>{utCim}</Link></MenetVege></>}
    </div>
  );
}

function Hibaim() {
  const ki = useKi(); const menet = useMenet('hibaim'); const [kesz, setKesz] = useState(false);
  const l = useMemo(() => hibak(betolt(ki)).filter(gyakorolhato), [ki, kesz]); const most = useMemo(() => l.slice(0, 10), [l]);
  return (
    <div className="container page narrow">
      <h1 className="mn-cim">🎯 Hibáim</h1>
      {kesz ? <><MenetVege menet={menet}><Link className="btn btn-primary" to="/jatek">Vissza a játékokhoz</Link></MenetVege>{l.length > 0 && <p className="mt">Még {l.length} korábbi hibád vár gyakorlásra.</p>}</>
        : most.length ? <Ismetles hibak={most} menet={menet} onKesz={() => setKesz(true)} vegeCim="Eredmény" />
          : <><p className="lead">Most nincs mit javítani. Játssz egy gyors menetet, és itt összegyűlnek az elrontott kérdések.</p><p className="small muted">{pontSzabaly}</p><Link className="btn btn-primary" to="/porgeto?gyors=1">▶ Gyors Korpörgető</Link></>}
    </div>
  );
}

export default function GyorsKor() {
  const { mod } = useParams();
  if (mod === 'hibaim') return <Hibaim />;
  return MOD[mod] ? <Kor key={mod} mod={mod} /> : <div className="container page"><p>Nincs ilyen gyors kör.</p><Link className="btn" to="/jatek">Játékok</Link></div>;
}
