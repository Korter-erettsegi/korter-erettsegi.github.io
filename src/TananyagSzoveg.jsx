import React, { useMemo } from 'react';
import { REQ_CATS, buildCategoryMatchers, collectReqs, highlightHtml, useExamLevel, useReqItems } from './reqHighlight.js';
import { bekezdesHtml, mondatok, soron, szakaszok, technikaiLeiras } from './tagolas.js';
import './pages/tananyag-tagolas.css';

// Tagolt tananyagszöveg középiskolásoknak.
// Váz: bevezető az érettségi jelentőségéről, alcímek, rövid bekezdések,
// a végén kulcsfogalmak, évszámok, topográfia és személyek listája.
// Kiemelés csak érettségi követelményre jár, középszinten csak középszintű elemre.
// fajta: 'erettsegi' | 'alt' (általános iskola: nincs szintválasztó, csak középszintű elem) | 'egyetem' (nincs érettségi kiemelés)

export function ReqLegend({ level, setLevel }) {
  return (
    <div className="tt-legend" role="group" aria-label="Kiemelések jelmagyarázata">
      <strong className="req">Érettségi követelmény</strong><strong className="req req-evszam">Évszám</strong>
      {setLevel && (
        <span className="tt-level" role="group" aria-label="Vizsgaszint">
          <button type="button" className={level === 'kozep' ? 'on' : ''} aria-pressed={level === 'kozep'} onClick={() => setLevel('kozep')}>Középszint</button>
          <button type="button" className={level === 'emelt' ? 'on' : ''} aria-pressed={level === 'emelt'} onClick={() => setLevel('emelt')}>Emelt szint</button>
        </span>
      )}
    </div>
  );
}

const shortDef = (x) => {
  const s = mondatok(x)[0] || '';
  return s.length > 180 ? `${s.slice(0, 177)}…` : s;
};

// „1. …”, „b) …”: a saját jelölése elé nem kell pont
const SZAMOS = /^(?:<[^>]+>)*(?:\d{1,2}[.)]|[a-z][.)])\s/;
function Blokk({ b, html }) {
  const H = (s) => ({ dangerouslySetInnerHTML: { __html: html(s) } });
  if (b.t === 'p') return <p className="tt-para" {...H(b.html || bekezdesHtml(b.mondatok))} />;
  if (b.t === 'ul' && b.html) return <ul className="tt-list">{b.html.map((e, i) => <li key={i} className={SZAMOS.test(e) ? 'tt-szamos' : undefined} {...H(e)} />)}</ul>;
  if (b.t === 'feliratok') return <ul className="tt-feliratok">{b.html.map((e, i) => <li key={i} {...H(e)} />)}</ul>;
  if (b.t === 'idezet') return <blockquote className="tt-idezet" {...H(soron(b.szoveg))} />;
  if (b.t === 'tabla') return (
    <div className="tt-tabla" tabIndex={0} role="region" aria-label="Táblázat">
      <table>
        <thead><tr>{b.fej.map((c, i) => <th key={i} {...H(soron(c))} />)}</tr></thead>
        <tbody>{b.sorok.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} {...H(soron(c))} />)}</tr>)}</tbody>
      </table>
    </div>
  );
  if (b.t === 'ol') return <ol className="tt-list">{b.elemek.map((e, i) => <li key={i} value={b.szamok[i]} {...H(soron(e))} />)}</ol>;
  return <ul className={b.t === 'sorok' ? 'tt-list tt-sorok' : 'tt-list'}>{b.elemek.map((e, i) => <li key={i} {...H(soron(e))} />)}</ul>;
}

const TETEL = 14; // ennyi elem látszik kategóriánként, a többi lenyitható

