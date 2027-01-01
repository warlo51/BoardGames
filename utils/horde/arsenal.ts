import * as T from 'three';
import type { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EXCLUSIFS } from './eteints';
import { FICHES } from './sorts';
import { FEU, AZUR, GOUTTE, ECLAT, VOLUTE, type Magie } from './magie';

type V = [number, number, number];
export type ElementArme = 'Neutre'|'Feu'|'Eau'|'Air'|'Terre';
export type Equipement = { alternative:boolean; rang:0|1|2|3; element:ElementArme; /** Arme commune, tenue à la place des deux siennes. */ commun?:T.Object3D|null };
const couleurs: Record<ElementArme,V> = {
  Neutre:[1.6,1.15,.55], Feu:FEU, Eau:AZUR, Air:[1.25,2.4,2.2], Terre:[.78,1.35,.24]
};
// Plages [début, fin[ en triangles des exports corrigés par coutures.py.
// L'empreinte de l'index interdit d'enlever une partie d'une autre sculpture.
const prises: Record<string,[number,number,number,V,number]> = {
  odalie:[12376,12856,3486740324,[-.04,-.097,.008],.029],
  fournaud:[7488,8048,854829517,[.02,-.18,.01],.058],
  isaure:[11206,11956,1272127119,[-.037,-.12,.01],.034],
  grimaud:[7797,9097,3176430001,[-.005,-.098,.023],.04],
  aubeline:[11217,12337,3271081225,[-.039,-.1,.018],.028],
  ambroise:[9450,10618,618276217,[-.037,-.1,.011],.034]
};

/** Un reflet qui passe sur une arme rare. Bronze, turquoise, or : plus c'est rare, plus il revient souvent. Rend l'attente avant le suivant. */
export function eclatRang(M:Magie,ou:T.Vector3,rang:number){
  const c=([[0,0,0],[1.5,.85,.42],[.5,2,2.1],[2.6,1.7,.4]] as V[])[rang]!;
  M.seme(1,{ou,c,forme:4,taille:.05+.03*rang,vie:.55,vite:0,force:.8});
  if(rang===3)M.seme(3,{ou,dans:.05,c,taille:.008,vie:1.1,vite:.12,poids:-.2});
  return (5.2-rang)*(.6+Math.random()*.8);
}

/** Où la main gauche serre ce qu'elle tient : le reflet de la droite. */
export const priseGauche=(id:string):V=>[-prises[id]![3][0],prises[id]![3][1],prises[id]![3][2]];

export function separer(id:string, corps:T.SkinnedMesh) {
  const [a,b,attendu]=prises[id];
  const g=corps.geometry, index=g.getIndex()!;
  let h=2166136261;
  for(let i=0;i<index.count;i++) h=Math.imul(h^index.getX(i),16777619);
  if((h>>>0)!==attendu) throw Error('Recalibrer la prise de '+id+' pour ce GLB');
  const indices=Array.from(index.array);
  const piece=indices.splice(3*a,3*(b-a));
  const main=corps.skeleton.bones.findIndex(o=>o.name==='hand_r');
  const os=g.getAttribute('skinIndex'),poids=g.getAttribute('skinWeight');
  if(main<0||piece.some(i=>os.getX(i)!==main||poids.getX(i)<.999))throw Error('Poids inattendus pour '+id);
  const extraire=(tab:number[])=>{
    const mesh=new T.BufferGeometry();
    for(const nom of Object.keys(g.attributes))mesh.setAttribute(nom,g.getAttribute(nom));
    return mesh.setIndex(tab);
  };
  corps.geometry=extraire(indices);
  const arme=new T.SkinnedMesh(extraire(piece),corps.material);
  arme.name='origine-'+id;
  arme.bind(corps.skeleton,corps.bindMatrix);
  arme.castShadow=arme.receiveShadow=true;
  arme.frustumCulled=false;
  corps.add(arme);
  return arme;
}

