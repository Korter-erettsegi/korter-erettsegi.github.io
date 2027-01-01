// Az egységes diákfelület: minden funkció elérhető marad, és egy oldalon csak egyszer szerepel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const be = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const old = be('diak/Oldalak.jsx'); const app = be('App.jsx'); const hub = be('pages/Hub.jsx'); const jat = be('diak/Jatekter.jsx');
const resz = (a, b) => old.slice(old.indexOf(`function ${a}`), b ? old.indexOf(`function ${b}`) : undefined);

test('a Tanulok oldalon minden korábbi tananyagfunkció megvan', () => {
  const t = resz('TanulokOldal', 'GyakorlokOldal');
  for (const [, u] of hub.matchAll(/\['tanulok', '([^']+)'/g)) assert.ok(t.includes(`'${u}'`) || t.includes(`"${u}"`), u);
  for (const u of ['/csarnokok', '/tanulj-tanulni', '/tanulok/minden', '/geoflow', '/magyarorszag', '/savaria', '/tori-atlasz']) assert.ok(t.includes(`'${u}'`), u);
});
test('ami egyik csoportban sincs, az az Egyéb részbe kerül, így új funkció nem veszhet el', () => {
  assert.equal(old.split('cim="Egyéb"').length - 1, 2);
  assert.match(old, /ide\.filter\(\(f\) => !van\.has\(f\[1\]\)\)/);
});
test('a diákfelület minden hivatkozása létező útvonalra visz', () => {
  const kod = [old, jat, be('diak/Kezdolap.jsx')].join('\n');
  const utak = new Set([...kod.matchAll(/(?:s\(|to: |to=|\[|\|\| |\? )['"](\/[a-z][^'"]*)['"]/g)].map((m) => m[1].split('?')[0]));
  assert.ok(utak.size > 25);
  for (const u of utak) { const p = `/${u.split('/')[1]}`; assert.ok(app.includes(`path="${u}"`) || app.includes(`path="${p}/:`), u); }
});
test('az ikonok világos és sötét módban is megvannak', () => {
  const kod = [old, jat, be('diak/Kezdolap.jsx'), be('diak/elemek.jsx')].join('\n');
  const nevek = new Set([...kod.matchAll(/(?:s\('[^']+', |ikon: |MenuIcon name=)['"]([a-z]+)['"]/g)].map((m) => m[1]));
  for (const n of nevek) for (const m of ['sotet', 'vilagos']) assert.ok(existsSync(new URL(`../public/assets/korter/${m}/menu/${n}.svg`, import.meta.url)), `${m} ${n}`);
});
test('telefonon a diák alsó menüje öt pont, a profil a fejlécben van, a szoba saját oldalon nyílik', () => {
  assert.equal(app.match(/const MAIN = \[(.*)\];/)[1].split("['/").length - 1, 5);
  assert.match(app, /path="\/szoba"/); assert.match(app, /<KeresesGomb \/>/);
});
test('a lecke minden korábbi füle elérhető a három nézetben vagy az Eszközökben, pontosan egyszer', () => {
  const ln = be('diak/LeckeNezetek.jsx'); const st = be('pages/Study.jsx');
  const fulek = [...st.match(/^const TABS = (.*)$/m)[1].matchAll(/\['([a-z]+)', '/g)].map((m) => m[1]);
  assert.ok(fulek.length >= 13);
  const lista = ln.slice(ln.indexOf('NEZETEK = ['), ln.indexOf('// van(kulcs)'));
  for (const f of fulek) assert.equal(lista.split(`['${f}', '`).length - 1, 1, f);
  for (const n of ['Tananyag', 'Jegyzet', 'Gyakorlás']) assert.ok(lista.includes(`'${n}', [[`), n);
});
test('a régi MI-hivatkozás a megfelelő oldalra visz, és a kiadott iskolai feladat a kezdőlap elején áll', () => {
  assert.match(app, /to="\/tanulok\/minden\?t=mi"/);
  const k = be('diak/Kezdolap.jsx'); assert.ok(k.indexOf('<IskolaiTeendo') > 0 && k.indexOf('<IskolaiTeendo') < k.indexOf('<Folytatas key'));
  assert.doesNotMatch([k, old, be('pages/Home.jsx')].join(''), /TöriFlow|toriflow|Prémium|előfizet/i);
});
