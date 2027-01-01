// La campagne entière jouée par le robot : sauvegarde, niveaux, sac, blessures, éclats, retour après une défaite. npx tsx tests/horde-campagne.test.ts [campagnes]
import assert from 'node:assert/strict';
import * as C from '../utils/horde/essai-mission/campagne.ts';
import * as R from '../utils/horde/essai-mission/regles.ts';
import { MISSIONS } from '../utils/horde/essai-mission/missions.ts';
const { HEROS } = R;
import { PALIERS, VOIES } from '../utils/horde/essai-mission/voies.ts';
import { finit } from './horde-robot.ts';
const N = +(process.argv[2] ?? 2), EQ = [['odalie', 'fournaud'], ['isaure', 'grimaud', 'aubeline'], ['odalie', 'fournaud', 'ambroise', 'aubeline']], T: Record<string, { j: number; g: number; r: number }> = {};
for (let k = 0; k < N; k++) for (const eq of EQ) {
  let c = C.nouvelleCampagne(eq, 'nuit'), essais = 0;
  while (!C.finie(c) && essais++ < 40) {
    const id = c.etape, E = C.depart(c, id, 1000 * k + essais * 37 + eq.length);
    for (const h of E.heros) { assert.equal(h.pv, C.pvDepart(c, h.id)); assert.equal(h.xp, c.heros[h.id].xp); assert(R.enMain(h)); assert(R.reste(h) >= 0, 'sac trop plein'); }
    c.partie = { E, s: 0 }; c = C.relit(JSON.stringify(c))!; assert(c?.partie, 'la sauvegarde rend la partie'); const avant = JSON.stringify(c.heros), F = finit(c.partie.E), B = C.bilan(c, F, 60), t = (T[`${id} ${eq.length}`] ??= { j: 0, g: 0, r: 0 }); t.j++; t.g += +B.gagne; t.r += F.ronde;
    assert.equal(c.etape, B.gagne ? id + 1 : id); if (!B.gagne) for (const q of eq) assert.equal(JSON.stringify(c.heros[q].sac), JSON.stringify(JSON.parse(avant)[q].sac));
    for (const [q, f] of Object.entries(c.heros)) { if (C.eclatsAChoisir(f)) { const e = Object.keys(C.ECLATS).find((x) => C.prendEclat(c, q, x)); assert(e); } if (f.blessure && !c.soin) C.soigneAuRefuge(c, q); C.changeVoie(c, q, VOIES[q][k % 2].id); } c = C.relit(JSON.stringify(c))!; assert(c);
  }
  if (process.argv[2]) console.log(eq.length, 'héros', C.finie(c) ? 'campagne finie' : 'bloquée à ' + c.etape, 'en', essais - +!C.finie(c), 'parties', JSON.stringify(Object.fromEntries(eq.map((q) => [q, c.heros[q].xp]))), Object.values(c.heros).map((f) => f.eclats.length).join(''));
}
if (process.argv[2]) for (const m of MISSIONS) console.log('mission', m.id, EQ.map((e) => { const t = T[`${m.id} ${e.length}`]; return t ? `${e.length} héros : ${t.g}/${t.j} en ${(t.r / t.j).toFixed(1)} rondes` : ''; }).join(' | '));
// une sauvegarde abîmée ne casse rien
for (const t of [null, '', '{', '{"v":2}', '{"v":1,"etape":3}', JSON.stringify({ ...C.nouvelleCampagne(['odalie', 'fournaud'], 'nuit'), equipe: ['odalie'] })]) assert.equal(C.relit(t), null);
console.log('campagne : tout est vérifié');
// l'ancienne échelle d'expérience : même niveau, même nombre d'éclats, jamais converti deux fois ; une mission perdue garde l'expérience
{
  const A = [0, 7, 8, 21, 22, 41, 42, 54, 66, 110], ids = Object.keys(HEROS), niv = (xp: number, V: number[]) => V.filter((p) => xp >= p).length;
  for (const xp of A) { const c = C.nouvelleCampagne(ids.slice(0, 2), 'nuit'); delete c.echelle; c.heros[ids[0]].xp = xp; const r = C.relit(JSON.stringify(c))!, f = r.heros[ids[0]]; assert.equal(niv(f.xp, PALIERS), niv(xp, [0, 8, 22, 42])); assert.equal(C.eclatsAChoisir(f), Math.min(5, Math.max(0, Math.floor((xp - 42) / 12)))); assert.equal(C.relit(JSON.stringify(r))!.heros[ids[0]].xp, f.xp); }
  const c = C.nouvelleCampagne(ids.slice(0, 2), 'nuit'), E = C.depart(c, 1, 5); E.heros[0].xp = 130; E.fin = 'suie' as never; C.bilan(c, E, 0); assert.equal(c.heros[ids[0]].xp, 130);
}
