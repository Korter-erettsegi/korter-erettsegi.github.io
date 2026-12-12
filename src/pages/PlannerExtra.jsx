// Az Óratervező további vázlattípusai: illusztrált vázlat (plakát), képregény, órai jegyzet a füzetbe,
// ok–okozati lánc, 5 kérdéses vázlat és kivágható tanulókártyák.
import { useState } from 'react';
import { askAI } from '../ai.js';
import { toast } from '../hero.jsx';

const cut = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
// rövid vázlatpont: „Fej: részlet” → a fej + a részlet első szavai
export const shortPoint = (p, words = 10) => {
  const t = String(p || '').replace(/\s+/g, ' ').trim();
  const w = t.split(' ');
  return w.length <= words ? t : `${w.slice(0, words).join(' ')}…`;
};

// témához illő rajzocska (emoji) kulcsszó alapján
const ICONS = [
  [/király|uralkod|korona|fejedelem|császár|trón/i, '👑'], [/csata|háború|hadjárat|ostrom|harc|katon|had\b|hadsereg/i, '⚔️'],
  [/ló|lovas|lovasság|nomád|állattart/i, '🐎'], [/vándorl|költöz|út(vonal)?\b|felfedez/i, '🧭'], [/sátor|jurta/i, '⛺'],
  [/egyház|templom|kereszt|pápa|szerzetes|vallás|hit\b/i, '⛪'], [/vár\b|várak|erőd/i, '🏰'], [/hajó|tenger|flott|kikötő/i, '⛵'],
  [/gyár|ipar|gép|üzem/i, '🏭'], [/vasút|vonat|mozdony/i, '🚂'], [/pénz|kereskedel|piac|adó|hitel|bank/i, '💰'],
  [/föld|mezőgazd|gabon|jobbágy|paraszt|termés|búza/i, '🌾'], [/törvény|alkotmány|szerződés|rendelet|oklevél|bulla/i, '📜'],
  [/forradalom|felkelés|lázadás/i, '🔥'], [/város|polgár|urbaniz/i, '🏙️'], [/tudomány|találmány|felfedezés/i, '🔬'],
  [/könyv|kultúr|iskola|nyomtat|irodalom/i, '📚'], [/népesség|lakosság|társadalom|nép\b/i, '👥'], [/térkép|határ|terület/i, '🗺️'],
  [/olaj|kőolaj|energia|szén/i, '⛽'], [/víz|folyó|tó\b|csapadék/i, '💧'], [/éghajlat|időjárás|szél|hőmérséklet/i, '🌦️'],
  [/hegy|hegység|domb/i, '⛰️'], [/vulkán|lemez|földrengés/i, '🌋'], [/demokrácia|választás|népgyűlés|parlament|országgyűlés/i, '🗳️'],
  [/kard|szablya|íj|fegyver/i, '🗡️'], [/rabszolga|szolga/i, '⛓️'], [/sport|olimpia/i, '🏅'], [/építészet|épület|piramis|szentély/i, '🏛️'],
];
export const iconFor = (text, i = 0, head = '') => (ICONS.find(([re]) => re.test(head)) || ICONS.find(([re]) => re.test(text)) || [null, ['📌', '⭐', '🔎', '💡', '🧩', '📍'][i % 6]])[1];
const COLORS = ['#2e6db4', '#c0392b', '#c47a12', '#6b4fa3', '#2f8a5b'];

