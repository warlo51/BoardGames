// Le plateau en 3D : affichage, caméra au doigt, animations. Ne décide d'aucune règle.
import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { zombie, coffre, coffreOuvert, heros, paquet } from './figurines';
import { HAUT, bus, enseignes, sol, texture, ville, wx, wz } from './decor';
import { cielReflets, creerMatieres } from './matieres';
import { creerEffets } from './effets';
import { creerModeles, type Figure, type Modele } from './modeles';
import { SOCLE, socle } from './miniature';
import { ZOMBIES, BOUCHES, BOUTIQUES, CAISSES, H, HEROS, L, LAMPES, SORTS, TRANSFO, allumee, interieur, vieDe, touche, voit, zone } from './regles';
import type { Case, Etat, Fait, HerosId, Malus, Sorte, SortId } from './regles';

export interface Marques { cases: number[]; cibles: Map<number, boolean>; gestes: Case[]; heros: HerosId | null; visee: boolean; ennemi?: number }
export type Tape = { quoi: 'zombie'; id: number } | { quoi: 'heros'; id: HerosId } | { quoi: 'geste'; ou: Case } | { quoi: 'case'; ou: Case };
type Pion = { g: THREE.Group; corps: THREE.Mesh; badge?: THREE.Sprite; figure?: Figure; phase: number; sorte?: Sorte };

