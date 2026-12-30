// Történelmi nyomozó (/nyomozo) és Régészeti feltárás (/feltaras): forráskritika – mit bizonyít egy nyom, és mit nem.
import TudasProba from '../games/TudasProba.jsx';
import { useMemo, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { MenetKeret, MenetVege, useMenetCtx } from '../games/Menet.jsx';
import { feladatBej, szovegBej } from '../games/tudas.js';
import { useAuth } from '../App.jsx';
import { useHero } from '../hero.jsx';
import { shuffle } from '../data.js';
import { TaskView } from '../escape/Player.jsx';
import { checkTask, ready } from '../escape/check.js';
import { claimAward } from '../escape/save.js';
import { CASES, SITES } from '../nyomozas/data.js';
import { DEEP_CASES } from '../nyomozas/deep.js';
import NyomozoDeep from './NyomozoDeep.jsx';
import { cleanDeepCase, judge, cleanCase, cleanSite, layerTask, sortTask, load, store } from '../nyomozas/rules.js';
import './nyomozas.css';

// állapot diákonként, automatikus mentéssel + egyszeri jutalom a befejezésért
export function useSaved(id, clean, def) {
  const { student } = useAuth(); const hero = useHero();
  const who = student?.memberId || 'vendeg';
  const [s, setS] = useState(() => clean(load(who, id), def));
  const put = (p) => { const n = { ...s, ...p }; setS(n); store(who, id, n); };
  const finish = (p) => { put({ ...p, done: true }); if (claimAward({ id }, who, 'kesz')) hero?.answer?.(true, 'jatek', 'forras', 3); };
  const reset = () => { const n = clean(null, def); setS(n); store(who, id, n); };
  return [s, put, finish, reset];
}
// egykoppintásos indítás: az első még be nem fejezett rövid pálya nyílik meg, ha mind kész, akkor egy véletlen
export function GyorsPalya({ items, base, kesz }) {
  const { student } = useAuth(); const who = student?.memberId || 'vendeg';
  const [x] = useState(() => items.find((y) => !kesz(who, y)) || shuffle(items)[0]);
  return <Navigate to={`${base}/${x.id}`} replace />;
}
export function List({ title, lead, items, base, prefix, clean, foot }) {
  const { student } = useAuth(); const who = student?.memberId || 'vendeg';
  return (
    <div className="container page ny">
      <h1>{title}</h1><p className="lead">{lead}</p>
      <div className="ny-list">{items.map((x) => { const s = clean(load(who, (typeof prefix === 'function' ? prefix(x) : prefix) + x.id), x); const begun = s.done || s.read?.length || s.open?.length;
        return <Link key={x.id} to={`${base}/${x.id}`} className="ny-item"><small>{x.era}</small><b>{x.title}</b><span>{x.claim || x.intro}</span><em>{s.done ? '✓ Megoldva, újranyitható' : begun ? 'Folytatás' : 'Kezdés'} →</em></Link>; })}</div>
      <p className="small muted">{foot || 'Oktatási célra összeállított anyag: a nyomok összefoglalók, a lelőhelyek kitaláltak.'}</p>
    </div>
  );
}

// ---------- Nyomozó ----------
export function Nyomozo() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const deep = DEEP_CASES.find((x) => x.id === id); if (deep) return <MenetKeret jatek="nyomozo" key={deep.id}><NyomozoDeep c={deep} /></MenetKeret>;
  const c = CASES.find((x) => x.id === id);
  if (!c && sp.get('gyors') === '1') return <GyorsPalya items={CASES} base="/nyomozo" kesz={(w, x) => cleanCase(load(w, `nyomozo-${x.id}`), x).done} />;
  if (!c) return <List title="🔎 Történelmi nyomozó" lead="Valódi, máig vitatott ügyek. Te döntöd el, melyik forrást kéred ki, mennyit ér, melyik feltevést erősíti, és mennyire lehetsz biztos az ítéletben. A rövid ügyek bemelegítésre valók." foot="A források rövid összefoglalók. Az ítéletnél nem az számít, melyik történet izgalmasabb, hanem hogy mit bírnak el a bizonyítékok." items={[...DEEP_CASES.map((x) => ({ ...x, deep: true, era: `${x.era} · nagy ügy`, claim: x.q })), ...CASES.map((x) => ({ ...x, era: `${x.era} · rövid ügy` }))]} base="/nyomozo" prefix={(x) => (x.deep ? 'nagyugy-' : 'nyomozo-')} clean={(v, x) => (x.deep ? cleanDeepCase : cleanCase)(v, x)} />;
  return <MenetKeret jatek="nyomozo" key={c.id}><Case c={c} /></MenetKeret>;
}
function Case({ c }) {
  const [s, put, finish, reset] = useSaved(`nyomozo-${c.id}`, cleanCase, c);
  const order = useMemo(() => shuffle(c.clues.map((_, i) => i)), [c]);
  const [msg, setMsg] = useState(''); const menet = useMenetCtx();
  const read = (i) => { if (!s.read.includes(i)) put({ read: [...s.read, i] }); };
  const pick = (i) => { setMsg(''); if (s.picked.includes(i)) put({ picked: s.picked.filter((x) => x !== i) }); else if (s.picked.length < 3) put({ picked: [...s.picked, i] }); else setMsg('Három nyomot választhatsz. Előbb vegyél vissza egyet!'); };
  const check = () => {
    const r = judge(c, s.picked); const tries = s.tries + 1;
    // az első ítélet mutatja meg, melyik nyom értékelése sikerült: ezek kerülnek a naplóba
    if (!s.tries) s.picked.forEach((i) => { const k = c.clues[i]; menet.valasz(Boolean(k.ok), szovegBej('nyomozo', `${c.claim} Alátámasztja ezt az állítást ez a nyom? ${k.t}: ${k.x}`, ['Alátámasztja', 'Nem bizonyítja'], k.ok ? 'Alátámasztja' : 'Nem bizonyítja', 'Alátámasztja', k.why), 'jatek', 'forras'); });
    if (r.ok) { setMsg(''); finish({ tries }); return; }
    put({ tries }); setMsg(`${r.good} jó nyom van a három között. Gondold át ezt: ${c.clues[r.wrong].t}. ${c.clues[r.wrong].why}`);
  };
  return (
    <div className="container page ny">
      <p className="small"><Link to="/nyomozo">← Ügyek</Link></p>
      <h1>{c.title}</h1><p className="muted">{c.era}</p>
      <section className="panel ny-claim"><small>A vizsgált állítás</small><p>{c.claim}</p><p className="small">{c.task}</p></section>
      <div className="ny-clues">
        {order.map((i) => { const k = c.clues[i]; const on = s.picked.includes(i); const seen = s.read.includes(i);
          return (
            <article key={i} className={`ny-clue${on ? ' on' : ''}${s.done && k.ok ? ' good' : ''}`}>
              <h2><span aria-hidden="true">{k.icon}</span> {k.t}</h2>
              {seen ? <p>{k.x}</p> : <button type="button" className="btn btn-sm" onClick={() => read(i)} aria-label={`Megvizsgálom: ${k.t}`}>Megvizsgálom</button>}
              {seen && !s.done && <button type="button" className={`btn btn-sm${on ? ' btn-primary' : ''}`} aria-pressed={on} aria-label={`Bizonyíték: ${k.t}`} onClick={() => pick(i)}>{on ? '✓ Bizonyíték' : 'Bizonyítéknak választom'}</button>}
              {s.done && <p className="small"><b>{k.ok ? 'Alátámasztja.' : 'Nem bizonyítja.'}</b> {k.why}</p>}
            </article>
          ); })}
      </div>
      <div role="status">{msg && <div className="feedback bad">{msg}</div>}
        {s.done && <div className="feedback ok"><b>Ügy lezárva, {s.tries}. próbálkozásra.</b><div className="mt-s">{c.end}</div></div>}</div>
      {s.done && <MenetVege menet={menet} />}
      {s.done && <TudasProba kor={c.era} />}
      <div className="row gap wrap mt">
        {!s.done && <button type="button" className="btn btn-primary" disabled={s.picked.length !== 3} onClick={check}>Bizonyítékok ellenőrzése ({s.picked.length}/3)</button>}
        {s.done && <Link className="btn btn-primary" to="/nyomozo">Másik ügy</Link>}
        {s.done && <button type="button" className="btn" onClick={reset}>↻ Újra</button>}
      </div>
    </div>
  );
}

