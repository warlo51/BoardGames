// Essai de style « figurine peinte ». Les objets du PC arrivent en formes nettes : ici chaque bloc reçoit des arêtes cassées, un léger désordre et sa propre teinte.
import * as THREE from 'three';
import { sansIndirect } from './indirect';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// 1 pierre, 2 bois, 3 métal, 4 feuille, 5 peinture, 9 lumière
const BOIS = ['8A5A32', '7A4C28', '99683B', '6B4224', '5A371E', '4A3828', '4A2C1A'], PIERRE = ['8C8578', '7B776D', '9C9281', '6E706C', '857A68', '6F6D68', '7C7870', '63635F', '87806F', '2A2622'], METAL = ['3A4248', '23282C', 'C08A35', '6A3A24', '55402F', '7A4A2C', '3E2E26', '1C2022'], FEUILLE = ['6E7A2E', '8A8A34', '55662A', 'A8963C', '7A7030', '3F5A36', '34492E', '4C6A3C', '6F8F4A', 'B8963E', 'C9A64C', 'A8863A'];
const SUIE = ['17141B', '1E1A24', '120F15'];
const sorte = (hex: string) => SUIE.includes(hex) ? 6 : PIERRE.includes(hex) ? 1 : BOIS.includes(hex) ? 2 : METAL.includes(hex) ? 3 : FEUILLE.includes(hex) ? 4 : 5;
const cle = (p: THREE.Vector3) => `${Math.round(p.x * 5e3)},${Math.round(p.y * 5e3)},${Math.round(p.z * 5e3)}`;

