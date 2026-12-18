// Tanári küldetések – adatmodell, ellenőrzés, import (felület nélkül, tesztelhető).
// küldetés adata: { v: 1, intro, minutes, level, hintsOff, steps: [{ id, title, task, hints: [3], explain }] }
import { checkTask } from '../escape/check.js';

export const TYPES = [['choice', 'Egy jó válasz'], ['multi', 'Több jó válasz'], ['match', 'Párosítás'], ['sort', 'Csoportosítás'], ['order', 'Időrend, sorrend'], ['reconstruct', 'Széttépett irat'], ['truefalse', 'Igaz–hamis'], ['code', 'Beírt válasz']];
export const TYPE_NAME = Object.fromEntries(TYPES);
export const MAX_STEPS = 30; export const MAX_FILE = 300000;
export const newId = () => Math.random().toString(36).slice(2, 10);

const str = (x, max = 1500) => (typeof x === 'string' ? x.slice(0, max) : '');
const arr = (x, max = 20) => (Array.isArray(x) ? x.slice(0, max) : []);
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
export const EMPTY = {
  choice: () => ({ options: ['', '', '', ''], answer: 0 }), multi: () => ({ options: ['', '', '', ''], answers: [0] }), match: () => ({ pairs: [['', ''], ['', ''], ['', '']] }),
  sort: () => ({ groups: ['', ''], items: [{ s: '', g: 0 }, { s: '', g: 1 }, { s: '', g: 0 }] }), order: () => ({ items: ['', '', ''] }), reconstruct: () => ({ items: ['', '', ''] }),
  truefalse: () => ({ items: [{ s: '', t: true }, { s: '', t: false }] }), code: () => ({ answers: [''] }),
};
export const newStep = (type = 'choice') => ({ id: newId(), title: '', task: { type, prompt: '', ...EMPTY[type]() }, hints: ['', '', ''], explain: '' });

// csak az ismert mezőket tartja meg, a típusokat kikényszeríti (importnál és mentéskor)
export function cleanTask(t) {
  if (!isObj(t) || !EMPTY[t.type]) return null;
  const base = { type: t.type, prompt: str(t.prompt) };
  const L = (x) => arr(x).map((y) => str(y, 600));
  switch (t.type) {
    case 'choice': return { ...base, options: L(t.options), answer: Number.isInteger(t.answer) ? t.answer : -1 };
    case 'multi': return { ...base, options: L(t.options), answers: [...new Set(arr(t.answers).filter(Number.isInteger))] };
    case 'match': return { ...base, pairs: arr(t.pairs).filter(Array.isArray).map((p) => [str(p[0], 600), str(p[1], 600)]) };
    case 'sort': return { ...base, groups: arr(t.groups, 5).map((g) => str(g, 120)), items: arr(t.items).filter(isObj).map((i) => ({ s: str(i.s, 600), g: Number.isInteger(i.g) ? i.g : -1 })) };
    case 'order': case 'reconstruct': return { ...base, items: L(t.items) };
    case 'truefalse': return { ...base, items: arr(t.items).filter(isObj).map((i) => ({ s: str(i.s, 600), t: i.t === true })) };
    default: return { ...base, answers: L(t.answers) };
  }
}
// üres sorok elhagyása mentés előtt (a helyes válasz sorszáma követi)
export function tidyTask(t) {
  const keep = (a) => a.map((x, i) => [String(x).trim(), i]).filter(([x]) => x);
  switch (t.type) {
    case 'choice': { const k = keep(t.options); return { ...t, options: k.map((x) => x[0]), answer: k.findIndex((x) => x[1] === t.answer) }; }
    case 'multi': { const k = keep(t.options); return { ...t, options: k.map((x) => x[0]), answers: k.flatMap((x, n) => (t.answers.includes(x[1]) ? [n] : [])) }; }
    case 'match': return { ...t, pairs: t.pairs.map((p) => p.map((x) => x.trim())).filter((p) => p[0] || p[1]) };
    case 'sort': { const g = keep(t.groups); return { ...t, groups: g.map((x) => x[0]), items: t.items.filter((i) => i.s.trim()).map((i) => ({ s: i.s.trim(), g: g.findIndex((x) => x[1] === i.g) })) }; }
    case 'truefalse': return { ...t, items: t.items.filter((i) => i.s.trim()).map((i) => ({ ...i, s: i.s.trim() })) };
    case 'code': return { ...t, answers: keep(t.answers).map((x) => x[0]) };
    default: return { ...t, items: keep(t.items).map((x) => x[0]) };
  }
}
export const solution = (t) => ({ choice: () => t.answer, multi: () => t.answers, match: () => Object.fromEntries(t.pairs), sort: () => Object.fromEntries(t.items.map((i, k) => [k, i.g])), order: () => t.items, reconstruct: () => t.items, truefalse: () => Object.fromEntries(t.items.map((i, k) => [k, i.t])), code: () => t.answers[0] })[t.type]();
// a válaszlehetőségek keverése megjelenítéskor, hogy a jó válasz helye ne legyen kitalálható
export function mixOptions(t) {
  if (t.type !== 'choice' && t.type !== 'multi') return t;
  const o = t.options.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  return { ...t, options: o.map((i) => t.options[i]), ...(t.type === 'choice' ? { answer: o.indexOf(t.answer) } : { answers: t.answers.map((a) => o.indexOf(a)) }) };
}
const uniq = (a) => new Set(a).size === a.length;

