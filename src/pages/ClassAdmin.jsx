// Tanári osztálykezelő: osztályok felvétele (kód, tanulói link, diákok) és egy helyen minden ki- és bekapcsolás
// osztályonként: melyik tantárgyat látják, és melyik szóbeli tételsort.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { toast } from '../hero.jsx';
import TeacherGold from './TeacherGold.jsx';
import Classes from './Classes.jsx';
import ClassPicker from '../ClassPicker.jsx';
import ClassActivity from '../ClassActivity.jsx';

// oszlopok: [kulcs, fejléc, magyarázat]
const COLS = [
  ['tortenelem', '📜 Történelem', 'tananyagok, játékok, feladatok'],
  ['foldrajz', '🌍 Földrajz', 'tananyagok, játékok, topográfia'],
  ['szobeli_tortenelem', '🎓 Érettségizik történelemből', 'szóbeli modul + érettségi tételek fül'],
  ['szobeli_foldrajz', '🎓 Érettségizik földrajzból', 'szóbeli modul + érettségi tételek fül'],
  ['chat', '✉️ Üzenőfal', 'osztálycsevegés + tanári üzenetek'],
  ['korszakok', '🏛️ Korszakok', 'korszak-összefoglalók és összehasonlítás'],
  ['demik_mi_kutatas', '🤖 Mesterséges intelligencia a kutatásban', 'DEMIK kurzus Cornell-jegyzetei, 34 lecke'],
];

