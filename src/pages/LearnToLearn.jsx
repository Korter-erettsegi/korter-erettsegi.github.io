// „Tanulj meg tanulni!” – tanulásmódszertani útmutató történelemhez és földrajzhoz.
// A kitöltött részek (kérdőív, kártyák, Cornell-gyakorló, naptár, önellenőrzés) a diák gépén maradnak, tantárgyanként külön.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DATA from '../data/tanulj.json';
import { useSubject } from '../subject.jsx';
import { SubjectSwitcher } from '../ui/kit.jsx';
import './tanulj.css';

const ASSET = './assets/korter/tanulj/';
export const TANULJ_IKON = `${ASSET}ikon.webp`;
export const TANULJ_KEP = `${ASSET}dolgozoszoba.webp`;

const readLS = (k, f) => { try { const v = localStorage.getItem(`kortar-tanulj-${k}`); return v === null ? f : JSON.parse(v); } catch { return f; } };
const writeLS = (k, v) => { try { localStorage.setItem(`kortar-tanulj-${k}`, JSON.stringify(v)); return true; } catch { return false; } };
function useStored(key, init) {
  const [v, setV] = useState(() => readLS(key, init));
  useEffect(() => { setV(readLS(key, init)); }, [key]); // tantárgyváltáskor a másik tantárgy mentése töltődik be
  const set = (n) => setV((old) => { const x = typeof n === 'function' ? n(old) : n; writeLS(key, x); return x; });
  return [v, set];
}

