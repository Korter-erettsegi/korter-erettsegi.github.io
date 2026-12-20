// Tanulás: a lektorált tananyagok fejezetei idővonalon (egyetemes és magyar sáv), és fejezetenkénti feldolgozás a Mentorral
import FgyPractice from '../FgyPractice.jsx';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { LessonSources } from '../ValogatottForrasok.jsx';
import TopicSources from '../TopicSources.jsx';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSubject, SubjectTabs, setSubject, isExamMat } from '../subject.jsx';
import { useExamAccess } from '../features.js';
import { supabase, fileUrl } from '../supabase.js';
import { normalize } from '../data.js';
import { useAuth } from '../App.jsx';
import { useAsync } from '../useAsync.js';
import { askAI, mdToHtml } from '../ai.js';
import { readyCornell } from '../readyCornell.js';
import { toast, useHero } from '../hero.jsx';
import EraDesk, { eraFor } from '../EraDesk.jsx';
import Cornell from './Cornell.jsx';
import FullText, { TkPages } from './FullText.jsx';
import AtlasMaps from '../AtlasMaps.jsx';
import { Timeline, periodsOf, mindmapOf } from './NoteVisuals.jsx';
import MindMap from './MindMap.jsx';
import FullscreenBox from '../FullscreenBox.jsx';
import { materialStructure, chapterSections, subSections, structureFromLines } from '../pdfText.js';
import Skyline from '../Skyline.jsx';
import { MaterialFigures } from '../FigureGallery.jsx';
import { pageRange } from '../figures.js';
import { UNIVERSAL, HUNGARIAN, tpos, TICKS, yearLabel } from '../studyEras.js';
import { subtopicsOfLesson } from '../altemak.js';
import { subtopicById, topicByKey } from '../graphics.js';
import { TopicBanner } from '../ui/kit.jsx';
import './timeline.css';

const MAT_COLORS = ['#b5651d', '#2e86ab', '#7b4b94', '#2a9d8f', '#c8553d', '#5f7a2b', '#8d5a97', '#d17a22', '#3d5a80', '#9c6644', '#457b9d', '#6a4c93', '#588157'];

async function loadAll() {
  const [{ data: mats }, { data: digs }] = await Promise.all([
    supabase.from('materials').select('id,title,subject,topic,folder,level,material_files(id,mime)').order('title'),
    supabase.from('material_digests').select('material_id,data'),
  ]);
  const dmap = Object.fromEntries((digs || []).map((d) => [d.material_id, d.data]));
  // a szóbeli érettségi tételek NEM tananyagok: azok a Szóbeli fülön vannak;
  // az illusztrált tanulólapok sem külön témák: a tankönyvi fejezetben jelennek meg, amelyhez kapcsolva vannak
  // csak a fájllal (PDF, Word, kép) rendelkező, vagy már fejezetekre bontott (pl. általános iskolai) tananyagok
  const list = (mats || []).filter((m) => ((m.material_files || []).length > 0 || dmap[m.id]) && m.folder !== 'Archív' && !isExamMat(m) && m.folder !== 'Illusztrált tanulólapok')
    .sort((a, b) => (parseInt(a.title, 10) || 99) - (parseInt(b.title, 10) || 99) || a.title.localeCompare(b.title, 'hu'));
  return list.map((m, i) => ({ ...m, color: MAT_COLORS[i % MAT_COLORS.length], digest: dmap[m.id] || null }));
}

