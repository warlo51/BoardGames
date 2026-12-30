// node tests/horde.test.ts  (Node 24) : vérifie le plan, puis fait jouer un robot pour mesurer la difficulté.
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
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
for (const c of [...R.LAMPES, ...R.BOUCHES.flatMap((b) => b.cases), ...R.ARRET]) assert(!R.solide(c.x, c.y));
assert(R.voit({ x: 5, y: 3 }, { x: 9, y: 3 }) && !R.voit({ x: 1, y: 3 }, { x: 1, y: 1 }));

// 2. le combat : jet pour toucher, dégâts, critique, blessures
if (isMainThread) {
  const arene = (graine: number, sorte: R.Sorte = 'souffleur') => {
    const e = R.nouvellePartie([{ id: 'nadia', joueur: '' }, { id: 'tiago', joueur: '' }], 'nuit', graine);
    e.phase = 'jouer'; e.zombies = [{ id: 900, sorte, x: 9, y: 9 }]; e.lampes.forEach((l) => { l.reste = 0; });
    const h = e.heros[0]; Object.assign(h, { x: 9, y: 8, actions: 3 }); Object.assign(e.heros[1], { x: 6, y: 8 });
    return { e, h, b: e.zombies[0] };
  };
  let echecs = 0, critiques = 0, morts = 0; const n = 6000, prevu = R.chances(R.MAINS.nadia, 4);
  for (let i = 0; i < n; i++) {
    const { e, h, b } = arene(i * 7919, 'trainard'), f = R.frapper(e, h, b)!, j = f.find((x) => x.t === 'jet')!;
    const s = R.MAINS.nadia, attendu = j.des.reduce((t, d) => t + (d >= s.des ? s.critique : d >= s.toucher ? s.degats : 0), 0);
    assert.equal(j.degats, attendu); assert.equal(h.actions, 2);
    if (attendu >= 4) { morts++; assert.equal(e.zombies.length, 0); } else { assert.equal(e.zombies[0].plaie ?? 0, attendu); assert.equal(R.resistance(e, e.zombies[0]), 4 - attendu); }
    if (!attendu) { echecs++; assert(!f.some((x) => x.t === 'blesse' || x.t === 'mort')); }
    if (j.des.some((d) => d >= s.des)) critiques++;
  }
  assert(Math.abs(echecs / n - (1 - prevu.toucher)) < 0.025 && Math.abs(critiques / n - prevu.critique) < 0.025 && Math.abs(morts / n - prevu.tuer) < 0.025, 'les chances affichées sont les vraies');
  { // actions : quitter le contact, fouiller une fois, coup d'éclat une fois
    const { e, h, b } = arene(3), c = { x: 11, y: 7 };
    assert.equal(R.nouvellePartie([{ id: 'nadia', joueur: '' }], 'nuit', 1).heros[0].actions, 3);
    assert.equal(R.coutMarche(e, h), 2); assert(R.marcher(e, h, c)); assert.equal(h.actions, 1);
    Object.assign(h, { x: 9, y: 8, actions: 1 }); assert.equal(R.marcher(e, h, c), null, 'retenu'); b.sonne = true; assert(R.marcher(e, h, c), 'un zombie sonné ne retient pas');
    h.actions = 0; assert.equal(R.frapper(e, h, b), null);
    const caisse = e.caisses[0]; e.zombies = []; Object.assign(h, { x: caisse.x, y: caisse.y + 1, actions: 3 });
    const g = R.gestes(e, h).find((x) => x.genre === 'fouiller')!; assert(R.agir(e, h, g)); assert.equal(h.actions, 2); assert(!R.peutFouiller(e, h));
    const vieux: any = JSON.parse(JSON.stringify(e)); vieux.phase = 'lancer'; for (const x of vieux.heros) { delete x.actions; x.des = [1, 2]; } R.mettreAJour(vieux); assert(vieux.phase === 'jouer' && vieux.heros.every((x: any) => x.actions === 3 && !x.des));
  }
  { // maisons : noires, puis révélées à tous par le premier héros qui entre
    const { e, h, b } = arene(4, 'trainard'); Object.assign(h, { x: 6, y: 3 }); Object.assign(b, { x: 6, y: 1 });
    assert(R.cache(e, b) && !R.visible(e, b)); h.armes.tir = { base: 'arbalete', rang: 0, trait: null }; assert.equal(R.attaque(e, h, b), null, 'un zombie caché ne se vise pas');
    const dedans = [...R.portee(e, h).keys()].filter((k) => R.zone(k % R.L, Math.floor(k / R.L)) === 'b'); assert.deepEqual(dedans, [2 * R.L + 6], 'on s’arrête sur le seuil');
    const f = R.marcher(e, h, { x: 6, y: 2 })!; assert(f.some((x) => x.t === 'revele') && e.vus.includes('b') && R.visible(e, b) && !R.cache(e, { x: 8, y: 1 }) && R.cache(e, { x: 1, y: 1 }));
  }
  for (const base of Object.keys(R.ARMES) as R.ArmeId[]) for (const trait of [null, ...Object.keys(R.TRAITS)] as (R.Trait | null)[]) {
    const m = ([0, 1, 2] as const).map((rang) => R.chances(R.statsArme({ base, rang, trait })).moyenne); assert(m[0] < m[1] && m[1] < m[2], `${base} : un meilleur état doit être meilleur`);
  }
}

