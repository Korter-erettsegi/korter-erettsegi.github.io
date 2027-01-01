// A választott szoba a belső felületen: minden szobának van képe és olvasható színe, és a nézet kikapcsolható.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ALL_ERAS } from '../src/roomEras.js';

const be = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const css = be('diak/szobasav.css');
const feny = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
const arany = (a, b) => { const [x, y] = [feny(a), feny(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('szobakinézet: minden választható szobának van képe és jól olvasható színe', () => {
  for (const e of ALL_ERAS.filter((x) => !x.pending)) {
    for (const f of [`${e.img}.jpg`, `${e.img}-kicsi.jpg`]) assert.ok(existsSync(new URL(`../public/szobak/${f}`, import.meta.url)), f);
    const m = css.match(new RegExp(`data-szoba='${e.key}'\\] \\{ --sz-mely: (#\\w{6}); --sz-szin: (#\\w{6}); --sz-halk: (#\\w{6}); --sz-bg: (#\\w{6})`));
    assert.ok(m, e.key);
    assert.ok(arany(m[1], '#ffffff') >= 4.5 && arany(m[2], '#ffffff') >= 4.5 && arany(m[2], m[4]) >= 4.5 && arany(m[1], m[3]) >= 4.5, `${e.key}: kicsi a kontraszt`);
  }
});
test('szobakinézet: a profilmenüben és a szoba oldalán is kikapcsolható, kikapcsolva a korábbi kezdőlap látszik', () => {
  for (const f of ['App.jsx', 'pages/Home.jsx']) assert.match(be(f), /<SzobaKapcsolo \/>/);
  const k = be('diak/Kezdolap.jsx'); assert.match(k, /\{!sav && <div className="dk-udv">/); assert.match(k, /!sav && <SzobaKartya \/>/);
  assert.match(be('RoomBackdrop.jsx'), /szobaBe && /);
});
