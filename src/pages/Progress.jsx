import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { useAsync } from '../useAsync.js';
import StudentPraise from './StudentPraise.jsx';

// Másodperc → „1 ó 25 p” / „12 p”
export function fmtTime(sec) {
  const m = Math.round((sec || 0) / 60);
  if (m < 1) return '–';
  const h = Math.floor(m / 60);
  return h ? (m % 60 ? `${h} ó ${m % 60} p` : `${h} ó`) : `${m} p`;
}
function ago(ts) {
  if (!ts) return '–';
  const d = (Date.now() - new Date(ts)) / 86400000;
  if (d < 1 / 24) return 'most';
  if (d < 1) return `${Math.floor(d * 24)} órája`;
  if (d < 2) return 'tegnap';
  return `${Math.floor(d)} napja`;
}

const COLS = [
  ['nickname', 'Diák', (r) => r.nickname],
  ['level', 'Szint', (r) => r.level ?? -1],
  ['xp', 'XP', (r) => r.xp ?? -1],
  ['coins', 'Arany', (r) => r.coins ?? -1],
  ['total_correct', 'Helyes válasz', (r) => r.total_correct ?? -1],
  ['streak', 'Sorozat', (r) => r.streak ?? -1],
  ['quiz_pct', 'Tesztek', (r) => r.quiz_pct ?? -1],
  ['games', 'Élő játék', (r) => r.games ?? 0],
  ['today_seconds', 'Ma', (r) => r.today_seconds],
  ['week_seconds', 'E héten', (r) => r.week_seconds],
  ['active_seconds', 'Összes idő', (r) => r.active_seconds],
  ['last_seen', 'Utoljára', (r) => new Date(r.last_seen || 0).getTime()],
];

// a rövid nézet (kezdőlap) oszlopai
const SHORT = ['nickname', 'level', 'quiz_pct', 'today_seconds', 'week_seconds', 'last_seen'];

