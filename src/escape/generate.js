// Szabadulószoba a tananyagból (a KorTér fogalomtárából): a választott korszak/téma elemeiből
// elkészül a hét tárgy (öt bizonyíték, láda, ajtó) a szabványos feladattípusokkal.
import { shuffle } from '../data.js';
import { makeQuestion, parseYear, similar, mask, sentencesOf } from '../games/pool.js';
import { ERA_IMAGE, DEFAULT_SPOTS } from './rooms.js';

const first = (x) => sentencesOf(x)[0] || String(x || '');
const short = (s, n = 110) => (s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, '')}…` : s);

// egyes feladattípusok a fogalomtár elemeiből (a szerkesztő is ezeket használja)
export function taskFromBank(type, items, pool) {
  const of = (c) => shuffle(items.filter((i) => i.c === c && i.x));
  if (type === 'order') {
    const seen = new Set(); const ev = [];
    for (const i of of('évszám')) { const y = parseYear(i.t); const txt = i.e || first(i.x); if (y == null || seen.has(Math.round(y)) || seen.has(txt)) continue; seen.add(Math.round(y)); seen.add(txt); ev.push({ ...i, y }); if (ev.length === 5) break; }
    if (ev.length < 4) return null;
    ev.sort((a, b) => a.y - b.y);
    return { task: { type: 'order', prompt: 'Rakd időrendbe az eseményeket (a legkorábbival kezdd)!', items: ev.map((e) => e.e || first(e.x)) },
      hints: ['Keresd meg először a legkorábbi és a legkésőbbi eseményt.', `A legkorábbi: ${ev[0].e || ''}.`, `A helyes sorrend évszámai: ${ev.map((e) => e.t).join(' → ')}.`],
      explain: ev.map((e) => `${e.t}: ${e.e || ''}`).join(' · ') };
  }
  if (type === 'match-places' || type === 'match-people') {
    const c = type === 'match-places' ? 'topográfia' : 'személy';
    const its = of(c).slice(0, 4);
    if (its.length < 3) return null;
    return { task: { type: 'match', prompt: c === 'topográfia' ? 'Melyik helyszínhez melyik leírás tartozik? Párosítsd!' : 'Ki kicsoda? Párosítsd a személyeket a leírásukkal!', pairs: its.map((i) => [i.t, short(mask(first(i.x), i.t).replace(/▒▒▒/g, '…'))]) },
      hints: ['Kezdd azzal a párral, amelyikben a legbiztosabb vagy.', `${its[0].t}: ${short(first(its[0].x), 60)}`, its.map((i) => `${i.t} → ${short(first(i.x), 40)}`).join('; ')],
      explain: its.map((i) => `${i.t}: ${first(i.x)}`).join(' ') };
  }
  if (type === 'choice') {
    for (const it of of('fogalom')) {
      const q = makeQuestion(it, pool, true); if (!q) continue;
      return { task: { type: 'choice', prompt: `${q.ask} ${q.prompt}`, options: q.options, answer: q.options.indexOf(q.correct) },
        hints: [`A fogalom a(z) „${it.tm || it.tk}” témához tartozik.`, `Kezdőbetűje: ${it.t[0].toUpperCase()}.`, `A megoldás: ${it.t}.`], explain: `${it.t}: ${it.x}` };
    }
    return null;
  }
  if (type === 'multi') {
    const good = of('fogalom').slice(0, 3);
    if (good.length < 3) return null;
    const bad = shuffle(pool.filter((p) => p.c === 'fogalom' && !items.includes(p) && p.tk !== good[0].tk)).slice(0, 3);
    if (bad.length < 3) return null;
    const opts = shuffle([...good, ...bad]);
    return { task: { type: 'multi', prompt: `Melyik fogalmak tartoznak ehhez a korszakhoz: ${good[0].tk}? Jelöld meg mindhármat!`, options: opts.map((o) => o.t), answers: opts.map((o, k) => (good.includes(o) ? k : -1)).filter((k) => k >= 0) },
      hints: ['Három fogalom tartozik ide, három más korszakból való.', `Az egyik: ${good[0].t}.`, `A jók: ${good.map((g) => g.t).join(', ')}.`], explain: good.map((g) => `${g.t}: ${first(g.x)}`).join(' ') };
  }
  if (type === 'truefalse') {
    const its = shuffle(items.filter((i) => ['fogalom', 'személy', 'topográfia'].includes(i.c) && i.x)).slice(0, 5);
    if (its.length < 4) return null;
    const rows = its.map((it, k) => {
      if (k % 2) {
        const alt = pool.find((p) => p.t === similar(it, pool, 1)[0]);
        if (alt) return { s: `${it.t}: ${short(mask(first(alt.x), alt.t).replace(/▒▒▒/g, '…'), 130)}`, t: false, fix: `${it.t}: ${first(it.x)}` };
      }
      return { s: `${it.t}: ${short(mask(first(it.x), it.t).replace(/▒▒▒/g, '…'), 130)}`, t: true };
    });
    return { task: { type: 'truefalse', prompt: 'Egy titkos levél állításai. Melyik igaz, melyik hamis?', items: rows.map(({ s, t }) => ({ s, t })) },
      hints: ['A hamis állításokban a név mellé egy másik fogalom, személy vagy hely leírása került.', `${rows.filter((r) => !r.t).length} állítás hamis.`, `Hamis: ${rows.filter((r) => !r.t).map((r) => r.s.split(':')[0]).join(', ')}.`],
      explain: rows.filter((r) => !r.t).map((r) => r.fix).join(' ') || 'Minden állítás igaz volt.' };
  }
  return null;
}

const PLAN = [
  ['naplo', '📖', 'A napló', 'Kronológia', 'order'],
  ['terkep', '🗺️', 'A falitérkép', 'Térbeli tájékozódás', 'match-places'],
  ['irat', '📜', 'Az irat', 'Forráselemzés', 'choice'],
  ['targy', '⚙️', 'A korabeli tárgy', 'Történelmi gondolkodás', 'match-people'],
  ['level', '✉️', 'A titkos levél', 'Forráskritika', 'truefalse'],
];

const ROVID = ['naplo', 'irat', 'targy']; // a gyors szoba bizonyítékai
export function generateRoom(items, pool, title, rovid = false) {
  if (items.length < 12) return null;
  const tk = items[0].tk;
  const objs = []; const code = [];
  PLAN.forEach(([id, icon, name, skill, type], k) => {
    if (rovid && !ROVID.includes(id)) return;
    const t = taskFromBank(type, items, pool) || taskFromBank('choice', items, pool) || taskFromBank('multi', items, pool);
    if (!t) return;
    const digit = String(1 + Math.floor(Math.random() * 9));
    code.push(digit);
    const [x, y] = DEFAULT_SPOTS[k];
    objs.push({ id, icon, name, role: 'alap', skill, x: x - 5, y: y - 6, w: 10, h: 12, clue: digit, requires: k === 2 ? ['naplo'] : k === 4 ? ['terkep'] : [], ...t });
  });
  if (objs.length < (rovid ? 3 : 4)) return null;
  const fin = taskFromBank('choice', items, pool);
  const ids = objs.map((o) => o.id);
  objs.push({ id: 'lada', icon: '🧰', name: 'A lezárt láda', role: 'lada', skill: 'Komplex problémamegoldás', x: DEFAULT_SPOTS[5][0] - 6, y: DEFAULT_SPOTS[5][1] - 8, w: 12, h: 16, clue: '', requires: ids,
    task: { type: 'code', prompt: `A láda számzára ${code.length} jegyű. Írd be a bizonyítékok számait a tárgyak sorrendjében (${objs.map((o) => o.name).join(' → ')})!`, answers: [code.join('')] },
    hints: ['Minden megoldott bizonyíték egy számjegyet adott.', 'A sorrend a tárgyak listájának sorrendje.', `A kód: ${code.join('')}.`], explain: 'A bizonyítékok összekapcsolása nyitotta ki a ládát.' });
  objs.push({ id: 'ajto', icon: '🚪', name: 'Az ajtó', role: 'ajto', skill: 'Szintézis', x: DEFAULT_SPOTS[6][0] - 4, y: DEFAULT_SPOTS[6][1] - 20, w: 8, h: 40, clue: '', requires: ['lada'],
    ...(fin || { task: { type: 'code', prompt: 'Írd be a korszak nevét!', answers: [tk.replace(/^\d+\.\s*/, '')] }, hints: ['', '', tk], explain: '' }) });
  const ex = shuffle(items.filter((i) => i.c === 'fogalom')).slice(0, 3).map((it) => makeQuestion(it, pool, true)).filter(Boolean)
    .map((q) => ({ q: `${q.ask} ${q.prompt}`, o: q.options, a: q.options.indexOf(q.correct) }));
  return {
    id: `gen-${Date.now()}`, generated: true, title: title || `Rejtély: ${tk.replace(/^\d+\.\s*/, '')}`, era: tk, place: tk,
    bg: ERA_IMAGE[tk] || 'szobak/felvilagosodas.jpg', minutes: 25,
    intro: `Egy régi dolgozószobába zártak. A korszak – ${tk.replace(/^\d+\.\s*/, '')} – emlékei között ${rovid ? 'három' : 'öt'} bizonyíték rejlik. Oldjátok meg a tárgyak feladatait, gyűjtsétek össze a számjegyeket, nyissátok ki a ládát, és jussatok ki az ajtón!`,
    objects: objs, debrief: 'Beszéljétek meg: melyik feladat volt a legnehezebb, és miért? Milyen összefüggést fedeztetek fel a korszak eseményei között?', exit: rovid ? [] : ex,
  };
}