// ---------- Kezdőoldal: idővonal ----------
export function StudyHome() {
  const { isTeacher, student } = useAuth();
  const [mats, setMats] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(null);
  const [filter, setFilter] = useState('');
  const [sp] = useSearchParams();
  const go = useNavigate();
  const [subj] = useSubject();
  const examOk = useExamAccess();
  useEffect(() => { const t = sp.get('t'); if (t) setSubject(t); }, []);
  // szint: érettségi vagy általános iskola (5–8. évfolyam)
  const [alt, setAltRaw] = useState(() => sp.get('szint') === 'alt' || (() => { try { return localStorage.getItem('kortar-szint') === 'alt'; } catch { return false; } })());
  const setAlt = (v) => { setAltRaw(v); setFilter(''); try { localStorage.setItem('kortar-szint', v ? 'alt' : 'erettsegi'); } catch { /* nincs tárhely */ } };
  useEffect(() => { setFilter(''); }, [subj]);
  const progress = useAsync(async () => {
    if (!student) return [];
    const { data } = await supabase.rpc('study_my', { p_token: student.token });
    return data || [];
  }, [student?.token]);
  const done = useMemo(() => new Set((progress.data || []).filter((p) => p.done).map((p) => `${p.material_id}:${p.idx}`)), [progress.data]);

  const reload = async () => { try { setMats(await loadAll()); } catch (e) { setErr(e.message); } };
  useEffect(() => { reload(); }, []);

  // a még fel nem dolgozott tananyagokat egymás után feldolgoztatjuk
  // csak a kiválasztott tantárgy anyagai; a feldolgozhatatlanokat (pl. túl nagy PDF) kihagyjuk, és nem próbáljuk újra minden látogatáskor
  const [failed, setFailed] = useState(() => { try { return JSON.parse(localStorage.getItem('kortar-study-failed') || '{}'); } catch { return {}; } });
  const missing = (mats || []).filter((m) => (!isExamMat(m) || examOk(m.subject)) && !m.digest && (m.subject === 'foldrajz') === (subj === 'foldrajz') && !failed[m.id]);
  const running = useRef(false);
  const runQueue = async (list) => {
    running.current = true;
    const bad = {};
    for (const m of list) {
      setBusy({ title: m.title, n: list.indexOf(m) + 1, of: list.length });
      try {
        const d = await askAI({ action: 'digest', material_id: m.id });
        setMats((l) => l.map((x) => (x.id === m.id ? { ...x, digest: d } : x)));
      } catch (e) {
        if (/keret|túlterhelt|Lépj be/i.test(e.message)) break; // napi keret vagy átmeneti hiba: később újra
        bad[m.id] = e.message;
      }
    }
    if (Object.keys(bad).length) {
      setFailed((f) => { const n = { ...f, ...bad }; try { localStorage.setItem('kortar-study-failed', JSON.stringify(n)); } catch { /* nincs tárhely */ } return n; });
    }
    setBusy(null);
    running.current = false;
  };
  useEffect(() => {
    if (mats && missing.length && !running.current && (isTeacher || student)) runQueue(missing);
  }, [mats, subj]);
  const failedHere = (mats || []).filter((m) => failed[m.id] && !m.digest && (m.subject === 'foldrajz') === (subj === 'foldrajz'));

  const isGeo = (m) => m.subject === 'foldrajz';
  const isAlt = (m) => m.level === 'alt';
  // földrajz (érettségi): csak a tankönyvi leckékre bontott 9–10–11. évfolyamos tananyag
  const subjMats = (mats || []).filter((m) => (subj === 'foldrajz') === isGeo(m) && isAlt(m) === alt && (!isExamMat(m) || examOk(m.subject)) && (subj !== 'foldrajz' || alt || m.digest?.geo) && (subj !== 'tortenelem' || !alt || m.digest?.geo));
  const altCount = (mats || []).filter(isAlt).length;
  // a tankönyvi fejezetek alfejezetenként (x.y.z) jelennek meg az idővonalon, mindegyik a saját PDF-jével
  const chapters = useMemo(() => subjMats.flatMap((m) => (m.digest?.chapters || []).flatMap((c) => (c.subs?.length
    ? c.subs.map((s, k) => ({ ...c, title: s.label, num: s.num, short: null, from: s.from, to: s.to, scope: s.scope, subK: k, key: 1000 + c.idx * 50 + k, mat: m }))
    : [{ ...c, mat: m }]))), [mats, subj]);
  const shown = filter ? chapters.filter((c) => c.mat.id === filter) : chapters;

  return (
    <div className="container page study-page">
      <section className="study-hero">
        <Skyline />
        <div>
          <p className="emp-kicker">🧭 Tanulás</p>
          {subj === 'tortenelem' && alt ? <>
            <h1>Történelem 5–8. osztály témakörönként</h1>
            <p className="lead">Az 5., 6., 7. és 8. évfolyam tankönyvének leckéi egy vonalon, témakörönként, külön sávban az egyetemes és a magyar történelem. Kattints egy leckére: a tankönyv szövege, oldalai és a képes történelmi atlasz térképe nyílik meg, a Mentor pedig korosztálynak megfelelő vázlatot és magyarázatot ad hozzá.</p>
          </> : subj === 'foldrajz' ? <>
            <h1>A földrajz tananyag témakörönként</h1>
            <p className="lead">A 9., 10. és 11. évfolyam tankönyveinek témakörei egy vonalon, a tankönyv sorrendjében, három sávban: természet-, társadalom- és gazdaságföldrajz. Kattints egy leckére: a tankönyv szövege, oldalai és a hozzá tartozó atlaszlap nyílik meg, a Mentor pedig vázlatot, fogalmakat és magyarázatot ad hozzá.</p>
          </> : <>
            <h1>A történelem egy idővonalon</h1>
            <p className="lead">A lektorált tananyagok fejezetei korszakok szerint, külön sávon az egyetemes és a magyar történelem. Kattints egy fejezetre: a Mentor vázlatot, fogalmakat, évszámokat és lépésről lépésre haladó magyarázatot ad hozzá.</p>
          </>}
        </div>
      </section>
      {err && <p className="error">{err}</p>}
      {busy && <div className="notice">🦉 A Mentor feldolgozza a tananyagokat: <b>{busy.title}</b> ({busy.n}/{busy.of}) – ez tananyagonként 20–60 másodperc, csak egyszer kell.</div>}
      {isTeacher && failedHere.length > 0 && (
        <details className="notice small"><summary>⚠️ {failedHere.length} tananyagot a Mentor nem tudott feldolgozni, ezek kimaradnak az idővonalról (csak a tanár látja).</summary>
          <ul>{failedHere.map((m) => <li key={m.id}><b>{m.title}</b>: {failed[m.id]}</li>)}</ul>
          <button className="btn btn-sm" onClick={() => { const n = { ...failed }; failedHere.forEach((m) => delete n[m.id]); setFailed(n); try { localStorage.setItem('kortar-study-failed', JSON.stringify(n)); } catch { /* nincs tárhely */ } }}>↻ Próbáld újra</button>
        </details>
      )}
      {mats && !busy && missing.length > 0 && !isTeacher && !student && <p className="muted">Néhány tananyag még nincs feldolgozva – lépj be, és a Mentor elkészíti.</p>}

      <SubjectTabs counts={{ tortenelem: (mats || []).filter((m) => !isGeo(m) && isAlt(m) === alt).length, foldrajz: (mats || []).filter((m) => isGeo(m) && isAlt(m) === alt).length }} />
      {(altCount > 0 || alt) && <div className="seg study-szint" role="group" aria-label="Szint">
        <button className={!alt ? 'on' : ''} onClick={() => setAlt(false)}>🎓 Érettségi</button>
        <button className={alt ? 'on' : ''} onClick={() => setAlt(true)}>🎒 Általános iskola 5–8.</button>
      </div>}
      {alt && <p className="small muted">Az általános iskola 5–8. évfolyamának tananyaga a 2020-as kerettanterv szerint, évfolyamonként. Kattints egy témakörre: a Mentor korosztálynak megfelelően vázlatot, magyarázatot és gyakorló kérdéseket ad hozzá. <Link to="/kovetelmenyek?l=alt">📖 Fogalomtár 5–8.</Link></p>}

      <div className="row gap wrap center-v" style={{ marginBottom: 10 }}>
        <select className="input" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">Minden tananyag</option>
          {[...subjMats].sort((a, b) => subj === 'foldrajz' ? geoNum(a) - geoNum(b) : 0).map((m) => <option key={m.id} value={m.id}>{subj === 'foldrajz' ? geoTitle(m) : m.title}</option>)}
        </select>
        {(() => {
          // a tananyag kiválasztása után a téma (fejezet) választásával azonnal megnyílik a tanulófelület
          const fm = filter && subjMats.find((m) => m.id === filter);
          const chs = fm?.digest?.chapters || [];
          if (!fm || !chs.length) return null;
          return (
            <select className="input study-jump" value="" autoFocus onChange={(e) => { if (e.target.value !== '') go(`/tanulas/${fm.id}/${e.target.value}`); }}>
              <option value="">👉 Válassz témát – azonnal megnyílik</option>
              {chs.flatMap((c) => (c.subs?.length
                ? c.subs.map((x, k) => <option key={`${c.idx}-${k}`} value={`${c.idx}?al=${k}`}>{done.has(`${fm.id}:${1000 + c.idx * 50 + k}`) ? '✓ ' : ''}{x.label}</option>)
                : [<option key={c.idx} value={c.idx}>{done.has(`${fm.id}:${c.idx}`) ? '✓ ' : ''}{c.idx + 1}. {c.title}</option>]))}
            </select>
          );
        })()}
        <span className="small muted">{subj === 'foldrajz' ? '✓ = már feldolgoztad.' : 'Görgesd oldalra az idővonalat. ✓ = már feldolgoztad.'}</span>
      </div>

      {mats && subj === 'tortenelem' && !alt && <TimeBands chapters={shown} done={done} />}
      {mats && subj === 'tortenelem' && alt && <GeoLine mats={subjMats.filter((m) => !filter || m.id === filter)} done={done} lanes={ALT_LANES} note="Görgesd oldalra: balról jobbra az 5., 6., 7. és 8. évfolyam témakörei, a tankönyv sorrendjében, külön sávban az egyetemes és a magyar történelem. * = kiegészítő lecke. Forrás: Oktatási Hivatal, Történelem 5–8. tankönyv és Képes történelmi atlasz általános iskolásoknak." />}
      {mats && subj === 'foldrajz' && !alt && <GeoLine mats={subjMats.filter((m) => !filter || m.id === filter)} done={done} />}
      {mats && subj === 'foldrajz' && alt && <GeoBoard mats={subjMats.filter((m) => !filter || m.id === filter)} done={done} />}

      {subj === 'tortenelem' && <details className="panel mt study-eras">
        <summary><b>📏 Korszakhatárok</b> – kezdő és záró évszám, a határt jelző eseménnyel</summary>
        <div className="study-eras-grid">
          {[['🌍 Egyetemes történelem', UNIVERSAL], ['🇭🇺 Magyar történelem', HUNGARIAN]].map(([t, list]) => (
            <div key={t}>
              <h3>{t}</h3>
              <table className="table"><tbody>
                {list.map((e) => (
                  <tr key={e.name}>
                    <td style={{ borderLeft: `6px solid ${e.color}` }}><b>{e.name}</b><div className="small muted">{yearLabel(e.from)} – {e.to >= 2026 ? 'napjainkig' : yearLabel(e.to)}</div></td>
                    <td className="small">▶ {e.start}<br />◀ {e.end}</td>
                  </tr>
                ))}
              </tbody></table>
            </div>
          ))}
        </div>
      </details>}

      {subj === 'foldrajz' ? (isTeacher && <details className="panel mt"><summary><b>🛠️ Tanári: a földrajz tananyagok feldolgozása</b></summary>
      <div className="study-mats">
        {subjMats.filter((m) => !filter || m.id === filter).map((m) => (
          <div key={m.id} className="study-mat" style={{ '--mc': m.color }}>
            <div className="study-mat-head">
              <b>{m.subject === 'foldrajz' ? geoTitle(m) : m.title}</b>
              {m.digest && m.subject !== 'foldrajz' && <span className="small muted">{yearLabel(m.digest.from)} – {yearLabel(m.digest.to)}</span>}
            </div>
            {m.digest ? (
              <>
                <p className="small">{m.digest.summary}</p>
                <div className="study-chips">
                  {m.digest.chapters.map((c) => (
                    <Link key={c.idx} className={`study-chip${done.has(`${m.id}:${c.idx}`) ? ' done' : ''}`} to={`/tanulas/${m.id}/${c.idx}`}>
                      {done.has(`${m.id}:${c.idx}`) ? '✓ ' : ''}{c.idx + 1}. {c.title}
                    </Link>
                  ))}
                </div>
                {isTeacher && <button className="btn btn-sm" onClick={async () => {
                  if (!confirm('Újra feldolgoztatod ezt a tananyagot? A fejezetkivonatok is újra készülnek.')) return;
                  try { const d = await askAI({ action: 'digest', material_id: m.id, force: true }); setMats((l) => l.map((x) => (x.id === m.id ? { ...x, digest: d } : x))); toast('Újra feldolgozva.', 'ok'); }
                  catch (e) { toast(e.message, 'bad'); }
                }}>↻ Újrafeldolgozás</button>}
              </>
            ) : <p className="small muted">Feldolgozásra vár…</p>}
          </div>
        ))}
      </div>
      </details>) : <>
      <h2 className="mt">Tananyagok és fejezeteik</h2>
      <div className="study-mats">
        {subjMats.filter((m) => !filter || m.id === filter).map((m) => (
          <div key={m.id} className="study-mat" style={{ '--mc': m.color }}>
            <div className="study-mat-head">
              <b>{m.subject === 'foldrajz' ? geoTitle(m) : m.title}</b>
              {m.digest && m.subject !== 'foldrajz' && <span className="small muted">{yearLabel(m.digest.from)} – {yearLabel(m.digest.to)}</span>}
            </div>
            {m.digest ? (
              <>
                <p className="small">{m.digest.summary}</p>
                <div className="study-chips">
                  {m.digest.chapters.map((c) => (
                    <Link key={c.idx} className={`study-chip${done.has(`${m.id}:${c.idx}`) ? ' done' : ''}`} to={`/tanulas/${m.id}/${c.idx}`}>
                      {done.has(`${m.id}:${c.idx}`) ? '✓ ' : ''}{c.idx + 1}. {c.title}
                    </Link>
                  ))}
                </div>
                {isTeacher && <button className="btn btn-sm" onClick={async () => {
                  if (!confirm('Újra feldolgoztatod ezt a tananyagot? A fejezetkivonatok is újra készülnek.')) return;
                  try { const d = await askAI({ action: 'digest', material_id: m.id, force: true }); setMats((l) => l.map((x) => (x.id === m.id ? { ...x, digest: d } : x))); toast('Újra feldolgozva.', 'ok'); }
                  catch (e) { toast(e.message, 'bad'); }
                }}>↻ Újrafeldolgozás</button>}
              </>
            ) : <p className="small muted">Feldolgozásra vár…</p>}
          </div>
        ))}
      </div>
      </>}
    </div>
  );
}

