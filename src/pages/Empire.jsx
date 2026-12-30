// Birodalom: a hős birodalma várral, épületekkel, korszakokkal és alattvalókkal
import { kerdez } from '../kerdez.js';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { srpc } from '../ai.js';
import { supabase } from '../supabase.js';
import { useAuth } from '../App.jsx';
import { useAsync } from '../useAsync.js';
import { useHero, toast } from '../hero.jsx';
import { BuildingThumb } from '../empireDraw.jsx';
import Skyline from '../Skyline.jsx';
import { EmpireMap, CastleBadge, ERAS, ROLES, SOCIETY, CASTLE_AT, TERRAIN, terrain, canPlace, LANDMARK } from '../empireArt.jsx';

const CASTLE_NAMES = ['Palánkvár', 'Kővár', 'Várkastély', 'Bástyás erőd', 'Városerőd'];

function mapSize(n) { return Math.min(9, 5 + 2 * Math.floor(n / 6)); }

export default function Empire() {
  const { isTeacher, student } = useAuth();
  if (isTeacher && !student) return <TeacherEmpires />;
  return <StudentEmpire />;
}

// ---------- Tanári nézet: az osztály birodalmai ----------
const DEMO = {
  name: 'Bemutató birodalom', role: 'nemes', era: 3, castles: [{ name: 'Első vár', level: 3 }], pop: 30,
  buildings: [{ id: 'jobbagytelek', x: 0, y: 3 }, { id: 'jobbagytelek', x: 1, y: 4 }, { id: 'malom', x: 1, y: 0 }, { id: 'kolostor', x: 3, y: 1 },
    { id: 'katedralis', x: 3, y: 2 }, { id: 'vályogház', x: 1, y: 1 }, { id: 'ercbanya', x: 4, y: 4 }, { id: 'cehmuhely', x: 1, y: 3 }],
};
const DEMO_CAT = [
  { id: 'jobbagytelek', kind: 'farm', era: 3 }, { id: 'malom', kind: 'mill', era: 3 }, { id: 'kolostor', kind: 'monastery', era: 3 },
  { id: 'katedralis', kind: 'cathedral', era: 3 }, { id: 'vályogház', kind: 'house', era: 1 }, { id: 'ercbanya', kind: 'mine', era: 3 },
  { id: 'cehmuhely', kind: 'workshop', era: 3 },
];

