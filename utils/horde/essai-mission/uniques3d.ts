// Une carte à usage unique jouée sur le plateau : l'objet sort de la main, part vers sa cible ou se consomme, puis son effet.
import * as THREE from 'three';
import type { creerMagie } from '../magie';
import { UNIQUES } from './uniques';
type V3 = THREE.Vector3; type C = [number, number, number]; type M = ReturnType<typeof creerMagie>;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), SOIN: C = [0.9, 2.2, 0.7], ARGENT: C = [1.3, 1.5, 1.8], DORE: C = [2.6, 1.6, 0.55], CIEL: C = [1.25, 2.4, 2.2], AZUR: C = [0.3, 1.3, 2.3], VIOLET: C = [1.5, 0.8, 2.6];
/** Les cartes qu'on lance : l'objet vole jusqu'à la cible. Les autres se consomment dans la main. */
const VOLE = new Set(['grenade-braise', 'ampoule-crue', 'graine-roc', 'petard-foire', 'clous-toiture', 'etincelle-coeur', 'fusee-detresse', 'meche-eternelle']);
const LUEUR: Record<string, C> = { degats: [2.8, 0.85, 0.16], soin: SOIN, protection: AZUR, lumiere: DORE, ruse: VIOLET };
export interface Jeu { M: M; scene: THREE.Scene; objet: (id: string) => Promise<THREE.Mesh>; attends: (s: number) => Promise<void>; secoue: (x: number) => void; /** Au sol sous le héros, et sa taille. */ moi: V3; haut: number; /** Au sol, à la cible. */ but: V3; cases: V3[]; heros: V3[]; ennemis: V3[] }
const vole = (J: Jeu, d: number, f: (k: number) => void) => new Promise<void>((ok) => J.M.vie(d, f, ok));