// 3. un robot raisonnable
// maladresse : part des dés gâchés, pour approcher de vrais joueurs
function jouer(e: R.Etat, maladresse = 0) {
  assert(e.zombies.every((b) => R.BOUCHES.some((o) => o.cases.some((c) => c.x === b.x && c.y === b.y))));
  let g0 = e.graine >>> 0; const alea = () => (g0 = (g0 * 1103515245 + 12345) % 2147483648) / 2147483648;
  while (e.phase !== 'fin' && e.tour < 60) {
    for (const h of e.heros) for (let garde = 0; garde < 12 && h.actions > 0 && R.actif(h) && e.phase === 'jouer'; garde++) {
      if (alea() < maladresse) { h.actions--; continue; }
      assert(h.actions <= 5);
      if (h.trouvee) { const g = R.ARMES[h.trouvee.base].genre, a = h.armes[g]; const m = (x: R.Stats) => R.chances(x).moyenne; R.prendreArme(e, h, (!a && g === 'tir' && h.id !== 'marcel') || m(R.statsArme(h.trouvee)) > m(a ? R.statsArme(a) : R.MAINS[h.id])); assert(!h.trouvee); }
      if (h.choix) { R.choisirTalent(e, h, R.HEROS[h.id].talents[e.graine & 1]); assert(h.talent && !h.choix); }
      const viser = R.ciblesEclat(e, h); if (viser.length >= (h.id === 'marcel' ? 1 : 3) && R.eclat(e, h, [...viser].sort((a, b) => R.resistance(e, b) - R.resistance(e, a))[0])) continue;
      if (R.mage(h.id) && h.charge < 2 && R.eclat(e, h)) continue;
      if (h.id === 'soline' && (R.ciblesSort(e, h, 'aurore').length > 1 && R.lancerSort(e, h, 'aurore') || R.ciblesSort(e, h, 'trait').some((b) => R.lancerSort(e, h, 'trait', b)))) continue;
      if (h.id === 'anselme' && (R.ciblesSort(e, h, 'glas').length > 3 && R.lancerSort(e, h, 'glas') || R.ciblesSort(e, h, 'emprise').some((b) => R.lancerSort(e, h, 'emprise', b)))) continue;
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
      if (h.actions > 1 || !e.zombies.some((b) => R.attaque(e, h, b))) {
        const d = plan(buts.length ? buts : [R.TRANSFO], e), ici = d(h);
        const m = [...R.portee(e, h).keys()].map((k) => ({ x: k % R.L, y: Math.floor(k / R.L) })).sort((a, b) => d(a) - d(b))[0];
        if (m && d(m) < ici && R.marcher(e, h, m)) continue;
      }
      if (e.zombies.filter((b) => R.attaque(e, h, b)).find((b) => R.frapper(e, h, b))) continue;
      const l = R.gestes(e, h).find((x) => R.agir(e, h, x));
      if (!l) break;
    }
    for (const h of e.heros) { if (h.trouvee) R.prendreArme(e, h, true); if (h.choix) R.choisirTalent(e, h, R.HEROS[h.id].talents[0]); }
    const connus = new Set(e.zombies.map((b) => b.id));
    if (e.phase === 'jouer') for (const f of R.tourDesZombies(e)) if (f.t === 'sort') { const b = e.zombies.find((x) => x.id === f.id)!; connus.add(b.id); assert(R.BOUCHES.some((o) => o.cases.some((c) => c.x === b.x && c.y === b.y)), 'zombie apparu hors des entrées'); }
    assert(e.zombies.every((b) => connus.has(b.id)), 'zombie apparu sans être annoncé');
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
const pc = (n: number, total: number) => Math.round(n / total * 100);
type Lot = { niveau: R.Niveau; n: number; m: number };
if (!isMainThread) {
  const { niveau, n, m } = workerData as Lot;
  const p = Array.from({ length: 200 }, (_, i) => jouer(R.nouvellePartie(ordre(i).slice(0, n).map((id) => ({ id, joueur: '' })), niveau, i * 7919 + n), m));
  const moy = (f: (e: R.Etat) => number) => (p.reduce((t, e) => t + f(e), 0) / p.length).toFixed(1);
  parentPort!.postMessage({ victoires: pc(p.filter((e) => e.gagne).length, p.length), tours: moy((e) => e.tour), tues: moy((e) => e.tues), tard: pc(p.filter((e) => /tard/.test(e.raison)).length, p.length), heros: p.flatMap((e) => e.heros.map((h) => [h.id, +e.gagne])) });
} else {
  // une partie du calcul par cœur de l'ordinateur
  const { availableParallelism } = await import('node:os');
  const lots: Lot[] = (['cauchemar', 'nuit', 'balade'] as R.Niveau[]).flatMap((niveau) => [4, 3, 2].flatMap((n) => [0, 0.35].map((m) => ({ niveau, n, m }))));
  const bilans = new Map<string, any>(), file = [...lots], parHeros: Record<string, number[]> = {};
  await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, async () => {
    for (let lot = file.shift(); lot; lot = file.shift()) bilans.set(`${lot.niveau}${lot.n}${lot.m}`, await new Promise((ok, non) => { new Worker(new URL(import.meta.url), { workerData: lot }).on('message', ok).on('error', non); }));
  }));
  for (const niveau of ['balade', 'nuit', 'cauchemar']) for (const n of [2, 3, 4]) {
    const [bon, moyen] = [0, 0.35].map((m) => bilans.get(`${niveau}${n}${m}`));
    for (const [id, g] of [...bon.heros, ...moyen.heros]) (parHeros[id] ??= []).push(g);
    console.log(niveau, `${n} héros : bon joueur ${bon.victoires} %, maladroit ${moyen.victoires} %, tours ${moyen.tours}, tués ${moyen.tues}, trop tard ${moyen.tard} %`);
  }
  console.log('victoires par héros', Object.entries(parHeros).map(([k, v]) => `${k} ${pc(v.reduce((a, b) => a + b, 0), v.length)} %`).join(', '));
}
