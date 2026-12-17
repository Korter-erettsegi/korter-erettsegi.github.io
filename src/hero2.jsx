// Az új hősrendszer: Idővándor (történelem) és Világjáró (földrajz), női és férfi megjelenéssel, külön fejlődéssel.
// A teljes alakos képek a fejlődési fokozatokat mutatják; a felszerelés tárgyai külön, a hős körüli résekben jelennek meg
// (az inventáriumikonokat szándékosan nem nyújtjuk rá a figurára – ahhoz azonos pózú, rétegezett ruharajzok kellenének).
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from './supabase.js';
import { useHero } from './hero.jsx';
import './hero2.css';

export const G = './assets/korter/jatek/';
export const PATHS = {
  idovandor: { name: 'Idővándor', subject: 'tortenelem', tag: 'Történelem', atlas: 'tort_ruha', desc: 'Korokon át utazó történelmi kutató: források, krónikák, térképek.' },
  vilagjaro: { name: 'Világjáró', subject: 'foldrajz', tag: 'Földrajz', atlas: 'foldr_ruha', desc: 'Terepkutató és térképész: tájak, kőzetek, éghajlat, emberek.' },
};
export const ARCS = { no: ['no1', 'no2', 'no3', 'no4', 'no5', 'no6'], ferfi: ['ferfi1', 'ferfi2', 'ferfi3', 'ferfi4', 'ferfi5', 'ferfi6'] };
export const SLOT_NAMES = { fej: 'Fej', felso: 'Felső', kez: 'Kézben', hat: 'Háton', jelveny: 'Jelvény' };
// hat fokozat; a csomag négy teljes alakos rajzot tartalmaz, a köztes fokozatok jelvénykeretben különböznek
export const STAGES = [
  { from: 1, name: 'Kezdő', img: 1 }, { from: 4, name: 'Gyakorló', img: 2 }, { from: 8, name: 'Haladó', img: 2, frame: true },
  { from: 13, name: 'Kutató', img: 3 }, { from: 19, name: 'Szakértő', img: 3, frame: true }, { from: 25, name: 'Mester', img: 4 },
];
export const plvl = (xp) => Math.min(30, Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * Math.max(0, xp || 0)) / 50)) / 2)));
export const xpOfLevel = (l) => 50 * l * (l - 1);
export const stageOf = (lvl) => STAGES.reduce((s, x, i) => (lvl >= x.from ? i : s), 0);
export const pathXp = (a, p) => (p === 'vilagjaro' ? a.xpF : a.xpT) || 0;

export const itemImg = (path, id) => `${G}${PATHS[path].atlas}/${id}.webp`;
export const arcImg = (id) => `${G}arc/${id}.webp`;
export const heroImg = (path, nem, stage) => `${G}hosok/${path}_${nem}_${STAGES[stage].img}.webp`;
export const menuIcon = (id) => `${G}menu/${id}.webp`;

export function useItems2() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    if (!supabase) return;
    supabase.from('hero2_items').select('*').order('plvl').then(({ data }) => setItems(data || []));
  }, []);
  return items;
}

// a hős egész alakja a fokozatnak megfelelően, a felszerelés réseivel
export function HeroFigure({ path, nem, lvl, gear = [], items = [], compact = false, name }) {
  const st = stageOf(lvl);
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const slots = {};
  for (const g of gear) if (byId[g]) slots[byId[g].slot] = g;
  return (
    <figure className={`h2-fig h2-${path}${compact ? ' compact' : ''}${STAGES[st].frame ? ' framed' : ''}`} aria-label={`${name || PATHS[path].name}, ${STAGES[st].name} fokozat`}>
      <div className="h2-bg" aria-hidden />
      <img className="h2-body" src={heroImg(path, nem, st)} alt="" />
      {!compact && ['fej', 'jelveny', 'hat', 'kez', 'felso'].map((s) => (
        <span key={s} className={`h2-slot s-${s}${slots[s] ? ' on' : ''}`} title={slots[s] ? `${SLOT_NAMES[s]}: ${byId[slots[s]].name}` : `${SLOT_NAMES[s]}: üres`}>
          {slots[s] ? <img src={itemImg(path, slots[s])} alt={byId[slots[s]].name} /> : <i aria-hidden>{SLOT_NAMES[s][0]}</i>}
        </span>
      ))}
      <figcaption className="h2-stage">{STAGES[st].name} · {lvl}. szint</figcaption>
    </figure>
  );
}

