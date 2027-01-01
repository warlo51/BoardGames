// Le robot qui joue à Horde. Partagé par les tests et par les mesures d'équilibre. Aucune vérification lancée à l'import.
import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
import { COMMUNS, estArme, ouVa, PERSOS, RECETTES } from '../utils/horde/essai-mission/equipement.ts';
import { estUnique, UNIQUES } from '../utils/horde/essai-mission/uniques.ts';
import { VOIES } from '../utils/horde/essai-mission/voies.ts';
import { commenceMission, gestes, interagis, sitesVus } from '../utils/horde/essai-mission/missions.ts';
import { PLATEAUX, type NomPlateau } from '../utils/horde/essai-mission/plateaux.ts';
export const sain = (E: R.Etat) => { const c = [...E.heros.filter((h) => !h.sorti).map((h) => h.c), ...E.ennemis.map((e) => e.c)]; assert.equal(new Set(c).size, c.length, 'deux figurines sur une case'); for (const q of c) assert(R.libreDecor(q), 'figurine dans le décor'); assert((E.mission || R.LAMPES.length - E.decor.chutes.length >= R.P.but) && E.decor.barres.every((b) => b[1] > 0 && b[1] <= 6), 'décor'); for (const h of E.heros) assert(h.pv >= 0 && h.pv <= R.pvMax(h) && h.actions >= 0 && R.reste(h) >= 0 && [...h.sac, ...h.perso].every((p) => p.usure <= 3) && h.perso.every((p) => PERSOS[p.id].heros === h.id) && h.sac.every((p) => p.id in COMMUNS) && h.perso.length <= 3 && R.enMain(h)); assert(E.ennemis.length <= R.MAX); for (const e of E.ennemis) assert(e.pv > 0 && e.res.every((r) => Math.abs(r) <= 50)); };
export const ROBOT = { cherche: true, equipe: true, uniques: true, decor: true, voie: 0, xp: 0, appel: false, hybride: true, difficulte: 'nuit' as R.Difficulte };
/** Où le robot va quand la partie suit une mission. */
function cap(E: R.Etat, h: R.Heros): number | undefined {
  const M = E.mission; if (!M) return; const d = R.marche(h.c), loin = (c: number) => (R.libreDecor(c) ? d[c] : Math.min(...R.voisines(c).map((v) => d[v]), 999)), tri = (l: number[]) => l.sort((a, b) => loin(a) - loin(b)), V = sitesVus(E), chef = E.ennemis.find((e) => R.ENNEMIS[e.t].boss), rang = E.heros.indexOf(h);
  if (M.porte[h.id]) return tri(V.filter((s) => s.veut).map((s) => s.c + (M.id === 4 ? R.L : 0)))[0];
  if (E.escorte?.etat === 'attente' && M.id === 3) return E.escorte.avec === h.id ? E.escorte.sortie : E.escorte.avec ? (loin(E.escorte.sortie) < 4 ? h.c : E.escorte.sortie) : E.escorte.c;
  const pris = Object.keys(M.porte).length, P = V.filter((s) => s.prend), A = V.filter((s) => !s.prend && !s.veut); if (M.id === 7) { const l = R.LAMPES.map((q, i) => ({ c: q.c, i })).filter((q) => R.X(q.c) >= 11 && R.Z(q.c) < 12), bus = R.cl(18, 9); return M.n >= 7 ? bus : tri(l.filter((q) => !E.lampes[q.i]).map((q) => q.c))[0] ?? l[rang % l.length].c; }
  if (M.id === 4) return M.etape < 2 ? (pris || rang > 1 ? R.cl(6, 8) : P[0]?.c ?? R.cl(6, 8)) : R.cl(11 * (1 - M.secret!) + 2 + rang % 2, 8);
  const pour = M.id === 2 ? pris + M.n < (E.heros.length > 2 ? 4 : 3) : M.id === 6 ? pris + M.n < 3 : false; if (pour && P.length && (rang % 2 === 0 || !A.length)) return tri(P.map((s) => s.c))[0];
  if (A.length && (rang < 2 || !chef || chef.armure > 2)) return tri(A.map((s) => s.c))[0]; return chef?.c ?? tri(V.filter((s) => s.veut).map((s) => s.c))[0];
}
/** Partie sur mesure : toute l'équipe vise le quartier à reprendre le plus proche d'elle. */
const quartier = (E: R.Etat, l: number[]) => { const q = E.heros.filter(R.debout), d = (c: number) => q.reduce((t, h) => t + R.ecart(h.c, c), 0); return R.quartierDe([...l].sort((a, b) => d(a) - d(b))[0]); };
export function joue(mode: NomPlateau, ids: string[], graine: number, prepare?: (E: R.Etat) => void, numero = 0) {
  const E = R.nouvelle(mode, ids, graine, ROBOT.xp, ROBOT.difficulte); if (numero) commenceMission(E, numero); prepare?.(E); return finit(E);
}
/** Une carte à usage unique, jouée quand elle sert vraiment. */
function joueUnique(E: R.Etat, h: R.Heros): R.Fait[] {
  for (const p of h.sac.filter((q) => estUnique(q.id))) {
    const { cases } = R.ciblesUnique(E, h.id, p.id), u = UNIQUES[p.id]; if (!cases.length) continue; const ennemi = (c: number) => E.ennemis.find((e) => e.c === c)!, pres = (n: number) => E.ennemis.filter((e) => R.ecart(e.c, h.c) <= n).length, joue = (c?: number) => R.objet(E, h.id, p.n, c);
    switch (p.id) {
      case 'grenade-braise': case 'ampoule-crue': { const [c] = [...cases].sort((a, b) => R.dansZone(E, p.id, b).length - R.dansZone(E, p.id, a).length); if (R.dansZone(E, p.id, c).length > 1) return joue(c); break; }
      case 'graine-roc': { const c = cases.find((k) => ennemi(k).pv > 2); if (c !== undefined) return joue(c); break; }
      case 'petard-foire': { const c = cases.find((k) => ennemi(k).pv > 3 && R.ecart(k, h.c) < 4); if (c !== undefined) return joue(c); break; }
      case 'fragment-aube': if (pres(2) > 1) return joue(); break;
      case 'bourrasque-bouteille': case 'flacon-brume': if (h.actions === 1 && pres(2) > 1) return joue(); break;
      case 'cloche-minuit': if (h.actions === 1 && pres(4) > 2) return joue(); break;
      case 'clous-toiture': case 'craie-veilleur': { const e = E.ennemis.find((q) => R.ecart(q.c, h.c) < 6); if (h.actions === 1 && e) { const d = R.marche(h.c), c = [...cases].filter((k) => d[k] < 3).sort((a, b) => R.ecart(a, e.c) - R.ecart(b, e.c))[0]; if (c !== undefined) return joue(c); } break; }
      case 'tisane-tilleul': case 'pansement-toile': { const a = E.heros.filter((q) => cases.includes(q.c) && R.pvMax(q) - q.pv >= (u.libre ? 2 : 5)).sort((x, y) => x.pv - y.pv)[0]; if (a) return joue(a.c); break; }
      case 'pain-epices': if (E.heros.filter((a) => R.debout(a) && R.ecart(a.c, h.c) <= 3 && R.pvMax(a) - a.pv > 1).length > 1) return joue(); break;
      case 'parapluie-fer': if (pres(3)) return joue(); break;
      case 'cafe-nuit': if (pres(4)) return joue(); break;
      case 'eponge-suie': if (E.suie > 7) return joue(); break;
      case 'etincelle-coeur': case 'passe-partout': case 'sablier-fele': case 'meche-eternelle': return joue(u.vise === 'soi' ? undefined : cases[0]);
    }
  }
  return [];
}
/** Le robot joue cette partie jusqu'au bout. */
export function finit(E: R.Etat, suit?: (F: R.Fait[], E: R.Etat) => void) {
  let garde = 0; R.charge(E.plateau); R.installe(E); const fait = (F: R.Fait[]) => { sain(E); suit?.(F, E); return F.length > 0 || !!E.jet; };
  while (!E.fin && garde++ < 4000) {
    for (const q of R.aChoisir(E)) assert(R.prendVoie(E, q.id, VOIES[q.id][ROBOT.voie].id));
    if (E.jet) { fait(R.force(E, R.forcable(R.heros(E, E.jet.h)))); continue; }
    if (garde % 50 === 0) E = JSON.parse(JSON.stringify(E)); // la sauvegarde ne perd rien
    if (!E.actif) { assert(R.choisit(E, E.heros.find((h) => !h.joue && R.debout(h))!.id)); }
    const id = E.actif!, h = R.heros(E, id), ok = R.peut(E, id); if (!ok) { fait(R.termine(E)); continue; }
    const P = R.ciblesPouvoir(E, id), V = R.visables(E, id);
    if (R.aRelever(E, id).length && fait(R.releve(E, id))) continue;
    if (E.mission?.id === 3 && R.actionsCivil(E).includes('Escorter') && fait(R.aiderCivil(E, 'Escorter'))) continue;
    if (R.lampesProches(E, id).length) { if (fait(R.allume(E, id))) continue; if (h.commence) { fait(R.termine(E)); continue; } }
    { const g = gestes(E).find((q) => !q.raison && !(E.mission!.id === 4 && q.s.veut && E.ronde < 30 && E.heros.some((a) => R.debout(a) && R.Z(a.c) < 8 && !R.NIVEAU[a.c] && a !== h && !a.joue))); if (g && fait(interagis(E, g.i))) continue; }
    if (id === 'odalie' && P.cases.length && fait(R.pouvoir(E, id, P.cases[0]))) continue;
    if (id === 'aubeline' && P.cases.length) { const a = E.heros.filter((q) => R.debout(q) && P.cases.includes(q.c) && q.pv <= R.HEROS[q.id].pv - 3).sort((a, b) => a.pv - b.pv)[0]; if (a && fait(R.pouvoir(E, id, a.c, a.pv <= 3))) continue; }
    if (id === 'ambroise' && ROBOT.appel && P.cases.length && h.actions === 1 && !h.bruit) { const c = P.cases.map((k) => ({ k, n: E.ennemis.filter((e) => R.ecart(e.c, k) <= 5).length })).sort((a, b) => b.n - a.n || R.ecart(a.k, h.c) - R.ecart(b.k, h.c))[0]; if (c.n > 2 && fait(R.pouvoir(E, id, c.k))) continue; }
    if (h.pv <= 3 && h.sac.some((p) => p.id === 'bocal-lueur') && fait(R.objet(E, id, h.sac.find((p) => p.id === 'bocal-lueur')!.n, id))) continue;
    if (ROBOT.uniques && fait(joueUnique(E, h))) continue;
    if (ROBOT.equipe) {
      const note = (p: { id: string; rang: number; usure: number }) => (COMMUNS[p.id]?.deg ?? R.HEROS[id].deg) + p.rang + 0.5 * (COMMUNS[p.id]?.por ?? R.HEROS[id].por) - (COMMUNS[p.id]?.bruit ?? 1) - (p.usure > 2 ? 1 : 0), best = [...h.perso, ...h.sac].filter((p) => estArme(p.id)).sort((a, b) => note(b) - note(a))[0];
      if (best.n !== h.main && !h.change) { fait(R.tient(E, id, best.n)); if (h.main === best.n) continue; }
      if (!h.change && !h.gauche) { const g = [...h.perso, ...h.sac].find((p) => estArme(p.id) && !R.empeche(h, p.n, 'gauche')); if (g) fait(R.equipe(E, id, g.n, 'gauche')); }
      const cire = h.sac.find((p) => p.id === 'pain-cire'); if (cire && R.enMain(h).usure >= 3 && fait(R.objet(E, id, cire.n))) continue; if (!V.length) { const q = R.combinaisons(h)[0]; if (q && fait(R.combine(E, id, q.fait))) continue; }
      const huile = h.sac.find((p) => p.id === 'fiole-huile'), e = huile && E.ennemis.filter((q) => R.casesHuile(E, id).includes(q.c) && q.pv <= 2)[0]; if (e && fait(R.objet(E, id, huile!.n, e.c))) continue;
    }
    if (ROBOT.decor) {
      const T = R.travaux(E, id).filter((t) => R.restantes(E, h) >= R.COUTS[t.quoi].actions), pris = (l: number[]) => E.ennemis.filter((e) => l.includes(e.c)).length, chute = T.filter((t) => t.quoi === 'chute').sort((a, b) => pris(b.cases) - pris(a.cases))[0]; if (chute && pris(chute.cases) > 1 && E.suie < 16 && fait(R.travaille(E, id, 'chute', chute.c))) continue;
      const barre = T.find((t) => t.quoi === 'barre'); if (barre && h.actions < 3) { const d = R.marche(barre.c), m = R.marche(h.c); if (E.ennemis.filter((e) => d[e.c] < 6 && m[e.c] > d[e.c]).length > 1 && !E.ennemis.some((e) => m[e.c] < d[e.c] && m[e.c] < 5) && fait(R.travaille(E, id, 'barre', barre.c))) continue; }
      const L0 = R.LAMPES.filter((_, i) => !E.lampes[i] && !R.tombee(E, i)).map((l) => l.c); for (const t of T.filter((q) => q.quoi === 'perce')) { const a = R.marche(h.c), b = R.marche(t.c); if (L0.some((c) => { const k = R.voisines(c).filter(R.libreDecor); return Math.min(...k.map((v) => a[v])) - Math.min(...k.map((v) => b[v])) > 7 && Math.min(...k.map((v) => b[v])) < 5; }) && fait(R.travaille(E, id, 'perce', t.c))) break; } if (E.jet || !R.peut(E, id)) continue;
      const ote = T.find((t) => t.quoi === 'ote'); if (ote && !R.atteignables(E, id).size && fait(R.travaille(E, id, 'ote', ote.c))) continue;
    }
    if (id === 'isaure' && V.length > 1 && P.cases.length && fait(R.pouvoir(E, id, P.cases[0]))) continue;
    if (id === 'fournaud' && P.cases.length && h.actions === 1 && E.ennemis.filter((e) => R.ecart(e.c, h.c) <= 3).length > 2 && E.suie < 15 && fait(R.pouvoir(E, id))) continue;
    if (V.length && fait(R.attaque(E, id, V.map((e) => ({ e, x: R.exposition(E, id, e.n).allies.length })).sort((a, b) => a.x - b.x || a.e.pv - b.e.pv)[0].e.n))) continue;
    if (R.cachesProches(E, id).some((i) => !E.caches[i].vu) && fait(R.fouille(E, id))) continue;
    const L = R.LAMPES.map((l, i) => ({ c: l.c, i })).filter((l) => !E.lampes[l.i] && !R.tombee(E, l.i) && !R.atteintBut(E)).filter((l, _, t) => !R.P.reprend || quartier(E, t.map((q) => q.c)) === R.quartierDe(l.c)), rang = E.heros.indexOf(h), T = E.heros.find((q) => q.terre && !q.sorti && R.ecart(q.c, h.c) < 7), A = ROBOT.hybride ? new Map([...R.navigation(E, id).routes].filter(([, t]) => t.cout === 1 || R.engagement(E, h).proches).map(([c, t]) => [c, t.cout])) : R.atteignables(E, id);
    const K = ROBOT.cherche && h.sac.filter((p) => !estUnique(p.id)).length < 3 ? R.CACHES.map((c, i) => ({ c, i })).filter((q) => !E.caches[q.i].vu && R.ecart(q.c, h.c) <= 5).sort((a, b) => R.ecart(a.c, h.c) - R.ecart(b.c, h.c))[0] : undefined;
    const but = cap(E, h) ?? T?.c ?? K?.c ?? L.sort((a, b) => R.ecart(a.c, h.c) - R.ecart(b.c, h.c))[E.heros.length > 2 ? rang % Math.min(E.plateau === 'place' && E.heros.length > 3 ? 2 : 2, L.length) : 0]?.c ?? (R.P.reprend ? R.LAMPES.filter((_, i) => E.lampes[i]).map((q) => q.c).sort((a, b) => R.ecart(a, h.c) - R.ecart(b, h.c))[0] : undefined) ?? R.LAMPES[0].c, ds = (E.mission && R.libreDecor(but) ? [but] : R.voisines(but).filter(R.libreDecor)).map((v) => R.marche(v)), d = (c: number) => Math.min(...ds.map((m) => m[c])), [c] = [...A.keys()].sort((a, b) => d(a) - d(b));
    if (c !== undefined && d(c) < d(h.c)) { fait(ROBOT.hybride ? R.voyage(E, id, c) : R.avance(E, id, c)); continue; } fait(R.termine(E));
  }
  assert(E.fin, 'partie sans fin'); return E;
}
