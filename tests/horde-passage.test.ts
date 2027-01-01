// Passer par-dessus un allié : une porte n'est jamais bouchée par son équipe. npx tsx tests/horde-passage.test.ts
import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
let n = 0;
for (const nom of ['cour', 'place'] as const) { const E0 = R.nouvelle(nom, ['isaure', 'fournaud'], 3); E0.ennemis = []; E0.vague = null; for (const q of E0.lieux) { q.vu = true; q.liste = []; }
  for (const p of R.PORTES) for (const [a, b] of [[p.a, p.b], [p.b, p.a]]) for (const d of R.voisines(a).filter((c) => c !== b && R.libreDecor(c))) {
    // l'allié bouche l'entrée, et le héros, englué, n'a plus qu'un pas ou deux : il passe quand même et paie une seule action
    const E: R.Etat = JSON.parse(JSON.stringify(E0)), h = E.heros[0]; h.c = d; h.englue = 1; E.heros[1].c = a; R.choisit(E, 'isaure'); const A = R.atteignables(E, 'isaure'); assert(!A.has(a), 'on ne s’arrête pas sur un allié'); assert.equal(A.get(b), 1); const [F] = R.avance(E, 'isaure', b); assert(F.t === 'va' && F.chemin.join() === [d, a, b].join() && h.c === b && h.actions === R.ACTIONS - 1);
    // un Éteint, lui, bouche la porte
    const G: R.Etat = JSON.parse(JSON.stringify(E0)); G.heros[0].c = d; G.heros[0].englue = 1; G.heros[1].c = R.LAMPES[0].c; G.ennemis = [{ n: 9, t: 'mouche', c: a, pv: 3, armure: 0, res: [0, 0, 0, 0], repondu: false, par: [] }]; R.choisit(G, 'isaure'); assert(!R.atteignables(G, 'isaure').has(b)); n++;
  } }
// un allié à terre ne bouche pas non plus le passage
{ const E = R.nouvelle('cour', ['isaure', 'fournaud'], 3); E.ennemis = []; E.heros[0].c = R.cl(3, 4); E.heros[1].c = R.cl(3, 3); E.heros[1].terre = 2; R.choisit(E, 'isaure'); assert.equal(R.atteignables(E, 'isaure').get(R.cl(3, 2)), 1); }
console.log(`passage entre alliés : ${n} entrées de porte vérifiées`);
