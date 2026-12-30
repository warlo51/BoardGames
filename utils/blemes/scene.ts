// Le plateau en 3D : affichage, caméra au doigt, animations. Ne décide d'aucune règle.
import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { bleme, coffre, coffreOuvert, heros } from './figurines';
import { bus, enseignes, sol, texture, ville, wx, wz } from './decor';
import { BOUCHES, CAISSES, H, HEROS, L, LAMPES, TRANSFO, allumee, resistance, voit } from './regles';
import type { Case, Etat, Fait, HerosId, Sorte } from './regles';

export interface Marques { cases: number[]; cibles: Map<number, boolean>; gestes: Case[]; heros: HerosId | null; visee: boolean }
export type Tape = { quoi: 'bleme'; id: number } | { quoi: 'heros'; id: HerosId } | { quoi: 'geste'; ou: Case } | { quoi: 'case'; ou: Case };
type Pion = { g: THREE.Group; corps: THREE.Mesh; badge?: THREE.Sprite; phase: number; sorte?: Sorte };

export function creerScene(toile: HTMLCanvasElement, options: { tape: (t: Tape) => void; son: (s: any) => void }) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFShadowMap;
  rendu.shadowMap.autoUpdate = false;
  let demo = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 90);
  scene.add(new THREE.HemisphereLight('#a9b6ff', '#4b3a6b', 1.55));
  const lune = new THREE.DirectionalLight('#b9c8ff', 1.75);
  lune.position.set(-7, 13, 5);
  lune.castShadow = true;
  lune.shadow.mapSize.set(1536, 1536);
  lune.shadow.bias = -0.0012; lune.shadow.normalBias = 0.02; lune.shadow.intensity = 0.75;
  Object.assign(lune.shadow.camera, { left: -11, right: 11, top: 10, bottom: -10, near: 2, far: 32 });
  scene.add(lune);

  // La lumière des lampadaires est peinte sur une petite carte, case par case : elle suit exactement les règles
  // (les murs l'arrêtent) et coûte le même prix pour une ou dix lampes.
  const carte = document.createElement('canvas'); carte.width = L * 16; carte.height = H * 16;
  const pinceau = carte.getContext('2d')!;
  const lumiere = new THREE.CanvasTexture(carte); lumiere.flipY = false; lumiere.colorSpace = THREE.SRGBColorSpace;
  const uLum = { value: lumiere };
  const degrade = new THREE.DataTexture(new Uint8Array([95, 150, 215, 255]), 4, 1, THREE.RedFormat); degrade.needsUpdate = true;
  degrade.minFilter = degrade.magFilter = THREE.NearestFilter;
  function eclairer<T extends THREE.Material>(m: T): T {
    m.onBeforeCompile = (s) => {
      s.uniforms.uLum = uLum;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMonde;').replace('#include <project_vertex>', '#include <project_vertex>\nvMonde = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMonde; uniform sampler2D uLum;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nvec2 q = vec2((vMonde.x + ${L / 2}.) / ${L}., (vMonde.z + ${H / 2}.) / ${H}.); if (q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) reflectedLight.directDiffuse += diffuseColor.rgb * texture2D(uLum, q).rgb * 1.25 * (1. - smoothstep(1.2, 2.6, vMonde.y) * .6);`);
    };
    return m;
  }
  const encre = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: degrade }); eclairer(encre);
  const contour = (e: number) => {
    const m = new THREE.MeshBasicMaterial({ color: '#0e0c22', side: THREE.BackSide });
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bord;').replace('#include <begin_vertex>', `vec3 transformed = position + bord * ${e.toFixed(4)};`); };
    m.customProgramCacheKey = () => `contour${e}`;
    return m;
  };
  const traitFin = contour(0.014), trait = contour(0.02), traitVif = contour(0.036); traitVif.color.set('#ffffff');
  function piece(geo: THREE.BufferGeometry, t = trait, ombre = true) {
    const g = new THREE.Group(), corps = new THREE.Mesh(geo, encre), bord = new THREE.Mesh(geo, t);
    corps.castShadow = ombre; corps.receiveShadow = true;
    g.add(corps, bord);
    return { g, corps, bord };
  }

  // --- décor fixe ---
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(L, H), eclairer(new THREE.MeshToonMaterial({ map: sol(), gradientMap: degrade })));
  plan.rotation.x = -Math.PI / 2; plan.receiveShadow = true; scene.add(plan);
  const v = ville(); scene.add(piece(v.solide, traitFin).g);
  const vitres = new THREE.Mesh(v.verre, new THREE.MeshBasicMaterial({ color: '#9fe4ff', transparent: true, opacity: 0.2, depthWrite: false })); scene.add(vitres);
  scene.add(enseignes((t) => eclairer(new THREE.MeshToonMaterial({ map: t, gradientMap: degrade }))));
  const leBus = piece(bus()).g; leBus.position.set(wx(12.5), 0, wz(11)); scene.add(leBus);
  const geoCoffre = coffre(), geoOuvert = coffreOuvert();
  const coffres = CAISSES.map((c, i) => { const p = piece(geoCoffre, traitFin); p.g.position.set(wx(c.x), 0, wz(c.y)); p.g.rotation.y = c.x === 0 || c.x === 5 ? 0.5 : c.x === 15 ? -0.5 : (i % 3) * 0.2; scene.add(p.g); return p; });

  // --- petites images dessinées : pastilles, onomatopées, halos ---
  const images = new Map<string, THREE.Texture>();
  function image(cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) {
    if (!images.has(cle)) { const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d')!); images.set(cle, texture(c)); }
    return images.get(cle)!;
  }
  const affiche = (map: THREE.Texture, devant = true, fusion: THREE.Blending = THREE.NormalBlending) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: !devant, depthWrite: false, transparent: true, blending: fusion })); if (devant) s.renderOrder = 10; return s; };
  const pastille = (n: number, fond: string, texte: string) => image(`n${n}${fond}`, 96, 96, (g) => {
    g.fillStyle = '#0e0c22'; g.beginPath(); g.arc(48, 48, 44, 0, 7); g.fill(); g.fillStyle = fond; g.beginPath(); g.arc(48, 48, 37, 0, 7); g.fill();
    g.fillStyle = texte; g.font = '700 60px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 48, 52);
  });
  const halo = image('halo', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, '#ffe9b0cc'); r.addColorStop(0.3, '#ffb84a55'); r.addColorStop(1, '#ff9a2a00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const brume = image('brume', 256, 128, (g) => { for (let i = 0; i < 9; i++) { const x = 50 + ((i * 47) % 156), y = 50 + ((i * 29) % 34), r = g.createRadialGradient(x, y, 2, x, y, 46); r.addColorStop(0, '#c4ccff40'); r.addColorStop(1, '#c4ccff00'); g.fillStyle = r; g.fillRect(0, 0, 256, 128); } });
  const bulle = (mot: string, fond: string) => image(`b${mot}`, 320, 220, (g) => {
    g.translate(160, 110); g.rotate(-0.1); g.beginPath();
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, r = i % 2 ? 0.66 : 1; g.lineTo(Math.cos(a) * 150 * r, Math.sin(a) * 100 * r); }
    g.closePath(); g.fillStyle = fond; g.fill(); g.lineWidth = 9; g.strokeStyle = '#0e0c22'; g.lineJoin = 'round'; g.stroke();
    g.font = 'italic 900 78px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeText(mot, 0, 4, 220); g.fillStyle = '#ffffff'; g.fillText(mot, 0, 4, 220);
  });

  const globe = new THREE.SphereGeometry(0.1, 12, 10);
  const lampes = LAMPES.map((l) => {
    const m = new THREE.Mesh(globe, new THREE.MeshBasicMaterial({ color: '#4a5278' })); m.position.set(wx(l.x) - 0.4, 1.6, wz(l.y) - 0.38); m.scale.set(1, 1.25, 1);
    const s = affiche(halo, false, THREE.AdditiveBlending); s.scale.setScalar(1.8); s.position.copy(m.position); scene.add(m, s);
    return { m, s, force: 0, but: 0 };
  });
  const voyants = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.04), new THREE.MeshBasicMaterial({ color: '#2f4d44' })); m.position.set(wx(TRANSFO.x) + 0.06 + i * 0.13, 0.76, wz(TRANSFO.y) + 0.32); scene.add(m); return m; });
  const bouches = BOUCHES.map((b) => {
    const s = affiche(brume, false); s.scale.set(2.6, 1.3, 1); s.position.set(wx(b.x), 0.45, wz(b.y)); scene.add(s);
    const n = affiche(pastille(1, '#7a5cff', '#ffffff')); n.scale.setScalar(0.62); n.position.set(wx(b.x), 1.55, wz(b.y)); scene.add(n);
    return { s, n };
  });
  let feux: { x: number; y: number; m: THREE.Mesh; s: THREE.Sprite; force: number }[] = [];

  // --- repères au sol ---
  const carre = image('carre', 128, 128, (g) => { g.fillStyle = '#ffffff55'; g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.roundRect(9, 9, 110, 110, 24); g.fill(); g.stroke(); });
  const dalles = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: carre, transparent: true, depthWrite: false, color: '#6fd8ff' }), L * H);
  dalles.count = 0; dalles.position.y = 0.022; dalles.frustumCulled = false; scene.add(dalles);
  const anneau = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); anneau.position.y = 0.03; anneau.visible = false; scene.add(anneau);
  const loupe = image('geste', 96, 96, (g) => { g.fillStyle = '#0e0c22'; g.beginPath(); g.arc(48, 48, 45, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(48, 48, 38, 0, 7); g.fill(); g.fillStyle = '#0e0c22'; g.beginPath(); g.moveTo(28, 38); g.lineTo(68, 38); g.lineTo(48, 68); g.fill(); });
  const fleches = Array.from({ length: 8 }, () => { const s = affiche(loupe); s.scale.setScalar(0.55); s.visible = false; scene.add(s); return s; });

  // --- figurines ---
  const geos = new Map<string, THREE.BufferGeometry>();
  const geo = (cle: string, f: () => THREE.BufferGeometry) => { if (!geos.has(cle)) geos.set(cle, f()); return geos.get(cle)!; };
  const pionsH = new Map<HerosId, Pion & { bord: THREE.Mesh }>(), pionsB = new Map<number, Pion>();
  let etat: Etat | null = null, marques: Marques = { cases: [], cibles: new Map(), gestes: [], heros: null, visee: false };

  // --- moteur d'animation ---
  const reglage = { vitesse: 1 };
  const anims = new Set<(dt: number) => boolean>();
  let ombres = 2;
  const anime = (duree: number, f: (t: number) => void) => new Promise<void>((ok) => { let t = 0; anims.add((dt) => { t = Math.min(1, t + dt / duree); f(t); if (t >= 1) ok(); return t >= 1; }); });
  const doux = (t: number) => t * t * (3 - 2 * t);
  const attendre = (s: number) => anime(s, () => {});
  const tourner = (g: THREE.Group, vers: Case) => { const dx = wx(vers.x) - g.position.x, dz = wz(vers.y) - g.position.z; if (Math.hypot(dx, dz) > 0.05) g.rotation.y = Math.atan2(dx, dz); };
  async function saute(p: Pion, chemin: Case[], duree: number, son = true) {
    for (const c of chemin) {
      tourner(p.g, c);
      const x = p.g.position.x, z = p.g.position.z;
      await anime(duree, (t) => { const k = doux(t); p.g.position.set(x + (wx(c.x) - x) * k, Math.sin(t * Math.PI) * 0.26, z + (wz(c.y) - z) * k); p.corps.parent!.scale.y = 1 + Math.sin(t * Math.PI) * 0.07 - (t > 0.85 ? (1 - Math.abs(t - 0.93) / 0.07) * 0.1 : 0); });
      p.g.scale.y = 1;
      if (son) options.son('pas');
    }
  }
  async function fente(g: THREE.Group, vers: Case, force = 0.42) {
    tourner(g, vers);
    const x = g.position.x, z = g.position.z, dx = wx(vers.x) - x, dz = wz(vers.y) - z, d = Math.hypot(dx, dz) || 1;
    await anime(0.13, (t) => { g.position.x = x - (dx / d) * 0.12 * t; g.position.z = z - (dz / d) * 0.12 * t; g.rotation.x = -0.16 * t; });
    await anime(0.07, (t) => { const k = -0.12 + (force + 0.12) * t; g.position.x = x + (dx / d) * k; g.position.z = z + (dz / d) * k; g.rotation.x = -0.16 + 0.5 * t; });
    void anime(0.2, (t) => { const k = force * (1 - doux(t)); g.position.x = x + (dx / d) * k; g.position.z = z + (dz / d) * k; g.rotation.x = 0.34 * (1 - t); });
  }
  let secousse = 0;
  function crie(mot: string, ou: THREE.Vector3, fond = '#e4372e', taille = 1.5) {
    const s = affiche(bulle(mot, fond)); s.position.copy(ou); s.renderOrder = 20; scene.add(s);
    void anime(0.75, (t) => { const k = t < 0.15 ? 0.4 + (t / 0.15) * 0.8 : 1.2 - Math.min(0.2, (t - 0.15) * 1.5); s.scale.set(taille * k, taille * 0.69 * k, 1); s.position.y = ou.y + t * 0.25; s.material.opacity = t > 0.7 ? (1 - t) / 0.3 : 1; }).then(() => { scene.remove(s); s.material.dispose(); });
  }
  const eclat = new THREE.IcosahedronGeometry(0.07, 0);
  function eparpille(ou: THREE.Vector3, couleur: string, n = 9) {
    const m = new THREE.InstancedMesh(eclat, new THREE.MeshBasicMaterial({ color: couleur }), n), o = new THREE.Object3D(); m.frustumCulled = false; scene.add(m);
    const v = Array.from({ length: n }, (_, i) => [Math.cos(i * 2.4) * (0.7 + Math.random()), 1.6 + Math.random() * 1.6, Math.sin(i * 2.4) * (0.7 + Math.random())]);
    void anime(0.65, (t) => { v.forEach(([a, b, c], i) => { const s = t * 0.65; o.position.set(ou.x + a * s, Math.max(0.04, ou.y + b * s - 5 * s * s), ou.z + c * s); o.rotation.set(t * 9, t * 7 + i, 0); o.scale.setScalar(1 - t * 0.8); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }).then(() => { scene.remove(m); (m.material as THREE.Material).dispose(); m.dispose(); });
  }

  // --- caméra ---
  const cam = new MapControls(camera, toile);
  cam.enableDamping = true; cam.dampingFactor = 0.12; cam.minDistance = 6; cam.maxDistance = 34; cam.maxPolarAngle = 1.2; cam.minPolarAngle = 0.15; cam.zoomSpeed = 1.1; cam.rotateSpeed = 0.7;
  cam.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
  camera.position.set(9, 17, 21); cam.target.set(0, 0, 0);
  let vol = 0, marge = 0, cote = 0;
  function viser(c: Case, distance?: number) {
    const n = ++vol, a = cam.target.clone(), b = new THREE.Vector3(wx(c.x), 0, wz(c.y)), d0 = camera.position.distanceTo(cam.target), d1 = distance ?? Math.min(d0, 17);
    return anime(0.55, (t) => { if (n !== vol) return; const k = doux(t), dir = camera.position.clone().sub(cam.target).normalize(); cam.target.lerpVectors(a, b, k); camera.position.copy(cam.target).addScaledVector(dir, d0 + (d1 - d0) * k); });
  }
  cam.addEventListener('start', () => { vol++; });
  function cadrer(c: Case) { demo = false; dimensionner(); const p = toile.clientHeight > toile.clientWidth; camera.position.set(wx(c.x) + 0.5, 12.5, wz(c.y) + 10); cam.target.set(wx(c.x), 0, wz(c.y)); return viser(c, p ? 17 : 14); }

  // --- toucher : la figurine ou le repère le plus proche du doigt, sinon la case ---
  const appuis = new Map<number, { x: number; y: number; t: number }>();
  let bouge = false;
  const projette = (x: number, y: number, z: number) => { const p = new THREE.Vector3(x, y, z).project(camera), r = toile.getBoundingClientRect(); return { x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height }; };
  const bas = (e: PointerEvent) => { appuis.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() }); if (appuis.size > 1) bouge = true; else bouge = false; };
  const haut = (e: PointerEvent) => {
    const a = appuis.get(e.pointerId); appuis.delete(e.pointerId);
    if (!a || bouge || !etat || Math.hypot(e.clientX - a.x, e.clientY - a.y) > 10 || performance.now() - a.t > 600) return;
    const r = toile.getBoundingClientRect(), rayon = new THREE.Raycaster();
    rayon.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const p = rayon.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
    const c = p && { x: Math.round(p.x + (L - 1) / 2), y: Math.round(p.z + (H - 1) / 2) };
    const dansPlan = c && c.x >= 0 && c.y >= 0 && c.x < L && c.y < H;
    if (marques.visee) { if (dansPlan) options.tape({ quoi: 'case', ou: c }); return; }
    const libre = !!dansPlan && marques.cases.includes(c!.y * L + c!.x); // case bleue touchée : les figurines voisines ne doivent pas voler l'appui
    const choix: { t: Tape; d: number }[] = [];
    const pres = (t: Tape, x: number, y: number, z: number, max: number) => { const q = projette(x, y, z), d = Math.hypot(q.x - e.clientX, q.y - e.clientY); if (d < max) choix.push({ t, d }); };
    for (const [id, q] of pionsB) pres({ quoi: 'bleme', id }, q.g.position.x, 0.6, q.g.position.z, marques.cibles.has(id) ? (libre ? 22 : 34) : libre ? 9 : 22);
    for (const [id, q] of pionsH) if (q.g.visible && id !== marques.heros) pres({ quoi: 'heros', id }, q.g.position.x, 0.6, q.g.position.z, libre ? 11 : 26);
    for (const g of marques.gestes) { pres({ quoi: 'geste', ou: g }, wx(g.x), 1.4, wz(g.y), libre ? 22 : 30); if (!libre) pres({ quoi: 'geste', ou: g }, wx(g.x), 0.3, wz(g.y), 24); }
    choix.sort((x, y) => x.d - y.d);
    if (choix[0]) options.tape(choix[0].t); else if (dansPlan) options.tape({ quoi: 'case', ou: c });
  };
  const annule = (e: PointerEvent) => { appuis.delete(e.pointerId); };
  toile.addEventListener('pointerdown', bas); toile.addEventListener('pointerup', haut); toile.addEventListener('pointercancel', annule);

  // --- mise en accord avec l'état ---
  function pionBleme(id: number, sorte: Sorte, x: number, y: number) {
    const k = id % (sorte === 'souffleur' ? 1 : sorte === 'cavaleur' ? 2 : 3), p = piece(geo(sorte + k, () => bleme(sorte, k)));
    p.g.position.set(wx(x), 0, wz(y)); p.g.rotation.y = Math.random() * 6; scene.add(p.g);
    const badge = affiche(pastille(4, '#ffffff', '#0e0c22')); scene.add(badge);
    const pion: Pion = { g: p.g, corps: p.corps, badge, phase: id * 1.7, sorte }; pionsB.set(id, pion); return pion;
  }
  function retirer(id: number) { const p = pionsB.get(id); if (!p) return; scene.remove(p.g, p.badge!); p.badge!.material.dispose(); pionsB.delete(id); }
  function lumieres(e: Etat) {
    e.lampes.forEach((l, i) => { lampes[i].but = allumee(e, l) ? (e.courant || l.reste > 1 ? 1 : 0.62) : 0; });
    for (const f of feux) if (!e.feux.some((q) => q.x === f.x && q.y === f.y)) scene.remove(f.m, f.s);
    feux = feux.filter((f) => e.feux.some((q) => q.x === f.x && q.y === f.y));
    for (const q of e.feux) if (!feux.some((f) => f.x === q.x && f.y === q.y)) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8), new THREE.MeshBasicMaterial({ color: '#ff5470' })); m.position.set(wx(q.x) + 0.38, 0.1, wz(q.y) + 0.38); m.rotation.z = 1.2;
      const s = affiche(halo, false, THREE.AdditiveBlending); s.material.color.set('#ff7a90'); s.scale.setScalar(1.3); s.position.copy(m.position); s.position.y = 0.25; scene.add(m, s); feux.push({ x: q.x, y: q.y, m, s, force: 1 });
    }
    peindre = true;
  }
  let peindre = true;
  function peindreLumiere() {
    pinceau.globalCompositeOperation = 'source-over'; pinceau.fillStyle = '#000'; pinceau.fillRect(0, 0, carte.width, carte.height); pinceau.globalCompositeOperation = 'lighter';
    const sources = [...LAMPES.map((l, i) => ({ ...l, f: lampes[i].force, c: '255,176,84' })), ...feux.map((f) => ({ x: f.x, y: f.y, f: f.force, c: '255,96,110' }))];
    for (const s of sources) {
      if (s.f < 0.02) continue;
      const x = (s.x + 0.5) * 16, y = (s.y + 0.5) * 16, g = pinceau.createRadialGradient(x, y, 2, x, y, 45);
      g.addColorStop(0, `rgba(${s.c},${s.f})`); g.addColorStop(0.45, `rgba(${s.c},${s.f * 0.72})`); g.addColorStop(0.78, `rgba(${s.c},${s.f * 0.42})`); g.addColorStop(1, `rgba(${s.c},0)`);
      pinceau.save(); pinceau.beginPath();
      for (let j = Math.max(0, s.y - 3); j <= Math.min(H - 1, s.y + 3); j++) for (let i = Math.max(0, s.x - 3); i <= Math.min(L - 1, s.x + 3); i++) if (voit(s, { x: i, y: j })) pinceau.rect(i * 16, j * 16, 16, 16);
      pinceau.clip(); pinceau.fillStyle = g; pinceau.fillRect(0, 0, carte.width, carte.height); pinceau.restore();
    }
    lumiere.needsUpdate = true;
  }
  function accorder(e: Etat) {
    etat = e;
    for (const [id, p] of pionsH) if (!e.heros.some((h) => h.id === id)) { scene.remove(p.g); pionsH.delete(id); }
    for (const h of e.heros) {
      let p = pionsH.get(h.id);
      if (!p) { const q = piece(geo(h.id, () => heros(h.id, HEROS[h.id].couleur))); scene.add(q.g); p = { ...q, phase: pionsH.size * 2 }; pionsH.set(h.id, p); }
      p.g.visible = !h.monte; p.g.position.set(wx(h.x), h.sol ? 0.12 : 0, wz(h.y)); p.g.rotation.z = h.sol ? Math.PI / 2 : 0; p.g.rotation.x = 0;
    }
    for (const id of [...pionsB.keys()]) if (!e.blemes.some((b) => b.id === id)) retirer(id);
    for (const b of e.blemes) { const p = pionsB.get(b.id) ?? pionBleme(b.id, b.sorte, b.x, b.y); p.g.position.set(wx(b.x), 0, wz(b.y)); p.g.rotation.x = 0; p.g.scale.setScalar(1); }
    e.caisses.forEach((q, i) => { const o = q.ouverte ? geoOuvert : geoCoffre; coffres[i].corps.geometry = o; coffres[i].bord.geometry = o; });
    voyants.forEach((m, i) => (m.material as THREE.MeshBasicMaterial).color.set(i < e.fusibles ? '#ffd23f' : '#2f4d44'));
    e.annonce.forEach((l, i) => { const b = bouches[i]; b.n.visible = l.length > 0; b.s.visible = l.length > 0; if (l.length) b.n.material.map = pastille(l.length, l.includes('souffleur') ? '#e4372e' : '#7a5cff', '#ffffff'); });
    if (!e.gagne) { leBus.position.x = wx(12.5); leBus.visible = true; }
    lumieres(e); badges(); ombres = 3;
  }
  function badges() {
    if (!etat) return;
    for (const b of etat.blemes) {
      const p = pionsB.get(b.id); if (!p) continue;
      const n = resistance(etat, b), vise = marques.cibles.get(b.id);
      p.badge!.material.map = vise ? pastille(n, '#e4372e', '#ffffff') : n < 3 || (b.sorte === 'souffleur' && n < 9) ? pastille(n, '#ffc04d', '#0e0c22') : pastille(n, '#ffffff', '#0e0c22');
      p.badge!.scale.setScalar(vise ? 0.6 : 0.4); p.badge!.renderOrder = vise ? 12 : 10;
    }
  }
  function marquer(m: Marques) {
    marques = m;
    const o = new THREE.Object3D();
    dalles.count = m.cases.length; m.cases.forEach((k, i) => { o.position.set(wx(k % L), 0, wz(Math.floor(k / L))); o.updateMatrix(); dalles.setMatrixAt(i, o.matrix); }); dalles.instanceMatrix.needsUpdate = true;
    (dalles.material as THREE.MeshBasicMaterial).color.set(m.visee ? '#ff6a5a' : '#6fd8ff');
    fleches.forEach((f, i) => { f.visible = !!m.gestes[i]; if (m.gestes[i]) f.position.set(wx(m.gestes[i].x), 1.4, wz(m.gestes[i].y)); });
    for (const [id, p] of pionsH) p.bord.material = id === m.heros ? traitVif : trait;
    badges();
  }

  // --- jouer les faits l'un après l'autre ---
  async function jouer(faits: Fait[], apres: Etat) {
    marquer({ cases: [], cibles: new Map(), gestes: [], heros: marques.heros, visee: false });
    const attentes: Promise<unknown>[] = [];
    let sorties = false;
    for (const f of faits) {
      if (f.t === 'marche') await saute(pionsH.get(f.qui)!, f.chemin, 0.2);
      else if (f.t === 'avance') { // les Blêmes partent presque ensemble
        attentes.push(saute(pionsB.get(f.id)!, f.chemin, 0.21, false)); options.son('pas'); await attendre(0.07);
      } else if (f.t === 'coup') {
        const p = pionsH.get(f.qui)!; await fente(p.g, f.vers); options.son('coup');
        crie({ nadia: 'CLONK !', marcel: 'PAF !', ines: 'BZZT !', tiago: 'VLAN !' }[f.qui], new THREE.Vector3(wx(f.vers.x), 1.35, wz(f.vers.y)), HEROS[f.qui].couleur); secousse = 0.12;
      } else if (f.t === 'tir') {
        const p = pionsH.get(f.qui)!; tourner(p.g, f.vers); options.son('tir');
        const b = new THREE.Mesh(globe, new THREE.MeshBasicMaterial({ color: '#e6edff' })), a = p.g.position.clone().setY(0.95), z = new THREE.Vector3(wx(f.vers.x), 0.8, wz(f.vers.y)); scene.add(b);
        await anime(0.12 + a.distanceTo(z) * 0.035, (t) => { b.position.lerpVectors(a, z, t); b.position.y += Math.sin(t * Math.PI) * 0.6; }); scene.remove(b);
        crie(f.qui === 'marcel' ? 'TOC !' : 'PAN !', z.clone().setY(1.35), HEROS[f.qui].couleur); secousse = 0.08;
      } else if (f.t === 'mort') {
        const p = pionsB.get(f.id); if (!p) continue;
        p.badge!.visible = false; options.son('mort'); eparpille(p.g.position.clone().setY(0.6), '#d9d4ee'); pionsB.delete(f.id);
        const r = p.g.rotation.y; void anime(0.45, (t) => { p.g.rotation.set(-1.5 * doux(t), r, 0); p.g.position.y = -0.5 * t * t; p.g.scale.setScalar(1 - t * 0.35); }).then(() => { scene.remove(p.g, p.badge!); });
        await attendre(0.22);
      } else if (f.t === 'trouve') {
        const k = coffres[f.caisse]; tourner(pionsH.get(f.qui)!.g, CAISSES[f.caisse]); await anime(0.28, (t) => { k.g.rotation.z = Math.sin(t * 30) * 0.08; k.g.position.y = Math.sin(t * Math.PI) * 0.12; }); k.g.rotation.z = 0; k.corps.geometry = k.bord.geometry = geoOuvert;
        options.son('fouille'); eparpille(k.g.position.clone().setY(0.5), '#ffd23f', 8);
      } else if (f.t === 'lumiere') { options.son('lumiere'); lumieres(apres); await attendre(0.35); }
      else if (f.t === 'boum') { options.son('boum'); secousse = 0.4; crie('BOUM !', new THREE.Vector3(wx(f.vers.x), 1.4, wz(f.vers.y)), '#ff8a1f', 2.8); eparpille(new THREE.Vector3(wx(f.vers.x), 0.5, wz(f.vers.y)), '#ffb13d', 18); await attendre(0.25); }
      else if (f.t === 'pose') { voyants.forEach((m, i) => (m.material as THREE.MeshBasicMaterial).color.set(i < f.nombre ? '#ffd23f' : '#2f4d44')); options.son('lumiere'); crie('CLAC !', new THREE.Vector3(wx(TRANSFO.x), 1.6, wz(TRANSFO.y)), '#e8a713'); await attendre(0.4); }
      else if (f.t === 'courant') { options.son('courant'); await viser({ x: 7, y: 6 }, 26); lumieres(apres); secousse = 0.15; await attendre(1.1); }
      else if (f.t === 'soin') { const p = pionsH.get(f.qui)!; options.son('fouille'); const r = p.g.rotation.z; eparpille(p.g.position.clone().setY(0.7), '#ff8fb0', 8); await anime(0.3, (t) => { p.g.rotation.z = r * (1 - t); p.g.position.y = Math.sin(t * Math.PI) * 0.2; }); }
      else if (f.t === 'monte') { const p = pionsH.get(f.qui)!; options.son('fouille'); const z = p.g.position.z; await anime(0.35, (t) => { p.g.position.z = z + t * 0.7; p.g.scale.setScalar(1 - t); }); p.g.visible = false; p.g.scale.setScalar(1); }
      else if (f.t === 'mord') {
        await Promise.all(attentes.splice(0)); const p = pionsB.get(f.id)!, h = pionsH.get(f.qui)!, c = { x: h.g.position.x + (L - 1) / 2, y: h.g.position.z + (H - 1) / 2 };
        await fente(p.g, c, 0.35); options.son('mord'); secousse = 0.16; crie(`-${f.mal}`, h.g.position.clone().setY(1.4), '#b0124a', 1.2);
        const x = h.g.position.x; await anime(0.24, (t) => { h.g.position.x = x + Math.sin(t * 25) * 0.07 * (1 - t); }); h.g.position.x = x; await attendre(0.12);
      } else if (f.t === 'tombe') { const h = pionsH.get(f.qui)!; await anime(0.35, (t) => { h.g.rotation.z = (Math.PI / 2) * t * t; h.g.position.y = 0.12 * t; }); }
      else if (f.t === 'souffle') { await Promise.all(attentes.splice(0)); const p = pionsB.get(f.id)!; tourner(p.g, LAMPES[f.lampe]); options.son('souffle'); crie('FFFOU !', p.g.position.clone().setY(1.9), '#4aa3ff', 1.8); await anime(0.5, (t) => { p.g.scale.set(1 + Math.sin(t * Math.PI) * 0.18, 1, 1 + Math.sin(t * Math.PI) * 0.18); }); lampes[f.lampe].but = 0; peindre = true; }
      else if (f.t === 'sort') {
        await Promise.all(attentes.splice(0)); if (!sorties) { sorties = true; options.son('horde'); }
        const b = apres.blemes.find((q) => q.id === f.id); if (!b) continue;
        const p = pionBleme(b.id, b.sorte, b.x, b.y); p.badge!.visible = false; void anime(0.45, (t) => { p.g.position.y = -0.9 * (1 - doux(t)); }).then(() => { p.badge!.visible = true; }); await attendre(0.1);
      } else if (f.t === 'fin' && apres.gagne) { options.son('gagne'); await viser({ x: 12, y: 9 }, 15); const x = leBus.position.x; await anime(1.7, (t) => { leBus.position.x = x + t * t * 9; leBus.rotation.z = Math.sin(t * 40) * 0.01; if (t > 0.6) leBus.position.y = -(t - 0.6) * 0.4; }); leBus.visible = false; leBus.position.y = 0; }
      else if (f.t === 'fin') { options.son('perdu'); await attendre(0.8); }
    }
    await Promise.all(attentes); await attendre(0.05);
    accorder(apres);
  }

  // --- lancer de dés : le résultat vient des règles, le roulement est mis en scène ---
  const faces = [1, 6, 2, 5, 3, 4].map((n) => image(`d${n}`, 128, 128, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#14122b'; for (const [x, y] of ({ 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] } as any)[n]) { g.beginPath(); g.arc(34 + x * 30, 34 + y * 30, 13, 0, 7); g.fill(); } }));
  const VERS_HAUT: Record<number, [number, number, number]> = { 1: [0, 0, Math.PI / 2], 6: [0, 0, -Math.PI / 2], 2: [0, 0, 0], 5: [Math.PI, 0, 0], 3: [-Math.PI / 2, 0, 0], 4: [Math.PI / 2, 0, 0] };
  const geoDe = new RoundedBoxGeometry(0.62, 0.62, 0.62, 3, 0.11);
  async function lancerDes(e: Etat) {
    options.son('des');
    const des: { m: THREE.Mesh; q: THREE.Quaternion; x: number; z: number; r: number; axe: THREE.Vector3 }[] = [], mats: THREE.Material[] = [];
    const droite = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize(), bas = new THREE.Vector3(-droite.z, 0, droite.x), cote = Math.atan2(-droite.z, droite.x);
    const taille = Math.min(1.25, camera.position.distanceTo(cam.target) / 15 * Math.min(1, camera.aspect * 1.5)), lignes = e.heros.filter((h) => h.des.length);
    lignes.forEach((h, j) => { const jeu = faces.map((map) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(HEROS[h.id].couleur).lerp(new THREE.Color('#fff'), 0.25), depthTest: false, transparent: true })); mats.push(...jeu); h.des.forEach((n, i) => {
      const m = new THREE.Mesh(geoDe, jeu); m.renderOrder = 30 + j; m.scale.setScalar(taille); scene.add(m);
      const a = (i - (h.des.length - 1) / 2) * 0.95 * taille, b = (j - (lignes.length - 1) / 2) * 0.95 * taille;
      des.push({ m, q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), cote + (Math.random() - 0.5) * 0.35).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...VERS_HAUT[n]))), x: cam.target.x + droite.x * a + bas.x * b, z: cam.target.z + droite.z * a + bas.z * b, r: Math.random() * 0.12, axe: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize() });
    }); });
    await anime(1.05, (t) => des.forEach((d) => {
      const k = Math.min(1, Math.max(0, (t - d.r) / (1 - 0.12))), f = 1 - (1 - k) ** 3, rebond = k < 0.45 ? 1 - (k / 0.45) ** 2 : Math.abs(Math.sin(((k - 0.45) / 0.55) * Math.PI * 2)) * 0.28 * (1 - k);
      d.m.position.set(d.x - droite.x * (1 - f) * 7 + bas.x * (1 - f) * 2, 1.5 + rebond * 3.4, d.z - droite.z * (1 - f) * 7 + bas.z * (1 - f) * 2);
      d.m.quaternion.setFromAxisAngle(d.axe, (1 - f) * 16).multiply(d.q);
    }));
    await attendre(0.75);
    await anime(0.22, (t) => { des.forEach((d) => d.m.scale.setScalar(taille * (1 - t))); });
    des.forEach((d) => scene.remove(d.m)); mats.forEach((m) => m.dispose());
  }

  // --- portraits : la vraie figurine, photographiée une fois ---
  function portraits() {
    const r: Record<string, string> = {}, s = new THREE.Scene(), k = new THREE.PerspectiveCamera(24, 1, 0.1, 10);
    s.add(new THREE.HemisphereLight('#ffffff', '#8a7ab8', 2.2)); const d = new THREE.DirectionalLight('#fff', 2.2); d.position.set(-2, 3, 4); s.add(d);
    const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: degrade });
    rendu.setPixelRatio(1); rendu.setSize(220, 220, false); rendu.setClearColor(0, 0);
    const photo = (g: THREE.BufferGeometry, y: number, dist: number) => { const m = new THREE.Mesh(g, toon), b = new THREE.Mesh(g, trait); m.rotation.y = b.rotation.y = 0.35; s.add(m, b); k.position.set(0, y + 0.12, dist); k.lookAt(0.02, y, 0); rendu.render(s, k); s.remove(m, b); return toile.toDataURL('image/png'); };
    for (const id of Object.keys(HEROS) as HerosId[]) { const g = geo(id, () => heros(id, HEROS[id].couleur)); r[id] = photo(g, 0.84, 1.75); r[`${id}-pied`] = photo(g, 0.56, 3.1); }
    for (const q of ['trainard', 'cavaleur', 'souffleur'] as Sorte[]) r[q] = photo(geo(q + '0', () => bleme(q, 0)), q === 'souffleur' ? 0.7 : 0.5, q === 'souffleur' ? 4 : 3);
    dimensionner(); return r;
  }

  function dimensionner() {
    const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return;
    rendu.setPixelRatio(Math.min(devicePixelRatio, qualite)); rendu.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w < h ? 40 : 34;
    // l'accueil recouvre une partie de l'écran : la ville se décale dans la partie libre
    if (demo) camera.setViewOffset(w, h, w < 900 ? 0 : -w * 0.19, w < 900 ? h * 0.33 : 0, w, h); else camera.setViewOffset(w, h, cote / 2, marge / 2, w, h); camera.updateProjectionMatrix();
  }
  const veille = new ResizeObserver(() => dimensionner()); veille.observe(toile);

  // --- boucle : plein régime pendant une action, une image sur deux au repos, qualité réduite si l'appareil peine ---
  let qualite = 1.75, dernier = performance.now(), n = 0, vie = 0, lent = 0, id = 0, cumul = 0;
  function image1(t: number) {
    id = requestAnimationFrame(image1);
    const dt = Math.min(0.05, (t - dernier) / 1000); dernier = t; n++; cumul += dt;
    if (anims.size && n > 60) { lent = dt > 0.034 ? lent + 1 : Math.max(0, lent - 1); if (lent > 45 && qualite > 1) { qualite -= 0.25; lent = 0; dimensionner(); } }
    if (!anims.size && !appuis.size && n % 2) return;
    vie += cumul; const pasT = cumul; cumul = 0;
    const actifs = anims.size > 0; for (const f of [...anims]) if (f(pasT * reglage.vitesse)) anims.delete(f);
    if (demo) { const a = 0.5 + Math.sin(vie * 0.07) * 0.6; const r = camera.aspect < 1 ? 27 : 19; camera.position.set(Math.sin(a) * r, r * 0.72, Math.cos(a) * r); cam.target.set(0, 0, 0); }
    cam.update();
    cam.target.x = THREE.MathUtils.clamp(cam.target.x, -7.5, 7.5); cam.target.z = THREE.MathUtils.clamp(cam.target.z, -5.5, 5.5);
    let change = peindre;
    lampes.forEach((l, i) => {
      const but = l.but && l.but < 1 ? l.but * (0.86 + 0.14 * Math.sin(vie * 9 + i) * Math.sin(vie * 3.7)) : l.but;
      if (Math.abs(but - l.force) > 0.01) { l.force += (but - l.force) * Math.min(1, pasT * 9); change = true; }
      (l.m.material as THREE.MeshBasicMaterial).color.set('#4a5278').lerp(new THREE.Color('#fff0c4'), l.force); l.s.material.opacity = l.force; l.s.visible = l.force > 0.03;
    });
    if (change) { peindreLumiere(); peindre = false; }
    for (const [hid, p] of pionsH) { p.corps.parent!.scale.x = 1 + (hid === marques.heros ? Math.sin(vie * 4) * 0.012 : 0); if (hid === marques.heros) { anneau.position.set(p.g.position.x, 0.03, p.g.position.z); } }
    anneau.visible = !!marques.heros && !!pionsH.get(marques.heros)?.g.visible; anneau.scale.setScalar(1 + Math.sin(vie * 4) * 0.05);
    for (const p of pionsB.values()) { p.g.rotation.z = Math.sin(vie * (p.sorte === 'cavaleur' ? 3.4 : 1.5) + p.phase) * 0.055; p.badge!.position.set(p.g.position.x, p.g.position.y + (p.sorte === 'souffleur' ? 1.72 : 1.28), p.g.position.z); }
    bouches.forEach((b, i) => { b.s.position.x = wx(BOUCHES[i].x) + Math.sin(vie * 0.6 + i) * 0.15; b.n.position.y = 1.5 + Math.sin(vie * 2 + i) * 0.06; });
    fleches.forEach((f, i) => { if (f.visible) f.position.y = 1.32 + Math.sin(vie * 4 + i) * 0.08; });
    (dalles.material as THREE.MeshBasicMaterial).opacity = 0.62 + Math.sin(vie * 3) * 0.12;
    if (actifs || ombres > 0) { rendu.shadowMap.needsUpdate = true; ombres--; }
    const px = camera.position.x, pz = camera.position.z; if (secousse > 0.01) { camera.position.x += (Math.random() - 0.5) * secousse; camera.position.z += (Math.random() - 0.5) * secousse; secousse *= 0.86; }
    rendu.render(scene, camera); camera.position.x = px; camera.position.z = pz;
  }

  const photos = portraits();
  id = requestAnimationFrame(image1);
  return {
    portraits: photos, reglage, accorder, marquer, jouer, lancerDes, viser, cadrer, projette,
    vitrine() { demo = true; dimensionner(); marquer({ cases: [], cibles: new Map(), gestes: [], heros: null, visee: false }); },
    marges(dessous: number, droite: number) { if (dessous !== marge || droite !== cote) { marge = dessous; cote = droite; dimensionner(); } },
    infos: () => ({ ...rendu.info.render, qualite }),
    detruire() { cancelAnimationFrame(id); veille.disconnect(); cam.dispose(); toile.removeEventListener('pointerdown', bas); toile.removeEventListener('pointerup', haut); toile.removeEventListener('pointercancel', annule); scene.traverse((o: any) => { o.geometry?.dispose?.(); }); images.forEach((t) => t.dispose()); rendu.dispose(); },
  };
}
export type Scene = ReturnType<typeof creerScene>;
