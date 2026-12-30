// node tests/horde.test.ts  (Node 24) : vérifie le plan, puis fait jouer un robot pour mesurer la difficulté.
import assert from 'node:assert/strict';
import * as R from '../utils/horde/regles.ts';

function plan(cibles: R.Case[], e?: R.Etat) {
  const d = new Map<number, number>(cibles.map((c) => [c.y * R.L + c.x, 0]));
  let bord = cibles;
  while (bord.length) { const s: R.Case[] = []; for (const c of bord) for (const n of R.voisines(c)) { const k = n.y * R.L + n.x; if (d.has(k) || R.solide(n.x, n.y) || e?.zombies.some((b) => b.x === n.x && b.y === n.y)) continue; d.set(k, d.get(c.y * R.L + c.x)! + 1); s.push(n); } bord = s; }
  return (c: R.Case) => d.get(c.y * R.L + c.x) ?? 999;
}
// 1. tout est accessible
const depuis = plan([{ x: 9, y: 8 }]);
for (let y = 0; y < R.H; y++) for (let x = 0; x < R.L; x++) if (!R.solide(x, y)) assert(depuis({ x, y }) < 999, `case isolée ${x},${y}`);
for (const c of [...R.CAISSES, R.TRANSFO]) assert(R.voisines(c).some((n) => !R.solide(n.x, n.y)), `inaccessible ${c.x},${c.y}`);
for (const c of [...R.LAMPES, ...R.BOUCHES, ...R.ARRET]) assert(!R.solide(c.x, c.y));
assert(R.voit({ x: 5, y: 3 }, { x: 9, y: 3 }) && !R.voit({ x: 1, y: 3 }, { x: 1, y: 1 }));

