// Le nouveau quartier, en essai : quatre zones assemblées, modèles fabriqués par le PC, lumière et pluie. N'applique aucune règle.
import * as THREE from 'three';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { creerMatieres, cielReflets } from './matieres';
import { creerModeles, type Modele } from './modeles';
import { SOCLE, borde, encre, socle } from './miniature';
import { HZ, LZ, SENS, ZONES, dedans, lettre, type Zone } from './zones';

const L = 2 * LZ, H = 2 * HZ, ORDRE = [[1, 2], [0, 4]]; // du nord au sud
const px = (x: number) => x - (L - 1) / 2, pz = (r: number) => r - (H - 1) / 2; // r : rangée comptée depuis le nord
const coin = (i: number, k: number) => [k * LZ, i * HZ] as const;
// Matière peinte de chaque teinte utilisée dans les demandes : 1 pierre, 2 enduit, 3 planches, 4 zinc, 5 pavés, 6 carrelage, 7 toile, 8 gouache.
const MATIERE: Record<string, number> = { A89A7C: 2, '39444E': 4, CBBFA5: 6, '4E3322': 3, '7A5636': 3, '6B4A2E': 3, '6F4D30': 3, '83603E': 3, '3A2A20': 3, '7C8A90': 4 };
const FEUILLES = ['8A4B1E', 'A8641F', '6E4A1C', 'C08530']; // réchauffées, sinon la lune les ternit
// Objets du PC posés sur une case, d'après la lettre du plan.
const OBJETS: Record<string, string> = { A: 'arbre', B: 'banc', M: 'colonne', K: 'caisses', C: 'caisse-fouille', T: 'tonneaux', E: 'armoire' };

/** Un modèle du PC : tous ses morceaux réunis, teinte et matière par sommet. */
async function modele(nom: string, sauf: Record<string, number> = {}) {
  const { scene } = await new GLTFLoader().loadAsync(`/horde/3d/decor/${nom}.glb`), g: THREE.BufferGeometry[] = [], c = new THREE.Color();
  scene.updateMatrixWorld(true);
  scene.traverse((o: any) => {
    if (!o.isMesh) return; const q = (o.geometry as THREE.BufferGeometry).clone().applyMatrix4(o.matrixWorld), n = q.attributes.position.count, vif = o.material.name[0] === '!', hex = o.material.name.replace('!', '').slice(0, 6);
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    c.set(`#${hex}`); if (FEUILLES.includes(hex)) { c.r *= 1.9; c.g *= 1.6; c.b *= 0.5; } q.setAttribute('teinte', new THREE.BufferAttribute(new Float32Array(n * 4).map((_, i) => [c.r, c.g, c.b, vif ? 9 : sauf[hex] ?? MATIERE[hex] ?? 8][i % 4]), 4)); g.push(q);
  });
  const t = mergeGeometries(g)!; borde(t); return t;
}
/** Murs simples des bâtiments pas encore fabriqués. */
function attente(z: Zone) {
  const g: THREE.BufferGeometry[] = [], c = new THREE.Color();
  const bloc = (w: number, h: number, d: number, col: number | string, x: number, y: number, r: number, m: number) => { const b = new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, r); b.deleteAttribute('uv'); c.set(col as any); b.setAttribute('teinte', new THREE.BufferAttribute(new Float32Array(36 * 4).map((_, i) => [c.r, c.g, c.b, m][i % 4]), 4)); g.push(b); };
  for (const b of z.bati) { if (b.r[2] === 3 && b.r[3] === 3) continue;
    const [bx, by, w, d] = b.r;
    for (let y = by; y < by + d; y++) for (let x = bx; x < bx + w; x++) { bloc(1, 0.02, 1, '#8a7a62', x, 0.012, HZ - 1 - y, 3);
      for (const [s, [a, n]] of Object.entries(SENS)) { if (x + a >= bx && x + a < bx + w && y + n >= by && y + n < by + d) continue; const X = x + a * 0.46, R = HZ - 1 - y - n * 0.46, sn = !a, porte = b.p.includes(`${x},${y}${s}`), h = s === 's' ? 0.55 : 1.35;
        if (!porte) { bloc(sn ? 1 : 0.09, h, sn ? 0.09 : 1, '#a89a7c', X, h / 2, R, 2); bloc(sn ? 1.04 : 0.14, 0.035, sn ? 0.14 : 1.04, '#39444e', X, h + 0.017, R, 4); bloc(sn ? 1 : 0.12, 0.2, sn ? 0.12 : 1, '#6e7277', X, 0.1, R, 1); }
        else for (const q of [-0.45, 0.45]) bloc(0.1, 1.2, 0.1, b.c[1], X + (sn ? q : 0), 0.6, R + (sn ? 0 : q), 3); } }
  }
  const objet = (ch: string, x: number, r: number) => {
    if (ch === 'S' || ch === 'X') bloc(0.9, 0.5, 0.6, '#6b4a2e', x, 0.25, r, 3);
  };
  for (let y = 0; y < HZ; y++) for (let x = 0; x < LZ; x++) { const ch = lettre(z, x, y), b = dedans(z, x, y), r = HZ - 1 - y;
    if (b && b.r[2] === 3 && ch !== 'C') continue; objet(ch, x, r); }
  if (!g.length) return null; const t = mergeGeometries(g)!; borde(t); return t;
}

