// Les seize personnages des Éteints en mouvement : chargement, socles, adversaire d'entraînement, gestes et effets. Page d'essai, aucune règle du jeu.
import * as THREE from 'three';
import type { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { arsenal, type Equipement } from './arsenal';
import { element, secondeAttaque } from './sorts';
import { Acteur, type Cle, type Infos } from './acteur';
import { PERSONNAGES } from './eteints';
import { creerMagie, OR, VIOLET } from './magie';
import { enEssaim, peau, reglagePeau, type ReglagePeau } from './sculpture';
import { AVANCE, CHUTE_CHAUDIERE, CHUTE_ESSAIM, CHUTE_ETEINT, CHUTE_HEROS, FICHES, RECRUE, TOUCHE, TOUCHE_ESSAIM, type Scene3 } from './sorts';

type V3 = THREE.Vector3; type C = [number, number, number];
export type Geste = 'avance' | 'attaque' | 'pouvoir' | 'touche' | 'chute';
interface Perso { arsenal?:Awaited<ReturnType<typeof arsenal>>; id: string; genre: string; g: THREE.Group; o: THREE.Object3D; socle: THREE.Object3D; corps: THREE.SkinnedMesh; normal: THREE.Material; efface: THREE.Material; u: ReglagePeau; a: Acteur; haut: number; ou: V3; tour: number; biais: number; recul: V3; tombe: boolean; lueurs: THREE.Sprite[] }
export interface Decor { scene: THREE.Scene; ch: GLTFLoader; socle: (col: string, vif: boolean) => THREE.Group; halo: THREE.SpriteMaterial; haloSuie: THREE.SpriteMaterial }
const K = 0.74, SOL = 0.005, DESSUS = 0.107;
const RANG: Record<string, [number, number]> = { heros: [2.0, 1.0], ennemi: [0.35, 1.02], boss: [-1.45, 1.75] };

export async function creerTroupe({ scene, ch, socle, halo, haloSuie }: Decor) {
  const M = creerMagie(scene), tous = new Map<string, Perso>(), recrues: Perso[] = [], modeles = new Map<string, THREE.Object3D>();
  let vu = 'tous', rival = true, tourne = true, choc = 0, lent = 0, nuit = 1, nuitVers = 1, nuitReste = 0, suite: ReturnType<typeof setTimeout>[] = [];
  const cree = (id: string, genre: string): Perso => {
    const o = clone(modeles.get(id)!); let corps!: THREE.SkinnedMesh; o.traverse((q: any) => { if (q.isMesh) corps = q; }); const brut = corps.material as THREE.MeshStandardMaterial, u = reglagePeau(), vole = id === 'nuee'; if (genre === 'heros') u.bord.value.set(4, 1.8, 0.4);
    const normal = peau(brut, true, u, false, vole), efface = peau(brut, true, u, true, vole); if (vole) corps.geometry = enEssaim(corps.geometry); corps.material = normal; corps.castShadow = corps.receiveShadow = true;
    const infos = corps.userData as Infos & { lueurs?: { os: string; p: [number, number, number] }[] }; corps.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, infos.taille / 2, 0), infos.taille * 0.62 + 0.5); // connue d'avance : les lampes qui ne le voient pas ne le redessinent plus
    o.scale.setScalar(K); const f = FICHES[id], a = new Acteur(o, infos, f.allure, f.garde); a.pied(DESSUS); const lueurs: THREE.Sprite[] = [];
    for (const l of infos.lueurs ?? []) { const s = new THREE.Sprite((genre === 'heros' || id === 'mere-suie' ? halo : haloSuie).clone()); s.position.set(...l.p); s.scale.setScalar(0.34); o.getObjectByName(l.os)?.add(s); lueurs.push(s); }
    const g = new THREE.Group(), s = socle(genre === 'heros' ? '#e8a531' : genre === 'boss' ? '#7a3df0' : '#4b2a9c', false); if (genre === 'boss') s.scale.set(1.5, 1, 1.5); g.add(o, s); g.position.y = SOL; scene.add(g);
    return { id, genre, g, o, socle: s, corps, normal, efface, u, a, haut: infos.taille * K + 0.11, ou: new THREE.Vector3(0, SOL, 0), tour: 0, biais: 0, recul: new THREE.Vector3(), tombe: false, lueurs };
  };
  await Promise.all(PERSONNAGES.map(async (p) => { modeles.set(p.id, (await ch.loadAsync(`/horde/3d/eteints/${p.id}.glb`)).scene); }));
  for (const p of PERSONNAGES) tous.set(p.id, cree(p.id, p.genre));
  await Promise.all([...tous.values()].filter(p=>p.genre==='heros').map(async p=>{
    p.arsenal=await arsenal(p.id,p.corps,ch,M);
  }));
  function equipe(id:string,e:Equipement){
    const p=tous.get(id);
    if(!p?.arsenal)return;
    place();
    p.arsenal.equipe(e);
    p.a.directionArme=e.alternative ? (id==='fournaud'?[-.21,.93,.32,1]:[-.34,.83,.44,1]) : undefined;
  }
  for (let i = 0; i < 2; i++) { const r = cree('mouche', 'ennemi'); r.g.visible = false; recrues.push(r); }
  const rang = (id: string): [number, number, number] => { const p = PERSONNAGES.find((q) => q.id === id)!, r = PERSONNAGES.filter((q) => q.genre === p.genre), i = r.indexOf(p) - (r.length - 1) / 2, [z, pas] = RANG[p.genre]; return [i * pas, z - Math.abs(i) * 0.07, -i * 0.06]; };
  const seul = () => tous.get(vu), face = () => { const p = seul(); return p && rival ? tous.get(FICHES[p.id].face)! : undefined; }, ecart = (p: Perso) => FICHES[p.id].ecart ?? 1.7;

  function place() {
    for (const t of suite) clearTimeout(t); suite = []; M.vide(); nuitVers = 1; nuitReste = 0; choc = lent = 0; for (const r of recrues) { r.g.visible = false; r.a.repose(); }
    const p = seul(), l = face();
    for (const q of tous.values()) { q.a.repose(); q.tombe = false; q.recul.set(0, 0, 0); q.u.coup.value.w = 0; q.socle.visible = true; q.g.visible = vu === 'tous' || q === p || q === l || q.genre === vu; const [x, z, t] = rang(q.id); q.ou.set(x, SOL, vu === 'tous' ? z : 0.6); q.tour = t; q.biais = 0; }
    if (p && l) { const d = ecart(p) / 2, s = p.genre === 'heros' ? 1 : -1; p.ou.set(-d * s, SOL, 0.6); p.tour = (Math.PI / 2) * s; p.biais = -0.38 * s; l.biais = 0.38 * s; l.ou.set(d * s, SOL, 0.6); l.tour = (-Math.PI / 2) * s; } else if (p) { p.ou.set(0, SOL, 0.6); p.tour = 0; }
    for (const q of tous.values()) { q.g.position.copy(q.ou); q.g.rotation.y = q.tour + q.biais; }
  }
  const flash = (q: Perso, c: C, f: number) => q.u.coup.value.set(c[0], c[1], c[2], Math.min(0.5, 0.26 * f));
  function touche(q: Perso, force = 1, c: C = OR, recul = 0.13, vers?: V3) { flash(q, c, force); if (q.tombe || (q.a.occupe && force < 0.6)) return; if (vers) q.recul.addScaledVector(vers, recul * force); q.a.joue(q.id === 'nuee' ? TOUCHE_ESSAIM : TOUCHE, 0.7); }
  function recrue(ou: V3, vers: V3, retard: number) {
    M.apres(retard, () => { const r = recrues.find((q) => !q.g.visible); if (!r) return; r.ou.set(ou.x, SOL, ou.z); r.g.position.copy(r.ou); r.tour = r.g.rotation.y = Math.atan2(vers.x, vers.z); r.g.visible = true; r.u.fond.value = 1; M.flaque(ou, { r: 0.7, duree: 1.1 }); M.suie(ou, 14, 0.26, 1.4);
      r.a.joue(RECRUE, 2.1, [[0.5, () => { const l = face(), p = r.g.position.clone().addScaledVector(vers, 0.75).setY(0.75); M.impact(p, VIOLET, 0.35, vers); if (l && l.g.position.distanceTo(p) < 1.2) touche(l, 0.8, VIOLET, 0.08, vers); }], [0.78, () => M.suie(r.g.position.clone().setY(0.5), 16, 0.28, 0.9)]], true); M.apres(2.15, () => { r.g.visible = false; r.a.repose(); }); });
  }
  function agit(p: Perso, quoi: 'attaque' | 'pouvoir') {
    const f = FICHES[p.id], act = quoi==='attaque' && p.arsenal?.etat.alternative ? secondeAttaque(p.id,p.arsenal.couleur) : f[quoi], l = face(), vers = new THREE.Vector3(Math.sin(p.tour), 0, Math.cos(p.tour)), cote = new THREE.Vector3(vers.z, 0, -vers.x), loin = l ? l.ou.clone().add(l.recul).distanceTo(p.ou) : 1.5;
    const but = (h = 0.5) => (l ? l.g.position.clone() : p.ou.clone().addScaledVector(vers, loin)).setY(h ? DESSUS + (l ? l.haut : 1.25) * h : 0.03);
    const s: Scene3 = { M, vers, cote, loin, taille: p.haut, but, sol: (d = 0, x = 0) => p.g.position.clone().addScaledVector(vers, d).addScaledVector(cote, x).setY(0.03), os: (n, q) => p.a.lieu(n, q), arme: (c = 'r', part = 1) => c==='r' && p.arsenal?.etat.alternative ? p.arsenal.bout(part) : p.a.lieu(`hand_${c}`, f.bout[c].map((x) => x * part)),
      touche: (force, c, recul) => { if (l) touche(l, force, c, recul, vers); }, attire: (d, duree) => { if (!l) return; const de = l.recul.clone(); M.vie(duree, (k) => l.recul.copy(de).addScaledVector(vers, -d * k * k * (3 - 2 * k))); }, lampes: (part, duree) => { nuitVers = part; nuitReste = duree; }, secousse: (x) => { choc = Math.max(choc, vu === 'tous' ? x * 0.4 : x); }, ralenti: (t) => { if (seul()) lent = Math.max(lent, t); }, meute: (ou, _, retard = 0) => recrue(ou, l ? l.g.position.clone().sub(ou).setY(0).normalize() : vers, retard), cachesocle: (oui) => { p.socle.visible = !oui; } };
    const cles = act.cles.map(([t, q, e]) => (q?.va && q.va[1] >= 9 ? [t, { ...q, va: [q.va[0], q.va[1] === 99 ? loin + 0.75 : loin + (p.id === 'nuee' ? -0.12 : 0.45)] }, e] : [t, q, e]) as Cle);
    if(quoi==='attaque' && p.arsenal && p.arsenal.etat.element!=='Neutre'){
      const c=p.arsenal.couleur, el = ({ Feu: 'feu', Eau: 'eau', Air: 'air', Terre: 'terre' } as const)[p.arsenal.etat.element as 'Feu']; element(s, el, act.duree);
      M.trainee(()=>s.arme(),()=>s.arme('r',.72),{c,duree:act.duree*.7});
      if (!M.el.actif) M.apres(act.duree*.48,()=>M.seme(15,{ou:s.but(),c,dans:.08,vite:.9,vie:.4,taille:.026}));
    }
    p.a.joue(cles, act.duree, act.faits.map(([t, h]) => [t, () => h(s)]), false, () => { p.socle.visible = true; });
  }
  /** Joue un geste sur le personnage choisi, ou sur tout le groupe affiché, avec un léger décalage. */
  function geste(quoi: Geste) {
    const l = seul() ? [seul()!] : [...tous.values()].filter((q) => q.g.visible);
    l.forEach((p, i) => {
      const lance = () => {
        if (p.tombe) releve(p);
        if (quoi === 'avance') { const poussiere = () => { M.fumee(p.g.position.clone().setY(0.05), 5, 0.12); if (p.genre !== 'heros') M.suie(p.g.position.clone().setY(0.08), 4, 0.12, 0.4); }; return p.a.joue(AVANCE(seul() ? 0.8 : 0.45), 1.5 + 0.9 / FICHES[p.id].allure.rythme, [[0.12, poussiere], [0.24, poussiere], [0.38, poussiere]]); }
        if (quoi === 'attaque' || quoi === 'pouvoir') return agit(p, quoi);
        if (quoi === 'touche') { const v = new THREE.Vector3(-Math.sin(p.tour), 0, -Math.cos(p.tour)), c = p.genre === 'heros' ? VIOLET : OR; M.impact(p.g.position.clone().setY(p.haut * 0.55).addScaledVector(v, -0.2), c, 0.5, v); return touche(p, 1.1, c, 0.12, v); }
        p.tombe = true; const c = p.genre === 'heros' ? VIOLET : OR; flash(p, c, 1.6); M.impact(p.g.position.clone().setY(p.haut * 0.55), c, 0.6);
        if (p.genre === 'heros') { p.a.joue(CHUTE_HEROS, 1.8, [[0.45, () => M.fumee(p.g.position.clone().setY(0.1), 6, 0.2)], [0.6, () => M.seme(40, { ou: p.a.lieu('spine_03'), dans: 0.12, c: OR, taille: 0.018, vie: 1.6, vite: 0.35, poids: -0.5 })]], true); return; }
        p.a.joue(p.id === 'nuee' ? CHUTE_ESSAIM : p.id === 'chaudiere' ? CHUTE_CHAUDIERE : CHUTE_ETEINT, p.genre === 'boss' ? 3 : 2, [[0.3, () => { M.flaque(p.g.position.clone(), { r: p.genre === 'boss' ? 1.4 : 0.8, duree: 2.4 }); }], [0.4, () => { M.jet(p.genre === 'boss' ? 1.6 : 1, p.genre === 'boss' ? 60 : 30, () => ({ ou: p.a.lieu('spine_01'), dans: p.haut * 0.24, sombre: true, forme: 1, c: [0.022, 0.018, 0.03], taille: 0.16, grossit: 2, vie: 1.3, vite: 0.5, poids: -0.7, force: 0.7 })); M.jet(1.2, 70, () => ({ ou: p.a.lieu('spine_01'), dans: p.haut * 0.24, c: VIOLET, taille: 0.016, vie: 1.2, vite: 0.4, poids: -0.8 })); if (p.genre === 'boss') { M.flash(p.a.lieu('spine_03'), VIOLET, 40, 1.6); M.onde(p.g.position.clone(), { c: VIOLET, r: 2.6, duree: 1 }); choc = 0.1; } }]], true);
      };
      if (l.length > 1) suite.push(setTimeout(lance, i * 140)); else lance();
    });
  }
  function releve(p: Perso) { p.tombe = false; p.a.repose(); }
  function image(dt0: number) {
    if (nuitReste > 0 && (nuitReste -= dt0) <= 0) nuitVers = 1; nuit += (nuitVers - nuit) * Math.min(1, dt0 * 5); choc *= Math.exp(-dt0 * 9); const dt = lent > 0 ? dt0 * 0.06 : dt0; lent -= dt0;
    for (const q of [...tous.values(), ...recrues]) { if (!q.g.visible) continue; q.a.maj(dt); q.arsenal?.anime(dt,!q.tombe); const p = q.a.pose, s = Math.sin(q.tour), c = Math.cos(q.tour); if (q.id !== vu || rival || !tourne) q.g.rotation.y = q.tour + q.biais; else if (!q.a.occupe) q.tour = q.g.rotation.y += dt * 0.5;
      if (!q.a.occupe) q.recul.multiplyScalar(Math.exp(-dt * 2.5)); q.g.position.set(q.ou.x + q.recul.x + s * p.va[1] + c * p.va[0], SOL - p.sombre[0] + p.saut[0] * K, q.ou.z + q.recul.z + c * p.va[1] - s * p.va[0]);
      const f = Math.max(0, p.f[0]), u = q.u; u.fond.value = f; u.essaim.value = p.e[0]; u.temps.value += dt; u.coup.value.w *= Math.exp(-dt0 * 7); q.corps.material = f > 0.002 ? q.efface : q.normal; q.corps.castShadow = f < 0.5; q.o.visible = f < 0.995;
      for (const l of q.lueurs) l.material.opacity = 0.34 * (1 - f) * (q.tombe ? 0.15 : 1); }
    M.maj(dt);
  }
  return { equipe, geste, image, M, get rival() { return !!face(); }, place, choisit(k: string) { vu = k; place(); }, adversaire(oui: boolean) { rival = oui; place(); }, tourne(oui: boolean) { tourne = oui; }, haut: () => Math.max(seul()?.haut ?? 0, face()?.haut ?? 0), haut1: () => seul()?.haut ?? 0, ecart: () => { const p = seul(); return p && face() ? ecart(p) : 0; }, get nuit() { return nuit; }, get choc() { return choc; },
    /** Prépare les matières d'effacement avant qu'elles ne servent, pour éviter un à-coup. */
    prepare(rendu: THREE.WebGLRenderer, camera: THREE.Camera) { for (const m of ['efface', 'normal'] as const) { for (const q of tous.values()) q.corps.material = q[m]; rendu.compile(scene, camera); } M.el.prepare(rendu, camera); M.vide(); },
    detruire() { for (const t of suite) clearTimeout(t); M.detruire(); for (const q of [...tous.values(), ...recrues]) { q.arsenal?.detruire(); q.normal.dispose(); q.efface.dispose(); } } };
}
export const NOMS_GESTES = (id: string) => ({ attaque: FICHES[id]?.attaque.nom ?? '', pouvoir: FICHES[id]?.pouvoir.nom ?? '' });