// Földrajz: témakör-tábla (nem időrendi) – a témakörök sorban (I–XII.), alattuk a fejezeteik
const GEO_TEMAKOR = ['Tájékozódás a földrajzi térben', 'Tájékozódás a kozmikus térben és az időben', 'A kőzetburok földrajza', 'A levegőburok földrajza', 'A vízburok földrajza', 'A geoszférák kölcsönhatásai és a földrajzi övezetesség', 'Átalakuló települések, demográfiai problémák', 'A nemzetgazdaságtól a globális világgazdaságig', 'Magyarország – helyünk a Kárpát-medencében és Európában', 'Európa földrajza', 'Az Európán kívüli kontinensek földrajza', 'A fenntartható jövő dilemmái'];
const GEO_ICONS = ['🧭', '🪐', '🌋', '🌬️', '🌊', '⛰️', '🏙️', '🏭', '🇭🇺', '🇪🇺', '🌎', '🌱'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const geoNum = (m) => parseInt((m.title.match(/(\d+)/) || [])[1], 10) || 99;
export const geoTitle = (m) => { const n = geoNum(m); return /gyujtemeny|gyűjtemény/i.test(m.title) && GEO_TEMAKOR[n - 1] ? `${ROMAN[n - 1]}. ${GEO_TEMAKOR[n - 1]}` : m.title; };
const cleanCh = (t) => t.replace(/^\s*(\d+|[IVX]+)\.\s*/, '');
function GeoBoard({ mats, done }) {
  const list = mats.filter((m) => m.digest?.chapters?.length).sort((a, b) => geoNum(a) - geoNum(b));
  if (!list.length) return <p className="muted">Még nincs feldolgozott földrajz tananyag.</p>;
  return (
    <div className="geo-board">
      {list.map((m) => {
        const n0 = geoNum(m);
        const chs = m.digest.chapters.filter((c) => !/feladatgy|^bevezet/i.test(c.title));
        const n = chs.filter((c) => done.has(`${m.id}:${c.idx}`)).length;
        return (
          <div key={m.id} className="geo-card" style={{ '--mc': m.color }}>
            <div className="geo-card-head">
              <span className="geo-num">{GEO_ICONS[(n0 - 1) % 12] || '📘'}</span>
              <b>{geoTitle(m)}</b>
            </div>
            <div className="geo-prog"><i style={{ width: `${(100 * n) / Math.max(1, chs.length)}%` }} /></div>
            <span className="small muted">{chs.length} fejezet · {n} kész</span>
            <ol className="geo-chs">
              {chs.map((c) => (
                <li key={c.idx}><Link className={done.has(`${m.id}:${c.idx}`) ? 'done' : ''} to={`/tanulas/${m.id}/${c.idx}`}>{done.has(`${m.id}:${c.idx}`) ? '✓ ' : ''}{cleanCh(c.title)}</Link></li>
              ))}
            </ol>
          </div>
        );
      })}
    </div>
  );
}

// Földrajz: a 9–10–11. évfolyam tankönyveinek témakörei sorban egy vonalon, három sávban
// (természet-, társadalom- és gazdaságföldrajz); minden lecke a saját tankönyvi oldalaival nyílik meg
const GEO_LANES = [['termeszet', '🏔️ Természetföldrajz'], ['tarsadalom', '👥 Társadalomföldrajz'], ['gazdasag', '🏭 Gazdaságföldrajz']];
const ALT_LANES = [['egyetemes', '🌍 Egyetemes történelem'], ['magyar', '🇭🇺 Magyar történelem'], ['egyeb', '🧭 Személyes történelem']];
function GeoLine({ mats, done, lanes = GEO_LANES, note }) {
  const list = mats.filter((m) => m.digest?.geo).sort((a, b) => (a.digest.grade || 0) - (b.digest.grade || 0));
  if (!list.length) return <p className="muted">Még nincs feltöltött tankönyv.</p>;
  // üres sáv (pl. nincs „személyes történelem” lecke a szűrt évfolyamon) nem jelenik meg
  lanes = lanes.filter(([lane]) => list.some((m) => (m.digest.chapters || []).some((c) => (c.subs || []).some((x) => x.lane === lane))));
  const cols = list.flatMap((m) => (m.digest.chapters || []).map((c) => ({ m, c })));
  return (
    <div className="geoline-wrap">
      <div className="geoline" style={{ gridTemplateColumns: `170px repeat(${cols.length}, 250px)` }}>
        <div className="gl-corner">Témakörök →</div>
        {cols.map(({ m, c }, k) => (
          <div key={`h-${m.id}-${c.idx}`} className={`gl-head${k === 0 || cols[k - 1].m.id !== m.id ? ' gl-first' : ''}`}>
            <span className="gl-grade">{m.digest.grade}. évfolyam</span>
            <b>{c.title}</b>
          </div>
        ))}
        {lanes.map(([lane, name]) => [
          <div key={`l-${lane}`} className={`gl-lane gl-${lane}`}>{name}</div>,
          ...cols.map(({ m, c }, k) => (
            <div key={`${lane}-${m.id}-${c.idx}`} className={`gl-cell gl-${lane}${k === 0 || cols[k - 1].m.id !== m.id ? ' gl-first' : ''}`}>
              {(c.subs || []).map((x, j) => (x.lane === lane ? (
                <Link key={j} className={`gl-item${done.has(`${m.id}:${1000 + c.idx * 50 + j}`) ? ' done' : ''}${x.extra ? ' extra' : ''}`} to={`/tanulas/${m.id}/${c.idx}?al=${j}`} title={x.extra ? 'Kiegészítő tananyag' : undefined}>
                  {done.has(`${m.id}:${1000 + c.idx * 50 + j}`) ? '✓ ' : ''}{x.label}{x.extra ? ' *' : ''}
                </Link>
              ) : null))}
            </div>
          )),
        ])}
      </div>
      <p className="small muted">{note || 'Görgesd oldalra: balról jobbra a 9., a 10. és a 11. évfolyam témakörei, a tankönyv sorrendjében. * = kiegészítő tananyag. Forrás: Oktatási Hivatal, Földrajz 9., 10. és 11. tankönyv.'}</p>
    </div>
  );
}

// Két párhuzamos sáv: egyetemes és magyar történelem, a korszakhatárok évszámmal és eseménnyel
// Sötét, letisztult megjelenés: a kártya bal csíkja jelzi a korszakot; szűrő, kereső (témára is), nagyítás, súgó-buborék
const TB_ACCENT = [[476, '#10B981', 'Ókor'], [1492, '#F59E0B', 'Középkor'], [1789, '#3B82F6', 'Kora újkor'], [1914, '#8B5CF6', 'Újkor'], [Infinity, '#F43F5E', 'Jelenkor']];
const tbAccent = (y) => TB_ACCENT.find(([to]) => y < to);
// a lecke érettségi témakörei (a követelményrendszer altémái)
const tbTopics = (c) => subtopicsOfLesson(c.num, c.title).map((id) => { const s = subtopicById(id); const t = s && topicByKey(s.key); return s ? `${t ? `${t.title} – ` : ''}${s.title}` : null; }).filter(Boolean);
const tbSplit = (c) => {
  const m = String(c.title || '').match(/^\s*((?:\d+\.)+\d*(?:-\d+)?\.?)\s*(.*)$/);
  return m ? [m[1].replace(/\.?$/, '.'), m[2]] : [c.num ? `${c.num}.` : `${c.idx + 1}.`, c.short || c.title];
};
const tbNorm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function TimeBands({ chapters, done }) {
  const nav = useNavigate();
  const [laneF, setLaneF] = useState(() => { try { return localStorage.getItem('kortar-tb-lane') || 'all'; } catch { return 'all'; } });
  const [reqOnly, setReqOnly] = useState(false);
  const [q, setQ] = useState('');
  const [zoom, setZoom] = useState(() => { try { return Number(localStorage.getItem('kortar-tb-zoom')) || 1.3; } catch { return 1.3; } });
  const [tip, setTip] = useState(null);
  useEffect(() => { try { localStorage.setItem('kortar-tb-lane', laneF); localStorage.setItem('kortar-tb-zoom', String(zoom)); } catch { /* nincs tárhely */ } }, [laneF, zoom]);
  const zoomBy = (d) => setZoom((z) => Math.min(3, Math.max(0.7, Math.round((z + d) * 10) / 10)));

  // keresés: cím, sorszám, tananyag és az érettségi témakör (altéma) neve alapján
  const all = useMemo(() => chapters.map((c) => { const topics = tbTopics(c); return { ...c, topics, hay: tbNorm(`${c.title} ${c.num || ''} ${c.mat.title} ${topics.join(' ')}`) }; }), [chapters]);
  const words = tbNorm(q).split(/\s+/).filter(Boolean);
  const list = all.filter((c) => (!reqOnly || c.topics.length) && words.every((w) => c.hay.includes(w)));

  const wrapRef = useRef(null);
  useEffect(() => { setTip(null); }, [q, reqOnly, laneF]);
  const W = Math.round(2400 * zoom);
  const PAD = 190; // a rögzített sávcímkék helye
  const x = (y) => PAD + tpos(y) * (W - PAD - 30);
  const CARD_H = 54, GAP = 10, RH = CARD_H + GAP, CARD_MIN = 230;
  const rows = (src) => {
    const ends = [];
    return [...src].sort((a, b) => a.from - b.from).map((c) => {
      const x0 = x(c.from), x1 = Math.max(x(c.to), x0 + CARD_MIN);
      let r = ends.findIndex((e) => e < x0 - GAP);
      if (r < 0) { r = ends.length; ends.push(0); }
      ends[r] = x1;
      return { ...c, x0, x1, r };
    });
  };
  const showU = laneF !== 'hun', showH = laneF !== 'uni';
  const uni = showU ? rows(list.filter((c) => c.scope === 'egyetemes' || c.scope === 'vegyes')) : [];
  const hun = showH ? rows(list.filter((c) => c.scope === 'magyar' || c.scope === 'vegyes')) : [];
  const other = list.filter((c) => c.scope === 'egyeb');
  const nRows = (l) => Math.max(1, ...l.map((c) => c.r + 1));
  const HEAD = 62; // korszaknév és határévek a sáv tetején
  const yAxis = 34;
  let y = 66;
  const yU = y, hU = showU ? HEAD + nRows(uni) * RH + 14 : 0; if (showU) y += hU + 40;
  const yH = y, hH = showH ? HEAD + nRows(hun) * RH + 14 : 0; if (showH) y += hH + 20;
  const H = y + 10;

  const band = (eras, y0, h, cls) => (
    <g className={cls}>
      {eras.map((e, i) => {
        const w = Math.max(2, x(e.to) - x(e.from));
        const [, col] = tbAccent(e.from);
        const wide = w > 230;
        const ly = y0 + 18 + (wide ? 0 : (i % 2) * 22);
        return (
          <g key={e.name}>
            <title>{`${e.name}\n▶ ${e.start}\n◀ ${e.end}`}</title>
            <rect x={x(e.from)} y={y0} width={w} height={h} style={{ fill: col }} className="tb-zone" />
            <line x1={x(e.from)} x2={x(e.from)} y1={y0} y2={y0 + h} className="tb-bound" />
            <text x={x(e.from) + 8} y={ly} className="tb-era" style={{ fill: col }}>{wide || e.name.length * 7.4 < w ? e.name : `${e.name.slice(0, Math.max(3, Math.floor(w / 7.4) - 1))}…`}</text>
            <text x={x(e.from) + 8} y={ly + 14} className="tb-edge">{wide ? `▶ ${e.start}` : `${yearLabel(e.from)}–${e.to >= 2026 ? '' : yearLabel(e.to)}`}</text>
            {(e.marks || []).map(([yr, t]) => (
              <g key={yr}>
                <line x1={x(yr)} x2={x(yr)} y1={y0 + HEAD - 6} y2={y0 + h} className="tb-mark" />
                <text x={x(yr) + 4} y={y0 + h - 5} className="tb-marktext">{yr}: {t}</text>
              </g>
            ))}
          </g>
        );
      })}
      <line x1={x(eras[eras.length - 1].to)} x2={x(eras[eras.length - 1].to)} y1={y0} y2={y0 + h} className="tb-bound" />
    </g>
  );
  // keresés vagy szűrés után az első találathoz görget
  const first = [...uni, ...hun].sort((a, b) => a.x0 - b.x0)[0];
  useEffect(() => {
    const el = wrapRef.current;
    if (el && first && (q || reqOnly)) el.scrollTo({ left: Math.max(0, first.x0 - PAD - 20), behavior: 'smooth' });
  }, [q, reqOnly, laneF, zoom]);
  const show = (e, c) => setTip({ c, x: e.clientX, y: e.clientY });
  const cards = (l, y0) => l.map((c) => {
    const key = `${c.mat.id}:${c.key ?? c.idx}`;
    const [num, title] = tbSplit(c);
    const [, col] = tbAccent(c.from);
    const go = () => nav(`/tanulas/${c.mat.id}/${c.idx}${c.subK != null ? `?al=${c.subK}` : ''}`);
    return (
      <foreignObject key={`${key}-${y0}`} x={c.x0} y={y0 + HEAD + c.r * RH} width={c.x1 - c.x0} height={CARD_H} className="tb-fo">
        <div className={`tb-card${done.has(key) ? ' done' : ''}`} style={{ '--acc': col }} role="link" tabIndex={0}
          aria-label={`${num} ${title}, ${yearLabel(c.from)}–${yearLabel(c.to)}`}
          onClick={go} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }}
          onMouseEnter={(e) => show(e, c)} onMouseMove={(e) => show(e, c)} onMouseLeave={() => setTip(null)}
          onFocus={(e) => { const r = e.currentTarget.getBoundingClientRect(); setTip({ c, x: r.left + 20, y: r.bottom }); }} onBlur={() => setTip(null)}>
          <span className="tb-num">{done.has(key) ? '✓ ' : ''}{num}</span>
          <span className="tb-title">{title}</span>
        </div>
      </foreignObject>
    );
  });

  return (
    <div className="tb-shell">
      <div className="tb-toolbar" role="toolbar" aria-label="Idővonal szűrése">
        <div className="tb-seg" role="group" aria-label="Sáv">
          {[['all', 'Összes'], ['uni', 'Csak egyetemes'], ['hun', 'Csak magyar']].map(([k, t]) => (
            <button key={k} className={laneF === k ? 'on' : ''} aria-pressed={laneF === k} onClick={() => setLaneF(k)}>{t}</button>
          ))}
          <button className={reqOnly ? 'on' : ''} aria-pressed={reqOnly} onClick={() => setReqOnly((v) => !v)} title="Csak az érettségi követelmény témaköreihez kapcsolt leckék">Érettségi követelmény</button>
        </div>
        <div className="tb-search">
          <span aria-hidden="true">🔎</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keresés: lecke, sorszám vagy téma (pl. reformáció, 1.5.1)" aria-label="Keresés leckére vagy témára" />
          {q && <button className="tb-x" onClick={() => setQ('')} aria-label="Keresés törlése">✕</button>}
        </div>
        <div className="tb-zoom" role="group" aria-label="Nagyítás">
          <button onClick={() => zoomBy(-0.2)} aria-label="Kicsinyítés">−</button>
          <span>{Math.round(zoom * 100)}%</span>
          <button onClick={() => zoomBy(0.2)} aria-label="Nagyítás">+</button>
        </div>
        <div className="tb-legend" aria-hidden="true">{TB_ACCENT.map(([, c, n]) => <span key={n}><i style={{ background: c }} />{n}</span>)}</div>
      </div>
      {(q || reqOnly) && <p className="tb-count">{list.length ? `${list.length} lecke felel meg.` : 'Nincs ilyen lecke. Próbálj más szót, vagy kapcsold ki a szűrőt.'}</p>}
      <div className="timebands-wrap" ref={wrapRef}>
        <div className="tb-inner" style={{ width: W, height: H }}>
          <div className="tb-labels" style={{ height: H }}>
            {showU && <div className="tb-lanelabel" style={{ top: yU, height: hU }}><span>Egyetemes történelem</span></div>}
            {showH && <div className="tb-lanelabel" style={{ top: yH, height: hH }}><span>Magyar történelem</span></div>}
          </div>
          <svg className="timebands" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="Idővonal: egyetemes és magyar történelem">
            <g className="tb-axis">
              <line x1={PAD} x2={W - 30} y1={yAxis} y2={yAxis} />
              {TICKS.map((t) => (
                <g key={t}><line x1={x(t)} x2={x(t)} y1={yAxis - 4} y2={yAxis + 4} /><text x={x(t)} y={yAxis - 10} textAnchor="middle">{yearLabel(t)}</text></g>
              ))}
            </g>
            {showU && band(UNIVERSAL, yU, hU, 'tb-uni')}
            {showU && showH && <line x1={0} x2={W} y1={yU + hU + 20} y2={yU + hU + 20} className="tb-split" />}
            {showH && band(HUNGARIAN, yH, hH, 'tb-hun')}
            <g className="tb-cards">{cards(uni, yU)}{cards(hun, yH)}</g>
          </svg>
        </div>
      </div>
      {tip && (
        <div className="tb-tip" role="tooltip" style={{ left: Math.min(tip.x + 14, window.innerWidth - 340), top: Math.min(tip.y + 16, window.innerHeight - 160) }}>
          <b>{tip.c.title}</b>
          <div className="tb-tip-y" style={{ color: tbAccent(tip.c.from)[1] }}>{yearLabel(tip.c.from)}{tip.c.to !== tip.c.from ? ` – ${yearLabel(tip.c.to)}` : ''} · {tbAccent(tip.c.from)[2]}</div>
          {tip.c.topics.length > 0 && <div className="tb-tip-t">📌 {tip.c.topics.join(' · ')}</div>}
          <div className="tb-tip-m">{tip.c.mat.title}</div>
        </div>
      )}
      {other.length > 0 && (
        <div className="study-chips" style={{ marginTop: 8 }}>
          <span className="small muted">Korszakhoz nem köthető fejezetek:</span>
          {other.map((c) => <Link key={`${c.mat.id}-${c.idx}`} className="study-chip" to={`/tanulas/${c.mat.id}/${c.idx}`}>{c.title}</Link>)}
        </div>
      )}
    </div>
  );
}