export async function creerQuartier(toile: HTMLCanvasElement) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }); rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.85;
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap; rendu.shadowMap.autoUpdate = false; rendu.setClearColor('#0a1420');
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 1, 170), brume = new THREE.Fog('#0a1420', 30, 75); scene.fog = brume;
  scene.add(new THREE.HemisphereLight('#7f9cc0', '#1b1a22', 1.15));
  const lune = new THREE.DirectionalLight('#a9c4e8', 2.1); lune.position.set(-9, 18, 9); lune.castShadow = true; lune.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 2048 : 4096); lune.shadow.bias = -0.001; lune.shadow.normalBias = 0.03; Object.assign(lune.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 2, far: 44 }); scene.add(lune);
  scene.environment = cielReflets(rendu); scene.environmentIntensity = 1;

  // --- plan : lampes, boutiques, carte de lumière ---
  type Ou = [number, number, number, number?]; const objets: Record<string, Ou[]> = {}, met = (nom: string, x: number, z: number, tour = 0) => { (objets[nom] ??= []).push([x, 0, z, tour]); };
  const lampes: THREE.Vector2[] = [], boutiques: { x: number; r: number; place: boolean }[] = [], murs: [number, number, number, number][] = [], genre = new Uint8Array(L * H * 4);
  ORDRE.forEach((ligne, i) => ligne.forEach((q, k) => { const z = ZONES[q], [cx, cr] = coin(i, k);
    for (let y = 0; y < HZ; y++) for (let x = 0; x < LZ; x++) { const ch = lettre(z, x, y), b = dedans(z, x, y), X = cx + x, R = cr + HZ - 1 - y; if (ch === 'L') lampes.push(new THREE.Vector2(px(X), pz(R)));
      if (OBJETS[ch] && !(b && b.r[2] === 3 && ch !== 'C')) met(ch === 'A' && (X + R) % 2 ? 'arbre-2' : OBJETS[ch], px(X), pz(R), ch === 'B' ? Math.PI / 2 : ch === 'A' ? X * 1.7 + R : ch === 'K' || ch === 'T' ? ((X * 7 + R * 3) % 4) * 0.4 - 0.6 : 0);
      if (ch === 'V' && lettre(z, x - 1, y) !== 'V') met('voiture', px(X) + 0.5, pz(R), 0.06); if (ch === 'U' && lettre(z, x - 1, y) !== 'U' && lettre(z, x, y - 1) !== 'U') met('bus', px(X) + 0.5, pz(R) - 2);
      const pres = [-1, 0, 1].some((a) => [-1, 0, 1].some((c) => x + a >= 0 && x + a < LZ && y + c >= 0 && y + c < HZ && dedans(z, x + a, y + c))); genre.set([ch === 'W' ? 255 : 0, b ? 255 : 0, pres && !b ? 255 : 0, 255], (R * L + X) * 4);
      if (b) for (const [s, [a, n]] of Object.entries(SENS)) if (dedans(z, x + a, y + n) !== b && !b.p.includes(`${x},${y}${s}`)) murs.push(a ? [px(X) + a / 2, pz(R) - 0.5, px(X) + a / 2, pz(R) + 0.5] : [px(X) - 0.5, pz(R) - n / 2, px(X) + 0.5, pz(R) - n / 2]); }
    for (const b of z.bati) if (b.r[2] === 3 && b.r[3] === 3) boutiques.push({ x: px(cx + b.r[0] + 1), r: pz(cr + HZ - 2 - b.r[1]), place: q === 0 }); }));
  const P = 8, d = new Uint8Array(L * P * H * P * 4);
  const coupe = (ax: number, az: number, bx: number, bz: number) => murs.some(([x0, z0, x1, z1]) => { const v = x0 === x1, a = v ? ax : az, b = v ? bx : bz, m = v ? x0 : z0; if ((a - m) * (b - m) >= 0) return false; const t = (m - a) / (b - a), o = v ? az + (bz - az) * t : ax + (bx - ax) * t; return o > (v ? z0 : x0) && o < (v ? z1 : x1); });
  for (let j = 0; j < H * P; j++) for (let i = 0; i < L * P; i++) {
    const x = (i + 0.5) / P - L / 2, r = (j + 0.5) / P - H / 2; let l = 0; const chez = genre[(Math.floor(j / P) * L + Math.floor(i / P)) * 4 + 1] > 0;
    for (const q of lampes) { const e = q.distanceTo(new THREE.Vector2(x, r)); if (e < 3.4 && !coupe(q.x, q.y, x, r)) l += Math.max(0, 1 - e / 3.4) ** 1.5 * 0.95; }
    for (const b of boutiques) { if (Math.abs(x - b.x) < 1.5 && Math.abs(r - b.r) < 1.5) l += 0.62; else if (Math.abs(x - b.x) < 1.6 && r > b.r) { const e = r - b.r - 1.5; if (e < 1.5) l += 0.5 * (1 - e / 1.5); } }
    if (!chez) for (const [bx, , bz] of objets.bus ?? []) { // fenêtres du bus sur les pavés, faisceaux des phares
      const dx = Math.max(0, Math.abs(x - bx) - 0.75), dz = Math.max(0, Math.abs(r - bz) - 2.3), e = Math.hypot(dx, dz); if (e > 0 && e < 1.2 && !coupe(bx, bz, x, r)) l += 0.42 * (1 - e / 1.2);
      const f = r - bz - 2.35; if (f > 0 && f < 3.4 && !coupe(bx, bz, x, r)) for (const s of [-0.55, 0.55]) l += 0.7 * Math.exp(-(((x - bx - s) / (0.16 + f * 0.17)) ** 2)) * (1 - f / 3.4) * Math.min(1, f * 4); }
    if (chez && l < 0.3) l = 0.3; l = Math.min(1, l); d.set([255 * l, 170 * l, 88 * l, 255], (j * L * P + i) * 4);
  }
  const carte = new THREE.DataTexture(d, L * P, H * P); carte.colorSpace = THREE.SRGBColorSpace; carte.magFilter = carte.minFilter = THREE.LinearFilter; carte.needsUpdate = true;
  const nature = new THREE.DataTexture(genre, L, H); nature.needsUpdate = true;

  // --- matières peintes ---
  const im = new Image(); im.src = '/horde/3d/decor/matieres.jpg'; await im.decode(); const n = im.width, c = document.createElement('canvas'); c.width = n; c.height = im.height; const g2 = c.getContext('2d', { willReadFrequently: true })!; g2.drawImage(im, 0, 0);
  const couches = new THREE.DataArrayTexture(new Uint8Array(g2.getImageData(0, 0, n, im.height).data.buffer), n, n, im.height / n); couches.wrapS = couches.wrapT = THREE.RepeatWrapping; couches.minFilter = THREE.LinearMipmapLinearFilter; couches.magFilter = THREE.LinearFilter; couches.generateMipmaps = true; couches.anisotropy = 4; couches.needsUpdate = true;
  const u = { uLum: { value: carte as THREE.Texture }, uNature: { value: nature }, uCouches: { value: couches }, uTemps: { value: 0 } };
  const LUMIERE = `
    vec2 carteQ(vec2 p){ return (p + vec2(${L / 2}., ${H / 2}.)) / vec2(${L}., ${H}.); }
    vec3 lampeQ(vec2 p){ return texture2D(uLum, carteQ(p)).rgb; }`;
  function decor(sol = false) {
    const m = new THREE.MeshLambertMaterial();
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vM; varying vec3 vN; ${sol ? '' : 'attribute vec4 teinte; varying vec4 vT;'}`).replace('#include <project_vertex>', `#include <project_vertex>
        mat4 mm = modelMatrix;
        #ifdef USE_INSTANCING
          mm = modelMatrix * instanceMatrix;
        #endif
        vM = (mm * vec4(position, 1.)).xyz; vN = normalize(mat3(mm) * normal); ${sol ? '' : 'vT = teinte;'}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM; varying vec3 vN; ${sol ? '' : 'varying vec4 vT;'} uniform sampler2D uLum, uNature; uniform mediump sampler2DArray uCouches; uniform float uTemps; vec3 nM; float mouille = 0.; ${LUMIERE}`)
        .replace('#include <color_fragment>', sol ? `
          vec3 na = texture2D(uNature, carteQ(vM.xz)).rgb; nM = vec3(0., 1., 0.); vec3 vers = normalize(cameraPosition - vM);
          vec3 a = texture(uCouches, vec3(vM.xz * .8, 4.)).rgb, b = texture(uCouches, vec3(vM.xz * .5, 0.)).rgb; float g = texture(uCouches, vec3(vM.xz * .11, 7.)).b * 2. - .7; vec3 t = mix(a, b, na.b);
          vec3 col = mix(vec3(.075, .098, .13), vec3(.135, .15, .165), na.b) * (.05 + t.b * 1.6) * (.72 + .5 * g); nM = normalize(vec3((t.r - .5) * 1.7, 1., -(t.g - .5) * 1.7));
          if (na.r > .5) { col = vec3(.02, .06, .09); vec2 o = sin(vM.xz * vec2(5., 9.) + uTemps * vec2(.8, 1.1)); nM = normalize(vec3(o.x * .12, 1., o.y * .12)); }
          mouille = mix(1., .6, na.b); diffuseColor.rgb = col;` : `
          nM = normalize(vN); vec3 vers = normalize(cameraPosition - vM); float k = floor(vT.a + .5); vec3 col = mix(vec3(dot(vT.rgb, vec3(.3, .55, .15))), vT.rgb, k > 8.5 ? 1. : .84);
          vec2 q = vM.xy; vec3 ax = vec3(1., 0., 0.), ay = vec3(0., 1., 0.); if (abs(nM.y) > .6) { q = vec2(vM.x, -vM.z); ay = vec3(0., 0., -1.); } else if (abs(nM.x) > .6) { q = vM.zy; ax = vec3(0., 0., 1.); }
          if (k < 8.5) { float e = k < 1.5 ? 1. : k < 2.5 ? .55 : k < 3.5 ? 1.2 : k < 4.5 ? 1.4 : k < 5.5 ? .8 : k < 6.5 ? (abs(nM.y) > .6 ? 1. : 0.) : k < 7.5 ? 1. : 1.5; vec3 t = e > 0. ? texture(uCouches, vec3(q * e, k - 1.)).rgb : vec3(.5, .5, .62); col *= .22 + t.b * 1.3; nM = normalize(nM + (ax * (t.r - .5) + ay * (t.g - .5)) * .9); }
          col *= .55 + .45 * smoothstep(0., .5, vM.y); mouille = smoothstep(.5, .9, nM.y) * .5; diffuseColor.rgb = col;`)
        .replace('#include <opaque_fragment>', `
          { vec3 al = max(diffuseColor.rgb, vec3(.008)); float froid = dot(reflectedLight.directDiffuse, vec3(.333)) / dot(al, vec3(.333)); 
            vec3 l0 = lampeQ(vM.xz); float gx = lampeQ(vM.xz + vec2(.35, 0.)).r - lampeQ(vM.xz - vec2(.35, 0.)).r, gz = lampeQ(vM.xz + vec2(0., .35)).r - lampeQ(vM.xz - vec2(0., .35)).r;
            vec3 dl = normalize(vec3(gx * 2.6, .7, gz * 2.6)); float chaud = l0.r * (.35 + .85 * max(dot(nM, dl), 0.)) * (1. - .5 * smoothstep(1.4, 2.6, vM.y));
            // trois tons : encre bleue, demi-teinte, aplat de lumière
            float i1 = smoothstep(.10, .34, froid), i2 = smoothstep(.45, .8, chaud), i3 = smoothstep(.08, .5, chaud);
            vec3 ton = mix(vec3(.12, .155, .25), vec3(.29, .37, .52), i1); ton = mix(ton, vec3(.80, .54, .31), i3); ton = mix(ton, vec3(1.35, .93, .54), i2);
            outgoingLight = al * ton;
            vec3 demi = normalize(dl + vers); outgoingLight += l0 * pow(max(dot(nM, demi), 0.), 26.) * mouille * .55; // éclat chaud des pierres mouillées
            outgoingLight += vec3(.12, .19, .30) * pow(1. - max(dot(nM, vers), 0.), 3.) * mouille * .55;
            ${sol ? `vec2 f = abs(fract(vM.xz) - .5); if (na.g < .5) outgoingLight += (vec3(.035, .05, .07) + l0 * .07) * smoothstep(.482, .494, max(f.x, f.y));` : 'if (k > 8.5) outgoingLight = vT.rgb * vec3(1.05, .8, .6);'} }
          #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => `quartier${sol}`; return m;
  }
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(L, H).rotateX(-Math.PI / 2), decor(true)); plan.receiveShadow = true; scene.add(plan);
  const bord = new THREE.Mesh(new THREE.BoxGeometry(L + 0.4, 0.6, H + 0.4), new THREE.MeshBasicMaterial({ color: '#0d141b' })); bord.position.y = -0.31; scene.add(bord);
  const mat = decor(), plume = encre(0.006);
  // Traits d'encre : la coque retournée, instanciée comme le modèle.
  const traits: THREE.Object3D[] = [], M4 = new THREE.Matrix4();
  function pose(g: THREE.BufferGeometry, ou: Ou[], ombre = true) {
    const groupe = new THREE.Group(); for (const m of [mat, plume]) { const o = new THREE.InstancedMesh(g, m, ou.length); ou.forEach((p, i) => o.setMatrixAt(i, M4.makeRotationY(p[3] ?? 0).setPosition(p[0], p[1], p[2]))); o.computeBoundingSphere(); if (m === mat) { o.castShadow = ombre; o.receiveShadow = true; } else traits.push(o); groupe.add(o); } scene.add(groupe); return groupe;
  }
  const [gF, gL, gR, gV, gE] = await Promise.all([modele('fontaine'), modele('reverbere'), modele('boulangerie-rdc'), modele('boulangerie-facade'), modele('boulangerie-etage', { CBBFA5: 8 })]);
  const [fx, fr] = coin(1, 0), centre: [number, number] = [px(fx + 5), pz(fr + 6)];
  pose(gF, [[centre[0], 0, centre[1]]]); pose(gL, lampes.map((p) => [p.x, 0, p.y])); const ou = boutiques.map((b) => [b.x, 0, b.r] as Ou);
  pose(gR, ou); const facades = pose(gV, ou), etages = pose(gE, ou); etages.visible = false;
  await Promise.all(Object.entries(objets).map(async ([nom, l]) => pose(await modele(nom), l)));
  ORDRE.forEach((ligne, i) => ligne.forEach((q, k) => { const [cx, cr] = coin(i, k); const g = attente(ZONES[q]); if (g) pose(g, [[px(cx), 0, pz(cr)]]); }));

  // --- reflets étirés sur les pavés, halos, pluie ---
  const sources = [...lampes.map((p) => [p.x, p.y, 1.95, 0.34]), ...boutiques.flatMap((b) => [-0.9, 0, 0.9].map((a) => [b.x + a, b.r + 1.62, 0.65, 0.42]))];
  const quad = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1) as any); quad.instanceCount = sources.length; quad.setAttribute('src', new THREE.InstancedBufferAttribute(new Float32Array(sources.flat()), 4));
  const reflets = new THREE.Mesh(quad, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u as any, vertexShader: `attribute vec4 src; varying vec2 q; varying vec3 w; void main(){ vec2 a = cameraPosition.xz - src.xy; float D = length(a); a /= D; float loin = D * src.z / (cameraPosition.y + src.z); q = vec2(position.x * 2., position.y + .5); vec2 p = src.xy + a * (q.y * loin * 2.1) + vec2(-a.y, a.x) * q.x * src.w * (1. + q.y * .4); w = vec3(p.x, .014, p.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: `varying vec2 q; varying vec3 w; uniform sampler2D uNature; uniform mediump sampler2DArray uCouches; ${LUMIERE.replace('vec3 lampeQ', 'uniform sampler2D uLum; vec3 lampeQ')} void main(){ vec2 c = carteQ(w.xz); if (c.x < 0. || c.y < 0. || c.x > 1. || c.y > 1. || texture2D(uNature, c).g > .5) discard; vec3 t = texture(uCouches, vec3(w.xz * .8, 4.)).rgb; float casse = smoothstep(.36, .72, t.b + (t.g - .5) * .9); float f = exp(-q.x * q.x * 5.) * smoothstep(0., .12, q.y) * exp(-pow((q.y - .42) * 2.6, 2.)); gl_FragColor = vec4(vec3(1., .56, .2) * f * casse * 1.05, 1.); }` })); reflets.frustumCulled = false; reflets.renderOrder = 2; scene.add(reflets);
  const cl = document.createElement('canvas'); cl.width = cl.height = 64; const gl = cl.getContext('2d')!, ra = gl.createRadialGradient(32, 32, 1, 32, 32, 32); ra.addColorStop(0, '#ffc070'); ra.addColorStop(0.12, '#f39a40b0'); ra.addColorStop(0.4, '#d8742440'); ra.addColorStop(1, '#c8601a00'); gl.fillStyle = ra; gl.fillRect(0, 0, 64, 64); const halo = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cl), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false });
  for (const p of lampes) { const s = new THREE.Sprite(halo); s.position.set(p.x, 1.95, p.y); s.scale.setScalar(1.8); s.renderOrder = 3; scene.add(s); }
  const N = 700, gp = new THREE.InstancedBufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.012, 0, 0, 0.03, 0.5, 0], 3)); gp.instanceCount = N; gp.setAttribute('graine', new THREE.InstancedBufferAttribute(new Float32Array(N * 3).map(() => Math.random()), 3));
  const pluie = new THREE.Mesh(gp, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...u, uCible: { value: new THREE.Vector3() } }, vertexShader: 'attribute vec3 graine; uniform float uTemps; uniform vec3 uCible; void main(){ vec3 b = vec3(graine.x * 26. - 13., fract(graine.y - uTemps * (1.1 + graine.z * .4)) * 11., graine.z * 97.); b.z = fract(b.z) * 26. - 13.; gl_Position = projectionMatrix * viewMatrix * vec4(position + b + vec3(uCible.x, 0., uCible.z), 1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(.62, .75, .92, .3); }' })); pluie.frustumCulled = false; scene.add(pluie);

  // --- figurines du jeu, pour l'échelle et la charge ---
  const vide = new THREE.DataTexture(new Uint8Array([128, 128, 0, 255]), 1, 1); vide.needsUpdate = true;
  const M = creerMatieres({ value: carte }, vide, { L, H, LAMPES: [{ x: 0, y: 0 }] }), modeles = creerModeles((p, t) => M.matiere(p, 'perso', t), () => new THREE.Object3D(), () => {}); const figures: { maj(dt: number): void }[] = [], sm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  await Promise.all([modeles.tout, M.pret]);
  const pion = (nom: Modele, col: string, x: number, r: number, tour: number, i = 0) => { const f = modeles.cree(nom, i), g = new THREE.Group(), s = new THREE.Mesh(socle(col, nom === 'souffleur' ? 0.41 : 0.36), sm); s.receiveShadow = s.castShadow = true; f.objet.position.y = SOCLE; g.add(f.objet, s); g.position.set(px(x), 0.02, pz(r)); g.rotation.y = tour; scene.add(g); figures.push(f.figure); };
  const [a, b] = coin(1, 0); // la place
  pion('nadia', '#b8862f', a + 3, b + 9, 0.3); pion('marcel', '#a5402c', a + 5, b + 8, 0.1); pion('tiago', '#75688f', a + 3, b + 4, 0.2); pion('soline', '#c9632a', a + 1, b + 1, 0.1);
  ([['trainard', 7, 4], ['trainard', 8, 5], ['cavaleur', 7, 7], ['souffleur', 7, 9], ['vigile', 1, 7], ['trainard', 14, 1], ['murmure', 15, 8], ['trainard', 16, -4], ['cavaleur', 3, -5], ['trainard', 7, -4], ['passeur', 15, -8], ['trainard', 5, -8]] as [string, number, number][]).forEach(([k, x, r], i) => pion(k as Modele, '#8e2a22', a + x, b + r, -0.7, i));

  // --- caméra, boucle, mesures ---
  const cam = new MapControls(camera, toile); cam.enableDamping = true; cam.dampingFactor = 0.12; cam.minDistance = 5; cam.maxDistance = 90; cam.maxPolarAngle = 1.25; cam.minPolarAngle = 0.2;
  const VUES = { place: [centre[0], centre[1] - 0.6, 15.5], quartier: [0, 0.5, 40], boutique: [boutiques.find((q) => q.place)!.x + 0.5, boutiques.find((q) => q.place)!.r + 0.8, 6.8] } as const;
  // La brume recule avec la caméra, sinon le quartier entier s'éteint sur un écran étroit.
  cam.addEventListener('change', () => { plume.visible = cam.getDistance() < 48; /* trop loin, le trait ne se voit plus */ const d = Math.max(0, cam.getDistance() - 26); brume.near = 30 + d; brume.far = 75 + d; });
  function vue(k: keyof typeof VUES) { const [x, z, e] = VUES[k], q = k === 'quartier' ? Math.max(e, 41 / camera.aspect) : e * Math.max(1, 0.95 / camera.aspect); cam.target.set(x, 0.3, z); camera.position.set(x + (k === 'quartier' ? 0 : q * 0.12), q * 0.74, z + q * 0.66); }
  // Netteté : si l'écran ne suit pas, on dessine moins de points. Si cela ne change rien, la limite est ailleurs (économie d'énergie) : on garde l'image fine.
  const NIVEAUX = [2, 1.6, 1.3, 1.05].map((v) => Math.min(v, devicePixelRatio)).filter((v, i, t) => t.indexOf(v) === i); let niveau = 0, regle = false, essai = 0, calme = 0;
  const nettete = () => NIVEAUX[niveau];
  function ajuste(ips: number) {
    if (regle || ++calme < 3) return; calme = 0;
    if (essai && ips < essai * 1.08) { niveau--; regle = true; taille(); return; }
    if (ips >= 52 || niveau === NIVEAUX.length - 1) { regle = ips >= 52; essai = 0; return; }
    essai = ips; niveau++; taille();
  }
  const taille = () => { const w = toile.clientWidth, h = toile.clientHeight; if (!w || !h) return; rendu.setPixelRatio(nettete()); rendu.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const veille = new ResizeObserver(taille); veille.observe(toile); taille(); vue('place');
  let id = 0, avant = 0, images = 0, depuis = 0, lentes = 0; const mesure = { ips: 0, lentes: 0, triangles: 0, appels: 0, nettete: 0 };
  const boucle = (t: number) => { id = requestAnimationFrame(boucle); const dt = Math.min(0.1, (t - avant) / 1000); if (t - avant > 34 && avant) lentes++; avant = t; u.uTemps.value += dt; M.u.uTemps.value += dt; for (const f of figures) f.maj(dt); cam.target.x = THREE.MathUtils.clamp(cam.target.x, -L / 2, L / 2); cam.target.z = THREE.MathUtils.clamp(cam.target.z, -H / 2, H / 2); cam.update(); (pluie.material as THREE.ShaderMaterial).uniforms.uCible.value.copy(cam.target); rendu.render(scene, camera);
    images++; if (t - depuis > 1000) { Object.assign(mesure, { ips: Math.round(images * 1000 / (t - depuis)), lentes, triangles: rendu.info.render.triangles, appels: rendu.info.render.calls, nettete: nettete() }); ajuste(mesure.ips); images = lentes = 0; depuis = t; } };
  rendu.shadowMap.needsUpdate = true; id = requestAnimationFrame(boucle);
  return { vue, mesure, camera, cam,
    boutiques(ouvertes: boolean) { facades.visible = !ouvertes; rendu.shadowMap.needsUpdate = true; },
    etage(oui: boolean) { etages.visible = oui; if (oui) facades.visible = true; rendu.shadowMap.needsUpdate = true; },
    contours(oui: boolean) { for (const o of traits) o.visible = oui; },
    detruire() { cancelAnimationFrame(id); veille.disconnect(); cam.dispose(); modeles.detruire(); M.detruire(); scene.traverse((o: any) => { o.geometry?.dispose(); }); rendu.dispose(); } };
}
