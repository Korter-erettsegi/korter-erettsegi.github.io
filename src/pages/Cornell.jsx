// Cornell-jegyzet a feldolgozott fejezetből – további MI-hívás nélkül.
// Bal oszlop: kulcsszavak és kérdések (a felidézéshez), jobb oszlop: jegyzet, alul: összefoglalás.
// A diák átírhatja (a gépén megmarad), kinyomtathatja, vagy füzetbe másolható szövegként viheti.
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ContentZoom } from '../PageZoom.jsx';
import { toast } from '../hero.jsx';
import { sentences } from '../pdfText.js';
import { Timeline, periodsOf, mindmapOf } from './NoteVisuals.jsx';
import { artFor } from '../cornellArt.js';
import MindMap from './MindMap.jsx';
import { cornellNyomtat, ivCtrlP, kovetelmenyLista } from '../nyomtatas/cornellIv.js';
import { useReqMatcher, highlightHtml, useExamLevel } from '../reqHighlight.js';
import { csakEmelt, szintuKerdesek, szintuPontok } from '../readyCornell.js';
import { ReqLegend } from '../TananyagSzoveg.jsx';

const strip = (s) => String(s || '').replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').trim();
const firstSentence = (s) => { const t = strip(s); const m = t.match(/^(.{20,220}?[.!?])(\s|$)/); return m ? m[1] : t.slice(0, 220); };

// a feldolgozott fejezetből összeálló Cornell-jegyzet
export function buildCornell(ch, meta, secs) {
  const rows = [];
  // 1/a. a Mentor részletes Cornell-jegyzete (a PDF teljes szövegéből készült)
  if (ch.cornell?.rows?.length) {
    for (const r of ch.cornell.rows) rows.push({ cue: strip(r.cue), q: (r.q || []).map(strip).join('\n'), notes: (r.notes || []).map(strip).filter(Boolean) });
  } else if (secs?.length) {
    // 1/b. a PDF pontos szövegéből: minden cím egy sor, minden mondat egy pont
    for (const s of secs) {
      const notes = s.paras.flatMap((p) => (p.bullet ? [strip(p.t)] : sentences(p.t).map(strip))).filter(Boolean);
      if (!notes.length) continue;
      if (!s.h && rows.length) { rows[rows.length - 1].notes.push(...notes); continue; }
      rows.push({ cue: strip(s.h) || 'Bevezetés', q: 'Mondd el a lényegét 2–3 mondatban!', notes });
    }
  }
  const checks = (ch.steps || []).flatMap((s) => (s.check || []).map((q) => q.q)).filter(Boolean);
  const used = new Set();
  const words = (t) => new Set(strip(t).toLowerCase().split(/[^a-záéíóöőúüű0-9]+/).filter((w) => w.length > 4).map((w) => w.slice(0, 6)));
  // a sorhoz illő ellenőrző kérdés (közös kulcsszó alapján); ha nincs ilyen, felidéző feladat
  const qFor = (text) => {
    const W = words(text); let best = -1; let score = 0;
    checks.forEach((q, k) => { if (used.has(k)) return; let n = 0; words(q).forEach((w) => { if (W.has(w)) n += 1; }); if (n > score) { score = n; best = k; } });
    if (best >= 0) { used.add(best); return checks[best]; }
    return 'Mondd el a lényegét 2–3 mondatban!';
  };
  // 1. a vázlat fő pontjai: bal oldalon a cím + egy felidéző kérdés, jobb oldalon a vázlatpontok
  if (!rows.length) for (const o of ch.outline || []) {
    const pts = (o.points || []).map(strip).filter(Boolean);
    if (!pts.length) continue;
    rows.push({ cue: strip(o.h), q: qFor(`${o.h} ${pts.join(' ')}`), notes: pts });
  }
  // ha nincs vázlat, a lépésekből
  if (!rows.length) for (const s of ch.steps || []) rows.push({ cue: strip(s.title), q: (s.check || [])[0]?.q || '', notes: [firstSentence(s.text)] });
  // 2. évszámok
  const dates = (ch.dates || []).filter((d) => d.when && d.e);
  if (dates.length) rows.push({ cue: '📅 Évszámok', q: 'Mi történt ekkor?', notes: dates.map((d) => `**${strip(d.when)}** – ${strip(d.e)}`), kind: 'dates' });
  // 3. fogalmak
  const con = (ch.concepts || []).filter((c) => c.t);
  if (con.length) rows.push({ cue: '💡 Fogalmak', q: 'Mit jelent?', notes: con.map((c) => `**${strip(c.t)}**: ${strip(c.x)}`), kind: 'concepts' });
  // 4. személyek, helyek
  const ppl = (ch.people || []).filter((p) => p.n);
  if (ppl.length) rows.push({ cue: '👤 Személyek', q: 'Ki volt, mit tett?', notes: ppl.map((p) => `**${strip(p.n)}**: ${strip(p.x)}`), kind: 'people' });
  const pl = (ch.places || []).filter((p) => p.n);
  if (pl.length) rows.push({ cue: '📍 Helyszínek', q: 'Hol van, mi történt ott?', notes: pl.map((p) => `**${strip(p.n)}**: ${strip(p.x)}`), kind: 'places' });
  // 5. ok–okozat
  const cs = (ch.causes || []).filter((c) => c.cause && c.effect);
  if (cs.length) rows.push({ cue: '🔗 Ok és okozat', q: 'Miért? Mi lett a következménye?', notes: cs.map((c) => `${strip(c.cause)} → ${strip(c.effect)}`), kind: 'causes' });
  // összefoglalás: a fejezet rövid leírása + a fő okozati szál
  if (ch.cornell?.summary) return { rows, summary: strip(ch.cornell.summary) };
  const sum = [strip(meta?.summary), cs[0] ? `A legfontosabb összefüggés: ${strip(cs[0].cause)} → ${strip(cs[0].effect)}.` : ''].filter(Boolean).join(' ');
  return { rows, summary: sum || (ch.steps || []).slice(0, 2).map((s) => firstSentence(s.text)).join(' ') };
}

