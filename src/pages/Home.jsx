// Kezdőlap belépés után: maga a korszakszoba az alkalmazás – a funkciók a szoba tárgyai mögött vannak.
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import Room from '../Room.jsx';
import Kereso from '../Kereso.jsx';
import { MenuIcon, ProgressBar } from '../ui/kit.jsx';
import { setSubject, useAllowed } from '../subject.jsx';
import { lastProgress, readLast, useDone, useLessons } from '../lessonsData.js';
import EmeltCard from '../EmeltCard.jsx';

const NYITO = './assets/korter/nyito';
const TARGYAK = {
  tortenelem: ['Történelem', 'Érettségi felkészítő a középiskolai történelemből.'],
  foldrajz: ['Földrajz', 'Érettségi felkészítő a középiskolai földrajzból.'],
};
const GYORS = [
  ['/arena', 'terkep-arena', 'Térkép-aréna', 'Történelmi térképek: területfoglaló kvízcsata'],
  ['/gyakorlok', 'gyakorlas', 'Gyakorlófeladatok', 'Érettségi feladatok, topográfia, esszék és kvízek'],
  ['/jatek', 'jatekter', 'Játéktér', 'Tudáspróbák és játékok a tananyagból'],
];

// a kártya a tantárgyat is beállítja, így a Tanulok oldal rögtön a választott tárggyal nyílik
function openSubject(k) {
  setSubject(k);
  try { localStorage.setItem('kortar-tanulok-mi', '0'); } catch { /* nincs tárhely */ }
}

// Két egyenrangú tantárgykártya; csak az osztálynak engedélyezett tantárgy látszik
function SubjectCards() {
  const ok = useAllowed();
  return (
    <div className={`ny-targyak${ok.length < 2 ? ' egy' : ''}`}>
      {ok.map((k) => (
        <section key={k} className={`ny-targy ny-${k}`} aria-labelledby={`ny-${k}`}>
          <img className="ny-pano" src={`${NYITO}/${k}-panorama-800.webp`} srcSet={`${NYITO}/${k}-panorama-800.webp 800w, ${NYITO}/${k}-panorama-1536.webp 1536w`} sizes="(max-width: 860px) 100vw, 800px" width="1536" height="512" alt="" decoding="async" fetchpriority="high" />
          <img className="ny-ikon" src={`${NYITO}/${k}.webp`} width="128" height="128" alt="" decoding="async" />
          <div className="ny-szoveg">
            <h2 id={`ny-${k}`}>{TARGYAK[k][0]}</h2>
            <p>{TARGYAK[k][1]}</p>
            <Link to="/tanulok" className="ny-gomb" aria-label={`${TARGYAK[k][0]}: tanulás indítása`} onClick={() => openSubject(k)}>Tanulás indítása <span aria-hidden="true">→</span></Link>
          </div>
        </section>
      ))}
    </div>
  );
}

// „Hol tartottam?”: a valóban mentett lecke és az altéma valós haladása; üresen a Tanulási útra visz, mint eddig
function Continue() {
  const last = readLast();
  const { data: lessons } = useLessons();
  const done = useDone();
  const { sub, progress } = lastProgress(last, lessons, done);
  return (
    <section className="ny-folytat" aria-labelledby="ny-hol">
      <img src={`${NYITO}/haladas.webp`} width="88" height="88" alt="" decoding="async" />
      <div className="ny-folytat-t">
        <h2 id="ny-hol">Hol tartottam?</h2>
        <p>{last?.to ? <>Itt tartottál: <b>{last.title}</b></> : <>Folytatom <b>a Tanulási úton</b></>}</p>
      </div>
      {progress != null && (
        <div className="ny-halad">
          <span>{sub.title}</span><b>{progress}%</b>
          <ProgressBar value={progress} label={`${sub.title} – haladás`} />
        </div>
      )}
      <Link to={last?.to || '/tanulasi-ut'} className="ny-gomb">Folytatás <span aria-hidden="true">→</span></Link>
    </section>
  );
}

