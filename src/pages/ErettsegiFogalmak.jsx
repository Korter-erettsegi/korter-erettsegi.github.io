// Érettségi fogalmak: mennyit tud a diák a követelményekből (fogalom, személy, topográfia, évszám, tananyag),
// a „tudom” jelzés pedig idővel halványul, és jelzi, mit kell átnézni.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../App.jsx';
import { useHero } from '../hero.jsx';
import { supabase } from '../supabase.js';
import { loadLexika, levelMatch, CATEGORIES } from '../data.js';
import { useAsync } from '../useAsync.js';
import { useSubject } from '../subject.jsx';
import { MenuIcon, SubjectSwitcher, ProgressBar } from '../ui/kit.jsx';
import { stateOf, summarize, topicSummary, reviewQueue } from '../lexMemory.js';
import { useLexMemory } from '../useLexMemory.js';

import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { KOR_URES } from '../kerdesKor.js';
const CATS = [...CATEGORIES.filter(([k]) => ['fogalom', 'személy', 'topográfia', 'évszám'].includes(k)), ['tananyag', 'Tananyag (témák)']];
const ORDER = ['fogalom', 'személy', 'topográfia', 'évszám', 'tananyag'];
const ICON = { fogalom: '💡', 'személy': '👤', 'topográfia': '📍', 'évszám': '📅', tananyag: '📚' };
const LABEL = { uj: '', friss: 'Tudod', halvanyul: 'Halványul', lejart: 'Ismételd át!' };
const PAGE = 120;

export default function ErettsegiFogalmak() {
  const { isTeacher, preview } = useAuth();
  if (isTeacher && !preview) return <TeacherView />;
  return <StudentView />;
}

function useItems(subject, level) {
  const lex = useAsync(loadLexika, []);
  const items = useMemo(() => (lex.data || []).filter((i) => i.s === subject && levelMatch(i, level)), [lex.data, subject, level]);
  return { lex, items };
}

