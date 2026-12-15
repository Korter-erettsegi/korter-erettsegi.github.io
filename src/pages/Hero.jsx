import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { useHero, heroMood, toast } from '../hero.jsx';
import {
  HeroSvg, SKILLS, SLOTS, SKINS, HAIRS, RARITY, ITEMS, FOODS, FIGURES, DEFAULT_LOOK, FIGURE_BY_ID, ITEM_BY_ID, FREE_ITEMS,
} from '../heroArt.js';

import { useSubject } from '../subject.jsx';

const full = (look) => ({ ...DEFAULT_LOOK, ...look });
// az osztálynak engedélyezett tantárgy(ak) hősei: történelmi alakok, illetve földrajztudósok
function useFigs() {
  const [subj] = useSubject();
  return FIGURES.filter((f) => (f.subject || 'tortenelem') === subj);
}

function speech(a, fig) {
  if (a.paused) return 'A tanár szünetet rendelt el. Most nem éhezem, de a gyakorlásért ugyanúgy jár az arany.';
  if (a.dead) return `Elestem. Oldj meg még ${a.reviveNeed - a.reviveProgress} feladatot helyesen, és visszatérek.`;
  if (a.hp < 35) return 'Gyenge vagyok. Egy kis étel és néhány helyes válasz rendbe hozna.';
  if (a.food < 25) return fig.hungry;
  if (a.playedToday) {
    if (a.chestReady) return 'Ma már dolgoztál. Nyisd ki a napi ládát.';
    return fig.quotes[(new Date().getDate() + a.level) % fig.quotes.length];
  }
  return `Ma még nem gyakoroltunk. ${a.streak > 1 ? `Ne szakadjon meg a ${a.streak} napos sorozat.` : 'Egy feladat is elindítja a sorozatot.'}`;
}