export function Portrait({ look, size = 34 }) {
  const arc = look?.arc || 'no1';
  return <img className="h2-portrait" src={arcImg(arc)} alt="" width={size} height={size} style={{ width: size, height: size }} />;
}

// ---------- Létrehozás / megjelenés kiválasztása ----------
export function Create2({ a, onDone }) {
  const { act } = useHero();
  const cur = a.look2 || {};
  const [aktiv, setAktiv] = useState(cur.aktiv || 'idovandor');
  const [nem, setNem] = useState(cur.nem || 'no');
  const [arc, setArc] = useState(cur.arc || (nem === 'no' ? 'no1' : 'ferfi1'));
  const [nev, setNev] = useState(cur.nev || (a.mode === 'hos' ? '' : a.name) || '');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!ARCS[nem].includes(arc)) setArc(ARCS[nem][0]); }, [nem]);
  const save = async () => {
    setBusy(true);
    const ok = await act('hero2_set', { p_look: { aktiv, nem, arc, nev: nev.trim() || a.name, felszereles: cur.felszereles || { idovandor: ['tunika', 'bortaska', 'tekercs'], vilagjaro: ['terepkabat', 'hatizsak', 'terkep'] } } }, 'Elkészült a hősöd! ✨');
    setBusy(false);
    if (ok) onDone?.();
  };
  return (
    <section className="h2-create panel">
      <h1 className="h2-title">{a.look2 ? 'A hősöd megjelenése' : 'Válaszd ki az új hősödet!'}</h1>
      {!a.look2 && <p className="lead">A KorTér hősei megújultak. Az aranyad, a szinted, a képességeid és a mentorod megmaradt – a régi ruhák árát visszakaptad. Két hősöd van: az <b>Idővándor</b> a történelemmel, a <b>Világjáró</b> a földrajzzal fejlődik.</p>}
      <div className="h2-create-grid">
        <div>
          <HeroFigure path={aktiv} nem={nem} lvl={plvl(pathXp(a, aktiv))} compact name={nev} />
        </div>
        <div className="h2-form">
          <fieldset><legend>Melyik hősödet mutassuk most?</legend>
            <div className="seg wrap">{Object.entries(PATHS).map(([k, p]) => <button type="button" key={k} className={aktiv === k ? 'on' : ''} aria-pressed={aktiv === k} onClick={() => setAktiv(k)}>{p.name} · {p.tag}</button>)}</div>
            <p className="muted small">{PATHS[aktiv].desc} A tapasztalat mindig az éppen aktív hősödet fejleszti – tantárgyváltáskor automatikusan vált.</p>
          </fieldset>
          <fieldset><legend>Megjelenés</legend>
            <div className="seg">{[['no', 'Női'], ['ferfi', 'Férfi']].map(([k, l]) => <button type="button" key={k} className={nem === k ? 'on' : ''} aria-pressed={nem === k} onClick={() => setNem(k)}>{l}</button>)}</div>
            <p className="muted small">A megjelenés nem befolyásolja a képességeket.</p>
          </fieldset>
          <fieldset><legend>Arc és haj (profilkép)</legend>
            <div className="h2-arcs">{ARCS[nem].map((id) => (
              <button type="button" key={id} className={arc === id ? 'on' : ''} aria-pressed={arc === id} aria-label={`Arc ${id.replace(/\D/g, '')}`} onClick={() => setArc(id)}><img src={arcImg(id)} alt="" /></button>
            ))}</div>
          </fieldset>
          <label className="field"><span>A hősöd neve</span><input className="input" maxLength={30} value={nev} onChange={(e) => setNev(e.target.value)} /></label>
          <div className="row gap">
            <button className="btn btn-primary" disabled={busy} onClick={save}>{a.look2 ? 'Mentés' : 'Ő lesz a hősöm'}</button>
            {a.look2 && <button className="btn" onClick={onDone}>Mégse</button>}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- Bolt: a tanulással elérhető felszerelés ----------
export function Shop2({ a, items }) {
  const { act } = useHero();
  const path = a.look2.aktiv;
  const lvl = plvl(pathXp(a, path));
  const list = (items || []).filter((i) => i.path === path);
  return (
    <div>
      <p className="muted">A ritkább eszközöket a(z) {PATHS[path].name} ösvényen elért szinttel oldod fel – tehát tanulással, nem szerencsével. A bolt a most aktív hősöd tárgyait mutatja.</p>
      <div className="h2-shop">
        {list.map((it) => {
          const owned = it.price === 0 || a.owned2?.includes(it.id);
          const locked = lvl < it.plvl;
          return (
            <article key={it.id} className={`h2-item${locked ? ' locked' : ''}`}>
              <img src={itemImg(path, it.id)} alt="" loading="lazy" />
              <b>{it.name}</b>
              <span className="muted small">{SLOT_NAMES[it.slot]}</span>
              {owned ? <span className="badge">A tiéd</span> : locked ? <span className="small">🔒 {it.plvl}. szinttől</span> : (
                <button className="btn btn-sm btn-primary" disabled={a.coins < it.price} onClick={() => act('hero2_buy', { p_item: it.id }, `${it.name} – a tiéd!`)}>🪙 {it.price}</button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Ruhatár: felszerelés résenként ----------
export function Wardrobe2({ a, items }) {
  const { act } = useHero();
  const path = a.look2.aktiv;
  const gear = a.look2.felszereles?.[path] || [];
  const mine = (items || []).filter((i) => i.path === path && (i.price === 0 || a.owned2?.includes(i.id)));
  const setGear = (slot, id) => {
    const byId = Object.fromEntries((items || []).map((i) => [i.id, i]));
    const next = gear.filter((g) => byId[g]?.slot !== slot);
    if (id) next.push(id);
    act('hero2_set', { p_look: { felszereles: { ...a.look2.felszereles, [path]: next } } });
  };
  return (
    <div>
      <p className="muted">Résenként egy tárgyat tehetsz fel. A tárgyak a hősöd mellett, a felszerelésrésekben látszanak.</p>
      {Object.entries(SLOT_NAMES).map(([slot, nm]) => {
        const opts = mine.filter((i) => i.slot === slot);
        if (!opts.length) return null;
        return (
          <div key={slot} className="h2-wslot">
            <div className="field-label">{nm}</div>
            <div className="h2-wopts">
              <button type="button" className={!gear.some((g) => opts.find((o) => o.id === g)) ? 'on' : ''} onClick={() => setGear(slot, null)}>Semmi</button>
              {opts.map((o) => (
                <button type="button" key={o.id} className={gear.includes(o.id) ? 'on' : ''} aria-pressed={gear.includes(o.id)} onClick={() => setGear(slot, o.id)}>
                  <img src={itemImg(path, o.id)} alt="" />{o.name}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// mentor → témakör a tematikus gyakorláshoz (Korpörgető)
const TK = [
  [/ókor|antik|római|görög|egyipt/i, '1. Az ókor'], [/középkor|árpád|anjou|hunyadi|istván|mátyás|béla/i, '2. A középkor'],
  [/kora újkor|reformáció|felfedez|rákóczi|mária terézia|habsburg|török/i, '3. A kora újkor'], [/reformkor|dualizmus|újkor|1848|forradalom|széchenyi|kossuth/i, '4. Az újkor'],
  [/világháború|horthy/i, '5. A világháborúk kora'], [/hidegháború|1956|kádár/i, '6. A hidegháború kora'],
];
export function mentorPractice(f) {
  if (f.subject === 'foldrajz') return '/porgeto?tk=' + encodeURIComponent(/balaton|magyar|kárpát/i.test(`${f.title} ${f.intro}`) ? '7. Magyarország' : '3. A geoszférák földrajza');
  const t = `${f.era || ''} ${f.title || ''} ${f.name}`;
  const hit = TK.find(([re]) => re.test(t));
  return '/porgeto' + (hit ? `?tk=${encodeURIComponent(hit[1])}` : '');
}

export function MentorLink({ f }) {
  return <Link className="btn btn-sm" to={mentorPractice(f)}>🎯 Tematikus gyakorlás: {f.name}</Link>;
}

export function useStageAnnounce(a) {
  // szintlépéskor rövid ünneplés a fokozatváltásnál
  const path = a?.look2?.aktiv;
  const lvl = a?.look2 ? plvl(pathXp(a, path)) : 0;
  const st = stageOf(lvl);
  const key = `kortar-h2-stage-${path}`;
  const [shown, setShown] = useState(null);
  useEffect(() => {
    if (!a?.look2) return;
    const prev = Number(localStorage.getItem(key) || -1);
    if (prev >= 0 && st > prev) setShown(STAGES[st].name);
    try { localStorage.setItem(key, String(st)); } catch { /* nincs */ }
  }, [st, path]);
  return [shown, () => setShown(null)];
}

export const useLvl = (a) => useMemo(() => (a?.look2 ? plvl(pathXp(a, a.look2.aktiv)) : 1), [a?.xpT, a?.xpF, a?.look2?.aktiv]);
