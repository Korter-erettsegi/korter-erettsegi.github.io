// Szabadulószoba – tanári szerkesztő: történet, háttérkép (választható vagy feltölthető), tárgyak kijelölése
// egérrel a képen, feladatok, megoldások, háromfokozatú segítség, feloldási feltételek, kilépőkártya.
// A feladatok kézzel írhatók, vagy a KorTér feladatbankjából (fogalomtár) tölthetők be.
import { useMemo, useRef, useState } from 'react';
import { supabase } from '../supabase.js';
import { uploadFiles } from '../upload.js';
import { toast } from '../hero.jsx';
import { useGameScope } from '../games/ui.jsx';
import { ROOM_IMAGES } from './rooms.js';
import { taskFromBank } from './generate.js';
import { checkTask } from './check.js';

const TYPES = [['order', 'Időrend (sorba rendezés)'], ['choice', 'Egy jó válasz'], ['multi', 'Több jó válasz (forrásrészletek)'], ['match', 'Párosítás'], ['sort', 'Csoportosítás (kártyák csoportokba)'], ['reconstruct', 'Széttépett irat (szövegdarabok összeillesztése)'], ['truefalse', 'Igaz / hamis (hamis állítások)'], ['code', 'Beírt megfejtés (kód)']];
const ROLE_L = { alap: 'Bizonyíték', lada: 'Láda (zárófeladat)', ajto: 'Kijárat' };
const BANK = [['order', 'Időrend az évszámokból'], ['match-places', 'Helyszínek párosítása'], ['match-people', 'Személyek párosítása'], ['choice', 'Fogalomkérdés'], ['multi', 'Korszakhoz tartozó fogalmak'], ['truefalse', 'Igaz / hamis állítások']];

// a feladat szöveges szerkesztése: soronként, egyszerű jelölésekkel
const toText = (t) => {
  if (!t) return '';
  if (t.type === 'order' || t.type === 'reconstruct') return t.items.join('\n');
  if (t.type === 'choice') return t.options.map((o, k) => (k === t.answer ? `* ${o}` : o)).join('\n');
  if (t.type === 'multi') return t.options.map((o, k) => (t.answers.includes(k) ? `* ${o}` : o)).join('\n');
  if (t.type === 'match') return t.pairs.map(([l, r]) => `${l} = ${r}`).join('\n');
  if (t.type === 'sort') return t.items.map((i) => `${i.s} = ${t.groups[i.g] || ''}`).join('\n');
  if (t.type === 'truefalse') return t.items.map((i) => `${i.t ? 'I' : 'H'}: ${i.s}`).join('\n');
  if (t.type === 'code') return (t.answers || []).join(' | ');
  return '';
};
const fromText = (type, prompt, txt) => {
  const L = String(txt || '').split('\n').map((x) => x.trim()).filter(Boolean);
  if (type === 'sort') {
    const P = L.map((x) => { const k = x.lastIndexOf('='); return k > 0 ? [x.slice(0, k).trim(), x.slice(k + 1).trim()] : null; }).filter((p) => p && p[0] && p[1]);
    const groups = [...new Set(P.map((p) => p[1]))];
    return { type, prompt, groups, items: P.map(([s, g]) => ({ s, g: groups.indexOf(g) })) };
  }
  if (type === 'order' || type === 'reconstruct') return { type, prompt, items: L };
  if (type === 'choice') { const o = L.map((x) => x.replace(/^\*\s*/, '')); return { type, prompt, options: o, answer: Math.max(0, L.findIndex((x) => x.startsWith('*'))) }; }
  if (type === 'multi') return { type, prompt, options: L.map((x) => x.replace(/^\*\s*/, '')), answers: L.map((x, k) => (x.startsWith('*') ? k : -1)).filter((k) => k >= 0) };
  if (type === 'match') return { type, prompt, pairs: L.map((x) => x.split(/\s*=\s*/)).filter((p) => p.length >= 2).map(([l, ...r]) => [l, r.join(' = ')]) };
  if (type === 'truefalse') return { type, prompt, items: L.map((x) => ({ t: /^i\s*:/i.test(x), s: x.replace(/^[ih]\s*:\s*/i, '') })) };
  if (type === 'code') return { type, prompt, answers: String(txt || '').split('|').map((x) => x.trim()).filter(Boolean) };
  return { type, prompt };
};
const HELP = {
  order: 'Soronként egy esemény, a HELYES sorrendben (a játék összekeveri).',
  choice: 'Soronként egy válasz; a helyes elé tegyél * jelet.',
  multi: 'Soronként egy lehetőség; minden helyes elé * jel.',
  match: 'Soronként egy pár: bal oldal = jobb oldal.',
  sort: 'Soronként: kártya = csoport neve. Legalább két különböző csoport kell.',
  reconstruct: 'Soronként egy szövegdarab, a HELYES sorrendben (minden darab különböző legyen).',
  truefalse: 'Soronként: „I: igaz állítás” vagy „H: hamis állítás”.',
  code: 'Az elfogadott megfejtések | jellel elválasztva (kis- és nagybetű, ékezet nem számít).',
};

