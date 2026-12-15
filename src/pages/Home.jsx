// Kezdőlap belépés után: maga a korszakszoba az alkalmazás – a funkciók a szoba tárgyai mögött vannak.
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import Room from '../Room.jsx';
import Kereso from '../Kereso.jsx';
import { DOORS } from './Hub.jsx';

// a belépés utáni első képernyő teteje: kereső, „Folytasd”, a három főajtó
function StartPanel({ name }) {
  let last = null;
  try { last = JSON.parse(localStorage.getItem('kortar-folytasd') || 'null'); } catch { /* nincs */ }
  return (
    <section className="start-panel">
      {name && <h1 className="start-hi">Szia, {name}! 👋</h1>}
      <Kereso />
      {last?.to && (
        <Link to={last.to} className="start-continue">
          <span>▶</span><span><small>Folytasd, ahol abbahagytad</small><b>{last.title}</b></span>
        </Link>
      )}
      <div className="start-doors">
        {DOORS.slice(1).map(([to, ic, label]) => <Link key={to} to={to} className="start-door"><span>{ic}</span><b>{label}</b></Link>)}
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
      <Room greeting={null} />
    </div>
  );
}
