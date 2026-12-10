// A diák hősének állapota, jutalmazás és felugró értesítések.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from './supabase.js';
import { useAuth } from './App.jsx';
import { HeroSvg, DEFAULT_LOOK } from './heroArt.js';

const HeroCtx = createContext(null);
export const useHero = () => useContext(HeroCtx);

// ---------- értesítések ----------
let pushToast = () => {};
export function toast(text, kind = 'info') { pushToast({ text, kind }); }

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

  // Jutalom helyes válaszokért. A sikertelen hívás nem zavarja a játékot.
  const reward = useCallback(async (correct, source, category) => {
    if (!token || !state.avatar || correct <= 0) return null;
    try {
      const res = await call('hero_reward', { p_correct: correct, p_source: source, p_category: category });
      if (res?.avatar) apply(res.avatar);
      if (res?.revived) toast('A hősöd visszatért! 🎉', 'ok');
      if (res?.levelUp) toast(`Szintlépés! Elérted a(z) ${res.avatar.level}. szintet ⭐`, 'ok');
      return res;
    } catch { return null; }
  }, [token, state.avatar, call, apply]);

  // Művelet, amely a frissített hőst adja vissza (etetés, vásárlás, …)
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
    <HeroCtx.Provider value={{ ...state, refresh, reward, act, call, token }}>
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
        <HeroSvg look={{ ...DEFAULT_LOOK, ...a.look, hatter: 'bg_alap' }} mood={heroMood(a)} size={30} animate={false} />
      </span>
      <span className="coins">🪙 {a.coins}</span>
    </Link>
  );
}