export default function Editor({ room: initial, onSaved, onPlay, onBack }) {
  const [r, setR] = useState(() => JSON.parse(JSON.stringify(initial)));
  const [sel, setSel] = useState(r.objects[0]?.id || null);
  const [drag, setDrag] = useState(null);
  const [busy, setBusy] = useState(false);
  const box = useRef(null);
  const scope = useGameScope();
  const o = r.objects.find((x) => x.id === sel);
  const set = (p) => setR((x) => ({ ...x, ...p }));
  const setO = (p) => setR((x) => ({ ...x, objects: x.objects.map((y) => (y.id === sel ? { ...y, ...p } : y)) }));

  // kijelölés egérrel / ujjal: húzással téglalap a kiválasztott tárgynak
  const pt = (e) => { const b = box.current.getBoundingClientRect(); return [Math.max(0, Math.min(100, ((e.clientX - b.left) / b.width) * 100)), Math.max(0, Math.min(100, ((e.clientY - b.top) / b.height) * 100))]; };
  const down = (e) => { if (!o) return; e.preventDefault(); box.current.setPointerCapture?.(e.pointerId); const [x, y] = pt(e); setDrag({ x0: x, y0: y }); setO({ x, y, w: 1, h: 1 }); };
  const move = (e) => { if (!drag) return; const [x, y] = pt(e); setO({ x: Math.min(x, drag.x0), y: Math.min(y, drag.y0), w: Math.max(2, Math.abs(x - drag.x0)), h: Math.max(2, Math.abs(y - drag.y0)) }); };
  const up = () => setDrag(null);

  const addObj = () => {
    const id = `t${Date.now().toString(36)}`;
    setR((x) => ({ ...x, objects: [...x.objects, { id, icon: '🔎', name: 'Új tárgy', role: 'alap', skill: '', x: 40, y: 40, w: 10, h: 12, clue: '', requires: [], task: { type: 'choice', prompt: 'Kérdés…', options: ['Helyes válasz', 'Rossz válasz'], answer: 0 }, hints: ['', '', ''], explain: '' }] }));
    setSel(id);
  };
  const delObj = () => { if (!o || !confirm(`Törlöd: ${o.name}?`)) return; setR((x) => ({ ...x, objects: x.objects.filter((y) => y.id !== sel).map((y) => ({ ...y, requires: (y.requires || []).filter((q) => q !== sel) })) })); setSel(r.objects[0]?.id); };
  const fromBank = (kind) => {
    const t = taskFromBank(kind, scope.items, scope.pool);
    if (!t) { toast('Ebben a körben nincs elég elem ehhez a feladattípushoz – válassz tágabb korszakot vagy témát.', 'bad'); return; }
    setO({ task: t.task, hints: t.hints, explain: t.explain });
    toast('Feladat betöltve a feladatbankból – szabadon átírhatod.', 'ok');
  };
  const upload = async (f) => {
    if (!f) return;
    setBusy(true);
    try { const [u] = await uploadFiles([f], 'szabaduloszoba'); set({ bg: u.url }); toast('Háttérkép feltöltve.', 'ok'); } catch (e) { toast(e.message, 'bad'); }
    setBusy(false);
  };

  const problems = useMemo(() => {
    const P = [];
    if (!r.objects.some((x) => x.role === 'ajto')) P.push('Nincs kijárat (ajtó) a szobában.');
    r.objects.forEach((x) => {
      const t = x.task || {};
      if (t.type === 'choice' && !(t.options || []).length) P.push(`${x.name}: nincsenek válaszlehetőségek.`);
      if (t.type === 'multi' && !(t.answers || []).length) P.push(`${x.name}: nincs megjelölt helyes válasz (* jel).`);
      if (t.type === 'match' && (t.pairs || []).length < 2) P.push(`${x.name}: legalább két pár kell.`);
      if (t.type === 'sort' && ((t.groups || []).length < 2 || (t.items || []).length < 2)) P.push(`${x.name}: legalább két csoport és két kártya kell.`);
      if (t.type === 'reconstruct' && ((t.items || []).length < 2 || new Set(t.items).size !== t.items.length)) P.push(`${x.name}: legalább két, egymástól különböző szövegdarab kell.`);
      if (t.type === 'order' && (t.items || []).length < 2) P.push(`${x.name}: legalább két esemény kell.`);
      if (t.type === 'code' && !(t.answers || []).length) P.push(`${x.name}: nincs megadva megfejtés.`);
      if (t.type === 'truefalse' && !(t.items || []).length) P.push(`${x.name}: nincsenek állítások.`);
      // a mintaválasz önmagát elfogadja-e
      const sample = t.type === 'order' || t.type === 'reconstruct' ? t.items : t.type === 'sort' ? Object.fromEntries((t.items || []).map((i, k) => [k, i.g])) : t.type === 'choice' ? t.answer : t.type === 'multi' ? t.answers : t.type === 'match' ? Object.fromEntries((t.pairs || []).map(([l, rr]) => [l, rr])) : t.type === 'truefalse' ? Object.fromEntries((t.items || []).map((i, k) => [k, i.t])) : (t.answers || [])[0];
      if (t.type && !checkTask(t, sample).ok) P.push(`${x.name}: a megoldás nem ellenőrizhető.`);
    });
    return P;
  }, [r]);

  const save = async (publish) => {
    if (!supabase) return;
    setBusy(true);
    try {
      const data = { ...r }; delete data.id; delete data.dbId; delete data.published;
      const row = { title: r.title, data, published: publish ?? !!r.published };
      const q = r.dbId ? supabase.from('escape_rooms').update({ ...row, updated_at: new Date().toISOString() }).eq('id', r.dbId).select().single()
        : supabase.from('escape_rooms').insert(row).select().single();
      const { data: d, error } = await q;
      if (error) throw error;
      const nr = { ...r, dbId: d.id, id: d.id, published: d.published };
      setR(nr); onSaved?.(nr);
      toast(publish ? 'Elmentve és közzétéve a diákoknak.' : 'Elmentve.', 'ok');
    } catch (e) { toast(e.message, 'bad'); }
    setBusy(false);
  };

  const taskText = o ? toText(o.task) : '';
  return (
    <div className="container page sz-editor">
      <div className="row space center-v wrap gap">
        <h1>🔐 Szabadulószoba szerkesztése</h1>
        <div className="row gap wrap">
          <button type="button" className="btn" onClick={() => onPlay(r)}>▶ Kipróbálom</button>
          <button type="button" className="btn" disabled={busy} onClick={() => save()}>💾 Mentés</button>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => save(!r.published)}>{r.published ? '🙈 Visszavonás' : '📢 Közzététel a diákoknak'}</button>
          <button type="button" className="btn btn-ghost" onClick={onBack}>← Vissza</button>
        </div>
      </div>
      {problems.length > 0 && <div className="sz-warn">⚠️ {problems.join(' · ')}</div>}

      <div className="sz-ed-grid">
        <section className="panel">
          <label className="field-label">Cím</label><input className="input" value={r.title} onChange={(e) => set({ title: e.target.value })} />
          <label className="field-label">Helyszín, időpont</label><input className="input" value={r.place || ''} onChange={(e) => set({ place: e.target.value })} />
          <label className="field-label">Történet (küldetés)</label><textarea className="input" rows={5} value={r.intro || ''} onChange={(e) => set({ intro: e.target.value })} />
          <label className="field-label">Alapértelmezett játékidő</label>
          <div className="seg">{[[25, '25 perc'], [35, '35 perc'], [0, 'Nincs']].map(([m, l]) => <button key={m} type="button" className={(r.minutes ?? 25) === m ? 'on' : ''} onClick={() => set({ minutes: m })}>{l}</button>)}</div>
          <label className="row gap center-v mt-s"><input type="checkbox" checked={!r.hintsOff} onChange={(e) => set({ hintsOff: !e.target.checked })} /> Segítségek engedélyezése (háromfokozatú)</label>
          <label className="field-label">Háttérkép (történelmi szobakép)</label>
          <div className="sz-bgs">{ROOM_IMAGES.map(([src, l]) => <button key={src} type="button" title={l} className={r.bg === src ? 'on' : ''} onClick={() => set({ bg: src })}><img src={src.replace('.jpg', '-kicsi.jpg')} alt={l} /></button>)}</div>
          <label className="btn btn-sm mt-s">📤 Saját kép feltöltése<input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} /></label>
          <p className="small muted">A feltöltött kép nyilvános tárhelyre kerül: csak saját vagy szabadon felhasználható képet tölts fel.</p>
          <label className="field-label">Közös megbeszélés (a játék végén)</label><textarea className="input" rows={3} value={r.debrief || ''} onChange={(e) => set({ debrief: e.target.value })} />
          <label className="field-label">Kilépőkártya (egyéni kérdések; soronként: kérdés | *helyes | rossz | rossz)</label>
          <textarea className="input" rows={4} value={(r.exit || []).map((q) => [q.q, ...q.o.map((x, k) => (k === q.a ? `*${x}` : x))].join(' | ')).join('\n')}
            onChange={(e) => set({ exit: e.target.value.split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((p) => p.length >= 3).map(([q, ...o]) => ({ q, o: o.map((x) => x.replace(/^\*/, '')), a: Math.max(0, o.findIndex((x) => x.startsWith('*'))) })) })} />
        </section>

        <section className="panel">
          <p className="small"><b>Tárgy kijelölése:</b> válaszd ki a tárgyat a listából, majd húzz egy téglalapot a képen ott, ahol a tárgy van.</p>
          <div ref={box} className="sz-ed-img" style={{ backgroundImage: `url(${r.bg})` }} onPointerDown={down} onPointerMove={move} onPointerUp={up}>
            {r.objects.map((x) => <div key={x.id} className={`sz-ed-rect${x.id === sel ? ' on' : ''}`} style={{ left: `${x.x}%`, top: `${x.y}%`, width: `${x.w}%`, height: `${x.h}%` }}><span>{x.icon} {x.name}</span></div>)}
          </div>
          <div className="sz-ed-objs">
            {r.objects.map((x) => <button key={x.id} type="button" className={`study-chip${x.id === sel ? ' active' : ''}`} onClick={() => setSel(x.id)}>{x.icon} {x.name}</button>)}
            <button type="button" className="btn btn-sm" onClick={addObj}>+ Új tárgy</button>
          </div>

          {o && (
            <div className="sz-ed-obj">
              <div className="sz-ed-row">
                <label>Ikon<input className="input" value={o.icon} onChange={(e) => setO({ icon: e.target.value })} style={{ width: 70 }} /></label>
                <label style={{ flex: 1 }}>Név<input className="input" value={o.name} onChange={(e) => setO({ name: e.target.value })} /></label>
                <label>Szerep<select className="input" value={o.role} onChange={(e) => setO({ role: e.target.value })}>{Object.entries(ROLE_L).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
              </div>
              <div className="sz-ed-row">
                <label style={{ flex: 1 }}>Fejlesztett készség<input className="input" value={o.skill || ''} onChange={(e) => setO({ skill: e.target.value })} /></label>
                {o.role === 'alap' && <label>Bizonyíték (betű/szám)<input className="input" value={o.clue || ''} onChange={(e) => setO({ clue: e.target.value })} style={{ width: 110 }} /></label>}
              </div>
              <label className="field-label">Feloldási feltétel – csak ezek megoldása után nyílik:</label>
              <div className="study-chips">{r.objects.filter((x) => x.id !== o.id).map((x) => {
                const on = (o.requires || []).includes(x.id);
                return <button key={x.id} type="button" className={`study-chip${on ? ' active' : ''}`} onClick={() => setO({ requires: on ? o.requires.filter((q) => q !== x.id) : [...(o.requires || []), x.id] })}>{x.icon} {x.name}</button>;
              })}</div>

              <label className="field-label">Feladattípus</label>
              <select className="input" value={o.task?.type || 'choice'} onChange={(e) => setO({ task: fromText(e.target.value, o.task?.prompt || '', taskText) })}>{TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
              <label className="field-label">Feladat szövege</label>
              <textarea className="input" rows={2} value={o.task?.prompt || ''} onChange={(e) => setO({ task: { ...o.task, prompt: e.target.value } })} />
              <label className="field-label">Megoldás <span className="small muted">({HELP[o.task?.type || 'choice']})</span></label>
              <textarea className="input" rows={6} defaultValue={taskText} key={`${o.id}-${o.task?.type}-${taskText.length}`} onBlur={(e) => setO({ task: fromText(o.task?.type || 'choice', o.task?.prompt || '', e.target.value) })} />
              <label className="field-label">Segítségek (3 fokozat: enyhe → konkrét)</label>
              {[0, 1, 2].map((k) => <input key={k} className="input mt-s" placeholder={`${k + 1}. segítség`} value={(o.hints || [])[k] || ''} onChange={(e) => { const h = [...(o.hints || ['', '', ''])]; h[k] = e.target.value; setO({ hints: h }); }} />)}
              <label className="field-label">Magyarázat (megoldás után látszik)</label>
              <textarea className="input" rows={2} value={o.explain || ''} onChange={(e) => setO({ explain: e.target.value })} />

              <details className="sz-bank" open>
                <summary>📚 Feladat a feladatbankból (KorTér tananyag)</summary>
                {scope.ui}
                <div className="study-chips mt-s">{BANK.map(([k, l]) => <button key={k} type="button" className="btn btn-sm" onClick={() => fromBank(k)}>{l}</button>)}</div>
                <p className="small muted">{scope.loading ? 'Betöltés…' : `${scope.items.length} elem a kiválasztott körben`}</p>
              </details>
              <button type="button" className="btn btn-ghost btn-sm mt" onClick={delObj}>🗑️ Tárgy törlése</button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
