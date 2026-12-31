import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { MOZGASBAN } from '../src/mozgasban.js';

const olvas = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('Játékarculat: a stíluslapok minden képe megvan, és minden szabály a saját játékára szűkített', () => {
  for (const [f, gyoker] of [['atlasz', /\.(atlasz-|vf-(jatek|host) )/], ['tudaskerek', /\.kerek-/], ['vartorony', /\.torony-/]]) {
    const css = olvas(`src/games/arculat/${f}.css`).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, k] of css.matchAll(/url\('\.\/([^']+)'\)/g)) assert.ok(existsSync(new URL(`../src/games/arculat/${k}`, import.meta.url)), k);
    for (const [, s] of css.replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{/g)) for (const x of s.split(/,(?![^(]*\))/)) assert.match(x, gyoker);
  }
});
test('Animált leckék: minden kártyához tartozik lecke és kép', () => {
  const html = olvas('public/mozgasban/index.html');
  assert.equal(MOZGASBAN.length, 5);
  for (const m of MOZGASBAN) {
    assert.match(html, new RegExp(`data-topic="${m.id}"`));
    assert.ok(existsSync(new URL(`../public/mozgasban/assets/${m.id}.webp`, import.meta.url)));
  }
  assert.match(olvas('src/App.jsx'), /path="\/mozgasban\/:id"/);
});
