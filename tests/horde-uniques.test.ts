// Les vingt-quatre cartes à usage unique : effet, cible, coût, pochette, butin.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as R from '../utils/horde/essai-mission/regles.ts';
import { COMMUNS, imageDe } from '../utils/horde/essai-mission/equipement.ts';
import { estUnique, POCHE, UNIQUES } from '../utils/horde/essai-mission/uniques.ts';
const ids = Object.keys(UNIQUES); assert.equal(ids.length, 24);
for (const id of ids) { assert.equal(COMMUNS[id].nom, UNIQUES[id].nom); for (const f of [`public/horde/eteints/${imageDe(id)}.webp`, `public/horde/eteints/${imageDe(id)}-mini.webp`, `public/horde/3d/decor/unique-${id}.glb`]) assert(existsSync(f), f); }

/** Une partie vide d'Éteints, le premier héros en jeu avec cette carte. */
function table(id: string, ennemis: [string, number][] = []) {
  const E = R.nouvelle('place', ['odalie', 'fournaud'], 7); E.ennemis = []; R.choisit(E, 'odalie'); const h = R.heros(E, 'odalie'), b = R.heros(E, 'fournaud'), n = E.pieces++; h.sac.push({ n, id, el: 'neutre', rang: 0, usure: 0 });
  const autour = Array.from({ length: R.L * R.H }, (_, c) => c).filter((c) => R.libre(E, c) && !R.NIVEAU[c] && R.voit(h.c, c)).sort((x, y) => R.ecart(x, h.c) - R.ecart(y, h.c));
  const a = (d: number) => autour.find((c) => R.ecart(c, h.c) === d && R.libre(E, c))!; for (const [t, d] of ennemis) R.pose(E, t, a(d), []); for (const e of E.ennemis) e.res = [0, 0, 0, 0];
  return { E, h, b, a, e: E.ennemis, joue: (c?: number) => { const avant = h.actions, F = R.objet(E, h.id, n, c); return { F, cout: avant - h.actions, reste: h.sac.some((p) => p.n === n) }; } };
}
const joueeOk = (r: { F: R.Fait[]; cout: number; reste: boolean }, id: string, cout = UNIQUES[id].libre ? 0 : 1) => { assert.equal(r.F[0]?.t, 'unique', id); assert.equal(r.cout, cout, `${id} : coût`); assert(!r.reste, `${id} : disparaît`); };
const essais: Record<string, () => void> = {
  'grenade-braise'() { const t = table('grenade-braise', [['cireux', 3]]), [e] = t.e, pv = e.pv; assert.equal(R.objet(t.E, 'odalie', t.h.sac.at(-1)!.n, t.a(9)).length, 0, 'trop loin'); joueeOk(t.joue(e.c), 'grenade-braise'); assert(Math.abs(pv - e.pv - 3) < 0.01, 'l’armure ne compte pas'); assert.equal(t.h.pv, R.pvMax(t.h)); },
  'ampoule-crue'() { const t = table('ampoule-crue', [['cireux', 3]]), [e] = t.e, c = e.c, pv = e.pv; joueeOk(t.joue(c), 'ampoule-crue'); assert(pv > e.pv && e.c !== c); },
  'bourrasque-bouteille'() { const t = table('bourrasque-bouteille', [['mouche', 1], ['mouche', 1], ['mouche', 2]]), loin = () => t.e.reduce((s, e) => s + R.ecart(e.c, t.h.c), 0), avant = loin(); joueeOk(t.joue(), 'bourrasque-bouteille'); assert(loin() > avant); },
  'graine-roc'() { const t = table('graine-roc', [['cireux', 3]]), [e] = t.e, c = e.c; joueeOk(t.joue(c), 'graine-roc'); assert(!t.e.includes(e) || e.lent); },
  'clous-toiture'() { const t = table('clous-toiture', [['mouche', 4]]), [e] = t.e; joueeOk(t.joue(t.a(1)), 'clous-toiture'); assert.equal(t.E.pieges!.length, 1); e.c = R.voisines(t.E.pieges![0].c).find((c) => R.libre(t.E, c))!; const F: R.Fait[] = []; e.pv = 9; R.bouge(t.E, e, t.E.pieges![0].c, 3, 0, F); assert.equal(e.pv, 6); assert.equal(t.E.pieges!.length, 0); },
  'petard-foire'() { const t = table('petard-foire', [['mouche', 3]]), [e] = t.e; joueeOk(t.joue(e.c), 'petard-foire'); assert(e.sonne); assert.equal(R.intentions(t.E).get(e.n)!.quoi, 'sonne'); const c = e.c; R.termine(t.E); assert.equal(e.c, c); },
  'tisane-tilleul'() { const t = table('tisane-tilleul'); assert.equal(t.joue(t.h.c).F.length, 0, 'personne à soigner'); t.h.pv = 1; joueeOk(t.joue(t.h.c), 'tisane-tilleul'); assert.equal(t.h.pv, Math.min(7, R.pvMax(t.h))); },
  'pansement-toile'() { const t = table('pansement-toile'); t.h.pv = 1; t.h.fele = true; t.h.englue = 1; joueeOk(t.joue(t.h.c), 'pansement-toile'); assert(t.h.pv === 3 && !t.h.fele && !t.h.englue); },
  'etincelle-coeur'() { const t = table('etincelle-coeur'); t.b.pv = 0; t.b.terre = 2; t.b.c = t.a(2); joueeOk(t.joue(t.b.c), 'etincelle-coeur'); assert(!t.b.terre && t.b.pv === 5); },
  'pain-epices'() { const t = table('pain-epices'); t.h.pv = t.b.pv = 2; t.b.c = t.a(2); joueeOk(t.joue(), 'pain-epices'); assert(t.h.pv === 4 && t.b.pv === 4); },
  'craie-veilleur'() { const t = table('craie-veilleur', [['mouche', 5]]), [e] = t.e, c = t.a(1); joueeOk(t.joue(c), 'craie-veilleur'); e.c = R.voisines(c).find((k) => R.libre(t.E, k))!; R.bouge(t.E, e, c, 5, 0, []); assert.notEqual(e.c, c); },
  'parapluie-fer'() { const t = table('parapluie-fer', [['mouche', 1]]); joueeOk(t.joue(), 'parapluie-fer'); assert(t.h.parade); const pv = t.h.pv; for (let i = 0; i < 40 && t.h.parade; i++) R.agit(t.E, t.e[0], null, []); assert(!t.h.parade && t.h.pv === pv); },
  'flacon-brume'() { const t = table('flacon-brume', [['mouche', 1]]); t.b.terre = 3; joueeOk(t.joue(), 'flacon-brume'); const F: R.Fait[] = []; R.agit(t.E, t.e[0], null, F); assert(!F.some((f) => f.t === 'coup')); },
  'ressorts-galoche'() { const t = table('ressorts-galoche'), c = t.a(5); joueeOk(t.joue(c), 'ressorts-galoche'); assert.equal(t.h.c, c); },
  'cafe-nuit'() { const u = table('cafe-nuit'), n = R.restantes(u.E, u.h); u.joue(); assert.equal(R.restantes(u.E, u.h), n + 1, 'joué en premier geste'); const t = table('cafe-nuit'); t.h.commence = true; t.h.actions = 0; joueeOk(t.joue(), 'cafe-nuit', -1); assert(R.peut(t.E, 'odalie')); },
  'sifflet-rappel'() { const t = table('sifflet-rappel'), [x, y] = [t.h.c, t.b.c]; joueeOk(t.joue(y), 'sifflet-rappel'); assert(t.h.c === y && t.b.c === x); },
  'passe-partout'() { const t = table('passe-partout'); assert.equal(t.joue().F.length, 0, 'aucune cachette'); t.h.c = R.voisines(R.CACHES[0]).find(R.libreDecor)!; const r = t.joue(); joueeOk(r, 'passe-partout'); assert(r.F.some((f) => f.t === 'trouve') && t.E.caches[0].vu); },
  'fusee-detresse'() { const t = table('fusee-detresse'); R.leveVoile(t.E); const vu = () => [...t.E.explore!].filter((c) => c === '1').length, avant = vu(), c = R.ciblesUnique(t.E, 'odalie', 'fusee-detresse').cases.find((k) => t.E.explore![k] === '0')!; joueeOk(t.joue(c), 'fusee-detresse'); assert(vu() > avant && t.E.lueurs.includes(c)); },
  'meche-eternelle'() { const t = table('meche-eternelle'); const i = t.E.lampes.findIndex((a) => !a); t.E.cassees[i] = true; joueeOk(t.joue(R.LAMPES[i].c), 'meche-eternelle'); assert(t.E.lampes[i] && !t.E.cassees[i]); },
  'eponge-suie'() { const t = table('eponge-suie'); t.E.suie = 5; joueeOk(t.joue(), 'eponge-suie'); assert.equal(t.E.suie, 3); },
  'plume-muette'() { const t = table('plume-muette'); t.h.bruit = 2; joueeOk(t.joue(), 'plume-muette'); assert(!t.h.bruit && !R.bruitPrevu(t.h, 3)); R.termine(t.E); assert(!t.h.muet); },
  'sablier-fele'() { const t = table('sablier-fele'); t.E.vague = { id: Object.keys(R.VAGUES)[0], quand: 2, liste: [] } as unknown as R.Vague; joueeOk(t.joue(), 'sablier-fele'); assert.equal(t.E.vague!.quand, 3); },
  'fragment-aube'() { const t = table('fragment-aube', [['mouche', 1], ['cireux', 2]]), xp = t.h.xp; joueeOk(t.joue(), 'fragment-aube'); assert(!t.E.ennemis.some((e) => e.t === 'mouche') && t.h.xp > xp); },
  'cloche-minuit'() { const t = table('cloche-minuit', [['mouche', 2], ['mouche', 4]]); joueeOk(t.joue(), 'cloche-minuit'); assert(t.E.ennemis.every((e) => e.sonne)); },
};
assert.deepEqual(Object.keys(essais).sort(), [...ids].sort());
for (const id of ids) try { essais[id](); } catch (e) { console.error(id); throw e; }

