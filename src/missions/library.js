// Kész feladatok a küldetésszerkesztőhöz: a KorTér meglévő játékainak ellenőrizhető feladatai.
import { ROOM_1848 } from '../escape/rooms.js';
import { SITES, CASES } from '../nyomozas/data.js';
import { SCENARIOS } from '../dontes/data.js';
import { layerTask, sortTask } from '../nyomozas/rules.js';

export const LIBRARY = [
  ...ROOM_1848.objects.filter((o) => o.role !== 'lada').map((o) => ({ from: 'Szabadulószoba: 1848', title: o.name, task: o.task, hints: o.hints, explain: o.explain })),
  ...SCENARIOS.flatMap((s) => [{ from: `Döntési szimulátor: ${s.title}`, title: 'Játék és valóság', task: { ...s.match, prompt: 'Melyik jellemző mit jelentett? Párosítsd!' } }, { from: `Döntési szimulátor: ${s.title}`, title: 'Igaz vagy hamis?', task: s.tf, explain: s.note }]),
  ...SITES.flatMap((s) => [{ from: `Régészeti feltárás: ${s.title}`, title: 'A rétegek sorrendje', task: layerTask(s) }, { from: `Régészeti feltárás: ${s.title}`, title: 'A források típusa', task: sortTask(s) },
    ...s.finds.map((f) => ({ from: `Régészeti feltárás: ${s.title}`, title: f.t, task: { type: 'choice', prompt: `${f.x} Melyik következtetést támasztja alá ez a lelet?`, options: [f.no[0][0], f.ok, f.no[1][0]], answer: 1 }, explain: f.no.map((n) => n.join(' ')).join(' ') }))]),
  ...CASES.map((c) => ({ from: 'Történelmi nyomozó', title: c.title, task: { type: 'multi', prompt: `Állítás: ${c.claim} Melyik három nyom támasztja alá közvetlenül?`, options: c.clues.map((k) => `${k.t}: ${k.x}`), answers: c.clues.flatMap((k, i) => (k.ok ? [i] : [])) }, explain: c.end })),
];