const SECTIONS = [['alap', 'Alapok'], ['szokasok', 'Miben fejlődnék?'], ['modszerek', 'Technikák'], ['gyakorlas', 'Próbáld ki'], ['cornell', 'Cornell-műhely'], ['terv', 'Időterv'], ['gondolkodas', 'Gondolkodás'], ['hibak', 'Hibák'], ['ellenorzes', 'Önellenőrzés'], ['irodalom', 'Szakirodalom']];
const goFul = (to) => { const [path, q] = String(to || '').split('?ful='); if (q) { try { sessionStorage.setItem('kortar-next-ful', q); } catch { /* nincs */ } } return path; };
const localDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function LearnToLearn() {
  const [subj] = useSubject();
  const s = subj === 'foldrajz' ? 'foldrajz' : 'tortenelem';
  const d = DATA[s];
  const geo = s === 'foldrajz';
  return (
    <div className="kt-page tt-page">
      <header className="tt-hero">
        <img className="tt-hero-img" src={TANULJ_KEP} alt="" aria-hidden decoding="async" />
        <div className="tt-hero-text">
          <img className="tt-hero-ic" src={TANULJ_IKON} alt="" aria-hidden width="72" height="72" />
          <p className="tt-kicker">{d.alcim}</p>
          <h1>{d.cim}</h1>
          <p className="tt-sub">{d.celcsoport}</p>
          <div className="tt-steps">{d.alapelv.map((x, i) => <span key={x}>{i ? <b aria-hidden>›</b> : null}{x}</span>)}</div>
        </div>
      </header>
      <SubjectSwitcher />
      <nav className="tt-nav" aria-label="Fejezetek">{SECTIONS.map(([id, l]) => <a key={id} href={`#tt-${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`tt-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{l}</a>)}</nav>

      <div key={s} className="kt-fade">
        <Section id="alap" title={geo ? 'A földrajzi tudás öt alappillére' : 'A történelmi tudás öt alappillére'}>
          <div className="tt-pillars">{d.pillerek.map((p) => <article key={p.cim} className="tt-card tt-pillar"><span className="tt-sym" aria-hidden>{p.jel}</span><h3>{p.cim}</h3><p>{p.kerdes}</p></article>)}</div>
        </Section>

        <Diagnose s={s} d={d} />

        <Section id="modszerek" title="Tíz tanulási technika">
          <div className="tt-methods">
            {d.modszerek.map((m, i) => (
              <article key={m.cim} className="tt-card tt-method">
                <span className={`tt-tag${/Kiemelten/.test(m.kategoria) ? ' hot' : ''}`}>{m.kategoria}</span>
                <h3>{i + 1}. {m.cim}</h3>
                <p>{m.leiras}</p>
                <p className="tt-example"><b>Próbáld ki:</b> {m.pelda}</p>
                {m.to ? <Link className="tt-go" to={goFul(m.to)} onClick={() => goFul(m.to)}>KorTér: {m.funkcio} →</Link> : <p className="tt-small">KorTér: {m.funkcio}</p>}
              </article>
            ))}
          </div>
        </Section>

        <Practice s={s} d={d} />
        <CornellWorkshop s={s} d={d} />
        <TimePlan s={s} d={d} />

        <Section id="gondolkodas" title={geo ? 'Gondolkodj földrajzosként!' : 'Gondolkodj történészként!'}>
          <Table head={['Kérdés', 'Fejlesztett készség']} rows={d.gondolkodas} />
        </Section>
        <Section id="hibak" title="Gyakori tanulási hibák">
          <Table head={['Ne így tanulj!', 'Inkább így!']} rows={d.hibak} cls="tt-mistakes" />
        </Section>

        <SelfCheck s={s} d={d} />

        <Section id="irodalom" title="Szakirodalom">
          <ul className="tt-refs">{d.forrasok.map((f) => <li key={f.url}><a href={f.url} target="_blank" rel="noreferrer">{f.cim}</a></li>)}</ul>
          <p className="tt-small">A naptár és az időbeosztás minta, a tudásjelölés önértékelés. A kitöltött részek csak ezen a gépen, ebben a böngészőben maradnak meg.</p>
        </Section>
      </div>
    </div>
  );
}

function Section({ id, title, children }) {
  return <section id={`tt-${id}`} className="tt-sec"><h2>{title}</h2>{children}</section>;
}

function Table({ head, rows, cls = '' }) {
  return (
    <div className="tt-tablewrap"><table className={`tt-table ${cls}`}>
      <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
    </table></div>
  );
}

function Checks({ items, sel, onToggle }) {
  return (
    <div className="tt-checks">
      {items.map((x, j) => (
        <label key={x} className={`tt-check${sel.includes(j) ? ' on' : ''}`}>
          <input type="checkbox" checked={sel.includes(j)} onChange={() => onToggle(j)} /><span>{x}</span>
        </label>
      ))}
    </div>
  );
}
const toggle = (set) => (j) => set((a) => (a.includes(j) ? a.filter((x) => x !== j) : [...a, j]));

function Diagnose({ s, d }) {
  const [dif, setDif] = useStored(`${s}-nehez`, []);
  return (
    <Section id="szokasok" title="Miben szeretnél fejlődni?">
      <p className="tt-lead">Jelöld be, mi okoz nehézséget – megmutatom, melyik technikával érdemes gyakorolnod.</p>
      <div className="tt-diag">
        <Checks items={d.ajanlasok.map((a) => a[0])} sel={dif} onToggle={toggle(setDif)} />
        <div className="tt-card tt-recs">
          <h3>Javasolt gyakorlás</h3>
          {dif.length ? <ul>{[...dif].sort((a, b) => a - b).map((j) => d.ajanlasok[j] && <li key={j}><b>{d.ajanlasok[j][0]}:</b> {d.ajanlasok[j][1]}</li>)}</ul> : <p className="tt-small">Válassz legalább egy nehézséget!</p>}
          {dif.length > 0 && <button type="button" className="btn btn-sm" onClick={() => setDif([])}>Újrakezdem</button>}
        </div>
      </div>
    </Section>
  );
}

function Practice({ s, d }) {
  const t = d.mintatema;
  const cards = t.kartyak;
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [known, setKnown] = useStored(`${s}-tudom`, []);
  useEffect(() => { setI(0); setShow(false); }, [s]);
  const move = (n) => { setI((x) => (x + n + cards.length) % cards.length); setShow(false); };
  const rate = (ok) => { setKnown((k) => (ok ? [...new Set([...k, i])] : k.filter((x) => x !== i))); move(1); };
  return (
    <Section id="gyakorlas" title={`Próbáld ki: ${t.cim.charAt(0).toLowerCase()}${t.cim.slice(1)}`}>
      <div className="tt-practice">
        <article className="tt-card"><h3>1. A lényeg összegyűjtése</h3><ul className="tt-keys">{t.kulcsinformaciok.map((x) => <li key={x}>{x}</li>)}</ul></article>
        <article className="tt-card"><h3>2. {t.idovonalCim || 'Idővonal'}</h3>
          <ol className="tt-timeline">{t.idovonal.map((x) => <li key={x.ev}><strong>{x.ev}</strong><span>{x.esemeny}</span></li>)}</ol></article>
        <article className="tt-card tt-wide"><h3>3. Okok és következmények</h3>
          <div className="tt-chain">{t.okozat.map((x, k) => <span key={x} className="tt-chain-i">{k > 0 && <b aria-hidden>→</b>}<span>{x}</span></span>)}</div></article>
        <article className="tt-card tt-wide tt-flash">
          <div className="tt-flash-top"><h3>4. Felidézőkártyák</h3><span className="tt-small">{i + 1} / {cards.length}</span></div>
          <div className="tt-bar"><i style={{ width: `${((i + 1) / cards.length) * 100}%` }} /></div>
          <button type="button" className={`tt-fcard${show ? ' back' : ''}`} onClick={() => setShow(true)}>
            <small>{show ? 'Válasz' : 'Kérdés – gondold végig, aztán kattints'}</small>
            <span>{show ? cards[i].valasz : cards[i].kerdes}</span>
          </button>
          <div className="tt-row">
            <button type="button" className="btn btn-sm" onClick={() => move(-1)}>‹ Előző</button>
            {!show ? <button type="button" className="btn btn-sm btn-primary" onClick={() => setShow(true)}>Megmutatom a választ</button> : <>
              <button type="button" className="btn btn-sm" onClick={() => rate(false)}>🔁 Még gyakorolom</button>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => rate(true)}>✔ Tudtam</button>
            </>}
            <button type="button" className="btn btn-sm" onClick={() => move(1)}>Következő ›</button>
          </div>
          <p className="tt-small">Saját értékelés: {known.length} / {cards.length} kártyát tudtál.</p>
        </article>
      </div>
    </Section>
  );
}

