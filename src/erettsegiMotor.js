// Érettségi statisztika és előrejelzés: gyakorisági becslés a korábbi feladatsorokból, MI nélkül.
// A becslés azt mutatja, mi szerepelt eddig sűrűn. Nem ismeri és nem ígéri a következő feladatsort.
export const lapKulcs = (x) => x.ev * 2 + (x.idoszak === 'osz' ? 1 : 0); // időrend: 2026 tavasz < 2026 ősz
const reszBe = (resz) => (x) => resz === 'mind' || (resz === 'feladat' ? x.resz === 'feladat' : x.resz !== 'feladat');
export const szur = (l, { szint, idoszak = 'egyben', resz = 'mind' }) => l.filter((x) => (!szint || x.szint === szint) && (idoszak === 'egyben' || x.idoszak === idoszak) && reszBe(resz)(x));

// részesedés: hány feladat jutott az egyes kulcsokra, és ez hány százalék
export function eloszlas(l, kulcs) {
  const m = new Map();
  l.forEach((x) => { const k = kulcs(x); m.set(k, (m.get(k) || 0) + 1); });
  return new Map([...m].map(([k, db]) => [k, { db, arany: db / l.length }]));
}

export const PARAM = { felejtes: 0.92, masikIdoszak: 0.6, simitas: 2 };

// Előrejelzés egy vizsgaidőszakra: a frissebb és az azonos évszakú feladatsorok többet számítanak,
// a ritkán látott altémák becslését a simítás az átlag felé húzza.
// Eredmény altémánként: esely (legalább egy feladat lesz belőle) és arany (a feladatok várható aránya, összesen 100%).
export function elorejelzes(l, altemak, { szint, resz = 'mind', cel }) {
  const mult = szur(l, { szint, resz }).filter((x) => lapKulcs(x) < lapKulcs(cel));
  const lapok = [...new Set(mult.map(lapKulcs))].sort((a, b) => a - b);
  if (!lapok.length) return [];
  const suly = new Map(lapok.map((k) => [k, PARAM.felejtes ** (lapKulcs(cel) - k - 1) * ((k % 2 === 1) === (cel.idoszak === 'osz') ? 1 : PARAM.masikIdoszak)]));
  const ossz = lapok.reduce((s, k) => s + suly.get(k), 0);
  const nyers = altemak.map((al) => {
    let volt = 0; let db = 0;
    for (const k of lapok) { const n = mult.filter((x) => x.al === al && lapKulcs(x) === k).length; if (n) volt += suly.get(k); db += n * suly.get(k); }
    return { al, volt, db };
  });
  const alapV = nyers.reduce((s, x) => s + x.volt, 0) / altemak.length / ossz;
  const alapD = nyers.reduce((s, x) => s + x.db, 0) / altemak.length / ossz;
  const e = nyers.map((x) => ({ al: x.al, esely: (x.volt + PARAM.simitas * alapV) / (ossz + PARAM.simitas), var: (x.db + PARAM.simitas * alapD) / (ossz + PARAM.simitas) }));
  const s = e.reduce((t, x) => t + x.var, 0);
  return e.map((x) => ({ al: x.al, esely: x.esely, arany: x.var / s })).sort((a, b) => b.arany - a.arany);
}

// Visszamérés: a motor a korábbi sorokból megjósolja az utána következőket. Mennyi feladat esett a legesélyesebb tíz altémára?
export function visszameres(l, altemak, { szint, resz = 'mind', idoszak = 'egyben', tol = 2021, n = 10 }) {
  const lapok = [...new Map(szur(l, { szint, idoszak }).filter((x) => x.ev >= tol).map((x) => [lapKulcs(x), { ev: x.ev, idoszak: x.idoszak }])).values()];
  let talalt = 0; let ossz = 0;
  for (const cel of lapok) {
    const top = new Set(elorejelzes(l, altemak, { szint, resz, cel }).slice(0, n).map((x) => x.al));
    const v = szur(l, { szint, resz }).filter((x) => lapKulcs(x) === lapKulcs(cel));
    talalt += v.filter((x) => top.has(x.al)).length; ossz += v.length;
  }
  return { lapok: lapok.length, talalat: talalt / ossz, veletlen: n / altemak.length, n };
}
