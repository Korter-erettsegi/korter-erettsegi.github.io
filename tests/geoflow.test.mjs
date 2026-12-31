// A GeoFlow Földlabor (public/geoflow) kész, lefordított alkalmazás: itt azt ellenőrizzük, hogy hiánytalan és be van kötve.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const P = new URL('../public/geoflow/', import.meta.url);
const olvas = (f) => readFileSync(new URL(f, P), 'utf8');

test('GeoFlow: az index.html minden hivatkozott programfájlja megvan, relatív címmel', () => {
  const fajlok = [...olvas('index.html').matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map((m) => m[1]).filter((f) => !f.startsWith('../foldlabor/'));
  assert.ok(fajlok.length >= 2);
  for (const f of fajlok) { assert.ok(f.startsWith('./'), f); assert.ok(existsSync(new URL(f, P)), f); }
});

test('GeoFlow: a leckék listája és a katalógus olvasható', () => {
  for (const f of ['data/manifest.json', 'data/catalog/layers.json', 'data/catalog/layers.impl.json', 'data/catalog/scenes.json', 'data/lessons/index.json']) assert.ok(JSON.parse(olvas(f)), f);
});

test('GeoFlow: útvonal és menüpont az App-ban, belépési pont a földrajzos Tanulok oldalon', () => {
  const src = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
  assert.match(src('App.jsx'), /path="\/geoflow"/);
  assert.match(src('App.jsx'), /\['\/geoflow', 'foldgomb', 'GeoFlow Földlabor'\]/);
  assert.match(src('pages/Learn.jsx'), /\{geo && <LearningCard featured to="\/geoflow"/);
});
