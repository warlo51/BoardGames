// Effets de lumière, de suie et de verre des Éteints. Tout est dessiné par le calcul, sans image : une réserve de grains partagée, des rayons, des ondes, des traînées.
import * as THREE from 'three';
import { creerElements } from './elements';

type V3 = THREE.Vector3;
type C = [number, number, number];
export const OR: C = [2.6, 1.35, 0.38], FEU: C = [2.8, 0.85, 0.16], BLANC: C = [2.4, 2.1, 1.6], VIOLET: C = [1.05, 0.42, 2.9], SUIE: C = [0.022, 0.018, 0.03], FUMEE: C = [0.16, 0.15, 0.17], CIRE: C = [0.62, 0.5, 0.3], ROUGE: C = [2.4, 0.22, 0.3], AZUR: C = [0.3, 1.3, 2.3], VERT: C = [0.9, 1.9, 0.5];
/** Formes de grain : lueur douce, volute, éclat de verre, papillon, étoile d'impact, goutte. */
export const LUEUR = 0, VOLUTE = 1, ECLAT = 2, PAPILLON = 3, ETOILE = 4, GOUTTE = 5;
export interface Semis { ou: V3; dans?: number; vers?: V3; vite?: number; ouvre?: number; poids?: number; frein?: number; vie?: number; taille?: number; grossit?: number; c?: C; forme?: number; file?: number; force?: number; retard?: number; cible?: () => V3; tire?: number; tourne?: number; sombre?: boolean; sol?: boolean }

const BRUIT = 'float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); } float f2(vec2 p){ return n2(p) * .55 + n2(p * 2.1 + 3.7) * .3 + n2(p * 4.3 + 9.1) * .15; }';