export function creerScene(toile: HTMLCanvasElement, options: { tape: (t: Tape) => void; annonce: (a: { des: [number, number]; nom: string; texte: string; pouvoir?: HerosId | SortId } | null) => void; jet: (j: Extract<Fait, { t: 'jet' | 'mord' | 'malus' }>) => void }) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFShadowMap;
  rendu.shadowMap.autoUpdate = false;
  rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.85;
  let demo = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 90);
  scene.add(new THREE.HemisphereLight('#6d86a0', '#1b1714', 0.85));
  const lune = new THREE.DirectionalLight('#9db6d4', 1.9);
  lune.position.set(-7, 13, 5);
  lune.castShadow = true;
  lune.shadow.mapSize.set(1536, 1536);
  lune.shadow.bias = -0.0012; lune.shadow.normalBias = 0.02; lune.shadow.intensity = 0.92;
  Object.assign(lune.shadow.camera, { left: -11, right: 11, top: 10, bottom: -10, near: 2, far: 32 });
  scene.add(lune);
  const contreJour = new THREE.DirectionalLight('#6f9ac4', 1.9); contreJour.position.set(6, 6, -9); scene.add(contreJour);
  scene.fog = new THREE.FogExp2('#0b1016', 0.02);

  // La lumière des lampadaires est peinte sur une petite carte, case par case : elle suit exactement les règles
  // (les murs l'arrêtent) et coûte le même prix pour une ou dix lampes.
  const carte = document.createElement('canvas'); carte.width = L * 16; carte.height = H * 16;
  const pinceau = carte.getContext('2d')!;
  const lumiere = new THREE.CanvasTexture(carte); lumiere.flipY = false; lumiere.colorSpace = THREE.SRGBColorSpace;
  const uLum = { value: lumiere };
  const leSol = sol(), matieres = creerMatieres(uLum, leSol.relief), matiere = matieres.matiere;
  scene.environment = cielReflets(rendu); scene.environmentIntensity = 1.1;
  const chair = matiere({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.68 }, 'figurine'), pierre = matiere({ vertexColors: true }, 'ville');
  const contour = (e: number, col = '#050607') => {
    const m = new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide });
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bord;').replace('#include <begin_vertex>', `vec3 transformed = position + bord * ${e.toFixed(4)};`); };
    m.customProgramCacheKey = () => `contour${e}`;
    return m;
  };
  const contourSocle = contour(0.009, '#07080c'), trait = contour(0.004), traitVif = contour(0.02, '#f0e2c4');
  function piece(geo: THREE.BufferGeometry, t: THREE.Material = trait, m: THREE.Material = chair) {
    const g = new THREE.Group(), corps = new THREE.Mesh(geo, m), bord = new THREE.Mesh(geo, t);
    corps.castShadow = true; corps.receiveShadow = true;
    g.add(corps, bord);
    return { g, corps, bord };
  }

  // --- décor fixe ---
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(L, H), matiere({ map: leSol.couleur }, 'sol'));
  plan.rotation.x = -Math.PI / 2; plan.receiveShadow = true; scene.add(plan);
  const v = ville(); const murs = new THREE.Mesh(v.solide, pierre); murs.castShadow = murs.receiveShadow = true; scene.add(murs);
  const vitres = new THREE.Mesh(v.verre, new THREE.MeshStandardMaterial({ color: '#0d1216', roughness: 0.07, metalness: 0.2, envMapIntensity: 2.4, transparent: true, opacity: 0.42, depthWrite: false })); scene.add(vitres);
  scene.add(enseignes((t) => matiere({ map: t }, 'ville')));
  const leBus = piece(bus(), trait, pierre).g; leBus.children[1].visible = false; leBus.position.set(wx(12.5), 0, wz(11)); scene.add(leBus);
  const geoCoffre = coffre(), geoOuvert = coffreOuvert();
  const coffres = CAISSES.map((c, i) => { const p = piece(geoCoffre, trait, pierre); p.bord.visible = false; p.g.position.set(wx(c.x), 0, wz(c.y)); p.g.rotation.y = c.x === 0 || c.x === 5 ? 0.5 : c.x === 15 ? -0.5 : (i % 3) * 0.2; scene.add(p.g); return p; });

  // --- petites images dessinées : pastilles, onomatopées, halos ---
  const images = new Map<string, THREE.Texture>();
  function image(cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) {
    if (!images.has(cle)) { const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d')!); images.set(cle, texture(c)); }
    return images.get(cle)!;
  }
  const affiche = (map: THREE.Texture, devant = true, fusion: THREE.Blending = THREE.NormalBlending) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: !devant, depthWrite: false, transparent: true, blending: fusion, fog: fusion !== THREE.AdditiveBlending })); if (devant) s.renderOrder = 10; return s; };
  const pastille = (n: number | string, fond: string, texte: string) => image(`n${n}${fond}`, 96, 96, (g) => {
    g.fillStyle = '#050607'; g.beginPath(); g.roundRect(8, 8, 80, 80, 12); g.fill(); g.fillStyle = fond; g.beginPath(); g.roundRect(14, 14, 68, 68, 7); g.fill();
    g.fillStyle = texte; g.font = '600 58px "Saira Extra Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 48, 52);
  });
  const halo = image('halo', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, '#ffd9a0cc'); r.addColorStop(0.3, '#e88a3a48'); r.addColorStop(1, '#c8601a00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const haloBlanc = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, '#ffffff'); r.addColorStop(0.16, '#ffffff90'); r.addColorStop(0.45, '#ffffff22'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; };
  const brume = image('brume', 256, 128, (g) => { for (let i = 0; i < 9; i++) { const x = 50 + ((i * 47) % 156), y = 50 + ((i * 29) % 34), r = g.createRadialGradient(x, y, 2, x, y, 46); r.addColorStop(0, '#8d9aa640'); r.addColorStop(1, '#8d9aa600'); g.fillStyle = r; g.fillRect(0, 0, 256, 128); } });
  const perte = (t: string, or = t.startsWith('Niv'), petit = or || t.length > 5) => image(`p${t}`, 160, 96, (g) => { g.font = `600 ${petit ? 62 : 88}px "Saira Extra Condensed", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#050607'; g.lineJoin = 'round'; g.strokeText(t, 80, 52, 148); g.fillStyle = or ? '#f5b32c' : '#d23a2c'; g.fillText(t, 80, 52, 148); });
  const tache = image('tache', 128, 128, (g) => { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = (i * 7) % 52; g.fillStyle = '#4a0d0a'; g.beginPath(); g.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, Math.max(2, 20 - d * 0.36), 0, 7); g.fill(); } });
  // une lanterne : verre lumineux, halo serré, grand halo dans la brume et cône de lumière où tombe la pluie
  const globe = new THREE.CylinderGeometry(0.1, 0.068, 0.24, 8), cone = new THREE.CylinderGeometry(0.1, 1.15, 1.55, 28, 1, true).translate(0, -0.78, 0), lueurLarge = image('lueur', 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 2, 128, 128, 128); r.addColorStop(0, '#ffc98070'); r.addColorStop(0.12, '#f0a05030'); r.addColorStop(0.4, '#c8702a14'); r.addColorStop(1, '#a0501800'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const lampes = LAMPES.map((l) => {
    const m = new THREE.Mesh(globe, new THREE.MeshBasicMaterial({ color: '#23282c' })); m.position.set(wx(l.x) - 0.4, 1.6, wz(l.y) - 0.38);
    const s = affiche(halo, false, THREE.AdditiveBlending); s.scale.setScalar(1.1); s.position.copy(m.position);
    const grand = affiche(lueurLarge, true, THREE.AdditiveBlending); grand.renderOrder = 6; grand.scale.setScalar(4.6); grand.position.copy(m.position);
    const faisceau = new THREE.Mesh(cone, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { f: { value: 0 } }, vertexShader: 'varying vec3 n; varying vec3 w; varying float h; void main(){ h = uv.y; vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * q; }', fragmentShader: 'uniform float f; varying vec3 n; varying vec3 w; varying float h; void main(){ float b = pow(abs(dot(normalize(cameraPosition - w), normalize(n))), 2.2); gl_FragColor = vec4(vec3(1., .62, .3) * b * pow(h, 1.6) * .3 * f, 1.); }' })); faisceau.position.copy(m.position);
    scene.add(m, s, grand, faisceau);
    return { m, s, grand, faisceau, force: 0, but: 0 };
  });
  const voyants = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.04), new THREE.MeshBasicMaterial({ color: '#1d2622' })); m.position.set(wx(TRANSFO.x) + 0.06 + i * 0.13, 0.76, wz(TRANSFO.y) + 0.32); scene.add(m); return m; });
  // Les maisons où personne n'est encore entré : un volume noir les remplit jusqu'en haut des murs.
  const PLAFOND = HAUT + 0.12; // au-dessus des rayonnages
  let connues: string[] = [];
  const voiles = Object.keys(BOUTIQUES).map((k) => {
    const c = Array.from({ length: L * H }, (_, i) => ({ x: i % L, y: Math.floor(i / L) })).filter((q) => zone(q.x, q.y) === k), xs = c.map((q) => q.x), ys = c.map((q) => q.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 + 0.9, PLAFOND, y1 - y0 + 0.9), new THREE.MeshBasicMaterial({ color: '#040507', transparent: true, fog: false }));
    m.position.set(wx((x0 + x1) / 2), PLAFOND / 2, wz((y0 + y1) / 2)); m.renderOrder = 4; scene.add(m); return { k, m };
  });
  const dansLeNoir = (x: number, y: number) => x >= 0 && y >= 0 && x < L && y < H && interieur(x, y) && !connues.includes(zone(x, y));
  function noircir(vus: string[]) {
    connues = [...vus];
    for (const v of voiles) { v.m.visible = !vus.includes(v.k); v.m.material.opacity = 1; }
    coffres.forEach((c, i) => { c.g.visible = !dansLeNoir(CAISSES[i].x, CAISSES[i].y); });
    sacs.forEach((g) => { g.visible = !dansLeNoir(Math.round(g.position.x + (L - 1) / 2), Math.round(g.position.z + (H - 1) / 2)); });
  }

  // Les entrées des zombies : hachures rouges au sol et panneau au nom de la rue, toujours visibles.
  // Le panneau passe au rouge avec un nombre quand des zombies y sont annoncés.
  const hachures = image('entree', 128, 128, (g) => { g.fillStyle = '#7a1a1266'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#d23a2cd0'; g.lineWidth = 13; for (let i = -128; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 132); g.lineTo(i + 136, -4); g.stroke(); } });
  const zonesEntree = BOUCHES.flatMap((b) => b.cases), tapis = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: hachures, transparent: true, depthWrite: false, opacity: 0.6 }), zonesEntree.length);
  zonesEntree.forEach((c, i) => tapis.setMatrixAt(i, new THREE.Matrix4().makeTranslation(wx(c.x), 0.016, wz(c.y)))); tapis.frustumCulled = false; scene.add(tapis);
  const panneau = (nom: string, n: number) => image(`${nom}${n}`, 384, 104, (g) => {
    g.fillStyle = '#050607'; g.beginPath(); g.roundRect(4, 4, 376, 96, 12); g.fill(); g.fillStyle = n ? '#a3261c' : '#23282c'; g.beginPath(); g.roundRect(10, 10, 364, 84, 7); g.fill();
    g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '600 74px "Saira Extra Condensed", sans-serif'; g.fillStyle = '#fff4e6';
    if (n) g.fillText(String(n), 56, 56); else { g.fillStyle = '#d23a2c'; g.beginPath(); g.moveTo(30, 32); g.lineTo(82, 32); g.lineTo(56, 76); g.fill(); }
    g.font = '600 46px "Saira Extra Condensed", sans-serif'; g.fillStyle = n ? '#fff4e6' : '#cfc9bb'; g.fillText(nom, 234, 55, 264);
  });
  const bouches = BOUCHES.map((b) => {
    const s = affiche(brume, false); s.scale.set(2.6, 1.3, 1); s.position.set(wx(b.x), 0.45, wz(b.y)); scene.add(s);
    const n = affiche(panneau(b.nom, 0)); n.scale.set(2.4, 0.65, 1); n.position.set(wx(b.x), 1.55, wz(b.y)); scene.add(n);
    return { s, n };
  });
  let feux: { x: number; y: number; m: THREE.Object3D; force: number }[] = [];

  // --- repères au sol ---
  const carre = image('carre', 128, 128, (g) => { g.fillStyle = '#ffffff2e'; g.strokeStyle = '#ffffffd0'; g.lineWidth = 5; g.beginPath(); g.roundRect(10, 10, 108, 108, 6); g.fill(); g.stroke(); });
  const dalles = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: carre, transparent: true, depthWrite: false, color: '#56e3da' }), L * H);
  dalles.count = 0; dalles.position.y = 0.022; dalles.frustumCulled = false; dalles.renderOrder = 5; scene.add(dalles);
  const rond = new THREE.Mesh(new THREE.RingGeometry(0.38, 0.46, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff4a32', transparent: true, depthWrite: false })); rond.visible = false; rond.renderOrder = 6; scene.add(rond); // l'ennemi sélectionné
  const anneau = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.45, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f0e2c4', transparent: true, depthWrite: false })); anneau.position.y = 0.03; anneau.visible = false; scene.add(anneau);
  const loupe = image('geste', 96, 96, (g) => { g.fillStyle = '#050607'; g.beginPath(); g.roundRect(6, 6, 84, 84, 12); g.fill(); g.fillStyle = '#d98a34'; g.beginPath(); g.roundRect(12, 12, 72, 72, 7); g.fill(); g.fillStyle = '#050607'; g.beginPath(); g.moveTo(28, 38); g.lineTo(68, 38); g.lineTo(48, 68); g.fill(); });
  const fleches = Array.from({ length: 8 }, () => { const s = affiche(loupe); s.scale.setScalar(0.55); s.visible = false; scene.add(s); return s; });

  // --- moteur d'animation et effets ---
  const anims = new Set<(dt: number) => boolean>();
  const anime = (duree: number, f: (t: number) => void) => new Promise<void>((ok) => { let t = 0; anims.add((dt) => { t = Math.min(1, t + dt / duree); f(t); if (t >= 1) ok(); return t >= 1; }); });
  const fx = creerEffets(scene, anime, texture(haloBlanc()));

  // --- figurines ---
  const geos = new Map<string, THREE.BufferGeometry>();
  const geo = (cle: string, f: () => THREE.BufferGeometry) => { if (!geos.has(cle)) geos.set(cle, f()); return geos.get(cle)!; };
  const contact = image('contact', 64, 64, (g) => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, '#000000c8'); r.addColorStop(0.45, '#00000070'); r.addColorStop(1, '#00000000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const modeles = creerModeles((p, t) => matiere(p, 'perso', t), (l) => fx.lueur(l), () => { if (etat && !anims.size) { accorder(etat); marquer(marques); } });
  const pionsH = new Map<HerosId, Pion & { bord?: THREE.Mesh }>(), pionsB = new Map<number, Pion>();
  let etat: Etat | null = null, marques: Marques = { cases: [], cibles: new Map(), gestes: [], heros: null, visee: false };

  // --- moteur d'animation ---
  const reglage = { vitesse: 1, combat: true };
  let ombres = 2;
  const doux = (t: number) => t * t * (3 - 2 * t);
  const attendre = (s: number) => anime(s, () => {});
  const tourner = (g: THREE.Group, vers: Case) => { const dx = wx(vers.x) - g.position.x, dz = wz(vers.y) - g.position.z; if (Math.hypot(dx, dz) > 0.05) g.rotation.y = Math.atan2(dx, dz); };
  async function saute(p: Pion, chemin: Case[], duree: number) {
    if (p.figure) return deplacer(p, chemin, duree * (p.sorte ? 1.9 : 1.5));
    for (const c of chemin) {
      tourner(p.g, c);
      const x = p.g.position.x, z = p.g.position.z;
      await anime(duree, (t) => { const k = doux(t); p.g.position.set(x + (wx(c.x) - x) * k, Math.sin(t * Math.PI) * 0.26, z + (wz(c.y) - z) * k); p.corps.parent!.scale.y = 1 + Math.sin(t * Math.PI) * 0.07 - (t > 0.85 ? (1 - Math.abs(t - 0.93) / 0.07) * 0.1 : 0); });
      p.g.scale.y = 1;

    }
  }
  // Une figurine se déplace d'un bloc, jambes fixes : elle se soulève, se penche vers sa route et se repose sur la case.
  async function deplacer(p: Pion, chemin: Case[], duree: number) {
    for (const c of chemin) {
      const x = p.g.position.x, z = p.g.position.z, dx = wx(c.x) - x, dz = wz(c.y) - z, a = p.g.rotation.y, b = a + Math.atan2(Math.sin(Math.atan2(dx, dz) - a), Math.cos(Math.atan2(dx, dz) - a));
      p.g.rotation.order = 'YXZ';
      await anime(duree, (t) => { const k = doux(t), h = Math.sin(t * Math.PI); p.g.position.set(x + dx * k, h * 0.13, z + dz * k); p.g.rotation.set(h * 0.13, a + (b - a) * doux(Math.min(1, t * 2.5)), 0); });
      if (!interieur(c.x, c.y) && p.g.visible) fx.eclabousse(p.g.position.clone(), 0.5);
    }
  }
  async function fente(p: Pion, vers: Case, force = 0.42) {
    const g = p.g; tourner(g, vers);
    if (p.figure) { // élan, coup, retour en garde
      const x = g.position.x, z = g.position.z, dx = wx(vers.x) - x, dz = wz(vers.y) - z, d = Math.hypot(dx, dz) || 1, va = (k: number) => { g.position.x = x + (dx / d) * k; g.position.z = z + (dz / d) * k; };
      p.figure.joue('frappe', 0.72); await anime(0.32, (t) => va(-0.06 * doux(t))); await anime(0.1, (t) => va(-0.06 + (force * 0.7 + 0.06) * t)); void anime(0.3, (t) => va(force * 0.7 * (1 - doux(t)))); return;
    }
    const x = g.position.x, z = g.position.z, dx = wx(vers.x) - x, dz = wz(vers.y) - z, d = Math.hypot(dx, dz) || 1;
    await anime(0.13, (t) => { g.position.x = x - (dx / d) * 0.12 * t; g.position.z = z - (dz / d) * 0.12 * t; g.rotation.x = -0.16 * t; });
    await anime(0.07, (t) => { const k = -0.12 + (force + 0.12) * t; g.position.x = x + (dx / d) * k; g.position.z = z + (dz / d) * k; g.rotation.x = -0.16 + 0.5 * t; });
    void anime(0.2, (t) => { const k = force * (1 - doux(t)); g.position.x = x + (dx / d) * k; g.position.z = z + (dz / d) * k; g.rotation.x = 0.34 * (1 - t); });
  }
  let secousse = 0;
  const lisse = (s: THREE.Object3D & { material: THREE.Material }) => { scene.remove(s); s.material.dispose(); };
  function chiffre(txt: string, ou: THREE.Vector3) { const s = affiche(perte(txt)); s.renderOrder = 21; s.scale.set(0.9, 0.54, 1); scene.add(s); void anime(0.9, (t) => { s.position.set(ou.x, ou.y + t * 0.5, ou.z); s.material.opacity = t > 0.6 ? (1 - t) / 0.4 : 1; }).then(() => lisse(s)); }
  const taches: THREE.Mesh[] = [], planTache = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  function saigne(x: number, z: number) { const m = new THREE.Mesh(planTache, new THREE.MeshBasicMaterial({ map: tache, transparent: true, depthWrite: false, opacity: 0.75 })); m.position.set(x, 0.012 + taches.length * 0.0002, z); m.rotation.y = Math.random() * 6; m.scale.setScalar(0.6 + Math.random() * 0.4); scene.add(m); taches.push(m); if (taches.length > 24) lisse(taches.shift() as any); }
  const rune = (x: number, z: number, col: string, taille = 1.7, duree = 0.8) => fx.auSol('cercle', x, z, col, taille * 1.15, duree);
  const bille = new THREE.SphereGeometry(0.085, 20, 14), acier = new THREE.MeshStandardMaterial({ color: '#c4ccd2', metalness: 1, roughness: 0.22, envMapIntensity: 2.2 });
  // « boule » : la boule d'acier de Marcel ; sinon un trait lumineux, avec une traînée d'images si c'est de la magie
  async function projectile(a: THREE.Vector3, z: THREE.Vector3, col: string, arc = 0.5, taille = 0.5, genre: 'boule' | 'flamme' | 'ombre' | 'glace' | '' = '') {
    const s = genre === 'boule' ? new THREE.Mesh(bille, acier) : affiche(halo, true, THREE.AdditiveBlending); if (genre !== 'boule') { (s.material as THREE.SpriteMaterial).color.set(col); s.scale.setScalar(taille); } else s.castShadow = true; scene.add(s); let pas = 0;
    await anime(0.12 + a.distanceTo(z) * 0.035, (t) => { s.position.lerpVectors(a, z, t); s.position.y += Math.sin(t * Math.PI) * arc; if (genre && genre !== 'boule' && t > pas) { pas += 0.14; void fx.bouffee(genre, s.position.clone(), { taille: 0.55, vers: 0.9, duree: 0.32, tour: genre === 'glace' ? 1 : 0, miroir: true }); } }); scene.remove(s); if (genre !== 'boule') (s.material as THREE.Material).dispose();
  }
  const FEU = '#ff8a35', OMBRE = '#79c98a', MAL = '#8fb8e6';
  const eclat = new THREE.IcosahedronGeometry(0.07, 0);
  function eparpille(ou: THREE.Vector3, couleur: string, n = 9) {
    const m = new THREE.InstancedMesh(eclat, new THREE.MeshBasicMaterial({ color: couleur }), n), o = new THREE.Object3D(); m.frustumCulled = false; scene.add(m);
    const v = Array.from({ length: n }, (_, i) => [Math.cos(i * 2.4) * (0.7 + Math.random()), 1.6 + Math.random() * 1.6, Math.sin(i * 2.4) * (0.7 + Math.random())]);
    void anime(0.65, (t) => { v.forEach(([a, b, c], i) => { const s = t * 0.65; o.position.set(ou.x + a * s, Math.max(0.04, ou.y + b * s - 5 * s * s), ou.z + c * s); o.rotation.set(t * 9, t * 7 + i, 0); o.scale.setScalar(1 - t * 0.8); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }).then(() => { scene.remove(m); (m.material as THREE.Material).dispose(); m.dispose(); });
  }

  // --- caméra ---
  const cam = new MapControls(camera, toile);
  cam.enableDamping = true; cam.dampingFactor = 0.12; cam.minDistance = 5; cam.maxDistance = 34; cam.maxPolarAngle = 1.2; cam.minPolarAngle = 0.15; cam.zoomSpeed = 1.1; cam.rotateSpeed = 0.7;
  cam.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
  camera.position.set(9, 17, 21); cam.target.set(0, 0, 0);
  let vol = 0, marge = 0, cote = 0;
  function viser(c: Case, distance?: number) {
    const n = ++vol, a = cam.target.clone(), b = new THREE.Vector3(wx(c.x), 0, wz(c.y)), d0 = camera.position.distanceTo(cam.target), d1 = distance ?? Math.min(d0, 17);
    return anime(0.55, (t) => { if (n !== vol) return; const k = doux(t), dir = camera.position.clone().sub(cam.target).normalize(); cam.target.lerpVectors(a, b, k); camera.position.copy(cam.target).addScaledVector(dir, d0 + (d1 - d0) * k); });
  }
  // Fait glisser la vue pour qu'un point du sol se déplace de (dx, dy) pixels à l'écran, sans changer le zoom.
  function glisser(c: Case, dx: number, dy: number) {
    const o0 = projette(wx(c.x), 0, wz(c.y)), depart = camera.position.clone(); let mx = 0, mz = 0;
    for (let i = 0; i < 5; i++) { // la perspective n'est pas linéaire : on approche en quelques essais
      camera.position.set(depart.x + mx, depart.y, depart.z + mz); camera.updateMatrixWorld();
      const o = projette(wx(c.x), 0, wz(c.y)), u = projette(wx(c.x) + 0.2, 0, wz(c.y)), v = projette(wx(c.x), 0, wz(c.y) + 0.2), a = (u.x - o.x) * 5, b = (v.x - o.x) * 5, k = (u.y - o.y) * 5, d = (v.y - o.y) * 5, det = a * d - b * k, rx = o0.x + dx - o.x, ry = o0.y + dy - o.y;
      if (Math.abs(det) < 1) break; mx -= (rx * d - b * ry) / det; mz -= (a * ry - k * rx) / det;
    }
    camera.position.copy(depart); camera.updateMatrixWorld();
    void viser({ x: cam.target.x + mx + (L - 1) / 2, y: cam.target.z + mz + (H - 1) / 2 }, camera.position.distanceTo(cam.target));
  }
  // Vue temporaire distincte : le panoramique et le zoom du joueur restent intacts.
  const duel = camera.clone(), centre = new THREE.Vector3(), axe = new THREE.Vector3();
  const pivot = new THREE.Vector3(), direction = new THREE.Vector3();
  let fondu = 0, distanceDuel = 0, interrompu = false;
  cam.addEventListener('start', () => { vol++; interrompu = true; fondu = 0; });
  function preparerDuel(depart: THREE.Vector3, cible: Case) {
    const fin = new THREE.Vector3(wx(cible.x), 0, wz(cible.y));
    centre.lerpVectors(depart, fin, 0.5).y = 0.78;
    axe.subVectors(fin, depart).setY(0);
    const ecart = axe.length();
    // Trois quarts depuis le côté le plus proche de la vue du joueur.
    axe.set(-axe.z, 0, axe.x).normalize();
    if (axe.dot(direction.subVectors(camera.position, cam.target)) < 0) axe.negate();
    axe.y = 0.83; axe.normalize();
    distanceDuel = Math.max(4.3, (ecart + 1.65) / (2 * Math.tan(camera.fov * Math.PI / 360) * camera.aspect * (1 - cote / toile.clientWidth)));
    interrompu = false;
  }
  function vueCombat() {
    if (!fondu || interrompu || !reglage.combat) return camera;
    duel.copy(camera, false);
    pivot.lerpVectors(cam.target, centre, fondu);
    const distance = direction.subVectors(camera.position, cam.target).length();
    direction.normalize().lerp(axe, fondu).normalize();
    duel.position.copy(pivot).addScaledVector(direction, THREE.MathUtils.lerp(distance, distanceDuel, fondu));
    duel.lookAt(pivot);
    return duel;
  }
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
    if (marques.visee) { // une figurine visée compte pour sa case
      let ou = dansPlan ? c : null, mieux = 34;
      for (const k of marques.cases) { const x = k % L, y = Math.floor(k / L); if (!etat.zombies.some((b) => b.x === x && b.y === y)) continue; const q = projette(wx(x), 0.6, wz(y)), d = Math.hypot(q.x - e.clientX, q.y - e.clientY); if (d < mieux) { mieux = d; ou = { x, y }; } }
      if (ou) options.tape({ quoi: 'case', ou }); return;
    }
    const libre = !!dansPlan && marques.cases.includes(c!.y * L + c!.x); // case bleue touchée : les figurines voisines ne doivent pas voler l'appui
    const choix: { t: Tape; d: number }[] = [];
    const pres = (t: Tape, x: number, y: number, z: number, max: number) => { const q = projette(x, y, z), d = Math.hypot(q.x - e.clientX, q.y - e.clientY); if (d < max) choix.push({ t, d }); };
    for (const [id, q] of pionsB) if (q.g.visible) pres({ quoi: 'zombie', id }, q.g.position.x, 0.6, q.g.position.z, marques.cibles.has(id) ? (libre ? 22 : 34) : libre ? 9 : 22);
    for (const [id, q] of pionsH) if (q.g.visible) pres({ quoi: 'heros', id }, q.g.position.x, 0.6, q.g.position.z, libre ? 11 : 26);
    for (const g of marques.gestes) { pres({ quoi: 'geste', ou: g }, wx(g.x), 1.4, wz(g.y), libre ? 22 : 30); if (!libre) pres({ quoi: 'geste', ou: g }, wx(g.x), 0.3, wz(g.y), 24); }
    choix.sort((x, y) => x.d - y.d);
    if (choix[0]) options.tape(choix[0].t); else if (dansPlan) options.tape({ quoi: 'case', ou: c });
  };
  const annule = (e: PointerEvent) => { appuis.delete(e.pointerId); };
  toile.addEventListener('pointerdown', bas); toile.addEventListener('pointerup', haut); toile.addEventListener('pointercancel', annule);

  // --- mise en accord avec l'état ---
  // Un modèle 3D remplace la figurine dès qu'il est chargé ; les autres personnages gardent la leur.
  function habiller(nom: Modele, variante = 0, couleur = '') {
    const { objet, corps, figure } = modeles.cree(nom, variante), g = new THREE.Group(); g.add(objet);
    const base = piece(geo(`socle${nom}${couleur}`, () => socle(couleur || '#8e2a22', nom === 'vigile' || nom === 'souffleur' ? 0.41 : 0.36)), contourSocle, chair); g.add(base.g); objet.position.y = SOCLE;
    const pied = new THREE.Mesh(planTache, new THREE.MeshBasicMaterial({ map: contact, transparent: true, depthWrite: false })); pied.position.y = 0.014; pied.scale.setScalar(1.15); g.add(pied);
    return { g, corps: corps as THREE.Mesh, figure };
  }
  function pionZombie(id: number, sorte: Sorte, x: number, y: number) {
    const k = id % (sorte === 'trainard' ? 3 : sorte === 'cavaleur' ? 2 : 1), p: { g: THREE.Group; corps: THREE.Mesh; figure?: Figure } = modeles.a(sorte) ? habiller(sorte, id) : piece(geo(`${sorte as string}${k}`, () => zombie(sorte, k)));
    p.g.position.set(wx(x), 0, wz(y)); { const h = etat?.heros.filter((q) => !q.monte).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; p.g.rotation.y = h ? Math.atan2(h.x - x, h.y - y) + (Math.random() - 0.5) * 0.9 : Math.random() * 6; } scene.add(p.g);
    const badge = affiche(pastille(4, '#23282c', '#cfc9bb')); scene.add(badge);
    const pion: Pion = { g: p.g, corps: p.corps, figure: p.figure, badge, phase: id * 1.7, sorte }; pionsB.set(id, pion); return pion;
  }
  function retirer(id: number) { const p = pionsB.get(id); if (!p) return; scene.remove(p.g, p.badge!); p.badge!.material.dispose(); pionsB.delete(id); }
  function lumieres(e: Etat) {
    e.lampes.forEach((l, i) => { lampes[i].but = allumee(e, l) ? (e.courant || l.reste > 1 ? 1 : 0.62) : 0; });
    for (const f of feux) if (!e.feux.some((q) => q.x === f.x && q.y === f.y)) { scene.remove(f.m); fx.poussiere(f.m.position); }
    feux = feux.filter((f) => e.feux.some((q) => q.x === f.x && q.y === f.y));
    for (const q of e.feux) if (!feux.some((f) => f.x === q.x && f.y === q.y)) {
      const m = fx.flamme(0.85); m.position.set(wx(q.x) + 0.3, 0.03, wz(q.y) + 0.3); scene.add(m); feux.push({ x: q.x, y: q.y, m, force: 1 });
    }
    peindre = true;
  }
  let sacs: THREE.Group[] = [];
  let peindre = true;
  function peindreLumiere() {
    pinceau.globalCompositeOperation = 'source-over'; pinceau.fillStyle = '#000'; pinceau.fillRect(0, 0, carte.width, carte.height); pinceau.globalCompositeOperation = 'lighter';
    const sources = [...LAMPES.map((l, i) => ({ ...l, f: lampes[i].force, c: '255,196,140' })), ...feux.map((f) => ({ x: f.x, y: f.y, f: f.force, c: '255,158,98' }))];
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
      if (modeles.a(h.id) && !p?.figure) { if (p) scene.remove(p.g); p = { ...habiller(h.id, 0, HEROS[h.id].couleur), phase: 0 }; p.g.rotation.y = 0.5; scene.add(p.g); pionsH.set(h.id, p); }
      if (!p) { const q = piece(geo(h.id, () => heros(h.id, HEROS[h.id].couleur))); scene.add(q.g); p = { ...q, phase: pionsH.size * 2 }; pionsH.set(h.id, p); }
      p.g.visible = !h.monte; p.g.position.set(wx(h.x), h.sol ? (p.figure ? 0.36 : 0.12) : 0, wz(h.y)); p.g.rotation.z = h.sol ? (p.figure ? 1.72 : Math.PI / 2) : 0; p.g.rotation.x = 0;
    }
    for (const [id, p] of [...pionsB]) if (!e.zombies.some((b) => b.id === id) || (modeles.a(p.sorte!) && !p.figure)) retirer(id);
    for (const b of e.zombies) { const p = pionsB.get(b.id) ?? pionZombie(b.id, b.sorte, b.x, b.y); p.g.position.set(wx(b.x), 0, wz(b.y)); p.g.rotation.x = 0; p.g.scale.setScalar(1); }
    e.caisses.forEach((q, i) => { const o = q.ouverte ? geoOuvert : geoCoffre; coffres[i].corps.geometry = o; coffres[i].bord.geometry = o; });
    voyants.forEach((m, i) => (m.material as THREE.MeshBasicMaterial).color.set(i < e.fusibles ? '#f0a03c' : '#1d2622'));
    e.annonce.forEach((l, i) => { const b = bouches[i]; b.s.visible = l.length > 0; b.n.material.map = panneau(BOUCHES[i].nom, l.length); });
    for (const m of sacs) scene.remove(m); sacs = e.butins.map((b) => { const q = piece(geo('paquet', paquet)), f = affiche(halo, false, THREE.AdditiveBlending); f.scale.setScalar(0.9); f.position.y = 0.15; f.material.opacity = 0.55; q.g.add(f); q.g.position.set(wx(b.x), 0, wz(b.y)); q.g.rotation.y = b.x + b.y; scene.add(q.g); return q.g; });
    if (!e.gagne) { leBus.position.x = wx(12.5); leBus.visible = true; }
    noircir(e.vus); lumieres(e); badges(); ombres = 3;
  }
  function badges() {
    if (!etat) return;
    for (const b of etat.zombies) {
      const p = pionsB.get(b.id); if (!p) continue;
      const n = vieDe(b), vise = marques.cibles.get(b.id);
      p.badge!.material.map = vise ? pastille(n, '#a3261c', '#fff4e6') : b.sonne ? pastille(n, '#4f7488', '#e8f2f5') : n < ZOMBIES[b.sorte].vie ? pastille(n, '#c97a2b', '#14100a') : pastille(n, '#23282c', '#cfc9bb');
      p.badge!.scale.setScalar(vise ? 0.5 : 0.34); p.badge!.renderOrder = vise ? 12 : 10;
    }
  }
  function marquer(m: Marques) {
    marques = m;
    const o = new THREE.Object3D();
    dalles.count = m.cases.length; m.cases.forEach((k, i) => { o.position.set(wx(k % L), dansLeNoir(k % L, Math.floor(k / L)) ? PLAFOND : 0, wz(Math.floor(k / L))); o.updateMatrix(); dalles.setMatrixAt(i, o.matrix); }); dalles.instanceMatrix.needsUpdate = true;
    (dalles.material as THREE.MeshBasicMaterial).color.set(m.ennemi !== undefined ? '#ff4630' : m.visee ? '#d0632f' : '#56e3da');
    const vu = m.ennemi === undefined ? undefined : pionsB.get(m.ennemi); rond.visible = !!vu; if (vu) rond.position.set(vu.g.position.x, vu.g.position.y + 0.035, vu.g.position.z);
    fleches.forEach((f, i) => { f.visible = !!m.gestes[i]; if (m.gestes[i]) f.position.set(wx(m.gestes[i].x), 1.4, wz(m.gestes[i].y)); });
    for (const [id, p] of pionsH) if (p.bord) p.bord.material = id === m.heros ? traitVif : trait;
    badges();
  }

  // un malus tombe sur un héros : un halo à sa couleur et son effet en toutes lettres
  async function frappeMalus(qui: HerosId, m: Malus) {
    const g = pionsH.get(qui)!.g, col = { etourdi: '#f5d04c', entrave: '#a9836a', saigne: '#c8281a', effroi: '#a889e0' }[m]; rune(g.position.x, g.position.z, col, 2.2, 0.9);
    void fx.bouffee('fumee', g.position.clone().setY(0.9), { taille: 0.6, vers: 1.7, duree: 0.8, monte: 0.4, couleur: col, force: 0.7 }); chiffre({ etourdi: '-1 action', entrave: '-2 cases', saigne: 'Saigne', effroi: 'Effroi' }[m], g.position.clone().setY(1.45)); await attendre(0.6);
  }

  // --- jouer les faits l'un après l'autre ---
  async function jouer(faits: Fait[], apres: Etat) {
    marquer({ cases: [], cibles: new Map(), gestes: [], heros: marques.heros, visee: false });
    const attentes: Promise<unknown>[] = [];
    let crit = false, arc: THREE.Vector3 | null = null; // arc : d'où part le prochain bond de l'arc d'Inès
    for (const f of faits) {
      if (f.t === 'marche') await saute(pionsH.get(f.qui)!, f.chemin, 0.2);
      else if (f.t === 'revele') { // la maison s'ouvre aux yeux de toute l'équipe
        const v = voiles.find((q) => q.k === f.zone)!; connues.push(f.zone);
        coffres.forEach((c, i) => { if (zone(CAISSES[i].x, CAISSES[i].y) === f.zone) c.g.visible = true; });
        await anime(0.7, (t) => { v.m.material.opacity = 1 - doux(t); }); v.m.visible = false;
      } else if (f.t === 'avance') { // les zombies partent presque ensemble
        attentes.push(saute(pionsB.get(f.id)!, f.chemin, 0.21)); await attendre(0.07);
      } else if (f.t === 'jet') { // les dés de l'arme roulent dans l'interface, puis le coup part
        crit = f.des.some((d) => d >= f.critique);
        const acteur = pionsH.get(f.qui)!.g;
        tourner(acteur, f.vers); options.jet(f);
        if (reglage.combat) {
          preparerDuel(acteur.position, f.vers);
          await anime(1, t => { if (!interrompu) fondu = doux(Math.min(1, t / 0.74)); });
        } else await attendre(1);
      } else if (f.t === 'blesse') {
        const p = pionsB.get(f.id); if (!p) continue; const x = p.g.position.x; p.figure?.joue('touche', 0.5);
        if (arc) { const z = p.g.position.clone().setY(0.75); if (arc.distanceTo(z) > 0.5) await projectile(arc, z, '#9fdcff', 0.5, 0.6); fx.foudre(z, 2); arc = z; }
        chiffre(`-${f.degats}`, p.g.position.clone().setY(1.2)); eparpille(p.g.position.clone().setY(0.8), '#5c120d', 6); badges();
        await anime(0.22, (t) => { p.g.position.x = x + Math.sin(t * 25) * 0.07 * (1 - t); }); p.g.position.x = x;
      } else if ((f.t === 'coup' || f.t === 'tir') && !f.cibles.length) { // raté
        const p = pionsH.get(f.qui)!, z = new THREE.Vector3(wx(f.vers.x), 1.2, wz(f.vers.y));
        if (f.t === 'coup') await fente(p, f.vers, 0.25); else { tourner(p.g, f.vers); if (p.figure) { p.figure.joue('frappe', 0.72); await attendre(0.42); } await projectile(p.g.position.clone().setY(0.95), z.clone().add(new THREE.Vector3(0.45, 0.5, 0.3)), '#f3ead8', 0.35, 0.34, f.qui === 'marcel' ? 'boule' : ''); }
        chiffre('Raté', z); await attendre(0.3);
      } else if (f.t === 'coup') {
        const p = pionsH.get(f.qui)!; await fente(p, f.vers);
        { const z = new THREE.Vector3(wx(f.vers.x), 0.75, wz(f.vers.y)); fx.impact(z, crit); if (f.qui === 'ines') fx.foudre(z, crit ? 2 : 1.3); } secousse = crit ? 0.26 : 0.1;
      } else if (f.t === 'tir') {
        const p = pionsH.get(f.qui)!; tourner(p.g, f.vers); if (p.figure) { p.figure.joue('frappe', 0.72); await attendre(0.42); }
        const z = new THREE.Vector3(wx(f.vers.x), 0.75, wz(f.vers.y)); await projectile(p.g.position.clone().setY(0.95), z, '#f3ead8', 0.35, 0.34, f.qui === 'marcel' ? 'boule' : ''); fx.impact(z, crit); secousse = crit ? 0.24 : 0.07;
      } else if (f.t === 'eclat') { const p = pionsH.get(f.qui)!, x = p.g.position; options.annonce({ des: [0, 0], nom: f.nom, texte: HEROS[f.qui].nom, pouvoir: f.qui }); rune(x.x, x.z, HEROS[f.qui].couleur, 5, 0.9); fx.etincelles(new THREE.Vector3(x.x, 0.6, x.z), 3); secousse = 0.22; p.figure?.joue('signe', 1.1); await anime(0.5, (t) => { if (!p.figure) p.g.position.y = Math.sin(t * Math.PI) * 0.35; }); await attendre(0.55); options.annonce(null); }
      else if (f.t === 'pousse') { const p = pionsB.get(f.id); if (p) attentes.push(saute(p, f.chemin, 0.12)); }
      else if (f.t === 'sonne') { const p = pionsB.get(f.id); if (p) { fx.foudre(p.g.position.clone().setY(0.7), 1.4); rune(p.g.position.x, p.g.position.z, '#6fa8c8', 0.9, 0.6); await attendre(0.05); } }
      else if (f.t === 'magie') {
        const col = f.qui ? (f.sombre ? OMBRE : FEU) : MAL, g = f.qui ? pionsH.get(f.qui)!.g : pionsB.get(f.id!)?.g; if (!g) continue;
        await Promise.all(attentes.splice(0)); tourner(g, f.vers); rune(g.position.x, g.position.z, col, 1.6);
        const fig = (f.qui ? pionsH.get(f.qui) : pionsB.get(f.id!))?.figure, genre = f.qui ? (f.sombre ? 'ombre' : 'flamme') : 'glace';
        const sort = f.qui && (Object.keys(SORTS) as SortId[]).find((k) => SORTS[k].nom === f.nom);
        if (sort) { options.annonce({ des: [0, 0], nom: f.nom, texte: HEROS[f.qui!].nom, pouvoir: sort }); await attendre(0.9); options.annonce(null); } else await attendre(0.28);
        if (fig) { fig.joue('magie', 0.8); await attendre(0.44); }
        const z = new THREE.Vector3(wx(f.vers.x), 0.5, wz(f.vers.y)); if (z.distanceTo(g.position) > 0.8) await projectile(g.position.clone().setY(1), z, col, 0.8, 0.8, genre); rune(z.x, z.z, col, 1.9); (genre === 'flamme' ? fx.feu : genre === 'ombre' ? fx.noir : fx.gel)(z.clone().setY(0.25)); secousse = 0.08; await attendre(0.12);
      } else if (f.t === 'niveau') {
        const p = pionsH.get(f.qui)!; if (!p.g.visible) continue; const x = p.g.position; await Promise.all(attentes.splice(0)); rune(x.x, x.z, '#f5b32c', 3, 1.1); fx.etincelles(new THREE.Vector3(x.x, 0.9, x.z), 2.6); chiffre(`Niv. ${f.niveau}`, x.clone().setY(1.5)); p.figure?.joue('signe', 0.9); await attendre(0.7);
      } else if (f.t === 'skill') { // les compétences des héros sans magie
        const p = pionsH.get(f.qui)!, g = p.g, z = new THREE.Vector3(wx(f.vers.x), 0.75, wz(f.vers.y)), main = () => g.position.clone().setY(0.95), col = HEROS[f.qui].couleur;
        if (z.distanceTo(main()) > 0.5) tourner(g, f.vers); rune(g.position.x, g.position.z, col, 1.8);
        options.annonce({ des: [0, 0], nom: SORTS[f.id].nom, texte: HEROS[f.qui].nom, pouvoir: f.id }); await attendre(0.8); options.annonce(null);
        const lance = async (cible: THREE.Vector3, haut: number, genre: 'boule' | '' = 'boule', c = '#f3ead8') => { if (p.figure) { p.figure.joue('frappe', 0.72); await attendre(0.42); } await projectile(main(), cible, c, haut, 0.7, genre); };
        if (f.id === 'depart' || f.id === 'passage-force') { fx.poussiere(g.position.clone()); fx.etincelles(g.position.clone().setY(0.3), 1.6); if (f.id === 'passage-force') secousse = 0.14; }
        else if (f.id === 'portiere' || f.id === 'fournee') { await fente(p, f.vers, 0.6); fx.impact(z, true); if (f.id === 'fournee') fx.feu(z.clone().setY(0.35)); secousse = 0.28; }
        else if (f.id === 'plombee') { await lance(z, 0.55); fx.impact(z, true); secousse = 0.2; }
        else if (f.id === 'rafle') { const d = z.clone().sub(g.position).setY(0).normalize().multiplyScalar(6); await lance(g.position.clone().add(d).setY(0.12), 0); fx.poussiere(z.clone().setY(0)); secousse = 0.16; }
        else if (f.id === 'cochonnet') { await lance(z.clone().setY(0.1), 1.1); rune(z.x, z.z, '#f5b32c', 5, 0.9); }
        else if (f.id === 'decharge') { await lance(z, 0.15, '', '#9fdcff'); fx.foudre(z, 2); secousse = 0.14; }
        else if (f.id === 'arc') { p.figure?.joue('signe', 0.9); fx.foudre(main(), 1.3); await attendre(0.35); arc = main(); secousse = 0.16; }
        else if (f.id === 'derivation') { p.figure?.joue('signe', 0.9); await attendre(0.35); await projectile(main(), z.clone().setY(1.6), '#9fdcff', 0.6, 0.6); fx.foudre(z.clone().setY(1), 1.6); }
        else if (f.id === 'farine') { p.figure?.joue('signe', 0.9); for (let i = 0; i < 7; i++) void fx.bouffee('fumee', new THREE.Vector3(g.position.x + Math.cos(i * 0.9) * (i ? 1.3 : 0), 0.7, g.position.z + Math.sin(i * 0.9) * (i ? 1.3 : 0)), { taille: 0.9, vers: 2.8, duree: 1.3, monte: 0.3, couleur: '#fff4e0', force: 0.75 }); await attendre(0.45); }
        else { p.figure?.joue('signe', 0.9); fx.etincelles(main(), 2); rune(g.position.x, g.position.z, '#f5b32c', 3, 0.9); await attendre(0.3); }
      } else if (f.t === 'saut') {
        const p = f.qui ? pionsH.get(f.qui) : pionsB.get(f.id!); if (!p) continue; const g = p.g, col = f.qui ? OMBRE : '#a889e0'; rune(g.position.x, g.position.z, col, 1.3, 0.6); const nuee = () => f.qui ? fx.noir(g.position.clone().setY(0.2)) : void fx.bouffee('fumee', g.position.clone().setY(0.6), { taille: 0.8, vers: 2, duree: 0.8, monte: 0.4, couleur: '#a889e0', force: 0.7 }); nuee();
        await anime(0.24, (t) => { g.scale.set(1 - t, 1 + t * 0.7, 1 - t); }); g.position.set(wx(f.vers.x), 0, wz(f.vers.y)); rune(g.position.x, g.position.z, col, 1.5, 0.7); nuee(); await anime(0.28, (t) => { g.scale.set(t, 1.7 - t * 0.7, t); }); g.scale.setScalar(1);
      } else if (f.t === 'malus') { options.jet(f); await attendre(1); if (f.ok) await frappeMalus(f.qui, f.m); else await attendre(0.2); }
      else if (f.t === 'saigne') { const g = pionsH.get(f.qui)!.g; chiffre('-1', g.position.clone().setY(1.2)); eparpille(g.position.clone().setY(0.8), '#7a1a12', 9); await attendre(0.45); }
      else if (f.t === 'arme') { if (f.caisse >= 0) { const k = coffres[f.caisse]; tourner(pionsH.get(f.qui)!.g, CAISSES[f.caisse]); await anime(0.28, (t) => { k.g.rotation.z = Math.sin(t * 30) * 0.05; }); k.g.rotation.z = 0; k.corps.geometry = k.bord.geometry = geoOuvert; } }
      else if (f.t === 'vague') { await Promise.all(attentes.splice(0)); options.annonce({ des: f.des, nom: '', texte: '' }); await roule([{ des: f.des, couleur: '#c23a2a' }], 1.5); options.annonce(f); secousse = 0.2; await attendre(1.9); options.annonce(null); }
      else if (f.t === 'noir') { lampes.forEach((l) => { l.but = 0; }); peindre = true; await attendre(0.5); }
      else if (f.t === 'mort') {
        const p = pionsB.get(f.id); if (!p) continue;
        p.badge!.visible = false; eparpille(p.g.position.clone().setY(0.7), '#5c120d', 14); saigne(p.g.position.x, p.g.position.z); pionsB.delete(f.id); const chute = p.g.position.clone(); void attendre(0.55).then(() => fx.poussiere(chute));
        const r = p.g.rotation.y; if (p.figure) { p.figure.joue('chute', 0.75, true); void anime(1.5, (t) => { const k = Math.min(1, t * 2), q = Math.max(0, t - 0.6) / 0.4; p.g.rotation.set(-1.52 * k * k * k, r, 0, 'YXZ'); p.g.position.y = 0.36 * k * k - q * 0.9; }).then(() => { scene.remove(p.g, p.badge!); }); } else void anime(0.5, (t) => { p.g.rotation.set(-1.5 * t * t, r, 0); p.g.position.y = t > 0.6 ? -0.5 * (t - 0.6) : 0; }).then(() => { scene.remove(p.g, p.badge!); });
        await attendre(0.2);
      } else if (f.t === 'trouve') {
        const k = coffres[f.caisse]; tourner(pionsH.get(f.qui)!.g, CAISSES[f.caisse]); pionsH.get(f.qui)!.figure?.joue('fouille', 0.9); await anime(0.28, (t) => { k.g.rotation.z = Math.sin(t * 30) * 0.08; k.g.position.y = Math.sin(t * Math.PI) * 0.12; }); k.g.rotation.z = 0; k.corps.geometry = k.bord.geometry = geoOuvert;
        eparpille(k.g.position.clone().setY(0.5), '#f0a03c', 8);
      } else if (f.t === 'lumiere') { lumieres(apres); await attendre(0.35); }
      else if (f.t === 'boum') { secousse = 0.4; fx.explosion(new THREE.Vector3(wx(f.vers.x), 1, wz(f.vers.y))); eparpille(new THREE.Vector3(wx(f.vers.x), 0.5, wz(f.vers.y)), '#ff9a40', 18); await attendre(0.25); }
      else if (f.t === 'pose') { voyants.forEach((m, i) => (m.material as THREE.MeshBasicMaterial).color.set(i < f.nombre ? '#f0a03c' : '#1d2622')); fx.foudre(new THREE.Vector3(wx(TRANSFO.x), 0.8, wz(TRANSFO.y) + 0.4), 1.1); await attendre(0.4); }
      else if (f.t === 'courant') { await viser({ x: 7, y: 6 }, 26); lumieres(apres); fx.foudre(new THREE.Vector3(wx(TRANSFO.x), 0.9, wz(TRANSFO.y) + 0.3), 2.8); LAMPES.forEach((l) => fx.etincelles(new THREE.Vector3(wx(l.x) - 0.4, 1.6, wz(l.y) - 0.38), 1.6)); secousse = 0.15; await attendre(1.1); }
      else if (f.t === 'soin') { const p = pionsH.get(f.qui)!; const r = p.g.rotation.z; eparpille(p.g.position.clone().setY(0.7), '#d9b27a', 8); await anime(0.3, (t) => { p.g.rotation.z = r * (1 - t); p.g.position.y = Math.sin(t * Math.PI) * 0.2; }); }
      else if (f.t === 'monte') { const p = pionsH.get(f.qui)!; const z = p.g.position.z; await anime(0.35, (t) => { p.g.position.z = z + t * 0.7; p.g.scale.setScalar(1 - t); }); p.g.visible = false; p.g.scale.setScalar(1); }
      else if (f.t === 'mord') {
        await Promise.all(attentes.splice(0)); const p = pionsB.get(f.id)!; if (!f.qui) { await fente(p, f.vers!, 0.35); continue; } const h = pionsH.get(f.qui)!, c = { x: h.g.position.x + (L - 1) / 2, y: h.g.position.z + (H - 1) / 2 };
        tourner(p.g, c); options.jet(f); await attendre(0.85);
        if (!f.mal) { await fente(p, c, 0.2); chiffre(f.de! < ZOMBIES[p.sorte!].toucher ? 'Raté' : '0', h.g.position.clone().setY(1.2)); await attendre(0.3); continue; }
        await fente(p, c, 0.35); secousse = 0.16; if (f.mal) { chiffre(`-${f.mal}`, h.g.position.clone().setY(1.2)); eparpille(h.g.position.clone().setY(0.8), '#7a1a12', 7); } fx.impact(h.g.position.clone().setY(0.8));
        h.figure?.joue('touche', 0.55); const x = h.g.position.x; await anime(0.24, (t) => { h.g.position.x = x + Math.sin(t * 25) * 0.07 * (1 - t); }); h.g.position.x = x; if (f.malus?.ok) await frappeMalus(f.qui, f.malus.m); else await attendre(0.12);
      } else if (f.t === 'tombe') { const h = pionsH.get(f.qui)!; await anime(0.35, (t) => { h.g.rotation.z = (Math.PI / 2) * t * t; h.g.position.y = 0.12 * t; }); }
      else if (f.t === 'souffle') { await Promise.all(attentes.splice(0)); const p = pionsB.get(f.id)!; tourner(p.g, LAMPES[f.lampe]); const l = LAMPES[f.lampe], cible = new THREE.Vector3(wx(l.x) - 0.4, 1.3, wz(l.y) - 0.38), bouche = p.g.position.clone().setY(1.2); if (p.figure) { p.figure.joue('souffle', 1.1); await attendre(0.5); }
        for (let i = 0; i < 6; i++) void fx.bouffee('brume', bouche.clone().lerp(cible, (i + 0.5) / 6), { taille: 0.5 + i * 0.12, vers: 1.3 + i * 0.2, duree: 0.9, retard: i * 0.05, couleur: '#a9c4d8' }); void fx.bouffee('fumee', cible, { taille: 0.3, vers: 1.2, duree: 1.2, monte: 0.7, retard: 0.4, force: 0.6 });
        await anime(0.5, (t) => { if (p.figure) return; p.g.scale.set(1 + Math.sin(t * Math.PI) * 0.18, 1, 1 + Math.sin(t * Math.PI) * 0.18); }); lampes[f.lampe].but = 0; peindre = true; }
      else if (f.t === 'sort') {
        await Promise.all(attentes.splice(0));
        const b = apres.zombies.find((q) => q.id === f.id); if (!b) continue;
        const p = pionZombie(b.id, b.sorte, b.x, b.y); p.badge!.visible = false; void fx.bouffee('brume', p.g.position.clone().setY(0.4), { taille: 1, vers: 2.2, duree: 1, force: 0.7 }); void anime(0.45, (t) => { p.g.position.y = -0.9 * (1 - doux(t)); }).then(() => { p.badge!.visible = true; }); await attendre(0.1);
      } else if (f.t === 'fin' && apres.gagne) { await viser({ x: 12, y: 9 }, 15); const x = leBus.position.x; await anime(1.7, (t) => { leBus.position.x = x + t * t * 9; leBus.rotation.z = Math.sin(t * 40) * 0.01; if (t > 0.6) leBus.position.y = -(t - 0.6) * 0.4; }); leBus.visible = false; leBus.position.y = 0; }
      else if (f.t === 'fin') { await attendre(0.8); }
    }
    await Promise.all(attentes); await attendre(0.05);
    if (fondu) await anime(0.38, t => { if (!interrompu) fondu = 1 - doux(t); });
    fondu = 0;
    accorder(apres);
  }

  // --- lancer de dés : le résultat vient des règles, le roulement est mis en scène ---
  const faces = [1, 6, 2, 5, 3, 4].map((n) => image(`d${n}`, 128, 128, (g) => { g.fillStyle = '#14171a'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.strokeRect(9, 9, 110, 110); g.fillStyle = '#fff'; for (const [x, y] of ({ 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] } as any)[n]) { g.beginPath(); g.arc(34 + x * 30, 34 + y * 30, 12, 0, 7); g.fill(); } }));
  const VERS_HAUT: Record<number, [number, number, number]> = { 1: [0, 0, Math.PI / 2], 6: [0, 0, -Math.PI / 2], 2: [0, 0, 0], 5: [Math.PI, 0, 0], 3: [-Math.PI / 2, 0, 0], 4: [Math.PI / 2, 0, 0] };
  const geoDe = new RoundedBoxGeometry(0.62, 0.62, 0.62, 2, 0.05);
  async function roule(lignes: { des: number[]; couleur: string }[], gros = 1) {

    const des: { m: THREE.Mesh; q: THREE.Quaternion; x: number; z: number; r: number; axe: THREE.Vector3 }[] = [], mats: THREE.Material[] = [];
    const droite = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize(), bas = new THREE.Vector3(-droite.z, 0, droite.x), cote = Math.atan2(-droite.z, droite.x);
    const taille = gros * Math.min(1.25, camera.position.distanceTo(cam.target) / 15 * Math.min(1, camera.aspect * 1.5));
    lignes.forEach((h, j) => { const jeu = faces.map((map) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(h.couleur).lerp(new THREE.Color('#fff'), 0.3).multiplyScalar(1.5), depthTest: false, transparent: true, fog: false })); mats.push(...jeu); h.des.forEach((n, i) => {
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

  // --- pluie ---
  const N = 520, gp = new THREE.BufferGeometry(), pos = new Float32Array(N * 6), bout = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const x = (Math.random() - 0.5) * 24, y = Math.random() * 12, z = (Math.random() - 0.5) * 20; pos.set([x, y, z, x, y, z], i * 6); bout[i * 2 + 1] = 1; }
  gp.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gp.setAttribute('bout', new THREE.BufferAttribute(bout, 1));
  const uT = { value: 0 }, pluie = new THREE.LineSegments(gp, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT }, vertexShader: 'attribute float bout; uniform float uT; varying float a; void main(){ vec3 p = position; float y = mod(p.y - uT * 13., 12.); p.y = y + bout * .5; p.x += bout * .05; a = .3 * (1. - bout) ; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }', fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(.62, .7, .78, a); }' }));
  pluie.frustumCulled = false; pluie.visible = !matchMedia('(prefers-reduced-motion: reduce)').matches; scene.add(pluie);

  function dimensionner() {
    const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return;
    rendu.setPixelRatio(Math.min(devicePixelRatio, qualite)); rendu.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w < h ? 40 : 34;
    camera.setViewOffset(w, h, cote / 2, marge / 2, w, h); camera.updateProjectionMatrix();
  }
  const veille = new ResizeObserver(() => dimensionner()); veille.observe(toile);

  // --- boucle : plein régime pendant une action, une image sur deux au repos, qualité réduite si l'appareil peine ---
  let qualite = 1.75, dernier = performance.now(), n = 0, vie = 0, lent = 0, id = 0, cumul = 0;
  function image1(t: number) {
    id = requestAnimationFrame(image1);
    const dt = Math.min(0.05, (t - dernier) / 1000); dernier = t; n++; cumul += dt;
    if (anims.size && n > 60) { lent = dt > 0.034 ? lent + 1 : Math.max(0, lent - 1); if (lent > 45 && qualite > 1) { qualite -= 0.25; lent = 0; dimensionner(); } }
    if (demo && n > 4) { cumul = 0; return; } // l'accueil cache la ville : quelques images suffisent à tout préparer
    if (!anims.size && !appuis.size && n % 2) return;
    vie += cumul; const pasT = cumul; cumul = 0;
    const actifs = anims.size > 0; for (const f of [...anims]) if (f(pasT * reglage.vitesse)) anims.delete(f);
    if (demo) { camera.position.set(9, 14, 17); cam.target.set(0, 0, 0); }
    cam.update();
    cam.target.x = THREE.MathUtils.clamp(cam.target.x, -7.5, 7.5); cam.target.z = THREE.MathUtils.clamp(cam.target.z, -5.5, 5.5);
    fx.maj(vie);
    uT.value = matieres.u.uTemps.value = vie % 1200; lampes.forEach((l, i) => { matieres.u.uLampes.value[i].z = l.force; });
    let change = peindre;
    lampes.forEach((l, i) => {
      const but = l.but && l.but < 1 ? l.but * (0.86 + 0.14 * Math.sin(vie * 9 + i) * Math.sin(vie * 3.7)) : l.but;
      if (Math.abs(but - l.force) > 0.01) { l.force += (but - l.force) * Math.min(1, pasT * 9); change = true; }
      (l.m.material as THREE.MeshBasicMaterial).color.set('#23282c').lerp(new THREE.Color('#ffd9a0'), l.force); l.s.material.opacity = l.force * 0.8; l.s.visible = l.force > 0.03; l.grand.visible = l.faisceau.visible = l.s.visible; l.grand.material.opacity = l.force; l.faisceau.material.uniforms.f.value = l.force;
    });
    if (change) { peindreLumiere(); peindre = false; }
    for (const [hid, p] of pionsH) { if (p.figure) p.figure.maj(pasT * reglage.vitesse); else p.corps.parent!.scale.x = 1 + (hid === marques.heros ? Math.sin(vie * 4) * 0.012 : 0); if (hid === marques.heros) { anneau.position.set(p.g.position.x, 0.03, p.g.position.z); } }
    anneau.visible = !!marques.heros && !!pionsH.get(marques.heros)?.g.visible; anneau.scale.setScalar(1 + Math.sin(vie * 4) * 0.05);
    for (const p of pionsB.values()) {
      const c = { x: Math.round(p.g.position.x + (L - 1) / 2), y: Math.round(p.g.position.z + (H - 1) / 2) };
      p.g.visible = !dansLeNoir(c.x, c.y) || !!etat?.heros.some((h) => !h.sol && !h.monte && touche(h, c)); p.badge!.material.opacity = p.g.visible ? 1 : 0;
      if (p.figure) p.figure.maj(pasT * reglage.vitesse); else p.g.rotation.z = Math.sin(vie * (p.sorte === 'cavaleur' ? 3.4 : 1.5) + p.phase) * 0.055;
      p.badge!.position.set(p.g.position.x, p.g.position.y + (p.figure ? modeles.hauteur(p.sorte!) + SOCLE + 0.24 : p.sorte === 'souffleur' ? 1.62 : 1.34), p.g.position.z);
    }
    bouches.forEach((b, i) => { b.s.position.x = wx(BOUCHES[i].x) + Math.sin(vie * 0.6 + i) * 0.15; b.n.position.y = 1.5 + Math.sin(vie * 2 + i) * 0.06; });
    fleches.forEach((f, i) => { if (f.visible) f.position.y = 1.32 + Math.sin(vie * 4 + i) * 0.08; });
    (dalles.material as THREE.MeshBasicMaterial).opacity = 0.62 + Math.sin(vie * 3) * 0.12;
    if (actifs || ombres > 0) { rendu.shadowMap.needsUpdate = true; ombres--; }
    const px = camera.position.x, pz = camera.position.z; if (secousse > 0.01) { camera.position.x += (Math.random() - 0.5) * secousse; camera.position.z += (Math.random() - 0.5) * secousse; secousse *= 0.86; }
    rendu.render(scene, vueCombat()); camera.position.x = px; camera.position.z = pz;
  }

  dimensionner();
  id = requestAnimationFrame(image1);
  return {
    reglage, accorder, marquer, jouer, viser, glisser, cadrer, projette,
    vitrine() { demo = true; dimensionner(); marquer({ cases: [], cibles: new Map(), gestes: [], heros: null, visee: false }); },
    marges(dessous: number, droite: number) { if (dessous !== marge || droite !== cote) { marge = dessous; cote = droite; dimensionner(); } },
    pret: Promise.all([modeles.tout, matieres.pret, fx.pret]),
    interne: { scene, rendu, camera, cam, pionsH, pionsB, fx },
    infos: () => ({ ...rendu.info.render, qualite }),
    detruire() { cancelAnimationFrame(id); veille.disconnect(); cam.dispose(); toile.removeEventListener('pointerdown', bas); toile.removeEventListener('pointerup', haut); toile.removeEventListener('pointercancel', annule); scene.traverse((o: any) => { o.geometry?.dispose?.(); }); images.forEach((t) => t.dispose()); modeles.detruire(); fx.detruire(); matieres.detruire(); leSol.couleur.dispose(); leSol.relief.dispose(); scene.environment?.dispose(); rendu.dispose(); },
  };
}
export type Scene = ReturnType<typeof creerScene>;
