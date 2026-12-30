// Közös játék-felület: témaválasztó (tantárgy, szint, korszak, témák vagy egy lecke) és kérdéskártya.
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { loadLexikaAll, levelMatch, SUBJECTS, LEVELS, uniqueInOrder } from '../data.js';
import { useAsync } from '../useAsync.js';
import { useSubject } from '../subject.jsx';
import { supabase } from '../supabase.js';
import { lessonItems, CAT_LABEL } from './pool.js';
import { BOT_LEVELS } from './bots.js';
import { tovabbFokusz } from './felulre.js';
import { hosValasz } from './hosJel.js';
import { elemKulcs } from './tudas.js';
import { olvasSzint } from '../vizsgaszint.js';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { KOR_URES } from '../kerdesKor.js';

// a játék alapszintje a diák vizsgaszintje: emelten a középszintű elemek is szerepelnek
export const alapSzint = () => (olvasSzint() === 'emelt' ? 'kozos' : 'kozep');

// Témaválasztó: visszaadja a játék elemeit (items: a kiválasztott körből, pool: a tantárgy/szint egésze a rossz válaszokhoz)
export function useGameScope() {
  const lex = useAsync(loadLexikaAll, []);
  const [sp] = useSearchParams();
  const [subject, setSubject] = useSubject();
  const [level, setLevel] = useState(sp.get('szint') || alapSzint());
  const [topic, setTopic] = useState(sp.get('tk') || '');
  const [themes, setThemes] = useState(() => (sp.get('tema') ? sp.get('tema').split('|') : []));
  const [lesson, setLesson] = useState(null); const k = useKor(); // témakör, lecke, érettségi vagy emelt szóbeli témakör
  useEffect(() => { if (sp.get('lecke') && supabase) lessonItems(sp.get('lecke')).then((l) => setLesson(l && l.items.length >= 4 ? l : false)); }, []);
  const all = useMemo(() => (lex.data || []).filter((i) => i.s === subject && levelMatch(i, level)), [lex.data, subject, level]);
  const pool = useMemo(() => (lesson ? [...lesson.items, ...all] : all), [all, lesson]);
  const topics = useMemo(() => uniqueInOrder(all.map((i) => i.tk)), [all]);
  const themeList = useMemo(() => uniqueInOrder(all.filter((i) => !topic || i.tk === topic).map((i) => i.tm).filter(Boolean)), [all, topic]);
  const items = useMemo(() => pool.filter((i) => (lesson ? String(i.id).startsWith('L-') : k.mas ? k.szuro(i) : (!topic || i.tk === topic) && (!themes.length || themes.includes(i.tm)))), [pool, lesson, topic, themes, k.mas, k.szuro]);
  const title = lesson ? lesson.title : k.mas ? k.cim || SUBJECTS[subject] : themes.length ? themes.join(', ') : topic || `${SUBJECTS[subject]} – minden korszak`;

  const ui = (
    <>
      <label className="field-label">Tantárgy</label>
      <div className="seg">
        {Object.entries(SUBJECTS).map(([s, v]) => <button key={s} className={subject === s ? 'on' : ''} onClick={() => { setSubject(s); setTopic(''); setThemes([]); k.setKor({ ...KOR_URES }); }}>{v}</button>)}
      </div>
      <label className="field-label">Szint</label>
      <div className="seg wrap">
        {Object.entries(LEVELS).map(([s, v]) => <button key={s} className={level === s ? 'on' : ''} onClick={() => { setLevel(s); setTopic(''); setThemes([]); if (s === 'alt') k.setKor({ ...KOR_URES }); }}>{v}</button>)}
      </div>
      {lesson ? (
        <div className="pg-lesson">
          <b>📚 Ebből a leckéből játszol:</b> {lesson.title}
          <button className="btn btn-sm" onClick={() => setLesson(false)}>Inkább korszakot, témát választok</button>
        </div>
      ) : (
        <KorValaszto k={k} targy={subject} elemek={all} min={4} alt={level === 'alt'} bovebb={level === 'kozep' ? <button type="button" className="btn btn-sm" onClick={() => setLevel('kozos')}>Emelt szintű elemekkel is</button> : null} tema={<>
          {lesson === false && sp.get('lecke') && <p className="small muted">Ebben a leckében még kevés a játszható elem – válassz korszakot vagy témát!</p>}
          <label className="field-label">Korszak (témakör)</label>
          <select className="input" value={topic} onChange={(e) => { setTopic(e.target.value); setThemes([]); }}>
            <option value="">Minden korszak</option>
            {topics.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <label className="field-label">Témák <span className="muted small">(egyet vagy többet is kijelölhetsz; ha egyiket sem, a korszak egészéből)</span></label>
          <div className="study-chips pg-themes">
            {themeList.map((t) => <button key={t} type="button" className={`study-chip${themes.includes(t) ? ' active' : ''}`} onClick={() => setThemes((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]))}>{t}</button>)}
          </div>
        </>} />
      )}
    </>
  );
  return { ui, items, pool, title, loading: lex.loading || k.tolt || (Boolean(sp.get('lecke')) && lesson === null), subject };
}