const md = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '$1');
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const textOf = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent || ''; };

// jelölőszínek: mit jelöl a diák a jegyzetben
export const MARKS = [
  ['evszam', 'Évszám', '#bfdcff'], ['fogalom', 'Fogalom', '#ffe58a'], ['szemely', 'Személy', '#c8efc2'],
  ['esemeny', 'Esemény', '#ffd2a6'], ['tenyezo', 'Alakító tényező, ok', '#ffc6dd'], ['hely', 'Helyszín', '#d9ccff'],
];
const RATE = [['tudom', '🟢', 'Tudom'], ['bizonytalan', '🟡', 'Bizonytalan vagyok'], ['gyakorolni', '🔴', 'Még gyakorolnom kell']];
const DAY = 86400000;
// időzített ismétlés (egyszerű Leitner-doboz): tudom → egyre ritkábban, bizonytalan → holnap, gyakorolni → még ma
const nextDue = (rate, box) => (rate === 'tudom' ? [Math.min(5, (box || 0) + 1), Date.now() + [1, 3, 7, 14, 30, 60][Math.min(5, (box || 0) + 1)] * DAY] : rate === 'bizonytalan' ? [1, Date.now() + DAY] : [0, Date.now()]);

// jelölés-javaslat: évszámok, fogalmak, személyek, helyek, események és okok bekeretezése a jegyzet szövegében
function suggestMarks(html, ch) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstChild;
  const rules = [];
  const add = (list, c) => list.filter((t) => t && t.length >= 3).sort((x, y) => y.length - x.length).forEach((t) => rules.push([new RegExp(`(?<![\\p{L}])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\p{L}{0,6}(?![\\p{L}])`, 'iu'), c]));
  rules.push([/(?<![\p{L}\d])(Kr\.\s?[eu]\.\s?)?\d{3,4}(\s?[–-]\s?\d{2,4})?(?![\d])/u, 'evszam']);
  add((ch?.people || []).map((x) => x.n), 'szemely');
  add((ch?.places || []).map((x) => x.n), 'hely');
  add((ch?.concepts || []).map((x) => x.t), 'fogalom');
  add((ch?.dates || []).map((x) => x.e).filter((e) => e && e.length < 60), 'esemeny');
  add((ch?.causes || []).map((x) => x.cause).filter((e) => e && e.length < 60), 'tenyezo');
  let n = 0;
  const walk = (node) => {
    for (const c of [...node.childNodes]) {
      if (c.nodeType === 1) { if (!['MARK', 'IMG'].includes(c.tagName)) walk(c); continue; }
      if (c.nodeType !== 3) continue;
      let t = c.nodeValue; let best = null;
      for (const [re, cls] of rules) { const m = t.match(re); if (m && (!best || m.index < best.i)) best = { i: m.index, len: m[0].length, cls }; }
      if (!best) continue;
      const before = doc.createTextNode(t.slice(0, best.i)); const mk = doc.createElement('mark'); mk.dataset.c = best.cls; mk.textContent = t.slice(best.i, best.i + best.len);
      const after = doc.createTextNode(t.slice(best.i + best.len));
      c.replaceWith(before, mk, after); n += 1; walk({ childNodes: [after] });
    }
  };
  walk(root);
  return [root.innerHTML, n];
}

