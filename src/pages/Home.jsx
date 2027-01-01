// Kezdőlap belépés után: az egységes első képernyő (src/diak/Kezdolap.jsx), alatta lenyitható ajánlók. A korszakszoba a /szoba címen nyílik.
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import Room from '../Room.jsx';
import Kezdolap from '../diak/Kezdolap.jsx';
import { Lenyilo } from '../diak/elemek.jsx';
import { HatterValaszto } from '../RoomBackdrop.jsx';
import { SzobaKapcsolo } from '../diak/szobaKinezet.jsx';
import { MenuIcon } from '../ui/kit.jsx';
import EmeltCard from '../EmeltCard.jsx';

const NYITO = './assets/korter/nyito';
const GYORS = [
  ['/arena', 'terkep-arena', 'Térkép-aréna', 'Történelmi térképek: területfoglaló kvízcsata'],
  ['/gyakorlok', 'gyakorlas', 'Gyakorlófeladatok', 'Érettségi feladatok, topográfia, esszék és kvízek'],
  ['/jatek', 'jatekter', 'Játéktér', 'Tudáspróbák és játékok a tananyagból'],
];

export default function Home() {
  const { student } = useAuth();
  const [challenges, setChallenges] = useState([]);
  useEffect(() => {
    if (!student || !supabase) return;
    supabase.rpc('arena_my_challenges', { p_token: student.token }).then(({ data }) => setChallenges(data || []));
  }, [student?.token]);
  const kihivas = challenges.length > 0 && (
    <div className="arena-challenges">
      {challenges.map((c) => (
        <Link key={c.id} to="/arena" className="arena-challenge">
          <span className="arena-ch-icon">⚔️</span>
          <span><b>{c.from}</b> kihívott az Arénában: „{c.title}”{Number(c.stake) ? ` · tét: ${c.stake} 🪙` : ''}</span>
          <span className="btn btn-primary btn-sm">Megnézem</span>
        </Link>
      ))}
    </div>
  );
  return (
    <>
      <Kezdolap nev={student?.nickname} fent={kihivas} />
      <div className="dk-oldal dk-also">
        <EmeltCard />
        <Lenyilo cim="Még több a KorTérben">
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
        </Lenyilo>
      </div>
    </>
  );
}

// A korszakszoba saját oldala: a tárgyai ugyanoda visznek, mint eddig
export function Szoba() {
  return (
    <div className="container page room-page">
      <h1 className="sr-only">A szobám</h1>
      <Room greeting={null} />
      <div className="dk-szoba-hatter"><b>Háttér a tananyagnál</b><HatterValaszto /></div>
      <div className="dk-szoba-hatter"><SzobaKapcsolo /></div>
    </div>
  );
}
