// Érettségi követelmények (lexika.json) szerinti szűrés: a diákra csak a közép- és emelt szinten
// kért fogalmak, személyek, évszámok és helyszínek kerülnek, a vázlatból pedig az ezekhez kötődő pontok.

const TK = [[476, '1. Az ókor'], [1492, '2. A középkor'], [1789, '3. A kora újkor'], [1914, '4. Az újkor'], [1945, '5. A világháborúk kora'], [1991, '6. A hidegháború kora'], [99999, '7. A jelenkor']];
const tkOf = (y) => TK.find(([to]) => y < to)?.[1];

export const norm = (s) => String(s || '').toLowerCase().replace(/[„”"'’.,;:!?()[\]]/g, ' ').replace(/\s+/g, ' ').trim();
const variants = (t) => {
  const v = [t, ...(String(t).match(/\(([^)]+)\)/g) || []).map((x) => x.slice(1, -1)), String(t).replace(/\s*\([^)]*\)/g, '')];
  return [...new Set(v.map(norm).filter((x) => x.length >= 3))];
};
const yearOf = (s) => { const m = String(s).match(/(Kr\.\s*e\.\s*)?(\d{1,4})/); return m ? (m[1] ? -Number(m[2]) : Number(m[2])) : null; };

// a fejezet korszakához tartozó követelmények (from/to évszám alapján; ha nincs, mind)
export function requirements(lex, { from, to, level = 'emelt', subject = 'tortenelem' } = {}) {
  const all = (lex || []).filter((x) => x.s === subject && (level === 'emelt' || x.l === 'kozep')).map((x) => ({ ...x, v: variants(x.t), y: x.c === 'évszám' ? yearOf(x.t) : null }));
  const tks = new Set();
  if (from != null) for (let y = from; y <= (to ?? from); y += 25) tks.add(tkOf(y));
  if (to != null) tks.add(tkOf(to));
  const era = all.filter((x) => !tks.size || tks.has(x.tk));
  era.all = all;
  return era;
}

const hit = (text, r) => { const n = ` ${norm(text)} `; return r.v.some((v) => n.includes(` ${v} `) || (v.length >= 6 && n.includes(v))); };

// a fejezet adataiból csak a követelményben szereplők maradnak, és bekerülnek a szövegben említett,
// de a listákból hiányzó követelmény-elemek is
export function filterChapter(ch, req) {
  if (!req?.length) return ch;
  const ALL = req.all || req;
  const by = (c, L = req) => L.filter((r) => r.c === c);
  const F = by('fogalom'); const P = by('személy'); const D = by('évszám'); const T = by('topográfia');
  const FA = by('fogalom', ALL); const PA = by('személy', ALL); const TA = by('topográfia', ALL); const DA = by('évszám', ALL);
  const tag = (r) => (r.l === 'emelt' ? ' (E)' : '');
  const text = [JSON.stringify(ch.outline || []), JSON.stringify(ch.causes || []), JSON.stringify(ch.dates || []), JSON.stringify(ch.people || []), JSON.stringify(ch.concepts || []), JSON.stringify(ch.places || [])].join(' ');
  // a fejezet saját listájának elemei a teljes követelménylistában, a szövegből pótoltak csak a korszakéban
  const pick = (list, reqs, key, mk, all) => {
    const out = []; const used = new Set();
    (list || []).forEach((x) => { const r = (all || reqs).find((q) => !used.has(q.id) && hit(x[key], q)); if (r) { used.add(r.id); out.push({ ...x, [key]: x[key], lvl: r.l }); } });
    reqs.filter((r) => !used.has(r.id) && hit(text, r)).forEach((r) => { used.add(r.id); out.push(mk(r)); });
    const seen = new Set();
    return out.filter((x) => { const k = norm(x[key]); if (seen.has(k)) return false; seen.add(k); return true; });
  };
  const short = (s) => String(s || '').split(/(?<=[a-záéíóöőúüű)]{3}\.)\s/)[0].slice(0, 120);
  const concepts = pick(ch.concepts, F, 't', (r) => ({ t: r.t, x: short(r.x), lvl: r.l }), FA);
  const people = pick(ch.people, P, 'n', (r) => ({ n: r.t, x: short(r.x), lvl: r.l }), PA);
  const places = pick(ch.places, T, 'n', (r) => ({ n: r.t, x: short(r.x), lvl: r.l }), TA);
  // évszám: az évszám egyezése elég, a hivatalos alak kerül a diára
  const dates = []; const usedD = new Set();
  (ch.dates || []).forEach((d) => { const y = d.year ?? yearOf(d.when);
    const ok = (q) => !usedD.has(q.id) && q.y === y; const same = (q) => norm(q.t) === norm(d.when);
    const r = D.find((q) => ok(q) && same(q)) || DA.find((q) => ok(q) && same(q)) || D.find((q) => ok(q) && !/[–-]/.test(q.t)) || D.find(ok) || DA.find(ok); if (r) { usedD.add(r.id); dates.push({ ...d, when: r.t, year: y, lvl: r.l }); } });
  D.filter((r) => !usedD.has(r.id) && r.y != null && text.includes(String(Math.abs(r.y)))).forEach((r) => { usedD.add(r.id); dates.push({ when: r.t, year: r.y, e: short(r.x), lvl: r.l }); });
  const all = [...concepts.map((x) => x.t), ...people.map((x) => x.n), ...places.map((x) => x.n)];
  const allReq = { c: [...FA, ...PA, ...TA], d: dates.map((d) => String(Math.abs(d.year))) };
  // vázlat: a követelmény-elemet tartalmazó pontok maradnak (legalább 2 pont fejezetenként)
  const outline = (ch.outline || []).map((o) => {
    const keep = (o.points || []).filter((p) => allReq.c.some((r) => hit(p, r)) || allReq.d.some((y) => String(p).includes(y)));
    return { ...o, points: keep.length >= 2 ? keep : (o.points || []).slice(0, Math.max(2, keep.length)) };
  });
  return { ...ch, outline, concepts, people, places, dates: dates.sort((a, b) => (a.year ?? 0) - (b.year ?? 0)), terms: all, _tag: tag };
}
