// Érettségi feladatgyűjtemény – Történelem közép- és emelt szint (Oktatási Hivatal, OH-TOR912FGY, OH-TOR1112E)
// A feladatok a könyv oldalairól, mellettük kitölthető válaszmezők, ellenőrzés és kidolgozott megoldás.
import { lapCim } from '../fajlJegy.js';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
const ToriTopo = lazy(() => import('./ToriTopo.jsx'));
import { Link, useNavigate, useParams } from 'react-router-dom';
import KorValaszto, { useKor } from '../KorValaszto.jsx';
import { korKodok } from '../kerdesKor.js';

const abs = lapCim;
const KEY = 'kortar-fgy';
const loadState = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const saveState = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* nincs tárhely */ } };

// két gyűjtemény: középszint (fgy/) és emelt szint (fgy-e/, hivatalos megoldókulccsal)
export const LEVELS = {
  k: { dir: 'fgy', name: 'Középszint', code: 'OH-TOR912FGY', title: 'Történelem középszint – feladatgyűjtemény' },
  e: { dir: 'fgy-e', name: 'Emelt szint', code: 'OH-TOR1112E', title: 'Történelem emelt szint – feladatgyűjtemény' },
};
export const levelOf = (id) => (/^E/.test(id || '') ? 'e' : 'k');
const cache = {};
const pending = {};
export function loadTasks(lv) {
  if (cache[lv]) return Promise.resolve(cache[lv]);
  if (!pending[lv]) pending[lv] = fetch(abs(`${LEVELS[lv].dir}/tasks.json`)).then((r) => r.json()).then((d) => { cache[lv] = d; return d; }).catch(() => []);
  return pending[lv];
}
export function useTasks(lv) {
  const [list, setList] = useState(cache[lv] || null);
  useEffect(() => { let on = true; setList(cache[lv] || null); loadTasks(lv).then((d) => { if (on) setList(d); }); return () => { on = false; }; }, [lv]);
  return list;
}

// összehasonlítás: kis- és nagybetű, ékezet, írásjel nélkül
const norm = (s) => String(s || '').toLowerCase()
  .replace(/kr\.\s*e\./g, 'kre').replace(/kr\.\s*u\./g, 'kru').replace(/i\.\s*e\./g, 'kre').replace(/i\.\s*sz\./g, 'kru')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const plain = (s) => String(s || '').toLowerCase().replace(/[^a-záéíóöőúüű0-9]+/g, ' ').trim();
const tokens = (s) => (String(s || '').toLowerCase().match(/\d+|[a-zá-ű]/g) || []);
function check(it, val) {
  if (!val || !String(val).trim()) return null;
  if (it.t === 'set') {
    const a = new Set(tokens(it.a)); const b = new Set(tokens(val));
    return a.size === b.size && [...a].every((x) => b.has(x));
  }
  if (it.t === 'ord') return tokens(it.a).join(',') === tokens(val).join(',');
  const goods = [it.a, ...(it.acc || [])].map(norm).filter(Boolean);
  const v = norm(val);
  if (goods.includes(v)) return true;
  // hosszabb válasznál elég, ha a helyes kulcsszó benne van
  return goods.some((g) => g.length >= 4 && (v.includes(g) || (v.length >= 4 && g.includes(v) && v.length >= g.length * 0.7)));
}
// helyes, de ékezethibás?
const accentWarn = (it, val) => ['txt', ''].includes(it.t || '') && check(it, val) && ![it.a, ...(it.acc || [])].some((g) => plain(val).includes(plain(g)) || plain(g) === plain(val));

export default function Feladatgyujtemeny() {
  const { id } = useParams();
  const [lvSel, setLvSel] = useState(() => { try { return localStorage.getItem('kortar-fgy-lv') || 'k'; } catch { return 'k'; } });
  const setLv = (v) => { setLvSel(v); try { localStorage.setItem('kortar-fgy-lv', v); } catch { /* nincs tárhely */ } };
  const lv = id && id !== 'topografia' ? levelOf(id) : lvSel;
  const list = useTasks(lv);
  if (id === 'topografia') return <Suspense fallback={<div className="container page"><p className="muted">Betöltés…</p></div>}><ToriTopo /></Suspense>;
  if (!list) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  if (id) {
    const k = list.findIndex((t) => t.id === id);
    if (k < 0) return <div className="container page"><p>Nincs ilyen feladat. <Link to="/erettsegi-feladatok">Vissza</Link></p></div>;
    return <TaskView list={list} k={k} />;
  }
  return <TaskList list={list} lv={lv} setLv={setLv} />;
}

