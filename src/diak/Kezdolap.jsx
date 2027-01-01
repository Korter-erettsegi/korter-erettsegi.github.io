// A belépés utáni első képernyő: a kiadott iskolai feladat, folytatás, mai feladatok, Tanulási út és a szoba. Telefonon egy képernyőre fér.
// Csak valódi adat jelenik meg: az utolsó megnyitott lecke, a kész leckék, a halványuló fogalmak, a mai válaszok és a tanár feladatai.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { supabase } from '../supabase.js';
import { srpc } from '../ai.js';
import { subjOf, useSubject } from '../subject.jsx';
import { subtopicById, useGraphic } from '../graphics.js';
import { lessonsOfSub, progressOf, subtopicsOfLesson } from '../altemak.js';
import { readLast, useDone, useLessons } from '../lessonsData.js';
import { useLexMemory } from '../useLexMemory.js';
import { stateOf } from '../lexMemory.js';
import { betolt, ma } from '../games/tudas.js';
import { useKi } from '../games/Menet.jsx';
import { useRoomKey } from '../EraDesk.jsx';
import { ALL_ERAS } from '../roomEras.js';
import Kereso from '../Kereso.jsx';
import { MenuIcon } from '../ui/kit.jsx';
import { TargyValto } from './elemek.jsx';
import { SzobaSav, useSzobaKinezet } from './szobaKinezet.jsx';