/** Transforme un objet du PC en volume sculpté : normales douces, arêtes, teinte et repère de chaque pièce. */
export function sculpte(scene: THREE.Object3D) {
  const P: number[] = [], N: number[] = [], T: number[] = [], L: number[] = [], restes: THREE.BufferGeometry[] = [], c = new THREE.Color(); let graine = 7;
  const al = () => (graine = (graine * 16807) % 2147483647) / 2147483647, V = () => new THREE.Vector3();
  scene.updateMatrixWorld(true);
  scene.traverse((o: any) => {
    if (!o.isMesh) return; const vif = o.material.name[0] === '!', hex = o.material.name.replace('!', '').slice(0, 6), m = vif ? 9 : sorte(hex), g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld) as THREE.BufferGeometry, pos = g.attributes.position, n = pos.count / 3;
    // pièces séparées : les triangles qui partagent un point vont ensemble
    const chef = Array.from({ length: n }, (_, i) => i), tete = (i: number): number => { while (chef[i] !== i) i = chef[i] = chef[chef[i]]; return i; }, vus = new Map<string, number>(), pt = Array.from({ length: pos.count }, (_, i) => V().fromBufferAttribute(pos, i));
    pt.forEach((p, i) => { const k = cle(p), t = Math.floor(i / 3), a = vus.get(k); if (a === undefined) vus.set(k, t); else chef[tete(t)] = tete(a); });
    const lots = new Map<number, number[]>(); for (let t = 0; t < n; t++) { const k = tete(t); lots.get(k)?.push(t) ?? lots.set(k, [t]); }
    for (const lot of lots.values()) {
      const s = 0.86 + al() * 0.28, chaud = (al() - 0.5) * 0.07; c.set(`#${hex}`); const teinte = vif ? [c.r, c.g, c.b, 9] : [c.r * s * (1 + chaud), c.g * s, c.b * s * (1 - chaud), m], dec = al() * 20;
      const pts = lot.flatMap((t) => [pt[t * 3], pt[t * 3 + 1], pt[t * 3 + 2]]), uniques = new Map(pts.map((p) => [cle(p), p])), axes: THREE.Vector3[] = [];
      if (lot.length === 12 && uniques.size === 8) for (const t of lot) { const f = V().crossVectors(V().subVectors(pt[t * 3 + 1], pt[t * 3]), V().subVectors(pt[t * 3 + 2], pt[t * 3])).normalize(); if (!axes.some((a) => Math.abs(a.dot(f)) > 0.98)) axes.push(f); }
      if (axes.length !== 3) { // rond, boule, feuille : on garde la forme, on adoucit
        let q = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap((p) => [p.x, p.y, p.z]), 3)); q = toCreasedNormals(q, 0.7); const k = q.attributes.position.count;
        q.setAttribute('teinte', new THREE.Float32BufferAttribute(Array.from({ length: k }, () => teinte).flat(), 4)); q.setAttribute('loc', new THREE.Float32BufferAttribute(pts.flatMap((p) => [p.y * 1 + dec, p.x, p.z]), 3)); restes.push(q); continue;
      }
      const mi = V(); for (const p of uniques.values()) mi.add(p); mi.divideScalar(8);
      const cotes = axes.map((a) => ({ a, h: Math.max(...pts.map((p) => V().subVectors(p, mi).dot(a))) })).sort((a, b) => b.h - a.h), min = cotes[2].h * 2, r = Math.min(0.034, Math.max(0.003, min * (m === 1 ? 0.2 : 0.17))), flou = m === 1 ? Math.min(0.02, min * 0.09) : m === 2 ? Math.min(0.006, min * 0.05) : 0;
      const S = [-1, 1], coin = new Map<string, THREE.Vector3>(); for (const a of S) for (const b of S) for (const d of S) { const p = mi.clone(); [a, b, d].forEach((q, i) => p.addScaledVector(cotes[i].a, q * cotes[i].h + (al() - 0.5) * 2 * flou)); coin.set(`${a}${b}${d}`, p); }
      const pointe = (q: number[], i: number) => { const p = coin.get(q.join(''))!.clone(); for (let j = 0; j < 3; j++) if (j !== i) p.addScaledVector(cotes[j].a, -q[j] * r); return { p, n: cotes[i].a.clone().multiplyScalar(q[i]) }; };
      const tri = (...v: { p: THREE.Vector3; n: THREE.Vector3 }[]) => { const f = V().crossVectors(V().subVectors(v[1].p, v[0].p), V().subVectors(v[2].p, v[0].p)), dehors = V().add(v[0].p).add(v[1].p).add(v[2].p).divideScalar(3).sub(mi); if (f.dot(dehors) < 0) v = [v[0], v[2], v[1]]; for (const { p, n } of v) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); T.push(...teinte); const d = V().subVectors(p, mi); L.push(d.dot(cotes[0].a) + dec, d.dot(cotes[1].a) + dec, d.dot(cotes[2].a)); } };
      const met = (q: number[], i: number, v: number) => q.map((x, j) => (j === i ? v : x));
      for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, k = (i + 2) % 3;
        for (const s0 of S) { const f = S.flatMap((a) => S.map((b) => pointe(met(met(met([0, 0, 0], i, s0), j, a), k, b), i))); tri(f[0], f[1], f[2]); tri(f[1], f[3], f[2]); }
        for (const a of S) for (const b of S) { const q0 = met(met(met([0, 0, 0], j, a), k, b), i, -1), q1 = met(q0, i, 1), e = [pointe(q0, j), pointe(q1, j), pointe(q0, k), pointe(q1, k)]; tri(e[0], e[1], e[2]); tri(e[1], e[3], e[2]); } }
      for (const a of S) for (const b of S) for (const d of S) tri(pointe([a, b, d], 0), pointe([a, b, d], 1), pointe([a, b, d], 2));
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('teinte', new THREE.Float32BufferAttribute(T, 4)); g.setAttribute('loc', new THREE.Float32BufferAttribute(L, 3));
  return mergeGeometries([...(P.length ? [g] : []), ...restes])!;
}

let grain: THREE.DataTexture | undefined;
function imageGrain() {
  if (grain) return grain; const d = new Uint16Array(65536), f = (x: number) => x - Math.floor(x);
  for (let i = 0; i < 65536; i++) { let x = f((i & 255) * 123.34), y = f((i >> 8) * 456.21); const q = x * (x + 45.32) + y * (y + 45.32); x += q; y += q; d[i] = THREE.DataUtils.toHalfFloat(f(x * y)); }
  grain = new THREE.DataTexture(d, 256, 256, THREE.RedFormat, THREE.HalfFloatType); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.magFilter = grain.minFilter = THREE.LinearFilter; grain.needsUpdate = true; return grain;
}
const BRUIT = `
  float hs(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  uniform sampler2D grain; // le même bruit, lu dans une petite image au lieu d'être recalculé
  float br(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return textureLod(grain, (i + f + .5) / 256., 0.).r; }
  float fb(vec2 p){ return br(p) * .55 + br(p * 2.1 + 3.7) * .3 + br(p * 4.3 + 9.1) * .15; }`;