export async function joueCarte(id: string, J: Jeu) {
  const { M, moi, but } = J, E = M.el, o = await J.objet(`unique-${id}`), c = LUEUR[UNIQUES[id].usage], tete = moi.clone().setY(moi.y + J.haut + 0.6), G = 1.05; o.castShadow = true; J.scene.add(o);
  // 1. l'objet monte au-dessus du héros et tourne dans la lumière
  M.sceau(moi.clone().setY(moi.y + 0.03), { c, r: 0.75, duree: 1.2 }); M.flash(tete, c, 15, 1); M.seme(26, { ou: tete, dans: 0.25, c, taille: 0.016, vie: 0.9, vite: 0.6, poids: -0.4 });
  await vole(J, 1, (k) => { const m = Math.min(1, k * 3), e = 1 + 0.25 * Math.sin(Math.min(1, k * 2) * Math.PI); o.position.copy(tete).setY(tete.y - 0.5 * (1 - m)); o.scale.setScalar(Math.max(0.01, G * m * e)); o.rotation.y = -0.9 + k * 1.9; });
  if (VOLE.has(id)) { // 2. il part en cloche, en traînant sa lueur
    const but2 = id === 'fusee-detresse' ? but.clone().setY(but.y + 4.2) : id === 'meche-eternelle' ? but.clone().setY(but.y + 1.5) : but.clone().setY(but.y + 0.25), d = Math.min(0.75, 0.3 + tete.distanceTo(but2) * 0.05), cloche = id === 'fusee-detresse' ? 0.6 : 0.5 + tete.distanceTo(but2) * 0.16, t = id === 'clous-toiture' ? 0.6 : 0.62;
    M.jet(d, 90, () => ({ ou: o.position, dans: 0.06, c, taille: 0.02, vie: 0.6, vite: 0.2 })); await vole(J, d, (k) => { o.position.lerpVectors(tete, but2, k); o.position.y += Math.sin(k * Math.PI) * cloche; o.scale.setScalar(G + (t - G) * k); o.rotation.set(id === 'fusee-detresse' ? 0 : k * 9, 1 + k * 4, 0); });
  } else void vole(J, 0.35, (k) => { o.scale.setScalar(G * (1 - k) + 0.01); o.position.y = tete.y - 0.35 * k; o.rotation.y = 1 + k * 7; }).then(() => o.removeFromParent());
  if (VOLE.has(id)) o.removeFromParent();
  const sol = (p: V3, y = 0.03) => p.clone().setY(p.y + y), corps = (p: V3) => sol(p, 0.7), ici = sol(but), vers = but.clone().sub(moi).setY(0).normalize(), rond = (p: V3, n: number, r: number) => Array.from({ length: n }, (_, i) => p.clone().add(V(Math.cos(i * 6.283 / n) * r, 0, Math.sin(i * 6.283 / n) * r))); // 3. l'effet
  switch (id) {
    case 'grenade-braise': E.frappe('feu', ici, corps(but), vers, true); M.onde(ici, { c: LUEUR.degats, r: 2.3, duree: 0.6 }); J.cases.forEach((p, i) => M.apres(0.05 + 0.03 * i, () => E.flamme(sol(p), { l: 0.5, h: 1.25, duree: 1.1, vif: 1.2 }))); M.fumee(corps(but), 16, 0.4); J.secoue(0.14); await J.attends(0.45); break;
    case 'ampoule-crue': E.frappe('eau', ici, corps(but), vers, true); E.couronne(ici, 1.5, 1.3, 1.1); M.onde(ici, { c: AZUR, r: 2.4, duree: 0.8 }); J.cases.forEach((p) => E.trace('eau', sol(p), 0.8, 3)); J.secoue(0.07); await J.attends(0.4); break;
    case 'bourrasque-bouteille': E.tornade(sol(moi), 1.3, 2.3, 1.3); for (const p of rond(corps(moi), 8, 2.6)) E.croissant(corps(moi), p, { r: 0.8, duree: 0.45 }); M.onde(sol(moi), { c: CIEL, r: 2.8, duree: 0.6 }); M.bris(sol(moi, 0.3), 16, [0.4, 0.2, 0.06]); J.secoue(0.05); await J.attends(0.35); break;
    case 'graine-roc': E.frappe('terre', ici, corps(but), vers, true); E.pointes(ici, 12, 0.5, 1.15, 2.6); J.secoue(0.1); await J.attends(0.4); break;
    case 'clous-toiture': M.bris(sol(but, 0.1), 10, [0.35, 0.33, 0.3]); M.fumee(ici, 5, 0.18); await J.attends(0.25); break;
    case 'petard-foire': for (let i = 0; i < 5; i++) { const p = corps(but).add(V(Math.sin(i * 2.4) * 0.45, 0.25 * i - 0.2, Math.cos(i * 2.4) * 0.45)), k: C = i % 2 ? [2.6, 0.5, 0.4] : DORE; M.apres(i * 0.11, () => { M.flash(p, k, 24, 0.25); M.seme(46, { ou: p, dans: 0.02, c: k, taille: 0.022, vie: 0.7, vite: 2.6, frein: 2.5, poids: 2, file: 0.05 }); }); } M.fumee(corps(but), 10, 0.3); J.secoue(0.07); await J.attends(0.65); break;
    case 'tisane-tilleul': case 'pansement-toile': M.ruban(() => corps(moi), () => corps(but), { c: SOIN, large: 0.05, duree: 0.6 }); M.sceau(ici, { c: SOIN, r: 0.8, duree: 1.2 }); M.fumee(corps(but), 6, 0.2, [0.5, 0.48, 0.4]); await J.attends(0.35); break;
    case 'etincelle-coeur': E.pilier(ici, { r: 0.55, h: 3.4, duree: 1.3, c: DORE }); M.flash(corps(but), DORE, 30, 1); M.onde(ici, { c: DORE, r: 1.7, duree: 0.9 }); M.seme(60, { ou: ici, dans: 0.4, c: DORE, taille: 0.02, vie: 1.4, vite: 0.7, poids: -1.2 }); await J.attends(0.5); break;
    case 'pain-epices': for (const p of J.heros) { M.ruban(() => corps(moi), () => corps(p), { c: DORE, large: 0.04, duree: 0.7 }); M.onde(sol(p), { c: SOIN, r: 0.9, duree: 0.8 }); } M.onde(sol(moi), { c: SOIN, r: 3.3, duree: 0.9 }); await J.attends(0.45); break;
    case 'craie-veilleur': for (const r of [0.48, 0.36]) M.onde(ici, { c: [1.7, 1.7, 1.6], r, duree: 1, epais: 0.08 }); M.sceau(ici, { c: [1.6, 1.6, 1.5], r: 0.5, duree: 1.3 }); M.fumee(ici, 8, 0.16, [0.55, 0.55, 0.52]); M.ruban(() => corps(moi), () => ici, { c: [1.6, 1.6, 1.5], large: 0.025, duree: 0.5 }); await J.attends(0.5); break;
    case 'parapluie-fer': E.coupole(moi.clone(), { r: 0.85, h: J.haut + 0.55, duree: 1.3, c: AZUR }); M.bris(tete, 8, [0.4, 0.38, 0.36]); await J.attends(0.35); break;
    case 'flacon-brume': for (const p of [moi, ...rond(moi, 5, 0.5)]) M.fumee(sol(p, 0.4), 9, 0.42, [0.4, 0.44, 0.48]); E.nuage(corps(moi), { r: 0.9, duree: 1.5, c: [0.5, 0.58, 0.66], fond: [0.2, 0.23, 0.26] }); await J.attends(0.4); break;
    case 'cafe-nuit': M.fumee(tete, 8, 0.2, [0.5, 0.45, 0.38]); M.jet(0.7, 90, () => ({ ou: sol(moi), dans: 0.4, c: DORE, taille: 0.018, vie: 0.8, vite: 1.6, vers: V(0, 1, 0), ouvre: 0.2, file: 0.06 })); await J.attends(0.35); break;
    case 'sifflet-rappel': for (const i of [0, 1, 2]) M.apres(i * 0.12, () => M.onde(tete, { c: DORE, r: 1.2 + i * 0.5, duree: 0.6, face: V(0.05, 0.7, 0.7) })); await J.attends(0.4); break;
    case 'fusee-detresse': { const h = but.clone().setY(but.y + 4.2); M.flash(h, [2.8, 1.2, 0.5], 60, 1.6); M.seme(150, { ou: h, dans: 0.05, c: [2.8, 1.1, 0.4], taille: 0.035, vie: 1.7, vite: 3.4, frein: 1.4, poids: 1.1, file: 0.06 }); M.seme(60, { ou: h, dans: 0.05, c: DORE, taille: 0.03, vie: 1.5, vite: 1.8, frein: 1, poids: 0.8 }); E.pilier(ici, { r: 1.6, h: 4.4, duree: 1.5, c: [1.6, 0.9, 0.35] }); M.onde(ici, { c: DORE, r: 4, duree: 1.2 }); await J.attends(0.9); break; }
    case 'meche-eternelle': M.flash(sol(but, 1.5), DORE, 24, 0.6); await J.attends(0.1); break;
    case 'eponge-suie': M.jet(0.8, 110, () => { const a = Math.random() * 6.28, r = 1 + Math.random() * 1.6; return { ou: moi.clone().add(V(Math.cos(a) * r, 0.2, Math.sin(a) * r)), c: VIOLET, taille: 0.02, vie: 0.7, cible: () => tete, tire: 9, frein: 2, vite: 0.2 }; }); M.onde(sol(moi), { c: [1.7, 1.7, 1.6], r: 3, duree: 1 }); await J.attends(0.8); break;
    case 'plume-muette': M.seme(26, { ou: tete, dans: 0.3, sombre: true, c: [0.75, 0.68, 0.55], taille: 0.05, vie: 1.5, vite: 0.35, poids: 0.35, tourne: 2 }); E.bulle(() => corps(moi), 0.95, 1.1); await J.attends(0.4); break;
    case 'sablier-fele': M.sceau(sol(moi), { c: DORE, r: 1.6, duree: 1.5, branches: 12 }); M.jet(1, 120, () => { const a = Math.random() * 6.28; return { ou: moi.clone().add(V(Math.cos(a), 0.3 + Math.random(), Math.sin(a))), c: DORE, vers: V(-Math.sin(a), 0, Math.cos(a)), ouvre: 0.05, vite: 1.6, tourne: 4, vie: 0.6, taille: 0.016, file: 0.05 }; }); await J.attends(0.7); break;
    case 'fragment-aube': E.cristal(() => tete, 0.34, 0.9); E.pilier(sol(moi), { r: 0.9, h: 4.5, duree: 1.4, c: [2.9, 1.5, 0.9] }); M.flash(tete, [2.9, 1.5, 0.9], 60, 1.2); for (const p of [0, 0.14, 0.28]) M.apres(p, () => M.onde(sol(moi), { c: [2.9, 1.5, 0.9], r: 3, duree: 0.8 })); for (const p of J.ennemis) M.ruban(() => tete, () => corps(p), { c: [2.9, 1.7, 1], large: 0.13, duree: 0.7 }); E.trace('lumiere', sol(moi), 2.4, 3); J.secoue(0.08); await J.attends(0.5); break;
    case 'cloche-minuit': for (const i of [0, 1, 2, 3]) M.apres(i * 0.18, () => { M.onde(sol(moi), { c: [0.7, 0.9, 2.6], r: 4.6, duree: 1.1, epais: 0.07 }); M.onde(tete, { c: DORE, r: 1.3, duree: 0.5, face: V(0, 0.7, 0.7) }); }); E.coupole(moi.clone(), { r: 4.4, h: 2.6, duree: 1.4, c: [0.5, 0.7, 2.2] }); for (const p of J.ennemis) M.apres(0.4, () => M.sceau(sol(p), { c: [0.7, 0.9, 2.6], r: 0.55, duree: 1.4, branches: 12 })); J.secoue(0.05); await J.attends(0.9); break;
  }
}

