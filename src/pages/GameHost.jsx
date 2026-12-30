import { frissCim } from '../fajlJegy.js';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { ANSWER_STYLES } from '../ai.js';
import { BelepoQr, gameLink } from '../JoinLink.jsx';

// Tanári kivetítő nézet az élő játékhoz
export default function GameHost() {
  const { isTeacher } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [game, setGame] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [players, setPlayers] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [err, setErr] = useState(null);
  const chan = useRef(null);
  const skew = useRef(0); // szerver és gép órájának eltérése

  // Játék és kvíz betöltése, értesítési csatorna
  useEffect(() => {
    if (!isTeacher) return undefined;
    (async () => {
      const { data: g, error } = await supabase.from('games').select('*').eq('id', id).single();
      if (error) return setErr(error.message);
      const { data: q } = await supabase.from('quizzes').select('id,title,questions').eq('id', g.quiz_id).single();
      setGame(g); setQuiz(q);
    })();
    chan.current = supabase.channel(`game-${id}`);
    chan.current.subscribe();
    return () => { if (chan.current) supabase.removeChannel(chan.current); };
  }, [id, isTeacher]);

  // Játékosok és válaszok frissítése
  useEffect(() => {
    if (!game) return undefined;
    const load = async () => {
      const { data: p } = await supabase.from('game_players').select('id,nickname,score').eq('game_id', id).order('score', { ascending: false });
      setPlayers(p || []);
      if (game.q_index >= 0) {
        const { data: a } = await supabase.from('game_answers').select('player_id,choice,correct,points').eq('game_id', id).eq('q_index', game.q_index);
        setAnswers(a || []);
      }
    };
    load();
    const t = setInterval(load, 1500);
    return () => clearInterval(t);
  }, [game?.id, game?.q_index, game?.state]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const step = async (action) => {
    const { data, error } = await supabase.rpc('game_step', { p_game: id, p_action: action });
    if (error) return setErr(error.message);
    if (data.q_started_at) skew.current = Date.now() - new Date(data.q_started_at).getTime();
    setGame(data);
    setAnswers([]);
    chan.current?.send({ type: 'broadcast', event: 'tick', payload: { state: data.state, q: data.q_index } });
  };

  const q = game && quiz && game.q_index >= 0 ? quiz.questions[game.q_index] : null;
  const limit = (q?.t || 20) * 1000;
  const remaining = game?.state === 'question' && game.q_started_at
    ? Math.max(0, limit - (now - skew.current - new Date(game.q_started_at).getTime()))
    : 0;

  // Automatikus megoldás: lejárt az idő, vagy mindenki válaszolt
  useEffect(() => {
    if (game?.state !== 'question') return;
    if (remaining <= 0 || (players.length > 0 && answers.length >= players.length)) step('reveal');
  }, [remaining <= 0, answers.length, players.length, game?.state]);

  if (!isTeacher) return <div className="container page"><p>Csak tanári belépéssel. <Link to="/tanar">Belépés</Link></p></div>;
  if (err) return <div className="container page"><div className="notice error">{err}</div><Link to="/tanar/kvizek">← Kvízek</Link></div>;
  if (!game || !quiz) return <div className="container page"><p className="muted">Betöltés…</p></div>;

  const total = quiz.questions.length;
  const joinUrl = window.location.href.split('#')[0].replace(/\/$/, '');

  return (
    <div className="game-host">
      <div className="gh-top">
        <Link to="/tanar/kvizek" className="btn btn-sm btn-ghost">← Kilépés</Link>
        <b className="gh-title">{quiz.title}</b>
        <span className="gh-pin">PIN: <b>{game.pin}</b></span>
        {game.state !== 'lobby' && game.state !== 'end' && <span className="muted">{game.q_index + 1} / {total}</span>}
        <button className="btn btn-sm" onClick={() => document.documentElement.requestFullscreen?.()}>⛶ Teljes képernyő</button>
      </div>

      {game.state === 'lobby' && (
        <div className="gh-lobby">
          <div className="gh-join">
            <div>Lépj be a <b>KorTérbe</b> ({joinUrl.replace(/^https?:\/\//, '')}), nyisd meg a <b>Feladatok</b> oldalt, és írd be:</div>
            <div className="gh-joinrow">
              <div className="gh-bigpin">{game.pin}</div>
              <div className="gh-qr"><BelepoQr url={gameLink(game.pin)} nagy={300} /><span className="small">vagy olvasd be a telefonoddal</span></div>
            </div>
          </div>
          <div className="gh-players">
            <h2>{players.length} játékos</h2>
            <div className="gh-chips">
              {players.map((p) => <span key={p.id} className="gh-chip">{p.nickname}</span>)}
              {players.length === 0 && <span className="muted">Várjuk a játékosokat…</span>}
            </div>
          </div>
          <button className="btn btn-primary btn-lg" disabled={!players.length} onClick={() => step('next')}>▶ Indítás</button>
        </div>
      )}

      {(game.state === 'question' || game.state === 'reveal') && q && (
        <div className="gh-question">
          {q.img && <img className="q-figure gh-figure" src={frissCim(q.img)} alt="Ábra a kérdéshez" />}
          <h1 className="gh-q">{q.q}</h1>
          <div className="gh-mid">
            {game.state === 'question' ? (
              <>
                <div className="gh-timer" style={{ '--p': remaining / limit }}><span>{Math.ceil(remaining / 1000)}</span></div>
                <div className="gh-count"><b>{answers.length}</b><span>válasz</span></div>
                <button className="btn" onClick={() => step('reveal')}>Megoldás most</button>
              </>
            ) : (
              <div className="gh-reveal">
                {q.o.map((_, k) => {
                  const n = answers.filter((a) => a.choice === k).length;
                  const max = Math.max(1, ...q.o.map((__, j) => answers.filter((a) => a.choice === j).length));
                  return (
                    <div key={k} className={k === q.c ? 'gh-bar ok' : 'gh-bar'}>
                      <span className="gh-bar-n">{n}</span>
                      <span className="gh-bar-col" style={{ height: `${(n / max) * 100}%`, background: ANSWER_STYLES[k].color }} />
                      <span className="gh-bar-shape" style={{ color: ANSWER_STYLES[k].color }}>{ANSWER_STYLES[k].shape}{k === q.c && ' ✓'}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div className="gh-answers">
            {q.o.map((o, k) => (
              <div key={k} className={`gh-ans ${game.state === 'reveal' && k !== q.c ? 'dim' : ''}`} style={{ background: ANSWER_STYLES[k].color }}>
                <span className="gh-shape">{ANSWER_STYLES[k].shape}</span>{o}{game.state === 'reveal' && k === q.c && <span className="gh-check">✓</span>}
              </div>
            ))}
          </div>
          {game.state === 'reveal' && (
            <div className="gh-after">
              {q.e && <p className="gh-explain">💡 {q.e}</p>}
              <div className="gh-top5">
                {players.slice(0, 5).map((p, i) => <div key={p.id}><span>{i + 1}.</span> <b>{p.nickname}</b> <span>{p.score}</span></div>)}
              </div>
              <button className="btn btn-primary btn-lg" onClick={() => step('next')}>{game.q_index + 1 >= total ? '🏆 Eredményhirdetés' : 'Következő kérdés →'}</button>
            </div>
          )}
        </div>
      )}

      {game.state === 'end' && (
        <div className="gh-end">
          <h1>🏆 Eredmények</h1>
          <div className="podium">
            {[1, 0, 2].map((i) => players[i] && (
              <div key={i} className={`pod pod-${i + 1}`}>
                <div className="pod-name">{players[i].nickname}</div>
                <div className="pod-score">{players[i].score} pont</div>
                <div className="pod-block">{i + 1}.</div>
              </div>
            ))}
          </div>
          <ol className="gh-rest" start={4}>
            {players.slice(3).map((p) => <li key={p.id}>{p.nickname} – {p.score}</li>)}
          </ol>
          <div className="row gap center">
            <button className="btn" onClick={async () => {
              const { data, error } = await supabase.rpc('game_create', { p_quiz: quiz.id });
              if (!error) navigate(`/tanar/jatek/${data.id}`);
            }}>↻ Új játék ugyanezzel</button>
            <Link className="btn btn-primary" to="/tanar/kvizek">Kész</Link>
          </div>
        </div>
      )}
    </div>
  );
}
