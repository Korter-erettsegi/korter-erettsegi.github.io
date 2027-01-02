// A Tanulok, a Gyakorlok és az Érettségi gyűjtőoldal. Egy oldalon minden funkció egyszer szerepel.
import { useMemo, useState } from 'react';
import { useAuth } from '../App.jsx';
import { useAllowed, useSubject } from '../subject.jsx';
import { useDemikAccess, useEmeltAccess, useFoldlaborAccess, useSavariaAccess } from '../features.js';
import { useVisibleFeatures } from '../pages/Hub.jsx';
import { topicsOf } from '../graphics.js';
import { progressOf } from '../altemak.js';
import { useDone, useLessons } from '../lessonsData.js';
import { useVizsgaszint } from '../vizsgaszint.js';
import { VIZSGA } from '../felkeszito/terv.js';
import { betolt, gyakorolhato, hibak } from '../games/tudas.js';
import { useKi } from '../games/Menet.jsx';
import { Csoport, FoKartya, Lenyilo, Oldal, TargyValto, Valto } from './elemek.jsx';

// a lecke kiválasztása után ezen a fülön nyílik
const ful = (f) => () => { try { sessionStorage.setItem('kortar-next-ful', f); } catch { /* nincs */ } };
const s = (to, ikon, cim, al, mas) => ({ to, ikon, cim, al, ...mas });

// ami látható, de egyik csoportban sincs benne, az „Egyéb” csoportba kerül, így új funkció sem veszhet el
function useLathato(door) {
  const list = useVisibleFeatures();
  const ide = list.filter((f) => f[0] === door);
  const lat = (to) => list.some((f) => f[1] === to);
  const egyeb = (csoportok, fo) => {
    const van = new Set([fo, ...csoportok.flatMap(([, l]) => l.filter(Boolean).map((x) => x.to))]);
    return ide.filter((f) => !van.has(f[1])).map((f) => s(f[1], 'menu', f[3], f[4]));
  };
  return { lat, egyeb };
}
const TanariSor = () => (useAuth().isTeacher ? <p className="small muted">Tanárként minden funkciót látsz. A diákok az osztályuknak bekapcsolt részeket látják.</p> : null);

function Temakorok({ subj }) {
  const { data: lessons } = useLessons();
  const done = useDone();
  const szazalek = (t) => {
    if (!lessons || !done) return null;
    const l = lessons.filter((x) => x.subs.some((id) => id.startsWith(`${t.key}_`)));
    return progressOf([...new Map(l.map((x) => [x.key, x])).values()], done);
  };
  const [mind, setMind] = useState(false);
  const temak = topicsOf(subj);
  return (
    <div>
      <Csoport cim="Témakörök" sorok={(mind ? temak : temak.slice(0, 4)).map((t) => { const p = szazalek(t); return s(`/temakor/${t.key}`, '', t.title, p ? `${p}% kész` : '', { tema: t.key }); })} />
      {temak.length > 4 && <button type="button" className="dk-mind" aria-expanded={mind} onClick={() => setMind(!mind)}>{mind ? 'Kevesebb témakör' : `Mind a ${temak.length} témakör`}</button>}
    </div>
  );
}

