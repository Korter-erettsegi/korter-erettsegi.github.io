// Birodalom 4.3 – elnevezés és esszék tanári értékelése
import { useState } from 'react';
import { useDialog } from '../escape/Player.jsx';
import { toast } from '../hero.jsx';
import { rpc } from './api.js';

export function Ablak({ title, onClose, children }) {
  const ref = useDialog(title, onClose);
  return <div className="sz-modal-back" onClick={(e) => e.target === e.currentTarget && onClose()}><div ref={ref} tabIndex={-1} className="sz-modal bv" role="dialog" aria-modal="true" aria-label={title}><div className="row space center-v"><h2>{title}</h2><button type="button" className="btn btn-sm" aria-label="Bezárás" onClick={onClose}>✕</button></div>{children}</div></div>;
}
export function Nevek({ me, adm, busy, szoveg, mas }) {
  const [o, setO] = useState(null);
  const ment = async (e) => { e.preventDefault(); const p = { empire: o.empire }; if (o.town.trim() !== me.town) p.town = o.town; if (mas) p.id = me.id; if (await adm('name', p)) { setO(null); toast('Az új név a térképen is látszik.', 'ok'); } };
  return <><button type="button" className={szoveg || mas ? 'btn btn-sm' : 'bv-toll'} aria-label="Település és birodalom elnevezése" title="Elnevezés" onClick={() => setO({ town: me.town, empire: me.empire || '' })}>✏️{szoveg ? ` ${szoveg}` : mas ? ' Név javítása' : ''}</button>
    {o && <Ablak title="Elnevezés" onClose={() => setO(null)}><form className="bv-form egy" onSubmit={ment}><label>A település neve<input className="input" value={o.town} maxLength={24} minLength={2} required onChange={(e) => setO({ ...o, town: e.target.value })} /></label><label>A birodalom neve<input className="input" value={o.empire} maxLength={24} placeholder="például: Nyíri Királyság" onChange={(e) => setO({ ...o, empire: e.target.value })} /></label><p className="small muted">Betű, szám, szóköz és kötőjel lehet benne. Az egész osztály látja; nem odaillő nevet a tanár átírhat.</p><button type="submit" className="btn btn-primary" disabled={busy}>Mentés</button></form></Ablak>}</>;
}
export function Esszek({ st, tok, id, adm, busy }) {
  const [l, setL] = useState(null); const [jegyz, setJ] = useState({}); if (st.wait == null || (!st.teacher && !st.towns.some((t) => t.teacher && t.id === st.me?.id))) return null;
  const tolt = async () => { try { setL(await rpc('bv_essays', tok, { p_world: id })); } catch (e) { toast(e.message, 'bad'); } };
  const ert = async (e, ok) => { if (await adm('essay', { id: e.id, ok, note: jegyz[e.id] || '' })) tolt(); };
  return <><button type="button" className={`btn btn-sm${st.wait ? ' btn-primary' : ''}`} onClick={tolt}>✍️ Esszék{st.wait ? ` (${st.wait})` : ''}</button>
    {l && <Ablak title="Beadott esszék" onClose={() => setL(null)}>{!l.length && <p>Még nem adtak be esszét.</p>}{l.map((e) => <article key={e.id} className="bv-essze"><h3>{e.title} <small>– {e.name}</small></h3><details open={e.state === 'pending'}><summary>Szöveg</summary><p className="bv-szoveg">{e.body}</p></details>{e.state === 'pending' ? <><label>Visszajelzés<textarea className="input" rows={2} maxLength={600} value={jegyz[e.id] || ''} onChange={(x) => setJ({ ...jegyz, [e.id]: x.target.value })} /></label><div className="row gap wrap"><button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => ert(e, true)}>Elfogadom (+18 🪙 +6 🔬)</button><button type="button" className="btn btn-sm" disabled={busy} onClick={() => ert(e, false)}>Javításra visszaadom</button></div></> : <p className="small muted">{e.state === 'accepted' ? `Elfogadva${e.paid ? '' : ', jutalom nélkül (a játék már lezárult)'}` : 'Visszaadva'}{e.note ? ` · ${e.note}` : ''}</p>}</article>)}</Ablak>}</>;
}
