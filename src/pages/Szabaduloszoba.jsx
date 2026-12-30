// Szabadulószoba: történelmi szabadulószobák listája, játék (egyéni / csapat / osztály) és tanári szerkesztő.
// Beépített szobák: „Az utolsó levonat” (1848. március 15.) és hat haladó, kézzel tervezett szoba (escape/rooms-designed.js). A tanár újakat készíthet, a tananyagból gyors szoba is generálható.
import { lazy, Suspense, useEffect, useState } from 'react';
import { shuffle } from '../data.js';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { useGameScope } from '../games/ui.jsx';
import { Indul, useGyors } from '../games/Menet.jsx';
import Player from '../escape/Player.jsx';
import { ROOM_1848 } from '../escape/rooms.js';
import { ROOMS_DESIGNED } from '../escape/rooms-designed.js';
import { generateRoom } from '../escape/generate.js';
import { readSave } from '../escape/save.js';

const Editor = lazy(() => import('../escape/Editor.jsx'));
const GEN_KEY = 'kortar-szoba-gen';
const fromRow = (d) => ({ ...d.data, id: d.id, dbId: d.id, title: d.title, published: d.published });
// beépített szobák: az eredeti 1848-as és a hat kézzel tervezett (statikus, nem szerkeszthetők felül; a tanár másolatot menthet)
export const BUILTIN_ROOMS = [ROOM_1848, ...ROOMS_DESIGNED];
const BUILTIN_IDS = new Set(BUILTIN_ROOMS.map((r) => r.id));
// lecke-hivatkozás: „anyag:sorszám” → /tanulas/anyag/fejezet?al=alfejezet
const leckeUt = (ref) => { const [mid, n] = String(ref.id || '').split(':'); const k = Number(n) - 1000; return mid && k >= 0 ? `/tanulas/${mid}/${Math.floor(k / 50)}?al=${k % 50}` : null; };

