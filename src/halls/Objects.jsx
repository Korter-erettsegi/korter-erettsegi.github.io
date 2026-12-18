// Korszakok csarnokai – tárgyvizsgálat, tárgykereső és kurátori feladat a 13 terem kattintható tárgyaihoz.
// Érzékeny termekben csak a tárgyilagos vizsgálat érhető el: nincs kereső, kurátori feladat vagy eredményjelzés.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { TaskView } from '../escape/Player.jsx';
import { checkTask, ready } from '../escape/check.js';
import { loadObjects, readProg, addProg, makeClue, curatorTask } from './objects.js';
import { LEVEL_NAME } from './data.js';

export function useObjects(room) {
  const { student } = useAuth();
  const who = student?.memberId || 'vendeg';
  const [all, setAll] = useState(null);
  const [prog, setProg] = useState(() => readProg(who));
  const [clue, setClue] = useState(null); // { …nyom, miss, note }
  useEffect(() => { loadObjects().then(setAll).catch(() => setAll(null)); }, []);
  useEffect(() => { setProg(readProg(who)); }, [who]);
  useEffect(() => { setClue(null); }, [room?.id]);
  const cards = (room && all?.rooms?.[room.id]) || null;
  const add = (k, list) => setProg(addProg(who, k, list));
  return {
    cards, prog, clue, add,
    newClue: () => setClue({ ...makeClue(room, cards, prog.found), miss: 0 }),
    stopClue: () => setClue(null),
    // a teremkép kattintása: keresés közben a nyomra válaszol
    onSpot: (h) => {
      if (clue && !clue.done) {
        if (h.id === clue.spot) { add('found', [clue.id]); setClue({ ...clue, done: true }); }
        else { setClue({ ...clue, miss: clue.miss + 1, last: h.name }); return false; }
      }
      if (cards?.[h.id]) add('seen', cards[h.id].map((c) => c.id));
      return true;
    },
  };
}

export default function ObjectPanel({ room, ob, hot, onPick, toList }) {
  const [task, setTask] = useState(null); const [ans, setAns] = useState({}); const [res, setRes] = useState(null);
  useEffect(() => { setTask(null); }, [room.id]);
  const { cards, prog, clue } = ob;
  const flat = useMemo(() => Object.values(cards || {}).flat(), [cards]);
  if (!cards) return null;
  const spot = room.hotspots.find((h) => h.id === hot);
  const seen = flat.filter((c) => prog.seen.includes(c.id));
  const found = flat.filter((c) => prog.found.includes(c.id)).length;
  const open = clue && !clue.done;
  const startTask = () => { setTask(curatorTask(seen)); setAns({}); setRes(null); };
  const check = () => { const r = checkTask(task, ans); setRes(r); if (r.ok) ob.add('curated', [room.id]); };
  return (
    <section className="hl-sec hl-obj" aria-label="Tárgyak a teremben">
      <div className="hl-spots" role="group" aria-label="A terem tárgyai">
        {room.hotspots.map((h) => {
          const all = (cards[h.id] || []).every((c) => prog.seen.includes(c.id));
          return <button key={h.id} type="button" className={`study-chip${hot === h.id ? ' active' : ''}`} aria-pressed={hot === h.id} onClick={() => onPick(h)}>{all && !room.sensitive ? '✓ ' : ''}{h.name}</button>;
        })}
      </div>

      {spot && !open && (
        <div className="panel hl-insp">
          <h2>{spot.name}</h2>
          <div className="hl-insp-cards">
            {(cards[spot.id] || []).map((c) => (
              <article key={c.id}>
                <small className="muted">{c.type} · {LEVEL_NAME[c.level]}</small>
                <h3>{c.t}</h3><p>{c.x}</p><p className="small"><b>Miért fontos?</b> {c.m}</p>
              </article>
            ))}
          </div>
          <button type="button" className="btn btn-sm" onClick={toList}>Kapcsolódó rekordok a gyűjteményben ↓</button>
          {room.sensitive && <p className="small muted">A téma az <Link to="/csarnokok/emlekezet">emlékezeti szárnyban</Link> is megtalálható.</p>}
        </div>
      )}

      {!room.sensitive && (
        <div className="hl-quests">
          <div className="panel">
            <h3>🔎 Tárgykereső</h3>
            <div role="status">
              {!clue && <p className="small">Kapsz egy leírást. Keresd meg a képen azt a tárgyat, amelyikhez tartozik!</p>}
              {clue && <blockquote>{clue.text}</blockquote>}
              {open && clue.miss > 0 && <p className="small">Nem ez az: {clue.last}. {clue.miss >= 2 ? <>Segítség: a kártya címe <b>{clue.title}</b>.</> : 'Keresd meg a leírás kulcsszavait, és gondold végig, melyik tárgy őrizheti ezt a témát!'}</p>}
              {open && clue.miss >= 4 && <p className="small">A keresett tárgy: <b>{clue.spotName}</b>. Kattints rá!</p>}
              {clue?.done && <p className="small"><b>Megtaláltad!</b> {clue.spotName} – {clue.title}.</p>}
            </div>
            <div className="row gap wrap">
              {!open && <button type="button" className="btn btn-sm btn-primary" onClick={ob.newClue}>{clue ? 'Következő nyom' : 'Kérek egy nyomot'}</button>}
              {open && <button type="button" className="btn btn-sm" onClick={ob.stopClue}>Keresés vége</button>}
            </div>
            <p className="small muted">Megtalált nyomok: {found}/{flat.filter((c) => !c.nofind).length}</p>
          </div>
          <div className="panel">
            <h3>🗂️ Kurátori feladat{prog.curated.includes(room.id) ? ' ✓' : ''}</h3>
            {!task && <p className="small">{seen.length < 3 ? `Vizsgálj meg legalább három kártyát a teremben (eddig ${seen.length})! Utána te rendezed a kiállítás feliratait.` : `${seen.length} megvizsgált kártyából állítsd össze a kiállítás feliratait!`}</p>}
            {task && (
              <div className="hl-cur">
                <p><b>{task.prompt}</b></p>
                <TaskView task={task} ans={ans} setAns={(v) => { setAns(v); setRes(null); }} solved={!!res?.ok} clues={[]} />
                <p role="status" className="small">{res && (res.ok ? <b>Kész a kiállítás: minden felirat a helyén van.</b> : `${res.bad} felirat nincs a helyén. Javíthatod!`)}</p>
              </div>
            )}
            <div className="row gap wrap">
              {task && !res?.ok && <button type="button" className="btn btn-sm btn-primary" disabled={!ready(task, ans)} onClick={check}>Ellenőrzés</button>}
              {(!task || res?.ok) && <button type="button" className="btn btn-sm btn-primary" disabled={seen.length < 3} onClick={startTask}>{task ? 'Új kiállítás' : 'Kiállítás rendezése'}</button>}
            </div>
            <p className="small muted">Megvizsgált kártyák: {seen.length}/{flat.length}</p>
          </div>
        </div>
      )}
      {!room.sensitive && seen.length > 0 && (
        <details className="hl-katalogus"><summary>A te tárgykatalógusod ({seen.length}/{flat.length})</summary>
          {seen.map((c) => <p key={c.id} className="small"><b>{c.t}</b> – {c.x}</p>)}
        </details>
      )}
    </section>
  );
}
