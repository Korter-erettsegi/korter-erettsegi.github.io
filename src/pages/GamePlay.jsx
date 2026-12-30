import { ResultPanel } from '../gameworld/World.jsx';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { srpc, ANSWER_STYLES } from '../ai.js';
import { useHero } from '../hero.jsx';

// Diák nézet az élő játékhoz (telefonon is)
export default function GamePlay() {
  const { id } = useParams();
  const hero = useHero();
  const [st, setSt] = useState(null);
  const [err, setErr] = useState(null);
  const [sent, setSent] = useState(null); // {q, choice}
  const [now, setNow] = useState(Date.now());
  const deadline = useRef(0);
  const rewarded = useRef(false);

  const load = useCallback(async () => {
    try {
      const s = await srpc('game_state', { p_game: id });
      if (s.state === 'question' && s.remaining_ms != null) deadline.current = Date.now() + s.remaining_ms;
      setSt(s);
      setErr(null);
    } catch (e) { setErr(e.message); }
  }, [id]);

  useEffect(() => {
    load();
    const ch = supabase.channel(`game-${id}`).on('broadcast', { event: 'tick' }, () => load()).subscribe();
    const t = setInterval(load, 2000);
    const c = setInterval(() => setNow(Date.now()), 200);
    return () => { clearInterval(t); clearInterval(c); supabase.removeChannel(ch); };
  }, [id, load]);

  // Jutalom a hősnek a játék végén (egyszer)
  useEffect(() => {
    if (st?.state === 'end' && !rewarded.current) {
      rewarded.current = true;
      hero.reward?.(Math.max(0, Math.round((st.score || 0) / 700)), 'jatek', 'ismeret');
      hero.team?.('game', id);
    }
  }, [st?.state]);

  const answer = async (k) => {
    if (!st || st.state !== 'question' || st.answered || sent?.q === st.q_index) return;
    setSent({ q: st.q_index, choice: k });
    try {
      const r = await srpc('game_answer', { p_game: id, p_q: st.q_index, p_choice: k });
      if (!r.accepted) setErr(r.reason);
    } catch (e) { setErr(e.message); }
    load();
  };

  if (!st) {
    return (
      <div className="container page narrow">
        {err ? <><div className="notice error">{err}</div><Link to="/feladatok">← Feladatok</Link></> : <p className="muted">Kapcsolódás…</p>}
      </div>
    );
  }

  const remaining = Math.max(0, deadline.current - now);
  const myChoice = st.answered ? st.my_choice : sent?.q === st.q_index ? sent.choice : null;

  return (
    <div className="game-play">
      <div className="gp-top">
        <span>{st.title}</span>
        <span>{st.state !== 'lobby' && st.state !== 'end' ? `${st.q_index + 1}/${st.total}` : ''}</span>
        <b>{st.score} pont</b>
      </div>

      {st.state === 'lobby' && (
        <div className="gp-center">
          <div className="gp-emoji">🎮</div>
          <h2>Bent vagy!</h2>
          <p>Nézd a kivetítőt, mindjárt kezdünk. ({st.players} játékos)</p>
        </div>
      )}

      {st.state === 'question' && st.question && (
        myChoice == null ? (
          <div className="gp-q">
            <div className="gp-qtext">{st.question.q}</div>
            <div className="gp-timer">{Math.ceil(remaining / 1000)}</div>
            <div className="gp-grid">
              {st.question.o.map((o, k) => (
                <button key={k} className="gp-btn" style={{ background: ANSWER_STYLES[k].color }} onClick={() => answer(k)} disabled={remaining <= 0}>
                  <span className="gp-shape">{ANSWER_STYLES[k].shape}</span>
                  <span className="gp-opt">{o}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="gp-center">
            <div className="gp-emoji" style={{ color: ANSWER_STYLES[myChoice].color }}>{ANSWER_STYLES[myChoice].shape}</div>
            <h2>Válasz elküldve</h2>
            <p>Várjuk a többieket… ⏳</p>
          </div>
        )
      )}

      {st.state === 'reveal' && (
        <div className={`gp-center gp-result ${st.my_correct ? 'ok' : 'bad'}`}>
          <div className="gp-emoji">{st.my_correct ? '✅' : st.answered ? '❌' : '⌛'}</div>
          <h2>{st.my_correct ? 'Helyes!' : st.answered ? 'Nem talált' : 'Nem válaszoltál időben'}</h2>
          {st.my_correct && <div className="gp-points">+{st.my_points}</div>}
          {!st.my_correct && st.question && <p>Helyes válasz: <b>{st.question.o[st.correct]}</b></p>}
          <p>Helyezésed: <b>{st.rank}.</b> ({st.score} pont)</p>
        </div>
      )}

      {st.state === 'end' && (
        <div className="gp-center">
          <div className="gp-emoji">{st.rank === 1 ? '🥇' : st.rank === 2 ? '🥈' : st.rank === 3 ? '🥉' : '🏁'}</div>
          <ResultPanel title="Élő vetélkedő lezárva" score={st.score} award={false} note="Az élő meccs eredményét a szerver számította. A megoldásokat a tanári kivetítőn beszéljétek át."/>
          <h2>Vége! {st.rank}. lettél</h2>
          <p><b>{st.score}</b> pont</p>
          <ol className="gp-top">
            {(st.top || []).map((p, i) => <li key={i}><b>{p.n}</b> – {p.s}</li>)}
          </ol>
          <Link className="btn btn-primary" to="/feladatok">Vissza a feladatokhoz</Link>
        </div>
      )}
      {err && st.state !== 'end' && <div className="notice error small gp-err">{err}</div>}
    </div>
  );
}

