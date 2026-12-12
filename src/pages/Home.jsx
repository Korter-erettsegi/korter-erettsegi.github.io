// Kezdőlap belépés után: maga a korszakszoba az alkalmazás – a funkciók a szoba tárgyai mögött vannak.
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import Room from '../Room.jsx';

export default function Home() {
  const { student } = useAuth();
  const [challenges, setChallenges] = useState([]);
  useEffect(() => {
    if (!student || !supabase) return;
    supabase.rpc('arena_my_challenges', { p_token: student.token }).then(({ data }) => setChallenges(data || []));
  }, [student?.token]);
  return (
    <div className="container page room-page">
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
      <Room greeting={student ? `Szia, ${student.nickname}!` : null} />
    </div>
  );
}