// Liseré froid qui détache les volumes du fond, comme une lampe placée derrière la table.
const LISERE = (f: string) => `#include <opaque_fragment>`.replace('#include', `{ vec3 vw = normalize(vViewPosition); float ri = pow(clamp(1. - dot(normal, vw), 0., 1.), 3.2); vec3 nw = inverseTransformDirection(normal, viewMatrix); outgoingLight += vec3(.34, .52, .72) * ri * ${f} * smoothstep(-.2, .7, nw.y + .35 * -nw.z); if (!(dot(outgoingLight, vec3(1.)) < 1e4)) outgoingLight = vec3(0.); outgoingLight = clamp(outgoingLight, 0., 6.); }\n#include`);

/** Le style choisi le 01/01/2027, « figurines peintes » : 1 le montre, 0 rend l'ancien pour comparer. */
export const PEINT = { value: 1 };
// Une lampe trop loin n'éclaire pas : on saute son calcul.
const LAMPES = THREE.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight/g, 'if ( directLight.visible ) RE_Direct( directLight');

/** Matière des objets sculptés : bois veiné, pierre moussue, métal usé, arêtes éclaircies au pinceau. */
export function peinture() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 }), u = { guerre: { value: 0 }, eclat: { value: 1 }, suie: { value: 0 }, ...sansIndirect(), foyers: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, -99, 0, 1)) }, noirs: { value: new THREE.DataTexture(new Float32Array(4), 1, 1, THREE.RGBAFormat, THREE.FloatType) } }; u.noirs.value.needsUpdate = true; m.userData.u = u; // `noirs` : pour chaque case du plateau, l'intérieur noir qui la contient (x0, z0, x1, z1), vide ailleurs ; à quel point il est noir se lit dans la moitié de la partie décimale de x0
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { grain: { value: imageGrain() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 teinte; attribute vec3 loc; varying vec4 vT; varying vec3 vL, vB, vM;').replace('#include <project_vertex>', '#include <project_vertex>\nvT = teinte; vL = loc; mat4 mm = modelMatrix;\n#ifdef USE_INSTANCING\nmm = modelMatrix * instanceMatrix;\n#endif\nvB = mat3(mm) * normal; vM = (mm * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vT; varying vec3 vL, vB, vM; uniform float guerre, eclat, suie, dose; uniform vec4 foyers[6], cadre; uniform highp sampler2D noirs; uniform sampler2D occ, reb; float rug = .8, met = 0., veine = 0., ouvert = 1.; vec3 rebond = vec3(0.); ${BRUIT}`)
      .replace('#include <color_fragment>', `
        float k = floor(vT.a + .5), usure = smoothstep(.04, .26, 1. - length(vB)); vec3 nw = normalize(vB), col = vT.rgb; float gros = fb(vM.xz * 1.7 + vM.y * 1.3);
        if (dose > 0.) { vec2 w = (vM.xz + nw.xz * .2 + cadre.xy) / cadre.zw; vec2 o = texture2D(occ, w).rg; ouvert = mix(mix(o.r, o.g, smoothstep(.05, .75, vM.y)), 1., smoothstep(.9, 1.9, vM.y)); rebond = texture2D(reb, w).rgb * (1. - smoothstep(1.4, 2.6, vM.y)) * dose; ouvert = mix(1., ouvert, dose); }
        if (k < 1.5) { // pierre : aplats irréguliers, fissures, mousse sur le dessus
          float a = fb(vL.xy * 5. + vL.z * 7.), f = abs(fb(vL.xy * 3.1 + vL.z * 4. + 7.) - .5); col *= .62 + a * .8; col *= mix(.55, 1., smoothstep(.0, .022, f + .05 * step(.46, fb(vL.xy * 1.3 + 2.)))); col = mix(col, col * vec3(.86, .95, 1.12), gros * .6); rug = .92;
          float mo = smoothstep(.50, .66, fb(vM.xz * 2.3 + 4.) + nw.y * .13 - .06) * smoothstep(.35, .8, nw.y); col = mix(col, vec3(.105, .125, .045) * (.6 + a * 1.1), mo * .85);
          col = mix(col, vT.rgb * 1.75 + .03, usure * (.35 + .5 * a)); }
        else if (k < 2.5) { // bois : veines dans la longueur de la planche
          vec2 q = vec2(vL.x * 1.5, (vL.y + vL.z) * 17.); q.y += (fb(vec2(vL.x * 2.2, vL.y * 3.)) - .5) * 5.; float v = fb(q), noeud = smoothstep(.09, .02, abs(fract(q.y * .5) - .5) * (.4 + v)); col *= .58 + v * .92; col *= 1. - noeud * .38; rug = .72; col = mix(col, vT.rgb * vec3(1.95, 1.75, 1.45), usure * (.4 + .5 * v)); }
        else if (k < 3.5) { float a = fb(vL.xy * 9. + vL.z * 5.); col *= .6 + a * .8; met = .55; rug = .42 + a * .3; col = mix(col, vT.rgb * 2.2 + .05, usure * .75); }
        else if (k < 4.5) { col *= .34 + .62 * smoothstep(.1, 1.1, vM.y + gros * .4); col *= .85 + .4 * fract(vL.x * 3.7); rug = .8; }
        else if (k > 6.5 && k < 7.5) { // dalle de jeu : une par case, unie, pour que seuls les joints dessinent le quadrillage
          float a = fb(vL.xy * 4. + vL.z * 6.); col *= (.86 + .24 * a) * (.90 + .20 * hs(floor(vM.xz) + 5.)); rug = .9; col = mix(col, vT.rgb * 1.7 + .02, usure * .6); }
        else if (k > 7.5 && k < 8.5) { // pavé adouci : mêmes pierres, sans fissures ni grandes taches, à peine de mousse
          float a = fb(vL.xy * 4. + vL.z * 6.), mo = smoothstep(.56, .74, fb(vM.xz * 2.3 + 4.)) * smoothstep(.35, .8, nw.y); col *= .84 + .3 * a; col = mix(col, vec3(.12, .14, .07), mo * .35); rug = .92; col = mix(col, vT.rgb * 1.5 + .02, usure * .35); }
        else if (k < 8.5) { float a = fb(vL.xy * 7. + vL.z * 6.); col *= .78 + a * .45; float ecaille = smoothstep(.70, .74, fb(vL.xy * 11. + 3.)); col = mix(col, vec3(.10, .08, .065), ecaille * .7 * step(k, 5.5)); rug = .5 + a * .25; col = mix(col, vT.rgb * 1.6 + .04, usure * .7); }
        else if (k > 10.5) { // eau d'un lac : rides lentes, reflets froids, fond qui s'éclaircit près du bord
          float a = fb(vM.xz * vec2(1.3, 3.4) + 2.), b = br(vM.xz * vec2(2.6, 9.) + a * 3.); col *= .7 + a * .7; col = mix(col, vec3(.10, .20, .22), smoothstep(.66, .82, b) * .5); rug = .16 + a * .2; }
        else if (k > 9.5) { // sol naturel : touffes, mottes et graviers, sans joints
          float a = fb(vM.xz * 2.6), b = br(vM.xz * 13.), c = br(vM.xz * 31.); col *= (.50 + a * .55) * (.78 + b * .28 + c * .18); col = mix(col, col * 1.7 + .01, smoothstep(.80, .95, c) * .5); rug = .96; }
        if (k < 8.5) { col *= mix(.55, 1., smoothstep(-.02, .45, vM.y)); col *= .90 + .22 * nw.y; }
        if (guerre > .5 && (k < 8.5 || (k > 9.5 && k < 10.5))) { // après la bataille : impacts sur les murs, suie autour des feux, crasse séchée au sol
          vec2 q = (abs(nw.z) > abs(nw.x) ? vM.xy : vM.zy) * 4.6; vec2 ce = floor(q); float h = hs(ce + 17.), di = length(fract(q) - .5 - (vec2(hs(ce + 3.), hs(ce + 9.)) - .5) * .5), t = .05 + h * h * .09; float trou = step(.80, h) * (1. - smoothstep(.45, .75, abs(nw.y))) * step(k, 2.5);
          col = mix(col, vT.rgb * 1.7 + .03, trou * smoothstep(t * 2.3, t * .9, di + (br(q * 9.) - .5) * .13) * .5); col = mix(col, vec3(.012), trou * smoothstep(t * .95, t * .45, di + (br(q * 13.) - .5) * .07));
          float ta = smoothstep(.60, .66, fb(vM.xz * 1.15 + 21.)) * smoothstep(.5, .9, nw.y) * step(vM.y, .06) * (k > 6.5 ? .25 : 1.); col = mix(col, vec3(.05, .018, .014), ta * .72); rug = mix(rug, .45, ta);
          float su = 0.; for (int i = 0; i < 6; i++) su = max(su, smoothstep(1.05, .55, distance(vM, foyers[i].xyz) / foyers[i].w + (gros - .5) * .8)); col = mix(col, vec3(.011, .010, .010) + col * .05, su * (k > 6.5 ? .6 : .95)); rug = mix(rug, .97, su); met *= 1. - su; }
        if (suie > .004 && (k < 8.5 || (k > 9.5 && k < 10.5))) { // la suie gagne : d'abord les recoins, puis les murs, puis le sol ; près d'une lampe elle tient moins
          float s0 = 1. - suie * 1.05, n = fb(vM.xz * .9 + vM.y * 1.1 + 31.), g = fb(vM.xz * 5. + vM.y * 4. + 11.), c = smoothstep(s0, s0 + .22, n * .72 + (1. - ouvert) * .75 + (g - .5) * .22); c *= (nw.y > .6 && vM.y < .3 ? .62 : .84) * (1. - .55 * min(1., dot(rebond, vec3(.5))));
          col = mix(col, vec3(.013, .011, .018) + col * .10, c); rug = mix(rug, .95, c); met *= 1. - c; veine = smoothstep(.72, 1., suie) * c * smoothstep(.020, .004, abs(fb(vM.xz * 2.1 + vM.y * 1.7 + 5.) - .5)); }
        diffuseColor.rgb = col;`)
      .replace('#include <lights_fragment_begin>', LAMPES).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * ouvert + diffuseColor.rgb * rebond * .5; reflectedLight.indirectSpecular *= ouvert; totalEmissiveRadiance += vec3(.30, .10, .85) * veine;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rug;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = met;')
      .replace('#include <opaque_fragment>', LISERE('(k < 1.5 ? .16 : .34) * (.3 + diffuseColor.rgb * 2.)').replace('#include', 'if (k > 8.5 && k < 9.5) outgoingLight = vT.rgb * vec3(2.1, 1.8, 1.7) * eclat;\n{ vec3 nn = normalize(vB); bool dessus = nn.y > .6 && vM.y > .5; vec2 q = vM.xz + nn.xz * .35; float nuit = 0., bord = dessus ? .15 : .03; ivec2 ou = ivec2(floor(q)), sz = textureSize(noirs, 0); if (ou.x >= 0 && ou.y >= 0 && ou.x < sz.x && ou.y < sz.y) { vec4 r = texelFetch(noirs, ou, 0); if (r.z > 0.) { vec2 d = min(q - floor(r.xy), r.zw - q); nuit = fract(r.x) * 2. * smoothstep(bord, bord + .06, min(d.x, d.y)); } } outgoingLight = mix(outgoingLight, vec3(.0035, .0035, .007), nuit); }\n#include'));
  };
  m.customProgramCacheKey = () => 'peinture'; return m;
}
/** Premier passage qui ne note que la profondeur : ensuite, seule la surface visible est peinte, jamais ce qui est caché derrière. */
export function profondeur() { return new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }); }
/** Figurine : les textures du PC, sans trait d'encre, avec un pinceau plus contrasté et le liseré.
 * `braise` : les fissures violettes et vives de la peinture éclairent d'elles-mêmes (Éteints). Les réglages communs (`u`) servent aux gestes : éclat d'un coup reçu, effacement en suie, essaim. */