export function creerMagie(scene: THREE.Scene) {
  const vivants = new Set<{ t: number; duree: number; pas: (k: number, dt: number) => void; fin: () => void }>(), attente: { t: number; f: () => void }[] = []; let horloge = 0;
  const vie = (duree: number, pas: (k: number, dt: number) => void, fin = () => {}) => { pas(0, 0); vivants.add({ t: 0, duree, pas, fin }); };
  const apres = (t: number, f: () => void) => { if (t <= 0) f(); else attente.push({ t, f }); };

  // --- grains : deux réserves, la lumière s'ajoute et la suie cache ---
  const reserve = (N: number, sombre: boolean) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (n: string, k: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    const P = at('lieu', 4), D = at('elan', 4), K = at('coul', 4); // lieu + taille, élan + forme, couleur + force
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: sombre ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: { t: { value: 0 } },
      vertexShader: 'attribute vec4 lieu, elan, coul; varying vec2 q; varying vec4 vc; varying float vf, vg; uniform float t; void main(){ q = position.xy; vc = coul; vf = floor(elan.w); vg = fract(elan.w); vec4 p = viewMatrix * vec4(lieu.xyz, 1.); vec2 e = (viewMatrix * vec4(elan.xyz, 0.)).xy; float l = length(e), a = vg * 6.283 + (vf == 1. ? t * (vg - .5) * 1.4 : vf == 2. ? t * (vg - .5) * 14. : 0.); vec2 ax = l > .002 ? e / l : vec2(cos(a), sin(a)); vec2 o = position.x * ax * (lieu.w + l) + position.y * vec2(-ax.y, ax.x) * lieu.w; if (vf == 3.) { float b = abs(sin(t * 17. + vg * 40.)); o = vec2(position.x * (.25 + .75 * b), position.y * .8 + abs(position.x) * (1. - b) * .7) * lieu.w; o = mat2(cos(a), sin(a), -sin(a), cos(a)) * o; } p.xy += o; gl_Position = projectionMatrix * p; }',
      fragmentShader: `varying vec2 q; varying vec4 vc; varying float vf, vg; uniform float t; ${BRUIT}
        void main(){ float d = length(q), a; vec3 c = vc.rgb;
          if (vf < .5) { a = pow(max(0., 1. - d), 2.2); c *= 1. + 2.2 * pow(max(0., 1. - d * 2.2), 2.); }
          else if (vf < 1.5) { float n = f2(q * 1.7 + vg * 37.); a = smoothstep(1., .25, d + (n - .5) * 1.1) * (.55 + .7 * n) * smoothstep(1., .75, d); c *= .55 + n * .9; }
          else if (vf < 2.5) { float r = abs(q.x) * .8 + abs(q.y) * 1.5; a = step(r, .8) * (.55 + .45 * step(.0, q.x * .6 + q.y)); c *= .7 + 1.1 * smoothstep(.55, .8, r); }
          else if (vf < 3.5) { vec2 w = vec2(abs(q.x), q.y); float h = length((w - vec2(.48, .28)) * vec2(1.15, 1.35)), b = length((w - vec2(.4, -.38)) * vec2(1.5, 1.7)); a = step(min(h, b), .5); c *= .35 + 2.2 * smoothstep(.3, .5, min(h, b)); }
          else if (vf < 4.5) { float an = atan(q.y, q.x + 1e-5), r = pow(n2(vec2(an * 5. + vg * 50., vg * 9.)), 2.2); a = pow(max(0., 1. - d / (.22 + r * .95)), 1.6) + .8 * pow(max(0., 1. - d * 2.4), 2.); c *= 1.4; }
          else { a = smoothstep(1., .75, d); c *= .75 + .7 * smoothstep(.7, .1, length(q - vec2(-.3, .35))); }
          a *= vc.a; if (a < .003) discard; gl_FragColor = vec4(c, a); }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = sombre ? 18 : 20; scene.add(o); g.instanceCount = 0;
    type G = { p: V3; v: V3; s: Semis; t: number; d: number; vie: number; gr: number; taille: number };
    const L: G[] = [];
    return { L, m, N, maj(dt: number) {
      let n = 0;
      for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; if (q.d > 0) { q.d -= dt; continue; } q.t += dt; if (q.t >= q.vie) { L[i] = L[L.length - 1]; L.pop(); continue; }
        const s = q.s, f = Math.exp(-(s.frein ?? 0) * dt); q.v.multiplyScalar(f); q.v.y -= (s.poids ?? 0) * dt;
        if (s.cible) { const c = s.cible(); const k = s.tire ?? 6; q.v.x += ((c.x - q.p.x) * k + Math.sin(horloge * 5 + q.gr * 60) * k * 0.35) * dt; q.v.y += ((c.y - q.p.y) * k + Math.sin(horloge * 6.3 + q.gr * 90) * k * 0.3) * dt; q.v.z += ((c.z - q.p.z) * k + Math.cos(horloge * 5.7 + q.gr * 70) * k * 0.35) * dt; }
        if (s.tourne) { const a = s.tourne * dt, co = Math.cos(a), si = Math.sin(a), x = q.v.x; q.v.x = x * co - q.v.z * si; q.v.z = x * si + q.v.z * co; }
        q.p.addScaledVector(q.v, dt); if (s.sol !== false && q.p.y < 0.03 && q.v.y < 0) { q.p.y = 0.03; q.v.set(q.v.x * 0.55, -q.v.y * 0.35, q.v.z * 0.55); }
      }
      for (const q of L) { if (q.d > 0 || n >= N) continue; const s = q.s, k = q.t / q.vie, c = s.c ?? OR, e = s.file ?? 0; P.setXYZW(n, q.p.x, q.p.y, q.p.z, q.taille * (1 + ((s.grossit ?? 1) - 1) * (1 - (1 - k) ** 2))); D.setXYZW(n, q.v.x * e, q.v.y * e, q.v.z * e, (s.forme ?? 0) + q.gr * 0.98 + 0.01); K.setXYZW(n, c[0], c[1], c[2], (s.force ?? 1) * Math.min(1, k * 12) * (k > 0.4 ? 1 - (k - 0.4) / 0.6 : 1)); n++; }
      g.instanceCount = n; o.visible = n > 0; for (const a of [P, D, K]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; } m.uniforms.t.value = horloge;
    } };
  };
  const clair = reserve(1800, false), noir = reserve(700, true), al = Math.random, haut = new THREE.Vector3(0, 1, 0);
  /** Sème des grains : `vers` donne la direction, `ouvre` la dispersion (0 droit, 1 partout). */
  function seme(n: number, s: Semis) {
    const r = s.sombre ? noir : clair, d = (s.vers ?? haut).clone().normalize(), ou = s.ou.clone();
    for (let i = 0; i < n && r.L.length < r.N; i++) { const h = new THREE.Vector3(al() - 0.5, al() - 0.5, al() - 0.5).normalize(), p = ou.clone().addScaledVector(new THREE.Vector3(al() - 0.5, al() - 0.5, al() - 0.5), (s.dans ?? 0) * 2), v = d.clone().lerp(h, s.ouvre ?? 1).normalize().multiplyScalar((s.vite ?? 1) * (0.45 + al() * 0.8)); r.L.push({ p, v, s, t: 0, d: (s.retard ?? 0) * al(), vie: (s.vie ?? 0.6) * (0.65 + al() * 0.6), gr: al(), taille: (s.taille ?? 0.04) * (0.6 + al() * 0.7) }); }
  }
  /** Émet régulièrement pendant une durée. */
  const jet = (duree: number, parSeconde: number, s: () => Semis) => { let reste = 0; vie(duree, (_, dt) => { reste += dt * parSeconde; const n = Math.floor(reste); if (n) { reste -= n; seme(n, s()); } }); };

  // --- formes ---
  const matiere = (frag: string, u: Record<string, THREE.IUniform>, sombre = false, vert = 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }') => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: sombre ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, k: { value: 0 }, ...u }, vertexShader: vert, fragmentShader: `varying vec2 q; uniform float t, k; uniform vec3 c; ${BRUIT} ${frag}` });
  const carre = new THREE.PlaneGeometry(2, 2), sol = carre.clone().rotateX(-Math.PI / 2), bande = new THREE.PlaneGeometry(2, 2, 40, 1), boule = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const montre = (g: THREE.BufferGeometry, m: THREE.ShaderMaterial, c: C, duree: number, pas: (o: THREE.Mesh, k: number) => void) => { const o = new THREE.Mesh(g, m); o.renderOrder = m.blending === THREE.NormalBlending ? 4 : 19; o.frustumCulled = false; m.uniforms.c.value.set(...c); scene.add(o); vie(duree, (k) => { m.uniforms.k.value = k; m.uniforms.t.value = horloge; pas(o, k); }, () => { o.removeFromParent(); m.dispose(); }); return o; };
  /** Onde ronde : au sol, ou dressée face à une direction. */
  function onde(ou: V3, o: { c?: C; r?: number; duree?: number; epais?: number; face?: V3; va?: V3; force?: number } = {}) {
    const { c = OR, r = 1.4, duree = 0.6, epais = 0.12, face, va, force = 1 } = o, m = matiere('uniform float e, f; void main(){ float d = length(q), a = atan(q.y, q.x + 1e-5), n = f2(vec2(a * 3., d * 4. - t * 2.)); float b = smoothstep(e, 0., abs(d - (1. - e)) + (n - .5) * e * .9); b += smoothstep(1. - e, .1, d) * step(d, 1. - e) * 0. + smoothstep(.0, 1. - e, d) * step(d, 1. - e) * .22 * n; gl_FragColor = vec4(c * b * f * pow(max(0., 1. - k), 1.3), 1.); }', { e: { value: epais }, f: { value: force } });
    montre(face ? carre : sol, m, c, duree, (x, k) => { x.position.copy(ou); if (!face) x.position.y = Math.max(0.03, ou.y); if (va) x.position.addScaledVector(va, k); if (face) x.lookAt(x.position.x + face.x, x.position.y + face.y, x.position.z + face.z); x.scale.setScalar(Math.max(0.01, r * (1 - (1 - k) ** 2.4))); });
  }
  /** Tache au sol qui s'étale puis se retire : suie, cire. */
  function flaque(ou: V3, o: { c?: C; bord?: C; r?: number; duree?: number } = {}) {
    const { c = SUIE, bord = VIOLET, r = 0.8, duree = 1.6 } = o, m = matiere('uniform vec3 b; void main(){ float d = length(q), n = f2(q * 2.6 + 5.), a = atan(q.y, q.x + 1e-5), s = smoothstep(0., .22, k) * smoothstep(1., .72, k), l = d + (n - .5) * .5 + .12 * sin(a * 7. + n * 6.) - s * .92 + .06; float p = smoothstep(.02, -.04, l), h = smoothstep(.07, .0, abs(l + .02)) * (.55 + .45 * sin(t * 6. + a * 5.)); if (p + h < .01) discard; gl_FragColor = vec4(mix(c * (.7 + n), b * .55, h * .8), max(p * .94, h * .7) * smoothstep(0., .08, s)); }', { b: { value: new THREE.Vector3(...bord) } }, true);
    montre(sol, m, c, duree, (x) => { x.position.set(ou.x, 0.028, ou.z); x.scale.setScalar(r); });
  }
  /** Sceau lumineux au sol : anneaux, rayons et encoches tracés par le calcul. */
  function sceau(ou: V3, o: { c?: C; r?: number; duree?: number; branches?: number } = {}) {
    const { c = OR, r = 1, duree = 1.4, branches = 8 } = o, m = matiere('uniform float n; float tr(float x, float w){ return smoothstep(w, 0., abs(x)); } void main(){ float d = length(q), a = atan(q.y, q.x + 1e-5) + t * .5, s = smoothstep(0., .25, k) * smoothstep(1., .7, k), v = tr(d - .94, .025) + tr(d - .8, .014) + tr(d - .42, .018), w = abs(fract(a * n / 6.2832) - .5) * 2.; v += smoothstep(.12, .0, (1. - w) * d) * step(.44, d) * step(d, .8) * .9; v += step(.62, fract(a * n * 4. / 6.2832)) * step(.835, d) * step(d, .9) * .7; float b = abs(fract(-a * n / 12.566 + t * .1) - .5) * 2.; v += tr(d - .42 - .3 * b, .02) * .8; v *= step(d, .97) * step(d, s * 1.1); v += .16 * (1. - d) * step(d, 1.) * s; gl_FragColor = vec4(c * v * s, 1.); }', { n: { value: branches } });
    montre(sol, m, c, duree, (x) => { x.position.set(ou.x, 0.034, ou.z); x.scale.setScalar(r); });
  }
  /** Ruban tendu entre deux points mobiles : rayon de lumière, fil, langue de suie. */
  function ruban(a: () => V3, b: () => V3, o: { c?: C; large?: number; duree?: number; onde?: number; sombre?: boolean; pousse?: number; monte?: number; net?: number } = {}) {
    const { c = OR, large = 0.05, duree = 0.5, onde: w = 0, sombre = false, pousse = 0.2, monte = 0, net = 1 } = o, A = new THREE.Vector3(), B = new THREE.Vector3(), m = matiere('uniform float net; void main(){ float x = q.x * .5 + .5, y = abs(q.y), n = f2(vec2(x * 7. - t * 5., q.y * 1.5)); ' + (sombre ? 'float p = smoothstep(1., .55, y + (n - .5) * .7) * smoothstep(1., .9, x) ; float h = smoothstep(.35, .75, y) * p; gl_FragColor = vec4(mix(c, vec3(.55, .22, 1.5), h * .55), p * smoothstep(1., .75, k)); }' : 'float v = pow(max(0., 1. - y), 3.) * (.6 + .8 * n) + net * smoothstep(.22, .05, y) * 1.6; gl_FragColor = vec4(c * v * smoothstep(1., .65, k), 1.); }'), { a: { value: A }, b: { value: B }, l: { value: large }, w: { value: w }, part: { value: 0 }, m: { value: monte }, net: { value: net } }, sombre,
      'varying vec2 q; uniform vec3 a, b; uniform float l, w, t, part, m; vec3 li(float x){ vec3 d = normalize(b - a + 1e-4), u = normalize(cross(d, vec3(.01, 1., .02))), v = cross(u, d); float s = sin(x * 3.1416); return mix(a, b, x) + (u * sin(x * 11. - t * 9.) + v * sin(x * 8. + t * 7.)) * w * s + vec3(0., m * s, 0.); } void main(){ q = uv * 2. - 1.; float x = uv.x * part; vec4 p = viewMatrix * vec4(li(x), 1.), p2 = viewMatrix * vec4(li(x + .02), 1.); vec2 d = p2.xy / -p2.z - p.xy / -p.z; vec2 n = normalize(vec2(-d.y, d.x) + 1e-6); p.xy += n * q.y * l * (.35 + .65 * smoothstep(0., .1, uv.x) * smoothstep(1.04, .8, uv.x)); gl_Position = projectionMatrix * p; }');
    const r = montre(bande, m, c, duree, (_, k) => { A.copy(a()); B.copy(b()); m.uniforms.part.value = Math.min(1, k / pousse); m.uniforms.l.value = large * (k > 0.75 ? 1 - (k - 0.75) * 3.2 : 1); }); if (sombre) r.renderOrder = 17; return r;
  }
  /** Coupole de chaleur ou de protection. */
  /** Bouclier en coupole. `h` : hauteur, pour qu'il dépasse la tête de celui qu'il protège. */
  const dome = (ou: V3, o: { c?: C; r?: number; h?: number; duree?: number } = {}) => { const { c = FEU, r = 1, h = r, duree = 1 } = o; montre(boule, matiere('varying vec3 vn, vv; void main(){ float f = pow(max(0., 1. - abs(dot(normalize(vn), normalize(vv)))), 2.6), n = f2(q * vec2(9., 4.) + vec2(t * .6, -t * 1.8)); float s = smoothstep(0., .15, k) * smoothstep(1., .55, k); gl_FragColor = vec4(c * (f * 1.1 + .12 * smoothstep(.5, .75, n)) * (.6 + n) * s, 1.); }', {}, false, 'varying vec2 q; varying vec3 vn, vv; void main(){ q = uv * 2. - 1.; vec4 p = modelViewMatrix * vec4(position, 1.); vn = normalMatrix * normal; vv = -p.xyz; gl_Position = projectionMatrix * p; }'), c, duree, (x, k) => { x.position.copy(ou); x.scale.set(r, h, r).multiplyScalar(0.55 + 0.45 * Math.min(1, k * 5) ** 0.5); }); };
  /** Traînée d'arme : relie la pointe et la garde à chaque image. */
  function trainee(pointe: () => V3, garde: () => V3, o: { c?: C; duree?: number; reste?: number; sombre?: boolean } = {}) {
    const { c = OR, duree = 0.35, reste = 0.16, sombre = false } = o, N = 28, g = new THREE.BufferGeometry(), P = new THREE.BufferAttribute(new Float32Array(N * 6), 3).setUsage(THREE.DynamicDrawUsage), U = new Float32Array(N * 4), I: number[] = []; for (let i = 0; i < N; i++) { U.set([i / (N - 1), 1, i / (N - 1), 0], i * 4); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } g.setAttribute('position', P); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I);
    const H: { a: V3; b: V3; t: number }[] = [], m = matiere(sombre ? 'void main(){ float x = 1. - (q.x * .5 + .5), y = q.y * .5 + .5, n = f2(vec2(x * 5. + t * 3., y * 4.)); float p = x * smoothstep(0., .5, y) * smoothstep(.25, .6, n + x * .4); gl_FragColor = vec4(mix(c, vec3(.6, .25, 1.7), smoothstep(.8, 1., y) * .8), p * .85); }' : 'void main(){ float x = 1. - (q.x * .5 + .5), y = q.y * .5 + .5, n = f2(vec2(x * 4. + t * 4., y * 5.)); float v = pow(max(0., x), 1.6) * (smoothstep(.2, 1., y) * .5 * (.4 + n) + smoothstep(.86, .98, y) * 1.1); gl_FragColor = vec4(c * v, 1.); }', {}, sombre);
    montre(g, m, c, duree + reste, (_, k) => { const dt = k * (duree + reste); for (const h of H) h.t = dt - (h as any).n; if (dt <= duree) H.unshift(Object.assign({ a: pointe().clone(), b: garde().clone(), t: 0 }, { n: dt })); while (H.length && H[H.length - 1].t > reste) H.pop(); for (let i = 0; i < N; i++) { if (!H.length) { P.setXYZ(i * 2, 0, -9, 0); P.setXYZ(i * 2 + 1, 0, -9, 0); continue; } const f = i / (N - 1) * (H.length - 1), j = Math.floor(f), h = H[j], n = H[Math.min(H.length - 1, j + 1)], e = f - j; for (const [q, o] of [['a', 0], ['b', 1]] as const) { const p0 = H[Math.max(0, j - 1)][q], p1 = h[q], p2 = n[q], p3 = H[Math.min(H.length - 1, j + 2)][q], c = (u: 'x' | 'y' | 'z') => 0.5 * (2 * p1[u] + (p2[u] - p0[u]) * e + (2 * p0[u] - 5 * p1[u] + 4 * p2[u] - p3[u]) * e * e + (3 * p1[u] - p0[u] - 3 * p2[u] + p3[u]) * e * e * e); P.setXYZ(i * 2 + o, c('x'), c('y'), c('z')); } } P.needsUpdate = true; if (k >= 1) g.dispose(); });
  }

  // --- effets composés, communs aux personnages ---
  const eclair = new THREE.PointLight('#fff', 0, 6, 1.6); scene.add(eclair); let feu = 0, eteint = 5;
  const flash = (ou: V3, c: C, force = 14, duree = 0.35) => { eclair.position.copy(ou); const m = Math.max(...c); eclair.color.setRGB(c[0] / m, c[1] / m, c[2] / m); feu = force * 0.7; eteint = 1 / duree; };
  const impact = (ou: V3, c: C = OR, taille = 0.5, vers?: V3) => { seme(1, { ou, c, forme: ETOILE, taille: taille * 1.1, grossit: 1.7, vie: 0.2, vite: 0 }); seme(Math.round(26 * taille + 8), { ou, c, vers, ouvre: vers ? 0.55 : 1, vite: 3.4, frein: 3, poids: 5, vie: 0.55, taille: 0.013, file: 0.035 }); flash(ou, c, 10 + taille * 14, 0.3); };
  const suie = (ou: V3, n = 14, taille = 0.22, vite = 0.8) => { seme(n, { ou, dans: taille * 0.5, sombre: true, forme: VOLUTE, c: SUIE, taille, grossit: 1.9, vie: 1, vite, frein: 2.2, poids: -0.5, force: 0.8 }); seme(Math.round(n * 0.8), { ou, dans: taille * 0.6, c: VIOLET, taille: 0.014, vie: 0.9, vite: vite * 1.2, frein: 1.5, poids: -0.6 }); };
  const fumee = (ou: V3, n = 8, taille = 0.2, c: C = FUMEE) => seme(n, { ou, dans: taille * 0.4, sombre: true, forme: VOLUTE, c, taille, grossit: 2.2, vie: 1.2, vite: 0.45, frein: 1.5, poids: -0.4, force: 0.4 });
  const flammes = (duree: number, parSeconde: number, ou: () => V3, c: C = FEU, vers: V3 = haut, vite = 0.9, taille = 0.13, ouvre = 0.35) => { jet(duree, parSeconde, () => ({ ou: ou(), dans: taille * 0.35, vers, ouvre, vite, c, taille, grossit: 0.35, vie: 0.42, frein: 1.4, poids: -1.6, force: 0.42, forme: VOLUTE })); jet(duree, parSeconde * 0.35, () => ({ ou: ou(), vers, ouvre: 0.5, vite: vite * 1.5, c, taille: 0.012, vie: 0.7, poids: -1.2, frein: 0.6 })); };
  const bris = (ou: V3, n = 10, c: C = [0.2, 0.14, 0.1], vers?: V3, vite = 2.2) => seme(n, { ou, sombre: true, forme: ECLAT, c, vers: vers ?? haut, ouvre: 0.6, vite, poids: 7, vie: 0.8, taille: 0.035, grossit: 0.8 });

  const el = creerElements(scene, { vie, apres, seme, jet, flash, fumee, onde, temps: () => horloge });
  return { el, vie, apres, seme, jet, onde, flaque, sceau, ruban, dome, trainee, flash, impact, suie, fumee, flammes, bris,
    maj(dt: number) {
      horloge += dt; for (let i = attente.length - 1; i >= 0; i--) if ((attente[i].t -= dt) <= 0) { const [a] = attente.splice(i, 1); a.f(); }
      for (const v of [...vivants]) { v.t += dt; const k = Math.min(1, v.t / v.duree); v.pas(k, dt); if (k >= 1) { vivants.delete(v); v.fin(); } }
      eclair.intensity = feu; feu = Math.max(0, feu - feu * dt * eteint * 2.2 - dt * eteint); clair.maj(dt); noir.maj(dt);
    },
    /** Retire tout ce qui est en cours, au changement de personnage. */
    vide() { attente.length = 0; for (const v of vivants) v.fin(); vivants.clear(); el.vide(); clair.L.length = noir.L.length = 0; feu = 0; },
    detruire() { this.vide(); el.detruire(); for (const r of [clair, noir]) r.m.dispose(); for (const g of [carre, sol, bande, boule]) g.dispose(); } };
}
export type Magie = ReturnType<typeof creerMagie>;