export async function arsenal(id:string,corps:T.SkinnedMesh,ch:GLTFLoader,M:Magie){
  const [, , , centre,rayon]=prises[id];
  const main=corps.skeleton.getBoneByName('hand_r')!;
  const origine=separer(id,corps);
  const lumieres=main.children.filter(o=>o instanceof T.Sprite);
  const pivot=new T.Group();
  pivot.position.set(...centre);
  const y=new T.Vector3().fromArray(corps.userData.axe_r).negate().normalize();
  const x=new T.Vector3().fromArray(corps.userData.paume_r).normalize();
  const z=x.clone().cross(y).normalize();
  x.crossVectors(y,z);
  pivot.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  main.add(pivot);
  const libelle=EXCLUSIFS[id]!.arme;
  const alt=(await ch.loadAsync('/horde/3d/arsenal/'+libelle+'.glb')).scene;
  alt.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=o.receiveShadow=true;o.material.emissiveMap=o.material.map;o.material.emissive.setScalar(.38);}});
  const sommet=new T.Box3().setFromObject(alt).max.y;
  pivot.add(alt);
  const metal=new T.MeshStandardMaterial({metalness:.6,roughness:.36});
  /** Copie rigide d'une de ses deux armes, pour la main gauche. Elle partage formes et matières : rien à libérer. */
  function copie(alternative:boolean){
    if(alternative){const o=alt.clone();o.visible=true;return o;}
    main.updateWorldMatrix(true,false);
    const i=corps.skeleton.bones.indexOf(main as T.Bone),o=new T.Mesh(origine.geometry,corps.material),g=new T.Group();
    o.applyMatrix4(pivot.matrix.clone().compose(pivot.position,pivot.quaternion,pivot.scale).invert().multiply(corps.skeleton.boneInverses[i]!).multiply(corps.bindMatrix));
    o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o);return g;
  }
  let commun:T.Object3D|null=null;
  const anneaux=Array.from({length:3},(_,i)=>{
    const m=new T.Mesh(new T.CylinderGeometry(rayon,rayon,.012,12),metal);
    m.position.y=.088+i*.02;pivot.add(m);return m;
  });
  const cristal=new T.Mesh(new T.OctahedronGeometry(.026),new T.MeshBasicMaterial());
  cristal.position.set(0,.098,rayon);pivot.add(cristal);
  // l'élément habille l'arme tenue : une seconde peau sur ses formes, et ce qui vit autour d'elle
  const CLES={Feu:'feu',Eau:'eau',Air:'air',Terre:'terre'} as const, pointe=new T.Vector3();
  main.updateWorldMatrix(true,true);const portee=(()=>{const v=new T.Vector3(),i=origine.geometry.getIndex()!,p=origine.geometry.getAttribute('position'),n=corps.skeleton.bones.indexOf(main as T.Bone),m=new T.Matrix4().compose(pivot.position,pivot.quaternion,pivot.scale).invert().multiply(corps.skeleton.boneInverses[n]!).multiply(corps.bindMatrix);let d=.1;const L:T.Vector3[]=[];for(let k=0;k<i.count;k+=3){L.push(v.fromBufferAttribute(p,i.getX(k)).applyMatrix4(m).clone());d=Math.max(d,v.length());}
    // la pointe : le milieu de ce qui est le plus loin de la main, du côté qui frappe
    const cap=pivot.worldToLocal(main.localToWorld(new T.Vector3(...FICHES[id]!.bout.r as V))).normalize();let n2=0;for(const q of L){const a=q.dot(cap);if(a>0&&q.length()>d*.7){pointe.add(q);n2++;}}if(n2)pointe.divideScalar(n2);else pointe.copy(cap).multiplyScalar(d*.9);return d;})();
  let aura:ReturnType<Magie['el']['aura']>|undefined,quel='',peaux:T.Object3D[]=[];
  function habille(e:Equipement){
    for(const o of peaux)o.removeFromParent();peaux=[];
    const k=e.element==='Neutre'?'':CLES[e.element];
    if(k!==quel){aura?.detruire();aura=k?M.el.aura(k):undefined;quel=k;}
    if(!aura)return;
    const pose=(m:T.Mesh,o:T.Object3D)=>{m.frustumCulled=false;m.renderOrder=15;o.add(m);peaux.push(m);};
    if(origine.visible){const m=new T.SkinnedMesh(origine.geometry,aura.peau);m.bind(corps.skeleton,corps.bindMatrix);pose(m,corps);}
    else{const formes:T.Mesh[]=[];(commun??alt).traverse(o=>{if(o instanceof T.Mesh)formes.push(o);});for(const o of formes)pose(new T.Mesh(o.geometry,aura.peau),o);}
  }
  let etat:Equipement={alternative:false,rang:0,element:'Neutre'};
  function equipe(e:Equipement){
    etat={...e};
    if(commun!==(e.commun??null)){if(commun)pivot.remove(commun);commun=e.commun??null;if(commun)pivot.add(commun);}
    origine.visible=!e.alternative&&!commun;alt.visible=e.alternative&&!commun;
    for(const l of lumieres)l.visible=origine.visible;
    anneaux.forEach((m,i)=>{m.visible=i<e.rang;});
    metal.color.set([0,0xc17b46,0x52e6ea,0xffbc28][e.rang]);
    metal.emissive.copy(metal.color).multiplyScalar(.58);
    cristal.visible=e.element!=='Neutre'||e.rang===3;
    cristal.material.color.setRGB(...couleurs[e.element]);
    habille(e);
  }
  equipe(etat);
  let delai=0,brille=1+Math.random()*2;
  const bout=(part=1)=>pivot.localToWorld(new T.Vector3(0,(commun?commun.userData.haut:sommet)*part,0));
  return {equipe,bout,copie,get etat(){return etat;},get couleur(){return couleurs[etat.element];},
    anime(dt:number,actif:boolean){
      origine.material=corps.material;
      cristal.rotation.y+=dt*2;
      if(etat.rang&&actif&&(brille-=dt)<=0)brille=eclatRang(M,origine.visible?pivot.localToWorld(pointe.clone().multiplyScalar(.5+Math.random()*.5)):bout(.4+Math.random()*.55),etat.rang);
      const neuf=!!aura&&actif&&M.el.actif;
      aura?.montre(neuf);for(const o of peaux)o.visible=neuf;
      if(neuf){aura!.maj(dt,pivot.getWorldPosition(new T.Vector3()),origine.visible?pivot.localToWorld(pointe.clone()):bout(.96),pivot,origine.visible?portee:commun?commun.userData.haut:sommet);return;}
      if(!actif || (!cristal.visible))return;
      delai-=dt;if(delai>0)return;
      delai=.09;
      const e=etat.element;
      M.seme(2,{ou:cristal.getWorldPosition(new T.Vector3()),dans:.024,c:couleurs[e],
        forme:e==='Terre'?ECLAT:e==='Eau'?GOUTTE:e==='Air'?VOLUTE:0,
        taille:e==='Air'?.065:.021,vie:.43,vite:.12,poids:e==='Feu'?-.9:e==='Eau'?1.1:-.3});
    },
    detruire(){
      for(const o of peaux)o.removeFromParent();aura?.detruire();
      alt.traverse(o=>{if(o instanceof T.Mesh){o.material.map?.dispose();o.material.dispose();o.geometry.dispose();}});
      for(const m of anneaux)m.geometry.dispose();
      metal.dispose();cristal.material.dispose();cristal.geometry.dispose();origine.geometry.dispose();
    }
  };
}