// ---------- 1. Illusztrált vázlat (plakát) ----------
export function Illusztralt({ d, meta, title, imgs = [] }) {
  const boxes = d.outline.slice(0, 4);
  const [ill, setIll] = useState(false);
  const pic = imgs[0] || (ill ? { url: freeImage(`${meta.title || title}, ${boxes.map((o) => o.h).join(', ')}. Wide illustrated scene for a school history poster. ${COMIC_STYLE}`, 7, 768, 512), caption: '' } : null);
  return (
    <div className="il-wrap">
      <div className="il-poster">
        <div className="il-title"><span className="il-ico">{iconFor(title)}</span><div><h3>{title.toUpperCase()}</h3>{meta.summary && <p>{cut(meta.summary, 110)}</p>}</div><span className="il-ico">{iconFor(`${title} ${d.concepts.map((c) => c.t).join(' ')}`, 3)}</span></div>
        <div className="il-grid">
          {boxes.map((o, i) => (
            <section key={i} className="il-box" style={{ '--c': COLORS[i % COLORS.length] }}>
              <h4>{i + 1}. {o.h.toUpperCase()}</h4>
              <div className="il-inner">
                <ul>{o.points.slice(0, 4).map((p, j) => <li key={j}>{shortPoint(p, 13)}</li>)}</ul>
                {i === 1 && pic ? <figure><img src={pic.url} alt="" />{pic.caption && <figcaption>{pic.caption}</figcaption>}</figure> : <span className="il-big">{iconFor(o.points.join(' '), i, o.h)}</span>}
              </div>
            </section>
          ))}
          <section className="il-box il-wide" style={{ '--c': COLORS[4] }}>
            <h4>{boxes.length + 1}. FONTOS SZEMÉLYEK ÉS FOGALMAK</h4>
            <ol>{[...d.people.slice(0, 4).map((p) => [p.n, p.x]), ...d.concepts.slice(0, 4).map((c) => [c.t, c.x])].map(([a, b], i) => <li key={i}><b>{a}</b> – {cut(b, 70)}</li>)}</ol>
          </section>
          {meta.summary && <section className="il-box il-sum" style={{ '--c': COLORS[1] }}><h4>ÖSSZEFOGLALÓ</h4><p>{cut(meta.summary, 220)}</p></section>}
        </div>
        {d.dates.length > 0 && (
          <div className="il-tl"><b>IDŐVONAL – Fontos évszámok</b>
            <div className="il-tl-row">{d.dates.slice(0, 6).map((x, i) => <div key={i}><span>{x.when}</span><small>{cut(x.e, 38)}</small></div>)}</div>
          </div>
        )}
        <div className="il-strip">{d.concepts.slice(0, 6).map((c, i) => <div key={i}><span>{iconFor(`${c.t} ${c.x}`, i)}</span><small>{c.t}</small></div>)}</div>
      </div>
      <div className="il-ai no-print">
        {!imgs.length && !ill && <button className="btn" onClick={() => setIll(true)}>🖌️ Rajzolt illusztráció a plakátra (ingyenes)</button>}
        <small className="muted">A kép a feltöltött anyagokból jön; ha nincs, egy ingyenes képgeneráló rajzol egyet. Nyomtatás / PDF gombbal menthető, Canvába PDF-ként importálható.</small>
      </div>
    </div>
  );
}

// ---------- 2. Képregény ----------
// A kockák rajza ingyenes, kulcs nélküli képgenerálóval (Pollinations) készül, felirat nélkül;
// a narrátorszöveget és a szövegbuborékokat a KorTér teszi rá – így a magyar szöveg mindig hibátlan.
const COMIC_STYLE = 'colored European historical comic book panel, bold black ink outlines and pen hatching, hand-inked graphic novel art, flat watercolor colors over ink, adult characters with realistic proportions, mustached men, period-accurate clothing, weapons and architecture, cinematic composition, detailed background, no text, no letters, no words, no speech bubbles, no captions, no signature';
export const freeImage = (prompt, seed, w = 768, h = 640) => `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt.slice(0, 900))}?width=${w}&height=${h}&seed=${seed}&nologo=true&model=flux`;

function Panel({ p, i, go, onDone, era, cast }) {
  const [st, setSt] = useState('wait'); // wait | load | ok | err
  const [k, setK] = useState(0);
  // foglalt ingyenes szervernél automatikusan újrapróbálja (k = próbálkozás)
  const src = go ? `${freeImage(`${p.scene}. ${cast}. ${era}. ${COMIC_STYLE}`, 1000 + i * 17)}&r=${k}` : null;
  return (
    <div className={`kr-panel kr-${i % 3 === 2 ? 'wide' : 'n'}`}>
      <div className="kr-art">
        {src && <img src={src} alt={p.scene} crossOrigin="anonymous" onLoad={() => { setSt('ok'); onDone(); }} onError={() => { if (k < 5) { setSt('load'); setTimeout(() => setK((x) => x + 1), 46000); } else { setSt('err'); onDone(); } }} onLoadStart={() => setSt('load')} />}
        {st !== 'ok' && <div className="kr-ph">{st === 'err' ? <>⚠️ Nem jött kép <button className="btn btn-sm no-print" onClick={() => { setSt('wait'); setK(k + 1); }}>Újra</button></> : <><span className="kr-ico">{p.icon}</span>{go ? <small><span className="spinner" /> rajzolás…</small> : <small>sorra kerül…</small>}</>}</div>}
      </div>
      <div className="kr-cap">{p.caption}</div>
      {p.says && <div className={`kr-bubble ${i % 2 ? 'kr-left' : 'kr-right'}`}>{p.who && <small>{p.who}:</small>} {p.says}</div>}
    </div>
  );
}

