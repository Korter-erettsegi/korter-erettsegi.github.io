// Birodalom 4.3 – elnevezés és esszék tanári értékelése
import { useEffect, useState } from 'react';
import { useDialog } from '../escape/Player.jsx';
import { toast } from '../hero.jsx';
import { BR, KIND, TARGY, ido, kerd, rpc, setTargy, targyOf, tipusok } from './api.js';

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

export const ICO = { fogalom: '💡', leiras: '📖', evszam: '📅', krono: '⏳', terkep: '🗺️' };
export function Kerdes({ q, a, wait, pick }) {
  return <><p className="small muted">{ICO[q.kind]} {KIND[q.kind]} · {BR[q.branch][0]} · {q.kp ? `+${q.gold} 🪙 +${q.kp} 🔬 +1 ⚡` : 'ezt már megoldottad: gyakorlás, jutalom nélkül'}</p><p className="bv-kerd">{q.q}</p>
    <div className="bv-val">{q.o.map((o, i) => <button key={o} type="button" disabled={!!a || wait} className={a ? (i === a.correct ? 'jo' : i === a.i ? 'rossz' : '') : ''} onClick={() => pick(i)}>{a && i === a.correct ? '✓ ' : a && i === a.i ? '✗ ' : ''}{o}</button>)}</div>
    <div role="status">{a && <div className={`feedback ${a.ok ? 'ok' : 'bad'}`}><b>{a.ok ? (a.cap ? 'Helyes! +1 ⚡ A mostani arany- és kutatási kereted már betelt.' : `Helyes!${a.gold || a.kp ? ` +${a.gold} 🪙 +${a.kp} 🔬 ${BR[a.branch][0]} +1 ⚡` : ''}`) : `A helyes válasz: ${a.answer}`}</b>{a.x && <p>{a.x}</p>}</div>}</div></>;
}
// Gyorsítás: egy új feladat helyes megoldása (⚡) és 8 arany kell hozzá. A szerver ellenőrzi mindkettőt.
export function Targyak({ s, v, on, disabled }) {
  if (TARGY[s.targy]) return <p className="small"><b>{TARGY[s.targy].join(' ')}</b> – ebben a játékban ebből jönnek a feladatok.</p>;
  return <div className="bv-targy" role="group" aria-label="Tantárgy">{Object.entries(TARGY).map(([k, [ic, t]]) => <button key={k} type="button" className={v === k ? 'on' : ''} aria-pressed={v === k} disabled={disabled} onClick={() => { setTargy(k); on(k); }}><span aria-hidden="true">{ic}</span> {t}</button>)}</div>;
}
export function Gyorsit({ q, n, br, cim, me, s, tok, id, act, busy, reload }) {
  const [o, setO] = useState(false); const [k, setK] = useState(null); const [a, setA] = useState(null); const [wait, setWait] = useState(false); const [tg, setTg] = useState(() => targyOf(s));
  const ker = async (t0 = tg) => { setWait(true); setA(null); setK(null); const f = tipusok(t0).sort(() => Math.random() - .5); let h; for (const t of f) { try { setK(await kerd(tok, id, br, t, t0)); h = null; break; } catch (e) { h = e; if (!/nincs több|Egy pillanat/.test(e.message)) break; if (/pillanat/.test(e.message)) await new Promise((r) => { setTimeout(r, 2100); }); } } if (h) { toast(h.message, 'bad'); setO(false); } setWait(false); };
  useEffect(() => { if (o && !me.spur && !k && !wait) ker(); }, [o]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = async (i) => { if (a || wait) return; setWait(true); try { const r = await rpc('bv_answer', tok, { p_world: id, p_choice: i }); setA({ ...r, i }); await reload(); } catch (e) { toast(e.message, 'bad'); setO(false); } finally { setWait(false); } };
  const zar = () => { setO(false); setK(null); setA(null); }; const mehet = me.spur > 0 && me.gold >= 8;
  return <><button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => setO(true)}>⏩ Gyorsítás: −{ido(n)}</button>
    {o && <Ablak title={`Gyorsítás: ${cim}`} onClose={zar}><p>Egy megoldott feladat ⚡ és 8 🪙: <b>{ido(n)}</b> időt nyersz. Most van: <b>{me.spur} ⚡ · {me.gold} 🪙</b></p>
      <Targyak s={s} v={tg} disabled={wait} on={(t) => { setTg(t); if (!a && (k || !me.spur)) ker(t); }} />
      {k && <div className="bv-q1"><Kerdes q={k} a={a} wait={wait} pick={pick} /></div>}{wait && !k && <p role="status">Jön a feladat…</p>}
      {(a || me.spur > 0) && <div className="row gap wrap mt">{mehet && <button type="button" className="btn btn-primary" disabled={busy || wait} onClick={async () => { await act('speed', { p: q.p }); zar(); }}>⏩ Gyorsítom (8 🪙 1 ⚡)</button>}{(!mehet || (a && !a.ok)) && <button type="button" className="btn" disabled={wait} onClick={() => ker()}>{a ? 'Új feladat' : 'Feladatot kérek'}</button>}</div>}
      {me.spur > 0 && me.gold < 8 && <p className="small">Még {8 - me.gold} arany hiányzik: adja az aranybánya, vagy egy újabb feladat.</p>}</Ablak>}</>;
}
