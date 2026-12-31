// Mission d'essai des Éteints : un robot joue les deux versions. node tests/horde-essai.test.ts [parties]
import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
const N = +(process.argv[2] ?? 150);
const sain = (E: R.Etat) => { const c = [...E.heros.filter((h) => !h.sorti).map((h) => h.c), ...E.ennemis.map((e) => e.c)]; assert.equal(new Set(c).size, c.length, 'deux figurines sur une case'); for (const q of c) assert(R.libreDecor(q), 'figurine dans le décor'); for (const h of E.heros) assert(h.pv >= 0 && h.pv <= R.HEROS[h.id].pv && h.actions >= 0 && h.usure <= 3); assert(E.des.every((d) => d >= 0) && E.ennemis.length <= R.MAX); for (const e of E.ennemis) assert(e.pv > 0 && e.res.every((r) => Math.abs(r) <= 50)); };
export function joue(mode: R.Mode, ids: string[], graine: number) {
  let E = R.nouvelle(mode, ids, graine), garde = 0; const fait = (F: R.Fait[]) => { sain(E); return F.length > 0 || !!E.jet; };
  while (!E.fin && garde++ < 4000) {
    if (E.jet) { fait(R.force(E, R.heros(E, E.jet.h).usure < 3)); continue; }
    if (garde % 50 === 0) E = JSON.parse(JSON.stringify(E)); // la sauvegarde ne perd rien
    if (!E.actif) { assert(R.choisit(E, E.heros.find((h) => !h.joue && R.debout(h))!.id)); }
    const id = E.actif!, h = R.heros(E, id), ok = (f: number) => R.cout(E, id, f).ok; if (!ok(0)) { fait(R.termine(E)); continue; }
    const P = R.ciblesPouvoir(E, id), V = R.visables(E, id);
    if (R.aRelever(E, id).length && fait(R.releve(E, id))) continue;
    if (R.lampesProches(E, id).length && fait(R.allume(E, id))) continue;
    if (id === 'odalie' && P.cases.length && fait(R.pouvoir(E, id, P.cases[0]))) continue;
    if (id === 'aubeline' && P.cases.length) { const a = E.heros.filter((q) => R.debout(q) && P.cases.includes(q.c) && q.pv <= R.HEROS[q.id].pv - 3).sort((a, b) => a.pv - b.pv)[0]; if (a && fait(R.pouvoir(E, id, a.c))) continue; }
    if (h.pv <= 3 && h.sac.includes('bocal') && fait(R.objet(E, id, 'bocal', id))) continue;
    if (id === 'isaure' && V.length > 1 && P.cases.length && fait(R.pouvoir(E, id, P.cases[0]))) continue;
    if (id === 'fournaud' && P.cases.length && h.actions === 1 && E.ennemis.filter((e) => R.ecart(e.c, h.c) <= 3).length > 2 && E.suie < 15 && fait(R.pouvoir(E, id))) continue;
    if (V.length && fait(R.attaque(E, id, V.sort((a, b) => a.pv - b.pv)[0].n))) continue;
    if (R.cachesProches(E, id).length && fait(R.fouille(E, id))) continue;
    const L = R.LAMPES.map((l, i) => ({ c: l.c, i })).filter((l) => !E.lampes[l.i]), rang = E.heros.indexOf(h), T = E.heros.find((q) => q.terre && !q.sorti && R.ecart(q.c, h.c) < 7), A = R.atteignables(E, id);
    const but = T?.c ?? L.sort((a, b) => R.ecart(a.c, h.c) - R.ecart(b.c, h.c))[E.heros.length > 2 ? rang % Math.min(2, L.length) : 0]?.c ?? R.LAMPES[0].c, ds = R.voisines(but).filter(R.libreDecor).map((v) => R.marche(v)), d = (c: number) => Math.min(...ds.map((m) => m[c])), [c] = [...A.keys()].sort((a, b) => d(a) - d(b));
    if (c !== undefined && d(c) < d(h.c)) { fait(R.avance(E, id, c)); continue; } fait(R.termine(E));
  }
  assert(E.fin, 'partie sans fin'); return E;
}
// règles précises
{ const E = R.nouvelle('fixe', ['odalie', 'fournaud'], 7); assert.deepEqual([1, 0, -1].map((m) => R.chance(m)), [67, 50, 33]); const h = E.heros[0]; h.el = 'feu'; const e = { ...E.ennemis[0], t: 'cireux', armure: 3, res: [-50, 0, 0, 0], pv: 6 }; assert.equal(R.degats(h, e, 4, false), 1.5); assert.equal(R.degats(h, { ...e, armure: 2 }, 4, false), 3); assert.equal(R.degats(h, { ...e, armure: 0, res: [20, 0, 0, 0] }, 5, true), 8); assert(!R.voit(R.cl(1, 2), R.cl(1, 3)) && R.voit(R.cl(3, 1), R.cl(3, 4)) && R.voit(R.cl(3, 1), R.cl(6, 1))); assert.equal(R.lumiere(E, R.cl(2, 1)), -1); assert.equal(R.lumiere(E, R.cl(7, 7)), 1); }
if (process.argv[1]?.includes('horde-essai')) for (const n of [2, 3, 4]) for (const mode of ['fixe', 'des'] as const) { const T: Record<number, string[][]> = { 2: [['odalie', 'fournaud'], ['isaure', 'aubeline'], ['grimaud', 'ambroise']], 3: [['odalie', 'fournaud', 'aubeline'], ['isaure', 'grimaud', 'ambroise']], 4: [['odalie', 'fournaud', 'isaure', 'aubeline'], ['grimaud', 'ambroise', 'isaure', 'aubeline']] }; let g = 0; const r: number[] = [], S: Record<string, number> = {}; let tues = 0, conv = 0, br = 0, act = 0; for (let i = 0; i < N; i++) { const E = joue(mode, T[n][i % T[n].length], 1000 + i * 77); g += +(E.fin === 'gagne'); r.push(E.ronde); S[E.fin!] = (S[E.fin!] ?? 0) + 1; tues += E.compte.tues; conv += E.compte.convertis; br += E.compte.bruit; act += E.compte.actions; } r.sort((a, b) => a - b); console.log(n, mode, `${Math.round(100 * g / N)} %`, `rondes ${r[N * .1 | 0]}-${r[N >> 1]}-${r[N * .9 | 0]}`, JSON.stringify(S), `vaincus ${(tues / N).toFixed(1)} dés convertis ${(conv / N).toFixed(1)} actions ${(act / N).toFixed(0)}`); }
