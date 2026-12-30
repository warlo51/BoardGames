// Effets visuels : flammes, fumée, éclairs, impacts, magie. Les images viennent des textures de Mansuy, le mouvement est calculé ici.
import * as THREE from 'three';

export type Image3D = 'brume' | 'cercle' | 'eau' | 'eclair' | 'etincelles' | 'flamme' | 'fumee' | 'glace' | 'impact' | 'ombre';
const NOMS: Image3D[] = ['brume', 'cercle', 'eau', 'eclair', 'etincelles', 'flamme', 'fumee', 'glace', 'impact', 'ombre'];
export interface Lueur { os: string; p: [number, number, number]; c: string; t: number; f: 'flamme' | 'eclat' | 'glace' | 'lampe' | 'fente' }
interface Bouffee { taille?: number; vers?: number; duree?: number; monte?: number; tour?: number; force?: number; couleur?: string; miroir?: boolean; retard?: number; haut?: number }
type Anime = (duree: number, f: (t: number) => void) => Promise<void>;

export function creerEffets(scene: THREE.Scene, anime: Anime, halo: THREE.Texture) {
  const chargeur = new THREE.TextureLoader(), images = {} as Record<Image3D, THREE.Texture>, plan = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), cristal = new THREE.OctahedronGeometry(1, 0).scale(0.42, 1, 0.42);
  const pret = Promise.all(NOMS.map(async (n) => { const t = await chargeur.loadAsync(`/horde/effets/${n}.webp`); t.colorSpace = THREE.SRGBColorSpace; images[n] = t; })).catch((e) => console.error('effets', e)); // sans image, l'effet est simplement absent
  const opaque = (n: Image3D) => n === 'fumee' || n === 'brume' || n === 'eau'; // la fumée cache, la lumière s'ajoute
  function sprite(n: Image3D, couleur = '#ffffff') {
    const fond = opaque(n), s = new THREE.Sprite(new THREE.SpriteMaterial({ fog: false, map: images[n] ?? null, alphaMap: fond ? images[n] ?? null : null, color: couleur, transparent: true, depthWrite: false, blending: fond ? THREE.NormalBlending : THREE.AdditiveBlending, opacity: images[n] ? 1 : 0 }));
    if (fond) s.material.color.multiplyScalar(1.7); s.renderOrder = 19; return s;
  }
  const oter = (s: THREE.Sprite | THREE.Mesh) => { s.removeFromParent(); (s.material as THREE.Material).dispose(); };
  // une image qui grandit, monte, tourne et s'efface
  async function bouffee(n: Image3D, ou: THREE.Vector3, o: Bouffee = {}) {
    if (!images[n]) return; const { taille = 0.5, vers = 1.2, duree = 0.5, monte = 0, tour = 0, force = 1, couleur, retard = 0, haut = 1 } = o;
    if (retard) await anime(retard, () => {});
    const s = sprite(n, couleur), a = Math.random() * 6.28 * (tour ? 1 : 0), sens = o.miroir && Math.random() < 0.5 ? -1 : 1; s.position.copy(ou); s.scale.setScalar(0.001); scene.add(s);
    await anime(duree, (t) => { const k = 1 - (1 - t) ** 2, q = taille + (vers - taille) * k; s.scale.set(q * sens, q * haut, 1); s.position.y = ou.y + monte * k; s.material.rotation = a + tour * t; s.material.opacity = force * Math.min(1, t * 8) * (t > 0.35 ? 1 - (t - 0.35) / 0.65 : 1); }); oter(s);
  }
  function auSol(n: Image3D, x: number, z: number, couleur: string, taille: number, duree: number) {
    if (!images[n]) return; const m = new THREE.Mesh(plan, new THREE.MeshBasicMaterial({ fog: false, map: images[n], transparent: true, depthWrite: false, color: couleur, blending: THREE.AdditiveBlending })); m.position.set(x, 0.035, z); m.material.color.multiplyScalar(1.6); scene.add(m);
    void anime(duree, (t) => { m.rotation.y = t * 1.6; m.scale.setScalar(taille * (1 - (1 - Math.min(1, t * 4)) ** 3)); m.material.opacity = t > 0.5 ? (1 - t) / 0.5 : 1; }).then(() => oter(m));
  }
  // --- effets composés ---
  const p = (v: THREE.Vector3, y = 0) => v.clone().add(new THREE.Vector3(0, y, 0));
  const impact = (ou: THREE.Vector3, fort = false) => { void bouffee('impact', ou, { taille: 0.5, vers: fort ? 3 : 1.5, duree: fort ? 0.38 : 0.26, tour: 0.4 }); if (fort) { void bouffee('etincelles', ou, { taille: 0.5, vers: 3.2, duree: 0.5, tour: 0.2 }); void bouffee('fumee', ou, { taille: 0.5, vers: 1.5, duree: 0.9, monte: 0.5, force: 0.35, miroir: true, retard: 0.08 }); } };
  const etincelles = (ou: THREE.Vector3, taille = 1.6) => void bouffee('etincelles', ou, { taille: 0.2, vers: taille, duree: 0.42, tour: 0.3 });
  const explosion = (ou: THREE.Vector3) => { void bouffee('impact', ou, { taille: 1.4, vers: 6.5, duree: 0.45, tour: 0.3 }); void bouffee('etincelles', ou, { taille: 1, vers: 7, duree: 0.75, tour: 0.3 }); for (let i = 0; i < 5; i++) { const a = i * 1.26, q = p(ou, -0.5).add(new THREE.Vector3(Math.cos(a) * 0.8, 0, Math.sin(a) * 0.8)); void bouffee('flamme', q, { taille: 0.7, vers: 1.9, duree: 0.6, monte: 0.6, miroir: true, retard: i * 0.03 }); void bouffee('fumee', p(q, 0.5), { taille: 1, vers: 3.2, duree: 1.9, monte: 1.6, force: 0.55, miroir: true, retard: 0.18 + i * 0.05 }); } };
  const foudre = (ou: THREE.Vector3, taille = 1.9) => { void bouffee('eclair', p(ou, taille * 0.32), { taille, vers: taille * 1.05, duree: 0.16, miroir: true }); void bouffee('eclair', p(ou, taille * 0.3), { taille: taille * 0.9, vers: taille, duree: 0.24, miroir: true, retard: 0.11 }); void bouffee('etincelles', ou, { taille: 0.2, vers: 0.9, duree: 0.35, couleur: '#7fb4ff', retard: 0.05 }); };
  const feu = (ou: THREE.Vector3) => { void bouffee('flamme', p(ou, 0.25), { taille: 0.6, vers: 1.9, duree: 0.55, monte: 0.45, miroir: true }); etincelles(p(ou, 0.3), 2); void bouffee('fumee', p(ou, 0.7), { taille: 0.5, vers: 1.6, duree: 1.2, monte: 0.8, force: 0.4, miroir: true, retard: 0.2 }); };
  const noir = (ou: THREE.Vector3) => { for (let i = 0; i < 3; i++) void bouffee('ombre', p(ou, 0.35 + i * 0.12).add(new THREE.Vector3((i - 1) * 0.28, 0, 0)), { taille: 0.7, vers: 1.6, duree: 0.85, monte: 0.45, miroir: true, retard: i * 0.07, couleur: '#c8ffc0' }); };
  const gel = (ou: THREE.Vector3) => { for (let i = 0; i < 4; i++) void bouffee('glace', p(ou, 0.3).add(new THREE.Vector3(Math.cos(i * 1.7) * 0.3, i * 0.08, Math.sin(i * 1.7) * 0.3)), { taille: 0.35, vers: 1.1, duree: 0.45, tour: 0.5, retard: i * 0.04 }); void bouffee('brume', p(ou, 0.1), { taille: 0.8, vers: 2, duree: 1, force: 0.6 }); };
  const eclabousse = (ou: THREE.Vector3, taille = 0.8) => void bouffee('eau', p(ou, taille * 0.32), { taille: taille * 0.5, vers: taille, duree: 0.34, force: 0.75, miroir: true });
  const poussiere = (ou: THREE.Vector3) => void bouffee('fumee', p(ou, 0.25), { taille: 0.4, vers: 1.3, duree: 0.9, monte: 0.25, force: 0.32, miroir: true });

  // --- effets permanents : feux au sol, flammes et éclats portés, nappes de brume ---
  type Vivant = { o: THREE.Object3D; maj: (t: number) => void };
  const vivants = new Set<Vivant>();
  function flamme(taille: number) { // deux images croisées, qui ne vacillent pas ensemble
    const g = new THREE.Group(), a = sprite('flamme'), b = sprite('flamme'), h = Math.random() * 9; for (const s of [a, b]) s.center.set(0.5, 0.12); g.add(a, b); const l = new THREE.Sprite(new THREE.SpriteMaterial({ fog: false, map: halo, color: '#ff9a50', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })); l.position.y = taille * 0.35; g.add(l);
    vivants.add({ o: g, maj: (t) => { const k = Math.sin(t * 9 + h) * 0.5 + Math.sin(t * 14.3 + h * 2) * 0.5, q = Math.sin(t * 11.7 + h * 3); for (const s of [a, b]) if (!s.material.map && images.flamme) { s.material.map = images.flamme; s.material.needsUpdate = true; } a.scale.set(taille * (1 + 0.07 * q), taille * (1.12 + 0.13 * k), 1); b.scale.set(-taille * (0.92 - 0.08 * k), taille * (1 - 0.16 * q), 1); a.material.rotation = 0.06 * q; b.material.rotation = -0.07 * k; a.material.opacity = 0.62 + 0.2 * k; b.material.opacity = 0.55 - 0.18 * k; l.scale.setScalar(taille * (1.7 + 0.12 * k)); } }); return g;
  }
  function lueur(l: Lueur) { // ce qu'un personnage porte de lumineux ; la taille est donnée dans le repère du modèle
    if (l.f === 'flamme') return flamme(l.t * 3.4);
    const g = new THREE.Group(), s = new THREE.Sprite(new THREE.SpriteMaterial({ fog: false, map: halo, color: l.c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })), h = Math.random() * 9; g.add(s);
    if (l.f === 'eclat') {
      const c = new THREE.Mesh(cristal, new THREE.MeshBasicMaterial({ color: new THREE.Color(l.c).multiplyScalar(0.75) })); c.scale.setScalar(l.t); g.add(c); s.scale.setScalar(l.t * 6); s.material.opacity = 0.5;
      vivants.add({ o: g, maj: (t) => { c.rotation.y = t * 1.3 + h; c.position.y = Math.sin(t * 2 + h) * l.t * 0.25; } });
    } else { s.scale.setScalar(l.t * (l.f === 'lampe' ? 11 : 9)); s.material.opacity = 1; vivants.add({ o: g, maj: (t) => { s.material.opacity = 0.85 + 0.15 * Math.sin(t * 3 + h); } }); }
    return g;
  }
  const nappes: { s: THREE.Sprite; x: number; z: number; h: number }[] = [];
  void pret.then(() => { if (images.brume) for (const [x, z, t] of [[-6.8, -2.3, 4.6], [2.4, -4.6, 3.6], [6.8, -1.8, 4.4], [-2.5, 4.6, 4.2], [3.5, 1.4, 3.8]]) { const s = sprite('brume', '#8fa3b5'); s.renderOrder = 3; s.scale.set(t, t * 0.75, 1); s.position.set(x, 0.42, z); s.material.opacity = 0; scene.add(s); nappes.push({ s, x, z, h: x * 3 + z }); } });
  function maj(t: number) {
    for (const v of vivants) { let r: THREE.Object3D | null = v.o; while (r && r !== scene) r = r.parent; if (r) v.maj(t); else { v.o.traverse((q: any) => q.material?.dispose()); vivants.delete(v); } } // l'effet disparaît avec son porteur
    for (const n of nappes) { n.s.position.x = n.x + Math.sin(t * 0.07 + n.h) * 1.3; n.s.material.opacity = 0.16 + 0.07 * Math.sin(t * 0.19 + n.h * 2); }
  }
  return { pret, bouffee, auSol, impact, etincelles, explosion, foudre, feu, noir, gel, eclabousse, poussiere, flamme, lueur, maj, sprite, detruire: () => { for (const t of Object.values(images)) t.dispose(); plan.dispose(); cristal.dispose(); } };
}