// ---------- Feltárás ----------
export function Feltaras() {
  const { id } = useParams(); const [sp] = useSearchParams();
  const x = SITES.find((y) => y.id === id);
  if (!x && sp.get('gyors') === '1') return <GyorsPalya items={SITES} base="/feltaras" kesz={(w, y) => cleanSite(load(w, `feltaras-${y.id}`), y).done} />;
  if (!x) return <List title="⛏️ Régészeti feltárás" lead="Tisztítsd meg a szelvényeket, és döntsd el, mit bizonyít egy lelet, és mit csak sejthetünk. A végén rendezd a rétegeket és a forrásokat!" items={SITES} base="/feltaras" prefix="feltaras-" clean={cleanSite} />;
  return <MenetKeret jatek="feltaras" key={x.id}><Site x={x} /></MenetKeret>;
}
function Site({ x }) {
  const [s, put, finish, reset] = useSaved(`feltaras-${x.id}`, cleanSite, x);
  const [cur, setCur] = useState(null); const [bad, setBad] = useState(null); const menet = useMenetCtx();
  const n = x.finds.length; const f = cur != null ? x.finds[cur] : null;
  const opts = useMemo(() => (f ? shuffle([[f.ok, null], ...f.no]) : []), [f]);
  const dig = (i) => { setCur(i); setBad(null); if (!s.open.includes(i)) put({ open: [...s.open, i] }); };
  const answer = ([text, why]) => {
    if (!s.missed.includes(cur)) menet.valasz(!why, szovegBej('feltaras', `${f.t}: ${f.x} Melyik következtetést támasztja alá?`, opts.map((o) => o[0]), f.ok, text, why || f.ok), 'jatek', 'forras');
    if (why) { setBad({ text, why }); if (!s.missed.includes(cur)) put({ missed: [...s.missed, cur] }); return; }
    setBad(null); put({ solved: [...s.solved, cur], first: s.missed.includes(cur) ? s.first : [...s.first, cur] });
  };
  const solved = cur != null && s.solved.includes(cur);
  return (
    <div className="container page ny">
      <p className="small"><Link to="/feltaras">← Lelőhelyek</Link></p>
      <h1>{x.icon} {x.title}</h1><p className="muted">{x.era}</p><p>{x.intro}</p>
      <p className="small"><b>Értelmezett leletek: {s.solved.length}/{n}</b>{s.solved.length > 0 && ` · elsőre: ${s.first.length}`}</p>
      <div className="ny-dig" role="group" aria-label="A feltárás szelvényei">
        {x.finds.map((y, i) => { const o = s.open.includes(i); return <button key={y.t} type="button" className={`ny-sq${o ? ' open' : ''}${cur === i ? ' on' : ''}`} aria-pressed={cur === i} onClick={() => dig(i)}><span aria-hidden="true">{o ? y.icon : '⛏️'}</span>{o ? `${s.solved.includes(i) ? '✓ ' : ''}${y.t}` : `${i + 1}. szelvény`}</button>; })}
      </div>
      {f && (
        <section className="panel mt" aria-label={f.t}>
          <h2>{f.t}</h2><p>{f.x}</p>
          <p><b>{solved ? 'Amit a lelet alátámaszt:' : 'Melyik következtetést támasztja alá ez a lelet?'}</b></p>
          {solved ? <div className="feedback ok">{f.ok}</div> : <div className="sz-opts">{opts.map((o) => <button key={o[0]} type="button" className={`sz-opt${bad?.text === o[0] ? ' bad' : ''}`} onClick={() => answer(o)}>{o[0]}</button>)}</div>}
          <div role="status">{bad && <div className="feedback bad mt-s">{bad.why}</div>}</div>
          {solved && <details className="mt-s"><summary>Miért nem a másik kettő?</summary>{f.no.map(([t, w]) => <p key={t} className="small"><b>{t}</b> {w}</p>)}</details>}
        </section>
      )}
      {s.solved.length === n && !s.layers && <Step key="r" title="A rétegek sorrendje" note="Bolygatatlan lelőhelyen az alsó réteg a régebbi." task={layerTask(x)} onDone={() => put({ layers: true })} />}
      {s.layers && !s.done && <Step key="f" title="A források típusa" task={sortTask(x)} onDone={() => finish({})} />}
      {s.done && <div className="feedback ok mt" role="status"><b>A feltárás kész. Elsőre értelmezett leletek: {s.first.length}/{n}.</b><div className="mt-s">{x.end}</div></div>}
      {s.done && <MenetVege menet={menet} />}
      {s.done && <TudasProba kor={x.era} />}
      {s.done && <div className="row gap wrap mt"><Link className="btn btn-primary" to="/feltaras">Másik lelőhely</Link><button type="button" className="btn" onClick={() => { reset(); setCur(null); }}>↻ Újra</button></div>}
    </div>
  );
}
export function Step({ title, note, task: t0, onDone }) {
  const [task] = useState(t0); const [ans, setAns] = useState(null); const [bad, setBad] = useState(0); const [volt, setVolt] = useState(false); const menet = useMenetCtx();
  // az első próbálkozás számít a naplóban
  const check = () => { const r = checkTask(task, ans); if (!volt) { setVolt(true); menet?.valasz(r.ok, feladatBej(menet.jatek, task, '', title), 'jatek', 'forras'); } if (r.ok) onDone(); else setBad(r.bad); };
  return (
    <section className="panel mt">
      <h2>{title}</h2><p>{task.prompt}</p>{note && <p className="small muted">{note}</p>}
      <TaskView task={task} ans={ans} setAns={(v) => { setAns(v); setBad(0); }} solved={false} clues={[]} />
      <div role="status">{bad > 0 && <div className="feedback bad mt-s">{bad} elem nincs a helyén. Javíthatod!</div>}</div>
      <button type="button" className="btn btn-primary mt" disabled={!ready(task, ans)} onClick={check}>Ellenőrzés</button>
    </section>
  );
}
