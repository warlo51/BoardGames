// Déplacement hybride (tâche 44 bis). npx tsx tests/horde-navigation.test.ts
import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
import '../utils/horde/essai-mission/missions.ts';
import { PLATEAUX, type NomPlateau } from '../utils/horde/essai-mission/plateaux.ts';
/** Jamais deux figurines sur une case, ni une figurine dans le décor. */
const sain = (E: R.Etat) => { const c = [...E.heros, ...E.ennemis].map((q) => q.c); assert.equal(new Set(c).size, c.length); for (const k of c) assert(R.libreDecor(k)); };
const copie = (E: R.Etat): R.Etat => JSON.parse(JSON.stringify(E)); let total = 0, longs = 0, arrets = 0, sauts = 0;
for (const nom of Object.keys(PLATEAUX) as NomPlateau[]) for (let g = 1; g <= 6; g++) {
  const E = R.nouvelle(nom, ['grimaud', 'fournaud', 'odalie'], g), id = ['grimaud', 'fournaud', 'odalie'][g % 3]; R.choisit(E, id);
  const avant = JSON.stringify(E), N = R.navigation(E, id), danger = R.menaces(E), h = R.heros(E, id), normal = R.atteignables(E, id); assert.equal(JSON.stringify(E), avant, 'un calcul ne change rien');
  for (const c of normal.keys()) assert.equal(N.routes.get(c)?.cout, R.engagement(E, h).cout, 'une avance normale n’est jamais réduite');
  for (const [c, t] of N.routes) {
    total++; assert(t.cases[0] === h.c && t.cases.at(-1) === c && t.cases.every((k, i) => !i || R.voisines(t.cases[i - 1]).includes(k)) && t.cout <= 3);
    if (!normal.has(c)) {
      longs++; arrets += +!!t.arret; const pris = (k: number) => E.heros.some((a) => a !== h && a.c === k); sauts += +t.cases.some(pris);
      assert(t.cases.slice(1, -1).every((k) => pris(k) || !danger.has(k) || danger.get(k)!.size === [...danger.get(k)!].filter((n) => danger.get(h.c)?.has(n)).length || t.arret), 'danger traversé');
      assert(t.etapes.every((l) => !pris(l.at(-1)!) && l.slice(1).filter((k) => !pris(k)).length <= N.portee), 'étape trop longue'); assert.equal(t.etapes.length, t.cout);
    }
    const C = copie(E); R.installe(C); const F = R.voyage(C, id, c), q = R.heros(C, id); sain(C); assert(F.length);
    if (!R.engagement(E, h).proches && !F.some((f) => f.t === 'entre')) assert(C.compte.actions - E.compte.actions === t.cout && q.c === c);
  }
  R.installe(E); assert.deepEqual(R.voyage(E, id, -1), []); E.ennemis = []; for (const q of E.lieux) q.vu = true; assert.equal(R.navigation(E, id).portee, 2 * R.pasDe(h));
}
// un allié au bord du danger ne bloque pas le passage, et la case d'après devient l'arrêt
assert(longs > 200 && arrets > 20 && sauts > 20, `${longs} ${arrets} ${sauts}`);
console.log(`déplacement : ${total} trajets vérifiés, ${longs} longs, ${arrets} arrêts, ${sauts} par-dessus un allié`);
