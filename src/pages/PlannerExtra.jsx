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
  const [art, setArt] = useState(null);
  const [busy, setBusy] = useState(false);
  const boxes = d.outline.slice(0, 4);
  const pic = imgs[0];
  const brief = () => [
    `CÍM: ${title.toUpperCase()}`, meta.summary ? `ALCÍM: ${cut(meta.summary, 90)}` : '',
    ...boxes.map((o, i) => `${i + 1}. ${o.h.toUpperCase()}\n${o.points.slice(0, 4).map((p) => `• ${shortPoint(p, 12)}`).join('\n')}`),
    `${boxes.length + 1}. FONTOS SZEMÉLYEK ÉS FOGALMAK\n${[...d.people.slice(0, 4).map((p) => `${p.n} – ${cut(p.x, 50)}`), ...d.concepts.slice(0, 3).map((c) => `${c.t} – ${cut(c.x, 50)}`)].join('\n')}`,
    meta.summary ? `ÖSSZEFOGLALÓ: ${cut(meta.summary, 180)}` : '',
    `IDŐVONAL: ${d.dates.slice(0, 6).map((x) => `${x.when} – ${cut(x.e, 40)}`).join(' | ')}`,
    `KIS RAJZOK FELIRATTAL: ${[...d.concepts.slice(0, 5).map((c) => c.t)].join(', ')}`,
  ].filter(Boolean).join('\n\n');
  const draw = async () => {
    setBusy(true);
    try { setArt(await askAI({ action: 'image', kind: 'poster', brief: brief() })); } catch (e) { toast(e.message, 'bad'); } finally { setBusy(false); }
  };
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
        <button className="btn btn-primary" disabled={busy} onClick={draw}>{busy ? <><span className="spinner" /> Rajzolás (kb. fél perc)…</> : '🖌️ Rajzolt plakát generálása (MI)'}</button>
        <small className="muted">A Gemini képmodellje kézzel rajzolt, színezett plakátot készít ugyanebből a vázlatból. A képen lévő szöveget mindig ellenőrizd! (fizetős Gemini-keret kell hozzá)</small>
        {art?.url && <figure className="il-art"><img src={art.url} alt={`Illusztrált vázlat: ${title}`} /><a className="btn btn-sm" href={art.url} download target="_blank" rel="noreferrer">⬇ Kép letöltése</a></figure>}
      </div>
    </div>
  );
}

// ---------- 2. Képregény ----------
export function Kepregeny({ d, title }) {
  const [c, setC] = useState(null);
  const [n, setN] = useState(6);
  const [busy, setBusy] = useState('');
  const [art, setArt] = useState(null);
  const notes = [...d.outline.map((o) => `${o.h}: ${o.points.join('; ')}`), `Évszámok: ${d.dates.map((x) => `${x.when} ${x.e}`).join('; ')}`, `Személyek: ${d.people.map((p) => p.n).join(', ')}`, `Fogalmak: ${d.concepts.map((x) => x.t).join(', ')}`].join('\n');
  const make = async () => {
    setBusy('A Mentor megírja a képregény forgatókönyvét…'); setArt(null);
    try { setC(await askAI({ action: 'comic', title, notes, panels: n })); } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };
  const draw = async () => {
    setBusy('A képregény megrajzolása (kb. fél perc)…');
    const brief = [`CÍM: ${c.title}`, `SZEREPLŐK: ${c.characters.map((x) => `${x.name} (${x.look})`).join('; ')}`,
      ...c.panels.map((p, i) => `${i + 1}. KOCKA – kép: ${p.scene}\nNarrátor: „${p.caption}”\n${p.who}: „${p.says}”`)].join('\n\n');
    try { setArt(await askAI({ action: 'image', kind: 'comic', panels: c.panels.length, brief })); } catch (e) { toast(e.message, 'bad'); } finally { setBusy(''); }
  };
  return (
    <div>
      <div className="row gap wrap center-v no-print mb">
        <b>Kockák:</b>
        <div className="seg">{[4, 6, 8].map((k) => <button key={k} className={n === k ? 'on' : ''} onClick={() => setN(k)}>{k}</button>)}</div>
        <button className="btn btn-primary" disabled={!!busy} onClick={make}>{c ? '🔄 Új képregény' : '💬 Képregény generálása'}</button>
        {c && <button className="btn" disabled={!!busy} onClick={draw}>🖌️ Megrajzolás képként (MI)</button>}
      </div>
      {busy && <div className="notice no-print"><span className="spinner" /> {busy}</div>}
      {!c && !busy && <p className="muted">A fejezet vázlatából {n} kockás, korhű képregény készül: narrátorszöveg, szövegbuborékok, minden kockában egy megjegyzendő évszám, fogalom vagy név. Utána kérésre képként is megrajzolható.</p>}
      {c && (
        <>
          <h3 className="kr-title">{c.title}</h3>
          <div className="kr-grid">
            {c.panels.map((p, i) => (
              <div key={i} className="kr-panel">
                <div className="kr-cap"><b>{i + 1}.</b> {p.caption}</div>
                <div className="kr-scene"><span className="kr-ico">{p.icon}</span><small>{p.scene}</small></div>
                <div className="kr-bubble"><b>{p.who}:</b> „{p.says}”</div>
              </div>
            ))}
          </div>
          {c.lesson && <p className="kr-lesson">💡 {c.lesson}</p>}
        </>
      )}
      {art?.url && <figure className="il-art"><img src={art.url} alt={`Képregény: ${title}`} /><a className="btn btn-sm no-print" href={art.url} download target="_blank" rel="noreferrer">⬇ Kép letöltése</a></figure>}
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