const URES_LISTA = [];
function TaskList({ list, lv, setLv }) {
  const L = LEVELS[lv];
  const [st] = useState(loadState);
  const chaps = useMemo(() => [...new Map(list.map((t) => [t.ch, t.chT])).entries()], [list]);
  const [ch0, setCh] = useState(() => { try { return localStorage.getItem('kortar-fgy-ch') || 'I'; } catch { return 'I'; } });
  const ch = chaps.some(([c]) => c === ch0) ? ch0 : 'I';
  useEffect(() => { try { localStorage.setItem('kortar-fgy-ch', ch); } catch { /* nincs tárhely */ } }, [ch]);
  const kor = useKor(); const kodok = useMemo(() => korKodok(kor.bes, kor.kor), [kor.bes, kor.kor]); // a feladatok témakódja (2.4) a követelmény altémája
  const inCh = kor.mas ? list.filter((t) => kodok.includes(t.sec)) : list.filter((t) => t.ch === ch);
  const groups = [];
  inCh.forEach((t) => { const g = groups.find((x) => x.sec === t.sec); if (g) g.items.push(t); else groups.push({ sec: t.sec, secT: t.secT, items: [t] }); });
  const solved = list.filter((t) => t.items?.length).length;
  const doneN = list.filter((t) => st[t.id]?.done).length;
  return (
    <div className="container page fgy-page">
      <section className="study-hero">
        <div>
          <p className="emp-kicker">📝 Érettségi feladatok</p>
          <div className="seg fgy-lv" role="tablist">
            {Object.entries(LEVELS).map(([k2, v]) => <button key={k2} className={k2 === lv ? 'on' : ''} onClick={() => setLv(k2)}>{v.name}</button>)}
          </div>
          <h1>{L.title}</h1>
          <p className="lead">Az Oktatási Hivatal érettségire felkészítő feladatgyűjteményének feladatai, témakörönként. Minden feladatnál a könyv oldala, alatta kitölthető válaszmezők: az <b>Ellenőrzés</b> gomb megmutatja, mi jó, a <b>Megoldás</b> pedig {lv === 'e' ? 'a hivatalos megoldókulcsot.' : 'a kidolgozott választ és a magyarázatot.'}</p>
          <p><Link className="btn btn-primary" to="/erettsegi-feladatok/topografia">🗺️ Topográfia gyakorló – térképes feladatok megoldással</Link></p>
          <p className="small muted">{list.length} feladat · {solved} kidolgozott megoldással · {doneN} kész nálad</p>
        </div>
      </section>
      <KorValaszto k={kor} targy="tortenelem" elemek={URES_LISTA} sajat={inCh.length} felirat="Melyik kör feladatai?" egyseg="feladat" szamNelkul tema={<>
      <div className="seg fgy-chaps" role="tablist">
        {chaps.map(([c, title]) => (
          <button key={c} className={c === ch ? 'on' : ''} onClick={() => setCh(c)}>{c === 'K' ? '' : `${c}. `}{title}</button>
        ))}
      </div>
      </>} />
      {kor.mas && kor.kor.v && kor.kor.mod !== 'erettsegi' && <p className="small muted">A feladatokat a könyv érettségi témakörök szerint sorolja be, ezért a {kor.kor.mod === 'lecke' ? 'lecke' : 'emelt szóbeli témakör'} érettségi témaköreinek ({kodok.join(', ')}) feladatai látszanak.</p>}
      {groups.map((g) => (
        <section key={g.sec} className="fgy-sec">
          <h2>{g.sec !== 'E' ? `${g.sec}. ` : ''}{g.secT}</h2>
          <div className="fgy-grid">
            {g.items.map((t) => {
              const s = st[t.id];
              return (
                <Link key={t.id} to={`/erettsegi-feladatok/${t.id}`} className={`fgy-card${s?.done ? ' done' : ''}${t.items ? '' : ' nokey'}`}>
                  <b>{t.num}. feladat</b>
                  <span>{t.head.replace(/^\d+\.\s*/, '')}</span>
                  {t.topic && <span className="small muted">{t.topic}</span>}
                  <span className="small">{s?.done ? `✓ ${s.score || ''}` : t.items ? '' : '⏳ megoldás készül'}</span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      <p className="small muted">{sourceLine(lv)}</p>
    </div>
  );
}

export const sourceLine = (lv) => (lv === 'e'
  ? 'Forrás: Érettségire felkészítő feladatgyűjtemény – Történelem, emelt szint, 11–12. évfolyam (OH-TOR1112E) és hivatalos megoldásai (OH-TOR1112E-M), Oktatási Hivatal. Az automatikus ellenőrzés a hivatalos megoldókulcs alapján készült; vitás esetben a kulcs képe a mérvadó.'
  : 'Forrás: Érettségire felkészítő feladatgyűjtemény – Történelem, középszint, 9–12. évfolyam (OH-TOR912FGY), Oktatási Hivatal. A megoldásokat a KorTér készítette, nem hivatalos javítókulcs.');

function TaskView({ list, k }) {
  const t = list[k];
  const go = useNavigate();
  const [all, setAll] = useState(loadState);
  const saved = all[t.id] || {};
  const [ans, setAns] = useState(saved.ans || {});
  const [checked, setChecked] = useState(false);
  const [show, setShow] = useState(false);
  const [self, setSelf] = useState(saved.self || {});
  useEffect(() => { const s = loadState()[t.id] || {}; setAns(s.ans || {}); setSelf(s.self || {}); setChecked(false); setShow(false); window.scrollTo(0, 0); }, [t.id]);
  const items = (t.items || []).filter((it) => it.t !== 'key');
  const lv = levelOf(t.id);
  const keyOnly = (t.items || []).some((it) => it.t === 'key');
  const auto = items.filter((it) => !['open', 'essay'].includes(it.t));
  const res = items.map((it, j) => (['open', 'essay'].includes(it.t) ? self[j] ?? null : check(it, ans[j])));
  const good = res.filter((r) => r === true).length;
  const persist = (patch) => { const n = { ...loadState(), [t.id]: { ...(loadState()[t.id] || {}), ...patch } }; saveState(n); setAll(n); };
  const doCheck = () => { setChecked(true); persist({ ans, self, done: true, score: `${good}/${items.length}` }); };
  const prev = list[k - 1]; const next = list[k + 1];
  return (
    <div className="container page narrow fgy-task">
      <p className="row space wrap"><Link to="/erettsegi-feladatok">← Feladatgyűjtemény ({LEVELS[lv].name.toLowerCase()})</Link><span className="small muted">{t.ch === 'K' ? '' : `${t.ch}. `}{t.chT} · {t.sec !== 'E' ? `${t.sec}. ` : ''}{t.secT}</span></p>
      {t.topic && <p className="emp-kicker">{t.topic}</p>}
      <h1>{t.num}. feladat</h1>
      <div className="fgy-imgs">
        {t.img.map((src) => <img key={src} src={abs(src)} alt={`${t.num}. feladat a feladatgyűjteményből`} loading="lazy" />)}
      </div>
      {keyOnly && <div className="notice">✍️ Ennél a feladatnál a válaszaidat a füzetedbe írd, majd a <b>Hivatalos megoldás</b> gombbal vesd össze a megoldókulccsal.</div>}
      {!items.length && !keyOnly && <div className="notice">⏳ Ennek a feladatnak a kidolgozott megoldása még készül. Addig is megoldhatod a könyv alapján.</div>}
      {(items.length > 0 || keyOnly) && (
        <section className="fgy-answers">
          {items.length > 0 && <h2>Válaszaid</h2>}
          {items.map((it, j) => (
            <div key={j} className={`fgy-item${checked && res[j] === true ? ' ok' : ''}${checked && res[j] === false ? ' bad' : ''}`}>
              <label className="fgy-label">{it.k}</label>
              {['open', 'essay'].includes(it.t)
                ? <textarea className="input" rows={it.t === 'essay' ? 10 : 3} value={ans[j] || ''} onChange={(e) => setAns({ ...ans, [j]: e.target.value })} placeholder={it.t === 'essay' ? 'Írd meg az esszét, majd vesd össze a szempontokkal…' : 'Egész mondatban válaszolj…'} />
                : <input className="input" value={ans[j] || ''} onChange={(e) => setAns({ ...ans, [j]: e.target.value })} placeholder={it.t === 'set' ? 'pl. b, c, e' : it.t === 'ord' ? 'pl. D, B, A, C' : 'válasz'} onKeyDown={(e) => { if (e.key === 'Enter') doCheck(); }} />}
              {checked && res[j] === true && <span className="fgy-mark">✓{accentWarn(it, ans[j]) ? ' (figyelj a helyesírásra!)' : ''}</span>}
              {checked && res[j] === false && <span className="fgy-mark">✗</span>}
              {(show || (checked && res[j] === false)) && !['open', 'essay'].includes(it.t) && <div className="fgy-sol"><b>Megoldás:</b> {it.a}{it.x && <div className="small muted">{it.x}</div>}</div>}
              {show && ['open', 'essay'].includes(it.t) && (
                <div className="fgy-sol">
                  <b>{it.t === 'essay' ? 'Értékelési szempontok, kulcselemek:' : 'Mintaválasz:'}</b>
                  <div style={{ whiteSpace: 'pre-line' }}>{it.a}</div>
                  <div className="row gap mt">
                    <button className={`btn btn-sm${self[j] === true ? ' btn-primary' : ''}`} onClick={() => { const s = { ...self, [j]: true }; setSelf(s); persist({ ans, self: s }); }}>👍 Ezt tudtam</button>
                    <button className={`btn btn-sm${self[j] === false ? ' btn-primary' : ''}`} onClick={() => { const s = { ...self, [j]: false }; setSelf(s); persist({ ans, self: s }); }}>📌 Még gyakorolnom kell</button>
                  </div>
                </div>
              )}
            </div>
          ))}
          <div className="row gap wrap mt">
            {auto.length > 0 && <button className="btn btn-primary" onClick={doCheck}>✔ Ellenőrzés</button>}
            <button className="btn" onClick={() => { setShow(!show); if (!show) persist({ ans, done: true, score: checked ? `${good}/${items.length}` : saved.score }); }}>{show ? 'Megoldás elrejtése' : lv === 'e' ? '💡 Hivatalos megoldás' : '💡 Megoldás'}</button>
            <button className="btn" onClick={() => { setAns({}); setChecked(false); setShow(false); setSelf({}); persist({ ans: {}, self: {}, done: false, score: '' }); }}>↺ Újrakezdem</button>
            {checked && auto.length > 0 && <b className="fgy-score">{res.filter((r, j) => r === true && !['open', 'essay'].includes(items[j].t)).length} / {auto.length} pont</b>}
          </div>
          {show && t.key?.length > 0 && (
            <div className="fgy-key">
              <h3>📋 Hivatalos megoldókulcs (OH)</h3>
              {t.key.map((src) => <img key={src} src={abs(src)} alt={`${t.num}. feladat hivatalos megoldása`} loading="lazy" />)}
            </div>
          )}
        </section>
      )}
      <p className="row space wrap mt">
        {prev ? <button className="btn" onClick={() => go(`/erettsegi-feladatok/${prev.id}`)}>← {prev.ch}. {prev.num}. feladat</button> : <span />}
        {next && <button className="btn btn-primary" onClick={() => go(`/erettsegi-feladatok/${next.id}`)}>Következő: {next.ch}. {next.num}. feladat →</button>}
      </p>
      <p className="small muted">{sourceLine(lv)}</p>
    </div>
  );
}