// a feladat első hibája magyarul, vagy null
export function taskProblem(raw) {
  const t = tidyTask(raw);
  if (!t.prompt.trim()) return 'hiányzik a feladat szövege.';
  if (t.type === 'choice' || t.type === 'multi') {
    if (t.options.length < 2) return 'legalább két válaszlehetőség kell.';
    if (!uniq(t.options)) return 'két válaszlehetőség azonos.';
    if (t.type === 'choice' && !(t.answer >= 0 && t.answer < t.options.length)) return 'jelöld meg a helyes választ!';
    if (t.type === 'multi' && !t.answers.length) return 'jelölj meg legalább egy helyes választ!';
  }
  if (t.type === 'match') {
    if (t.pairs.some((p) => !p[0] || !p[1])) return 'az egyik párnak hiányzik a fele.';
    if (t.pairs.length < 2) return 'legalább két pár kell.';
    if (!uniq(t.pairs.map((p) => p[0])) || !uniq(t.pairs.map((p) => p[1]))) return 'két pár azonos szöveget tartalmaz, így nem egyértelmű.';
  }
  if (t.type === 'sort') {
    if (t.groups.length < 2) return 'legalább két csoport kell.';
    if (!uniq(t.groups)) return 'két csoport neve azonos.';
    if (t.items.length < 2) return 'legalább két kártya kell.';
    if (t.items.some((i) => i.g < 0 || i.g >= t.groups.length)) return 'az egyik kártya nem tartozik csoporthoz.';
  }
  if (t.type === 'order' || t.type === 'reconstruct') {
    if (t.items.length < 2) return 'legalább két elem kell.';
    if (!uniq(t.items)) return 'két elem azonos.';
  }
  if (t.type === 'truefalse' && !t.items.length) return 'legalább egy állítás kell.';
  if (t.type === 'code' && !t.answers.length) return 'adj meg legalább egy elfogadott választ!';
  return checkTask(t, solution(t)).ok ? null : 'a megoldás nem ellenőrizhető.';
}
export const problems = (m) => [...(m.title?.trim() ? [] : ['A küldetésnek nincs címe.']), ...(m.data.steps.length ? [] : ['Adj hozzá legalább egy feladatot!']), ...m.data.steps.flatMap((s, i) => { const p = taskProblem(s.task); return p ? [`${i + 1}. feladat: ${p}`] : []; })];

export function cleanData(x) {
  const d = isObj(x) ? x : {}; const seen = new Set();
  const steps = arr(d.steps, MAX_STEPS).flatMap((s) => {
    const task = isObj(s) ? cleanTask(s.task) : null; if (!task) return [];
    let id = /^[a-z0-9-]{1,40}$/i.test(s.id || '') && !seen.has(s.id) ? s.id : newId(); seen.add(id);
    return [{ id, title: str(s.title, 160), task, hints: [0, 1, 2].map((k) => str(arr(s.hints)[k], 600)), explain: str(s.explain) }];
  });
  return { v: 1, intro: str(d.intro), minutes: Number.isInteger(d.minutes) && d.minutes >= 0 && d.minutes <= 180 ? d.minutes : 20, level: ['kozep', 'emelt'].includes(d.level) ? d.level : 'kozep', hintsOff: d.hintsOff === true, steps };
}
export const tidy = (m) => ({ title: m.title.trim().slice(0, 160), subject: m.subject === 'foldrajz' ? 'foldrajz' : 'tortenelem', data: { ...m.data, steps: m.data.steps.map((s) => ({ ...s, task: tidyTask(s.task) })) } });

export const exportText = (m) => JSON.stringify({ korter: 'kuldetes', ...tidy(m) }, null, 1);
export function importText(text) {
  if (typeof text !== 'string' || text.length > MAX_FILE) throw new Error('A fájl túl nagy (legfeljebb 300 kB lehet).');
  let x; try { x = JSON.parse(text); } catch { throw new Error('Ez nem érvényes JSON-fájl.'); }
  if (!isObj(x) || x.korter !== 'kuldetes' || !isObj(x.data)) throw new Error('Ez nem KorTér-küldetés.');
  const data = cleanData(x.data); const lost = arr(x.data.steps, 1000).length - data.steps.length;
  if (!data.steps.length) throw new Error('A fájlban nincs használható feladat.');
  // új azonosítók: az importált küldetés független az eredetitől
  data.steps = data.steps.map((s) => ({ ...s, id: newId() }));
  return { m: { title: str(x.title, 160) || 'Importált küldetés', subject: x.subject === 'foldrajz' ? 'foldrajz' : 'tortenelem', data }, lost };
}