function CornellWorkshop({ s, d }) {
  const [n, setN] = useStored(`${s}-cornell`, { q: '', n: '', s: '' });
  const [hide, setHide] = useState(false);
  const ex = d.modszerek.find((m) => /Cornell/.test(m.cim))?.pelda;
  const up = (k) => (e) => setN((o) => ({ ...o, [k]: e.target.value }));
  return (
    <Section id="cornell" title="Cornell-jegyzetműhely">
      <p className="tt-lead">Próbáld ki a módszert a mintatémán! Bal oldalra kérdések, jobbra a lényeg, alulra 2–3 mondatos összefoglaló. Aztán takard le a jobb oldalt, és felelj a kérdésekre.{ex ? ` Minta – ${ex}` : ''}</p>
      <div className="tt-cornell">
        <label><span>Kérdések, kulcsszavak</span><textarea rows={8} value={n.q} onChange={up('q')} placeholder="Pl. Miért…? Mikor…? Hol…?" /></label>
        <label className={hide ? 'hidden' : ''}><span>Jegyzet</span><textarea rows={8} value={n.n} onChange={up('n')} placeholder="A lényeg pontokba szedve…" /></label>
        <label className="tt-cornell-sum"><span>Összefoglalás saját szavaimmal</span><textarea rows={3} value={n.s} onChange={up('s')} placeholder="2–3 mondat…" /></label>
      </div>
      <div className="tt-row">
        <button type="button" className="btn btn-sm btn-primary" onClick={() => setHide((h) => !h)}>{hide ? '👁 Jegyzet mutatása' : '🙈 Jegyzet letakarása'}</button>
        <button type="button" className="btn btn-sm" onClick={() => { if (confirm('Törlöd a gyakorló jegyzetet?')) setN({ q: '', n: '', s: '' }); }}>Törlés</button>
        <Link className="btn btn-sm" to="/tanulas" onClick={() => goFul('/tanulas?ful=cornell')}>📓 A leckék kész Cornell-jegyzetei →</Link>
      </div>
    </Section>
  );
}

