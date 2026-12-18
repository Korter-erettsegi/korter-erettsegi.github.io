// Feladatszerkesztő űrlap – feladattípusonként saját mezőkkel.
import { TYPES, EMPTY } from './rules.js';

const set = (a, i, v) => a.map((x, k) => (k === i ? v : x));
const del = (a, i) => a.filter((_, k) => k !== i);

export default function TaskForm({ task: t, onChange, uid }) {
  const up = (p) => onChange({ ...t, ...p });
  const Rm = ({ on, n, label }) => <button type="button" className="btn btn-sm btn-ghost" disabled={n <= 1} aria-label={`Törlés: ${label}`} onClick={on}>✕</button>;
  const Add = ({ on, children, n = 0 }) => <button type="button" className="btn btn-sm" disabled={n >= 20} onClick={on}>＋ {children}</button>;
  let body;
  if (t.type === 'choice' || t.type === 'multi') {
    const multi = t.type === 'multi';
    body = <>
      <p className="small muted">{multi ? 'Pipáld ki az összes helyes választ.' : 'Jelöld meg a helyes választ.'} A játék összekeveri a válaszokat.</p>
      {t.options.map((o, i) => (
        <div key={i} className="ms-row">
          <input type={multi ? 'checkbox' : 'radio'} name={`ok-${uid}`} checked={multi ? t.answers.includes(i) : t.answer === i} aria-label={`${i + 1}. válasz helyes`}
            onChange={() => up(multi ? { answers: t.answers.includes(i) ? t.answers.filter((x) => x !== i) : [...t.answers, i] } : { answer: i })} />
          <input className="input" value={o} aria-label={`${i + 1}. válasz`} placeholder={`${i + 1}. válasz`} onChange={(e) => up({ options: set(t.options, i, e.target.value) })} />
          <Rm n={t.options.length} label={`${i + 1}. válasz`} on={() => up({ options: del(t.options, i), ...(multi ? { answers: t.answers.filter((x) => x !== i).map((x) => (x > i ? x - 1 : x)) } : { answer: t.answer === i ? -1 : t.answer > i ? t.answer - 1 : t.answer }) })} />
        </div>))}
      <Add n={t.options.length} on={() => up({ options: [...t.options, ''] })}>Válasz</Add>
    </>;
  } else if (t.type === 'match') {
    body = <>
      <p className="small muted">A jobb oldali szövegeket a játék összekeveri.</p>
      {t.pairs.map((p, i) => (
        <div key={i} className="ms-row two">
          <input className="input" value={p[0]} aria-label={`${i + 1}. pár, bal oldal`} placeholder="Fogalom, név, évszám" onChange={(e) => up({ pairs: set(t.pairs, i, [e.target.value, p[1]]) })} />
          <input className="input" value={p[1]} aria-label={`${i + 1}. pár, jobb oldal`} placeholder="A hozzá tartozó szöveg" onChange={(e) => up({ pairs: set(t.pairs, i, [p[0], e.target.value]) })} />
          <Rm n={t.pairs.length} label={`${i + 1}. pár`} on={() => up({ pairs: del(t.pairs, i) })} />
        </div>))}
      <Add n={t.pairs.length} on={() => up({ pairs: [...t.pairs, ['', '']] })}>Pár</Add>
    </>;
  } else if (t.type === 'sort') {
    body = <>
      <p className="small"><b>Csoportok</b></p>
      {t.groups.map((g, i) => (
        <div key={i} className="ms-row"><input className="input" value={g} aria-label={`${i + 1}. csoport neve`} placeholder={`${i + 1}. csoport neve`} onChange={(e) => up({ groups: set(t.groups, i, e.target.value) })} />
          <Rm n={t.groups.length - 1} label={`${i + 1}. csoport`} on={() => up({ groups: del(t.groups, i), items: t.items.map((x) => ({ ...x, g: x.g === i ? -1 : x.g > i ? x.g - 1 : x.g })) })} /></div>))}
      {t.groups.length < 5 && <Add on={() => up({ groups: [...t.groups, ''] })}>Csoport</Add>}
      <p className="small mt-s"><b>Kártyák</b></p>
      {t.items.map((x, i) => (
        <div key={i} className="ms-row"><input className="input" value={x.s} aria-label={`${i + 1}. kártya`} placeholder="Kártya szövege" onChange={(e) => up({ items: set(t.items, i, { ...x, s: e.target.value }) })} />
          <select className="input" value={x.g} aria-label={`${i + 1}. kártya csoportja`} onChange={(e) => up({ items: set(t.items, i, { ...x, g: Number(e.target.value) }) })}><option value={-1}>– csoport –</option>{t.groups.map((g, k) => <option key={k} value={k}>{g || `${k + 1}. csoport`}</option>)}</select>
          <Rm n={t.items.length} label={`${i + 1}. kártya`} on={() => up({ items: del(t.items, i) })} /></div>))}
      <Add n={t.items.length} on={() => up({ items: [...t.items, { s: '', g: 0 }] })}>Kártya</Add>
    </>;
  } else if (t.type === 'truefalse') {
    body = <>
      {t.items.map((x, i) => (
        <div key={i} className="ms-row"><input className="input" value={x.s} aria-label={`${i + 1}. állítás`} placeholder="Állítás" onChange={(e) => up({ items: set(t.items, i, { ...x, s: e.target.value }) })} />
          <select className="input" value={x.t ? 'i' : 'h'} aria-label={`${i + 1}. állítás értéke`} onChange={(e) => up({ items: set(t.items, i, { ...x, t: e.target.value === 'i' }) })}><option value="i">Igaz</option><option value="h">Hamis</option></select>
          <Rm n={t.items.length} label={`${i + 1}. állítás`} on={() => up({ items: del(t.items, i) })} /></div>))}
      <Add n={t.items.length} on={() => up({ items: [...t.items, { s: '', t: true }] })}>Állítás</Add>
    </>;
  } else {
    const k = t.type === 'code' ? 'answers' : 'items';
    const word = t.type === 'code' ? 'elfogadott válasz' : t.type === 'order' ? 'elem' : 'szövegdarab';
    body = <>
      <p className="small muted">{t.type === 'code' ? 'A kis- és nagybetű, az ékezet és az írásjel nem számít.' : 'A HELYES sorrendben írd be, a játék összekeveri.'}</p>
      {t[k].map((x, i) => (
        <div key={i} className="ms-row"><input className="input" value={x} aria-label={`${i + 1}. ${word}`} placeholder={`${i + 1}. ${word}`} onChange={(e) => up({ [k]: set(t[k], i, e.target.value) })} />
          <Rm n={t[k].length} label={`${i + 1}. ${word}`} on={() => up({ [k]: del(t[k], i) })} /></div>))}
      <Add n={t[k].length} on={() => up({ [k]: [...t[k], ''] })}>{word[0].toUpperCase() + word.slice(1)}</Add>
    </>;
  }
  const change = (type) => {
    const filled = JSON.stringify(EMPTY[t.type]()) !== JSON.stringify(Object.fromEntries(Object.entries(t).filter(([q]) => q !== 'type' && q !== 'prompt')));
    if (!filled || confirm('Típusváltáskor a megadott válaszok törlődnek. Folytatod?')) onChange({ type, prompt: t.prompt, ...EMPTY[type]() });
  };
  return (
    <div className="ms-form">
      <label className="field-label" htmlFor={`ty-${uid}`}>Feladattípus</label>
      <select id={`ty-${uid}`} className="input" value={t.type} onChange={(e) => change(e.target.value)}>{TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      <label className="field-label" htmlFor={`pr-${uid}`}>Feladat szövege</label>
      <textarea id={`pr-${uid}`} className="input" rows={3} value={t.prompt} onChange={(e) => up({ prompt: e.target.value })} />
      {body}
    </div>
  );
}