function Folytatas({ subj }) {
  const { data: lessons } = useLessons();
  const done = useDone();
  const l = readLast();
  const last = l?.to && (!l.subject || subjOf(l) === subj) ? l : null;
  const sub = last && !last.demik && last.level !== 'alt' ? subtopicById(subtopicsOfLesson(last.num, last.title)[0]) : null;
  const szazalek = sub && lessons ? progressOf(lessonsOfSub(lessons, sub.id), done) : null;
  const kep = useGraphic('tema', sub?.key || 'T01'); // a lecke témakörének metszete
  return (
    <section className="dk-fo dk-folytat">
      <img src={sub ? kep : './assets/korter/tanulj/dolgozoszoba-800.webp'} alt="" decoding="async" />
      <div>
        <p className="dk-felirat">{last ? 'Itt tartottál' : 'Kezdés'}</p>
        <h2>{last ? last.title : 'Nyisd meg az első leckédet'}</h2>
        {szazalek != null && (
          <div className="dk-halad"><span className="dk-sav" role="progressbar" aria-label={`${sub.title}, haladás`} aria-valuenow={szazalek} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${szazalek}%` }} /></span><span>{szazalek}% kész</span></div>
        )}
        <Link className="dk-gomb" to={last?.to || '/tanulas'}>{last ? 'Folytatom a leckét' : 'Kiválasztom a leckét'}</Link>
      </div>
    </section>
  );
}

function useTanariFeladatok(subj) {
  const { student } = useAuth();
  const [l, setL] = useState([]);
  useEffect(() => {
    setL([]);
    if (!student?.token || !supabase) return undefined;
    let el = true;
    srpc('quiz_my_assignments').then((d) => { if (el) setL((d || []).filter((a) => subjOf(a) === subj && a.mode !== 'practice' && !a.attempts && !a.past_due).sort((a, b) => String(a.due_at || '9').localeCompare(String(b.due_at || '9')))); }, () => {});
    return () => { el = false; };
  }, [student?.token, subj]);
  return l;
}

// a tanár által kiadott feladat az első, határidővel. Ha nincs ilyen, a kártya sem látszik.
function IskolaiTeendo({ subj }) {
  const l = useTanariFeladatok(subj);
  if (!l.length) return null;
  const a = l[0];
  const hatarido = a.due_at ? new Date(a.due_at).toLocaleString('hu-HU', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  return (
    <section className="dk-mai dk-iskolai" aria-label="Iskolai feladatod">
      <h2>Iskolai feladatod{l.length > 1 && <Link to="/feladatok">Mind a {l.length} feladat</Link>}</h2>
      <Link to={`/feladatok/${a.id}`} className="dk-teendo"><MenuIcon name="tanari" size={26} /><b>{a.title}<small>{[a.count && `${a.count} kérdés`, hatarido && `határidő: ${hatarido}`].filter(Boolean).join(', ')}</small></b><span className="dk-nyil" aria-hidden="true">›</span></Link>
    </section>
  );
}

function MaiFeladatok({ subj }) {
  const ki = useKi();
  const { mem } = useLexMemory();
  const halvany = useMemo(() => Object.values(mem).filter((r) => ['halvanyul', 'lejart'].includes(stateOf(r, Date.now()).status)).length, [mem]);
  const vanFogalom = Object.keys(mem).length > 0;
  const maiValasz = useMemo(() => Object.values(betolt(ki).q).filter((x) => new Date(x.d).toLocaleDateString('sv-SE') === ma()).length, [ki]);
  const geo = subj === 'foldrajz';
  const sorok = [
    halvany ? ['/erettsegi-fogalmak', `${halvany} fogalom ismétlése`, 'halványul', false]
      : vanFogalom ? ['/erettsegi-fogalmak', 'Fogalmak ismétlése', 'mind friss', true]
        : ['/erettsegi-fogalmak', 'Ismerd meg az első fogalmakat', '5 perc', false],
    geo ? ['/topografia', 'Topográfia gyakorlása', '5 perc', false] : ['/jatek/villam', 'Villámküldetés, 8 kérdés', maiValasz >= 8 ? 'ma megvolt' : '3 perc', maiValasz >= 8],
    ['/tanulasi-ut', 'Napi kvíz, 5 kérdés', '2 perc', false],
  ];
  return (
    <section className="dk-mai" aria-label="Mai feladataid">
      <h2>Mai feladataid</h2>
      {sorok.map(([to, cim, al, kesz]) => (
        <Link key={to} to={to} className={`dk-teendo${kesz ? ' kesz' : ''}`}>
          <i aria-hidden="true">{kesz ? '✓' : ''}</i><b>{cim}</b><span>{kesz && <span className="sr-only">Kész, </span>}{al}</span>
        </Link>
      ))}
    </section>
  );
}

function SzobaKartya() {
  const kulcs = useRoomKey();
  const kor = ALL_ERAS.find((e) => e.key === kulcs && !e.pending) || ALL_ERAS.find((e) => e.key === 'jelen');
  return <Link to="/szoba" className="dk-csempe dk-szoba"><img src={`./szobak/${kor.img}-kicsi.jpg`} alt="" decoding="async" /><b>A szobám</b></Link>;
}

export default function Kezdolap({ nev, fent = null }) {
  const { isTeacher, student } = useAuth();
  const [subj] = useSubject();
  const [szobaBe] = useSzobaKinezet(); const sav = szobaBe && Boolean(student || isTeacher);
  return (
    <>
    {sav && <SzobaSav nev={nev}><Link to="/szoba">Belépek a szobámba</Link></SzobaSav>}
    <div className="dk-oldal dk-kezdo">
      {!sav && <div className="dk-udv"><div>{nev && <p>Szia, {nev}!</p>}<h1 className="dk-cim">Mit tanulsz ma?</h1></div><div className="dk-szeles"><Kereso compact /></div></div>}
      {sav && <div className="szs-sor"><TargyValto /><div className="dk-szeles"><Kereso compact /></div></div>}
      {fent}
      {!sav && <TargyValto />}
      <IskolaiTeendo subj={subj} />
      <div className="dk-ket">
        <Folytatas key={subj} subj={subj} />
        <MaiFeladatok subj={subj} />
      </div>
      <div className={`dk-csempek${sav && (student || isTeacher) ? ' egy' : ''}`}>
        <Link to="/tanulasi-ut" className="dk-csempe"><MenuIcon name="iranytu" size={30} /><span><b>Tanulási út</b><small>Szintem és heti tervem</small></span></Link>
        {(student || isTeacher)
          ? !sav && <SzobaKartya />
          : <Link to="/hos" className="dk-csempe"><MenuIcon name="profil" size={30} /><span><b>A hősöm</b><small>Szint, széria, jelvények</small></span></Link>}
      </div>
    </div>
    </>
  );
}
