import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ROOMS, WALKS, STEP, HALL, ROOM, total, where, depthAt, nearest, roomTime, hallTime } from '../src/halls/seta/plan.js';

const rooms = JSON.parse(readFileSync(new URL('../public/data/csarnokok/teremkatalogus.json', import.meta.url))).rooms;
test('a séta minden terme létezik, a megfelelő ágban van, van képe, tárgya és bemért fala', () => {
  for (const [k, w] of Object.entries(WALKS)) for (const id of w.rooms) {
    const r = rooms.find((x) => x.id === id); assert.ok(r, id); assert.equal(r.branch, k === 'magyar' ? 'Magyar' : 'Egyetemes');
    assert.ok(r.hotspots.length > 0); assert.ok(ROOMS[id].box); assert.ok(existsSync(new URL(`../public/assets/korter/csarnokok/${r.image.replace('grafika/', '')}`, import.meta.url)));
  }
});
test('a séta sorrendje a katalógus időrendje, és az érzékeny termek csendes csarnokot kapnak', () => {
  for (const w of Object.values(WALKS)) { const at = w.rooms.map((id) => rooms.findIndex((r) => r.id === id)); assert.deepEqual(at, [...at].sort((a, b) => a - b)); }
  for (const id of Object.keys(ROOMS)) assert.equal(ROOMS[id].style === 'csendes', rooms.find((r) => r.id === id).sensitive, id);
});
test('az idővonal hézag nélküli, a végén sem fut ki a termekből', () => {
  assert.equal(where(0, 6).part, 'csarnok'); assert.equal(where(HALL + 0.01, 6).part, 'terem'); assert.equal(where(HALL + ROOM + 0.01, 6).part, 'atkeles');
  assert.equal(where(STEP, 6).i, 1); assert.equal(where(total(6) + 9, 6).i, 5); assert.equal(where(-3, 6).i, 0);
  for (let i = 0; i < 6; i++) { assert.deepEqual([where(roomTime(i), 6).i, where(roomTime(i), 6).part], [i, 'terem']); assert.equal(where(hallTime(i), 6).i, i); }
});
test('a mélység: a hátsó fal a legtávolabb, a kép széle mindig közelebb, sehol sem hibás érték', () => {
  for (const { box } of Object.values(ROOMS)) {
    const n = nearest(box); assert.ok(n > 0.15 && n < 0.6);
    for (let u = 0; u <= 1; u += 0.05) for (let v = 0; v <= 1; v += 0.05) { const d = depthAt(box, u, v); assert.ok(d >= n - 0.02 && d <= 1, `${u} ${v} ${d}`); }
    assert.ok(depthAt(box, 0.5, 0.4) > 0.95);
  }
});
