// A követelményrendszer 91 altémája (temak.json) és a KorTér tankönyvi leckéi közti hozzárendelés.
// Történelem: Perger Gábor tankönyve (1.1.1 … 12.5.1), földrajz: OH 9., 10., 11. tankönyv („9/3.2”, „11/V.1”).
// A minta „*”-ra végződve előtagot jelöl („9/3*” = a 9. tankönyv 3. fejezetének minden leckéje);
// a [szám, kifejezés] pár a cím alapján dönt (pl. a 10. tankönyv két „10/4” jelű különlapja).
import { SUBTOPICS, subtopicById, topicByKey } from './graphics.js';

export const SUB_MAP = {
  // 1. Az ókor
  T01_1: ['1.2.1', '1.3.1', '1.6.1'],
  T01_2: ['1.4.2', '1.4.3', '1.4.4'],
  T01_3: ['1.1.1', '1.4.1', '1.5.1'],
  // 2. A középkor
  T02_1: ['2.3.1', '2.3.2', '2.7.1', '2.7.2'],
  T02_2: ['2.1.1', '2.1.2', '2.4.1', '2.4.2'],
  T02_3: ['2.2.1', '2.5.1', '2.5.2', '2.5.3', '2.6.1'],
  T02_4: ['3.1.1', '3.2.1', '3.2.2'],
  T02_5: ['3.2.3', '3.3.1', '3.3.2', '3.6.1'],
  T02_6: ['3.4.1', '3.4.2', '3.5.1', '3.5.2'],
  // 3. A kora újkor
  T03_1: ['4.1.1', '4.1.2'],
  T03_2: ['4.2.1', '4.2.2', '4.2.3', '5.5.1'],
  T03_3: ['5.1.1', '5.1.2', '5.3.1-2'],
  T03_4: ['5.2.1'],
  T03_5: ['5.4.1', '5.4.2'],
  T03_6: ['4.3.1', '4.3.2', '4.4.1'],
  // 4. Az újkor
  T04_1: ['6.1.1', '6.1.2', '6.2', '6.3.1', '6.3.2'],
  T04_2: ['6.4.1', '6.4.2'],
  T04_3: ['7.1.1', '7.1.2', '7.2.1'],
  T04_4: ['7.3.1', '7.3.2', '7.4.1', '7.4.2'],
  T04_5: ['6.6.1', '6.6.2'],
  T04_6: ['6.3.1'],
  T04_7: ['6.5.1', '6.5.2', '6.5.3'],
  T04_8: ['7.5.1', '7.5.2', '7.6.1–7.7.1', '7.6.2', '7.6.3–7.7.2'],
  T04_9: ['7.6.4', '7.6.5'],
  // 5. A világháborúk kora
  T05_1: ['8.1.1', '9.1.1'],
  T05_2: ['8.3', '8.6.1'],
  T05_3: ['8.1.2', '9.1.2'],
  T05_4: ['8.2.1', '8.2.2', '8.4.1', '8.5.1', '8.5.2', '8.6.2'],
  T05_5: ['9.2.1', '9.4.1'],
  T05_6: ['9.3.1'],
  T05_7: ['8.7.1'],
  T05_8: ['9.5.1', '9.6.1'],
  T05_9: ['8.7.2', '9.6.2'],
  T05_10: ['10.1.1', '10.1.2'],
  // 6. A hidegháború kora
  T06_1: ['8.8.1', '8.8.2', '8.9.1'],
  T06_2: ['8.9.2'],
  T06_3: ['10.3.1-2'],
  T06_4: ['10.4.1', '10.4.2'],
  T06_5: ['10.5.1-2'],
  T06_6: ['10.6.1'],
  // 7. A jelenkor
  T07_1: ['11.1.1', '11.2.1', '11.3.1', '11.4.1', '11.5.1'],
  T07_2: ['12.1.1', '12.1.2', '12.4.1', '12.4.2'],
  T07_3: ['10.2.1', '12.2.1', '12.3.1', '12.5.1'],

  // F1. Tájékozódás a földrajzi térben
  F01_1: ['9/1.1'],
  F01_2: ['9/1.1'],
  F01_3: ['9/1.1'],
  // F2. Tájékozódás a kozmikus térben és az időben
  F02_1: ['9/1.2'],
  F02_2: ['9/1.3', '9/1.5'],
  F02_3: ['9/1.4', '9/1.6'],
  F02_4: ['9/1.2', '9/1.3'],
  // F3. A geoszférák földrajza
  F03_1: ['9/2*'],
  F03_2: ['9/3*'],
  F03_3: ['9/4*'],
  // F4. A geoszférák kölcsönhatásai, a földrajzi övezetesség
  F04_1: ['9/2.3', '9/2.4', '9/2.5'],
  F04_2: ['9/5.1'],
  F04_3: ['9/5.2'],
  F04_4: ['9/5.3', '9/7.4'],
  F04_5: ['9/5.3'],
  F04_6: ['9/5.4', '9/5.5', '9/5.6', '9/5.7', '9/5.8–9', '9/5.10'],
  F04_7: ['9/5.11'],
  F04_8: ['9/5.12'],
  // F5. Átalakuló települések, eltérő demográfiai problémák
  F05_1: ['9/6.1', '9/6.2', '11/III*'],
  F05_2: ['9/6.3', '9/6.4', '9/7.7'],
  // F6. A nemzetgazdaságtól a globális világgazdaságig
  F06_1: ['10/1.1', '10/1.2', '10/1.4', '10/1.5', '10/1.6', '10/1.7'],
  F06_2: ['10/1.8', '10/4.1', '10/4.2'],
  F06_3: ['10/1.3', '10/2.4', '10/4.3', '10/4.4', '10/4.8'],
  F06_4: ['10/2.1', '10/2.2', '10/2.3'],
  // F7. Magyarország
  F07_1: ['10/3.1'],
  F07_2: ['10/3.7', '11/VI.1–2'],
  F07_3: ['10/3.2'],
  F07_4: ['10/3.3', '10/3.4'],
  F07_5: ['10/3.5–6'],
  F07_6: ['10/3.5–6'],
  F07_7: ['10/3.7'],
  F07_8: ['10/3.7', '11/V.4'],
  F07_9: ['11/VI.5–6'],
  // F8. Európa földrajza
  F08_1: ['10/4.1'],
  F08_2: ['10/4.2'],
  F08_3: [['10/4', /EU/]],
  F08_4: ['10/4.1', '10/4.2'],
  // F9. Az Európán kívüli kontinensek
  F09_1: [['10/4', /arca/]],
  F09_2: ['10/4.3', '10/4.4', '10/4.5'],
  F09_3: [['10/4', /arca/]],
  F09_4: [['10/4', /arca/], '11/V.2'],
  F09_5: ['10/4.7'],
  F09_6: ['10/4.6'],
  // F10. Helyi problémák, globális kihívások
  F10_1: ['9/7.1', '9/7.2', '9/7.3', '11/V*', '11/VII*'],
  F10_2: ['9/7.6', '9/7.7', '11/III*'],
  F10_3: ['9/7.5', '11/II*'],
  F10_4: ['10/5*', '11/I*', '11/IV*'],
  F10_5: ['11/VI*', '11/VIII*', '11/IX*'],
};

