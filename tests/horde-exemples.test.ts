import assert from 'node:assert/strict'; import { existsSync } from 'node:fs'; import { EXEMPLES, image } from '../utils/horde/essai-mission/exemples'; import { REGLES } from '../utils/horde/essai-mission/regles-courtes'; import { ENNEMIS, HEROS } from '../utils/horde/essai-mission/regles';
for (const X of EXEMPLES) X.images.forEach((_, n) => { const F = image(X, n), ou = `${X.titre}, image ${n + 1}`; assert.ok(F.dit.length <= 66, `${ou} : phrase trop longue (${F.dit.length})`);
  for (const [id, p] of Object.entries(F.pions)) { assert.ok(p.x >= 0 && p.x < 6 && p.y >= 0 && p.y < 4, ou); assert.ok((p.eux ? ENNEMIS : HEROS)[p.de ?? id], `${ou} : ${id}`); }
  for (const c of [...(F.zone ?? []), ...(F.rouge ?? []), ...(F.bleu ?? [])]) assert.ok(c >= 0 && c < 24, ou); if (F.touche) assert.ok(F.doigt, ou); for (const b of F.butin ?? []) assert.ok(existsSync(`public/horde/eteints/objets/${b}-mini.webp`), b);
  const la = Object.values(F.pions).filter((p) => !p.mort).map((p) => `${p.x},${p.y}`); assert.equal(new Set(la).size, la.length, `${ou} : deux pions sur la même case`); });
for (const t of REGLES) for (const r of t.regles) assert.ok(r[1].length <= 62, `${r[0]} : phrase courte trop longue`);
console.log(`Exemples : ${EXEMPLES.length} scènes, ${REGLES.flatMap((t) => t.regles).length} règles en une ligne. OK`);