// a belépés utáni első képernyő: kérdés és kereső, tantárgyak, folytatás, gyors belépők, könyvek
function StartPanel({ name }) {
  return (
    <section className="start-panel">
      <div className="start-row">
        <div>{name && <p className="start-hi">Szia, {name}!</p>}<h1 className="start-q">Mit szeretnél ma csinálni?</h1></div>
        <Kereso compact />
      </div>
      <SubjectCards />
      <Continue />
      <div className="ny-gyors">
        {GYORS.map(([to, ic, t, d]) => (
          <Link key={to} to={to} className="ny-kis">
            <img src={`${NYITO}/${ic}.webp`} width="72" height="72" alt="" loading="lazy" decoding="async" />
            <span><b>{t}</b><span>{d}</span></span>
          </Link>
        ))}
      </div>
      <Link to="/konyv" className="start-konyv">
        <MenuIcon name="tankonyvek" size={56} />
        <span className="start-konyv-t"><b>KorTér könyv</b><span>Lapozható tankönyv történelemből és földrajzból, atlaszoldalakkal és gyakorló feladatokkal.</span></span>
        <span className="start-konyv-go">Kinyitom →</span>
      </Link>
      <EmeltCard />
      <div className="start-continue">
        <span aria-hidden="true" style={{ fontSize: '1.6rem' }}>☀️</span>
        <span className="start-sep" />
        <span className="start-where">Napi feladat · <b>napi kvíz, 5 kérdés</b></span>
        <Link to="/tanulasi-ut" className="start-go">Indítom →</Link>
      </div>
    </section>
  );
}

export default function Home() {
  const { student } = useAuth();
  const [challenges, setChallenges] = useState([]);
  useEffect(() => {
    if (!student || !supabase) return;
    supabase.rpc('arena_my_challenges', { p_token: student.token }).then(({ data }) => setChallenges(data || []));
  }, [student?.token]);
  return (
    <div className="container page room-page">
      <StartPanel name={student?.nickname} />
      {challenges.length > 0 && (
        <div className="arena-challenges">
          {challenges.map((c) => (
            <Link key={c.id} to="/arena" className="arena-challenge">
              <span className="arena-ch-icon">⚔️</span>
              <span><b>{c.from}</b> kihívott az Arénában: „{c.title}”{Number(c.stake) ? ` · tét: ${c.stake} 🪙` : ''}</span>
              <span className="btn btn-primary btn-sm">Megnézem</span>
            </Link>
          ))}
        </div>
      )}
      <Link to="/csarnokok" className="tt-home hl-home">
        <img className="bg" src="./assets/korter/csarnokok/01_okor_egyetemes.webp" alt="" aria-hidden loading="lazy" decoding="async" />
        <span className="tt-home-in">
          <img src="./assets/korter/csarnokok/03_ereklye_atlasz.webp" alt="" aria-hidden width="76" height="76" loading="lazy" />
          <span><b>Korszakok csarnokai</b><span>Járd be a történelem termeit: tárgyak, személyek, évszámok, helyszínek – emlékezetből felidézve.</span><br /><em>Belépek →</em></span>
        </span>
      </Link>
      <Link to="/hosproba" className="tt-home hl-home">
        <img className="bg" src="./assets/korter/hosproba/utvonal.webp" alt="" aria-hidden loading="lazy" decoding="async" />
        <span className="tt-home-in">
          <img src="./assets/korter/hosproba/proba.webp" alt="" aria-hidden width="76" height="76" loading="lazy" style={{ objectFit: 'cover' }} />
          <span><b>A nagy hőspróba – Az időkapuk őre</b><span>Érettségi tudásverseny hét időkapun át: életek, 80/90/100% cél, folytatható út.</span><br /><em>Indulás →</em></span>
        </span>
      </Link>
      <Link to="/tanulj-tanulni" className="tt-home">
        <img className="bg" src="./assets/korter/tanulj/dolgozoszoba-800.webp" srcSet="./assets/korter/tanulj/dolgozoszoba-800.webp 800w, ./assets/korter/tanulj/dolgozoszoba.webp 1600w" sizes="(max-width: 900px) 100vw, 1180px" alt="" aria-hidden loading="lazy" decoding="async" />
        <span className="tt-home-in">
          <img src="./assets/korter/tanulj/ikon.webp" alt="" aria-hidden width="76" height="76" loading="lazy" />
          <span><b>Tanulj meg tanulni!</b><span>Hogyan tanulj történelmet és földrajzot hatékonyan? Technikák, kártyák, ismétlési naptár.</span><br /><em>Megnézem →</em></span>
        </span>
      </Link>
      <Room greeting={null} />
    </div>
  );
}