function TimePlan({ s, d }) {
  const [start, setStart] = useStored(`${s}-kezdes`, localDate(new Date()));
  const [min, setMin] = useStored('perc', 30);
  const fmt = useMemo(() => new Intl.DateTimeFormat('hu-HU', { month: 'short', day: 'numeric', weekday: 'short' }), []);
  const base = new Date(`${start}T12:00:00`);
  const ok = !Number.isNaN(base.getTime());
  return (
    <Section id="terv" title="Tervezd meg az idődet!">
      <div className="tt-plan">
        <article className="tt-card">
          <h3>Ismétlési naptár</h3>
          <label className="tt-field">Mikor tanulod az új anyagot? <input type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} /></label>
          {ok && d.ismetles.map((x) => { const dt = new Date(base); dt.setDate(dt.getDate() + x.nap); return <div key={x.nap} className="tt-planrow"><span>{x.nap ? `+${x.nap}. nap · ` : ''}{x.feladat}</span><strong>{fmt.format(dt)}</strong></div>; })}
        </article>
        <article className="tt-card">
          <h3>Tanulási időbeosztás</h3>
          <label className="tt-field">Mennyi időd van ma? <select className="input" value={min} onChange={(e) => setMin(Number(e.target.value))}>{[20, 30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{m} perc</option>)}</select></label>
          <div className="tt-bars" aria-hidden>{d.tanulasi_ido.map((x, k) => <span key={x.cim} className={`c${k}`} style={{ width: `${x.arany * 100}%` }} />)}</div>
          {d.tanulasi_ido.map((x, k) => <div key={x.cim} className="tt-planrow"><span><i className={`tt-dot c${k}`} />{x.cim}</span><strong>{Math.round(min * x.arany)} perc</strong></div>)}
        </article>
      </div>
    </Section>
  );
}

function SelfCheck({ s, d }) {
  const [sel, setSel] = useStored(`${s}-ellenorzes`, []);
  const all = d.onellenorzes.length;
  const n = sel.length;
  return (
    <Section id="ellenorzes" title="Honnan tudod, hogy megtanultad?">
      <article className="tt-card">
        <div className="tt-flash-top"><h3>Önellenőrző lista</h3><b>{n} / {all}</b></div>
        <div className="tt-bar"><i style={{ width: `${(n / all) * 100}%` }} /></div>
        <Checks items={d.onellenorzes} sel={sel} onToggle={toggle(setSel)} />
        <p className="tt-feedback">{n === all ? '🎉 Következhet egy önálló tudáspróba!' : n >= 5 ? 'Jó úton jársz – gyakorold tovább a még bizonytalan területeket.' : 'Folytasd a tananyag feldolgozását, majd térj vissza.'}</p>
        <div className="tt-row">
          {n === all && <Link className="btn btn-sm btn-primary" to="/gyakorlok">Tudáspróba a Gyakorlokban →</Link>}
          {n > 0 && <button type="button" className="btn btn-sm" onClick={() => setSel([])}>Újrakezdem</button>}
        </div>
      </article>
    </Section>
  );
}