export interface ReglagePeau { coup: { value: THREE.Vector4 }; fond: { value: number }; essaim: { value: number }; temps: { value: number }; bord: { value: THREE.Vector3 } }
export const reglagePeau = (): ReglagePeau => ({ coup: { value: new THREE.Vector4() }, fond: { value: 0 }, essaim: { value: 0 }, temps: { value: 0 }, bord: { value: new THREE.Vector3(1.6, 0.6, 4) } });
/** Donne à chaque papillon de la Nuée son propre centre : ils volent séparément sans s'étirer. */
export function enEssaim(g: THREE.BufferGeometry) {
  const n = g.toNonIndexed(), p = n.attributes.position, c = new Float32Array(p.count * 3), m = new Map<string, number[]>(), cles: string[] = [];
  for (let i = 0; i < p.count; i += 3) { const q = [0, 1, 2].map((k) => (p.getComponent(i, k) + p.getComponent(i + 1, k) + p.getComponent(i + 2, k)) / 3), k = q.map((x) => Math.floor(x / 0.17)).join(); cles.push(k); const s = m.get(k) ?? [0, 0, 0, 0]; q.forEach((x, j) => { s[j] += x; }); s[3]++; m.set(k, s); }
  cles.forEach((k, t) => { const s = m.get(k)!; for (let v = 0; v < 3; v++) for (let j = 0; j < 3; j++) c[(t * 3 + v) * 3 + j] = s[j] / s[3]; }); n.setAttribute('centre', new THREE.BufferAttribute(c, 3)); return n;
}
// Cuir, métal, peau, tissu : reconnus à la teinte et à la carte de métal du modèle. `genre` = part de métal, de peau, de cuir, de tissu.
const GENRES = `#include <metalnessmap_fragment>
  if (peint > .5) { float hi = max(c0.r, max(c0.g, c0.b)), lo = min(c0.r, min(c0.g, c0.b)), sa = (hi - lo) / (hi + .002), chaud = smoothstep(.0, .05, c0.r - c0.g) * step(c0.b, c0.g * 1.05), ve = c0.g / (c0.r + .002);
    float M = smoothstep(.30, .62, metalnessFactor / .45), S = (1. - M) * chaud * smoothstep(.13, .26, hi) * smoothstep(.30, .42, sa) * (1. - smoothstep(.74, .86, sa)) * smoothstep(.36, .46, ve), K = (1. - M) * (1. - S) * chaud * smoothstep(.35, .55, sa) * (1. - smoothstep(.16, .30, hi)); genre = vec4(M, S, K, max(0., 1. - M - S - K));
    roughnessFactor = clamp(roughnessFactor * dot(genre, vec4(.72, .8, .74, 1.05)), .3, 1.); metalnessFactor = mix(metalnessFactor * .25, .82, M); }`;
