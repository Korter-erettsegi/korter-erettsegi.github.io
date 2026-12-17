// A KorTér grafikai csomagjának központi betöltője (public/assets/korter/…).
// A sotet és a vilagos mappa szerkezete azonos: módváltáskor csak a mappanév cserélődik.
//   tema   – főtémakör panorámája (T01…T07, F01…F10, Reformkor) · webp
//   fejlec – altéma összeállított fejléce (pl. T04_3) · webp
//   ikon   – altéma ikonja, 256×256 · png
//   menu   – kezelőfelületi ikon (pl. tanulok) · svg
import { useEffect, useState } from 'react';
import TEMAK from './data/temak.json';

const EXT = { tema: 'webp', fejlec: 'webp', ikon: 'png', menu: 'svg' };
const BASE = './assets/korter';

// ---------- megjelenés (sötét / világos), a választás a böngészőben megmarad ----------
const KEY = 'kortar-theme';
const readMode = () => { try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; } };
let mode = readMode();
const subs = new Set();
function apply() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  // lágy színátmenet váltáskor (csökkentett mozgásnál nincs)
  root.classList.add('theme-anim');
  root.dataset.theme = mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', mode === 'dark' ? '#0c131b' : '#ffffff');
  clearTimeout(apply.t);
  apply.t = setTimeout(() => root.classList.remove('theme-anim'), 260);
}
apply();
export function setMode(m) {
  mode = m === 'dark' ? 'dark' : 'light';
  try { localStorage.setItem(KEY, mode); } catch { /* nincs tárhely */ }
  apply();
  subs.forEach((f) => f(mode));
}
export const getMode = () => mode;
export function useMode() {
  const [m, set] = useState(mode);
  useEffect(() => { subs.add(set); set(mode); return () => subs.delete(set); }, []);
  return [m, setMode];
}

// a grafika elérési útja a megadott (vagy az aktuális) módhoz
export function getGraphic(type, id, m = mode) {
  const theme = m === 'dark' ? 'sotet' : 'vilagos';
  return `${BASE}/${theme}/${type}/${id}.${EXT[type]}`;
}
export function useGraphic(type, id) {
  const [m] = useMode();
  return id ? getGraphic(type, id, m) : null;
}

// ---------- témakörök és altémák (temak.json) ----------
// key: főtémakör (T01…F10), icons[].id: altéma (T04_3), num: a követelményrendszer számozása
export const TOPICS = TEMAK.map((t) => ({
  key: t.key,
  subject: t.key[0] === 'F' ? 'foldrajz' : 'tortenelem',
  num: parseInt(t.title, 10),
  title: t.title.replace(/^\d+\.\s*/, ''),
  fullTitle: t.title,
  subs: t.icons.map((i) => ({ ...i, key: t.key })),
}));
export const SUBTOPICS = TOPICS.flatMap((t) => t.subs);
export const topicByKey = (k) => TOPICS.find((t) => t.key === k) || null;
export const subtopicById = (id) => SUBTOPICS.find((s) => s.id === id) || null;
export const topicsOf = (subject) => TOPICS.filter((t) => t.subject === subject);

// a főtémakör panorámája; a reformkornak saját képe van
export const temaId = (key) => key;
export const REFORMKOR = 'Reformkor';

// motívumok a kártyák alt szövegéhez és a leírásban
export const MOTIF = {
  T01: 'Parthenón', T02: 'középkori vár', T03: 'karavella', T04: 'gőzmozdony', T05: 'lövészárok és repülőgép', T06: 'berlini fal', T07: 'a budapesti Parlament',
  F01: 'iránytű és térkép', F02: 'bolygók', F03: 'vulkán', F04: 'magashegység', F05: 'modern város', F06: 'konténerkikötő', F07: 'Balaton és Badacsony', F08: 'Alpok', F09: 'afrikai szavanna', F10: 'megújuló energia',
};