// la pochette : trois cartes au plus, à part du sac ; le surplus reste dans la cachette
{ const t = table('cafe-nuit'), q = t.E.caches[0]; assert.equal(R.auSac(t.h), R.auSac({ ...t.h, sac: t.h.sac.filter((p) => !estUnique(p.id)) })); t.h.c = R.voisines(R.CACHES[0]).find(R.libreDecor)!; q.p = ids.slice(0, 4).map((id, i) => ({ n: 900 + i, id, el: 'neutre' as const, rang: 0, usure: 0 })); R.fouille(t.E, 'odalie'); assert.equal(R.poche(t.h), POCHE); assert.equal(q.p.length, 4 - (POCHE - 1)); }
// le butin : une carte par cachette, et le reste du hasard ne change pas
{ const avec = R.nouvelle('place', ['odalie', 'fournaud'], 42); R.REGLES.uniques = 0; const sans = R.nouvelle('place', ['odalie', 'fournaud'], 42); R.REGLES.uniques = 100; assert(avec.caches.every((q) => q.p.filter((p) => estUnique(p.id)).length === 1)); assert.deepEqual(avec.ennemis, sans.ennemis); assert.deepEqual(avec.caches.map((q) => q.p.filter((p) => !estUnique(p.id)).map((p) => p.id)), sans.caches.map((q) => q.p.map((p) => p.id))); assert.equal(avec.hasard, sans.hasard); }
console.log('cartes à usage unique : 24 effets vérifiés');