export default function Szabaduloszoba() {
  const { id, mode } = useParams();
  const nav = useNavigate();
  const { isTeacher, student } = useAuth();
  const who = student?.memberId || 'vendeg';
  const [rooms, setRooms] = useState([]);
  const [room, setRoom] = useState(null);
  const [nincs, setNincs] = useState(false);
  const scope = useGameScope();

  useEffect(() => {
    if (!supabase) return;
    supabase.from('escape_rooms').select('id,title,data,published,updated_at').order('updated_at', { ascending: false })
      .then(({ data }) => setRooms((data || []).map(fromRow)));
  }, []);
  useEffect(() => {
    setNincs(false);
    if (!id) { setRoom(null); return; }
    const builtIn = BUILTIN_ROOMS.find((r) => r.id === id);
    if (builtIn) { setRoom(builtIn); return; }
    if (id === 'gen') { try { setRoom(JSON.parse(sessionStorage.getItem(GEN_KEY) || 'null')); } catch { setRoom(null); } return; }
    if (id === 'uj-masolat') {
      let r = null; try { r = JSON.parse(sessionStorage.getItem(GEN_KEY) || 'null'); } catch { /* nincs */ }
      setRoom(r ? { ...r, id: 'uj', dbId: null, published: false, generated: false, title: `${r.title} (másolat)` } : null); return;
    }
    if (id === 'uj') { setRoom({ ...JSON.parse(JSON.stringify(ROOM_1848)), id: 'uj', title: 'Új szabadulószoba', published: false }); return; }
    const r = rooms.find((x) => x.id === id);
    if (r) setRoom(r);
    else if (supabase) supabase.from('escape_rooms').select('id,title,data,published').eq('id', id).maybeSingle().then(({ data }) => { setRoom(data ? fromRow(data) : null); if (!data) setNincs(true); }, () => setNincs(true));
  }, [id, rooms]);

  const quick = (gyors = false) => {
    let items = scope.items;
    if (gyors === true) { // a gyors szoba egyetlen, véletlenül választott korszakból épül
      const k = shuffle([...new Set(items.map((i) => i.tk))]).map((t) => items.filter((i) => i.tk === t)).find((l) => l.length >= 30 && l.filter((i) => i.c === 'személy').length >= 4 && l.filter((i) => i.c === 'évszám').length >= 6); if (k) items = k;
    }
    const r = generateRoom(items, scope.pool, gyors === true ? `Gyors szoba: ${items[0].tk.replace(/^\d+\.\s*/, '')}` : null, gyors === true);
    if (!r) { alert('Ebben a körben kevés az elem – válassz bővebb kört!'); return; }
    sessionStorage.setItem(GEN_KEY, JSON.stringify(gyors === true ? { ...r, gyors: Date.now() } : r));
    nav('/szabaduloszoba/gen', { replace: gyors === true });
  };
  const { indul } = useGyors(!id && !scope.loading && scope.items.length >= 12, () => quick(true), Boolean(id) || (!scope.loading && scope.items.length < 12));

  if (id && mode === 'szerkeszt' && isTeacher && room) {
    return (
      <Suspense fallback={<div className="container page">Betöltés…</div>}>
        <Editor room={room} onBack={() => nav('/szabaduloszoba')}
          onSaved={(r) => { setRooms((rs) => [r, ...rs.filter((x) => x.id !== r.id)]); if (id !== r.id) nav(`/szabaduloszoba/${r.id}/szerkeszt`, { replace: true }); }}
          onPlay={(r) => { sessionStorage.setItem(GEN_KEY, JSON.stringify(r)); nav('/szabaduloszoba/gen'); }} />
      </Suspense>
    );
  }
  if (id && room) {
    const editable = isTeacher && (room.dbId || BUILTIN_IDS.has(room.id) || room.generated);
    return <Player key={room.gyors || room.id} room={room} onGyors={room.gyors ? () => { setRoom(null); quick(true); setTimeout(() => { try { setRoom(JSON.parse(sessionStorage.getItem(GEN_KEY) || 'null')); } catch { /* marad */ } }, 0); } : null} onExit={() => nav('/szabaduloszoba')}
      onEdit={editable ? () => {
        if (room.dbId) nav(`/szabaduloszoba/${room.dbId}/szerkeszt`);
        else { sessionStorage.setItem(GEN_KEY, JSON.stringify({ ...room, id: 'gen' })); nav('/szabaduloszoba/uj-masolat/szerkeszt'); }
      } : null} />;
  }
  if (id && nincs) return <div className="container page"><h1>🔐 Szabadulószoba</h1><p>Nincs ilyen szabadulószoba, vagy még nincs közzétéve.</p><button type="button" className="btn" onClick={() => nav('/szabaduloszoba')}>Vissza a szobákhoz</button></div>;
  if (id) return <div className="container page"><p className="muted">Betöltés…</p></div>;

  if (indul) return <Indul />;

  const list = [...BUILTIN_ROOMS, ...rooms.filter((r) => !BUILTIN_IDS.has(r.id))];
  return (
    <div className="container page sz-list-page">
      <h1>🔐 Szabadulószoba</h1>
      <p className="lead">Történelmi szabadulószobák: fedezd fel a szobát, kattints a tárgyakra, oldd meg az öt bizonyíték feladatát, nyisd ki a ládát, és juss ki az időkorláton belül! Egyedül, csapatban (1–5 fő) vagy az egész osztállyal kivetítve is játszható.</p>
      <div className="sz-cards">
        {list.map((r) => (
          <div key={r.id} className="sz-card">
            <div className="sz-card-img" style={{ backgroundImage: `url(${String(r.bg).includes('/szobak/') || String(r.bg).startsWith('szobak/') ? r.bg.replace('.jpg', '-kicsi.jpg') : r.bg})` }} />
            <div className="sz-card-body">
              <small>{r.place || r.era}</small>
              <h3>{r.title}{isTeacher && r.dbId && !r.published ? ' · 📝 piszkozat' : ''}</h3>
              {(r.difficulty || r.minutes) && <p className="sz-card-meta">{r.era && r.place ? `${r.era} · ` : ''}{r.difficulty || ''}{r.difficulty && r.minutes ? ' · ' : ''}{r.minutes ? `${r.minutes} perc` : ''}</p>}
              <p>{String(r.intro || '').slice(0, 150)}…</p>
              {r.lessonRefs?.length > 0 && <p className="sz-card-leckek small">Kapcsolódó leckék: {r.lessonRefs.map((l, k) => { const u = leckeUt(l); return <span key={l.id}>{k ? ' · ' : ''}{u ? <Link to={u}>{l.title || l.num}</Link> : (l.title || l.num)}</span>; })}</p>}
              <div className="row gap wrap">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => nav(`/szabaduloszoba/${r.id}`)}>{readSave(r, who) ? '▶ Folytatás' : '🔓 Belépés'}</button>
                {isTeacher && r.dbId && <button type="button" className="btn btn-sm" onClick={() => nav(`/szabaduloszoba/${r.id}/szerkeszt`)}>✏️ Szerkesztés</button>}
                {isTeacher && !r.dbId && <button type="button" className="btn btn-sm" onClick={() => { sessionStorage.setItem(GEN_KEY, JSON.stringify(r)); nav('/szabaduloszoba/uj-masolat/szerkeszt'); }}>📄 Másolat szerkesztése</button>}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="panel mt">
        <h2>⚡ Gyors szabadulószoba a tananyagból</h2>
        <p className="small muted">A választott korszak és témák fogalmaiból, évszámaiból, személyeiből és helyszíneiből a gép összeállít egy szobát a szabványos hét tárggyal (időrend, térkép, forrás, összefüggések, hamis állítások, láda, ajtó).</p>
        {scope.ui}
        <button type="button" className="btn btn-primary mt" disabled={scope.loading} onClick={() => quick()}>🎲 Szoba összeállítása és indítás</button>
      </div>
      {isTeacher && (
        <div className="panel mt">
          <h2>✏️ Tanári szerkesztő</h2>
          <p className="small">Új szobát készíthetsz: háttérkép (történelmi szobakép vagy saját feltöltés), kattintható tárgyak kijelölése egérrel, történet, feladatok, megoldások, háromfokozatú segítségek és feloldási feltételek. A feladatokat a KorTér feladatbankjából is betöltheted. A közzétett szobákat a diákok is látják.</p>
          <button type="button" className="btn btn-primary" onClick={() => nav('/szabaduloszoba/uj/szerkeszt')}>+ Új szabadulószoba</button>
        </div>
      )}
    </div>
  );
}
