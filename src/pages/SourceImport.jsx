// Tanári importáló: az Újkor.hu „Szöveges források a történelem tanításához” Word-köteteit (vagy a mappa ZIP-jét)
// a böngészőben feldolgozza, és minden forrást külön gyakorlóforrásként ment el: korszak, évszámok, egyetemes/magyar sáv,
// „Tény rögzítése (1 pont) + Megállapítás (2 pont)” feladat. A fájlok nem kerülnek fel sehova, csak a kinyert szöveg.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { toast } from '../hero.jsx';

// kötetek: név, sáv, időtartomány, a Források oldal korszaklistájának eleme
export const VOLUMES = {
  1: ['Az ókori Kelet története', 'egyetemes', -3000, 400, '1. Az ókor'],
  2: ['Az ókori Hellász története', 'egyetemes', -800, -146, '1. Az ókor'],
  3: ['A Római Birodalom és a kereszténység', 'egyetemes', -753, 476, '1. Az ókor'],
  4: ['A középkor története', 'egyetemes', 476, 1492, '2. A középkor'],
  5: ['A középkori Magyar Királyság – az Árpádok', 'magyar', -1000, 1301, '2. A középkor'],
  6: ['A középkori Magyar Királyság – vegyesházi királyok', 'magyar', 1301, 1526, '2. A középkor'],
  7: ['A kora újkor története', 'egyetemes', 1492, 1789, '3. A kora újkor'],
  8: ['A kora újkori Magyar Királyság története', 'magyar', 1490, 1825, '3. A kora újkor'],
  9: ['Az újkor története', 'egyetemes', 1789, 1914, '4. Az újkor'],
  10: ['Az újkori Magyar Királyság története', 'magyar', 1825, 1918, '4. Az újkor'],
  11: ['Európa és a világ a világháborúk korában', 'egyetemes', 1914, 1945, '5. A világháborúk kora'],
  12: ['Magyarország a világháborúk korában', 'magyar', 1914, 1945, '5. A világháborúk kora'],
  13: ['Európa és a világ a hidegháború korában', 'egyetemes', 1945, 1991, '6. A hidegháború kora'],
  14: ['Magyarország a hidegháború korában', 'magyar', 1944, 1990, '6. A hidegháború kora'],
  15: ['Európa és a világ a kiteljesedett globalizáció korában', 'egyetemes', 1990, 2025, '7. A jelenkor'],
  16: ['Magyarország a kiteljesedett globalizáció korában', 'magyar', 1989, 2025, '7. A jelenkor'],
};
const ORIGIN = 'Újkor.hu – Szöveges források a történelem tanításához (szerk. Fekete Bálint)';
const QUESTIONS = [
  { q: 'Tény rögzítése: rögzíts egy, a forrásból kiolvasható tényt vagy információt (ki, mit, mikor, hol)!', points: 1 },
  { q: 'Megállapítás: milyen következtetést vonhatsz le a forrás és a saját ismereteid alapján? Kapcsold a korszak eseményeihez, okaihoz vagy következményeihez!', points: 2 },
];

// fejezetek, ahol a források többnyire későbbi krónikák: itt a fejezet témája adja az időszakot
const CHAPTER_YEARS = {
  'Az etnogenezistől az államalapításig': [-1000, 895], 'A Magyar Fejedelemség a Kárpát-medencében': [895, 1000],
  'I. (Szent) István uralkodása': [997, 1038], 'I. (Szent) László és I. (Könyves) Kálmán uralkodása': [1077, 1116],
  'A Magyar Királyság a 12–13. században': [1116, 1270], 'IV. Béla és a mongol invázió': [1235, 1270],
  'I. (Anjou) Károly kora': [1301, 1342], 'I. (Nagy) Lajos kora': [1342, 1382], 'I. (Luxemburgi) Zsigmond kora': [1387, 1437],
  'Hunyadi János kora': [1437, 1457], 'I. (Hunyadi) Mátyás kora': [1458, 1490],
};
const STYLE = { Heading1: 'h1', Cmsor1: 'h1', Heading2: 'h2', Cmsor2: 'h2', Heading3: 'h2', Cmsor3: 'h2' };

// egy .docx bekezdései: [stílus, szöveg]
async function docxParas(JSZip, data) {
  const zip = await JSZip.loadAsync(data);
  const xml = await zip.file('word/document.xml').async('string');
  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const out = [];
  for (const p of doc.getElementsByTagNameNS(W, 'p')) {
    const ps = p.getElementsByTagNameNS(W, 'pStyle')[0];
    const st = ps ? ps.getAttributeNS(W, 'val') || ps.getAttribute('w:val') : '';
    let t = '';
    const walk = (n) => {
      for (const c of n.childNodes) {
        if (c.nodeType !== 1) continue;
        if (c.localName === 't') t += c.textContent;
        else if (c.localName === 'br') t += '\n';
        else if (c.localName === 'tab' && c.parentNode.localName === 'r') t += ' ';
        else if (c.localName !== 'pPr' && c.localName !== 'rPr' && c.localName !== 'instrText') walk(c);
      }
    };
    walk(p);
    out.push([st, t]);
  }
  return out;
}