export function Kepregeny({ d, title, meta = {} }) {
  const [c, setC] = useState(null);
  const [n, setN] = useState(6);
  const [busy, setBusy] = useState('');
  const [done, setDone] = useState(0); // a képek egymás után töltődnek (az ingyenes generátor egyszerre egyet rajzol)
  const era = meta.from != null ? `historical period around year ${meta.from < 0 ? `${-meta.from} BC` : meta.from}${meta.to && meta.to !== meta.from ? `–${meta.to}` : ''}` : '';
  const notes = [...d.outline.map((o) => `${o.h}: ${o.points.join('; ')}`), `Évszámok: ${d.dates.map((x) => `${x.when} ${x.e}`).join('; ')}`, `Személyek: ${d.people.map((p) => p.n).join(', ')}`, `Fogalmak: ${d.concepts.map((x) => x.t).join(', ')}`,
    '\nSTÍLUS: klasszikus magyar történelmi képregény (mint Zórád Ernő vagy Cs. Horváth Tibor képregényei): a narrátorszöveg lehet 1–2 tartalmas mondat konkrét helynevekkel, évszámokkal és nevekkel; a szövegbuborék élő, korhű, időnként ironikus.',
    'FONTOS: a „scene” mezőt ANGOLUL írd, részletesen (helyszín, napszak, szereplők ruhája, fegyverei, mozdulatai, a kép kompozíciója), mert egy képgenerátor rajzolja meg; a characters „look” mezőjét is angolul. Minden más mező magyarul.'].join('\n');
  const make = async () => {
    setBusy('A Mentor megírja a képregény forgatókönyvét…'); setDone(0);
    try { setC(await askAI({ action: 'comic', title, notes, panels: n })); } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };
  const cast = c ? c.characters.map((x) => `${x.name}: ${x.look}`).join('; ') : '';
  const save = async () => {
    const el = document.getElementById('kr-page'); if (!el) return;
    setBusy('Kép készítése…');
    try {
      const { toPng } = await import('html-to-image');
      const url = await toPng(el, { pixelRatio: 2, backgroundColor: '#fffdf7', cacheBust: false });
      const a = document.createElement('a'); a.href = url; a.download = `Kepregeny - ${title}.png`; a.click();
    } catch { toast('A kép mentése nem sikerült – használd a Nyomtatás / PDF gombot.', 'bad'); } finally { setBusy(''); }
  };
  return (
    <div>
      <div className="row gap wrap center-v no-print mb">
        <b>Kockák:</b>
        <div className="seg">{[4, 6, 8].map((k) => <button key={k} className={n === k ? 'on' : ''} onClick={() => setN(k)}>{k}</button>)}</div>
        <button className="btn btn-primary" disabled={!!busy} onClick={make}>{c ? '🔄 Új képregény' : '💬 Színes képregény készítése'}</button>
        {c && <button className="btn" disabled={!!busy || done < c.panels.length} onClick={save}>⬇ Mentés képként (PNG)</button>}
      </div>
      {busy && <div className="notice no-print"><span className="spinner" /> {busy}</div>}
      {!c && !busy && <p className="muted">A fejezetből {n} kockás, színes, kézzel rajzolt hatású történelmi képregény készül: a forgatókönyvet a Mentor írja, a kockákat egy ingyenes képgeneráló rajzolja meg (felirat nélkül), a narrátorszöveget és a szövegbuborékokat a KorTér teszi rá. Az ingyenes generátor 45 másodpercenként egy képet rajzol, így egy 6 kockás képregény kb. 5 perc.</p>}
      {c && done < c.panels.length && <div className="notice no-print"><span className="spinner" /> Rajzolás: {done} / {c.panels.length} kocka kész. Az ingyenes képgeneráló 45 másodpercenként egy képet rajzol – kb. {Math.ceil(((c.panels.length - done) * 50) / 60)} perc van hátra. Közben nyugodtan olvasd a kockák szövegét!</div>}
      {c && (
        <div id="kr-page" className="kr-page">
          <h3 className="kr-title">{c.title}</h3>
          <div className="kr-grid">
            {c.panels.map((p, i) => <Panel key={`${c.title}-${i}`} p={p} i={i} go={i <= done} onDone={() => setTimeout(() => setDone((x) => Math.max(x, i + 1)), i + 1 < c.panels.length ? 46000 : 0)} era={era} cast={cast} />)}
          </div>
          {c.lesson && <p className="kr-lesson">💡 {c.lesson}</p>}
        </div>
      )}
      {c && <p className="small muted no-print mt-s">A képeket az ingyenes Pollinations generátor rajzolja; ha egy kocka nem sikerül, az „Újra” gombbal új változatot kérhetsz. A rajzokon néha előfordulhat korhűtlen részlet – órán érdemes rákérdezni: „Mi nem stimmel a képen?”</p>}
    </div>
  );
}