export function TanulokOldal() {
  const [subj] = useSubject();
  const geo = subj === 'foldrajz';
  const mi = useDemikAccess();
  const savaria = useSavariaAccess();
  const flOk = useFoldlaborAccess(); const targyak = useAllowed();
  const foldlabor = flOk && !targyak.includes('foldrajz'); // földrajz nélkül, külön megosztva
  const emelt = useEmeltAccess();
  return (
    <Oldal cim="Tanulok">
      <TargyValto />
      <FoKartya felirat={geo ? 'Földrajz' : 'Történelem'} cim={geo ? 'Leckék témakörönként' : 'Leckék időrendben'}
        al={geo ? 'A tananyag leckéi egymás után, témakörök szerint.' : 'Egyetemes és magyar történelem egy idővonalon.'} gomb="Leckék megnyitása" to="/tanulas" />
      <Temakorok key={subj} subj={subj} />
      <div className="dk-racs">
        <Csoport cim="Tananyag" sorok={[
          s('/konyv', 'tankonyvek', 'KorTér könyv', 'Lapozható, atlasszal és feladatokkal'),
          s('/tananyagok', 'tanulok', 'Tankönyvek', 'A feltöltött tankönyvek leckénként'),
          s('/vazlat', 'vazlatok', 'Vázlatok', 'Rövid, nyomtatható'),
          s('/diasorok', 'diasorok', 'Diasorok', 'A tanórák diái'),
          !geo && s('/tanulas?szint=alt', 'iskola', '5–8. évfolyam'),
        ]} />
        <Csoport cim="Fogalmak, források, térképek" sorok={[
          s('/kovetelmenyek', 'fogalomtar', 'Fogalomtár', 'Fogalmak, évszámok, személyek, helyek'),
          !geo && s('/fogalomfejto', 'kereses', 'Fogalomfejtő', 'Nehéz fogalmak érthetően'),
          !geo && s('/folyamatok', 'leckek', 'Nagy ívek', 'Az ókortól napjainkig'),
          geo ? s('/abratar', 'haladas', 'Ábratár') : s('/forrasok', 'forrasgyujtemeny', 'Forrásgyűjtemény'),
          !geo && s('/tori-atlasz', 'terkep', 'Történelmi atlasz'),
          s(geo ? '/foldtortenet' : '/foldgomb', 'foldgomb', 'Földgömb'),
          (geo || foldlabor) && s('/geoflow', 'terkep', 'GeoFlow Földlabor', 'Terepasztalok a világ térségeiről'),
          geo && s('/magyarorszag', 'iranytu', 'Magyarország terepasztal', 'Domborzat, éghajlat, népesség, gazdaság'),
          geo && s('/modellek', 'foldrajz', 'Labor', 'Modellek, terepasztal, animációk'),
        ]} />
      </div>
      <Lenyilo cim="Jegyzetek és tanulókártyák">
        <Csoport sorok={[
          s('/tanulas', 'vazlatok', 'Cornell-jegyzetek', 'Válassz leckét, a jegyzete nyílik meg', { onClick: ful('cornell') }),
          s('/tanulas', 'tanari', 'Gondolattérképek', 'Válassz leckét, a térképe nyílik meg', { onClick: ful('terkep') }),
          s('/tanulas', 'gyakorlok', 'Tanulókártyák', 'Válassz leckét, a kártyái nyílnak meg', { onClick: ful('fogalmak') }),
        ]} />
      </Lenyilo>
      <Lenyilo cim="További lehetőségek">
        <Csoport sorok={[
          s('/csarnokok', 'iskola', 'Korszakok csarnokai', 'Bejárható termek, felidézéssel'),
          !geo && emelt && s('/szobeli-emelt', 'diasorok', 'Emelt szóbeli, 30 témakör'),
          !geo && savaria && s('/savaria', 'iskola', 'Savaria felkészülés', 'Leckék, gyakorlás, próba'),
          mi && s('/tanulok/minden?t=mi', 'fogalomtar', 'Mesterséges intelligencia a kutatásban'),
          s('/tanulj-tanulni', 'haladas', 'Tanulj meg tanulni!', 'Technikák és ismétlési naptár'),
          s('/tanulok/minden', 'menu', 'Minden tananyag képes kártyákon'),
        ]} />
      </Lenyilo>
      <TanariSor />
    </Oldal>
  );
}

