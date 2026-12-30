// A leckeoldal felépítése, és hogy egy lecke sosem mutatja egy másik lecke összefoglalóját.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { leckeOsszefoglalo } from '../src/leckeOsszefoglalo.js';
test('a több leckéből álló fejezet közös összefoglalója nem jelenik meg egyetlen leckénél sem', () => {
  const tobb = { summary: 'Pannónia', subs: [{}, {}] };
  assert.equal(leckeOsszefoglalo({ sub: {}, chapter: tobb }), '');
  assert.equal(leckeOsszefoglalo({ jegyzet: { summary: 'Görögök' }, sub: {}, chapter: tobb }), 'Görögök');
  assert.equal(leckeOsszefoglalo({ sub: {}, chapter: { summary: 'Athén', subs: [{}] } }), 'Athén');
});
test('a választó a lecke előtt, a további lehetőségek utána állnak', () => {
  const s = readFileSync(new URL('../src/pages/Study.jsx', import.meta.url), 'utf8');
  const hely = ['<KnowBox ch=', 'kt-lessontabs', '<FullscreenBox className="panel study-panel"', '<AtlasMaps', '<GombSor cim="Hogyan folytatod', 'className="study-chapnav"'].map((x) => s.indexOf(x));
  assert.ok(hely.every((x, i) => x > 0 && (!i || x > hely[i - 1])), hely.join());
});