// kép (térkép) kicsinyítése, hogy a gépen tárolható maradjon
const shrinkImage = (file) => new Promise((ok, bad) => {
  const r = new FileReader(); r.onerror = bad;
  r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 900 / im.width); const c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.72)); }; im.onerror = bad; im.src = r.result; };
  r.readAsDataURL(file);
});

// egyezés a diák válasza és a jegyzet között: a jegyzet kulcsszavaiból mennyi szerepel a válaszban
const keyWords = (t) => [...new Set(String(t).toLowerCase().split(/[^a-záéíóöőúüű0-9]+/).filter((w) => w.length >= 5 || /^\d{3,4}$/.test(w)).map((w) => w.slice(0, 6)))];
const overlap = (ans, note) => { const K = keyWords(note); if (!K.length) return 0; const A = new Set(keyWords(ans)); return Math.round((K.filter((k) => A.has(k)).length / K.length) * 100); };

// A jegyzet alapból teljes képernyőn nyílik, bezárva az oldalba simul. nyitva + setNyitva: a szülő vezérli (könyv); teljes={false}: az oldalon marad.
export default function Cornell({ ch, meta, secs, title, storeKey, subject, szint, teljes = true, nyitva, setNyitva, nyomtatRef }) {
  const [sajat, setSajat] = useState(teljes);
  const nagy = setNyitva ? nyitva : sajat;
  const setNagy = setNyitva || setSajat;
  const doboz = useRef(null);
  const [hova, setHova] = useState(null);
  const art = useMemo(() => artFor({ title, ch, meta, subject }), [title, ch, meta, subject]);
  const base = useMemo(() => buildCornell(ch, meta, secs), [ch, meta, secs]);
  // az előre elkészített (v3) jegyzethez új tároló tartozik: a régi, gépen tárolt változat nem takarja el
  const key = `kortar-cornell${ch?.cornellV >= 3 ? 3 : 2}:${storeKey}`;
  const srKey = `kortar-cornell-sr:${storeKey}`;
  const [mine, setMine] = useState(() => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } });
  const [sr, setSr] = useState(() => { try { return JSON.parse(localStorage.getItem(srKey) || '{}'); } catch { return {}; } });
  const [ui, setUi] = useState('jegyzet'); // jegyzet (csak olvasható) | szerk (Szerkesztés) | tanul (Tanulok) | ellenoriz (Ellenőrzöm magam)
  const [valasztott, setExamLevel] = useExamLevel();
  const examLevel = szint || valasztott; // szint: az emelt kötetben mindig emelt
  const reqRe = useReqMatcher(subject, meta?.from, meta?.to, examLevel);
  const [show, setShow] = useState({}); // Tanulok módban felfedett sorok
  const [ans, setAns] = useState({}); // Ellenőrzöm magam: a diák válaszai
  const [cmp, setCmp] = useState({}); // összehasonlított sorok
  const [only, setOnly] = useState(null); // null | 'ismetles' | 'hianyos'
  const [mode, setMode] = useState('teljes'); // teljes | rovid (füzetbe)
  const [savedAt, setSavedAt] = useState(null);
  const [cards, setCards] = useState(false);
  const [qs, setQs] = useState(null);
  const [fz, setFz] = useState(() => { try { return Number(localStorage.getItem('kortar-cornell-zoom')) || 1; } catch { return 1; } });
  const setZoom = (f) => { const v = Math.round(Math.min(2.2, Math.max(0.8, f)) * 10) / 10; setFz(v); try { localStorage.setItem('kortar-cornell-zoom', String(v)); } catch { /* nincs */ } };
  const data = mine || base;
  const sheet = useRef(null);
  const cells = useRef({});
  const pic = useRef(null);
  const lastCell = useRef(null);
  const [zoom, setZoomOpen] = useState(false);
  const edit = ui === 'szerk';
  // olvasáskor az érettségi követelmények kiemelve, a választott szinten
  const shown = (html) => (edit ? html : highlightHtml(html, reqRe));
  useEffect(() => { setShow({}); setCmp({}); }, [ui]);

  const save = (d) => { setMine(d); try { localStorage.setItem(key, JSON.stringify(d)); setSavedAt(new Date()); } catch { toast('A jegyzet túl nagy (sok kép?) – nem fér el a gépen.', 'bad'); } };
  const reset = () => { if (!confirm('Visszaállítod a gép által készített jegyzetet? A saját módosításaid elvesznek.')) return; setMine(null); try { localStorage.removeItem(key); } catch { /* nincs tárhely */ } toast('Visszaállítottam a gép által készített jegyzetet.', 'ok'); };
  const rate = (i, r) => { const [box, due] = nextDue(r, sr[i]?.box); const n = { ...sr, [i]: { r, box, due } }; setSr(n); try { localStorage.setItem(srKey, JSON.stringify(n)); } catch { /* nincs */ } };

  // füzetbe: rövid változat – soronként legfeljebb 4 pont, a meghatározások első tagmondata
  // középszinten az emelt szintű pontok nem látszanak; szerkesztéskor minden megmarad
  const pontok = (r) => (edit ? r.notes : szintuPontok(r, examLevel));
  const rejtett = (r) => !edit && examLevel !== 'emelt' && csakEmelt(r);
  const notesOf = (r) => (mode === 'rovid' ? pontok(r).slice(0, 4).map((n) => n.split(/[;.](\s|$)/)[0]) : pontok(r));
  const htmlOf = (r) => (r.html != null ? r.html : `<ul>${notesOf(r).map((n) => `<li>${md(n)}</li>`).join('')}</ul>`);
  const plainNotes = (r) => (r.html != null ? textOf(r.html).trim() : notesOf(r).join(' ').replace(/\*\*/g, ''));

  const plain = () => {
    const L = [`CORNELL-JEGYZET – ${title}`, ''];
    for (const r of data.rows.filter((x) => !rejtett(x))) {
      L.push(`▌ ${r.cue}${r.q ? `  (${r.q.replace(/\n/g, ' · ')})` : ''}`);
      if (r.html != null) L.push(`   ${textOf(r.html).trim()}`); else for (const n of notesOf(r)) L.push(`   • ${n.replace(/\*\*/g, '')}`);
      L.push('');
    }
    L.push('ÖSSZEFOGLALÁS:', data.mySum || data.summary);
    return L.join('\n');
  };
  const copy = async () => { try { await navigator.clipboard.writeText(plain()); toast('A jegyzet a vágólapon – beillesztheted bárhová.', 'ok'); } catch { toast('A másolás nem sikerült.', 'bad'); } };
  // nyomtatás: a képernyőtől független, rendezett ív a jegyzet adataiból
  const ev = (y) => (y < 0 ? `Kr. e. ${-y}` : String(y));
  const ivAdat = () => ({
    cim: title, alcim: examLevel === 'emelt' ? 'emelt szint' : 'középszint',
    sorok: data.rows.filter((r) => !rejtett(r)).map((r) => ({ cue: r.cue, q: szintuKerdesek(String(r.q || '').split('\n').filter(Boolean), examLevel).join('\n'), html: highlightHtml(htmlOf(r), reqRe) })),
    osszefoglalo: highlightHtml(esc(data.summary || ''), reqRe), sajat: data.mySum || '',
    idorend: (ch?.periods || []).filter((p) => Number.isFinite(p.from)).map((p) => ({ mikor: p.mikor || (p.to == null || p.to === p.from ? ev(p.from) : `${ev(p.from)}–${ev(p.to)}`), mi: p.label })),
    kovetelmenyek: kovetelmenyLista(sheet.current), abrak: sheet.current?.closest('.cn-print')?.querySelector('.cn-figs'),
  });
  const print = () => cornellNyomtat(ivAdat());
  const ivRef = useRef(ivAdat); ivRef.current = ivAdat;
  if (nyomtatRef) nyomtatRef.current = print;
  // Ctrl+P a leckeoldal Cornell-fülén (a könyvben a teljes fejezet nyomtatódik)
  useEffect(() => ivCtrlP(() => ivRef.current(), () => !!sheet.current?.closest('.study-panel, .cn-print')), []);

  const updRow = (i, patch) => save({ ...data, rows: data.rows.map((r, k) => (k === i ? { ...r, ...patch } : r)) });
  const cellSave = (i) => { const el = cells.current[i]; if (el) updRow(i, { html: el.innerHTML }); };
  const addRow = () => save({ ...data, rows: [...data.rows, { cue: 'Új kérdés', q: '', notes: [], html: '<ul><li>…</li></ul>' }] });
  const delRow = (i) => { if (!confirm('Törlöd ezt a sort?')) return; save({ ...data, rows: data.rows.filter((_, k) => k !== i) }); };

  // a kijelölt szöveg megjelölése színnel (minden módban); radír: a kijelölésben lévő jelölések törlése
  const cellOfSel = () => {
    const sel = window.getSelection(); if (!sel || !sel.rangeCount || sel.isCollapsed) return null;
    const node = sel.getRangeAt(0).commonAncestorContainer;
    const i = Object.keys(cells.current).find((k) => cells.current[k]?.contains(node));
    return i != null ? [Number(i), sel.getRangeAt(0)] : null;
  };
  const mark = (c) => {
    const hit = cellOfSel(); if (!hit) { toast('Előbb jelöld ki egérrel (vagy ujjal) a szót a jegyzetben, aztán válassz színt!', 'bad'); return; }
    const [i, range] = hit;
    if (c) { const m = document.createElement('mark'); m.dataset.c = c; m.appendChild(range.extractContents()); range.insertNode(m); }
    else { cells.current[i].querySelectorAll('mark').forEach((m) => { if (range.intersectsNode(m)) m.replaceWith(...m.childNodes); }); }
    window.getSelection().removeAllRanges();
    cellSave(i);
  };
  const cmd = (c, v) => { if (!edit) return; document.execCommand(c, false, v); if (lastCell.current != null) cellSave(lastCell.current); };
  const suggest = () => {
    let total = 0;
    const rows = data.rows.map((r) => { const [h, n] = suggestMarks(htmlOf(r), ch); total += n; return n ? { ...r, html: h } : r; });
    if (!total) { toast('Nem találtam újabb jelölnivalót.', 'ok'); return; }
    save({ ...data, rows });
    toast(`${total} kifejezést jelöltem meg (évszámok, fogalmak, személyek, helyek, események, okok). A ✖ Radírral bármelyiket levehetsz.`, 'ok');
  };
  const addImage = async (f) => {
    if (!f) return;
    try {
      const url = await shrinkImage(f);
      const i = lastCell.current ?? 0;
      const el = cells.current[i];
      if (el) { el.insertAdjacentHTML('beforeend', `<p><img src="${url}" alt="beillesztett kép" /></p>`); cellSave(i); }
    } catch { toast('A képet nem sikerült beolvasni.', 'bad'); }
  };

  // „Mentor” kérdései a jegyzetből: a megjelölt és kiemelt kifejezésekből kiegészítős kérdések
  const makeQuestions = () => {
    const out = [];
    data.rows.forEach((r, i) => {
      if (rejtett(r)) return;
      const d = document.createElement('div'); d.innerHTML = htmlOf(r);
      d.querySelectorAll('li, p').forEach((li) => {
        const hot = li.querySelector('mark, b, strong');
        const t = li.textContent.trim();
        if (hot && t.length > 20 && t.length < 260) { const w = hot.textContent.trim(); if (w.length > 1) out.push({ i, q: t.replace(w, '_____'), a: w }); }
      });
      if (r.q) r.q.split('\n').filter(Boolean).forEach((q) => out.push({ i, q, a: plainNotes(r).slice(0, 220) }));
    });
    setQs(out.sort(() => Math.random() - 0.5).slice(0, 12));
  };

  const now = Date.now();
  const due = data.rows.map((_, i) => i).filter((i) => sr[i] && sr[i].due <= now);
  const weak = data.rows.map((_, i) => i).filter((i) => ['gyakorolni', 'bizonytalan'].includes(sr[i]?.r));
  const visible = data.rows.map((r, i) => [r, i]).filter(([r, i]) => !rejtett(r) && (only === 'ismetles' ? due.includes(i) : only === 'hianyos' ? weak.includes(i) : true));

  useEffect(() => {
    if (!nagy) return undefined;
    setHova(document.fullscreenElement || document.body);
    const regi = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const elozo = document.activeElement;
    const t = setTimeout(() => doboz.current?.focus({ preventScroll: true }), 0);
    const esc = (e) => { if (e.key === 'Escape' && !document.querySelector('.pz, .cn2-cards-back')) setNagy(false); };
    const ctrlP = ivCtrlP(() => ivRef.current());
    window.addEventListener('keydown', esc);
    return () => { clearTimeout(t); document.body.style.overflow = regi; window.removeEventListener('keydown', esc); ctrlP(); elozo?.focus?.({ preventScroll: true }); };
  }, [nagy]);

  const lap = (
    <div className={`cornell-wrap cn2${nagy ? ' cn2-teljes' : ''}`} ref={doboz} {...(nagy ? { role: 'dialog', 'aria-modal': true, 'aria-label': `Cornell-jegyzet: ${title}`, tabIndex: -1 } : {})}>
      <div className="cn2-top no-print">
        <div className="cn2-modes" role="tablist" aria-label="Üzemmód">
          {[['jegyzet', '📓 Jegyzet'], ['tanul', '📖 Tanulok'], ['ellenoriz', '🙈 Ellenőrzöm magam'], ['szerk', '✏️ Szerkesztés']].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={ui === k} className={ui === k ? 'on' : ''} onClick={() => setUi(k)}>{l}</button>)}
        </div>
        <button type="button" className="btn btn-primary cn2-nagy" onClick={() => setNagy(!nagy)}>{nagy ? '✕ Bezárás' : 'Teljes képernyő'}</button>
        <span className="cn2-saved" title="Automatikus mentés erre a gépre">☁️ {savedAt ? `Mentve ${savedAt.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' })}` : mine ? 'Mentve' : 'Automatikus mentés'}</span>
      </div>
      <div className="cornell-tools no-print">
        <button className="btn btn-sm btn-primary" onClick={() => setZoomOpen(true)} title="Nagyító: mozgasd és nagyítsd ki a jegyzet bármely részét">🔍 Nagyítás, mozgatás</button>
        <button className="btn btn-sm" onClick={print} title="Nyomtatás vagy mentés PDF-be (a nyomtatási ablakban: Mentés PDF-ként)">🖨️ Nyomtatás / PDF</button>
        <div className="seg" role="group" aria-label="Változat">
          <button className={mode === 'teljes' ? 'on' : ''} onClick={() => setMode('teljes')}>Teljes</button>
          <button className={mode === 'rovid' ? 'on' : ''} onClick={() => setMode('rovid')}>✍️ Füzetbe (rövid)</button>
        </div>
        {edit && <button className="btn btn-sm" onClick={suggest} title="Évszámok, fogalmak, személyek, helyek, események és okok automatikus megjelölése">✨ Jelölés-javaslat</button>}
        <button className="btn btn-sm" onClick={makeQuestions}>🦉 Kérdések a jegyzetből</button>
        <button className="btn btn-sm" onClick={() => setCards(true)}>🃏 Tanulókártyák</button>
        <button className={`btn btn-sm${only === 'ismetles' ? ' btn-primary' : ''}`} onClick={() => { setOnly(only === 'ismetles' ? null : 'ismetles'); setUi('tanul'); }} title="Időzített ismétlés: a nehezebben felidézhető kérdések">🔁 Ismétlés ({due.length})</button>
        <button className={`btn btn-sm${only === 'hianyos' ? ' btn-primary' : ''}`} onClick={() => setOnly(only === 'hianyos' ? null : 'hianyos')} title="A 🟡 és 🔴 jelölésű sorok">🚩 Hiányos ({weak.length})</button>
        <button className="btn btn-sm" onClick={copy}>📋 Másolás</button>
        <span className="cn-zoom" role="group" aria-label="Betűméret">
          <button className="btn btn-sm" onClick={() => setZoom(fz - 0.1)} aria-label="Kisebb betű" disabled={fz <= 0.8}>A−</button>
          <span className="small">{Math.round(fz * 100)}%</span>
          <button className="btn btn-sm" onClick={() => setZoom(fz + 0.1)} aria-label="Nagyobb betű" disabled={fz >= 2.2}>A＋</button>
        </span>
        {mine && <button className="btn btn-sm" onClick={reset}>↺ Eredeti</button>}
      </div>
      {zoom && <ContentZoom node={sheet.current} gorgoNagyit onClose={() => setZoomOpen(false)} onPrint={() => { setZoomOpen(false); print(); }} />}
      {qs && (
        <div className="cn2-qs no-print">
          <div className="row space center-v"><b>🦉 Kérdések a jegyzetedből ({qs.length})</b><button className="btn btn-sm" onClick={() => setQs(null)}>✕</button></div>
          {!qs.length ? <p className="small">Jelölj meg néhány kifejezést (vagy kérd a ✨ Jelölés-javaslatot), és abból készítek kérdéseket!</p> : (
            <ol>{qs.map((x, k) => <li key={k}>{x.q}<details><summary>Válasz</summary>{x.a}</details></li>)}</ol>
          )}
        </div>
      )}
      <div className="cornell-print" ref={sheet} onDoubleClick={(e) => { if (ui === 'jegyzet' && !e.target.closest('button, a, .mm, svg, canvas')) { window.getSelection()?.removeAllRanges(); setZoomOpen(true); } }}>
      <Timeline periods={periodsOf(ch, meta)} />
      <div className="cornell cn2-sheet" style={fz !== 1 ? { fontSize: `${fz}em` } : undefined}>
        <div className="cornell-head"><b>{title}</b><span>Név: ………………… · Dátum: ………………</span></div>
        <div className="cn2-bar">
          <span className="cn2-bar-l"><span className="cn2-ic">?</span> Kérdések és kulcsszavak</span>
          <span className="cn2-bar-r"><span className="cn2-ic">✎</span> Jegyzetek
            {edit && <span className="cn2-tools no-print" onMouseDown={(e) => e.preventDefault()}>
              <button type="button" title="Félkövér" onClick={() => cmd('bold')}><b>B</b></button><button type="button" title="Dőlt" onClick={() => cmd('italic')}><i>I</i></button>
              {MARKS.map(([k, l, c]) => <button key={k} type="button" className="cn2-hl" title={`Jelölés: ${l}`} style={{ '--hl': c }} onClick={() => mark(k)}>🖍</button>)}
              <button type="button" title="Jelölés levétele (radír)" onClick={() => mark(null)}>✖</button>
              <button type="button" title="Felsorolás" onClick={() => cmd('insertUnorderedList')}>•≡</button><button type="button" title="Számozott lista" onClick={() => cmd('insertOrderedList')}>1≡</button><button type="button" title="Kép vagy térkép beillesztése" onClick={() => pic.current?.click()}>🖼️</button>
            </span>}
          </span>
        </div>
        {edit ? <div className="cn2-legend no-print">{MARKS.map(([k, l, c]) => <span key={k}><i style={{ background: c }} />{l}</span>)}</div>
          : <div className="cn2-legend cn2-reqlegend no-print"><ReqLegend level={examLevel} setLevel={szint ? null : setExamLevel} /><button type="button" className="btn btn-sm" onClick={() => setUi('szerk')}>✏️ Módosítanám</button></div>}
        <input ref={pic} type="file" accept="image/*" hidden onChange={(e) => { addImage(e.target.files?.[0]); e.target.value = ''; }} />
        {only && <p className="cn2-filter no-print">{only === 'ismetles' ? `🔁 Ismétlés: ${due.length} esedékes kérdés` : `🚩 Hiányos ismeretek: ${weak.length} sor`} <button className="btn btn-sm" onClick={() => setOnly(null)}>Mindet mutasd</button></p>}
        {visible.map(([r, i]) => {
          const hidden = ui === 'tanul' && !show[i];
          const st = sr[i]?.r;
          return (
            <div key={i} className={`cornell-row cn2-row${st ? ` rate-${st}` : ''}`}>
              <div className="cornell-cue">
                {edit ? <input className="cn2-in cn2-cue" value={r.cue} onChange={(e) => updRow(i, { cue: e.target.value })} aria-label="Kulcsszó" /> : <b>{r.cue}</b>}
                {edit ? <textarea className="cn2-in" value={r.q} onChange={(e) => updRow(i, { q: e.target.value })} rows={r.q ? 2 : 1} placeholder="Kérdés (nem kötelező)…" aria-label="Kérdés" /> : r.q && szintuKerdesek(r.q.split('\n').filter(Boolean), examLevel).map((q, k) => <span key={k} className="cornell-q">❓ {q}</span>)}
                <span className="cn2-rate no-print" role="group" aria-label="Mennyire tudod?">
                  {RATE.map(([k, ic, l]) => <button key={k} type="button" title={l} className={st === k ? 'on' : ''} onClick={() => rate(i, k)}>{ic}</button>)}
                </span>
                {edit && <button type="button" className="cn2-del no-print" onClick={() => delRow(i)} title="Sor törlése">🗑</button>}
              </div>
              <div className={`cornell-notes${hidden ? ' covered' : ''}`} onClick={() => ui === 'tanul' && !show[i] && setShow((s) => ({ ...s, [i]: true }))}>
                {hidden && <span className="cornell-cover no-print">Mondd fel! – kattints a felfedéshez</span>}
                {ui === 'ellenoriz' && !cmp[i] ? (
                  <div className="cn2-check no-print">
                    <textarea className="cn2-in" rows={3} placeholder="Írd le, mit tudsz erről – a jegyzet közben rejtve van." value={ans[i] || ''} onChange={(e) => setAns((a) => ({ ...a, [i]: e.target.value }))} />
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => setCmp((c) => ({ ...c, [i]: true }))}>Összehasonlítom a jegyzettel</button>
                  </div>
                ) : (
                  <>
                    {ui === 'ellenoriz' && <div className="cn2-cmp no-print"><b>A válaszod:</b> {ans[i] || '–'} <span className="cn2-pct">kulcsszavak egyezése: {overlap(ans[i] || '', plainNotes(r))}%</span><span className="small"> – értékeld magad a bal oldali színekkel!</span></div>}
                    <div ref={(el) => { cells.current[i] = el; }} className="cn2-cell" contentEditable={edit} suppressContentEditableWarning spellCheck={edit}
                      onFocus={() => { lastCell.current = i; }} onBlur={() => edit && cellSave(i)}
                      key={edit ? 'e' : 'r'} dangerouslySetInnerHTML={{ __html: shown(htmlOf(r)) }} />
                  </>
                )}
              </div>
            </div>
          );
        })}
        {edit && !only && <button type="button" className="cn2-add no-print" onClick={addRow}>＋ Új kérdés</button>}
        <div className={`cornell-sum cn2-sum${art ? ' has-art' : ''}`}>
          <div className="cn2-sumbody">
            <b>📜 Összefoglalás</b>
            {edit ? <p key={`${storeKey}:e`} className="cn2-sumtxt editable" contentEditable suppressContentEditableWarning spellCheck title="Ide kattintva átírhatod" onBlur={(e) => { const t = e.currentTarget.innerText.trim(); if (t !== (data.summary || '').trim()) save({ ...data, summary: t }); }}>{data.summary}</p>
              : <p key={`${storeKey}:r`} className="cn2-sumtxt" dangerouslySetInnerHTML={{ __html: shown(esc(data.summary || '')) }} />}
            {edit ? (
              <details className="cn2-model" open={!!data.mySum}>
                <summary>✍️ Saját szavaimmal is összefoglalom</summary>
                <textarea className="cn2-in cn2-own" rows={3} placeholder="Mi volt a három legfontosabb gondolat?" value={data.mySum || ''} onChange={(e) => save({ ...data, mySum: e.target.value })} />
              </details>
            ) : data.mySum ? <p className="cn2-mysum"><b>✍️ Saját összefoglalóm:</b> {data.mySum}</p> : null}
          </div>
          {art && <img className="cn2-art" src={art.src} alt="" title={art.alt} aria-hidden="true" loading="lazy" draggable="false" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
        </div>
      </div>
      <MindMap map={mindmapOf(ch, meta)} storeKey={storeKey} />
      </div>
      {cards && <Cards rows={data.rows.filter((r) => !rejtett(r))} htmlOf={(r) => shown(htmlOf(r))} sr={sr} rate={rate} onClose={() => setCards(false)} />}
    </div>
  );
  return nagy && hova ? createPortal(lap, hova) : lap;
}