// Le relief se lit mieux de loin : il se creuse un peu quand la caméra recule.
const RELIEF = THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * (peint > .5 ? mix(1., 1.15, smoothstep(6., 22., vViewPosition.z)) * dot(genre, vec4(1.1, .6, 1.15, 1.)) : 1.);');
// Velours du tissu, et lumière chaude qui traverse un peu la peau.
const TISSU = `#include <lights_fragment_end>
  if (peint > .5) { vec3 vw = normalize(vViewPosition); float fr = 1. - clamp(dot(normal, vw), 0., 1.); reflectedLight.indirectDiffuse += diffuseColor.rgb * (genre.w * pow(fr, 2.) * .30 + genre.y * fr * vec3(.34, .12, .06)); }`;
// « Figurines peintes » : pigments plus francs, glacis bleuté dans l'ombre et chaud en lumière, arête au pinceau.
const PEINTURE = `if (peint > .5) { vec3 n = normalize(normal); float loin = smoothstep(7., 24., vViewPosition.z), an = clamp(dot(n, normalize(vViewPosition)), 0., 1.), bo = pow(1. - an, mix(3.4, 2.5, loin)) * smoothstep(-.45, .65, n.y - .5 * n.x), pl = dot(n, normalize(vec3(-.6, .8, .42))), lm = smoothstep(-.15, .66, pl), gr = dot(outgoingLight, vec3(.2126, .7152, .0722));
  outgoingLight = max(mix(vec3(gr), outgoingLight, 1.18), 0.) * mix(vec3(.83, .88, 1.09), vec3(1.18, 1.1, 1.02), lm) + vec3(.006, .006, .013) * (1. - lm) + vec3(.32, .25, .15) * bo * (.55 + .6 * genre.x + .2 * loin) + .11 * diffuseColor.rgb * smoothstep(.72, .96, pl); }\n`;