function TeacherEmpires() {
  const [cls, setCls] = useState('');
  const [view, setView] = useState(null);
  const [err, setErr] = useState('');
  const classes = useAsync(async () => {
    const { data } = await supabase.from('classes').select('id,name').order('name');
    return data || [];
  }, []);
  useEffect(() => { if (!cls && classes.data?.length) setCls(classes.data[0].id); }, [classes.data]);
  const list = useAsync(async () => {
    if (!cls) return [];
    const { data, error } = await supabase.rpc('empire_class_t', { p_class: cls });
    if (error) throw error;
    return data || [];
  }, [cls]);
  const open = async (r) => {
    setErr('');
    const { data, error } = await supabase.rpc('empire_view', { p_member: r.member_id });
    if (error) setErr(error.message); else setView({ ...data, nickname: r.nickname });
  };
  const shown = view || DEMO;
  const sz = view ? mapSize(view.buildings.length) : 5;
  return (
    <div className="container page emp-page">
      <section className={`emp-head era-${shown.era}`}>
        <Skyline />
        <div className="emp-head-main">
          <p className="emp-kicker">👑 Trónra fel! · tanári nézet</p>
          <h1>{view ? `${view.name} – ${view.nickname}` : 'Az osztály birodalmai'}</h1>
          <p style={{ margin: 0 }}>{view ? `${ROLES[view.role]?.icon} ${ROLES[view.role]?.name} · ${ERAS[view.era - 1]?.name} · 🪙 ${view.coins} · 👥 ${view.pop}` : 'A diákok a hősükkel alapítanak birodalmat; itt látod, ki hol tart. Kattints egy sorra a birodalma térképéért.'}</p>
        </div>
        <div className="emp-head-actions">
          <select className="input" value={cls} onChange={(e) => { setCls(e.target.value); setView(null); }}>
            {(classes.data || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {view && <button className="btn" onClick={() => setView(null)}>Bemutató térkép</button>}
        </div>
      </section>
      {err && <p className="error">{err}</p>}
      <div className="emp-grid">
        <div className="card emp-map-wrap">
          <EmpireMap size={sz} era={shown.era} role={shown.role} castleLevel={shown.castles[0].level} buildings={shown.buildings}
            catalog={view ? view.catalog : DEMO_CAT} pop={shown.pop} />
          {!view && <p className="small muted">Bemutató: így néz ki egy középkori birodalom folyóparti malommal, ércbányával a hegyvidéken és jobbágytelkekkel.</p>}
        </div>
        <aside className="card emp-panel">
          <h3>🏆 Rangsor</h3>
          {list.loading && <p className="muted">Betöltés…</p>}
          {list.error && <p className="error">{/function|Could not find/i.test(String(list.error.message)) ? 'A Birodalom adatbázisa még nincs bekapcsolva.' : String(list.error.message)}</p>}
          {list.data?.length === 0 && <p className="muted small">Ebben az osztályban még senki sem alapított birodalmat. A diákok a „Birodalom” menüben kezdhetik el (ehhez hős kell).</p>}
          <div className="emp-tlist">
            {(list.data || []).map((r, i) => (
              <button key={r.member_id} className={`emp-trow${view?.nickname === r.nickname ? ' active' : ''}`} onClick={() => open(r)}>
                <CastleBadge level={r.castle_max} era={r.era} role={r.role} size={46} />
                <span><b>{i + 1}. {r.nickname}</b><span className="small muted"> · {r.name}</span><br />
                  <span className="small">{ROLES[r.role]?.icon} {ERAS[r.era - 1]?.short} · 🏰 {r.castles} · 🏗️ {r.buildings} · 🗺️ {r.provinces} · ✅ {r.total_correct ?? 0}</span></span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

function StudentEmpire() {
  const hero = useHero();
  const [emp, setEmp] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sel, setSel] = useState(null);
  const [castleIdx, setCastleIdx] = useState(0);
  const [cls, setCls] = useState(null);

  const load = useCallback(async () => {
    try { setEmp(await srpc('empire_get')); setErr(''); }
    catch (e) { setErr(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (emp && !emp.none && !emp.nohero) srpc('empire_class').then(setCls).catch(() => {}); }, [emp?.era, emp?.buildings?.length]);

  const act = async (fn, args, msg) => {
    setBusy(true);
    try {
      const r = await srpc(fn, args);
      if (r?.empire) { setEmp(r.empire); } else setEmp(r);
      if (msg) toast(typeof msg === 'function' ? msg(r) : msg, 'ok');
      hero?.refresh?.();
      return r;
    } catch (e) { toast(e.message, 'bad'); return null; }
    finally { setBusy(false); }
  };

  if (err) {
    return (
      <div className="container page">
        <h1>👑 Trónra fel!</h1>
        <p className="error">{/function|Could not find/i.test(err) ? 'A Birodalom most nem érhető el, próbáld később!' : err}</p>
      </div>
    );
  }
  if (!emp) return <div className="container page"><p className="muted">Betöltés…</p></div>;
  if (emp.nohero) {
    return (
      <div className="container page narrow">
        <h1>👑 Trónra fel!</h1>
        <p>A birodalmat a hősöd alapítja. Előbb hozd létre a hősödet!</p>
        <Link className="btn btn-primary" to="/hos">Hősöm</Link>
      </div>
    );
  }
  if (emp.none) return <Founding coins={emp.coins} hero={emp.hero} onDone={setEmp} />;

  const era = ERAS[emp.era - 1];
  const role = ROLES[emp.role];
  const size = mapSize(emp.buildings.length);
  const castle = emp.castles[castleIdx] || emp.castles[0];
  const selBuilding = sel && emp.buildings.find((b) => b.x === sel[0] && b.y === sel[1]);
  const selIsCastle = sel && sel[0] === CASTLE_AT[0] && sel[1] === CASTLE_AT[1];
  const selTerrain = sel && TERRAIN[terrain(sel[0], sel[1])];
  const catalog = emp.catalog || [];
  const byId = Object.fromEntries(catalog.map((b) => [b.id, b]));
  const canBuild = catalog.filter((b) => b.era <= emp.era && (!b.role || b.role === emp.role));
  const nextLocked = catalog.filter((b) => b.era === emp.era + 1 && (!b.role || b.role === emp.role));
  const gate = emp.next_gate;
  const collected = emp.collect_date === emp.today;
  const castleCost = Math.floor(60 * castle.level * (emp.role === 'uralkodo' ? 4 : 5) / 5);

  return (
    <div className="container page emp-page">
      <section className={`emp-head era-${emp.era}`}>
        <Skyline />
        <div className="emp-head-main">
          <p className="emp-kicker">{role.icon} {role.titles[emp.era - 1]} · {era.name}</p>
          <h1>{emp.name}</h1>
          <Link to="/ki-dont" className="btn btn-sm emp-quest">⚖️ Birodalmi küldetés: Ki dönt a birodalomban?</Link>
          <div className="emp-stats">
            <span title="Arany">🪙 <b>{emp.coins}</b></span>
            <span title="Népesség">👥 <b>{emp.pop}</b></span>
            <span title="Napi adó">📦 <b>{Math.min(60, emp.income)}</b>/nap</span>
            <span title="Várak">🏰 <b>{emp.castles.length}</b></span>
            <span title="Tartományok az Arénából">🗺️ <b>{emp.provinces}</b></span>
          </div>
        </div>
        <div className="emp-head-actions">
          <button className="btn" disabled={busy || collected} onClick={() => act('empire_collect', {}, (r) => `Beszedted a napi adót: +${r.got} arany 🪙`)}>
            {collected ? '✓ Ma már beszedted az adót' : `📦 Adó beszedése (+${Math.min(60, emp.income)})`}
          </button>
          <Link className="btn" to="/arena">⚔️ Aréna</Link>
        </div>
      </section>

      <div className="emp-grid">
        <div className="emp-map-wrap card">
          {emp.castles.length > 1 && (
            <div className="emp-castle-tabs">
              {emp.castles.map((c, i) => (
                <button key={i} className={`chip${i === castleIdx ? ' active' : ''}`} onClick={() => setCastleIdx(i)}>🏰 {c.name}</button>
              ))}
            </div>
          )}
          <EmpireMap size={size} era={emp.era} role={emp.role} castleLevel={castle.level}
            buildings={castleIdx === 0 ? emp.buildings : []} catalog={catalog} selected={sel} pop={emp.pop}
            onTile={(x, y) => setSel([x, y])} />
          <p className="muted small">Kattints egy mezőre az építéshez. A terület minden 6. épület után nő ({size}×{size} mező).</p>
        </div>

        <aside className="emp-side">
          {/* kiválasztott mező */}
          <div className="card emp-panel">
            {!sel && <p className="muted">Válassz egy mezőt a térképen.</p>}
            {selIsCastle && (
              <>
                <h3>🏰 {castle.name} – {CASTLE_NAMES[castle.level - 1]}</h3>
                <CastleBadge level={castle.level} era={emp.era} role={emp.role} size={90} />
                {castle.level < 5 ? (
                  <button className="btn btn-primary" disabled={busy} onClick={() => act('empire_castle', { p_index: castleIdx }, 'A vár fejlődött! 🏰')}>
                    Fejlesztés: {CASTLE_NAMES[castle.level]} ({castleCost} 🪙)
                  </button>
                ) : <p className="muted">A vár elérte a legmagasabb szintet.</p>}
                <p className="small muted">A 4. szinthez (bástyás erőd) legalább a kora újkor kell.</p>
              </>
            )}
            {sel && !selIsCastle && selBuilding && byId[selBuilding.id] && (
              <>
                <h3>{byId[selBuilding.id].name}</h3>
                <p className="small">{byId[selBuilding.id].info}</p>
                {LANDMARK[selBuilding.id] && <p className="small emp-landmark">🏛️ <b>Mintája:</b> {LANDMARK[selBuilding.id]}</p>}
                <p className="small muted">👥 +{byId[selBuilding.id].pop} · 📦 +{byId[selBuilding.id].income}/nap</p>
                <button className="btn btn-sm" disabled={busy} onClick={async () => { if ((await kerdez('Lebontod? Az ár fele visszajár.'))) act('empire_demolish', { p_x: sel[0], p_y: sel[1] }, 'Lebontva.'); }}>Lebontás</button>
              </>
            )}
            {sel && !selIsCastle && !selBuilding && (
              <>
                <h3>Építés ide</h3>
                <p className="small emp-terrain">{selTerrain.icon} <b>{selTerrain.name}</b> – {selTerrain.text}</p>
                {castleIdx > 0 && <p className="small muted">A további várak körül egyelőre nem lehet építeni.</p>}
                <div className="emp-build-list">
                  {canBuild.map((b) => ({ b, why: canPlace(b, sel[0], sel[1], emp.buildings) }))
                    .sort((a, c) => (a.why ? 1 : 0) - (c.why ? 1 : 0))
                    .map(({ b, why }) => (
                    <button key={b.id} className="emp-build" disabled={busy || castleIdx > 0 || emp.coins < b.cost || !!why}
                      onClick={() => act('empire_build', { p_building: b.id, p_x: sel[0], p_y: sel[1] }, `Felépült: ${b.name} 🏗️`)}
                      title={why || `${b.info}${LANDMARK[b.id] ? `\nMintája: ${LANDMARK[b.id]}` : ''}`}>
                      <BuildingThumb id={b.id} kind={b.kind} era={b.era} color={role.color} />
                      <span className="emp-build-name">{b.name}{why && <span className="emp-why">{why}</span>}</span>
                      <span className="emp-build-meta">{b.cost} 🪙 · 👥{b.pop} · 📦{b.income}</span>
                    </button>
                  ))}
                </div>
                {nextLocked.length > 0 && <p className="small muted">Új korszakban: {nextLocked.map((b) => b.name).join(', ')}</p>}
              </>
            )}
          </div>

          {/* korszakkapu */}
          <div className="card emp-panel">
            <h3>⏳ Korszak: {emp.era}/6</h3>
            <div className="emp-eras">
              {ERAS.map((e) => <span key={e.n} className={`emp-era${e.n === emp.era ? ' now' : e.n < emp.era ? ' done' : ''}`} title={e.name}>{e.short}</span>)}
            </div>
            {gate ? (
              <>
                <p className="small">Következő: <b>{ERAS[emp.era].name}</b> ({ERAS[emp.era].tk})</p>
                <div className="emp-gate">
                  <div className="emp-gate-bar"><span style={{ width: `${Math.min(100, (emp.total_correct / gate.correct) * 100)}%` }} /></div>
                  <span className="small">{emp.total_correct} / {gate.correct} helyes válasz · {gate.cost} 🪙</span>
                </div>
                <button className="btn btn-primary" disabled={busy || emp.total_correct < gate.correct || emp.coins < gate.cost}
                  onClick={() => act('empire_advance', {}, 'Új korszakba léptél! ⏳')}>Belépés az új korszakba</button>
                {emp.total_correct < gate.correct && <p className="small muted">Gyűjts helyes válaszokat a Pörgetőben, a feladatokban és az élő játékokban!</p>}
              </>
            ) : <p className="small">Elérted a jelenkort – birodalmad a legfejlettebb korszakban van.</p>}
          </div>

          {/* várak */}
          <div className="card emp-panel">
            <h3>🏰 Várak ({emp.castles.length}/5)</h3>
            {emp.castles.map((c, i) => <p key={i} className="small">{c.name}: {CASTLE_NAMES[c.level - 1]} ({c.level}. szint)</p>)}
            {emp.castles.length < 5 && (
              <>
                <button className="btn btn-sm" disabled={busy || emp.provinces < emp.castles.length || emp.coins < 150}
                  onClick={() => { const n = prompt('Az új vár neve:', `${emp.castles.length + 1}. vár`); if (n !== null) act('empire_new_castle', { p_name: n }, 'Új várat alapítottál! 🏰'); }}>
                  Új vár alapítása (150 🪙)
                </button>
                <p className="small muted">Új várhoz új tartomány kell: nyerj egy meccset az Arénában! ({emp.provinces}/{emp.castles.length})</p>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* társadalom */}
      <section className="card emp-society">
        <h2>👥 Alattvalóid – {era.name}</h2>
        <p className="muted small">A térképen sétáló figurák a kor társadalmi csoportjai. A rabszolgaság és a jobbágyság a történelem része volt: itt megismered, nem használod ki őket.</p>
        <div className="emp-groups">
          {(SOCIETY[emp.era] || []).map(([name, color, text]) => (
            <div key={name} className="emp-group">
              <span className="emp-dot" style={{ background: color }} />
              <div><b>{name}</b><p className="small">{text}</p></div>
            </div>
          ))}
        </div>
        {emp.era < 6 && emp.era >= 3 && <p className="small"><b>Tudtad?</b> Magyarországon az 1848-as áprilisi törvények szüntették meg a jobbágyságot – az ipari korban a jobbágyaidból szabad parasztok lesznek.</p>}
      </section>

      <section className="card emp-society">
        <h2>🗺️ Földrajz: hová mit építhetsz?</h2>
        <p className="muted small">A települések helyét a természeti adottságok döntik el – ezt a földrajzérettségin telepítő tényezőknek hívjuk.</p>
        <div className="emp-groups">
          {Object.entries(TERRAIN).map(([k, t]) => (
            <div key={k} className="emp-group"><span style={{ fontSize: '1.4rem' }}>{t.icon}</span><div><b>{t.name}</b><p className="small">{t.text}</p></div></div>
          ))}
          <div className="emp-group"><span style={{ fontSize: '1.4rem' }}>🏭</span><div><b>Ipar</b><p className="small">A gyárhoz és az erőműhöz energia kell: előbb szénbányát nyiss. A nehézipar a szén- és vasérclelőhelyek közelébe települt.</p></div></div>
        </div>
        <p className="small"><b>Tudtad?</b> {[
          'Az első civilizációk a nagy folyók (Nílus, Tigris, Eufrátesz, Indus, Sárga-folyó) völgyében jöttek létre: az áradások termékeny iszapot hoztak, de a víz elosztásához közös munka és szervezés kellett.',
          'A görög poliszok a tagolt, hegyes tájon és a tengerparton alakultak ki; a kevés termőföld miatt a tengeri kereskedelem és a gyarmatosítás vált fontossá.',
          'A középkori Magyarország gazdagságát a felvidéki bányavárosok (Körmöcbánya, Selmecbánya) arany- és ezüsttermelése adta.',
          'A földrajzi felfedezések után a gazdaság súlypontja a Földközi-tengerről az Atlanti-óceán partjára került.',
          'Az ipari forradalom Angliában indult, ahol egymás közelében volt kőszén, vasérc és hajózható víz.',
          'Ma a tudás és a közlekedés a legfontosabb telepítő tényező: a high-tech ipar egyetemek és repülőterek közelébe települ.',
        ][emp.era - 1]}</p>
      </section>

      {cls?.length > 0 && (
        <section className="card">
          <h2>🏆 Az osztály birodalmai</h2>
          <table className="table">
            <thead><tr><th>#</th><th>Birodalom</th><th>Szerep</th><th>Korszak</th><th>Várszint</th><th>Épület</th><th>Tartomány</th></tr></thead>
            <tbody>
              {cls.map((r, i) => (
                <tr key={i} className={r.me ? 'me' : ''}>
                  <td>{i + 1}</td><td><b>{r.name}</b> <span className="muted small">({r.nickname})</span></td>
                  <td>{ROLES[r.role]?.icon} {ROLES[r.role]?.name}</td><td>{ERAS[r.era - 1]?.short}</td>
                  <td>{r.castle_levels}</td><td>{r.buildings}</td><td>{r.provinces}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

function Founding({ coins, hero, onDone }) {
  const [role, setRole] = useState('uralkodo');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => ({ size: 5, buildings: [{ id: 'vályogház', x: 1, y: 2 }, { id: 'csatorna', x: 3, y: 1 }, { id: 'zikkurat', x: 3, y: 3 }] }), []);
  const cat = [{ id: 'vályogház', kind: 'house', era: 1 }, { id: 'csatorna', kind: 'canal', era: 1 }, { id: 'zikkurat', kind: 'ziggurat', era: 1 }];
  const go = async () => {
    setBusy(true);
    try { onDone(await srpc('empire_create', { p_name: name, p_role: role })); toast('Megalapítottad a birodalmadat! 🏰', 'ok'); }
    catch (e) { toast(e.message, 'bad'); }
    finally { setBusy(false); }
  };
  return (
    <div className="container page">
      <h1>🏰 Alapítsd meg a birodalmad!</h1>
      <p className="lead">{hero} egy folyóparti faluból indul az ókori folyamvölgyekben. Ahogy tanulsz, a birodalmad korszakról korszakra fejlődik – egészen az ipari korig és a jelenkorig.</p>
      <div className="emp-found">
        <div className="card"><EmpireMap size={preview.size} era={1} role={role} castleLevel={1} buildings={preview.buildings} catalog={cat} pop={10} /></div>
        <div>
          <h3>Válassz szerepet</h3>
          <div className="emp-roles">
            {Object.entries(ROLES).map(([k, r]) => (
              <button key={k} className={`emp-role${role === k ? ' active' : ''}`} onClick={() => setRole(k)} style={{ '--rc': r.color }}>
                <span className="emp-role-icon">{r.icon}</span>
                <b>{r.name}</b>
                <span className="small">{r.text}</span>
              </button>
            ))}
          </div>
          <label className="field-label" htmlFor="emp-name">A birodalom neve</label>
          <input id="emp-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={`${hero} birodalma`} maxLength={40} />
          <div style={{ height: 12 }} />
          <button className="btn btn-primary" disabled={busy} onClick={go}>Birodalom alapítása</button>
          <p className="small muted">Most {coins} aranyad van. Aranyat tanulással szerzel (Pörgető, feladatok, élő játék), és ebből építkezel.</p>
        </div>
      </div>
    </div>
  );
}