// tanulókártyák: elöl a kulcsszó és a kérdés, hátul a jegyzet; a nehezebbek előre kerülnek
function Cards({ rows, htmlOf, sr, rate, onClose }) {
  const order = useMemo(() => rows.map((_, i) => i).sort((a, b) => ({ gyakorolni: 0, bizonytalan: 1, undefined: 2, tudom: 3 }[sr[a]?.r] ?? 2) - ({ gyakorolni: 0, bizonytalan: 1, undefined: 2, tudom: 3 }[sr[b]?.r] ?? 2)), []);
  const [k, setK] = useState(0);
  const [flip, setFlip] = useState(false);
  const i = order[k]; const r = rows[i];
  const next = (rt) => { if (rt) rate(i, rt); setFlip(false); setK((x) => (x + 1) % order.length); };
  return (
    <div className="cn2-cards-back no-print" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cn2-cards" role="dialog" aria-label="Tanulókártyák">
        <div className="row space center-v"><b>🃏 Tanulókártyák · {k + 1}/{order.length}</b><button className="btn btn-sm" onClick={onClose}>✕</button></div>
        <button type="button" className={`cn2-card${flip ? ' flip' : ''}`} onClick={() => setFlip((f) => !f)}>
          {!flip ? <span className="cn2-front"><b>{r.cue}</b>{r.q && <span>{r.q.split('\n')[0]}</span>}<small>Kattints a megfordításhoz</small></span>
            : <span className="cn2-backside" dangerouslySetInnerHTML={{ __html: htmlOf(r) }} />}
        </button>
        <div className="row gap wrap center">{RATE.map(([key, ic, l]) => <button key={key} type="button" className="btn" onClick={() => next(key)}>{ic} {l}</button>)}<button type="button" className="btn btn-ghost" onClick={() => next(null)}>Kihagyom →</button></div>
      </div>
    </div>
  );
}