// Osztályválasztó + összesítő + diáktáblázat. A kezdőlapon rövid (compact), az Eredmények oldalon teljes.
export function ClassProgress({ compact = false, children }) {
  const { isTeacher } = useAuth();
  const [cls, setCls] = useState(() => { try { return localStorage.getItem('kortar-tanar-osztaly') || ''; } catch { return ''; } });
  const [sort, setSort] = useState(compact ? ['last_seen', -1] : ['level', -1]);
  const [pick, setPick] = useState(null); // a kiválasztott diák (üzenet + ajándék)
  const [tick, setTick] = useState(0);

  const classes = useAsync(async () => {
    if (!isTeacher) return [];
    const { data } = await supabase.from('classes').select('id,name').order('name');
    return data || [];
  }, [isTeacher]);
  useEffect(() => {
    const list = classes.data || [];
    if (list.length && !list.some((c) => c.id === cls)) setCls(list[0].id);
  }, [classes.data]);
  useEffect(() => { if (cls) { try { localStorage.setItem('kortar-tanar-osztaly', cls); } catch { /* nincs tárhely */ } } }, [cls]);

  const rows = useAsync(async () => {
    if (!cls) return [];
    const { data, error } = await supabase.rpc('teacher_progress', { p_class: cls });
    if (error) throw new Error(/does not exist|Could not find/i.test(error.message)
      ? 'Futtasd le a supabase/06_aktivitas.sql fájlt a Supabase SQL Editorban.' : error.message);
    return data || [];
  }, [cls, tick]);

  const sorted = useMemo(() => {
    const col = COLS.find(([k]) => k === sort[0]);
    return [...(rows.data || [])].sort((a, b) => {
      const x = col[2](a), y = col[2](b);
      return (typeof x === 'string' ? x.localeCompare(y, 'hu') : x - y) * sort[1];
    });
  }, [rows.data, sort]);

  const sum = useMemo(() => {
    const r = rows.data || [];
    const withHero = r.filter((x) => x.level != null);
    const quiz = r.filter((x) => x.quiz_pct != null);
    return {
      n: r.length,
      activeToday: r.filter((x) => x.today_seconds > 0).length,
      activeWeek: r.filter((x) => x.week_seconds > 0).length,
      avgLevel: withHero.length ? (withHero.reduce((s, x) => s + x.level, 0) / withHero.length).toFixed(1) : '–',
      weekTime: r.reduce((s, x) => s + (x.week_seconds || 0), 0),
      quizAvg: quiz.length ? Math.round(quiz.reduce((s, x) => s + Number(x.quiz_pct), 0) / quiz.length) : null,
    };
  }, [rows.data]);

  const exportCsv = () => {
    const name = classes.data?.find((c) => c.id === cls)?.name || 'osztaly';
    const head = ['Becenév', 'Hős szintje', 'XP', 'Arany', 'Összes helyes válasz', 'Napi sorozat', 'Tesztek száma', 'Tesztek átlaga (%)',
      'Élő játékok', 'Legjobb játék', 'Ma (perc)', 'E héten (perc)', 'Összes idő (perc)', 'Belépések', 'Utoljára'];
    const lines = sorted.map((r) => [r.nickname, r.level ?? '', r.xp ?? '', r.coins ?? '', r.total_correct ?? '', r.streak ?? '',
      r.quiz_count, r.quiz_pct ?? '', r.games, r.best_game ?? '', Math.round(r.today_seconds / 60), Math.round(r.week_seconds / 60),
      Math.round(r.active_seconds / 60), r.visits, r.last_seen ? new Date(r.last_seen).toLocaleString('hu-HU') : '']);
    const csv = '﻿' + [head, ...lines].map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `KorTer eredmenyek ${name}.csv`;
    a.click();
  };

  if (!isTeacher) return compact ? null : <div className="container page"><p>Csak tanári belépéssel. <Link to="/tanar">Belépés</Link></p></div>;

  const CELL = {
    nickname: (r) => <td key="n"><b>{r.nickname}</b> <span className="praise-hint" aria-hidden>🎁</span>{r.hero_name && <div className="muted small">{r.dead ? '💀 ' : ''}{r.hero_name}</div>}</td>,
    level: (r) => <td key="l">{r.level != null ? <span className="lvl">{r.level}.</span> : <span className="muted small">nincs hős</span>}</td>,
    xp: (r) => <td key="x">{r.xp ?? '–'}</td>,
    coins: (r) => <td key="c">{r.coins != null ? `🪙 ${r.coins}` : '–'}</td>,
    total_correct: (r) => <td key="t">{r.total_correct ?? '–'}</td>,
    streak: (r) => <td key="s">{r.streak ? `🔥 ${r.streak}` : '–'}</td>,
    quiz_pct: (r) => <td key="q">{r.quiz_count ? <><b>{r.quiz_pct}%</b> <span className="muted small">({r.quiz_count})</span></> : '–'}</td>,
    games: (r) => <td key="g">{r.games ? <>{r.games}× <span className="muted small">max {r.best_game}</span></> : '–'}</td>,
    today_seconds: (r) => <td key="d">{fmtTime(r.today_seconds)}</td>,
    week_seconds: (r) => <td key="w">{fmtTime(r.week_seconds)}</td>,
    active_seconds: (r) => <td key="a">{fmtTime(r.active_seconds)}</td>,
    last_seen: (r) => <td key="ls" className="small">{ago(r.last_seen)}<div className="muted">{r.visits} belépés</div></td>,
  };
  const cols = compact ? COLS.filter(([k]) => SHORT.includes(k)) : COLS;
  const shown = compact ? sorted.slice(0, 12) : sorted;
  const clsName = classes.data?.find((c) => c.id === cls)?.name;

  return (
    <>
      <div className="row space center-v wrap gap">
        {compact ? <h2 className="m0">📊 Diákjaim haladása{clsName ? ` – ${clsName}` : ''}</h2> : <h1>Diákok eredményei</h1>}
        <div className="row gap wrap">
          <div className="seg">
            {(classes.data || []).map((c) => (
              <button key={c.id} className={cls === c.id ? 'on' : ''} onClick={() => setCls(c.id)}>{c.name}</button>
            ))}
          </div>
          {compact
            ? <Link className="btn" to="/tanar/eredmenyek">Részletes eredmények →</Link>
            : <button className="btn" onClick={exportCsv} disabled={!sorted.length}>⬇ Excel (CSV)</button>}
        </div>
      </div>

      {rows.error && <div className="notice error">{rows.error.message}</div>}
      {classes.data && !classes.data.length && <p className="muted">Még nincs osztályod. <Link to="/tanar">Osztály létrehozása →</Link></p>}

      <div className="stat-row">
        <div className="stat"><b>{sum.n}</b><span>diák</span></div>
        <div className="stat"><b>{sum.activeToday}</b><span>tanult ma</span></div>
        <div className="stat"><b>{sum.activeWeek}</b><span>tanult e héten</span></div>
        <div className="stat"><b>{fmtTime(sum.weekTime)}</b><span>közös idő e héten</span></div>
        <div className="stat"><b>{sum.avgLevel}</b><span>átlagos hősszint</span></div>
        <div className="stat"><b>{sum.quizAvg != null ? `${sum.quizAvg}%` : '–'}</b><span>tesztek átlaga</span></div>
      </div>

      {sum.n > 0 && (() => {
        const r = rows.data || [];
        const inactive = r.filter((x) => !x.week_seconds);
        const weak = r.filter((x) => x.quiz_count && Number(x.quiz_pct) < 50);
        const topStreak = r.reduce((m, x) => Math.max(m, x.streak || 0), 0);
        return (
          <div className="notice" role="note" aria-label="Osztályszintű visszajelzés">
            <b>Osztályszintű visszajelzés.</b>{' '}
            {sum.activeWeek} diák tanult e héten a {sum.n} közül.{' '}
            {inactive.length ? `${inactive.length} diák nem volt aktív e héten, érdemes őket megszólítani.` : 'Mindenki aktív volt e héten.'}{' '}
            {sum.quizAvg != null ? `A tesztek átlaga ${sum.quizAvg} százalék.` : 'Még nincs tesztadat.'}{' '}
            {weak.length ? `${weak.length} diáknál 50 százalék alatt van a tesztátlag, náluk az ismétlés segíthet.` : ''}{' '}
            {topStreak ? `A leghosszabb napi sorozat ${topStreak} nap.` : ''}
          </div>
        );
      })()}

      <div className="table-wrap">
        <table className="table progress-table">
          <thead>
            <tr>
              {cols.map(([k, label]) => (
                <th key={k} className="sortable" onClick={() => setSort([k, sort[0] === k ? -sort[1] : k === 'nickname' ? 1 : -1])}>
                  {label}{sort[0] === k ? (sort[1] > 0 ? ' ▲' : ' ▼') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className={`student-row${r.dead ? ' muted' : ''}`} onClick={() => setPick(r)} title="Kattints: üzenet és ajándék küldése">
                {cols.map(([k]) => CELL[k](r))}
              </tr>
            ))}
            {rows.data && !sorted.length && cls && <tr><td colSpan={cols.length} className="muted">Ebben az osztályban még nincs diák.</td></tr>}
          </tbody>
        </table>
      </div>
      {compact
        ? <p className="muted small">{sorted.length > shown.length ? `A legutóbb aktív ${shown.length} diák látszik (összesen ${sorted.length}). ` : ''}Egy diák sorára kattintva üzenetet és ajándék aranyat küldhetsz neki. Minden oszlop és a tevékenységnapló a Részletes eredményeknél.</p>
        : <p className="muted small">
          A tanulási időt az alkalmazás percenként méri, amíg a diák előtt nyitva van az oldal (a háttérben hagyott lap nem számít).
          Az oszlopfejlécre kattintva rendezheted a táblázatot. Egy diák sorára kattintva üzenetet és ajándék aranyat küldhetsz neki.
        </p>}
      {pick && <StudentPraise student={pick} onClose={() => setPick(null)} onSent={() => setTick((t) => t + 1)} />}
      {children && cls && children(cls)}
    </>
  );
}

// „Haladás” fül: a diákok haladásának gyors áttekintése (osztályonként), a részletek az Eredményeknél
export function QuickProgress() {
  return (
    <div className="container page">
      <section className="home-progress"><ClassProgress compact /></section>
    </div>
  );
}

export default function Progress() {
  return (
    <div className="container page">
      <p><Link to="/tanar">← Tanári felület</Link></p>
      <ClassProgress>{(cls) => <><Activity cls={cls} /><Learning cls={cls} /></>}</ClassProgress>
    </div>
  );
}

// Egyéni tanulás (feldolgozott fejezetek) és Toronyostrom – diákonként
function Learning({ cls }) {
  const [open, setOpen] = useState(null);
  const data = useAsync(async () => {
    const { data: d, error } = await supabase.rpc('learning_overview', { p_class: cls });
    if (error) throw new Error(error.message);
    return d || [];
  }, [cls]);
  const r = data.data || [];
  return (
    <section className="mt">
      <div className="row space center-v wrap gap">
        <h2>📚 Egyéni tanulás és 🏰 Toronyostrom</h2>
        <div className="row gap"><Link className="btn btn-sm" to="/tanulas">Tanulás fül kipróbálása</Link><Link className="btn btn-sm" to="/toronyostrom">Toronyostrom kipróbálása</Link></div>
      </div>
      {data.error && <div className="notice error">{data.error.message}</div>}
      <div className="table-wrap">
        <table className="table progress-table">
          <thead><tr><th>Diák</th><th>Feldolgozott fejezetek</th><th>Ellenőrző kérdések átlaga</th><th>Ostromok</th><th>Legmagasabb emelet</th><th>Bevett torony</th><th>Utolsó játék</th></tr></thead>
          <tbody>
            {r.map((x) => (
              <Fragment key={x.id}>
                <tr className="sortable" onClick={() => setOpen(open === x.id ? null : x.id)}>
                  <td><b>{x.nickname}</b> {x.chapters_done > 0 && <span className="muted small">{open === x.id ? '▲' : '▼'}</span>}</td>
                  <td>{x.chapters_done || '–'}</td>
                  <td>{x.avg_correct != null ? `${x.avg_correct}%` : '–'}</td>
                  <td>{x.games || '–'}</td>
                  <td>{x.best_k != null ? `${x.best_k}/15` : '–'}</td>
                  <td>{x.wins ? `🏆 ${x.wins}` : '–'}</td>
                  <td className="small">{ago(x.last_game)}</td>
                </tr>
                {open === x.id && (x.chapters || []).length > 0 && (
                  <tr key={`${x.id}-d`}><td colSpan={7}>
                    <ul className="small">{x.chapters.map((c, i) => <li key={i}>{c.done ? '✓' : '…'} <b>{c.mat}</b> – <Link to={`/tanulas/${c.m}/${c.i}`}>{c.title}</Link> · {c.correct}% · {ago(c.at)}</li>)}</ul>
                  </td></tr>
                )}
              </Fragment>
            ))}
            {data.data && !r.length && <tr><td colSpan={7} className="muted">Még nincs adat.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ---------- Minden tevékenység: modulonként és idővonalon ----------
const KINDS = { teszt: '📝', forrás: '📜', szóbeli: '🎓', tanulás: '📚', toronyostrom: '🏰', 'térkép-aréna': '🗺️', 'élő játék': '🎮' };
const pct = (v) => (v != null ? `${v}%` : '–');
function Activity({ cls }) {
  const [who, setWho] = useState('');
  const [kind, setKind] = useState('');
  const act = useAsync(async () => {
    const { data, error } = await supabase.rpc('class_activity', { p_class: cls });
    if (error) throw new Error(/Could not find|does not exist/i.test(error.message) ? 'Futtasd le a supabase/19_diak_naplo.sql fájlt.' : error.message);
    return data || [];
  }, [cls]);
  const feed = useAsync(async () => {
    const { data, error } = await supabase.rpc('class_feed', { p_class: cls, p_member: who || null, p_limit: 300 });
    if (error) throw new Error(error.message);
    return data || [];
  }, [cls, who]);
  const r = act.data || [];
  const used = (k) => r.filter((x) => Number(x[k]) > 0).length;
  const mods = [['🎓 Szóbeli', used('oral_n')], ['📜 Források', used('src_n')], ['📝 Tesztek', used('quiz_n')], ['📚 Tanulás', used('study_done')], ['🏰 Toronyostrom', used('ladder_n')], ['🗺️ Aréna', used('arena_n')], ['🎮 Élő játék', used('live_n')], ['👑 Birodalom', r.filter((x) => x.empire_era).length]];
  const rows = (feed.data || []).filter((f) => !kind || f.kind === kind);
  const sel = r.find((x) => x.id === who);
  return (
    <section className="mt">
      <h2>🔎 Minden tevékenység</h2>
      {act.error && <div className="notice error">{act.error.message}</div>}
      <div className="stat-row">{mods.map(([n, v]) => <div key={n} className="stat"><b>{v}/{r.length}</b><span>{n}</span></div>)}</div>
      <div className="table-wrap">
        <table className="table progress-table">
          <thead><tr><th>Diák</th><th>🎓 Szóbeli</th><th>📜 Források</th><th>📝 Tesztek</th><th>📚 Fejezetek</th><th>🏰 Ostrom</th><th>🗺️ Aréna</th><th>🎮 Élő</th><th>👑 Birodalom</th><th></th></tr></thead>
          <tbody>
            {r.map((x) => (
              <tr key={x.id} className={who === x.id ? 'row-on' : ''}>
                <td><b>{x.nickname}</b><div className="muted small">{ago(x.last_seen)}</div></td>
                <td>{x.oral_n ? <>{x.oral_n}× <span className="muted small">{pct(x.oral_avg)} · {x.oral_topics} tétel</span></> : '–'}</td>
                <td>{x.src_n ? <>{x.src_n}× <span className="muted small">{pct(x.src_pct)}</span></> : '–'}</td>
                <td>{x.quiz_n ? <>{x.quiz_n}× <span className="muted small">{pct(x.quiz_pct)}</span></> : '–'}</td>
                <td>{x.study_done ? <>{x.study_done} <span className="muted small">{pct(x.study_pct)}</span></> : '–'}</td>
                <td>{x.ladder_n ? <>{x.ladder_n}× <span className="muted small">max {x.ladder_best}.</span></> : '–'}</td>
                <td>{x.arena_n ? <>{x.arena_n}× <span className="muted small">{x.arena_ok}✓ {x.arena_bad}✗</span></> : '–'}</td>
                <td>{x.live_n || '–'}</td>
                <td className="small">{x.empire_era || '–'}</td>
                <td><button className="btn btn-sm" onClick={() => setWho(who === x.id ? '' : x.id)}>{who === x.id ? 'Mindenki' : 'Napló'}</button></td>
              </tr>
            ))}
            {act.data && !r.length && <tr><td colSpan={10} className="muted">Ebben az osztályban még nincs diák.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="row space center-v wrap gap mt">
        <h3 className="m0">🕒 Napló {sel ? `– ${sel.nickname}` : '– az egész osztály'}</h3>
        <div className="row gap wrap">
          <select className="input input-sm" value={who} onChange={(e) => setWho(e.target.value)}><option value="">Minden diák</option>{r.map((x) => <option key={x.id} value={x.id}>{x.nickname}</option>)}</select>
          <select className="input input-sm" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">Minden tevékenység</option>{Object.keys(KINDS).map((k) => <option key={k} value={k}>{KINDS[k]} {k}</option>)}</select>
        </div>
      </div>
      <div className="table-wrap mt-s" style={{ maxHeight: 480, overflowY: 'auto' }}>
        <table className="table">
          <thead><tr><th>Mikor</th><th>Diák</th><th>Mit csinált</th><th>Eredmény</th></tr></thead>
          <tbody>
            {rows.map((f, i) => (
              <tr key={i}>
                <td className="small">{f.at ? new Date(f.at).toLocaleString('hu-HU', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–'}</td>
                <td><b>{f.nickname}</b></td>
                <td>{KINDS[f.kind] || '•'} <span className="muted small">{f.kind}</span> · {f.what}</td>
                <td>{f.score != null ? (f.max ? `${f.score}/${f.max} (${Math.round((100 * f.score) / f.max)}%)` : f.score) : '–'}</td>
              </tr>
            ))}
            {feed.data && !rows.length && <tr><td colSpan={4} className="muted">Még nincs rögzített tevékenység{sel ? ' ennél a diáknál' : ''}.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="muted small">A napló a teszteket, forráselemzéseket, szóbeli gyakorlásokat, a Tanulás fejezeteit, a Toronyostromot, a Térkép-arénát és az élő játékokat mutatja. A Pörgető, a Földgömb és az Esszéműhely nem ment eredményt.</p>
    </section>
  );
}