export function peau(p: THREE.MeshStandardMaterial, braise = false, u?: ReglagePeau, efface = false, vole = false) {
  const m = new THREE.MeshStandardMaterial({ map: p.map, normalMap: p.normalMap, roughnessMap: p.roughnessMap, metalnessMap: p.metalnessMap, roughness: 0.95, metalness: 0.45, side: THREE.DoubleSide, normalScale: new THREE.Vector2(1.5, 1.5) }); m.map!.anisotropy = 8; if (m.normalMap) m.normalMap.anisotropy = 4;
  m.onBeforeCompile = (s) => { s.uniforms.peint = PEINT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <project_vertex>', '#include <project_vertex>\nvH = (modelMatrix * vec4(transformed, 1.)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform float peint; vec4 genre = vec4(0., 0., 0., 1.);').replace('#include <color_fragment>', 'vec3 c0 = diffuseColor.rgb; float lu = dot(c0, vec3(.3, .55, .15)); c0 = mix(vec3(lu), c0, 1.08); diffuseColor.rgb = max(c0, 0.) * 1.5 * mix(.62, 1.08, smoothstep(.1, 1.1, vH));').replace('#include <opaque_fragment>', PEINTURE + LISERE('.75 * (.25 + diffuseColor.rgb * 2.2)')).replace('#include <metalnessmap_fragment>', GENRES).replace('#include <normal_fragment_maps>', RELIEF).replace('#include <lights_fragment_end>', TISSU).replace('#include <lights_fragment_begin>', LAMPES); if (braise) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'float vi = smoothstep(.06, .3, min(c0.b - c0.g * 1.6, c0.b - c0.r * .9)); totalEmissiveRadiance += c0 * vi * 3.2;');
    if (u) { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('varying float vH;', 'varying float vH; uniform vec4 coup;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb += coup.rgb * coup.a * (.25 + 1.6 * pow(max(0., 1. - abs(dot(normal, normalize(vViewPosition)))), 1.6));'); }
    if (u && vole) s.vertexShader = s.vertexShader.replace('varying float vH;', 'varying float vH; uniform float essaim, temps; attribute vec3 centre;').replace('#include <begin_vertex>', 'vec3 transformed = position; { float ph = dot(centre, vec3(91.1, 57.7, 75.3)), bat = sin(temps * 15. + ph); vec3 d = position - centre; d *= 1. + essaim * .15; transformed = centre + d + normal * bat * (.012 + .03 * max(0., essaim)) * smoothstep(.0, .06, length(d)); transformed += vec3(sin(temps * 2.1 + ph), sin(temps * 2.7 + ph * 1.3), cos(temps * 2.4 + ph * .7)) * (.012 + .05 * max(0., essaim)); vec3 r = centre - vec3(0., .62, .03); float a = essaim * (1.4 + sin(ph) * .7), co = cos(a), si = sin(a); vec3 r2 = vec3(r.x * co - r.z * si, r.y, r.x * si + r.z * co); transformed += r2 - r + essaim * (r2 * (.75 + .55 * sin(ph * 1.7)) + vec3(0., .22 * sin(ph * 2.3), 0.)); }');
    if (u && efface) { s.vertexShader = s.vertexShader.replace('varying float vH;', 'varying float vH; varying vec3 vP;').replace('#include <project_vertex>', 'vP = position;\n#include <project_vertex>'); s.fragmentShader = s.fragmentShader.replace('varying float vH;', `varying float vH; varying vec3 vP; uniform float fond; uniform vec3 bord; ${BRUIT}`).replace('#include <color_fragment>', '#include <color_fragment>').replace('#include <map_fragment>', '#include <map_fragment>\nfloat fd = fb(vP.xy * 5. + vP.z * 3.) * .6 + fb(vP.zy * 9. + 4.) * .4 + (1.9 - vP.y) * .12 - fond * 1.25 + .08; if (fd < 0.) discard;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.008), smoothstep(.22, .05, fd) * .9) + bord * smoothstep(.05, .0, fd) * step(.001, fond);'); s.uniforms.grain = { value: imageGrain() }; } };
  m.customProgramCacheKey = () => `peau${braise ? '-braise' : ''}${u ? '-u' : ''}${efface ? '-efface' : ''}${vole ? '-vole' : ''}`; return m;
}
