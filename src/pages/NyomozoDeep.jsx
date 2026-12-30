// Nagy ügyek: korlátozott forráskérés, forráskritika, versengő feltevések, ellentmondás feloldása, megindokolt ítélet a bizonyosság fokával.
import TudasProba from '../games/TudasProba.jsx';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { NEAR, SURE } from '../nyomozas/deep.js';
import { cleanDeepCase, evReady, gradeEv, judgeDeep } from '../nyomozas/rules.js';
import { useSaved, Step } from './Nyomozas.jsx';
import { MenetVege, useMenetCtx } from '../games/Menet.jsx';
import { szovegBej } from '../games/tudas.js';
import './mely.css';

const FIT = [[-1, 'Gyengíti'], [0, 'Nem dönt'], [1, 'Erősíti']]; const fitName = (f) => FIT.find(([v]) => v === f)[1].toLowerCase();
export default function NyomozoDeep({ c }) {
  const [s, put, finish, reset] = useSaved(`nagyugy-${c.id}`, cleanDeepCase, c);
  const menet = useMenetCtx();
  const [cur, setCur] = useState(null); const [res, setRes] = useState(null); const [extra, setExtra] = useState(false);
  const head = useRef(null); const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus(); }, [cur, s.stage]);
  const limit = Math.max(c.budget, s.open.length) + (extra ? 1 : 0); const left = limit - s.open.length;
  const rated = s.open.filter((id) => s.rate[id]?.done);
  const ask = (id) => { if (!s.open.includes(id)) put({ open: [...s.open, id], rate: { ...s.rate, [id]: { near: null, fit: c.hyps.map(() => null), done: false } } }); setExtra(false); setCur(id); };
  const e = c.ev.find((x) => x.id === cur); const a = e && s.rate[cur];
  const upd = (p) => put({ rate: { ...s.rate, [cur]: { ...a, ...p } } });
  const good = e && a?.done ? gradeEv(e, a) : null;
  const sum = (k) => rated.reduce((t, id) => t + s.rate[id].fit[k], 0);
  const judge = () => { const r = judgeDeep(c, s); setRes(r); put({ tries: s.tries + 1, ...(r.ok ? { stage: 3 } : {}) }); };
  const end = () => (c.sensitive ? put({ done: true }) : finish({}));
  const files = (open) => (
    <div className="ml-files">{c.ev.map((x) => { const o = s.open.includes(x.id); const d = s.rate[x.id]?.done;
      return <button key={x.id} type="button" className={`ml-file${o ? ' on' : ''}`} disabled={!o && (left <= 0 || !open)} onClick={() => ask(x.id)}><b><span aria-hidden="true">{x.icon}</span> {x.t}</b><small>{x.src}</small><em>{d ? '✓ Értékelve' : o ? 'Kikérve, értékeld!' : 'Kikérem'}</em></button>; })}</div>
  );
  return (
    <div className="container page ny ml">
      <p className="small"><Link to="/nyomozo">← Ügyek</Link></p>
      <h1>{c.icon} {c.title}</h1><p className="muted">{c.era}</p><p className="lead">{c.q}</p><p>{c.intro}</p>
      <section className="panel"><h2>Feltevések</h2><ol>{c.hyps.map((h, k) => <li key={h}>{h}{rated.length > 0 && <span className="small muted"> · eddigi mérleged: {sum(k) > 0 ? `+${sum(k)}` : sum(k) < 0 ? `−${-sum(k)}` : '0'}</span>}</li>)}</ol>
        <p className="small muted">A mérleg csak a te ítéleteidet adja össze. Egy erős forrás többet érhet három gyengénél!</p></section>
      {!e && s.stage === 0 && <section className="panel mt"><h2 ref={head} tabIndex={-1}>1. Kérj ki forrásokat!</h2><p>{c.budget} forrásra van időd a nyolcból, ezért válogass: ki írta, mikor, mit tudhatott? Még kikérhető: <b>{left}</b>.</p>{files(true)}
        <button type="button" className="btn btn-primary mt" disabled={rated.length < Math.min(c.budget, limit) || rated.length < s.open.length} onClick={() => put({ stage: 1 })}>Tovább az ellentmondásokhoz</button></section>}
      {e && (
        <section className="panel mt"><button type="button" className="btn" onClick={() => setCur(null)}>← Vissza {s.stage === 2 ? 'az ítélethez' : 'a forrásokhoz'}</button>
          <h2 ref={head} tabIndex={-1} className="mt">{e.icon} {e.t}</h2><p className="muted">{e.src}</p><p className="ml-big">{e.x}</p>
          <h3>Milyen közel állt az eseményhez?</h3>
          <div className="sz-opts">{NEAR.map((t, k) => <button key={t} type="button" disabled={a.done} className={`sz-opt${a.near === k ? ' on' : ''}`} aria-pressed={a.near === k} onClick={() => upd({ near: k })}>{a.near === k ? '◉' : '○'} {t}</button>)}</div>
          <h3>Mit tesz az egyes feltevésekkel?</h3>
          {c.hyps.map((h, k) => <div key={h} className="ml-hyp"><span>{h}</span><span className="ml-seg" role="group" aria-label={h}>{FIT.map(([f, t]) => <button key={f} type="button" disabled={a.done} className={a.fit[k] === f ? 'on' : ''} aria-pressed={a.fit[k] === f} onClick={() => upd({ fit: a.fit.map((x, j) => (j === k ? f : x)) })}>{t}</button>)}</span></div>)}
          {!a.done && <button type="button" className="btn btn-primary mt" disabled={!evReady(e, a)} onClick={() => { menet.valasz(a.near === e.near, szovegBej('nyomozo', `${e.t} (${e.src}) Milyen közel állt az eseményhez?`, NEAR, NEAR[e.near], NEAR[a.near], e.w), 'jatek', 'forras'); upd({ done: true }); }}>Ez az ítéletem</button>}
          <div role="status">{good && <div className={`feedback mt ${good.near && good.fit.every(Boolean) ? 'ok' : ''}`}>
            <p><b>A nyomozótársad véleménye:</b> {e.w}</p>
            {!good.near && <p>Közelség: ő ezt írná: <b>{NEAR[e.near].toLowerCase()}</b>.</p>}
            {good.fit.map((ok, k) => (ok ? null : <p key={k}>„{c.hyps[k]}” Szerinte ez a forrás ezt <b>{fitName(e.fit[k])}</b>, te mást jelöltél. Érvelj magadban: melyikőtöknek van igaza?</p>))}
            {good.near && good.fit.every(Boolean) && <p>Mindenben egyetértetek.</p>}</div>}</div>
        </section>
      )}
      {!e && s.stage === 1 && <Step key="mid" title={`2. ${c.mid.title}`} note={c.mid.note} task={() => ({ ...c.mid.task, prompt: c.mid.task.type === 'order' ? 'Az elsőtől az utolsó láncszemig:' : 'Válogasd szét!' })} onDone={() => put({ stage: 2 })} />}
      {!e && s.stage === 2 && (
        <section className="panel mt"><h2 ref={head} tabIndex={-1}>3. Ítélet</h2>
          <h3>Melyik feltevést fogadod el?</h3><div className="sz-opts">{c.hyps.map((h, k) => <button key={h} type="button" className={`sz-opt${s.h === k ? ' on' : ''}`} aria-pressed={s.h === k} onClick={() => { put({ h: k }); setRes(null); }}>{s.h === k ? '◉' : '○'} {h}</button>)}</div>
          <h3>Mennyire vagy biztos benne?</h3><div className="sz-opts">{SURE.map(([k, t]) => <button key={k} type="button" className={`sz-opt${s.sure === k ? ' on' : ''}`} aria-pressed={s.sure === k} onClick={() => { put({ sure: k }); setRes(null); }}>{s.sure === k ? '◉' : '○'} {t}</button>)}</div>
          <h3>Melyik két forrás támasztja alá a legerősebben?</h3><div className="sz-opts">{c.ev.filter((x) => s.open.includes(x.id)).map((x) => { const on = s.strong.includes(x.id); return <button key={x.id} type="button" className={`sz-opt${on ? ' on' : ''}`} aria-pressed={on} disabled={!on && s.strong.length === 2} onClick={() => { put({ strong: on ? s.strong.filter((i) => i !== x.id) : [...s.strong, x.id] }); setRes(null); }}>{on ? '☑' : '☐'} {x.t}</button>; })}</div>
          <button type="button" className="btn btn-primary mt" disabled={s.h == null || !s.sure || s.strong.length !== 2} onClick={judge}>Kihirdetem az ítéletet</button>
          <div role="status">{res && !res.ok && <div className="feedback bad mt">
            {!res.h && <p><b>A feltevésről:</b> {c.verdict.no[s.h]}</p>}
            {res.h && !res.sure && <p><b>A bizonyosságról:</b> {s.sure === 'biztos' ? 'Ezzel többet állítasz, mint amennyit a források elbírnak. Gondold át, mi hiányzik!' : 'Óvatos vagy, de a források egyik irányba mégis erősebben mutatnak.'}</p>}
            {!res.strong && <p><b>A bizonyítékokról:</b> van a kettő között olyan, amely nem közvetlenül vagy nem megbízhatóan támasztja alá ezt a feltevést. Nézd meg, ki írta és mikor!</p>}
            {res.miss.length > 0 && <p><b>Hiányzik:</b> nem láttál minden fontos forrást. <button type="button" className="btn" onClick={() => { setExtra(true); ask(res.miss[0]); setRes(null); }}>Kikérem: {c.ev.find((x) => x.id === res.miss[0]).t}</button></p>}
          </div>}</div>
          <details className="mt"><summary>Kikért források újraolvasása</summary>{files(false)}</details>
        </section>
      )}
      {!e && s.stage === 3 && (
        <section className="panel mt"><h2 ref={head} tabIndex={-1}>4. Lezárt ügy</h2><div className="feedback ok"><b>Megalapozott ítélet.</b> {c.verdict.sureWhy}</div><p>{c.end}</p>
          <label htmlFor="nd-w"><b>Írd meg a jelentést 2–3 mondatban!</b> Mit állítasz, mire alapozod, és mi maradt bizonytalan?</label>
          <textarea id="nd-w" rows={4} maxLength={1500} value={s.words} onChange={(x) => put({ words: x.target.value })} />
          {!s.done ? <button type="button" className="btn btn-primary" disabled={s.words.trim().length < 40} onClick={end}>Jelentés lezárása</button> : <p role="status"><b>✓ Az ügyet lezártad.</b></p>}
          <details className="mt"><summary>Ezeket a forrásokat nem láttad</summary>{c.ev.filter((x) => !s.open.includes(x.id)).map((x) => <p key={x.id}><b>{x.icon} {x.t}</b> ({x.src}) {x.x} <i>{x.w}</i></p>)}</details>
          <div className="row gap wrap mt"><Link className="btn" to="/nyomozo">Másik ügy</Link><button type="button" className="btn" onClick={() => { reset(); setRes(null); }}>↻ Újranyitom, más forrásokkal</button></div></section>
      )}
      {s.done && <MenetVege menet={menet} />}
      {s.done && !c.sensitive && <TudasProba kor={c.era} />}
      <p className="small muted mt">A forrásszövegek rövid, mai nyelvű összefoglalók, nem szó szerinti idézetek.</p>
    </div>
  );
}