// évszámok a forrás címéből és a hivatkozásból
export function guessYears(text, lo, hi) {
  const ys = [];
  const s = text.replace(/ /g, ' ');
  for (const m of s.matchAll(/Kr\.\s*e\.\s*(\d{1,2})\.\s*(?:sz\b|század|évezred)/g)) { const n = +m[1]; if (/évezred/.test(m[0])) ys.push(-n * 1000, -(n - 1) * 1000); else ys.push(-n * 100, -(n - 1) * 100); }
  for (const m of s.matchAll(/Kr\.\s*e\.\s*(\d{2,4})(?![\d.])/g)) ys.push(-Number(m[1]));
  for (const m of s.matchAll(/Kr\.\s*e\.\s*\d{2,4}\s*[–-]\s*(\d{2,4})/g)) ys.push(-Number(m[1]));
  const ad = s.replace(/Kr\.\s*e\.[^,;)]*/g, ' '); // a Kr. e. részek nélkül
  for (const m of ad.matchAll(/(?<![\d.])(\d{1,2})\.\s*(?:sz\.|század)/g)) { const n = +m[1]; if (n >= 1 && n <= 21) ys.push((n - 1) * 100 + 1, n * 100); }
  for (const m of ad.matchAll(/(?<![\d.])(\d{3,4})(?![\d])(?!\.\s*(?:o\.|old))/g)) { const y = +m[1]; if (y >= 400 && y <= 2025) ys.push(y); }
  const ok = ys.filter((y) => y >= lo - 150 && y <= hi + 30);
  if (!ok.length) return null;
  return [Math.max(lo - 150, Math.min(...ok)), Math.min(hi + 30, Math.max(...ok))];
}

export function splitUnits(paras, vol) {
  const [, , lo, hi] = VOLUMES[vol];
  const units = []; let ch = null; let cur = null; let started = false;
  for (const [st0, t] of paras) {
    const st = STYLE[st0];
    if (st === 'h1') {
      if (t.trim() !== 'Lectori Salutem!') started = true; else started = false;
      ch = t.trim(); if (cur) units.push(cur); cur = null; continue;
    }
    if (!started || /^(TOC|TJ|Title|Cm$|Tartalom)/.test(st0)) continue;
    if (st === 'h2') { if (cur) units.push(cur); cur = { ch, title: t.trim(), paras: [] }; continue; }
    if (cur) cur.paras.push(t.trim());
  }
  if (cur) units.push(cur);
  const res = units.map((u) => {
    const ps = u.paras.filter((p, i, a) => p || (a[i - 1] && a[i + 1]));
    const body = ps.join('\n').replace(/\n{2,}/g, '\n').split('\n').filter(Boolean).join('\n\n');
    const cites = ps.filter((p) => /^\(.*\)\s*$/.test(p)).join(' ');
    const y = guessYears(`${u.title} ${cites}`, lo, hi) || guessYears(body.slice(0, 600), lo, hi);
    const fix = CHAPTER_YEARS[u.ch];
    if (fix) return { ch: u.ch, title: u.title, body, year_from: fix[0], year_to: fix[1], guessed: false };
    return { ch: u.ch, title: u.title, body, year_from: y ? y[0] : null, year_to: y ? y[1] : null, guessed: !y };
  }).filter((u) => u.title && u.body.length > 40);
  // ha egy forrásnál nincs évszám: a fejezet többi forrásának középső tartománya, végső esetben a kötet
  const byCh = {};
  res.forEach((u) => { if (!u.guessed) (byCh[u.ch] ||= []).push(u.year_from, u.year_to); });
  res.forEach((u) => {
    if (!u.guessed) return;
    const ys = (byCh[u.ch] || []).sort((a, b) => a - b);
    if (ys.length >= 2) { u.year_from = ys[Math.floor(ys.length * 0.2)]; u.year_to = ys[Math.floor(ys.length * 0.8)]; } else { u.year_from = lo; u.year_to = hi; }
  });
  return res;
}

