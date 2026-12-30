// Jönnek a tatárok! – mentés diákonként, csak ezen az eszközön.
import { REAL } from './engine.js';
const KEY = 'korter.tatar.v1:';
const int = (n, a, b, d) => (Number.isInteger(n) && n >= a && n <= b ? n : d);
export const UPG = [['🪙', 'Piac', 'Másfélszer annyi adó gyűlik itt.', 20], ['🪵', 'Palánk', 'A játék elején már áll itt egy fapalánk.', 35], ['⛏️', 'Kőfaragók', 'A kővár fele idő alatt kész, és 8 arannyal olcsóbb.', 55]];
export const today = () => new Date().toLocaleDateString('sv');
export function clean(x) {
  const s = x && typeof x === 'object' ? x : {}; const base = {}; REAL.forEach((i) => { const n = int(s.base?.[i], 0, 3, 0); if (n) base[i] = n; });
  return { level: int(s.level, 1, 20, 1), stones: int(s.stones, 0, 9999, 0), base, best: int(s.best, 0, 99999, 0), games: int(s.games, 0, 99999, 0), day: s.day?.d === today() ? { d: today(), n: int(s.day.n, 0, 10, 0) } : { d: today(), n: 0 }, mute: !!s.mute };
}
export const load = (who) => { try { return clean(JSON.parse(localStorage.getItem(KEY + who) || 'null')); } catch { return clean(null); } };
export const store = (who, s) => { try { localStorage.setItem(KEY + who, JSON.stringify(s)); } catch { /* tiltott tároló */ } };
export function afterGame(s, r) { return { ...s, games: s.games + 1, stones: Math.min(9999, s.stones + r.stones), best: Math.max(s.best, r.score), level: r.won && r.stars > 0 ? Math.min(20, s.level + 1) : s.level }; }
export function upgrade(s, id) { const n = s.base[id] || 0; if (!REAL.includes(id) || n >= 3 || s.stones < UPG[n][3]) return null; return { ...s, stones: s.stones - UPG[n][3], base: { ...s.base, [id]: n + 1 } }; }
