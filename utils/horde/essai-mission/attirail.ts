// Ce que les héros tiennent et portent en plus de leur matériel : armes communes, main gauche, plastron (tâche 47). Modèles fabriqués par IllustrationLab, au double de leur taille.
import * as THREE from 'three';
import type { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { peinture, sculpte } from '../sculpture';
import type { Acteur, Infos } from '../acteur';
import type { Magie } from '../magie';
import { eclatRang } from '../arsenal';
import { PERSOS, type Piece } from './equipement';

const TAILLE = 0.5, LUEURS: Record<string, [number, number, number, number]> = { 'lame-feu': [0, 0.42, 0, 0.5], 'lance-lueurs': [0, 0.28, 0.1, 0.42], 'fronde-braises': [0, 0.45, 0, 0.4], 'soufflet-etincelles': [0, 0.5, 0, 0.3], 'souffle-brasier': [0, 0.58, 0, 0.5], 'volet-phare': [0, 0, 0.1, 0.55], 'lanterne-poing': [0, -0.19, 0, 0.6] };
/** Arme levée de la main gauche, et bras plié derrière un bouclier ou une lanterne. */
const ARME_G = [0.36, 0.92, 0.1, 1], BRAS_G = { bg: [0.5, -0.72, 0.4], ag: [0.05, 0.32, 0.94] }, BRAS_LANTERNE = { bg: [0.62, -0.72, 0.2], ag: [0.35, 0.28, 0.9] };

const mesure = (o: THREE.Object3D) => { let h = 0.3; o.traverse((q) => { if (q instanceof THREE.Mesh) { q.geometry.boundingBox ?? q.geometry.computeBoundingBox(); h = Math.max(h, Math.min(1.4, q.geometry.boundingBox!.max.y)); } }); return h; };
export function creerAttirail(ch: GLTFLoader, halo: THREE.SpriteMaterial, M?: Magie) {
  const mat = peinture(), moules = new Map<string, Promise<THREE.BufferGeometry>>(), eclat = halo.clone(); eclat.color.set('#ffb45a').multiplyScalar(1.5);
  /** Un exemplaire à sa taille, prise à l'origine, objet vers le haut, face devant. */
  async function commun(id: string) {
    if (!moules.has(id)) moules.set(id, ch.loadAsync(`/horde/3d/decor/equip-${id}.glb`).then((g) => sculpte(g.scene)));
    const o = new THREE.Mesh(await moules.get(id)!, mat), g = new THREE.Group(); o.scale.setScalar(TAILLE); o.castShadow = o.receiveShadow = true; g.add(o); const l = LUEURS[id]; if (l) { const s = new THREE.Sprite(eclat); s.position.set(l[0], l[1], l[2]); s.scale.setScalar(l[3]); g.add(s); } g.userData.haut = o.geometry.boundingBox?.max.y ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox!.max.y); g.userData.haut *= TAILLE; return g;
  }
  /** Ce qui tient à un héros : `gauche` suit sa main et reste droit, `plastron` se pose sur sa poitrine. */
  function habille(objet: THREE.Object3D, corps: THREE.SkinnedMesh, a: Acteur, prise: [number, number, number]) {
    const os = (n: string) => corps.skeleton.getBoneByName(n)!, infos = corps.userData as Infos & { paume_l: number[] }, pivot = new THREE.Group(), droit = new THREE.Group(), buste = new THREE.Group(), v = new THREE.Vector3();
    const y = new THREE.Vector3().fromArray(infos.axe_l).negate().normalize(), x = new THREE.Vector3().fromArray(infos.paume_l).normalize(), z = x.clone().cross(y).normalize(); x.crossVectors(y, z); pivot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); pivot.position.fromArray(prise); os('hand_l').add(pivot); objet.add(droit);
    // la poitrine : le point le plus en avant, au milieu, à hauteur du haut du dos
    const S = corps.skeleton, i = S.bones.indexOf(os('spine_03') as THREE.Bone), base = v.setFromMatrixPosition(S.boneInverses[i].clone().invert()).clone(), pos = corps.geometry.getAttribute('position'), index = corps.geometry.getIndex()!; let avant = 0; for (let k = 0; k < index.count; k++) { const n = index.getX(k); if (Math.abs(pos.getX(n)) < 0.07 && Math.abs(pos.getY(n) - base.y - 0.02) < 0.1) avant = Math.max(avant, pos.getZ(n)); } buste.position.set(0, -0.1, avant - base.z + 0.02); buste.scale.setScalar(infos.taille > 1.95 || objet.userData.large ? 0.95 : 0.74); os('spine_03').add(buste);
    let cles = ['', ''], bouclier = false, arme: THREE.Object3D | null = null, rang = 0, el = 'neutre', brille = 1, aura: ReturnType<Magie['el']['aura']> | undefined, peaux: THREE.Object3D[] = [];
    const haut = () => arme ? (arme.userData.haut as number | undefined) ?? (arme.userData.haut = mesure(arme)) : 0, bout = (part = 1) => arme ? pivot.localToWorld(new THREE.Vector3(0, haut() * part, 0)) : null;
    /** L'élément de la main gauche vit sur l'arme, comme à droite. */
    const anime = () => { for (const p of peaux) p.removeFromParent(); peaux = []; aura?.detruire(); aura = undefined; if (!M || !arme || el === 'neutre') return; aura = M.el.aura(el as 'feu'); const l: THREE.Mesh[] = []; arme.traverse((o) => { if (o instanceof THREE.Mesh) l.push(o); }); for (const o of l) { const m = new THREE.Mesh(o.geometry, aura.peau); m.frustumCulled = false; m.renderOrder = 15; o.add(m); peaux.push(m); } };
    const pose = async (ou: THREE.Group, rang: 0 | 1, cle: string, fait: () => Promise<THREE.Object3D>) => { const q = await fait(); if (cles[rang] === cle) { ou.clear(); ou.add(q); } };
    return {
      /** Met à jour la main gauche et la protection. `propre` fabrique l'arme personnelle demandée. */
      met(gauche: Piece | undefined, corpsP: Piece | undefined, propre: (id: string) => Promise<THREE.Object3D>) {
        const id = gauche?.id ?? '', prot = corpsP?.id === 'plastron-casseroles' ? corpsP.id : ''; bouclier = id === 'bouclier-volet' || id === 'volet-phare'; const suspendu = bouclier || id === 'lanterne-poing';
        if (rang !== (gauche?.rang ?? 0) || el !== (gauche?.el ?? 'neutre')) { rang = gauche?.rang ?? 0; el = gauche?.el ?? 'neutre'; anime(); }
        if (cles[0] !== id) { cles[0] = id; arme = null; anime(); pivot.clear(); droit.clear(); if (id) void pose(suspendu ? droit : pivot, 0, id, () => (PERSOS[id] ? propre(id) : commun(id)).then((o) => { if (cles[0] === id && !suspendu) { arme = o; anime(); } return o; })).catch((e) => console.error(e)); a.directionGauche = id && !suspendu ? ARME_G : undefined; a.brasGauche = !suspendu ? undefined : bouclier ? BRAS_G : BRAS_LANTERNE; }
        if (cles[1] !== prot) { cles[1] = prot; buste.clear(); if (prot) void pose(buste, 1, prot, () => commun(prot)).catch((e) => console.error(e)); }
      },
      bout,
      suit(dt = 0, actif = true) { if (arme && M) { if (rang && actif && (brille -= dt) <= 0) brille = eclatRang(M, bout(0.35 + Math.random() * 0.6)!, rang); aura?.montre(actif && M.el.actif); for (const p of peaux) p.visible = actif && M.el.actif; if (aura && actif && M.el.actif) aura.maj(dt, pivot.getWorldPosition(new THREE.Vector3()), bout(0.96)!, pivot, haut()); } if (!droit.children.length) return; pivot.getWorldPosition(droit.position); objet.worldToLocal(droit.position); if (bouclier) { droit.position.z += 0.1; droit.position.y += 0.1; droit.position.x += 0.1; droit.rotation.y = 0.28; } else droit.rotation.y = 0; },
      retire() { cles = ['', '']; arme = null; anime(); pivot.clear(); droit.clear(); buste.clear(); },
    };
  }
  return { commun, habille, detruire() { mat.dispose(); eclat.dispose(); for (const m of moules.values()) void m.then((g) => g.dispose()).catch(() => {}); } };
}