/** Le cercle de craie tracé au sol, tant qu'il protège sa case. */
export function cercleDeCraie() {
  const t = document.createElement('canvas'); t.width = t.height = 256; const x = t.getContext('2d')!; x.translate(128, 128); x.strokeStyle = '#fff'; x.lineCap = 'round';
  for (const [r, l] of [[112, 7], [92, 4], [44, 4]]) { x.lineWidth = l; for (let i = 0; i < 90; i++) { x.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(i * 7.3)); x.beginPath(); x.arc(Math.sin(i * 3.1), Math.cos(i * 2.3), r, i * 0.0698, i * 0.0698 + 0.066); x.stroke(); } }
  x.globalAlpha = 0.9; x.lineWidth = 5; for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); x.beginPath(); if (i % 2) { x.moveTo(0, -52); x.lineTo(0, -84); } else { x.moveTo(-9, -58); x.lineTo(0, -82); x.lineTo(9, -58); } x.stroke(); x.restore(); }
  x.beginPath(); x.moveTo(0, -24); x.quadraticCurveTo(22, 2, 0, 22); x.quadraticCurveTo(-22, 2, 0, -24); x.stroke();
  const o = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(t), color: '#f4efdf', transparent: true, depthWrite: false })); o.renderOrder = 2; return o;
}