export function GyakorlokOldal() {
  const [subj] = useSubject();
  const geo = subj === 'foldrajz';
  const ki = useKi();
  const n = useMemo(() => hibak(betolt(ki)).filter(gyakorolhato).length, [ki]);
  const { lat, egyeb } = useLathato('gyakorlok');
  const fo = geo ? '/topografia' : '/jatek/villam';
  const csoportok = [
    ['Személyre szabva', [
      s('/tanulasi-ut', 'iranytu', 'Tanulási út', 'Szintfelmérés, heti terv, napi kvíz'),
      n > 0 && s('/gyors/hibaim', 'folytatom', 'Hibáim', 'Amit eddig elrontottál', { jel: n }),
      lat('/feladatok') && s('/feladatok', 'tanari', 'Tanári feladatok', 'Kiadott feladatok, kvízek, élő játék'),
    ]],
    ['Gyakorlás témák szerint', [
      lat('/erettsegi-feladatok/topografia') && s('/erettsegi-feladatok/topografia', 'terkep', 'Topográfia', 'Hol van? Mi ez a hely?'),
      s('/erettsegi-fogalmak', 'fogalomtar', 'Érettségi fogalmak', 'Ami halványul, azt ismételd át'),
    ]],
  ];
  return (
    <Oldal cim="Gyakorlok">
      <TargyValto />
      {geo ? <FoKartya felirat="5 perc" cim="Topográfia" al="Térképes gyakorlás földrajzból." gomb="Indítom" to={fo} />
        : <FoKartya felirat="3 perc" cim="Villámküldetés" al="8 kérdés abból a korszakból, amelyiket választod." gomb="Indítom" to={fo} />}
      <div className="dk-racs">{csoportok.map(([c, l]) => <Csoport key={c} cim={c} sorok={l} />)}<Csoport cim="Egyéb" sorok={egyeb(csoportok, fo)} /></div>
      <TanariSor />
    </Oldal>
  );
}

const napIrasbeliig = () => Math.ceil((new Date(`${VIZSGA.irasbeli}T00:00:00`) - Date.now()) / 86400000);

export function ErettsegiOldal() {
  const [subj] = useSubject();
  const [szint, setSzint] = useVizsgaszint();
  const emelt = useEmeltAccess();
  const { lat, egyeb } = useLathato('erettsegi');
  const e = szint === 'emelt';
  const nap = napIrasbeliig();
  const fo = lat('/felkeszito') ? '/felkeszito' : '/erettsegi-fogalmak';
  const csoportok = [
    ['Írásbeli', [
      lat('/erettsegi-feladatok') && s('/erettsegi-feladatok', 'gyakorlok', 'Érettségi feladatok', 'Témakörönként, megoldással'),
      lat('/esszemuhely') && s('/esszemuhely', 'vazlatok', 'Esszéműhely', 'Szempontok lépésről lépésre'),
      fo !== '/erettsegi-fogalmak' && s('/erettsegi-fogalmak', 'fogalomtar', 'Érettségi fogalmak', 'Mennyit tudsz a követelményekből?'),
    ]],
    ['Szóbeli', e ? [
      emelt && s('/szobeli-emelt', 'iskola', '30 emelt tétel', 'Kidolgozva, könyvként is'),
    ] : [
      lat('/szobeli') && s('/szobeli', 'diasorok', 'Szóbeli tételek', 'Tételkártya, felelet, Cornell-jegyzet'),
    ]],
    ['Felvételi', [s('/pontszamito', 'szamologep', 'Pontszámító', 'Hány pontot hoz az érettségid?')]],
  ];
  // a másik szint tételei nem „egyebek”: a váltóval érhetők el
  const marad = egyeb(csoportok, fo).filter((x) => !['/szobeli', '/szobeli-emelt'].includes(x.to));
  return (
    <Oldal cim="Érettségi">
      <TargyValto />
      <Valto cim="Érettségi szintje" ertek={szint} onValt={setSzint} opciok={[['kozep', 'Középszint'], ['emelt', 'Emelt szint']]} />
      {fo === '/felkeszito'
        ? <FoKartya felirat={nap > 0 ? `${nap} nap az írásbeliig` : 'Írásbeli és szóbeli'} cim="Érettségi felkészítő" al="Heti és napi beosztás a hivatalos követelményekkel." gomb="Mai feladatom" to={fo} />
        : <FoKartya felirat={subj === 'foldrajz' ? 'Földrajz' : 'Történelem'} cim="Érettségi fogalmak" al="Mennyit tudsz a követelményekből? Ami halványul, azt ismételd át." gomb="Megnyitom" to={fo} />}
      <div className="dk-racs">{csoportok.map(([c, l]) => <Csoport key={c} cim={c} sorok={l} />)}<Csoport cim="Egyéb" sorok={marad} /></div>
      <TanariSor />
    </Oldal>
  );
}