const hit = (m, num, label) => {
  if (Array.isArray(m)) return num === m[0] && m[1].test(label || '');
  if (m.endsWith('*')) { const p = m.slice(0, -1); return num === p || num.startsWith(`${p}.`); }
  return num === m;
};

// egy lecke (tankönyvi alfejezet) mely altémákhoz tartozik
export function subtopicsOfLesson(num, label) {
  const n = String(num || '').trim();
  if (!n) return [];
  return Object.keys(SUB_MAP).filter((id) => SUB_MAP[id].some((m) => hit(m, n, label)));
}

// a tananyaglistából (Study.loadAll) a leckék: { key: 'mid:idx', to, num, label, mat, sub }
// Csak az érettségi szintű tankönyvi leckék (alfejezetek) számítanak.
export function lessonsFromMaterials(mats) {
  const out = [];
  for (const m of mats || []) {
    if (m.level === 'alt') continue;
    for (const c of m.digest?.chapters || []) {
      (c.subs || []).forEach((s, k) => {
        const idx = 1000 + c.idx * 50 + k;
        const num = s.num || '';
        out.push({
          key: `${m.id}:${idx}`, mid: m.id, idx, num, label: s.label || '', subject: m.subject === 'foldrajz' ? 'foldrajz' : 'tortenelem',
          to: `/tanulas/${m.id}/${c.idx}?al=${k}`, mat: m.title, subs: subtopicsOfLesson(num, s.label), s, // s: a kivonat sora (tankönyvi oldalak, atlaszlapok, korszak)
        });
      });
    }
  }
  return out;
}

export const lessonsOfSub = (lessons, id) => (lessons || []).filter((l) => l.subs.includes(id));

// valós haladás: a kész leckék aránya (null, ha nincs ide tartozó lecke vagy nincs diákadat)
export function progressOf(list, done) {
  if (!done || !list.length) return null;
  const n = list.filter((l) => done.has(l.key)).length;
  return Math.round((n / list.length) * 100);
}

// melyik altémához tartozik egy megnyitott lecke (a „Folytatom” kártyához)
export function subtopicForLesson(num, label) {
  const ids = subtopicsOfLesson(num, label);
  return ids.length ? subtopicById(ids[0]) : null;
}

export { SUBTOPICS, topicByKey };
