// Parties en ligne : chaque geste envoyé comme donnée donne exactement le même état que joué sur place, et l'hôte refuse les gestes interdits. npx tsx tests/horde-ligne.test.ts
import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
import { arbitre, execute, type Ordre } from '../utils/horde/essai-mission/ordres.ts';
import { VOIES } from '../utils/horde/essai-mission/voies.ts';
const copie = <T>(x: T): T => JSON.parse(JSON.stringify(x));
// permissions et tours
{ const E = R.nouvelle('cour', ['odalie', 'fournaud'], 7); R.leveVoile(E); const qui: Record<string, string> = { odalie: 'a', fournaud: 'b' }, joue = (S: R.Etat, j: string, o: Ordre, h: string) => arbitre(S, o, h, (id) => qui[id] === j);
  const avant = JSON.stringify(E); assert.equal(joue(E, 'b', ['termine'], 'odalie'), null, 'le héros d’un autre'); assert.equal(arbitre(E, ['constructor'] as any, 'odalie', () => true), null, 'geste inconnu'); assert.equal(JSON.stringify(E), avant, 'un refus ne change rien');
  R.choisit(E, 'odalie'); const c = [...R.atteignables(E, 'odalie').keys()][0], A = joue(E, 'a', ['avance', c], 'odalie')!; assert.ok(A.E.heros[0].commence); assert.equal(A.E.heros[0].c, c);
  assert.equal(joue(A.E, 'b', ['termine'], 'fournaud'), null, 'un héros en plein tour garde la main'); const B = joue(A.E, 'a', ['termine'], 'odalie')!; assert.ok(joue(B.E, 'b', ['termine'], 'fournaud'), 'puis le suivant joue'); }
// même graine, mêmes gestes : hôte et jeu local finissent pareil
let gestes = 0, poids = 0;
for (let g = 1; g <= 20; g++) { const ids = ['odalie', 'fournaud', 'isaure', 'aubeline'].slice(0, 2 + (g % 3)); let L = R.nouvelle(g % 2 ? 'cour' : 'place', ids, g), H = copie(L); R.leveVoile(L); R.leveVoile(H); let s = g; const t = (n: number) => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) >>> 8) % n;
  for (let k = 0; k < 160 && !L.fin; k++) {
    R.installe(L); const h = L.heros.find((q) => q.id === L.actif && q.commence) ?? L.heros.filter((q) => !q.joue && R.debout(q))[t(L.heros.filter((q) => !q.joue && R.debout(q)).length)]; if (!L.jet) R.choisit(L, h.id);
    const v = R.visables(L, h.id), a = [...R.atteignables(L, h.id).keys()], choix = R.aChoisir(L)[0], o: Ordre = L.jet ? ['force', !!t(2)] : choix ? ['voie', choix.id, VOIES[choix.id][t(2)].id] : !R.peut(L, h.id) ? ['termine'] : R.lampesProches(L, h.id).length && t(2) ? ['allume'] : R.cachesProches(L, h.id).length && t(2) ? ['fouille'] : v.length && t(4) ? ['attaque', v[t(v.length)].n] : a.length ? ['avance', a[t(a.length)]] : ['termine'];
    const c = arbitre(H, o, h.id, () => true); assert.ok(c, `${g} ${o}`); R.installe(L); const F = execute(L, o); R.leveVoile(L, F); H = c.E; assert.deepEqual(copie(H), copie(L), `graine ${g}, geste ${k} ${o}`); assert.deepEqual(copie(c.F), copie(F)); gestes++; poids = Math.max(poids, JSON.stringify(c).length);
  } }
console.log(`en ligne : ${gestes} gestes identiques, message le plus lourd ${Math.round(poids / 1024)} Ko avant compression`);
// partage des héros selon les joueurs présents
import { equilibre, limite, prend, siens, type Partage } from '../utils/horde/partage.ts';
{ const H = ['odalie', 'fournaud', 'isaure', 'grimaud', 'aubeline', 'ambroise'], s: Partage = { joueurs: [{ id: 'a', la: true }], qui: {}, equipe: null }, compte = () => s.joueurs.map((j) => siens(s, j.id).length), arrive = (id: string) => { s.joueurs.push({ id, la: true }); equilibre(s); };
  assert.deepEqual(H.map((h) => prend(s, h, 'a')), [true, true, true, true, false, false]); arrive('b'); assert.deepEqual(compte(), [2, 0]); assert.deepEqual(Object.keys(s.qui), ['odalie', 'fournaud'], 'les premiers choisis restent');
  assert.ok(!prend(s, 'isaure', 'a')); assert.ok(!prend(s, 'odalie', 'b')); assert.ok(prend(s, 'isaure', 'b') && prend(s, 'grimaud', 'b')); arrive('c'); assert.deepEqual(compte().sort(), [0, 1, 2]); assert.ok(prend(s, 'ambroise', 'c')); assert.ok(!prend(s, 'aubeline', 'c'));
  arrive('d'); assert.equal(limite(s), 1); assert.deepEqual(compte(), [1, 1, 1, 0]); assert.ok(prend(s, 'aubeline', 'd')); arrive('e'); assert.ok(!prend(s, 'grimaud', 'e')); assert.deepEqual(compte(), [1, 1, 1, 1, 0]);
  s.joueurs[0].la = false; assert.ok(prend(s, 'grimaud', 'e'), 'la place d’un absent se reprend'); assert.equal(Object.keys(s.qui).length, 4);
  const t: Partage = { joueurs: [{ id: 'a', la: true }, { id: 'b', la: true }], qui: {}, equipe: ['odalie', 'fournaud'] }; assert.ok(prend(t, 'odalie', 'a') && !prend(t, 'fournaud', 'a') && !prend(t, 'isaure', 'b') && prend(t, 'fournaud', 'b')); console.log('partage des héros : ok'); }
