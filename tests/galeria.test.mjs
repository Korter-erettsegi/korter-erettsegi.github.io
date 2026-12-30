// Nyitóoldali galéria: 15 tabló négy szárnyban, minden tablónak van képe és KorTér-útvonala.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FUNKCIOK, SZARNYAK, ELSO, KINEK } from '../src/galeria/funkciok.js';

const ROUTES = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');

test('15 tabló, 5/3/4/3 szárnyanként', () => {
  assert.equal(FUNKCIOK.length, 15);
  assert.deepEqual(SZARNYAK.map((_, k) => FUNKCIOK.filter((f) => f.szarny === k).length), [5, 3, 4, 3]);
  assert.deepEqual(ELSO, [0, 5, 8, 12]);
  assert.equal(KINEK.length, 3);
});

test('minden tablónak van képe, szövege és létező útvonala', () => {
  for (const f of FUNKCIOK) {
    const kep = new URL(`../public/${f.kep.slice(2)}`, import.meta.url);
    assert.ok(fs.existsSync(kep), f.kep);
    assert.ok(fs.statSync(kep).size < 150_000, `${f.kep} túl nagy`);
    assert.ok(f.cim && f.alcim && f.tud.length === 3 && f.evkozben && f.erettsegihez && f.feladat, f.cim);
    const alap = f.ut.split('/').slice(0, 2).join('/');
    assert.ok(ROUTES.includes(`path="${f.ut}"`) || ROUTES.includes(`path="${alap}/:id"`), `${f.cim}: ${f.ut}`);
  }
});

test('a galéria szövegeiben nincs más márkanév, próba vagy fizetés', () => {
  const szoveg = JSON.stringify(FUNKCIOK) + fs.readFileSync(new URL('../src/galeria/Galeria.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(szoveg, /TöriFlow|Prémium|ingyenes próba|diakfiok|regisztr/i);
});

test('a díszek és a nyitóképek megvannak', () => {
  for (const n of ['nyito.webp', 'nyito-vilagos.webp', 'disz/kepvilagito-lampa.webp', 'disz/pilaszter.webp', 'disz/vitrin.webp']) {
    assert.ok(fs.existsSync(new URL(`../public/assets/galeria/${n}`, import.meta.url)), n);
  }
});

test('a múzeumterem képei megvannak, és a galéria ezt tölti be', () => {
  for (const n of ['nappal', 'este']) for (const f of [`allo-${n}.webp`]) assert.ok(fs.statSync(new URL(`../public/assets/galeria/terem/${f}`, import.meta.url)).size < 400_000, f);
  assert.ok(fs.readFileSync(new URL('../src/galeria/Galeria.jsx', import.meta.url), 'utf8').includes("import('./terem.js')"));
});
