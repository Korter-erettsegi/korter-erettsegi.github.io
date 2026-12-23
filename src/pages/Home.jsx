// Kezdőlap belépés után: maga a korszakszoba az alkalmazás – a funkciók a szoba tárgyai mögött vannak.
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import Room from '../Room.jsx';
import Kereso from '../Kereso.jsx';
import { MenuIcon } from '../ui/kit.jsx';
import EmeltCard from '../EmeltCard.jsx';

// a belépés utáni első képernyő teteje: kérdés + kereső egy sorban, alatta „Itt tartottál” sáv a folytatáshoz
function StartPanel({ name }) {
  let last = null;
  try { last = JSON.parse(localStorage.getItem('kortar-folytasd') || 'null'); } catch { /* nincs */ }
  return (
    <section className="start-panel">
      <div className="start-row">
        <div>{name && <p className="start-hi">Szia, {name}!</p>}<h1 className="start-q">Mit szeretnél ma csinálni?</h1></div>
        <Kereso compact />
      </div>
      <Link to="/konyv" className="start-konyv">
        <MenuIcon name="tankonyvek" size={56} />
        <span className="start-konyv-t"><b>KorTér könyv</b><span>Lapozható tankönyv történelemből és földrajzból, atlaszoldalakkal és gyakorló feladatokkal.</span></span>
        <span className="start-konyv-go">Kinyitom →</span>
      </Link>
      <EmeltCard />
      <div className="start-continue">
        <MenuIcon name="tanulok" size={36} />
        <span className="start-sep" />
        <span className="start-where">{last?.to ? <>Itt tartottál · <b>{last.title}</b></> : <>Folytatom · <b>a Tanulási úton</b></>}</span>
        <Link to={last?.to || '/tanulasi-ut'} className="start-go">Folytatás →</Link>
      </div>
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
        <img className="bg" src="./assets/korter/csarnokok/01_okor_egyetemes.webp" alt="" aria-hidden decoding="async" />
        <span className="tt-home-in">
          <img src="./assets/korter/csarnokok/03_ereklye_atlasz.webp" alt="" aria-hidden width="76" height="76" />
          <span><b>Korszakok csarnokai</b><span>Járd be a történelem termeit: tárgyak, személyek, évszámok, helyszínek – emlékezetből felidézve.</span><br /><em>Belépek →</em></span>
        </span>
      </Link>
      <Link to="/hosproba" className="tt-home hl-home">
        <img className="bg" src="./assets/korter/hosproba/utvonal.webp" alt="" aria-hidden decoding="async" />
        <span className="tt-home-in">
          <img src="./assets/korter/hosproba/proba.webp" alt="" aria-hidden width="76" height="76" style={{ objectFit: 'cover' }} />
          <span><b>A nagy hőspróba – Az időkapuk őre</b><span>Érettségi tudásverseny hét időkapun át: életek, 80/90/100% cél, folytatható út.</span><br /><em>Indulás →</em></span>
        </span>
      </Link>
      <Link to="/tanulj-tanulni" className="tt-home">
        <img className="bg" src="./assets/korter/tanulj/dolgozoszoba-800.webp" srcSet="./assets/korter/tanulj/dolgozoszoba-800.webp 800w, ./assets/korter/tanulj/dolgozoszoba.webp 1600w" sizes="(max-width: 900px) 100vw, 1180px" alt="" aria-hidden decoding="async" />
        <span className="tt-home-in">
          <img src="./assets/korter/tanulj/ikon.webp" alt="" aria-hidden width="76" height="76" />
          <span><b>Tanulj meg tanulni!</b><span>Hogyan tanulj történelmet és földrajzot hatékonyan? Technikák, kártyák, ismétlési naptár.</span><br /><em>Megnézem →</em></span>
        </span>
      </Link>
      <Room greeting={null} />
    </div>
  );
}
