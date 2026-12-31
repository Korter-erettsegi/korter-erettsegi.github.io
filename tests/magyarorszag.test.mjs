// A Magyarország terepasztal (public/magyarorszag) önálló alkalmazás: itt azt ellenőrizzük, hogy hiánytalan és be van kötve.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const P = new URL('../public/magyarorszag/', import.meta.url);
const olvas = (f) => readFileSync(new URL(f, P), 'utf8');

test('Terepasztal: minden program- és stílusfájl megvan, külső könyvtár nélkül', () => {
  const html = olvas('index.html');
  assert.doesNotMatch(html, /(?:src|href)="https?:/);
  const fajlok = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map((m) => m[1]);
  assert.equal(fajlok.length, 10);
  for (const f of fajlok) assert.ok(existsSync(new URL(f, P)), f);
  for (const [, f] of olvas('font/font.css').matchAll(/url\(([^)]+)\)/g)) assert.ok(existsSync(new URL(f, new URL('font/', P))), f);
});

test('Terepasztal: az adatok olvashatók, és megye szerepel vármegye helyett', () => {
  for (const f of ['mezok', 'terkep', 'tajak', 'telepulesek', 'tananyag', 'kiterjedes']) {
    const t = olvas(`data/${f}.json`);
    assert.ok(JSON.parse(t), f);
    assert.doesNotMatch(t, /vármegy/i, f);
  }
  for (const f of ['magassag.png', 'arnyek.jpg', 'felszin.png']) assert.ok(existsSync(new URL(`data/${f}`, P)), f);
});

test('Terepasztal: útvonal az App-ban, belépési pont a földrajzos Tanulok oldalon', () => {
  const src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
  assert.match(src('App.jsx'), /path="\/magyarorszag"/);
  assert.match(src('pages/Learn.jsx'), /\{geo && <LearningCard featured to="\/magyarorszag"/);
  assert.match(src('pages/Learn.jsx'), /geo && g\('\/magyarorszag'/);
});