function Bar({ value, max, color, label, icon }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="bar">
      <div className="bar-head"><span>{icon} {label}</span><span className="tabular">{value} / {max}</span></div>
      <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%`, background: color }} /></div>
    </div>
  );
}

function FigureCard({ f, picked, onPick, locked, children }) {
  const Tag = onPick ? 'button' : 'div';
  return (
    <Tag type={onPick ? 'button' : undefined} onClick={onPick} className={`figure-card${picked ? ' picked' : ''}${locked ? ' locked' : ''}`}>
      <HeroSvg look={full({ ...f.look, hatter: 'bg_alap' })} size={96} animate={false} />
      <div className="figure-info">
        <b>{f.name}</b>
        <span className="muted small">{f.subject === 'foldrajz' ? '🌍 ' : ''}{f.years} · {f.title}</span>
        <span className="small"><b>{f.perk.name}:</b> {f.perk.desc}</span>
        {children}
      </div>
    </Tag>
  );
}

// ---------- Hős létrehozása ----------
function Create({ settings }) {
  const { act } = useHero();
  const modes = settings?.modes || 'both';
  const [mode, setMode] = useState(modes === 'both' ? null : modes);
  const figs = useFigs();
  const [fig, setFig] = useState(() => (figs.some((x) => x.id === 'istvan') ? 'istvan' : figs.find((x) => x.unlock === 0)?.id || 'istvan'));
  const [name, setName] = useState('');
  const [look, setLook] = useState({ ...DEFAULT_LOOK });
  const [busy, setBusy] = useState(false);
  const starters = figs.filter((f) => f.unlock === 0);
  const f = FIGURE_BY_ID[fig];

  if (!mode) {
    return (
      <div>
        <h1>Válaszd ki, hogyan játszol</h1>
        <p className="lead">
          A hősöd a megoldott feladatokból él. Aranyat gyűjt, szintet lép, de ha napokig nem gyakorolsz,
          megéhezik, elgyengül, végül elesik.
        </p>
        <div className="mode-grid">
          <button className="mode-card" onClick={() => setMode('hos')}>
            <HeroSvg look={full(FIGURE_BY_ID.szechenyi.look)} size={120} animate={false} />
            <div>
              <h3>A) Történelmi hőstárs</h3>
              <p className="muted">Egy híres történelmi személyt fogadsz örökbe. Az ő külsejével indulsz, a ruháját később átalakíthatod. A hős a saját hangján beszél hozzád, és a képessége a te erősséged lesz.</p>
            </div>
          </button>
          <button className="mode-card" onClick={() => setMode('sajat')}>
            <HeroSvg look={full({ haj: 'h_undercut', hairColor: '#3d4a7a' })} size={120} animate={false} />
            <div>
              <h3>B) Saját hős mentorral</h3>
              <p className="muted">Megalkotod a saját karakteredet arccal, hajjal, ruhával. Mellé történelmi mentort választasz, aki tanácsot ad és különleges képességet ad. Újabb mentorokat aranyért oldhatsz fel.</p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  const preview = mode === 'hos' ? full({ ...f.look, hatter: 'bg_alap' }) : look;
  const freeOf = (slot) => ITEMS.filter((i) => i.slot === slot && FREE_ITEMS.includes(i.id));

  const create = async () => {
    if (mode === 'sajat' && name.trim().length < 2) return toast('Adj nevet a hősödnek.', 'bad');
    setBusy(true);
    await act('hero_create', { p_mode: mode, p_figure: fig, p_name: name.trim(), p_look: mode === 'sajat' ? look : null }, 'Megszületett a hősöd! 🎉');
    setBusy(false);
  };

  return (
    <div>
      <div className="row gap center-v">
        {modes === 'both' && <button className="btn btn-ghost btn-sm" onClick={() => setMode(null)}>← Vissza</button>}
        <h1 style={{ margin: 0 }}>{mode === 'hos' ? 'Válaszd ki a hőstársadat' : 'Alkosd meg a hősödet'}</h1>
      </div>
      <div className="create-grid mt">
        <div className="panel sticky-col center">
          <div className="hero-stage"><HeroSvg look={preview} fluid /></div>
          {mode === 'sajat' && <p className="small muted">Mentorod: <b>{f.name}</b> · {f.perk.name}</p>}
          {mode === 'sajat' && (
            <>
              <label className="field-label" htmlFor="hn">A hősöd neve</label>
              <input id="hn" className="input" maxLength={24} placeholder="pl. Bátor Bence" value={name} onChange={(e) => setName(e.target.value)} />
            </>
          )}
          <button className="btn btn-primary btn-lg full mt" disabled={busy} onClick={create}>Indulhat a kaland</button>
        </div>
        <div>
          {mode === 'sajat' && (
            <div className="panel">
              <div className="field-label">Bőrszín</div>
              <div className="swatches">
                {SKINS.map((c) => <button key={c} className={look.skin === c ? 'swatch on' : 'swatch'} style={{ background: c }} onClick={() => setLook({ ...look, skin: c })} aria-label={`Bőrszín ${c}`} />)}
              </div>
              <div className="field-label">Hajszín</div>
              <div className="swatches">
                {HAIRS.map((c) => <button key={c} className={look.hairColor === c ? 'swatch on' : 'swatch'} style={{ background: c }} onClick={() => setLook({ ...look, hairColor: c })} aria-label={`Hajszín ${c}`} />)}
              </div>
              {SLOTS.filter((s) => freeOf(s.id).length > 1).map((s) => (
                <div key={s.id}>
                  <div className="field-label">{s.name}</div>
                  <div className="seg wrap">
                    {freeOf(s.id).map((it) => (
                      <button key={it.id} className={look[s.id] === it.id ? 'on' : ''} onClick={() => setLook({ ...look, [s.id]: it.id })}>{it.name}</button>
                    ))}
                  </div>
                </div>
              ))}
              <p className="muted small mt">Az alapdarabok ingyenesek. A boltban később ritka, epikus és legendás darabokat is vehetsz.</p>
            </div>
          )}
          <h2 className="h3 mt">{mode === 'hos' ? 'Induló hősök' : 'Válassz mentort'}</h2>
          <div className="figure-grid">
            {starters.map((x) => <FigureCard key={x.id} f={x} picked={fig === x.id} onPick={() => setFig(x.id)} />)}
          </div>
          <p className="muted small mt">További {figs.length - starters.length} hőst később aranyért oldhatsz fel.</p>
        </div>
      </div>
    </div>
  );
}

// ---------- Bolt ----------
function Shop({ a, setPreview }) {
  const { act } = useHero();
  const [slot, setSlot] = useState('etel');
  const [sel, setSel] = useState(null);
  const cheap = a.figure === 'kleopatra';

  return (
    <div>
      <div className="seg wrap mb">
        <button className={slot === 'etel' ? 'on' : ''} onClick={() => { setSlot('etel'); setPreview(null); }}>Étel</button>
        {SLOTS.map((s) => <button key={s.id} className={slot === s.id ? 'on' : ''} onClick={() => { setSlot(s.id); setSel(null); setPreview(null); }}>{s.name}</button>)}
      </div>
      {slot === 'etel' ? (
        <div className="shop-grid">
          {FOODS.map((fd) => {
            const price = Math.round(fd.price * (cheap ? 0.75 : 1));
            return (
              <div key={fd.id} className="shop-item">
                <div className="grow">
                  <b>{fd.name}</b>
                  <div className="muted small">{fd.desc}</div>
                  <div className="small">+{fd.food} étel{fd.hp ? ` · +${fd.hp} életerő` : ''}</div>
                </div>
                <button className="btn btn-sm" disabled={a.coins < price || a.dead} onClick={() => act('hero_feed', { p_food: fd.id }, 'Jóllakott 😋')}>🪙 {price}</button>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="item-grid">
            {ITEMS.filter((it) => it.slot === slot).map((it) => {
              const owned = it.price === 0 || a.owned.includes(it.id);
              const worn = a.look[it.slot] === it.id;
              const low = a.level < it.lvl;
              return (
                <button key={it.id} className={`item-card r-${it.rarity}${sel === it.id ? ' sel' : ''}`}
                  onClick={() => { setSel(it.id); setPreview({ ...a.look, [it.slot]: it.id }); }}>
                  <b>{it.name}</b>
                  <span className={`rarity r-${it.rarity}`}>{RARITY[it.rarity]}</span>
                  <span className="small">{worn ? 'Rajtad van' : owned ? 'A tiéd' : low ? `🔒 ${it.lvl}. szinttől` : `🪙 ${it.price}`}</span>
                </button>
              );
            })}
          </div>
          {sel && (() => {
            const it = ITEM_BY_ID[sel];
            const owned = it.price === 0 || a.owned.includes(it.id);
            return (
              <div className="buy-bar">
                <span><b>{it.name}</b> · a hősödön látod, hogyan áll</span>
                {owned ? (
                  <button className="btn btn-primary btn-sm" disabled={a.look[it.slot] === it.id}
                    onClick={async () => { await act('hero_equip', { p_look: { [it.slot]: it.id } }, 'Felvetted'); setPreview(null); }}>Felveszem</button>
                ) : (
                  <button className="btn btn-primary btn-sm" disabled={a.coins < it.price || a.level < it.lvl}
                    onClick={async () => { await act('hero_buy', { p_item: it.id }, 'Megvetted és fel is vetted'); setPreview(null); setSel(null); }}>
                    Megveszem · 🪙 {it.price}
                  </button>
                )}
              </div>
            );
          })()}
        </>
      )}
    </div>
  );
}

// ---------- Ruhatár ----------
function Wardrobe({ a }) {
  const { act } = useHero();
  return (
    <div>
      <div className="field-label">Bőrszín</div>
      <div className="swatches">
        {SKINS.map((c) => <button key={c} className={a.look.skin === c ? 'swatch on' : 'swatch'} style={{ background: c }} onClick={() => act('hero_equip', { p_look: { skin: c } })} aria-label={`Bőrszín ${c}`} />)}
      </div>
      <div className="field-label">Hajszín</div>
      <div className="swatches">
        {HAIRS.map((c) => <button key={c} className={a.look.hairColor === c ? 'swatch on' : 'swatch'} style={{ background: c }} onClick={() => act('hero_equip', { p_look: { hairColor: c } })} aria-label={`Hajszín ${c}`} />)}
      </div>
      {SLOTS.map((s) => {
        const mine = ITEMS.filter((it) => it.slot === s.id && (it.price === 0 || a.owned.includes(it.id)));
        return (
          <div key={s.id}>
            <div className="field-label">{s.name}</div>
            <div className="seg wrap">
              {mine.map((it) => (
                <button key={it.id} className={a.look[s.id] === it.id ? 'on' : ''} onClick={() => act('hero_equip', { p_look: { [s.id]: it.id } })}>{it.name}</button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- Képességek ----------
function Skills({ a, fig }) {
  const { act } = useHero();
  return (
    <div>
      <p className="muted">
        Szintlépéskor képességpontot kapsz. Minden képességszint 5 százalékkal több aranyat ad az adott feladattípusért.
        {' '}{fig.name} erősségeiért ({fig.skills.map((k) => SKILLS[k].name).join(', ')}) további 10 százalék jár.
      </p>
      <p><b>Szabad képességpont: {a.skillPts}</b></p>
      <div className="skill-list">
        {Object.entries(SKILLS).map(([k, s]) => {
          const lv = a.skills?.[k] || 0;
          return (
            <div key={k} className="skill-row">
              <div className="grow">
                <b>{s.name}</b> {fig.skills.includes(k) && <span className="badge badge-sm">erősség</span>}
                <div className="muted small">{s.desc} · +{lv * 5 + (fig.skills.includes(k) ? 10 : 0)} százalék arany</div>
              </div>
              <div className="pips">{[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= lv ? 'pip on' : 'pip'} />)}</div>
              <button className="btn btn-sm" disabled={a.skillPts < 1 || lv >= 5} onClick={() => act('hero_skill', { p_skill: k }, `${s.name} fejlesztve`)}>＋</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Hősök / mentorok ----------
function Figures({ a }) {
  const figs = useFigs();
  const { act } = useHero();
  return (
    <div>
      <p className="muted">
        {a.mode === 'hos'
          ? 'Új hősöket aranyért oldhatsz fel. Az aktív hős képessége és hangja számít. Ha átváltozol, a hős ruhatárát is megkapod.'
          : 'A mentor ad különleges képességet, és ő beszél hozzád. Újabb mentorokat aranyért oldhatsz fel, és bármikor válthatsz.'}
      </p>
      <div className="figure-grid">
        {FIGURES.filter((f) => f.id === a.figure || figs.some((x) => x.id === f.id)).map((f) => {
          const unlocked = a.unlocked.includes(f.id);
          const active = a.figure === f.id;
          return (
            <FigureCard key={f.id} f={f} picked={active} locked={!unlocked}>
              <div className="mt-s">
                {active ? <span className="badge">Aktív</span> : unlocked ? (
                  <button className="btn btn-sm" onClick={() => act('hero_switch', { p_figure: f.id }, `${f.name} lett az aktív ${a.mode === 'hos' ? 'hősöd' : 'mentorod'}`)}>
                    {a.mode === 'hos' ? 'Átváltozom' : 'Legyen a mentorom'}
                  </button>
                ) : (
                  <button className="btn btn-sm" disabled={a.coins < f.unlock} onClick={() => act('hero_switch', { p_figure: f.id }, `${f.name} feloldva`)}>
                    🔓 Feloldás · 🪙 {f.unlock}
                  </button>
                )}
              </div>
            </FigureCard>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Ranglista ----------
function Board() {
  const { call } = useHero();
  const [rows, setRows] = useState(null);
  useEffect(() => { call('hero_leaderboard').then(setRows).catch(() => setRows([])); }, [call]);
  if (!rows) return <p className="muted">Betöltés…</p>;
  if (!rows.length) return <p className="muted">Még senkinek nincs hőse az osztályban.</p>;
  return (
    <ol className="board">
      {rows.map((r, i) => (
        <li key={i} className={r.me ? 'me' : ''}>
          <span className="rank">{i + 1}.</span>
          <span className="board-av"><HeroSvg look={full({ ...r.look, hatter: 'bg_alap' })} size={34} animate={false} /></span>
          <span className="grow"><b>{r.nickname}</b> <span className="muted small">· {r.name}</span></span>
          <span className="small">{r.level}. szint · {r.total} ✓ · 🔥 {r.streak}</span>
        </li>
      ))}
    </ol>
  );
}

// ---------- Hős-oldal ----------
// ---------- küldetések, osztálycél, jelvények ----------
const EARN_WAYS = [
  ['🔑', 'Napi belépés', '5 arany, minden egymást követő nappal +2 (legfeljebb +20)', '/'],
  ['🎯', 'Korpörgető', 'minden helyes válasz, a gyors válasz pontot is ér', '/porgeto'],
  ['🏰', 'Toronyroham', 'minden helyes emelet + a végén a nyeremény', '/toronyostrom'],
  ['🗺️', 'TérHarc', 'minden elfoglalt terület + közös arany a meccs végén', '/arena'],
  ['📍', 'Topográfia', 'minden hely, amit tudtál', '/topografia'],
  ['📚', 'Tanulás', 'minden helyes ellenőrző kérdés + a végigtanult fejezet', '/tanulas'],
  ['📝', 'Vázlatkészítő', 'minden elkészített vázlat', '/vazlat'],
  ['📜', 'Forráselemzés', 'az elért pontszámmal arányosan', '/forrasok'],
  ['🎤', 'Szóbeli', 'a kártyák és a felelet értékelése szerint', '/szobeli'],
  ['✍️', 'Esszéműhely', 'minden értékelt esszé', '/esszemuhely'],
  ['🧩', 'Feladatok, élő játék', 'a pontszámod szerint + közös arany az osztálynak', '/feladatok'],
  ['🔎', 'Felfedezés', 'földgömb, modellek, animációk, tananyagok, ábrák, Fogalomtár', '/foldgomb'],
];
const BADGES = [
  ['elso', '🥉', 'Első lépés', 'Szerezz 100 aranyat', (s, a) => s.earned >= 100],
  ['gyujto', '🥈', 'Gyűjtögető', 'Szerezz 1000 aranyat', (s) => s.earned >= 1000],
  ['kincs', '🥇', 'Kincstárnok', 'Szerezz 5000 aranyat', (s) => s.earned >= 5000],
  ['tudos', '📚', 'Kis tudós', 'Tanulj végig 5 fejezetet', (s) => s.chapters >= 5],
  ['vazlat', '📝', 'Vázlatmester', 'Készíts 5 vázlatot', (s) => s.vazlat >= 5],
  ['szonok', '🎤', 'Szónok', 'Felelj 5-ször szóban', (s) => s.szobeli >= 5],
  ['hu', '🔥', 'Kitartó', '7 napos sorozat', (s, a) => a.streak >= 7],
  ['valasz', '🎯', 'Mesterlövész', '500 helyes válasz', (s, a) => (a.totalCorrect || 0) >= 500],
  ['csapat', '🤝', 'Csapatjátékos', 'Kapj 5-ször közös aranyat', (s) => s.team >= 5],
  ['felfedezo', '🔎', 'Felfedező', 'Fedezz fel 20 dolgot', (s) => s.explore >= 20],
  ['dicseret', '👏', 'Tanári dicséret', 'Kapj dicséretet a tanárodtól', (s) => s.praise >= 1],
  ['osztaly', '🏆', 'Osztálybajnok', 'Teljesítsétek az osztálycélt', (s) => s.goals >= 1],
];

function Missions({ a }) {
  const { call, refresh } = useHero();
  const [d, setD] = useState(null);
  const load = () => call('hero_missions').then(setD).catch(() => {});
  useEffect(() => { load(); }, [a.coins]);
  const claim = async (k) => {
    try { const r = await call('hero_mission_claim', { p_key: k }); toast(`Küldetés teljesítve! +${r.coins} 🪙 Ügyes vagy! 🎉`, 'gold'); refresh(); load(); }
    catch (e) { toast(e.message, 'bad'); }
  };
  if (!d) return <p className="muted">Betöltés…</p>;
  const g = d.classGoal; const st = d.stats || {};
  return (
    <div className="gold-panel">
      <h3>🎯 Mai küldetések</h3>
      <div className="mission-list">
        {d.missions.map((m) => {
          const pct = Math.min(100, Math.round((m.have / m.need) * 100));
          const ready = m.have >= m.need && !m.done;
          return (
            <div key={m.key} className={`mission ${m.done ? 'done' : ''}`}>
              <div className="row space"><b>{m.title}</b><span>+{m.coins} 🪙</span></div>
              <div className="mission-bar"><span style={{ width: `${pct}%` }} /></div>
              <div className="row space small"><span className="muted">{Math.min(m.have, m.need)} / {m.need}</span>
                {m.done ? <span>✅ Beváltva</span> : <button className={ready ? 'btn btn-sm btn-primary' : 'btn btn-sm'} disabled={!ready} onClick={() => claim(m.key)}>{ready ? 'Beváltom!' : 'Még dolgozz rajta'}</button>}
              </div>
            </div>
          );
        })}
      </div>
      {g && (
        <>
          <h3>🤝 Az osztály heti célja</h3>
          <div className="mission">
            <div className="row space"><b>Együtt: {g.sum} / {g.target} arany ezen a héten</b><span>+{g.bonus} 🪙 mindenkinek</span></div>
            <div className="mission-bar team"><span style={{ width: `${Math.min(100, Math.round((g.sum / g.target) * 100))}%` }} /></div>
            <p className="small muted">{g.paid ? '🎉 Ezen a héten már teljesítettétek – mindenki megkapta a bónuszt!' : 'Minden arany, amit bárki szerez az osztályból, közelebb visz a célhoz. Ha összejön, mindenki kap bónuszt.'}</p>
          </div>
        </>
      )}
      <h3>🏅 Jelvények</h3>
      <div className="badge-grid">
        {BADGES.map(([k, ic, t, desc, test]) => {
          const got = test(st, a);
          return <div key={k} className={`badge ${got ? 'got' : ''}`} title={desc}><span>{got ? ic : '🔒'}</span><b>{t}</b><small>{desc}</small></div>;
        })}
      </div>
      <p className="small muted">Eddig összesen <b>{st.earned || 0} 🪙</b> aranyat szereztél munkával.</p>
      <h3>💰 Hol szerezhetsz aranyat?</h3>
      <ul className="earn-list">{EARN_WAYS.map(([ic, t, d2, to]) => <li key={t}><Link to={to}>{ic} <b>{t}</b></Link> – {d2}</li>)}</ul>
      <p className="small muted">Nincs napi korlát: minél többet dolgozol, annál több aranyat kapsz. Csak a gépies, túl gyors kattintgatást lassítja a rendszer.</p>
    </div>
  );
}

function Dashboard({ a }) {
  const { act } = useHero();
  const fig = FIGURE_BY_ID[a.figure];
  const [tab, setTab] = useState('kuldetes');
  const [preview, setPreview] = useState(null);
  const mood = heroMood(a);
  const look = full(preview || a.look);

  return (
    <div className="hero-grid">
      <div className="panel sticky-col">
        <div className="hero-stage"><HeroSvg look={look} mood={mood} fluid /></div>
        <div className="speech">{speech(a, fig)}</div>
        <h2 className="center mb-0">{a.name}</h2>
        <p className="center muted small">{a.mode === 'sajat' ? `${fig.name} tanítványa` : fig.title} · <b>{a.level}. szint</b></p>
        <Bar value={a.hp} max={a.maxHp} color="hsl(0 70% 52%)" label="Életerő" icon="❤️" />
        <Bar value={a.food} max={100} color="hsl(32 90% 50%)" label="Étel" icon="🍖" />
        <Bar value={a.xp} max={a.xpNext} color="var(--primary)" label="Tapasztalat" icon="⭐" />
        {a.dead && <Bar value={a.reviveProgress} max={a.reviveNeed} color="#e8c45a" label="Felélesztés" icon="✨" />}
        <div className="stat3">
          <div><b>🪙 {a.coins}</b><span>arany</span></div>
          <div><b>{a.playedToday ? '🔥' : '🕯️'} {a.streak}</b><span>napos sorozat</span></div>
          <div><b>✦ {a.skillPts}</b><span>képességpont</span></div>
        </div>
        <button className={a.chestReady ? 'btn btn-primary full' : 'btn full'} disabled={!a.chestReady}
          onClick={() => act('hero_chest', {}, (r) => `${r.coins} aranyat találtál a ládában! 🎁`)}>
          🎁 {a.chestReady ? 'Napi láda kinyitása' : a.chestOpened ? 'A mai ládát kinyitottad' : 'Napi láda: egy helyes feladat után nyílik'}
        </button>
        <p className="muted small mt-s">
          Minden tevékenység és helyes feladat aranyat, tapasztalatot és életerőt ad – nézd meg a Küldetések fület. A hős naponta kb. 20 egységnyit éhezik. Ha a gyomra
          kiürül, az életereje fogy, nagyjából egy hét gyakorlás nélkül elesik. Ha elesik, az aranya 15 százaléka elvész.
        </p>
        <div className="row gap wrap">
          <Link className="btn btn-sm" to="/porgeto">🎯 Korpörgető</Link>
          <Link className="btn btn-sm" to="/esszemuhely">✍️ Esszé</Link>
        </div>
      </div>
      <div>
        <div className="tabs">
          {[['kuldetes', '🎯 Küldetések'], ['bolt', 'Bolt'], ['ruhatar', 'Ruhatár'], ['kepesseg', 'Képességek'], ['hosok', a.mode === 'hos' ? 'Hősök' : 'Mentorok'], ['rang', 'Ranglista']].map(([k, v]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setPreview(null); }}>{v}</button>
          ))}
        </div>
        {tab === 'kuldetes' && <Missions a={a} />}
        {tab === 'bolt' && <Shop a={a} setPreview={setPreview} />}
        {tab === 'ruhatar' && <Wardrobe a={a} />}
        {tab === 'kepesseg' && <Skills a={a} fig={fig} />}
        {tab === 'hosok' && <Figures a={a} />}
        {tab === 'rang' && <Board />}
      </div>
    </div>
  );
}

function Gallery() {
  const figs = useFigs();
  return (
    <div className="figure-grid">
      {figs.map((f) => <FigureCard key={f.id} f={f}><span className="muted small">{f.unlock ? `Feloldás: ${f.unlock} arany` : 'Induló hős'}</span></FigureCard>)}
    </div>
  );
}

export default function Hero() {
  const { student } = useAuth();
  const h = useHero();
  const body = useMemo(() => {
    if (!student) {
      return (
        <>
          <h1>Történelmi hősök</h1>
          <p className="lead">A diákok első belépéskor hőst választanak. A tizenkét választható történelmi személy:</p>
          <Gallery />
        </>
      );
    }
    if (h.loading) return <p className="muted">Betöltés…</p>;
    if (h.error) return <div className="notice error">{h.error}{/hero_get|function/.test(h.error) ? ' – a tanárnak le kell futtatnia a 03_hosok.sql fájlt.' : ''}</div>;
    if (h.none) return <Create settings={h.settings} />;
    if (h.avatar) return <Dashboard a={h.avatar} />;
    return null;
  }, [student, h]);
  return <div className="container page">{body}</div>;
}
