// „Miből kérdezzen?” – a kérdések körének közös szűrője: témakör, egyetlen lecke, érettségi témakör vagy emelt szóbeli témakör.
// A besorolás a public/data/besorolas.json-ból jön (tools/besorolas/build.mjs). Tiszta függvények, felület nélkül tesztelhetők.
export const MODOK = [['tema', 'Témakör'], ['lecke', 'Egy lecke'], ['erettsegi', 'Érettségi témakör'], ['emelt', 'Emelt szóbeli témakör']];
export const KOR_URES = { mod: 'tema', v: '' };
const OSZLOP = { erettsegi: 0, emelt: 1, lecke: 2 };
export const korMas = (k) => Boolean(k && k.mod && k.mod !== 'tema'); // nem a megszokott korszak és téma szerinti választás
export const korJel = (k) => (korMas(k) && k.v ? `${k.mod}|${k.v}` : ''); // linkben és mentésben
export const korJelbol = (s) => { const [mod, v] = String(s || '').split('|'); return OSZLOP[mod] != null && v ? { mod, v } : { ...KOR_URES }; };
const rovid = (cim) => cim.replace(/ \(.*$/, ''); // az emelt témakörök zárójeles részletezése a listában túl hosszú volna
const ertek = (bes, k) => (k.mod === 'lecke' ? bes.leckek.findIndex(([key]) => key === k.v) : k.mod === 'emelt' ? Number(k.v) : k.v);

// melyik elem fér bele a körbe. Ha a módhoz még nincs választás, semmi: így nem indul el véletlenül a teljes anyagból.
export function korSzuro(bes, k, tabla = 'elemek') {
  if (!korMas(k)) return () => true;
  if (!bes || !k.v) return () => false;
  const o = OSZLOP[k.mod]; const e = ertek(bes, k);
  return (i) => Boolean(bes[tabla]?.[i.id]?.[o].includes(e));
}
export function korCim(bes, k) {
  if (!bes || !korMas(k) || !k.v) return '';
  if (k.mod === 'lecke') return bes.leckek.find(([key]) => key === k.v)?.[1] || '';
  if (k.mod === 'emelt') { const t = bes.emelt.find(([n]) => n === Number(k.v)); return t ? `Emelt szóbeli ${t[0]}. ${rovid(t[1])}` : ''; }
  const t = bes.temak.find(([id]) => id === k.v); return t ? `${t[1]}. ${t[2]}` : '';
}
// a választólista csoportokban, a mostani elemekből számolt darabszámmal
export function korLista(bes, mod, targy, elemek, tabla = 'elemek') {
  if (!bes || OSZLOP[mod] == null) return [];
  const s = targy === 'foldrajz' ? 'f' : 't'; const o = OSZLOP[mod]; const db = new Map();
  for (const i of elemek) for (const e of bes[tabla]?.[i.id]?.[o] || []) db.set(e, (db.get(e) || 0) + 1);
  const cs = new Map(); const tesz = (cim, x) => cs.set(cim, [...(cs.get(cim) || []), x]);
  if (mod === 'erettsegi') for (const [id, num, cim, ss, nagy] of bes.temak) { if (ss === s) tesz(nagy, { v: id, cim: `${num}. ${cim}`, n: db.get(id) || 0 }); }
  if (mod === 'emelt' && s === 't') for (const [n, cim, egyseg] of bes.emelt) tesz(egyseg, { v: String(n), cim: `${n}. ${rovid(cim)}`, n: db.get(n) || 0 });
  if (mod === 'lecke') for (const [id, num, cim, ss] of bes.temak) if (ss === s) bes.leckek.forEach(([k, label, , a], n) => { if (a[0] === id) tesz(`${num}. ${cim}`, { v: k, cim: label, n: db.get(n) || 0 }); });
  return [...cs].map(([cim, l]) => ({ cim, l }));
}
// ha kevés az elem: melyik bővebb körben lenne elég (a lecke altémái, aztán a teljes anyag)
export function korBovites(bes, k, elemek, min, tabla = 'elemek') {
  if (!bes || !korMas(k) || !k.v) return [];
  const ki = [];
  if (k.mod === 'lecke') for (const id of bes.leckek.find(([key]) => key === k.v)?.[3] || []) { const uj = { mod: 'erettsegi', v: id }; const n = elemek.filter(korSzuro(bes, uj, tabla)).length; if (n >= min) ki.push({ cim: korCim(bes, uj), kor: uj, n }); }
  return [...ki.slice(0, 2), { cim: 'Minden témakör', kor: { ...KOR_URES }, n: elemek.length }];
}
// a körhöz tartozó leckék kulcsai (a szerveren készülő kérdésekhez, például a Toronyrohamhoz)
export function korLeckek(bes, k) {
  if (!bes || !korMas(k) || !k.v) return [];
  if (k.mod === 'lecke') return [k.v];
  if (k.mod === 'erettsegi') return bes.leckek.filter(([, , , a]) => a.includes(k.v)).map(([key]) => key);
  return (bes.emelt.find(([n]) => n === Number(k.v))?.[3] || []).map((n) => bes.leckek[n]?.[0]).filter(Boolean);
}
// a régi feladatgyűjtemény témakódjához („2.4”) a kör témakódjai
export function korKodok(bes, k) {
  if (!bes || !korMas(k) || !k.v) return [];
  const id = k.mod === 'erettsegi' ? [k.v] : k.mod === 'lecke' ? bes.leckek.find(([key]) => key === k.v)?.[3] || [] : bes.emelt.find(([n]) => n === Number(k.v))?.[4] || [];
  return id.map((x) => bes.temak.find(([t]) => t === x)?.[1]).filter(Boolean);
}