// 2. un robot raisonnable
// maladresse : part des dés gâchés, pour approcher de vrais joueurs
function jouer(e: R.Etat, maladresse = 0) {
  let g0 = e.graine >>> 0; const alea = () => (g0 = (g0 * 1103515245 + 12345) % 2147483648) / 2147483648;
  while (e.phase !== 'fin' && e.tour < 60) {
    R.lancer(e);
    for (const h of e.heros) for (let garde = 0; garde < 12 && h.des.length && R.actif(h) && e.phase === 'jouer'; garde++) {
      if (alea() < maladresse) { h.des.pop(); continue; }
      assert(h.des.every((d) => d >= 1 && d <= 6));
      if (h.trouvee) { const g = R.ARMES[h.trouvee.base].genre, a = h.armes[g]; R.prendreArme(e, h, !a || R.bonusArme(h.trouvee) > R.bonusArme(a)); assert(!h.trouvee); }
      if (h.choix) { R.choisirTalent(e, h, R.HEROS[h.id].talents[e.graine & 1]); assert(h.talent && !h.choix); }
      const viser = R.ciblesEclat(e, h); if (viser.length >= (h.id === 'marcel' ? 1 : 3) && R.eclat(e, h, [], [...viser].sort((a, b) => R.resistance(e, b) - R.resistance(e, a))[0])) continue;
      if (R.mage(h.id) && h.charge < 2 && R.eclat(e, h)) continue;
      if (h.id === 'soline' && (R.ciblesSort(e, h, 'aurore').length > 1 && R.lancerSort(e, h, 'aurore') || h.des.length && R.ciblesSort(e, h, 'trait').some((b) => R.lancerSort(e, h, 'trait', [], b)))) continue;
      if (h.id === 'anselme' && (R.ciblesSort(e, h, 'glas').length > 3 && R.lancerSort(e, h, 'glas') || R.ciblesSort(e, h, 'emprise').some((b) => R.lancerSort(e, h, 'emprise', [], b)))) continue;
      if (h.pv <= 2 && R.utiliser(e, h, 'trousse')) continue;
      if (R.utiliser(e, h, 'cafe')) continue;
      const g = R.gestes(e, h).find((x) => x.genre !== 'allumer' && R.agir(e, h, x));
      if (g) continue;
      const proche = e.zombies.filter((b) => R.touche(h, b)).sort((a, b) => R.resistance(e, a) - R.resistance(e, b)).find((b) => R.frapper(e, h, b));
      if (proche) continue;
      const ptd = e.zombies.find((b) => e.zombies.filter((c) => Math.hypot(b.x - c.x, b.y - c.y) < 1.5).length > 2);
      if (ptd && R.utiliser(e, h, 'petard', ptd)) continue;
      const blesse = e.heros.filter((x) => x.sol);
      const reste = e.caisses.filter((c) => !c.ouverte);
      const buts: R.Case[] = blesse.length ? blesse : e.courant ? R.ARRET : h.sac.includes('fusible') && (h.sac.length > 9 || !e.pioche.includes('fusible') || e.heros.indexOf(h) % 2 === 0) ? [R.TRANSFO] : e.pioche.includes('fusible') ? reste : e.heros.filter((x) => x !== h && x.sac.includes('fusible'));
      if (h.des.length > 1 || !e.zombies.some((b) => R.attaque(e, h, b))) {
        const d = plan(buts.length ? buts : [R.TRANSFO], e), ici = d(h);
        const m = [...R.portee(e, h).keys()].map((k) => ({ x: k % R.L, y: Math.floor(k / R.L) })).sort((a, b) => d(a) - d(b))[0];
        if (m && d(m) < ici && R.marcher(e, h, m)) continue;
      }
      if (e.zombies.filter((b) => R.attaque(e, h, b)).find((b) => R.frapper(e, h, b))) continue;
      const l = R.gestes(e, h).find((x) => R.agir(e, h, x));
      if (!l) break;
    }
    for (const h of e.heros) { if (h.trouvee) R.prendreArme(e, h, true); if (h.choix) R.choisirTalent(e, h, R.HEROS[h.id].talents[0]); }
    if (e.phase === 'jouer') R.tourDesZombies(e);
    const pris = [...e.heros.filter((h) => !h.monte), ...e.zombies].map((c) => c.y * R.L + c.x);
    assert.equal(new Set(pris).size, pris.length, 'deux figurines sur la même case');
    const f = e.fusibles + e.pioche.filter((o) => o === 'fusible').length + e.heros.flatMap((h) => h.sac).filter((o) => o === 'fusible').length;
    assert.equal(f, 3, 'fusible perdu');
  }
  if (e.phase !== 'fin') { console.log(JSON.stringify({ ...e, annonce: 0 })); throw new Error('partie sans fin'); }
  return e;
}
// l'équipe tourne d'une partie à l'autre pour passer par tous les héros
const ordre = (i: number) => [...R.ORDRE.slice(i % 6), ...R.ORDRE.slice(0, i % 6)];
const parHeros: Record<string, number[]> = {};
for (const niveau of ['balade', 'nuit', 'cauchemar'] as R.Niveau[]) for (const n of [2, 3, 4]) {
  const serie = (m: number) => Array.from({ length: 200 }, (_, i) => jouer(R.nouvellePartie(ordre(i).slice(0, n).map((id) => ({ id, joueur: '' })), niveau, i * 7919 + n), m));
  const [bon, moyen] = [serie(0), serie(0.35)]; for (const x of [...bon, ...moyen]) for (const h of x.heros) (parHeros[h.id] ??= []).push(+x.gagne);
  const pc = (p: R.Etat[]) => Math.round(p.filter((e) => e.gagne).length / p.length * 100), moy = (p: R.Etat[], f: (e: R.Etat) => number) => (p.reduce((t, e) => t + f(e), 0) / p.length).toFixed(1);
  console.log(niveau, `${n} héros : bon joueur ${pc(bon)} %, maladroit ${pc(moyen)} %, tours ${moy(moyen, (e) => e.tour)}, tués ${moy(moyen, (e) => e.tues)}, trop tard ${moyen.filter((e) => /tard/.test(e.raison)).length / 2} %`);
}
console.log('victoires par héros', Object.entries(parHeros).map(([k, v]) => `${k} ${Math.round(v.reduce((a, b) => a + b, 0) / v.length * 100)} %`).join(', '));
