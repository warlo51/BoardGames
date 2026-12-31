// Matières de la scène : relief, eau, brume, lumière chaude des lampadaires et leurs reflets dans le bitume mouillé.
import * as THREE from 'three';
import * as R from './regles';
import { DESSIN_COULEUR, DESSIN_FONCTIONS, DESSIN_LUMIERE } from './miniature';

export type Genre = 'figurine' | 'perso' | 'ville' | 'sol';
function grain() {
  const n = 256, d = new Uint8Array(n * n * 4), v = new Uint8Array(n * n); let s = 21; for (let i = 0; i < v.length; i++) { s = (s * 16807) % 2147483647; v[i] = (s / 2147483647) * 256; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; d[i * 4] = v[i]; d[i * 4 + 1] = v[((y + 17) % n) * n + ((x + 37) % n)]; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export function creerMatieres(uLum: { value: THREE.Texture }, relief: THREE.Texture, { L, H, LAMPES }: { L: number; H: number; LAMPES: { x: number; y: number }[] } = R) {
  const vierge = new THREE.DataArrayTexture(new Uint8Array(24).fill(128), 1, 1, 6); vierge.needsUpdate = true;
  const u = { uLum, uDetail: { value: vierge as THREE.Texture }, uRelief: { value: relief }, uTemps: { value: 0 }, uBruit: { value: grain() }, uLampes: { value: LAMPES.map((l) => new THREE.Vector3(l.x - (L - 1) / 2 - 0.4, l.y - (H - 1) / 2 - 0.38, 0)) } };
  // Bande de 6 carrés, rangée en couches pour se répéter sans couture.
  const image = new Image(); image.src = '/horde/3d/matieres.jpg';
  const pret = image.decode().then(() => {
    const n = image.width, c = document.createElement('canvas'); c.width = n; c.height = image.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(image, 0, 0);
    const t = new THREE.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, n, image.height).data.buffer), n, n, Math.round(image.height / n));
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; u.uDetail.value = t; vierge.dispose();
  }).catch((e) => console.error('matières', e));
  function matiere(p: THREE.MeshStandardMaterialParameters, genre: Genre, teinte: THREE.Color | null = null) {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0, ...p }), vif = genre !== 'sol' && !!p.vertexColors, uTeinte = { value: teinte ?? new THREE.Color(1, 1, 1) };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u, { uTeinte });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vMonde; ${vif ? 'attribute float lueur; attribute float sorte; varying float vLueur; varying float vSorte;' : ''}`).replace('#include <project_vertex>', `#include <project_vertex>\nvMonde = (modelMatrix * vec4(transformed, 1.)).xyz; ${vif ? 'vLueur = lueur; vSorte = sorte;' : ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vMonde; uniform sampler2D uLum, uRelief; uniform highp sampler2D uBruit; uniform mediump sampler2DArray uDetail; uniform float uTemps; uniform vec3 uLampes[${LAMPES.length}]; uniform vec3 uTeinte; ${vif ? 'varying float vLueur; varying float vSorte;' : ''}
        float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        // bruit 3D en une seule lecture : deux tranches voisines sont rangées dans le rouge et le vert
        float bruit(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); vec2 c = texture2D(uBruit, (i.xy + vec2(37., 17.) * i.z + f.xy + .5) / 256.).rg; return mix(c.x, c.y, f.z); }
        vec2 carte(vec2 p){ return vec2((p.x + ${L / 2}.) / ${L}., (p.y + ${H / 2}.) / ${H}.); }
        vec3 lampe(vec2 p){ vec2 q = carte(p); return q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1. ? texture2D(uLum, q).rgb : vec3(0.); }
        // une goutte par carré : anneau qui s'élargit puis s'efface
        vec2 goutte(vec2 p, float t){ vec2 i = floor(p), f = fract(p) - .5; float k = h3(vec3(i, 1.)), a = fract(t + k); f -= (vec2(h3(vec3(i, floor(t + k))), h3(vec3(i, floor(t + k) + 7.))) - .5) * .5; float r = length(f); return f / max(r, .01) * sin((r - a * .42) * 60.) * smoothstep(.07, 0., abs(r - a * .42)) * (1. - a) * step(a, .8); }
        float flaque = 0.; vec3 nMonde = vec3(0., 1., 0.); vec3 vueM = vec3(0., 1., 0.);`)
        .replace('#include <map_pars_fragment>', `#include <map_pars_fragment>\n${genre === 'perso' ? DESSIN_FONCTIONS : ''}`).replace('#include <map_fragment>', genre === 'perso' ? DESSIN_COULEUR : '#include <map_fragment>')
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 nG = normalize(cross(dFdx(vMonde), dFdy(vMonde))), detail = vec3(0.); vec3 axeX = vec3(1., 0., 0.), axeY = vec3(0., 1., 0.);
          ${genre === 'figurine' ? 'diffuseColor.rgb *= .62 + .45 * bruit(vMonde * 26.);' : ''}
          ${genre === 'ville' ? `
          vec2 uvM = vMonde.xy; if (abs(nG.y) > .6) { uvM = vMonde.xz; axeY = vec3(0., 0., -1.); } else if (abs(nG.x) > .6) { uvM = vMonde.zy; axeX = vec3(0., 0., 1.); }
          float genreM = ${vif ? 'floor(vSorte + .5)' : '0.'}; if (genreM > .5 && genreM < 6.5) { float ech = genreM < 1.5 ? 1.05 : genreM < 2.5 ? .8 : genreM < 3.5 ? 1.3 : genreM < 4.5 ? 1.6 : 1.1; vec3 d = texture(uDetail, vec3(uvM * ech, genreM - 1.)).rgb; detail = vec3((d.rg - .5) * 2., 1.); diffuseColor.rgb *= .25 + d.b * 1.25; }
          float coulure = bruit(vMonde * vec3(9., .9, 9.)); diffuseColor.rgb *= (.62 + .55 * bruit(vMonde * vec3(3., 1.1, 3.))) * mix(.62, 1.08, coulure) * (.42 + .58 * smoothstep(0., .42, vMonde.y + (coulure - .5) * .2));` : ''}
          ${genre === 'sol' ? `
          vec3 rel = texture2D(uRelief, carte(vMonde.xz)).rgb; float dehors = step(.02, rel.b); float bit = step(rel.b, .5) * dehors; flaque = dehors * smoothstep(.47, .62, bruit(vec3(vMonde.x * .9 + 53.0, 3., vMonde.z * .9 + 20.0)) * .72 + bruit(vMonde * 3.7) * .28 + bit * .05);
          axeY = vec3(0., 0., -1.); vec3 d = texture(uDetail, vec3(vMonde.xz * (bit > .5 ? .95 : .7), bit > .5 ? 4. : 5.)).rgb; vec3 d2 = texture(uDetail, vec3(vMonde.zx * .23 + .3, bit > .5 ? 4. : 5.)).rgb;
          detail = vec3(((d.rg - .5) * (bit > .5 ? .75 : .8) + (rel.rg - .5) * 2.2) * (1. - flaque * .95), 1.); diffuseColor.rgb *= (.3 + d.b * 1.1) * (.55 + d2.b * .6); diffuseColor.rgb *= 1. - flaque * .62 - dehors * .16;` : ''}
          ${genre === 'perso' ? 'diffuseColor.rgb *= 1. - .25 * smoothstep(.35, 0., vMonde.y);' : ''}`)
        .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
          ${genre === 'perso' && teinte ? 'float tissu = texture2D(roughnessMap, vRoughnessMapUv).r; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uTeinte * 1.1, tissu);' : ''}
          ${genre === 'sol' ? 'roughnessFactor = mix(mix(.85, .4, dehors), .06, flaque);' : genre === 'ville' ? `roughnessFactor *= mix(1., .62, smoothstep(.45, .7, coulure)); ${vif ? 'if (genreM > 6.5) { roughnessFactor = .12 + .3 * bruit(vMonde * 11.); metalnessFactor = .25; }' : ''}` : genre === 'perso' ? `roughnessFactor = max(roughnessFactor * .9, mix(.46, .3, metalnessFactor)); ` : 'roughnessFactor *= .8;'}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          nMonde = normalize(inverseTransformDirection(normal, viewMatrix)); vueM = normalize(cameraPosition - vMonde);
          ${genre === 'sol' ? 'if (flaque > .02) { vec2 o = goutte(vMonde.xz * 7.3, uTemps * 1.5) + goutte(vMonde.xz * 9.7 + 7.7, uTemps * 1.9); detail.xy += o * .2 * flaque; }' : ''}
          ${genre === 'ville' || genre === 'sol' ? `if (detail.z > .5) { nMonde = normalize(nMonde + (axeX * detail.x + axeY * detail.y) * ${genre === 'sol' ? '.8' : '.9'}); normal = normalize((viewMatrix * vec4(nMonde, 0.)).xyz); }` : ''}`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { // lampadaires : la carte donne l'intensité, sa pente donne la direction
            vec3 l0 = lampe(vMonde.xz); float gx = lampe(vMonde.xz + vec2(.4, 0.)).r - lampe(vMonde.xz - vec2(.4, 0.)).r, gz = lampe(vMonde.xz + vec2(0., .4)).r - lampe(vMonde.xz - vec2(0., .4)).r;
            vec3 dir = normalize(vec3(gx * 3.2, .5, gz * 3.2)); float nl = dot(nMonde, dir), haut = 1. - smoothstep(1.3, 2.4, vMonde.y) * .7; l0 *= haut;
            reflectedLight.directDiffuse += diffuseColor.rgb * (1. - metalnessFactor * .8) * l0 * (.22 + 1.75 * max(nl, 0.)) * ${genre === 'sol' ? '2.1' : genre === 'perso' ? '1.5' : '1.'};
            float br = 1. - roughnessFactor; vec3 demi = normalize(dir + vueM);
            reflectedLight.directSpecular += l0 * pow(max(dot(nMonde, demi), 0.), mix(6., 70., br * br)) * (br * br * 1.4 + metalnessFactor * .6) * mix(vec3(.6), diffuseColor.rgb * 2., metalnessFactor);
            ${genre === 'sol' ? `vec3 rf = reflect(-vueM, nMonde), eclat = vec3(0.); float fr = .04 + .96 * pow(1. - max(dot(vueM, nMonde), 0.), 4.);
            for (int i = 0; i < ${LAMPES.length}; i++) { vec3 c = vec3(uLampes[i].x, 1.6, uLampes[i].y) - vMonde; float t = max(dot(c, rf), 0.), d = length(c - rf * t), w = mix(.62, .13, flaque) ; eclat += vec3(1., .62, .3) * uLampes[i].z * (exp(-d * d / (w * w)) * mix(.45, 2.3, flaque) + exp(-d * d / .5) * .1 * dehors); }
            reflectedLight.directSpecular += eclat * (.12 + fr * 1.6) * smoothstep(.0, .12, lampe(vMonde.xz).r + .06) * dehors;` : ''}
            ${genre === 'figurine' ? 'float bordure = pow(1. - max(dot(nMonde, vueM), 0.), 3.2); reflectedLight.directSpecular += bordure * (.12 + diffuseColor.rgb * 1.6) * (vec3(.42, .6, .85) * smoothstep(-.1, .8, nMonde.y + .35) + l0 * .9 * smoothstep(-.2, .6, nl));' : ''}
          }`)
        .replace('#include <opaque_fragment>', `${genre === 'perso' ? DESSIN_LUMIERE : ''}${vif ? 'outgoingLight = mix(outgoingLight, vColor.rgb * 2.6, vLueur);' : ''}\n#include <opaque_fragment>`)
        .replace('#include <fog_fragment>', `{ // brume basse, teintée d'ambre près des lampes
          float nappe = bruit(vec3(vMonde.x * .55 + uTemps * .05, vMonde.y * 1.2 - uTemps * .02, vMonde.z * .55 - uTemps * .03)); float k = smoothstep(.75, 0., vMonde.y) * smoothstep(.35, .85, nappe) * .42; gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.1, .135, .17) + lampe(vMonde.xz) * vec3(.3, .2, .12), k); }
          #include <fog_fragment>`);
    };
    m.customProgramCacheKey = () => genre + vif + !!teinte;
    return m;
  }
  return { matiere, u, pret, detruire: () => { u.uDetail.value.dispose(); u.uBruit.value.dispose(); } };
}

// Petit ciel de nuit pour les reflets : bleu froid en haut, lueur ambre à l'horizon.
export function cielReflets(rendu: THREE.WebGLRenderer) {
  const s = new THREE.Scene(), g = new THREE.PMREMGenerator(rendu);
  s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n = normalize(d); vec3 c = mix(vec3(.02, .026, .035), vec3(.1, .15, .22), smoothstep(-.1, .9, n.y)); c += vec3(.9, .45, .16) * pow(max(dot(n, normalize(vec3(-.7, .25, .6))), 0.), 26.) * 2.2; c += vec3(.35, .5, .7) * pow(max(dot(n, normalize(vec3(.6, .5, -.9))), 0.), 14.) * 1.6; gl_FragColor = vec4(c, 1.); }' })));
  const t = g.fromScene(s, 0.03).texture; g.dispose(); return t;
}