// body: nyers szöveg, vagy kesz: { secs, text } már tagolt szakaszok (PDF-ből kinyert lecke)
export default function TananyagSzoveg({ body, kesz, summary, subject, from, to, fajta = 'erettsegi', emelt, szint }) {
  const [valasztott, setLevel] = useExamLevel();
  const level = szint || (fajta === 'alt' ? 'kozep' : valasztott); // szint: az emelt kötet mindig emelt szintű
  const lista = useReqItems(subject, from, to, level);
  const items = useMemo(() => (fajta === 'egyetem' ? [] : lista), [fajta, lista]);
  const matchers = useMemo(() => buildCategoryMatchers(items), [items]);
  const secs = useMemo(() => kesz?.secs || szakaszok(body), [body, kesz]);
  // kézzel írt emelt szintű kiegészítés (lecke-extra.json), csak emelt szinten látszik
  const emeltek = level === 'emelt' && emelt?.length ? emelt : null;
  const emeltSzoveg = emeltek ? emeltek.map((e) => e.szoveg).join('\n') : '';
  const found = useMemo(() => collectReqs(`${summary || ''}\n${kesz?.text || body || ''}\n${emeltSzoveg}`.replace(/\*/g, ''), items, matchers), [summary, body, kesz, emeltSzoveg, items, matchers]);
  const html = (s) => highlightHtml(s, matchers);
  const hasLists = REQ_CATS.some(([cat]) => found[cat]?.length);
  const jelentoseg = summary && fajta === 'erettsegi' && !technikaiLeiras(summary);
  const Elem = (r, cls) => <li key={r.id || r.t}><strong className={`req ${cls}`}>{r.t}</strong>{shortDef(r.x) && <span> {shortDef(r.x)}</span>}</li>;

  // a hosszú tananyagot csak a szint vagy a szöveg változásakor kell újra összeállítani
  const torzs = useMemo(() => secs.map((sec, i) => {
    const Cim = sec.szint <= 2 ? 'h2' : sec.szint === 3 ? 'h3' : 'h4';
    return (
      <section key={i} className="tt-sec">
        {sec.felirat ? <p className="tt-felirat" dangerouslySetInnerHTML={{ __html: soron(sec.cim) }} /> : sec.cim && <Cim className="tt-title" dangerouslySetInnerHTML={{ __html: soron(sec.cim) }} />}
        {sec.blokkok.map((b, j) => <Blokk key={j} b={b} html={html} />)}
      </section>
    );
  }), [secs, matchers]);

  return (
    <article className="tt-wrap" data-idegen={kesz ? '' : undefined}>
      {jelentoseg ? (
        <section className="tt-intro">
          <h2>Miért fontos érettségin</h2>
          <p dangerouslySetInnerHTML={{ __html: html(soron(summary)) }} />
        </section>
      ) : summary && <p className="lead">{summary}</p>}
      {fajta !== 'egyetem' && <ReqLegend level={level} setLevel={fajta === 'alt' || szint ? null : setLevel} />}
      {torzs}
      {emeltek?.map((e) => (
        <section key={e.cim} className="tt-sec tt-emelt">
          <h2 className="tt-title">{e.cim}</h2>
          {szakaszok(e.szoveg).flatMap((s) => s.blokkok).map((b, j) => <Blokk key={j} b={b} html={html} />)}
        </section>
      ))}
      {hasLists && (
        <section className="tt-end">
          <h2>Amit tudnod kell</h2>
          <div className="tt-grid">
            {REQ_CATS.map(([cat, label, cls]) => found[cat]?.length ? (
              <div key={cat} className="tt-card">
                <h3><strong className={`req ${cls}`}>{label}</strong></h3>
                <ul>{found[cat].slice(0, TETEL).map((r) => Elem(r, cls))}</ul>
                {found[cat].length > TETEL && (
                  <details><summary>További {found[cat].length - TETEL}</summary><ul>{found[cat].slice(TETEL).map((r) => Elem(r, cls))}</ul></details>
                )}
              </div>
            ) : null)}
          </div>
        </section>
      )}
    </article>
  );
}
