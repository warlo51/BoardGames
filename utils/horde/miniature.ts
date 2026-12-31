// Le style des figurines : dessin à l'encre (aplats, ombres franches, traits) et socle pavé à liseré coloré.
import * as THREE from 'three';
import { Moule } from './figurines';

export const SOCLE = 0.085; // dessus du socle

/** Socle rond : anneau peint à la couleur du personnage, pavés de pierre sur le dessus. */
export function socle(couleur: string, r = 0.36) {
  const m = new Moule(), t = new THREE.Color(couleur), h = { h: 0, s: 0, l: 0 }; t.getHSL(h); t.setHSL(h.h, Math.min(0.85, h.s * 1.9 + 0.12), Math.min(0.42, h.l * 0.72)); couleur = `#${t.getHexString()}`;
  const sombre = `#${t.clone().multiplyScalar(0.4).getHexString()}`;
  m.tube(r - 0.004, r + 0.008, 0.022, sombre, [0, 0.011, 0], undefined, 36);
  m.tube(r - 0.014, r - 0.002, 0.05, couleur, [0, 0.045, 0], undefined, 36);
  m.tube(r - 0.034, r - 0.034, 0.01, '#23272b', [0, 0.072, 0], undefined, 36);
  const p = 0.105, R = r - 0.045; let i = 0;
  for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) {
    const x = (a + (b & 1 ? 0.5 : 0)) * p, z = b * p * 0.86; if (Math.hypot(x, z) > R + 0.012) continue;
    const k = Math.min(1, (R - Math.hypot(x, z)) / 0.05 + 0.45); i++;
    m.rond(p * 0.88 * k, 0.018, p * 0.74 * k, ['#6d6e6c', '#7d7c76', '#5d6163', '#86827a'][(i * 7 + a) & 3], [x, 0.074 + (i % 3) * 0.0025, z], [0, (i % 5 - 2) * 0.03, 0], 0.008);
  }
  return m.fini();
}

/** Normales adoucies et soudées : le contour ne s'ouvre pas aux coutures de la texture. */
export function borde(g: THREE.BufferGeometry) {
  if (g.attributes.bord) return;
  const p = g.attributes.position, n = g.attributes.normal, s = new Map<string, THREE.Vector3>(), k: string[] = [], v = new THREE.Vector3(), b = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const c = `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`; k.push(c); if (!s.has(c)) s.set(c, new THREE.Vector3()); s.get(c)!.add(v.fromBufferAttribute(n, i)); }
  for (const q of s.values()) q.normalize(); k.forEach((c, i) => { const q = s.get(c)!; b.set([q.x, q.y, q.z], i * 3); });
  g.setAttribute('bord', new THREE.BufferAttribute(b, 3));
}

/** Trait d'encre autour de la silhouette : la coque retournée, à peine plus épaisse quand la caméra recule. */
export function encre(epais = 0.0058, couleur = '#07080c') {
  const m = new THREE.MeshBasicMaterial({ color: couleur, side: THREE.BackSide });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bord;').replace('#include <begin_vertex>', `vec3 transformed = position + bord * ${epais.toFixed(4)} * clamp(length((modelViewMatrix * vec4(position, 1.)).xyz) / 9., .55, 1.7);`); };
  m.customProgramCacheKey = () => `encre${epais}`; return m;
}

// --- morceaux du shader « perso » ---
export const DESSIN_FONCTIONS = `
  float gris(vec3 c){ return dot(c, vec3(.3, .55, .15)); }
  // la texture en racine carrée, proche de ce que voit l'oeil, sans le grain fin
  vec3 aplat(vec2 p, float l){ return sqrt(textureLod(map, p, l).rgb); }`;
/** Couleur : aplats en quelques valeurs, et trait atténué pour préserver les matières. */
export const DESSIN_COULEUR = `
  float trait = 0.;
  { vec2 px = 1. / vec2(textureSize(map, 0)), g = fwidth(vMapUv) / px; float l = clamp(log2(max(g.x, g.y)), 0., 5.), lisse = max(l, .65); vec2 e = px * max(1.7, exp2(l) * 1.05);
    vec3 t = aplat(vMapUv, lisse), a = aplat(vMapUv + vec2(e.x, 0.), lisse), b = aplat(vMapUv - vec2(e.x, 0.), lisse), h = aplat(vMapUv + vec2(0., e.y), lisse), d = aplat(vMapUv - vec2(0., e.y), lisse);
    trait = smoothstep(.18, .38, length(a - b) + length(h - d));
    float v = gris(t), q = v * 12., f = fract(q); v = (floor(q) + smoothstep(.32, .68, f)) / 12. + .012; t *= v / max(gris(t), .02);
    t = max(vec3(0.), mix(vec3(gris(t)), t, 1.02)); diffuseColor.rgb = t * t; }`;
/** Lumière : trois tons fondus. L'ombre est une encre bleue, la lampe pose un aplat ambré, la lune un liseré. */
export const DESSIN_LUMIERE = `
  { vec3 a = max(diffuseColor.rgb * (1. - metalnessFactor), vec3(.015)), li = reflectedLight.directDiffuse / a; float i = max(li.r, max(li.g, li.b)) , chaud = clamp((li.r - li.b) / max(i, .05) * 1.6, 0., 1.);
    float moyen = smoothstep(.10, .45, i), clair = smoothstep(.42, .94, i);
    vec3 ton = mix(vec3(.2, .23, .36), mix(vec3(.58, .62, .74), vec3(.72, .58, .46), chaud), moyen); ton = mix(ton, mix(vec3(1.02, 1.05, 1.1), vec3(1.18, 1., .76), chaud), clair);
    float bordure = (1. - smoothstep(.16, .43, dot(nMonde, vueM))) * smoothstep(-.1, .15, nMonde.y + nMonde.x * .4);
    vec3 r = reflect(-vueM, nMonde); float eclat = metalnessFactor * smoothstep(.55, .62, r.y) + (1. - roughnessFactor) * .35 * smoothstep(.86, .9, r.y);
    vec3 c = diffuseColor.rgb * ton * .92; c += (diffuseColor.rgb * .7 + .05) * bordure * mix(vec3(.45, .62, .95), vec3(1., .72, .4), chaud) * .8; c = mix(c, vec3(.85, .92, 1.), eclat * .5 * (.35 + .65 * moyen));
    outgoingLight = mix(c, vec3(.006, .007, .012), trait * .49); }`;
