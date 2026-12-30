// A lecke „Döntések és fogalmak” füle: a leckéhez tartozó szimuláció, a leckében előforduló fogalmak és a korszak helye a nagy ívben.
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DEEP, CLASSIC_LESSONS } from '../dontes/deep.js';
import { SCENARIOS } from '../dontes/data.js';
import { lessonKey } from '../dontes/deepRules.js';
import { CONCEPTS, inText } from '../fogalmak/data.js';
import { epochOf } from '../folyamatok/data.js';
import './mely.css';

export default function LeckeDontes({ mid, idx, notes, meta }) {
  const key = lessonKey(mid, idx);
  const sims = [...DEEP.filter((d) => d.lessons.includes(key)).map((d) => ({ ...d, lead: d.goal })), ...SCENARIOS.filter((x) => CLASSIC_LESSONS[x.id]?.includes(key)).map((x) => ({ ...x, lead: x.role }))];
  const text = useMemo(() => `${meta?.title || ''} ${(notes?.rows || []).map((r) => `${r.cue} ${(r.notes || []).join(' ')}`).join(' ')} ${notes?.summary || ''}`, [notes, meta?.title]);
  const found = useMemo(() => inText(text, meta?.to ?? meta?.from ?? undefined).slice(0, 8), [text, meta?.to, meta?.from]); const ep = epochOf(meta?.from, meta?.to);
  return (
    <div className="ml">
      <h2>🏛️ Döntési helyzet</h2>
      {sims.length ? <div className="ml-cards">{sims.map((x) => <Link key={x.id} className="ml-card" to={`/dontes/${x.id}`}><b>{x.icon} {x.title}</b><span>{x.lead}</span><em>Öt döntés →</em></Link>)}</div>
        : <p>Ehhez a leckéhez még nem készült szimuláció. <Link to="/dontes">Az elkészült helyzetek</Link></p>}
      <h2>💡 A lecke fogalmai</h2>
      {found.length ? <div className="ml-cards">{found.map((c) => <Link key={c.id} className="ml-card" to={`/fogalomfejto/${c.id}`}><b>{c.t}</b><span>{c.s}</span></Link>)}</div> : <p>Ebben a leckében nem találtam feldolgozott fogalmat. <Link to="/fogalomfejto">Az összes fogalom ({CONCEPTS.length})</Link></p>}
      {ep && <><h2>🕰️ Hol tartunk a nagy ívben?</h2><p><b>{ep.t}</b> ({ep.y}). Mi történt ugyanekkor másutt, és mi változott az előző korhoz képest?</p><Link className="btn" to={`/folyamatok?nezet=korszak&kor=${ep.id}`}>Megnézem a korszakot egyben</Link></>}
    </div>
  );
}
