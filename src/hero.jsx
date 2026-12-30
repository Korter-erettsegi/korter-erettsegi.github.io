// A diák hősének állapota, jutalmazás és felugró értesítések.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from './supabase.js';
import { useAuth } from './App.jsx';
import { HeroSvg, DEFAULT_LOOK } from './heroArt.js';
import { useSubject } from './subject.jsx';
import { hosArany, hosLatszik, hosTaps, hosUzen } from './games/hosJel.js';

const HeroCtx = createContext(null);
export const useHero = () => useContext(HeroCtx);

// ---------- értesítések ----------
let pushToast = () => {};
// játék közben a hős mondja el az üzenetet a saját helyén, csak a hibaüzenet ugrik fel
export function toast(text, kind = 'info') { if (kind !== 'bad' && hosLatszik()) hosUzen(text); else pushToast({ text, kind }); }

export function Toasts() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    pushToast = (t) => {
      const id = Math.random();
      setItems((x) => [...x, { ...t, id }]);
      setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 3500);
    };
    return () => { pushToast = () => {}; };
  }, []);
  return (
    <div className="toasts" aria-live="polite">
      {items.map((t) => <div key={t.id} className={`toast toast-${t.kind}`}>{t.text}</div>)}
    </div>
  );
}

// ---------- biztatás és aranyjelzés ----------
const PRAISE = {
  3: ['Ügyes vagy! 🔥 3 helyes egymás után', 'Szép munka! 3/3 👏', 'Jó úton jársz! ✨'],
  5: ['Szuper! 5 helyes zsinórban 🌟', 'Ez igen! Ötös sorozat 💪', 'Nagyon megy ez neked! 🚀'],
  10: ['Lenyűgöző! 10 helyes egymás után 🏆', 'Mesterszint! 🔟 jó válasz zsinórban', 'Igazi bajnok vagy! 👑'],
};
const COMFORT = ['Semmi baj, gyakorolj még – minden próbálkozás számít! 💪', 'Kitartás! A hibákból tanulunk a legtöbbet. 🌱',
  'Nézd meg a Fogalomtárban, és legközelebb menni fog! 📖', 'Ne add fel, egyre jobb leszel! ✨'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
let okRun = 0; let badRun = 0;
// minden válasz után hívható: sorozatnál dicsér, egymás utáni hibáknál bátorít
export function cheer(ok) {
  if (hosLatszik()) { hosTaps(ok); return; }
  if (ok) {
    okRun += 1; badRun = 0;
    const m = PRAISE[okRun] || (okRun > 10 && okRun % 5 === 0 ? [`Hihetetlen! ${okRun} helyes egymás után 🔥`] : null);
    if (m) toast(pick(m), 'ok');
  } else {
    badRun += 1; okRun = 0;
    if (badRun === 2 || badRun === 5) toast(pick(COMFORT), 'info');
  }
}
// a gyorsan egymás után érkező aranyakat összegyűjtve, egy buborékban mutatjuk
let goldSum = 0; let goldTimer = null;
function goldToast(c, why) {
  if (!c) return;
  if (why) { toast(`+${c} 🪙 ${why}`, 'gold'); return; }
  if (hosLatszik()) { hosArany(c); return; }
  goldSum += c;
  clearTimeout(goldTimer);
  goldTimer = setTimeout(() => { toast(`+${goldSum} 🪙 arany a hősödnek`, 'gold'); goldSum = 0; }, 1200);
}

// felfedezés jutalma: ha a diák legalább ennyi ideig ténylegesen nézi (földgömb, modell, animáció, tananyag…)
export function useVisitReward(kind, ref, why = 'felfedezésért 🔎', delay = 20000) {
  const h = useHero();
  const ok = !!h?.avatar && !!ref;
  useEffect(() => {
    if (!ok) return undefined;
    const t = setTimeout(() => { if (document.visibilityState === 'visible') h.earn(kind, ref, null, why); }, delay);
    return () => clearTimeout(t);
  }, [ok, kind, ref]);
}

export function heroMood(a) {
  if (!a) return 'jo';
  if (a.dead) return 'elesett';
  if (a.hp < 35) return 'gyenge';
  if (a.food < 25) return 'ehes';
  return 'jo';
}

// ---------- állapot ----------
export function HeroProvider({ children }) {
  const { student, logoutStudent } = useAuth();
  const [state, setState] = useState({ loading: false, avatar: null, none: false, settings: null, error: null });
  const token = student?.token;

  const apply = useCallback((data) => {
    if (!data) return;
    if (data.none) setState({ loading: false, avatar: null, none: true, settings: { modes: data.modes, paused: data.paused }, error: null });
    else setState({ loading: false, avatar: data, none: false, settings: { modes: data.modes, paused: data.paused }, error: null });
  }, []);

  const call = useCallback(async (fn, args = {}) => {
    if (!supabase || !token) throw new Error('Nincs belépve.');
    const { data, error } = await supabase.rpc(fn, { p_token: token, ...args });
    if (error) {
      if (/Lépj be újra/.test(error.message)) logoutStudent();
      throw new Error(error.message);
    }
    return data;
  }, [token, logoutStudent]);

  const refresh = useCallback(async () => {
    if (!token) return;
    setState((s) => ({ ...s, loading: !s.avatar && !s.none }));
    try { apply(await call('hero_get')); }
    catch (e) { setState((s) => ({ ...s, loading: false, error: e.message })); }
  }, [token, call, apply]);

  useEffect(() => {
    if (!token) { setState({ loading: false, avatar: null, none: false, settings: null, error: null }); return; }
    refresh();
    const id = setInterval(refresh, 120000);
    return () => clearInterval(id);
  }, [token, refresh]);

  // Jutalom helyes válaszokért (napi korlát nincs; a szerver csak a gépies gyorsítást lassítja).
  const reward = useCallback(async (correct, source, category, opts = {}) => {
    if (!token || !state.avatar || correct <= 0) return null;
    try {
      const res = await call('hero_reward', { p_correct: correct, p_source: source, p_category: category });
      if (res?.avatar) apply(res.avatar);
      if (!opts.silent) goldToast(res?.coins);
      if (res?.revived) toast('A hősöd visszatért! 🎉', 'ok');
      if (res?.levelUp) toast(`Szintlépés! Elérted a(z) ${res.avatar.level}. szintet ⭐`, 'ok');
      if (res?.classGoal) toast(`🎉 Teljesítettétek az osztály heti célját! +${res.classGoal} 🪙 mindenkinek`, 'ok');
      return res;
    } catch { return null; }
  }, [token, state.avatar, call, apply]);

  // egy válasz kiértékelése: biztatás + arany a helyes válaszért
  const answer = useCallback((ok, source, category = 'ismeret', units = 1, csend = false) => {
    if (!csend) cheer(ok);
    if (ok) return reward(units, source, category);
    return Promise.resolve(null);
  }, [reward]);

  // egyszeri tevékenység (fejezet, vázlat, felfedezés, szóbeli…): hivatkozásonként naponta egyszer fizet
  const earn = useCallback(async (kind, ref, units, why) => {
    if (!token || !state.avatar) return null;
    try {
      const res = await call('hero_earn', { p_kind: kind, p_ref: ref ? String(ref) : null, p_units: units ?? null });
      if (res?.avatar) apply(res.avatar);
      if (res?.coins) goldToast(res.coins, why || '');
      if (res?.levelUp) toast(`Szintlépés! Elérted a(z) ${res.avatar.level}. szintet ⭐`, 'ok');
      if (res?.classGoal) toast(`🎉 Teljesítettétek az osztály heti célját! +${res.classGoal} 🪙 mindenkinek`, 'ok');
      return res;
    } catch { return null; }
  }, [token, state.avatar, call, apply]);

  // közös arany a csapatjátékok végén
  const team = useCallback(async (kind, id) => {
    if (!token || !state.avatar || !id) return null;
    try {
      const res = await call(kind === 'arena' ? 'hero_team_arena' : 'hero_team_game', kind === 'arena' ? { p_arena: id } : { p_game: id });
      if (res?.avatar) apply(res.avatar);
      if (res?.coins) toast(`🤝 Közös arany: +${res.coins} 🪙${res.acc != null ? ` (a csapat ${res.acc}%-ot ért el)` : ''}`, 'gold');
      return res;
    } catch { return null; }
  }, [token, state.avatar, call, apply]);

  // napi belépési jutalom és új értesítések (tanári dicséret, osztálycél)
  const hasAvatar = !!state.avatar;
  useEffect(() => {
    if (!token || !hasAvatar) return undefined;
    let stop = false;
    call('hero_daily').then((r) => {
      if (stop || !r?.coins) return;
      if (r.avatar) apply(r.avatar);
      toast(r.days > 1 ? `Üdv újra! ${r.days}. nap egymás után: +${r.coins} 🪙` : `Üdv! Napi belépési jutalom: +${r.coins} 🪙`, 'gold');
    }).catch(() => {});
    const inbox = () => call('hero_inbox').then((list) => {
      (list || []).forEach((x) => toast(x.source === 'dicseret' ? `👏 A tanárod megdicsért: „${x.note}” +${x.coins} 🪙` : `${x.note} +${x.coins} 🪙`, 'gold'));
      if ((list || []).length) refresh();
    }).catch(() => {});
    inbox();
    const id = setInterval(inbox, 60000);
    return () => { stop = true; clearInterval(id); };
  }, [token, hasAvatar, call, apply, refresh]);

  // Művelet, amely a frissített hőst adja vissza (etetés, vásárlás, …)
  // az aktív hős (Idővándor / Világjáró) követi a választott tantárgyat, így a tapasztalat a megfelelő hőst fejleszti
  const [subj] = useSubject();
  const want = subj === 'foldrajz' ? 'vilagjaro' : 'idovandor';
  const look2 = state.avatar?.look2;
  useEffect(() => {
    if (!look2 || look2.aktiv === want) return;
    call('hero2_set', { p_look: { aktiv: want } }).then(apply).catch(() => {});
  }, [want, look2?.aktiv]);

  const act = useCallback(async (fn, args, okText) => {
    try {
      const res = await call(fn, args);
      apply(res?.avatar ? res.avatar : res);
      if (okText) toast(typeof okText === 'function' ? okText(res) : okText, 'ok');
      return res;
    } catch (e) {
      toast(e.message, 'bad');
      return null;
    }
  }, [call, apply]);

  return (
    <HeroCtx.Provider value={{ ...state, refresh, reward, answer, earn, team, act, call, token }}>
      {children}
    </HeroCtx.Provider>
  );
}

// Kis jelvény a fejlécbe: a hős és az aranya
export function HeroBadge() {
  const h = useHero();
  if (!h?.avatar) {
    if (h?.none) return <Link to="/hos" className="btn btn-sm btn-primary">Hős választása</Link>;
    return null;
  }
  const a = h.avatar;
  return (
    <Link to="/hos" className="hero-badge" title={`${a.name} · ${a.level}. szint`}>
      <span className="hero-badge-img">
        {a.look2 ? <img className="h2-portrait" src={`./assets/korter/jatek/arc/${a.look2.arc}.webp`} alt="" width="30" height="30" />
          : <HeroSvg look={{ ...DEFAULT_LOOK, ...a.look, hatter: 'bg_alap' }} mood={heroMood(a)} size={30} animate={false} />}
      </span>
      <span className="coins">🪙 {a.coins}</span>
    </Link>
  );
}