// ---------- 3. Órai jegyzet a füzetbe ----------
export function Jegyzet({ d, meta, title }) {
  const today = new Date().toLocaleDateString('hu-HU');
  const terms = new Set(d.terms.map((t) => t.toLowerCase()));
  const u = (txt) => String(txt).split(/(\s+)/).map((w, i) => (terms.has(w.replace(/[.,;:()]/g, '').toLowerCase()) ? <u key={i}>{w}</u> : w));
  return (
    <div className="jg-paper">
      <div className="jg-top"><span>{today}</span><span>{meta.pages ? `tk. ${meta.pages}. o.` : ''}</span></div>
      <h3 className="jg-title">{title}</h3>
      {d.outline.map((o, i) => (
        <div key={i} className="jg-sec">
          <p className="jg-h">{i + 1}. {o.h}</p>
          {o.points.slice(0, 3).map((p, j) => <p key={j} className="jg-p">– {u(shortPoint(p, 11))}</p>)}
        </div>
      ))}
      <div className="jg-box">
        <p className="jg-h">Jegyezd meg!</p>
        {d.dates.slice(0, 5).map((x, i) => <p key={i} className="jg-p"><b>{x.when}</b> – {cut(x.e, 60)}</p>)}
        {d.concepts.slice(0, 4).map((c, i) => <p key={`c${i}`} className="jg-p"><u>{c.t}</u>: {cut(c.x, 70)}</p>)}
      </div>
      {meta.summary && <p className="jg-p jg-sum"><b>Összefoglalás:</b> {cut(meta.summary, 200)}</p>}
      <p className="jg-p"><b>Kérdés a következő órára:</b> {d.causes[0] ? `Hogyan vezetett ez: „${cut(d.causes[0].cause, 60)}” ehhez: „${cut(d.causes[0].effect, 70)}”?` : `Mi volt a legfontosabb következménye: ${title}?`}</p>
    </div>
  );
}

// ---------- 4. Ok–okozati lánc ----------
export function OkLanc({ d }) {
  const chain = d.causes.length ? d.causes : d.outline.map((o, i) => ({ cause: o.h, effect: d.outline[i + 1]?.h || o.points[0] || '' })).slice(0, -1);
  return (
    <div className="ok-flow">
      {chain.map((c, i) => (
        <div key={i} className="ok-row">
          <div className="ok-box ok-c"><small>OK</small>{c.cause}</div>
          <div className="ok-arrow">➜</div>
          <div className="ok-box ok-e"><small>KÖVETKEZMÉNY</small>{c.effect}</div>
        </div>
      ))}
      <p className="small mt-s">Mondd el így: „<i>…, ezért / emiatt / ennek következtében …</i>” – ez az érettségin a <b>rögzítés + megállapítás</b>.</p>
    </div>
  );
}

// ---------- 5. Öt kérdéses vázlat ----------
export function OtKerdes({ d, meta, title }) {
  const Q = [
    ['👤 Ki?', d.people.slice(0, 4).map((p) => `${p.n} – ${cut(p.x, 60)}`)],
    ['❓ Mi történt?', d.outline.slice(0, 4).map((o) => o.h)],
    ['📅 Mikor?', d.dates.slice(0, 5).map((x) => `${x.when} – ${cut(x.e, 50)}`)],
    ['📍 Hol?', d.places.slice(0, 4).map((p) => `${p.n} – ${cut(p.x, 50)}`)],
    ['🔎 Miért?', d.causes.slice(0, 3).map((c) => c.cause)],
    ['➜ Mi lett belőle?', d.causes.slice(0, 3).map((c) => c.effect)],
  ];
  return (
    <div className="w5">
      <div className="w5-center">{title}{meta.from != null && <small>{meta.from < 0 ? `Kr. e. ${-meta.from}` : meta.from}–{meta.to < 0 ? `Kr. e. ${-meta.to}` : meta.to}</small>}</div>
      {Q.map(([h, items], i) => <div key={i} className="w5-box"><h4>{h}</h4><ul>{items.length ? items.map((t, j) => <li key={j}>{t}</li>) : <li className="muted">………………………</li>}</ul></div>)}
    </div>
  );
}

// ---------- 6. Tanulókártyák (kivágható) ----------
export function Kartyak({ d }) {
  const cards = [...d.dates.map((x) => [x.when, x.e, '📅']), ...d.concepts.map((c) => [c.t, c.x, '📖']), ...d.people.map((p) => [p.n, p.x, '👤']), ...d.places.map((p) => [p.n, p.x, '📍'])].slice(0, 24);
  return (
    <>
      <p className="small no-print">Nyomtasd ki, vágd szét a vonalak mentén, és hajtsd félbe: elöl a kérdés, hátul a válasz.</p>
      <div className="kt-grid">{cards.map(([a, b, ic], i) => <div key={i} className="kt-card"><div className="kt-front"><span>{ic}</span><b>{a}</b></div><div className="kt-back">{cut(b, 150)}</div></div>)}</div>
    </>
  );
}