export default function ClassAdmin() {
  const [classes, setClasses] = useState(null);
  const [rows, setRows] = useState(new Set()); // `${feature}:${class_id}`
  const [busy, setBusy] = useState('');
  const [reload, setReload] = useState(0);
  const [sel, setSel] = useState(() => { try { return localStorage.getItem('kortar-osztaly-valasztott'); } catch { return null; } });
  const pick = (c) => { setSel(c.id); try { localStorage.setItem('kortar-osztaly-valasztott', c.id); } catch { /* nincs */ } };

  useEffect(() => {
    (async () => {
      const [{ data: c }, { data: f }] = await Promise.all([
        supabase.from('classes').select('id,name,active').order('name'),
        supabase.from('feature_classes').select('feature,class_id'),
      ]);
      setClasses(c || []);
      setRows(new Set((f || []).map((r) => `${r.feature}:${r.class_id}`)));
    })();
  }, [reload]);

  const has = (f, cid) => rows.has(`${f}:${cid}`);
  // a tantárgy alapból látszik (rejtéskor „nincs_…” sor kerül be); a szóbeli, a Korszakok és a DEMIK alapból rejtett
  const plain = (k) => k === 'korszakok' || k === 'demik_mi_kutatas'; // egyszerű kapcsoló: a kulcs sora = látja
  const hiddenDefault = (k) => k.startsWith('szobeli_') || plain(k);
  const isOn = (k, cid) => (hiddenDefault(k) ? has(k, cid) : !has(`nincs_${k}`, cid));

  const setFeature = async (f, cid, want) => {
    if (has(f, cid) === want) return;
    const { error } = want
      ? await supabase.from('feature_classes').insert({ feature: f, class_id: cid })
      : await supabase.from('feature_classes').delete().eq('feature', f).eq('class_id', cid);
    if (error) throw error;
    setRows((r) => { const n = new Set(r); if (want) n.add(`${f}:${cid}`); else n.delete(`${f}:${cid}`); return n; });
  };

  const toggle = async (k, cid) => {
    const on = isOn(k, cid);
    if (k !== 'chat' && !hiddenDefault(k)) {
      const other = k === 'tortenelem' ? 'foldrajz' : 'tortenelem';
      if (on && !isOn(other, cid)) { toast('Legalább az egyik tantárgynak látszania kell.', 'bad'); return; }
    }
    setBusy(`${k}:${cid}`);
    try {
      if (plain(k)) {
        await setFeature(k, cid, !on);
      } else if (k.startsWith('szobeli_')) {
        await setFeature(k, cid, !on);
        // a „Szóbeli” menüpont akkor látszik, ha bármelyik szóbeli tételsor nyitva van
        const any = (k === 'szobeli_tortenelem' ? !on : isOn('szobeli_tortenelem', cid)) || (k === 'szobeli_foldrajz' ? !on : isOn('szobeli_foldrajz', cid));
        await setFeature('szobeli', cid, any);
      } else {
        await setFeature(`nincs_${k}`, cid, on);
      }
    } catch (e) { toast(e.message, 'bad'); }
    setBusy('');
  };

  const setAll = async (k) => {
    const allOn = (classes || []).length > 0 && (classes || []).every((c) => isOn(k, c.id));
    setBusy(`all:${k}`);
    try {
      for (const c of classes || []) await setFeature(k, c.id, !allOn);
      toast(allOn ? 'Mostantól egyetlen osztály sem látja.' : 'Mostantól minden osztály látja.', 'ok');
    } catch (e) { toast(e.message, 'bad'); }
    setBusy('');
  };

  const cur = (classes || []).find((c) => c.id === sel);
  return (
    <div className="container page">
      <p><Link to="/tanar">← Tanári felület</Link></p>
      <h1>🏫 Osztályok</h1>
      <p className="lead">Itt veszel fel új osztályt, itt találod a belépési kódokat és a diákokat, és itt kapcsolod be vagy ki, mit lát az egyes osztály.</p>

      <ClassPicker inline classes={classes} value={sel} onChange={pick} title="Osztályok" subtitle="Válassz osztályt vagy csoportot: mit lásson, és mit csináltak a diákjai?" />
      {cur && (
        <section className="panel cls-one">
          <h2 className="h3">Mit lát a(z) {cur.name}?</h2>
          <p className="small muted">Kattints egy kapcsolóra. A változás a diákoknál a következő oldalbetöltéskor érvényes.</p>
          <div className="cls-cards">
            {COLS.map(([k, h, x]) => {
              const on = isOn(k, cur.id);
              return (
                <button key={k} type="button" className={`cls-card${on ? ' on' : ''}`} disabled={busy === `${k}:${cur.id}`} onClick={() => toggle(k, cur.id)} aria-pressed={on}>
                  <span className="cls-card-h">{h}</span><span className="small">{x}</span>
                  <span className={`cls-sw${on ? ' on' : ''}`}><span className="cls-knob" />{on ? 'Látja' : 'Rejtve'}</span>
                </button>
              );
            })}
          </div>
          <div className="row gap wrap center-v small mt">
            <span className="muted">Gyors beállítás minden osztályra:</span>
            {[['korszakok', 'Korszakok'], ['demik_mi_kutatas', 'Mesterséges intelligencia a kutatásban']].map(([k, label]) => (
              <button key={k} type="button" className="btn btn-sm" disabled={busy === `all:${k}`} onClick={() => setAll(k)}>
                {label}: {(classes || []).every((c) => isOn(k, c.id)) ? 'mindenkinél rejtve legyen' : 'mindenki lássa'}
              </button>
            ))}
          </div>
        </section>
      )}
      {cur && <ClassActivity cls={cur} />}

      <details className="panel">
        <summary><b>Összes osztály egy táblázatban</b></summary>
        <p className="small muted">Az „Érettségizik” oszlop alapból rejtett: ahol bekapcsolod, ott a diákok látják a Szóbeli menüt és a Tananyagoknál az „Érettségi tételek” fület. Kattints egy cellára a ki- és bekapcsoláshoz. A változás a diákoknál a következő oldalbetöltéskor érvényes.</p>
        {!classes && <p className="muted">Betöltés…</p>}
        {classes && !classes.length && <p className="muted">Még nincs osztály – lent veheted fel az elsőt.</p>}
        {classes && classes.length > 0 && (
          <div className="table-wrap">
            <table className="table cls-matrix">
              <thead><tr><th>Osztály</th>{COLS.map(([k, h, x]) => <th key={k}>{h}<div className="small muted">{x}</div></th>)}</tr></thead>
              <tbody>
                {classes.map((c) => (
                  <tr key={c.id} className={c.active ? '' : 'cls-closed'}>
                    <td><b>{c.name}</b>{!c.active && <div className="small muted">lezárva</div>}</td>
                    {COLS.map(([k]) => {
                      const on = isOn(k, c.id);
                      return (
                        <td key={k}>
                          <button className={`cls-sw${on ? ' on' : ''}`} disabled={busy === `${k}:${c.id}`} onClick={() => toggle(k, c.id)} aria-pressed={on}>
                            <span className="cls-knob" />{on ? 'Látja' : 'Rejtve'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </details>

      <TeacherGold classes={classes} />

      <div className="mt">
        <Classes onChange={() => setReload((r) => r + 1)} />
      </div>
    </div>
  );
}
