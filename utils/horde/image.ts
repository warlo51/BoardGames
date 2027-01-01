import {styles} from './labo'
import type { Labo } from './labo';
// Image finale du style « figurine peinte » : ombres de contact, halo des lumières, couleurs. Partagée par la cour et la bibliothèque.
import * as THREE from 'three';

export function imageFinale(rendu: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, labo?:Labo) {
  const cible = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: rendu.getPixelRatio() > 1.4 ? 2 : 4, generateMipmaps: true, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter }); cible.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const occ = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), doux = occ.clone(), lueur = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }), ecran = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), orth = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sv = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }'; ecran.frustumCulled = false;
  const u = { c: { value: cible.texture }, z: { value: cible.depthTexture }, o: { value: occ.texture as THREE.Texture }, l: { value: lueur.texture }, taille: { value: new THREE.Vector2() }, inv: { value: new THREE.Matrix4() }, proj: { value: new THREE.Matrix4() } }, passe = (fragmentShader: string) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: sv, fragmentShader: `varying vec2 v; uniform sampler2D c, z, o, l; uniform vec2 taille; uniform mat4 inv, proj; vec3 lieu(vec2 q){ vec4 p = inv * vec4(vec3(q, texture2D(z, q).r) * 2. - 1., 1.); return p.xyz / p.w; }\nvec3 sain(vec3 x){ return dot(x, vec3(1.)) < 1e4 && dot(x, vec3(1.)) >= 0. ? min(x, vec3(40.)) : vec3(0.); } // un pixel mal calculé ne doit jamais s'étaler dans le halo\n${fragmentShader}`, depthTest: false, depthWrite: false });
  const pOcc = passe(`void main(){ vec3 p = lieu(v), n = normalize(cross(dFdx(p), dFdy(p))); if (p.z < -45.) { gl_FragColor = vec4(1.); return; } float g = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))), s = 0.;
    for (int i = 0; i < 16; i++) { float f = (float(i) + g) / 16., a = f * 31.4 + g * 6.28, r = mix(.03, .34, f * f), y = fract(float(i) * .618 + g); vec3 d = normalize(vec3(cos(a), sin(a), y * 1.4 - .1)); vec3 t = normalize(abs(n.y) < .9 ? cross(n, vec3(0., 1., 0.)) : cross(n, vec3(1., 0., 0.))), b = cross(n, t); vec3 q = p + n * .012 + (t * d.x + b * d.y + n * max(d.z, .05)) * r; vec4 e = proj * vec4(q, 1.); float zz = lieu(e.xy / e.w * .5 + .5).z; s += step(q.z + .01, zz) * smoothstep(.7, .15, abs(p.z - zz)); }
    gl_FragColor = vec4(vec3(1. - s / 16.), 1.); }`);
  const pDoux = passe(`void main(){ float z0 = lieu(v).z, s = 0., w = 0.; for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { vec2 q = v + vec2(x, y) / taille; float k = exp(-abs(lieu(q).z - z0) * 14.); s += texture2D(o, q).r * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.); }`);
  // le halo est flou : calculé au quart de la taille, il donne la même image pour seize fois moins de travail
  const pLueur = passe(`void main(){ vec3 h = vec3(0.); vec2 e = 1. / taille; for (int i = 0; i < 28; i++) { float t = float(i) * 2.4, r = sqrt(float(i) + .5); vec2 d = vec2(cos(t), sin(t)) * r * e; vec3 b = sain(textureLod(c, v + d * 5., 3.5).rgb) * exp(-float(i) * .09); h += b * smoothstep(.85, 1.6, dot(b, vec3(.3, .59, .11))); } gl_FragColor = vec4(min(h / 10., vec3(2.)), 1.); }`);
  const pFin = passe(`vec3 aces(vec3 x){ return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){ vec3 k = sain(texture2D(c, v).rgb); float a = texture2D(o, v).r; k *= mix(vec3(.10, .09, .13), vec3(1.), pow(a, 1.6)); k += texture2D(l, v).rgb * .26;
      k = aces(k * 1.2); float l = dot(k, vec3(.3, .59, .11)); k = mix(vec3(l), k, .93); k = mix(k, k * vec3(.86, 1.02, 1.12), (1. - smoothstep(0., .45, l)) * .6); vec2 q = v - .5; k *= 1. - dot(q, q) * 1.05; gl_FragColor = vec4(pow(k, vec3(1. / 2.2)), 1.); }`);
  // AgX de Three.js en linéaire. Exposition du renderer fixée à 1, réglage par pixel.
  const essai = labo ? passe(`
    #include <tonemapping_pars_fragment>
    uniform vec3 correction;
    uniform bool agx, srgb;
    uniform vec4 effets;
    uniform float seuil, exposition;
    vec3 aces(vec3 x){ return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){
      bool test = v.x >= seuil;
      vec4 f = test ? effets : vec4(1.);
      vec3 k = sain(texture2D(c,v).rgb);
      float a = texture2D(o,v).r;
      if(f.x>.5) k *= mix(vec3(.10,.09,.13),vec3(1.),pow(a,1.6));
      if(f.y>.5) k += texture2D(l,v).rgb*.26;
      k *= test ? exposition : 1.2;
      k = test && agx ? AgXToneMapping(k) : aces(k);
      if(f.z>.5){
        float lum=dot(k,vec3(.3,.59,.11));
        k=mix(vec3(lum),k,.93);
        k=mix(k,k*vec3(.86,1.02,1.12),(1.-smoothstep(0.,.45,lum))*.6);
      }
      if(test && correction.x>1.){
        // Réglage en espace perceptuel puis retour en linéaire avant la sortie.
        vec3 rgb=sqrt(max(k,vec3(0.)));
        float y=dot(rgb,vec3(.2126,.7152,.0722));
        float ton=clamp(y*correction.z,0.,1.);
        ton+=4.*(correction.y-1.)*ton*(1.-ton)*(ton-.5);
        vec3 teinte=(rgb-y)*correction.x;
        float pic=max(max(teinte.r,teinte.g),teinte.b);
        float creux=min(min(teinte.r,teinte.g),teinte.b);
        float marge=min((1.-ton)/max(pic,.0001),ton/max(-creux,.0001));
        rgb=ton+teinte*min(1.,marge);
        k=rgb*rgb;
      }
      vec2 q=v-.5;
      if(f.w>.5) k*=1.-dot(q,q)*1.05;
      gl_FragColor=test && srgb ? sRGBTransferOETF(vec4(k,1.)) : vec4(pow(k,vec3(1./2.2)),1.);
    }`) : null;
  const poids=new THREE.Vector4();
  if(essai)essai.uniforms={...u,correction:{value:new THREE.Vector3()},agx:{value:false},srgb:{value:false},effets:{value:poids},seuil:{value:.5},exposition:{value:1.2}};
  const tire = (m: THREE.Material, c: THREE.WebGLRenderTarget | null) => { ecran.material = m; rendu.setRenderTarget(c); rendu.render(ecran, orth); };
  return {
    /** Taille du calcul de l'image : elle peut être plus petite que la toile, le résultat est alors agrandi. */
    taille(W: number, H: number) { lueur.setSize(Math.ceil(W / 4), Math.ceil(H / 4)); cible.setSize(W, H); occ.setSize(W >> 1, H >> 1); doux.setSize(W >> 1, H >> 1); u.taille.value.set(W >> 1, H >> 1); },
    rend(cote?: "A"|"B") { rendu.setRenderTarget(cible); rendu.render(scene, camera); u.inv.value.copy(camera.projectionMatrixInverse); u.proj.value.copy(camera.projectionMatrix); u.o.value = doux.texture;
      if(labo?.mode!=='B'||labo.effets.ombres){tire(pOcc,occ);u.o.value=occ.texture;tire(pDoux,doux);}
      if(labo?.mode!=='B'||labo.effets.halo)tire(pLueur,lueur);
      u.o.value=doux.texture;
      if(essai&&labo){
        const e=labo.effets;
        const style=styles[e.style];
        essai.uniforms.correction.value.set(style.sat,style.contraste,style.gain);
        poids.set(+e.ombres,+e.halo,+e.couleurs,+e.vignette);
        essai.uniforms.agx.value=e.courbe==='agx';
        essai.uniforms.srgb.value=e.srgb;
        essai.uniforms.seuil.value=labo.mode==='AB'?labo.separation:labo.mode==='A'?2:-1;
        essai.uniforms.exposition.value=e.exposition;
      }
      if(cote && labo && essai){
        // Recadrer uniquement la sortie afin que le halo et l’occlusion restent continus.
        rendu.setRenderTarget(null);
        const ratio=rendu.getPixelRatio(), w=rendu.domElement.width, h=rendu.domElement.height;
        const x=Math.round(w*labo.separation);
        rendu.setScissor((cote==='A'?0:x)/ratio,0,(cote==='A'?x:w-x)/ratio,h/ratio);
        rendu.setScissorTest(true);
        ecran.material=essai;
        try{rendu.render(ecran,orth)}finally{rendu.setScissorTest(false)}
      }else tire(essai??pFin,null);
    },
    detruire() { essai?.dispose(); for (const c of [cible, occ, doux, lueur]) c.dispose(); },
  };
}

/** Netteté automatique : si l'image passe sous 57 par seconde deux fois de suite, on calcule un peu moins de pixels. Rend la part gardée, de 1 à 0,64. */
export function nettete(change: (part: number) => void) {
  let part = 1, lentes = 0, debut = 0; return (ips: number) => { if (document.hidden || ++debut < 3) return part; lentes = ips < 57 ? lentes + 1 : 0; if (lentes >= 2 && part > 0.64) { part = Math.max(0.64, part - 0.12); lentes = 0; change(part); } return part; };
}
