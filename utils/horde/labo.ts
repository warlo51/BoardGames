export const ambiances={
 cour:{nom:'Cour actuelle',ibl:.55,ciel:'#86a6bc',sol:'#3e2e22',force:1.05,face:'#ffe2c0',intensite:.75},
 lune:{nom:'Clair de lune',ibl:.38,ciel:'#819acc',sol:'#322b42',force:.83,face:'#c1d9ff',intensite:.54},
 forge:{nom:'Feu de forge',ibl:.72,ciel:'#93a1bc',sol:'#844121',force:.95,face:'#ffad62',intensite:1.25},
 atelier:{nom:'Atelier · métal',ibl:1.12,ciel:'#bfccda',sol:'#625049',force:1,face:'#fff1d9',intensite:.94}
} as const
export type Ambiance=keyof typeof ambiances
export type VueLab='A'|'AB'|'B'
export const styles={
 actuel:{nom:'ACES actuel',courbe:'aces',sat:1,contraste:1,gain:1},
 vif:{nom:'ACES amélioré',courbe:'aces',sat:1.18,contraste:1.09,gain:1.035},
 agx:{nom:'AgX corrigé',courbe:'agx',sat:1.58,contraste:1.22,gain:1.12},
 peint:{nom:'Figurines peintes',courbe:'aces',sat:1,contraste:1,gain:1}
} as const
export type Style=keyof typeof styles
export type Effets={style:Style;ombres:boolean;halo:boolean;couleurs:boolean;vignette:boolean;exposition:number;courbe:'aces'|'agx';srgb:boolean;ambiance:Ambiance;ibl:number}
export type Trame={temps:number;largeur:number;hauteur:number;appels:number;triangles:number;textures:number;camera:number[]}
export type Labo={mode:VueLab;separation:number;effets:Effets;verrou:boolean;trame:(t:Trame)=>void}
export const reference=():Effets=>({style:'actuel',ombres:true,halo:true,couleurs:true,vignette:true,exposition:1.2,courbe:'aces',srgb:false,ambiance:'cour',ibl:.55})
export const brut=():Effets=>({...reference(),ombres:false,halo:false,couleurs:false,vignette:false,exposition:1.2})
export const profil=(style:Style)=>({style,courbe:styles[style].courbe})
export const proposition=():Effets=>({...reference(),...profil('peint')})
export const ordre=['A','B','B','A'] as const
export function resume(ms:number[]){
 if(!ms.length || ms.some(t=>!Number.isFinite(t)||t<=0))throw Error('Échantillon invalide')
 const tri=[...ms].sort((a,b)=>a-b), moyenne=ms.reduce((a,b)=>a+b,0)/ms.length
 const arrondi=(x:number)=>Math.round(x*100)/100
 return {images:ms.length,ips:arrondi(1000/moyenne),moyenne:arrondi(moyenne),p95:arrondi(tri[Math.ceil(.95*tri.length)-1])}
}