// Csapatok / játékosok neve
export const TEAM_COLORS = ['#c0392b', '#2f5d9b', '#3f8f5a', '#d99a1e'];
export const TEAM_TOKENS = ['🔴', '🔵', '🟢', '🟡'];
export function TeamSetup({ n, setN, names, setNames, min = 1, max = 4, label = 'Csapatok' }) {
  return (
    <>
      <label className="field-label">{label}</label>
      <div className="seg">
        {Array.from({ length: max - min + 1 }, (_, k) => k + min).map((k) => <button key={k} className={n === k ? 'on' : ''} onClick={() => setN(k)}>{k === 1 ? 'Egyedül' : k}</button>)}
      </div>
      {n > 1 && (
        <div className="gm-names">
          {Array.from({ length: n }, (_, k) => (
            <input key={k} className="input" style={{ borderLeft: `6px solid ${TEAM_COLORS[k]}` }} value={names[k] || ''} placeholder={`${k + 1}. csapat`}
              onChange={(e) => setNames((a) => { const b = [...a]; b[k] = e.target.value; return b; })} />
          ))}
        </div>
      )}
    </>
  );
}
export const teamName = (names, k) => (names[k] || '').trim() || `${k + 1}. csapat`;

// Feleletválasztós kérdéskártya: válasz után megmutatja a helyeset és a magyarázatot
export function QCard({ q, onDone, extra, doneLabel = 'Tovább', timer = 0 }) {
  const [a, setA] = useState(null);
  const [left, setLeft] = useState(timer);
  useEffect(() => { setA(null); setLeft(timer); }, [q, timer]);
  useEffect(() => {
    if (!timer || a) return undefined;
    if (left <= 0) { setA({ opt: null, ok: false }); return undefined; }
    const id = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(id);
  }, [left, a, timer]);
  // a hős rögtön a válasznál reagál, nem csak a „Tovább” után
  useEffect(() => { if (a) hosValasz(a.ok, q.k || elemKulcs(q.item)); }, [a]);
  useEffect(() => {
    const k = (e) => {
      if (!a && /^[1-4]$/.test(e.key)) { const opt = q.options[Number(e.key) - 1]; if (opt) setA({ opt, ok: opt === q.correct }); }
      else if (a && e.key === 'Enter') onDone(a.ok, a.opt);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [a, q, onDone]);
  return (
    <div className="quiz-card gm-q">
      <div className="row gap center-v">
        {CAT_LABEL[q.item.c] && <span className="badge">{CAT_LABEL[q.item.c]}</span>}
        <span className="muted small">{q.item.tk}</span>
        {extra}
      </div>
      {timer > 0 && !a && <div className="gm-timer"><i style={{ width: `${(left / timer) * 100}%` }} /><span>{left} mp</span></div>}
      <div className="muted mt-s">{q.ask}</div>
      <div className={q.promptIsLong ? 'quiz-prompt long' : 'quiz-prompt'}>{q.prompt}</div>
      <div className="options">
        {q.options.map((opt, idx) => {
          let cls = 'option';
          if (a) cls += opt === q.correct ? ' correct' : opt === a.opt ? ' wrong' : ' dim';
          return (
            <button key={idx} className={cls} onClick={() => setA({ opt, ok: opt === q.correct })} disabled={!!a}>
              <span className="opt-key">{idx + 1}</span><span>{opt}</span>
            </button>
          );
        })}
      </div>
      {a && (
        <div className={a.ok ? 'feedback ok' : 'feedback bad'}>
          <b>{a.ok ? 'Helyes! ✓' : a.opt === null ? 'Lejárt az idő! ⏰' : 'Nem ez a helyes válasz.'}</b>
          <div className="mt-s"><b>{q.item.t}</b>{q.item.e ? ` – ${q.item.e}` : ''}{q.item.x ? `: ${q.item.x}` : ''}</div>
          <button className="btn btn-primary mt-s" onClick={() => onDone(a.ok, a.opt)} ref={tovabbFokusz}>{doneLabel} ↵</button>
        </div>
      )}
    </div>
  );
}

// Gépi ellenfél választó: nincs / kezdő / haladó / mester (+ opcionálisan darabszám)
export function BotPicker({ lv, setLv, count, setCount, max = 3, label = '🤖 Gépi ellenfél', allowNone = true }) {
  return (
    <>
      <label className="field-label">{label}</label>
      <div className="seg wrap">
        {allowNone && <button type="button" className={!lv ? 'on' : ''} onClick={() => setLv(0)}>Nincs</button>}
        {BOT_LEVELS.map(([k, l, d]) => <button key={k} type="button" className={lv === k ? 'on' : ''} title={d} onClick={() => setLv(k)}>{l}</button>)}
      </div>
      {lv > 0 && setCount && (
        <div className="seg mt-s">
          {Array.from({ length: max }, (_, i) => i + 1).map((k) => <button key={k} type="button" className={count === k ? 'on' : ''} onClick={() => setCount(k)}>{k} gép</button>)}
        </div>
      )}
    </>
  );
}