// ---------- Egy fejezet feldolgozása ----------
const secsText = (secs) => secs.map((x) => `${x.h ? `## ${x.h}\n` : ''}${x.paras.map((p) => (p.bullet ? `- ${p.t}` : p.t)).join('\n')}`).join('\n\n').slice(0, 45000);

const TABS = [['teljes', '📖 Teljes tananyag'], ['tankonyv', '📗 Tankönyv'], ['vazlat', '📋 Vázlat'], ['terkep', '🧠 Gondolattérkép'], ['lepesek', '🪜 Lépésről lépésre'], ['fogalmak', '💡 Fogalmak'], ['evszamok', '📅 Évszámok'], ['szemelyek', '👤 Személyek és helyek'], ['ok', '🔗 Ok és okozat'], ['cornell', '📓 Cornell-jegyzet'], ['forrasok', '📜 Források'], ['kerdezz', '🦉 Kérdezz'], ['video', '🎬 Videók'], ['dontes', '🏛️ Döntések, fogalmak']];
const LeckeDontes = lazy(() => import('./LeckeDontes.jsx'));

// „Ezt kell tudnod”: a fejezet legfontosabb pontjai egy pillantásra
function KnowBox({ ch }) {
  const heads = (ch.outline || []).map((o) => o.h).filter(Boolean).slice(0, 5);
  const dates = (ch.dates || []).slice(0, 4);
  const cons = (ch.concepts || []).slice(0, 6);
  if (!heads.length && !dates.length && !cons.length) return null;
  return (
    <details className="know-box" open>
      <summary>🎯 Ezt kell tudnod</summary>
      {heads.length > 0 && <ol>{heads.map((h, k) => <li key={k}>{h}</li>)}</ol>}
      {dates.length > 0 && <p className="know-chips">📅 {dates.map((d, k) => <span key={k}><b>{d.when}</b> {d.e}</span>)}</p>}
      {cons.length > 0 && <p className="know-chips">💡 {cons.map((c, k) => <span key={k} title={c.x}>{c.t}</span>)}</p>}
    </details>
  );
}

// a 12 fül három tanulási lépésbe rendezve (+ továbbiak)
const STEPS = [
  ['megertem', '1. Megértem', 'Olvasd el, lásd át', ['vazlat', 'terkep', 'teljes', 'tankonyv']],
  ['megtanulom', '2. Megtanulom', 'Jegyzet és kártyák', ['cornell', 'fogalmak', 'evszamok', 'szemelyek']],
  ['ellenorzom', '3. Ellenőrzöm', 'Kérdések, feladatok', ['lepesek', 'ok']],
  ['tobb', '➕ Továbbiak', 'Források, Mentor, videók', ['forrasok', 'kerdezz', 'video']],
];
const stepOf = (k) => STEPS.find((g) => g[3].includes(k))?.[0] || 'megertem';
// egységes füles navigáció a leckén belül; a többi rész a „Továbbiak” alatt
const LESSON_TABS = [['teljes', 'Tananyag'], ['vazlat', 'Vázlat'], ['cornell', 'Cornell-jegyzet'], ['terkep', 'Gondolattérkép'], ['fogalmak', 'Tanulókártyák'], ['lepesek', 'Gyakorlás'], ['dontes', 'Döntések, fogalmak']];
const EXTRA_TABS = [['tankonyv', 'Tankönyv oldalai'], ['evszamok', 'Évszámok'], ['szemelyek', 'Személyek és helyek'], ['ok', 'Ok és okozat'], ['forrasok', 'Források'], ['kerdezz', 'Kérdezz a Mentortól'], ['video', 'Videók']];

export function StudyChapter() {
  const { mid, idx } = useParams();
  const go = useNavigate();
  const i = Number(idx) || 0;
  const { isTeacher, student } = useAuth();
  const hero = useHero();
  const [dig, setDig] = useState(null);
  const [mat, setMat] = useState(null);
  const [ch, setCh] = useState(null);
  const [err, setErr] = useState('');
  // a választott fül a címben marad, így a forrásból visszalépve ugyanott folytatható a tanulás
  const [sp2, setSp2] = useSearchParams();
  const tab = TABS.some(([k]) => k === sp2.get('ful')) ? sp2.get('ful') : (ch ? 'vazlat' : 'teljes');
  // alfejezet (?al=k): a tankönyv x.y.z pontja; a Mentor és a haladás saját sorszámot kap
  const alRaw = sp2.get('al');
  const al = alRaw != null && alRaw !== '' && Number.isFinite(Number(alRaw)) ? Number(alRaw) : null;
  const key = al != null ? 1000 + i * 50 + al : i;
  const setTab = (k) => setSp2((p) => { const n = new URLSearchParams(p); n.set('ful', k); return n; }, { replace: true });
  // a Tanulok oldal „Cornell-jegyzetek / Gondolattérképek / Tanulókártyák” kártyájáról érkezve az a fül nyílik meg
  useEffect(() => { try { const f = sessionStorage.getItem('kortar-next-ful'); if (f && !sp2.get('ful') && TABS.some(([k]) => k === f)) setTab(f); sessionStorage.removeItem('kortar-next-ful'); } catch { /* nincs */ } }, []);
  const [more, setMore] = useState(false);
  const [full, setFull] = useState({ loading: true });
  // előre megírt Cornell-jegyzet (undefined: még tölt, null: nincs) – az MI feldolgozására nem kell várni
  const [ready, setReady] = useState(undefined);
  useEffect(() => {
    let off = false;
    setReady(undefined);
    readyCornell(mid, key).then((c) => { if (!off) setReady(c); });
    return () => { off = true; };
  }, [mid, key]);

  useEffect(() => {
    let off = false;
    setCh(null); setErr(''); setFull({ loading: true });
    (async () => {
      try {
        const { data: m } = await supabase.from('materials').select('id,title,subject,topic,body,folder,level').eq('id', mid).single();
        if (!off) setMat(m);
        const d = await askAI({ action: 'digest', material_id: mid });
        // illusztrált tanulólap témája: a tanuló a hozzá tartozó tankönyvi fejezetből tanul (pl. Anjou-kor → 3.4)
        const own = d.chapters?.[i]?.pdf;
        if (m?.folder === 'Illusztrált tanulólapok' && Array.isArray(own) && own[0]?.idx != null) {
          go(`/tanulas/${own[0].m}/${own[0].idx}${sp2.get('ful') ? `?ful=${sp2.get('ful')}` : ''}`, { replace: true });
          return;
        }
        if (!off) setDig(d);
        // a fejezet pontos szövege a PDF-ből (MI nélkül); a Mentor is ebből dolgozik, hogy semmi ne maradjon ki
        let secs = [];
        try {
          const sub = al != null ? d.chapters?.[i]?.subs?.[al] : null;
          if (sub?.json) {
            // földrajz-lecke: a tankönyv előre kinyert, kiemelt szövege
            const js = await fetch(new URL(sub.json, document.baseURI)).then((r) => (r.ok ? r.json() : null)).catch(() => null);
            secs = js ? structureFromLines(js.lines).secs : [];
          } else {
            const st = await materialStructure(mid);
            secs = chapterSections(st, d.chapters || [], i);
            if (sub) secs = subSections(secs, d.chapters[i].subs, al);
          }
          let from = null;
          const pdfLinks = [];
          // képes tanulólap (nincs saját PDF): a fejezethez kapcsolt tananyag-PDF pontos szövege
          const links = d.chapters?.[i]?.pdf;
          if (!secs.length && Array.isArray(links) && links.length) {
            from = [];
            for (const ln of links) {
              const st2 = await materialStructure(ln.m);
              if (!st2) continue;
              const [{ data: dg2 }, { data: m2 }, { data: f2 }] = await Promise.all([
                supabase.from('material_digests').select('data').eq('material_id', ln.m).maybeSingle(),
                supabase.from('materials').select('title').eq('id', ln.m).maybeSingle(),
                supabase.from('material_files').select('path,name,mime').eq('material_id', ln.m).order('sort'),
              ]);
              const pdf2 = (f2 || []).find((f) => /pdf/i.test(f.mime || '') || /\.pdf$/i.test(f.name || ''));
              const chs = dg2?.data?.chapters || [];
              const part = ln.idx != null ? chapterSections(st2, chs, ln.idx) : st2.secs.filter((x) => x.page >= ln.from && x.page <= (ln.to ?? ln.from));
              if (part.length && pdf2) pdfLinks.push({ label: chs[ln.idx]?.title || m2?.title || 'Tananyag', url: `${fileUrl(pdf2.path)}#page=${part[0].page || 1}` });
              if (part.length) { secs = secs.concat(part); from.push(`${m2?.title || 'Tananyag'}${ln.idx != null && chs[ln.idx] ? ` – ${chs[ln.idx].title}` : ''}`); }
            }
          }
          if (secs.length && !from) {
            // saját tankönyvi PDF: a fejléc linkje a PDF-et nyitja meg a fejezet első oldalán
            const { data: ownF } = await supabase.from('material_files').select('path,name,mime').eq('material_id', mid).order('sort');
            const ownPdf = (ownF || []).find((f) => /pdf/i.test(f.mime || '') || /\.pdf$/i.test(f.name || ''));
            // ha a fejezet külön PDF-ként is fel van töltve, az nyílik meg (csak a fejezet oldalai, nem az egész könyvfejezet)
            const chPdf = d.chapters?.[i]?.chapterPdf;
            if (sub?.pdf) pdfLinks.push({ label: sub.label, url: fileUrl(sub.pdf) });
            else if (chPdf) pdfLinks.push({ label: d.chapters?.[i]?.title || 'Fejezet', url: fileUrl(chPdf) });
            else if (ownPdf) pdfLinks.push({ label: d.chapters?.[i]?.title || m?.title || 'Tananyag', url: `${fileUrl(ownPdf.path)}#page=${secs[0]?.page || 1}` });
          }
          if (!off) setFull({ secs, from, pdfLinks });
          // nincs szöveges PDF (pl. illusztrált tanulólap): a fejezethez tartozó kép jelenjen meg
          // nincs PDF, de a tananyag szövegként van feltöltve (pl. általános iskolai anyagok): a fejezet része ebből
          if (!secs.length && m?.body && m.body.length > 200) {
            const parts = m.body.split(/\n(?=#{1,3} )/);
            const want = normalize(String(d.chapters?.[i]?.title || '').replace(/^\s*[\d.]+\s*/, '')).slice(0, 25);
            const part = parts.find((x) => normalize(x.split('\n')[0]).includes(want));
            if (!off) setFull({ secs, body: part || (d.chapters?.length === 1 ? m.body : '') });
          }
          if ((!secs.length || from?.length) && !(m?.body && m.body.length > 200)) {
            const { data: fl } = await supabase.from('material_files').select('path,name,mime,sort').eq('material_id', mid).order('sort');
            const imgs = (fl || []).filter((f) => /^image\//.test(f.mime || '') || /\.(jpe?g|png|webp|gif)$/i.test(f.name || ''));
            if (imgs.length) {
              const words = (t) => normalize(String(t || '').replace(/\.[a-z0-9]+$/i, '')).replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 3);
              const want = new Set(words(d.chapters?.[i]?.title));
              const score = (f) => words(f.name.replace(/_/g, ' ')).filter((w) => want.has(w)).length;
              let best = imgs.map((f) => [score(f), f]).sort((a, b) => b[0] - a[0]).filter(([n]) => n > 0 && n >= ([...want].length > 2 ? 2 : 1));
              let pick = best.length ? [best[0][1]] : [];
              if (!pick.length) { const pr = pageRange(d.chapters?.[i]?.pages); if (pr && imgs.length >= (d.chapters || []).length && imgs[pr[0] - 1]) pick = [imgs[pr[0] - 1]]; }
              if (!pick.length && imgs.length <= 3) pick = imgs;
              if (!off) setFull({ secs, from, pdfLinks, images: pick.map((f) => ({ url: fileUrl(f.path), name: f.name })) });
            }
          }
        } catch (e) { if (!off) setFull({ error: `A PDF szövegét nem sikerült kinyerni: ${e.message}` }); }
        const fulltext = secsText(secs);
        const c = await askAI({ action: 'chapter', material_id: mid, idx: key, fulltext });
        if (!off) setCh(c);
      } catch (e) { if (!off) setErr(e.message); }
    })();
    return () => { off = true; };
  }, [mid, i, al]);

  const sub0 = al != null ? dig?.chapters?.[i]?.subs?.[al] : null;
  const meta = sub0 ? { ...dig.chapters[i], title: sub0.label, from: sub0.from, to: sub0.to, scope: sub0.scope } : dig?.chapters?.[i];
  // a követelményrendszer altémája (fejléc, morzsamenü) – csak az érettségi szintű tankönyvi leckéknél
  const subT = mat && mat.level !== 'alt' && sub0 ? subtopicById(subtopicsOfLesson(sub0.num, sub0.label)[0]) : null;
  const topT = subT ? topicByKey(subT.key) : null;
  const era = meta || mat ? eraFor({ from: meta?.from, to: meta?.to, scope: meta?.scope, subject: mat?.subject, text: `${meta?.title || ''} ${mat?.title || ''} ${mat?.topic || ''}` }) : null;
  // „Folytasd” a kezdőlapon: az utoljára megnyitott lecke
  useEffect(() => {
    if (!meta?.title) return;
    try { localStorage.setItem('kortar-folytasd', JSON.stringify({ to: `/tanulas/${mid}/${i}${sp2.get('al') ? `?al=${sp2.get('al')}` : ''}`, title: meta.title, mat: mat?.title || '', num: sub0?.num || '', subject: mat?.subject || '', level: mat?.level || '', at: Date.now() })); } catch { /* nincs tárhely */ }
  }, [meta?.title, mid, i, sp2.get('al')]);

  // a kész jegyzet elsőbbséget kap az MI jegyzetével szemben
  const cornCh = useMemo(() => (ready ? { title: meta?.title || '', ...(ch || {}), cornell: ready, cornellV: 3 } : ch), [ready, ch, meta?.title]);
  const ctxText = useMemo(() => (ch ? [
    `Fejezet: ${ch.title}`,
    ...(ch.outline || []).map((o) => `${o.h}: ${(o.points || []).join('; ')}`),
    ...(ch.steps || []).map((s) => `${s.title}: ${s.text}`),
    `Fogalmak: ${(ch.concepts || []).map((c) => `${c.t} (${c.x})`).join('; ')}`,
    `Évszámok: ${(ch.dates || []).map((d) => `${d.when}: ${d.e}`).join('; ')}`,
  ].join('\n') : ''), [ch]);

  const markDone = async (correctPct) => {
    if (!student) return;
    try {
      const { data } = await supabase.rpc('study_mark', { p_token: student.token, p_material: mid, p_idx: key, p_step: ch?.steps?.length || 0, p_done: true, p_correct: correctPct });
      hero?.earn?.('tanulas_fejezet', `${mid}:${key}`, null, 'a fejezet végigtanulásáért');
      if (data?.reward) { toast(`Fejezet kész! +${data.reward} 🪙 és +25 XP`, 'ok'); hero?.refresh?.(); }
      else toast('Fejezet kész! ✓', 'ok');
    } catch { /* a haladás mentése nem kritikus */ }
  };

  return (
    <div className="container page study-page">
      <EraDesk era={era}>
      <p className="row space wrap"><Link to="/tanulas">← Idővonal</Link>{full.pdfLinks?.length
        ? <span className="small">{full.pdfLinks.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noreferrer" style={{ marginLeft: 12 }}>📄 PDF: {l.label}</a>)}</span>
        : mat && !full.loading && full.secs?.length > 0 && <Link to={`/tananyagok/${mid}`} className="small">{sub0?.imgs ? '📚 A tankönyv összes leckéje' : '📄 Az eredeti PDF megnyitása'}</Link>}</p>
      {subT ? (
        <>
          <nav className="kt-crumbs" aria-label="Hol vagy"><Link to="/tanulok">Tanulok</Link><span aria-hidden>›</span><Link to={`/temakor/${topT.key}`}>{topT.num}. {topT.title}</Link><span aria-hidden>›</span><Link to={`/temakor/${topT.key}/${subT.id}`}>{subT.num}. {subT.title}</Link></nav>
          <TopicBanner type="fejlec" id={subT.id} kicker={`${subT.num}. ${subT.title} · ${mat?.subject === 'foldrajz' ? 'Földrajz' : 'Történelem'}`} title={meta?.title || 'Lecke'} sub={mat?.title} />
        </>
      ) : (
        <>
          <p className="emp-kicker">{mat?.title}</p>
          <h1>{meta ? (sub0 ? meta.title : `${i + 1}. ${meta.title}`) : 'Fejezet'}</h1>
        </>
      )}
      {meta && (meta.from != null || meta.summary) && <p className="muted">{meta.from != null ? `${yearLabel(meta.from)} – ${yearLabel(meta.to)}` : ''}{meta.from != null && meta.summary ? ' · ' : ''}{meta.summary || ''}</p>}

      {dig && (
        <div className="study-chapnav">
          {(dig.chapters || []).flatMap((c) => (c.subs?.length
            ? c.subs.map((s2, k2) => <Link key={`${c.idx}-${k2}`} to={`/tanulas/${mid}/${c.idx}?al=${k2}`} className={`study-chip${c.idx === i && k2 === al ? ' active' : ''}`}>{s2.label}</Link>)
            : [<Link key={c.idx} to={`/tanulas/${mid}/${c.idx}`} className={`study-chip${c.idx === i ? ' active' : ''}`}>{c.idx + 1}. {c.title}</Link>]))}
        </div>
      )}

      <AtlasMaps maps={sub0?.maps} />
      {err && <p className="error">{err}</p>}
      {!ch && !ready && !err && !full.secs?.length && <div className="study-loading"><span className="spinner" /> A Mentor feldolgozza a fejezetet (először 20–60 másodperc, utána azonnal betölt)…</div>}

      {(ch || ready || full.secs?.length) && (
        <>
          {ch && <KnowBox ch={ch} />}
          <div className="study-tabs kt-lessontabs" role="tablist" aria-label="A lecke részei">
            {LESSON_TABS.filter(([k]) => k !== 'dontes' || mat?.subject === 'tortenelem').map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}
            <button type="button" role="tab" aria-selected={EXTRA_TABS.some(([k]) => k === tab)} aria-expanded={more || EXTRA_TABS.some(([k]) => k === tab)} className={EXTRA_TABS.some(([k]) => k === tab) ? 'active' : ''} onClick={() => setMore(!more)}>Továbbiak ▾</button>
          </div>
          {(more || EXTRA_TABS.some(([k]) => k === tab) || tab === 'lepesek') && (
            <div className="study-tabs study-tabs-more" role="tablist" aria-label="További részek">
              {EXTRA_TABS.filter(([k]) => k !== 'tankonyv' || sub0?.tk?.length).map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}
              {ch && <Link className="study-tab-link" to={`/porgeto?lecke=${mid}:${i}${al != null ? `:${al}` : ''}`}>Korpörgető ebből</Link>}
              {ch && <Link className="study-tab-link" to={`/toronyostrom?anyag=${mid}&fejezet=${key}`}>Toronyroham ebből</Link>}
              {ch && <Link className="study-tab-link" to={`/idoutazo?lecke=${mid}:${i}${al != null ? `:${al}` : ''}`}>Időzavar</Link>}
              {ch && <Link className="study-tab-link" to={`/kivagyoken?lecke=${mid}:${i}${al != null ? `:${al}` : ''}`}>Álarc mögött</Link>}
              {mat?.subject === 'tortenelem' && mat?.level !== 'alt' && <button type="button" onClick={() => document.querySelector('.fgy-practice')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>Érettségi feladatok</button>}
            </div>
          )}
          <FullscreenBox className="panel study-panel">
            {!ch && tab !== 'teljes' && tab !== 'dontes' && tab !== 'tankonyv' && !(tab === 'cornell' && ready) && !(tab === 'forrasok' && mat?.subject === 'tortenelem') && <div className="study-loading"><span className="spinner" /> A Mentor még dolgozik ezen a részen – addig olvasd a „Tananyag” fület!</div>}
            {tab === 'dontes' && <Suspense fallback={<span className="spinner" />}><LeckeDontes mid={mid} idx={key} notes={ready} meta={meta} /></Suspense>}
            {tab === 'tankonyv' && <TkPages tk={sub0?.tk} />}
            {tab === 'teljes' && <FullText key={`${mid}-${i}-${al}`} tk={sub0?.tk} pageImgs={sub0?.imgs} pdfUrl={full.pdfLinks?.find((l) => !l.url.includes('#page='))?.url} secs={full.secs} from={full.from} images={full.images} body={full.body} loading={full.loading} error={full.error} />}
            {ch && tab === 'vazlat' && <Timeline periods={periodsOf(ch, meta)} />}
            {ch && tab === 'vazlat' && (
              <div className="study-outline">
                {(ch.outline || []).map((o, k) => (
                  <details key={k} open>
                    <summary>{o.h}</summary>
                    <ul>{(o.points || []).map((p, j) => <li key={j} dangerouslySetInnerHTML={{ __html: mdToHtml(String(p).replace(/^(\d+)\.\s/, '$1.\u2060 ')).replace(/^<p>|<\/p>$/g, '') }} />)}</ul>
                  </details>
                ))}
              </div>
            )}
            {ch && tab === 'terkep' && <MindMap map={mindmapOf(ch, meta)} storeKey={`${mid}:${key}`} />}
            {ch && tab === 'lepesek' && <Steps steps={ch.steps || []} onDone={markDone} />}
            {ch && tab === 'fogalmak' && <Cards items={(ch.concepts || []).map((c) => [c.t, c.x])} />}
            {ch && tab === 'evszamok' && <Dates dates={ch.dates || []} />}
            {ch && tab === 'szemelyek' && (
              <>
                <h3>👤 Személyek</h3><Cards items={(ch.people || []).map((p) => [p.n, p.x])} />
                <h3 className="mt">📍 Helyszínek (topográfia)</h3><Cards items={(ch.places || []).map((p) => [p.n, p.x])} />
              </>
            )}
            {ch && tab === 'ok' && (
              <div className="study-causes">
                {(ch.causes || []).map((c, k) => (
                  <div key={k} className="study-cause"><span>{c.cause}</span><b>→</b><span>{c.effect}</span></div>
                ))}
              </div>
            )}
            {tab === 'forrasok' && meta && (mat?.subject === 'tortenelem' && mat?.level !== 'alt'
              ? <LessonSources key={`${mid}:${key}`} lessonKey={`${mid}:${key}`} from={meta.from} to={meta.to} scope={meta.scope} title={meta.title} />
              : ch && <TopicSources from={meta.from} to={meta.to} scope={meta.scope} title={meta.title} />)}
            {cornCh && meta && ready !== undefined && tab === 'cornell' && <Cornell key={`${mid}:${key}`} ch={cornCh} meta={meta} secs={full.secs} title={cornCh.title} storeKey={`${mid}:${key}`} subject={mat?.subject} />}
            {ch && tab === 'kerdezz' && <Ask ctx={ctxText} title={ch.title} />}
            {ch && tab === 'video' && (
              <div>
                <p>Magyar nyelvű magyarázó videók a témához – a keresés a YouTube-on nyílik meg:</p>
                <div className="study-chips">
                  {(ch.yt || [ch.title]).map((q) => (
                    <a key={q} className="btn" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`} target="_blank" rel="noreferrer">▶ {q}</a>
                  ))}
                </div>
                <p className="small muted mt">Tipp: a videó után gyere vissza, és a „🦉 Kérdezz” fülön kérdezz rá arra, ami nem volt világos.</p>
              </div>
            )}
          </FullscreenBox>
          {mat?.subject === 'tortenelem' && mat?.level !== 'alt' && meta && <FgyPractice meta={meta} />}
          <div className="row gap wrap mt">
            <Link className="btn btn-primary" to={`/toronyostrom?anyag=${mid}&fejezet=${i}`}>🏰 Toronyroham ebből a fejezetből</Link>
            {dig && (() => {
              const subs = dig.chapters?.[i]?.subs || [];
              if (al != null && al + 1 < subs.length) return <Link className="btn" to={`/tanulas/${mid}/${i}?al=${al + 1}`}>Következő: {subs[al + 1].label} →</Link>;
              const nx = dig.chapters?.[i + 1];
              if (!nx) return null;
              return <Link className="btn" to={`/tanulas/${mid}/${i + 1}${nx.subs?.length ? '?al=0' : ''}`}>Következő: {nx.subs?.length ? nx.subs[0].label : nx.title} →</Link>;
            })()}
            {isTeacher && <button className="btn btn-sm" onClick={async () => {
              if (!confirm('Újra feldolgoztatod ezt a fejezetet?')) return;
              setCh(null);
              try { setCh(await askAI({ action: 'chapter', material_id: mid, idx: key, force: true, fulltext: secsText(full.secs || []) })); } catch (e) { setErr(e.message); }
            }}>↻ Fejezet újrafeldolgozása</button>}
          </div>
          {mat?.subject === 'foldrajz' && pageRange(meta?.pages) && <MaterialFigures material={mat} pages={pageRange(meta.pages)} title="🗺️ A fejezet ábrái, térképei, képei" />}
        </>
      )}
      </EraDesk>
    </div>
  );
}

function Cards({ items }) {
  const [open, setOpen] = useState(null);
  if (!items.length) return <p className="muted">Ebben a fejezetben nincs ilyen elem.</p>;
  return (
    <div className="study-cards">
      {items.map(([t, x], k) => (
        <button key={k} className={`study-card${open === k ? ' open' : ''}`} onClick={() => setOpen(open === k ? null : k)}>
          <b>{t}</b>
          {open === k ? <span>{x}</span> : <span className="muted small">Kattints a magyarázatért</span>}
        </button>
      ))}
    </div>
  );
}

function Dates({ dates }) {
  if (!dates.length) return <p className="muted">Ebben a fejezetben nincs évszám.</p>;
  const list = [...dates].sort((x, y) => (Number(x.year) || 0) - (Number(y.year) || 0));
  const ys = list.map((d) => Number(d.year) || 0);
  const lo = Math.min(...ys), hi = Math.max(...ys);
  const span = Math.max(1, hi - lo);
  const yl = (y) => (y < 0 ? `Kr. e. ${-y}` : String(y));
  // ugyanabban az évben történt események egy csoportban
  const groups = [];
  for (const d of list) {
    const y = Number(d.year) || 0;
    const g = groups[groups.length - 1];
    if (g && g.y === y) g.items.push(d); else groups.push({ y, items: [d] });
  }
  return (
    <div className="dt">
      {/* áttekintő sáv: csak pontok, hogy semmi ne takarjon semmit */}
      <div className="dt-strip" aria-hidden="true">
        <div className="dt-line" />
        {groups.map((g) => (
          <span key={g.y} className="dt-dot" style={{ left: `${2 + ((g.y - lo) / span) * 96}%` }} title={`${yl(g.y)}: ${g.items.map((d) => d.e).join(' · ')}`}>
            <i />{g.items.length > 1 && <sup>{g.items.length}</sup>}
          </span>
        ))}
        <span className="dt-end l">{yl(lo)}</span><span className="dt-end r">{yl(hi)}</span>
      </div>
      {/* függőleges idővonal: minden esemény teljes szöveggel, időrendben */}
      <ol className="dt-v">
        {groups.map((g) => (
          <li key={g.y}>
            <span className="dt-y">{yl(g.y)}</span>
            <div className="dt-evs">
              {g.items.map((d, k) => (
                <div key={k} className="dt-ev">
                  {d.when && d.when !== yl(g.y) && <b>{d.when}</b>}
                  <span>{d.e}</span>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Steps({ steps, onDone }) {
  const hero = useHero();
  const [k, setK] = useState(0);
  const [ans, setAns] = useState({});
  const [score, setScore] = useState(0);
  if (!steps.length) return <p className="muted">Nincs lépésenkénti magyarázat.</p>;
  const s = steps[k];
  const checks = s.check || [];
  const answered = checks.every((_, j) => ans[`${k}-${j}`] != null);
  const total = steps.reduce((a, x) => a + (x.check || []).length, 0);
  return (
    <div className="study-steps">
      <div className="study-stepbar">{steps.map((_, j) => <span key={j} className={j < k ? 'done' : j === k ? 'now' : ''} />)}</div>
      <p className="small muted">{k + 1}. lépés / {steps.length}</p>
      <h3>{s.title}</h3>
      <div className="study-steptext" dangerouslySetInnerHTML={{ __html: mdToHtml(s.text) }} />
      {checks.map((q, j) => {
        const pick = ans[`${k}-${j}`];
        return (
          <div key={j} className="study-check">
            <p><b>Ellenőrző kérdés:</b> {q.q}</p>
            <div className="study-opts">
              {q.o.map((o, n) => (
                <button key={n} disabled={pick != null}
                  className={pick == null ? '' : n === q.c ? 'ok' : n === pick ? 'bad' : ''}
                  onClick={() => { setAns((a) => ({ ...a, [`${k}-${j}`]: n })); if (n === q.c) setScore((x) => x + 1); hero?.answer?.(n === q.c, 'tanulas'); }}>{o}</button>
              ))}
            </div>
          </div>
        );
      })}
      <div className="row gap mt">
        {k > 0 && <button className="btn" onClick={() => setK(k - 1)}>← Vissza</button>}
        {k + 1 < steps.length
          ? <button className="btn btn-primary" disabled={!answered} onClick={() => setK(k + 1)}>Tovább →</button>
          : <button className="btn btn-primary" disabled={!answered} onClick={() => onDone(total ? Math.round((score / total) * 100) : 100)}>✓ Befejeztem a fejezetet ({score}/{total})</button>}
      </div>
      {!answered && <p className="small muted">Válaszolj az ellenőrző kérdésekre a továbblépéshez.</p>}
    </div>
  );
}

const PROMPTS = [
  ['📝 Foglald össze 5 pontban', 'Foglald össze ezt a fejezetet 5 pontban, a legfontosabb évszámokkal és fogalmakkal.'],
  ['🔍 Elemezd: okok és következmények', 'Elemezd a fejezet eseményeit: mik voltak az okok, és mik lettek a következmények? Rövid, tagolt válasz.'],
  ['✍️ Esszévázlat', 'Készíts érettségi esszévázlatot ebből a fejezetből: bevezetés, 3–4 fő gondolat tényekkel, összegzés. Csak vázlat legyen, ne kész esszé.'],
  ['🧒 Magyarázd el egyszerűbben', 'Magyarázd el ennek a fejezetnek a lényegét nagyon egyszerűen, mintha 12 éves lennék, egy hétköznapi hasonlattal.'],
  ['❓ Kérdezz ki engem', 'Tegyél fel nekem 3 rövid kérdést ebből a fejezetből, egyenként, és várd meg a válaszomat.'],
];

function Ask({ ctx, title }) {
  const [msgs, setMsgs] = useState([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [own, setOwn] = useState('');
  const send = async (text) => {
    if (!text.trim() || busy) return;
    const next = [...msgs, { role: 'user', content: text.trim() }];
    setMsgs(next); setQ(''); setBusy(true);
    try {
      let mentor = 'Mentor';
      try { mentor = JSON.parse(localStorage.getItem('kortar-mentor') || '{}').name || 'Mentor'; } catch { /* alap */ }
      const { answer } = await askAI({ action: 'explain', messages: next, context: ctx, context_kind: 'chapter', mentor_name: mentor });
      setMsgs([...next, { role: 'assistant', content: answer }]);
    } catch (e) { setMsgs([...next, { role: 'assistant', content: `⚠️ ${e.message}` }]); }
    finally { setBusy(false); }
  };
  return (
    <div className="study-ask">
      <div className="study-chips">{PROMPTS.map(([l, p]) => <button key={l} className="chip" disabled={busy} onClick={() => send(p)}>{l}</button>)}</div>
      <div className="study-chat">
        {msgs.length === 0 && <p className="muted">Kérdezz bármit erről a fejezetről („{title}”), vagy válassz egy fenti gombot.</p>}
        {msgs.map((m, k) => <div key={k} className={`study-msg ${m.role}`} dangerouslySetInnerHTML={{ __html: m.role === 'assistant' ? mdToHtml(m.content) : mdToHtml(m.content) }} />)}
        {busy && <div className="study-msg assistant muted">🦉 gondolkodik…</div>}
      </div>
      <form className="row gap" onSubmit={(e) => { e.preventDefault(); send(q); }}>
        <input className="input grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pl. Miért volt fontos ez az esemény?" />
        <button className="btn btn-primary" disabled={busy || !q.trim()}>Küldés</button>
      </form>
      <details className="mt">
        <summary><b>🗣️ Mondd el a saját szavaiddal</b> – a Mentor megmondja, mi hiányzik</summary>
        <textarea className="input mt" rows={4} value={own} onChange={(e) => setOwn(e.target.value)} placeholder="Írd le röviden, mit tanultál ebből a fejezetből…" />
        <button className="btn mt" disabled={busy || own.trim().length < 30} onClick={() => { send(`Ezt értettem meg a fejezetből a saját szavaimmal:\n\n${own}\n\nÉrtékeld röviden: mi helyes, mi pontatlan, és mi maradt ki a lényegből?`); setOwn(''); }}>Értékeld</button>
      </details>
    </div>
  );
}
