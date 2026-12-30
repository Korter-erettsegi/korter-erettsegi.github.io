import test from 'node:test';
import assert from 'node:assert/strict';
import { EPOCHS } from '../src/folyamatok/data.js';
import { AGAK, BRANCHES } from '../src/folyamatok/agak.js';

test('minden korszakhoz megvan a három hatalmi ág mindkét sávban, röviden', () => {
  assert.deepEqual(Object.keys(AGAK), EPOCHS.map((e) => e.id));
  Object.entries(AGAK).forEach(([id, a]) => { assert.ok(a.n, id); ['w', 'h'].forEach((s) => { assert.ok(a[s].s[0] >= 0 && a[s].s[0] <= 4 && a[s].s[1], id); assert.equal(a[s].b.length, BRANCHES.length);
    a[s].b.forEach(([ki, mi]) => { assert.ok(ki.length > 3 && ki.length <= 45, `${id}: ${ki}`); assert.ok(mi.length > 10 && mi.length <= 115, `${id} (${mi.length}): ${mi}`); }); }); });
});
