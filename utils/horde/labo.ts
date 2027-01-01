export type VueLab='A'|'AB'|'B'
export type Effets={ombres:boolean;halo:boolean;couleurs:boolean;vignette:boolean;exposition:number}
export type Trame={temps:number;largeur:number;hauteur:number;appels:number;triangles:number;textures:number;camera:number[]}
export type Labo={mode:VueLab;separation:number;effets:Effets;verrou:boolean;trame:(t:Trame)=>void}
export const reference=():Effets=>({ombres:true,halo:true,couleurs:true,vignette:true,exposition:1.2})
export const brut=():Effets=>({ombres:false,halo:false,couleurs:false,vignette:false,exposition:1.2})
export const ordre=['A','B','B','A'] as const
export function resume(ms:number[]){
 if(!ms.length || ms.some(t=>!Number.isFinite(t)||t<=0))throw Error('Échantillon invalide')
 const tri=[...ms].sort((a,b)=>a-b), moyenne=ms.reduce((a,b)=>a+b,0)/ms.length
 const arrondi=(x:number)=>Math.round(x*100)/100
 return {images:ms.length,ips:arrondi(1000/moyenne),moyenne:arrondi(moyenne),p95:arrondi(tri[Math.ceil(.95*tri.length)-1])}
}
