// Kezdőlap belépés után: maga a korszakszoba az alkalmazás – a funkciók a szoba tárgyai mögött vannak.
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import Room from '../Room.jsx';
import Kereso from '../Kereso.jsx';

// a belépés utáni első képernyő teteje: kérdés + kereső egy sorban, alatta „Itt tartottál” sáv a folytatáshoz
function StartPanel({ name }) {
  let last = null;
  try { last = JSON.parse(localStorage.getItem('kortar-folytasd') || 'null'); } catch { /* nincs */ }
  return (
    <section className="start-panel">
      <div className="start-row">
        <div>{name && <p className="start-hi">Szia, {name}! 👋</p>}<h1 className="start-q">Mit szeretnél ma csinálni?</h1></div>
        <Kereso compact />
      </div>
      {last?.to && (
        <div className="start-continue">
          <svg viewBox="0 0 48 32" width="44" height="30" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M24 7c-5-4-13-4-20-2v22c7-2 15-2 20 2 5-4 13-4 20-2V5c-7-2-15-2-20 2zM24 7v22" /></svg>
          <span className="start-sep" />
          <span className="start-where">Itt tartottál · <b>{last.title}</b></span>
          <Link to={last.to} className="start-go">Folytatás →</Link>
        </div>
      )}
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
      <Room greeting={null} />
    </div>
  );
}