function StudentView() {
  const [subject] = useSubject(); const k = useKor();
  const [level, setLevel] = useState('kozos');
  const [topic, setTopic] = useState('');
  const [cat, setCat] = useState('fogalom');
  const [filter, setFilter] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [card, setCard] = useState(null); // { queue, i, shown, done, ok }
  const { lex, items: all } = useItems(subject, level);
  const { mem, localOnly, answer } = useLexMemory();
  const hero = useHero();
  const answered = useRef(null); // dupla kattintás ellen: egy kártyaállapotra egy válasz
  const now = Date.now();
  const sorted = useMemo(() => [...all].sort((a, b) => ORDER.indexOf(a.c) - ORDER.indexOf(b.c)), [all]);
  const topics = useMemo(() => [...new Set(all.map((i) => i.tk))], [all]);
  const items = useMemo(() => (k.mas ? sorted.filter(k.szuro) : topic ? sorted.filter((i) => i.tk === topic) : sorted), [sorted, topic, k.mas, k.szuro]);
  useEffect(() => { setTopic(''); }, [subject, level]);
  const elozo = useRef(subject); useEffect(() => { if (elozo.current !== subject) { elozo.current = subject; k.setKor({ ...KOR_URES }); } }, [subject]);
  useEffect(() => { setLimit(PAGE); }, [subject, level, k.kor, topic, cat, filter]);

  const stats = useMemo(() => {
    const s = {};
    ORDER.slice(0, 4).forEach((c) => { s[c] = summarize(items.filter((i) => i.c === c), mem, now); });
    s.tananyag = topicSummary(items, mem, now);
    return s;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, mem]);
  const queue = useMemo(() => reviewQueue(items, mem, now), [items, mem]); // eslint-disable-line react-hooks/exhaustive-deps

  const list = useMemo(() => {
    const base = cat === 'tananyag' ? items : items.filter((i) => i.c === cat);
    return filter ? base.filter((i) => stateOf(mem[i.id], now).status === filter) : base;
  }, [items, cat, filter, mem]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = (q) => q.length && setCard({ queue: q, i: 0, shown: false, done: 0, ok: 0 });
  const reply = (ok) => {
    if (!card || answered.current === card) return;
    answered.current = card;
    const it = card.queue[card.i];
    const before = stateOf(mem[it.id], Date.now()).status;
    answer(it.id, ok);
    if (ok && (before === 'halvanyul' || before === 'lejart')) hero?.earn?.('ismetles', it.id, null, 'az ismétlésért 🔁');
    // egyetlen elemnél nincs összegző képernyő: a kártya bezárul
    if (card.queue.length === 1) { setCard(null); return; }
    setCard({ ...card, i: card.i + 1, shown: false, done: card.done + 1, ok: card.ok + (ok ? 1 : 0) });
  };

  return (
    <div className="kt-page">
      <div className="kt-title"><MenuIcon name="fogalomtar" size={40} /><h1>Érettségi fogalmak</h1></div>
      <p className="lead">Jelöld meg, amit tudsz. Amit régen ismételtél, az halványul. A sárgás elemeket érdemes átnézni, a szürkéket ismételd át!</p>
      <SubjectSwitcher />
      {localOnly && <div className="notice">A haladásod most csak ezen az eszközön mentődik.</div>}
      <div className="toolbar">
        <div className="seg">
          <button className={level === 'kozep' ? 'on' : ''} onClick={() => setLevel('kozep')}>Középszint</button>
          <button className={level === 'kozos' ? 'on' : ''} onClick={() => setLevel('kozos')}>Közép + emelt</button>
        </div>
        <button className="btn btn-primary" disabled={!queue.length} onClick={() => open(queue)}>🔁 Ismétlés ({queue.length})</button>
      </div>

      <KorValaszto k={k} targy={subject} elemek={all} felirat="Melyik kör fogalmai?" egyseg="elem" tema={<>
        <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
          <option value="">Minden témakör</option>
          {topics.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </>} />

      {lex.loading && <p className="muted">Betöltés…</p>}
      {lex.error && <div className="notice error">{lex.error.message}</div>}

      <div className="lm-cards">
        {CATS.map(([k, label]) => {
          const s = stats[k];
          if (!s || !s.total) return null;
          const pct = Math.round((100 * s.known) / s.total);
          return (
            <button key={k} type="button" className={`lm-card${cat === k ? ' on' : ''}`} onClick={() => { setCat(k); setFilter(''); }}>
              <span className="lm-card-t">{ICON[k]} {label}</span>
              <b>{s.known} / {s.total}</b>
              <ProgressBar value={pct} label={`${label}: ${pct}%`} />
              <span className="lm-card-s">
                {k === 'tananyag' ? 'téma tudott (80%-tól)' : <>tudja{s.fading ? <> · <i className="lm-dot halvanyul" /> {s.fading} halványul</> : null}{s.due ? <> · <i className="lm-dot lejart" /> {s.due} lejárt</> : null}</>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="toolbar">
        <div className="seg wrap">
          {[['', 'Mind'], ['uj', 'Még nem jelölt'], ['friss', 'Tudom'], ['halvanyul', 'Halványul'], ['lejart', 'Lejárt']].map(([k, l]) => (
            <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
        <button className="btn" disabled={!list.length} onClick={() => open(list.slice(0, 20))}>Kártyák ebből (20)</button>
      </div>
      <p className="muted small">{list.length} elem · kattints egy elemre, és mondd fel!</p>

      <div className="lm-grid">
        {list.slice(0, limit).map((i) => {
          const st = stateOf(mem[i.id], now);
          return (
            <button key={i.id} type="button" className={`lm-item lm-${st.status}`} style={{ opacity: st.opacity }} title={i.x} onClick={() => open([i])}>
              <span className="lm-name">{i.t}{i.e ? <small> – {i.e}</small> : null}</span>
              {cat === 'tananyag' && <span className="lm-tag">{i.c}</span>}
              {LABEL[st.status] && <span className="lm-tag">{LABEL[st.status]}</span>}
            </button>
          );
        })}
      </div>
      {list.length > limit && <div className="center"><button className="btn" onClick={() => setLimit(limit + PAGE)}>Továbbiak ({list.length - limit})</button></div>}

      {card && <RecallCard card={card} setCard={setCard} reply={reply} onClose={() => setCard(null)} />}
    </div>
  );
}

function RecallCard({ card, setCard, reply, onClose }) {
  const it = card.queue[card.i];
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal lm-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {it ? <>
          <div className="muted small">{card.i + 1} / {card.queue.length} · {it.c} · {it.tk}</div>
          <h2 className="lm-q">{it.t}{it.e ? <small> – {it.e}</small> : null}</h2>
          {!card.shown
            ? <><p className="muted">Gondold végig, mit tudsz róla, aztán nézd meg!</p>
              <button className="btn btn-primary" autoFocus onClick={() => setCard({ ...card, shown: true })}>Mutasd</button></>
            : <><p className="lm-x">{it.x}</p>
              <div className="lm-btns">
                <button className="btn lm-no" onClick={() => reply(false)}>✗ Nem tudtam</button>
                <button className="btn btn-primary" autoFocus onClick={() => reply(true)}>✓ Tudtam</button>
              </div></>}
        </> : <>
          <h2>Kész!</h2>
          <p>{card.done} elemből {card.ok}-t tudtál.</p>
          <button className="btn btn-primary" autoFocus onClick={onClose}>Bezárás</button>
        </>}
        {it && <button className="lm-close" aria-label="Bezárás" onClick={onClose}>×</button>}
      </div>
    </div>
  );
}

function TeacherView() {
  const [subject] = useSubject();
  const [cls, setCls] = useState('');
  const { items } = useItems(subject, 'kozos');
  const classes = useAsync(async () => {
    if (!supabase) return [];
    const { data } = await supabase.from('classes').select('id,name,active').order('name');
    return (data || []).filter((c) => c.active !== false);
  }, []);
  const rows = useAsync(async () => {
    if (!cls || !supabase) return null;
    const { data, error } = await supabase.rpc('lexmem_class', { p_class: cls });
    if (error) throw new Error(/function|does not exist/i.test(error.message) ? 'Ehhez le kell futtatni a supabase mappában lévő …_fogalom_memoria.sql fájlt a Supabase SQL Editorban.' : error.message);
    return data || [];
  }, [cls]);
  const now = Date.now();
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const view = useMemo(() => {
    if (!rows.data) return null;
    const people = new Map(); const fade = new Map();
    rows.data.forEach((r) => {
      if (!byId.has(r.item)) return;
      const st = stateOf({ box: r.box, last: Date.parse(r.last_at) }, now).status;
      const p = people.get(r.member_id) || { id: r.member_id, nickname: r.nickname, known: 0, fading: 0, due: 0 };
      p.known++; if (st === 'halvanyul') p.fading++; if (st === 'lejart') p.due++;
      people.set(r.member_id, p);
      if (st !== 'friss') fade.set(r.item, (fade.get(r.item) || 0) + 1);
    });
    return {
      people: [...people.values()].sort((a, b) => a.nickname.localeCompare(b.nickname, 'hu')),
      top: [...fade.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([id, n]) => ({ item: byId.get(id), n })),
    };
  }, [rows.data, byId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="kt-page">
      <div className="kt-title"><MenuIcon name="fogalomtar" size={40} /><h1>Érettségi fogalmak – osztályok</h1></div>
      <p className="lead">Válassz osztályt: látod, ki mennyit jelölt tudottnak, és mely elemek halványulnak a legtöbb diáknál.</p>
      <SubjectSwitcher />
      <div className="toolbar">
        <select className="input" value={cls} onChange={(e) => setCls(e.target.value)}>
          <option value="">Válassz osztályt…</option>
          {(classes.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {rows.loading && <p className="muted">Betöltés…</p>}
      {rows.error && <div className="notice error">{rows.error.message}</div>}
      {view && (view.people.length ? <>
        <div className="table-wrap"><table className="table lm-table">
          <thead><tr><th>Diák</th><th>Tudja</th><th>Halványul</th><th>Lejárt</th></tr></thead>
          <tbody>{view.people.map((p) => <tr key={p.id}><td>{p.nickname}</td><td>{p.known}</td><td>{p.fading}</td><td>{p.due}</td></tr>)}</tbody>
        </table></div>
        <h2 className="kt-section-t">Leginkább halványuló elemek</h2>
        {view.top.length ? <ol className="lm-top">{view.top.map(({ item, n }) => <li key={item.id}><b>{item.t}</b> <span className="muted small">({item.c}, {item.tk})</span> – {n} diáknál</li>)}</ol>
          : <p className="muted">Még nincs halványuló elem.</p>}
      </> : <p className="muted">Ebben az osztályban még senki nem jelölt elemet ({subject === 'foldrajz' ? 'földrajz' : 'történelem'}).</p>)}
    </div>
  );
}