export default function SourceImport() {
  const { isTeacher } = useAuth();
  const [vols, setVols] = useState([]); // {vol, units}
  const [busy, setBusy] = useState('');
  const [pub, setPub] = useState(true);
  const [done, setDone] = useState(null);

  const read = async (files) => {
    setBusy('Fájlok feldolgozása…'); setDone(null);
    try {
      const { default: JSZip } = await import('jszip');
      const docs = [];
      for (const f of files) {
        if (/\.zip$/i.test(f.name)) {
          const z = await JSZip.loadAsync(f);
          for (const [name, entry] of Object.entries(z.files)) if (!entry.dir && /\.docx$/i.test(name)) docs.push({ name, data: await entry.async('arraybuffer') });
        } else if (/\.docx$/i.test(f.name)) docs.push({ name: f.name, data: await f.arrayBuffer() });
      }
      const out = [];
      for (const d of docs) {
        const m = d.name.match(/_(\d{2})_[^/]*\.docx$/i);
        const vol = m ? Number(m[1]) : null;
        if (!vol || !VOLUMES[vol]) continue;
        setBusy(`Feldolgozás: ${VOLUMES[vol][0]}…`);
        out.push({ vol, units: splitUnits(await docxParas(JSZip, d.data), vol) });
      }
      out.sort((a, b) => a.vol - b.vol);
      setVols(out);
      if (!out.length) toast('Nem találtam felismerhető kötetet (…_01_….docx – …_16_….docx).', 'bad');
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };

  const total = vols.reduce((a, v) => a + v.units.length, 0);
  const save = async () => {
    setBusy('Meglévő források ellenőrzése…');
    try {
      const { data: have, error: e1 } = await supabase.from('sources').select('title,intro').eq('origin', ORIGIN);
      if (e1) throw e1;
      const seen = new Set((have || []).map((h) => `${h.intro}|${h.title}`));
      const rows = [];
      vols.forEach(({ vol, units }) => units.forEach((u) => {
        const [vname, scope, , , era] = VOLUMES[vol];
        const intro = `${vname} · ${u.ch}`;
        if (seen.has(`${intro}|${u.title}`)) return;
        rows.push({ title: u.title, subject: 'tortenelem', topic: era, level: 'kozep', intro, body: u.body, images: [], questions: QUESTIONS,
          published: pub, year_from: u.year_from, year_to: u.year_to, scope, origin: ORIGIN });
      }));
      let n = 0;
      for (let i = 0; i < rows.length; i += 80) {
        setBusy(`Mentés: ${Math.min(i + 80, rows.length)} / ${rows.length}`);
        const { error } = await supabase.from('sources').insert(rows.slice(i, i + 80));
        if (error) throw error;
        n += Math.min(80, rows.length - i);
      }
      setDone({ n, skipped: total - rows.length });
      toast(`${n} forrás elmentve.`, 'ok');
    } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };

  if (!isTeacher) return <div className="container page"><p>Ez a tanári felület része.</p></div>;
  return (
    <div className="container page">
      <p><Link to="/forrasok">← Források</Link></p>
      <h1>📥 Forrásgyűjtemény importálása</h1>
      <p className="lead">Az Újkor.hu <i>Szöveges források a történelem tanításához</i> köteteit (Word-fájlok vagy a letöltött mappa ZIP-je) itt a böngésződben bontom forrásokra. Minden forrás korszakot, évszámot és egyetemes/magyar sávot kap, így az idővonalon is megjelenik, és „Tény rögzítése (1 pont) + Megállapítás (2 pont)” feladattal gyakorolható.</p>
      <section className="panel">
        <label className="btn btn-primary">📂 Fájlok kiválasztása (.docx vagy .zip)
          <input type="file" multiple accept=".docx,.zip" hidden onChange={(e) => read([...e.target.files])} />
        </label>
        {busy && <div className="notice mt"><span className="spinner" /> {busy}</div>}
        {vols.length > 0 && (
          <>
            <table className="table mt"><thead><tr><th>Kötet</th><th>Sáv</th><th>Források</th><th>Évszám a hivatkozásból</th><th>Példa</th></tr></thead><tbody>
              {vols.map(({ vol, units }) => (
                <tr key={vol}><td>{vol}. {VOLUMES[vol][0]}</td><td>{VOLUMES[vol][1]}</td><td><b>{units.length}</b></td>
                  <td>{units.filter((u) => !u.guessed).length} / {units.length}</td>
                  <td className="small">{units[0] ? `${units[0].title} (${units[0].year_from}–${units[0].year_to})` : ''}</td></tr>
              ))}
            </tbody></table>
            <div className="row gap wrap center-v mt">
              <label className="sl-chk"><input type="checkbox" checked={pub} onChange={() => setPub(!pub)} /> azonnal látható a diákoknak</label>
              <button className="btn btn-primary btn-lg" disabled={!!busy} onClick={save}>💾 {total} forrás mentése</button>
            </div>
            <p className="small muted">A már betöltött forrásokat nem menti el még egyszer. Forrás: {ORIGIN}.</p>
          </>
        )}
        {done && <div className="notice mt">✅ {done.n} új forrás elmentve{done.skipped ? `, ${done.skipped} már megvolt` : ''}. <Link to="/forrasok">Megnézem a Forrásokat →</Link></div>}
      </section>
    </div>
  );
}
