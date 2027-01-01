import assert from 'node:assert/strict';
import { duel, resume, revue } from '../utils/horde/labo';
assert.deepEqual(duel('beau').map((e) => e.cote), ['A', 'B', 'B', 'A']);
const r = revue().map((e) => e.profil); assert.deepEqual(r, r.slice().reverse()); assert.equal(new Set(r).size, 4);
assert.deepEqual(resume([10, 30]), { images: 2, ips: 50, moyenne: 20, p95: 30 });
const serie = Array.from({ length: 20 }, (_, i) => 20 - i); assert.equal(resume(serie).p95, 19); assert.equal(serie[0], 20);
for (const x of [[], [NaN], [Infinity], [0], [-1]]) assert.throws(() => resume(x));
console.log('Laboratoire : ordre des essais, cadence, p95 et valeurs invalides OK');
