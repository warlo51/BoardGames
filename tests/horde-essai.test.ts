// Mission d'essai des Éteints : un robot joue sur le petit et le grand plateau. npx tsx tests/horde-essai.test.ts [parties]
import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
import { COMMUNS, estArme, PERSOS, RECETTES } from '../utils/horde/essai-mission/equipement.ts';
import { PLATEAUX, type NomPlateau } from '../utils/horde/essai-mission/plateaux.ts';
const N = +(process.argv[2] ?? 150);
const sain = (E: R.Etat) => { const c = [...E.heros.filter((h) => !h.sorti).map((h) => h.c), ...E.ennemis.map((e) => e.c)]; assert.equal(new Set(c).size, c.length, 'deux figurines sur une case'); for (const q of c) assert(R.libreDecor(q), 'figurine dans le décor'); for (const h of E.heros) assert(h.pv >= 0 && h.pv <= R.HEROS[h.id].pv && h.actions >= 0 && h.sac.length <= R.HEROS[h.id].sac && [...h.sac, ...h.perso].every((p) => p.usure <= 3) && h.perso.every((p) => PERSOS[p.id].heros === h.id) && h.sac.every((p) => p.id in COMMUNS) && h.perso.length <= 3 && R.enMain(h)); assert(E.ennemis.length <= R.MAX); for (const e of E.ennemis) assert(e.pv > 0 && e.res.every((r) => Math.abs(r) <= 50)); };
export const ROBOT = { cherche: true, equipe: true };
export function joue(mode: NomPlateau, ids: string[], graine: number, prepare?: (E: R.Etat) => void) {
  let E = R.nouvelle(mode, ids, graine), garde = 0; prepare?.(E); const fait = (F: R.Fait[]) => { sain(E); return F.length > 0 || !!E.jet; };
  while (!E.fin && garde++ < 4000) {
    if (E.jet) { fait(R.force(E, R.forcable(R.heros(E, E.jet.h)))); continue; }
    if (garde % 50 === 0) E = JSON.parse(JSON.stringify(E)); // la sauvegarde ne perd rien
    if (!E.actif) { assert(R.choisit(E, E.heros.find((h) => !h.joue && R.debout(h))!.id)); }
    const id = E.actif!, h = R.heros(E, id), ok = R.peut(E, id); if (!ok) { fait(R.termine(E)); continue; }
    const P = R.ciblesPouvoir(E, id), V = R.visables(E, id);
    if (R.aRelever(E, id).length && fait(R.releve(E, id))) continue;
    if (R.lampesProches(E, id).length) { if (fait(R.allume(E, id))) continue; if (h.commence) { fait(R.termine(E)); continue; } }
    if (id === 'odalie' && P.cases.length && fait(R.pouvoir(E, id, P.cases[0]))) continue;
    if (id === 'aubeline' && P.cases.length) { const a = E.heros.filter((q) => R.debout(q) && P.cases.includes(q.c) && q.pv <= R.HEROS[q.id].pv - 3).sort((a, b) => a.pv - b.pv)[0]; if (a && fait(R.pouvoir(E, id, a.c))) continue; }
    if (h.pv <= 3 && h.sac.some((p) => p.id === 'bocal-lueur') && fait(R.objet(E, id, h.sac.find((p) => p.id === 'bocal-lueur')!.n, id))) continue;
    if (ROBOT.equipe) {
      const note = (p: { id: string; rang: number; usure: number }) => (COMMUNS[p.id]?.deg ?? R.HEROS[id].deg) + p.rang + 0.5 * (COMMUNS[p.id]?.por ?? R.HEROS[id].por) - (COMMUNS[p.id]?.bruit ?? 1) - (p.usure > 2 ? 1 : 0), best = [...h.perso, ...h.sac].filter((p) => estArme(p.id)).sort((a, b) => note(b) - note(a))[0];
      if (best.n !== h.main && !h.change) { fait(R.tient(E, id, best.n)); if (h.main === best.n) continue; }
      const cire = h.sac.find((p) => p.id === 'pain-cire'); if (cire && R.enMain(h).usure >= 3 && fait(R.objet(E, id, cire.n))) continue; if (!V.length) { const q = R.combinaisons(h)[0]; if (q && fait(R.combine(E, id, q.fait))) continue; }
      const huile = h.sac.find((p) => p.id === 'fiole-huile'), e = huile && E.ennemis.filter((q) => R.casesHuile(E, id).includes(q.c) && q.pv <= 2)[0]; if (e && fait(R.objet(E, id, huile!.n, e.c))) continue;
    }
    if (id === 'isaure' && V.length > 1 && P.cases.length && fait(R.pouvoir(E, id, P.cases[0]))) continue;
    if (id === 'fournaud' && P.cases.length && h.actions === 1 && E.ennemis.filter((e) => R.ecart(e.c, h.c) <= 3).length > 2 && E.suie < 15 && fait(R.pouvoir(E, id))) continue;
    if (V.length && fait(R.attaque(E, id, V.sort((a, b) => a.pv - b.pv)[0].n))) continue;
    if (R.cachesProches(E, id).some((i) => !E.caches[i].vu) && fait(R.fouille(E, id))) continue;
    const L = R.LAMPES.map((l, i) => ({ c: l.c, i })).filter((l) => !E.lampes[l.i] && R.allumees(E) < R.P.but), rang = E.heros.indexOf(h), T = E.heros.find((q) => q.terre && !q.sorti && R.ecart(q.c, h.c) < 7), A = R.atteignables(E, id);
    const K = ROBOT.cherche && h.sac.length < 3 ? R.CACHES.map((c, i) => ({ c, i })).filter((q) => !E.caches[q.i].vu && R.ecart(q.c, h.c) <= 5).sort((a, b) => R.ecart(a.c, h.c) - R.ecart(b.c, h.c))[0] : undefined;
    const but = T?.c ?? K?.c ?? L.sort((a, b) => R.ecart(a.c, h.c) - R.ecart(b.c, h.c))[E.heros.length > 2 ? rang % Math.min(E.plateau === 'place' && E.heros.length > 3 ? 2 : 2, L.length) : 0]?.c ?? R.LAMPES[0].c, ds = R.voisines(but).filter(R.libreDecor).map((v) => R.marche(v)), d = (c: number) => Math.min(...ds.map((m) => m[c])), [c] = [...A.keys()].sort((a, b) => d(a) - d(b));
    if (c !== undefined && d(c) < d(h.c)) { fait(R.avance(E, id, c)); continue; } fait(R.termine(E));
  }
  assert(E.fin, 'partie sans fin'); return E;
}
// règles précises
{ const E = R.nouvelle('cour', ['odalie', 'fournaud'], 7); assert.deepEqual([1, 0, -1].map((m) => R.chance(m)), [67, 50, 33]); const h = E.heros[0]; R.enMain(h).el = 'feu'; const e = { ...E.ennemis[0], t: 'cireux', armure: 3, res: [-50, 0, 0, 0], pv: 6 }; assert.equal(R.degats(h, e, 4, false), 1.5); assert.equal(R.degats(h, { ...e, armure: 2 }, 4, false), 3); assert.equal(R.degats(h, { ...e, armure: 0, res: [20, 0, 0, 0] }, 5, true), 8); assert(!R.voit(R.cl(1, 2), R.cl(1, 3)) && R.voit(R.cl(3, 1), R.cl(3, 4)) && R.voit(R.cl(3, 1), R.cl(6, 1))); assert.equal(R.lumiere(E, R.cl(2, 1)), -1); assert.equal(R.lumiere(E, R.cl(7, 7)), 1); }
if (process.argv[1]?.includes('horde-essai.test')) for (const n of [2, 3, 4]) for (const mode of ['cour', 'place'] as const) { const T: Record<number, string[][]> = { 2: [['odalie', 'fournaud'], ['isaure', 'aubeline'], ['grimaud', 'ambroise']], 3: [['odalie', 'fournaud', 'aubeline'], ['isaure', 'grimaud', 'ambroise']], 4: [['odalie', 'fournaud', 'isaure', 'aubeline'], ['grimaud', 'ambroise', 'isaure', 'aubeline']] }; let g = 0; const r: number[] = [], S: Record<string, number> = {}; let tues = 0, br = 0, act = 0; for (let i = 0; i < N; i++) { const E = joue(mode, T[n][i % T[n].length], 1000 + i * 77); g += +(E.fin === 'gagne'); r.push(E.ronde); S[E.fin!] = (S[E.fin!] ?? 0) + 1; tues += E.compte.tues; br += E.compte.bruit; act += E.compte.actions; } r.sort((a, b) => a - b); console.log(n, mode, `${Math.round(100 * g / N)} %`, `rondes ${r[N * .1 | 0]}-${r[N >> 1]}-${r[N * .9 | 0]}`, JSON.stringify(S), `vaincus ${(tues / N).toFixed(1)} actions ${(act / N).toFixed(0)}`); }
// chaque plateau tient debout : tout est accessible, et le décor posé correspond aux cases
for (const nom of Object.keys(PLATEAUX) as NomPlateau[]) {
  R.charge(nom); const d = R.marche(R.cl(...R.P.places[0])), joint = (c: number) => R.voisines(c).some((v) => d[v] < 999); for (const [x, z] of [...R.P.places, ...R.P.nids]) assert(R.libreDecor(R.cl(x, z)) && d[R.cl(x, z)] < 999, `${nom} : départ bouché ${x},${z}`);
  for (const c of [...R.LAMPES.map((l) => l.c), ...R.CHEMINEES, ...R.CACHES]) assert(joint(c), `${nom} : ${R.X(c)},${R.Z(c)} hors d'atteinte`); for (const b of R.BOUCHES) assert(d[b.c] < 999, `${nom} : entrée bouchée`);
  for (let c = 0; c < R.L * R.H; c++) assert(!R.libreDecor(c) || d[c] < 999, `${nom} : case isolée ${R.X(c)},${R.Z(c)}`);
}
// lampe cassée : deux actions et 1 bruit, et Odalie ne la rallume pas de loin
{ const E = R.nouvelle('place', ['odalie', 'fournaud'], 3); E.ennemis = []; const h = E.heros[0], i = 4, c = R.voisines(R.LAMPES[i].c).find(R.libreDecor)!; h.c = c; E.actif = 'odalie'; assert(!R.ciblesPouvoir(E, 'odalie').cases.includes(R.LAMPES[i].c)); assert(R.allume(E, 'odalie').length && E.lampes[i] && !E.cassees[i] && h.actions === 1 && h.bruit === 1); }
// un Conduit sans héros à portée casse la lampe allumée voisine
{ const E = R.nouvelle('place', ['odalie', 'fournaud'], 3), c = R.voisines(R.LAMPES[0].c).filter(R.libreDecor); E.heros[0].c = R.cl(9, 6); E.heros[1].c = R.cl(9, 7); E.ennemis = [{ ...E.ennemis[0], t: 'conduit', pv: 10, repondu: false, c: c.find((k) => R.Z(k) < 13) ?? c[0] }]; E.heros[1].joue = true; E.vague = null; const s = E.suie; E.actif = 'odalie'; E.ennemis[0].c = c[0]; R.termine(E); const pres = R.voisines(E.ennemis[0]?.c ?? 0).includes(R.LAMPES[0].c); assert.equal(E.cassees[0], pres); if (pres) assert(!E.lampes[0] && E.suie === s + 2); }
// la prévision de bruit annonce exactement ceux qui répondent
{ let vus = 0; for (let g = 0; g < 40; g++) { const E = R.nouvelle('place', ['fournaud', 'isaure'], g); E.actif = 'isaure'; E.ennemis[0].c = R.cl(12, 15); const V = R.visables(E, 'isaure'); if (!V.length) continue; vus++; R.attaque(E, 'isaure', V[0].n); if (E.jet) R.force(E, false); const h = R.heros(E, 'isaure'), qui = R.entendent(E, h.c, h.bruit).map((e) => e.n); R.termine(E); if (!E.fin) assert.deepEqual(E.ennemis.filter((e) => e.repondu).map((e) => e.n).sort(), qui.sort()); } assert(vus > 3); }
// ---------- équipement ----------
/** Une partie prête à l'essai : deux héros côte à côte dans la cour, un Éteint juste devant le premier. */
const banc = (id: string, t = 'mouche') => { const E = R.nouvelle('cour', [id, id === 'fournaud' ? 'odalie' : 'fournaud'], 5), h = E.heros[0]; E.vague = null; h.c = R.cl(7, 7); E.heros[1].c = R.cl(6, 7); E.ennemis = [{ n: 900, t, c: R.cl(8, 7), pv: 99, armure: R.ENNEMIS[t].armure, res: [0, 0, 0, 0], repondu: false, par: [] }]; E.actif = id; return { E, h, e: E.ennemis[0] }; };
let num = 5000; const met = (h: R.Heros, id: string, rang: 0 | 1 | 2 | 3 = 0) => { const p = { n: num++, id, el: 'neutre' as const, rang, usure: 0, ...(id === 'plastron-casseroles' ? { reste: 4 } : {}) }; if (id in PERSOS) { h.perso = h.perso.filter((q) => q.id !== id || q.n === h.main); const a = h.perso.find((q) => q.id === id); if (a) { a.rang = rang; h.main = a.n; return a; } h.perso.push(p); } else h.sac.push(p); if (estArme(id)) h.main = p.n; return p; };
const touche = (E: R.Etat, id: string, n: number) => { for (let g = 0; g < 200; g++) { const C = JSON.parse(JSON.stringify(E)) as R.Etat; C.hasard = g * 7919; const F = R.attaque(C, id, n); if (F.some((f) => f.t === 'jet' && f.touche && f.e === n)) { Object.assign(E, C); return F; } } throw Error('aucune touche'); };
// les six combinaisons, et rien d'autre
for (const [a, b, fait] of RECETTES) { const { E, h } = banc('odalie'); met(h, a); met(h, b); assert.equal(R.combinaisons(h).length, 1); assert(R.combine(E, 'odalie', fait).length && h.sac.length === 1 && h.sac[0].id === fait && h.actions === 2); assert(!R.combine(E, 'odalie', fait).length); if (estArme(fait)) assert.equal(R.enMain(h).id, fait); }
// sac plein : ce qui ne rentre pas reste sur place, et la seconde fouille ne donne plus d'objet personnel
{ const { E, h } = banc('grimaud'); h.c = R.voisines(R.CACHES[3]).find(R.libreDecor)!; met(h, 'pain-cire'); const s = E.suie, F = R.fouille(E, 'grimaud'), f = F.find((q) => q.t === 'trouve'); assert(f?.t === 'trouve' && f.pieces.length === 1 && f.reste >= 1 && h.sac.length === 2 && E.suie === s - 1); assert(!R.fouille(E, 'grimaud').length); R.laisse(E, 'grimaud', h.sac[0].n); const n = E.caches[3].p.length; assert(R.fouille(E, 'grimaud').length && E.caches[3].p.length === n - 1 && E.suie === s - 1); }
// un objet personnel ne sort que pour son héros, jamais en double, et les taux sont ceux annoncés
{ const r = [0, 0, 0, 0]; let tot = 0; for (let g = 0; g < 4000; g++) { const { E, h } = banc('isaure'); E.hasard = g * 104729; const p = R.butin(E, h, [])!; assert.equal(PERSOS[p.id].heros, 'isaure'); r[p.rang]++; tot++; } assert(Math.abs(r[1] / tot - 0.6) < 0.03 && Math.abs(r[2] / tot - 0.32) < 0.03 && Math.abs(r[3] / tot - 0.08) < 0.02, String(r)); const { E, h } = banc('isaure'); for (const id of Object.keys(PERSOS).filter((k) => PERSOS[k].heros === 'isaure')) met(h, id, 3); const l: any[] = []; assert(R.butin(E, h, l) === null && l[0].id === 'bocal-lueur'); }
// donner est réservé au butin commun, changer d'arme une fois par tour
{ const { E, h } = banc('odalie'); const p = met(h, 'masse-pave'), f = met(h, 'fouet-meches', 1); assert(!R.donne(E, 'odalie', f.n, 'fournaud').length); assert(R.tient(E, 'odalie', p.n).length && !R.tient(E, 'odalie', f.n).length); assert.equal(R.arme(h).deg, 6); assert(R.donne(E, 'odalie', p.n, 'fournaud').length && E.heros[1].sac.length === 1 && R.enMain(h).id === 'perche' && h.actions === 3); }
// effets : pousser, attirer, fondre, marquer, brûler, protéger
{ const a = banc('fournaud'); met(a.h, 'pelle', 1); touche(a.E, 'fournaud', 900); assert.equal(a.E.ennemis[0].c, R.cl(9, 7)); assert.equal(R.arme(a.E.heros[0]).deg, 6); }
{ const a = banc('odalie'); a.e.c = R.cl(9, 7); met(a.h, 'fouet-meches', 2); R.inverse(a.E, 'odalie'); touche(a.E, 'odalie', 900); assert.equal(R.X(a.E.ennemis[0].c), 10); }
{ const a = banc('fournaud', 'cireux'); met(a.h, 'tisonnier-crochets', 2); const F = touche(a.E, 'fournaud', 900), j = F.find((f) => f.t === 'jet'); assert(j?.t === 'jet' && j.degats === (j.crit ? 12 : 5) && a.E.ennemis[0].armure === 2); }
{ const a = banc('odalie', 'cireux'); met(a.h, 'lame-feu'); touche(a.E, 'odalie', 900); assert.equal(a.E.ennemis[0].armure, 0); }
{ const a = banc('odalie'); met(a.h, 'souffle-brasier'); a.E.ennemis.push({ ...a.e, n: 901, c: R.cl(9, 7), par: [] }, { ...a.e, n: 902, c: R.cl(7, 8), par: [] }); assert.deepEqual(R.enLigne(a.E, 'odalie', a.e).map((e) => e.n), [901]); }
{ const a = banc('odalie'), p = met(a.h, 'fiole-huile'); a.e.pv = 2; const F = R.objet(a.E, 'odalie', p.n, a.e.c); assert(F.some((f) => f.t === 'brule' && f.mort) && !a.E.ennemis.length && a.E.feux.length === 1 && !R.atteignables(a.E, 'odalie').has(R.cl(8, 7))); }
{ const a = banc('odalie'); met(a.h, 'plastron-casseroles'); a.E.heros[1].c = R.cl(0, 8); a.E.lampes[0] = false; let pare = false; for (let g = 0; g < 60 && !pare; g++) { const C = JSON.parse(JSON.stringify(a.E)) as R.Etat; C.hasard = g * 31337; C.heros[1].joue = true; const F = R.termine(C); if (F.some((f) => f.t === 'protege')) { pare = true; assert.equal(C.heros[0].pv, 9); } } assert(pare); }
{ const a = banc('aubeline'); met(a.h, 'voilette-cire', 1); const p = met(a.h, 'boite-grelots'), q = met(a.h, 'boite-grelots'); R.objet(a.E, 'aubeline', p.n, R.cl(7, 8)); assert(!R.essaimPerdu(a.E, a.h)); R.objet(a.E, 'aubeline', q.n, R.cl(7, 8)); assert(R.essaimPerdu(a.E, a.h)); }
{ const a = banc('grimaud'); met(a.h, 'herisson', 1); touche(a.E, 'grimaud', 900); const l = R.pasLibres(a.E, 'grimaud'), ac = a.E.heros[0].actions; assert(l.length && !l.includes(R.cl(8, 7)) && R.recule(a.E, 'grimaud', l[0]).length && a.E.heros[0].actions === ac && !R.pasLibres(a.E, 'grimaud').length); }
{ const a = banc('isaure'); met(a.h, 'coupe-verre', 1); touche(a.E, 'isaure', 900); assert.equal(a.E.ennemis[0].marque!.n, 1); }
{ const a = banc('odalie'); a.h.c = R.cl(1, 1); assert.equal(R.lumiere(a.E, R.cl(1, 1)), -1); met(a.h, 'lanterne-poing'); assert.equal(R.lumiere(a.E, R.cl(1, 1)), 1); }
// chaque arme et chaque rang jouent des parties entières sans casser l'état
{ const l = [...Object.keys(PERSOS), ...Object.keys(COMMUNS)]; for (const id of l) for (const rang of [1, 3] as const) { const qui = PERSOS[id]?.heros ?? 'odalie', eq = [...new Set([qui, 'fournaud', 'aubeline'])], O = R.nouvelle; joue('cour', eq, 77 + rang, (E) => { met(R.heros(E, qui), id, id in PERSOS ? rang : 0); }); void O; } }
console.log('équipement : tout est vérifié');
