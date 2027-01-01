// Les quartiers s'assemblent dans tous les ordres : tout doit rester accessible, à pied et sans casser un mur. Étages, escaliers et fenêtres compris.
import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
import { QUARTIERS } from '../utils/horde/essai-mission/quartiers.ts';
import { auHasard } from '../utils/horde/essai-mission/plateaux.ts';
const noms = Object.keys(QUARTIERS), plans: string[] = [...noms.map((n) => `quartiers:${n}`), ...noms.flatMap((a) => noms.filter((b) => b !== a).map((b) => `quartiers:${a}+${b}`))];
for (let g = 1; g <= 40; g++) plans.push(auHasard(g));
for (const [k, q] of Object.entries(QUARTIERS)) { assert.equal(q.plan.length, 12, k); for (const r of q.plan) assert.equal(r.length, 11, `${k} ${r}`); assert.equal(q.plan.join('').split('C').length - 1, q.caches.length, `${k} cachettes`); for (const m of q.maisons) for (const e of m.hauts ?? []) { assert.equal(e.plan.length, m.r[3], e.nom); for (const r of e.plan) assert.equal(r.length, m.r[2], e.nom); } }
for (const nom of new Set(plans)) {
  const E = R.nouvelle(nom, ['odalie', 'fournaud', 'isaure', 'aubeline'], 1), P = R.P, dep = E.heros[0].c, vu = new Set([dep]), f = [dep]; for (const c of f) for (const v of R.voisines(c)) if (!vu.has(v)) { vu.add(v); f.push(v); }
  const ok = (c: number, quoi: string) => assert(vu.has(c), `${nom} : ${quoi} en ${R.X(c)},${R.Z(c)} inaccessible`), pres = (c: number, quoi: string) => assert(R.voisines(c).length ? vu.has(c) || R.voisines(c).some((v) => vu.has(v)) : [1, -1, R.L, -R.L].some((d) => vu.has(c + d)), `${nom} : ${quoi} en ${R.X(c)},${R.Z(c)} hors d'atteinte`);
  for (const p of P.places) ok(R.cl(...p), 'départ'); for (const b of P.bouches) ok(R.cl(...b.ou), 'entrée'); for (const n of P.nids) ok(R.cl(...n), 'nid'); for (const c of P.caches) pres(R.cl(...c.ou), 'cachette'); for (const l of P.lampes) pres(R.cl(...l.ou), 'lampe');
  for (const e of P.etages!) { ok(e.marche[0], e.nom); ok(e.marche[1], `bas de ${e.nom}`); assert.equal(R.ecart(...e.marche), 1); assert(R.voit(...e.marche)); let dehors = 0; for (const [x, z] of e.fenetres) { const c = R.cl(x, z); ok(c, 'fenêtre'); for (let b = 0; b < R.L * R.H; b++) if (!R.NIVEAU[b] && R.voit(c, b) && b !== e.marche[1]) { dehors++; assert(R.voit(b, c)); } } assert(!e.fenetres.length || R.vitres(R.cl(e.fenetres[0][0], e.fenetres[0][1])).length === 0 || dehors > 3, `${nom} ${e.nom} : ${dehors} cases vues`); }
  assert.equal(P.noires.length, P.interieurs.length); assert(P.lampes.some((l) => l.allumee)); assert.equal(P.foyers.length, 6);
}
console.log(`quartiers : ${new Set(plans).size} plateaux, tout est accessible`);
