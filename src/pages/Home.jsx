import { Link } from 'react-router-dom';
import { supabase, hasBackend } from '../supabase.js';
import { useAsync } from '../useAsync.js';
import { MaterialCard } from './Materials.jsx';
import { useAuth } from '../App.jsx';
import { useEffect, useState } from 'react';
import Skyline from '../Skyline.jsx';
import Room from '../Room.jsx';
import { isChristmasSeason, Snow, GlowingTree, SantaHand } from '../Christmas.jsx';

const FEATURES = [
  ['🧭', 'Tanulás', 'Az összes tananyag egy idővonalon, egyetemes és magyar sávban. A Mentor fejezetenként vázlatot, fogalmakat, évszámokat és lépésenkénti magyarázatot ad.', '/tanulas'],
  ['🏰', 'Toronyostrom', 'Vedd be a vártornyot! 15 emelet, 15 egyre nehezebb kérdés a tananyagból, felezéssel, Mentor-tippel és osztályszavazással. Szűrhető korszakra, témára, szintre.', '/toronyostrom'],
  ['📚', 'Tananyagok', 'Mappákba rendezve: összefoglalók, magyarázó lapok, illusztrált tanulólapok, feladatlapok.', '/tananyagok'],
  ['📖', 'Követelmények', 'Több mint 3000 fogalom, évszám, személy és topográfiai név rövid magyarázattal.', '/kovetelmenyek'],
  ['🎯', 'Pörgető', 'Gyors kvízjáték a követelmények lexikáiból, kategóriánként és témakörönként.', '/porgeto'],
  ['🌍', 'Időutazó földgömb', 'Forgatható gömb idősávval: a történelem évszámai és a földtörténet eseményei a helyükön.', '/foldgomb'],
  ['📜', 'Forráselemző', 'Korábbi érettségik és órák forrásai nyílt kérdésekkel; az MI a javítókulcs alapján pontoz.', '/forrasok'],
  ['🏰', 'Birodalom', 'Hősöd birodalmat épít a folyamvölgyi falutól az ipari városig: várak, épületek, alattvalók.', '/birodalom'],
  ['⚔️', 'Aréna', 'Területfoglaló kvízcsata a Kárpát-medence térképén, aranytéttel. A győztes új tartományt kap.', '/arena'],
  ['✍️', 'Esszéműhely', '120 esszéfeladat forrásokkal, szószedettel, javítókulccsal és jelölt mintaesszével.', '/esszemuhely'],
];

export default function Home() {
  const { student } = useAuth();
  const latest = useAsync(async () => {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('materials')
      .select('id,title,subject,topic,level,summary,updated_at,status,material_files(path,mime,sort)')
      .eq('status', 'published')
      .order('updated_at', { ascending: false })
      .limit(6);
    if (error) throw error;
    return data;
  }, []);

  const xmas = isChristmasSeason();
  const [challenges, setChallenges] = useState([]);
  useEffect(() => {
    if (!student || !supabase) return;
    supabase.rpc('arena_my_challenges', { p_token: student.token }).then(({ data }) => setChallenges(data || []));
  }, [student?.token]);
  return (
    <div className={`container page${xmas ? ' xmas-page' : ''}`}>
      {xmas && <SantaHand />}
      <section className={`hero${xmas ? ' xmas-hero' : ''}`}>
        {xmas && <Snow />}
        <img src="./logo.png" alt="KorTér logó" className="hero-logo" />
        <div className="hero-text">
          {xmas && <p className="xmas-greet">🎄 Boldog karácsonyt és eredményes felkészülést!</p>}
          <h1>{student ? `Szia, ${student.nickname}!` : 'Felkészülés az érettségire történelemből és földrajzból'}</h1>
          <p className="lead">
            Összefoglalók és órai anyagok, a vizsgakövetelmények magyarázatai, gyakorló játék és
            esszéírás egy helyen.
          </p>
          <div className="row gap">
            <Link className="btn btn-primary" to="/tanulas">🧭 Tanulás idővonalon</Link>
            <Link className="btn" to="/tananyagok">Tananyagok</Link>
            <Link className="btn" to="/porgeto">Pörgető játék</Link>
            <Link className="btn" to="/esszemuhely">Esszéműhely</Link>
          </div>
        </div>
        {xmas && <GlowingTree />}
        <Skyline />
      </section>

      <Room />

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

      <section className="feature-grid">
        {FEATURES.map(([icon, title, text, to]) => (
          <Link key={to} to={to} className="feature">
            <span className="feature-icon" aria-hidden="true">{icon}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </Link>
        ))}
      </section>

      <section>
        <div className="section-head">
          <h2>Legújabb tananyagok</h2>
          <Link to="/tananyagok">Összes</Link>
        </div>
        {!hasBackend && (
          <div className="notice">A tárhely még nincs beállítva, ezért a tananyagok egyelőre nem érhetők el.</div>
        )}
        {hasBackend && latest.loading && <p className="muted">Betöltés…</p>}
        {latest.error && <div className="notice error">Hiba a betöltéskor: {latest.error.message}</div>}
        {latest.data && latest.data.length === 0 && (
          <div className="empty">Még nincs közzétett tananyag.</div>
        )}
        {latest.data && latest.data.length > 0 && (
          <div className="card-grid">
            {latest.data.map((m) => <MaterialCard key={m.id} m={m} />)}
          </div>
        )}
      </section>
    </div>
  );
}
