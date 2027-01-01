import { HEROS, missionEscorte, type Etat } from './regles';

export type Blessures = Record<string,1|2>;
export interface SuiviSante {
  mission:number;
  tentatives:number;
  defaites:number;
  blessures:Blessures;
  soin:string|null;
  enCours:boolean;
  bilan:'exemple'|'victoire'|'defaite'|'simulation';
}
export const parcours = ['enfant','blesse','guide'] as const;
export function nouveauSuivi():SuiviSante {
  return {mission:0,tentatives:0,defaites:0,blessures:{},soin:null,enCours:false,bilan:'exemple'};
}
export function exemple():SuiviSante {
  return {...nouveauSuivi(),blessures:{isaure:1,fournaud:2}};
}
export function choisirSoin(s:SuiviSante,id:string){
  if(s.enCours || !Object.hasOwn(s.blessures,id))return;
  s.soin=s.soin===id?null:id;
}
export function departPV(s:SuiviSante,id:string){
  return Math.max(1,HEROS[id].pv-(s.soin===id?0:s.blessures[id]??0));
}
// À appeler seulement à la création d'une tentative. Une reprise conserve les PV courants.
export function appliquerDepart(s:SuiviSante,E:Etat){
  if(s.enCours || E.fin || E.compte.actions || E.heros.some(h=>h.sorti||h.terre))return false;
  for(const h of E.heros)h.pv=Math.min(h.pv,departPV(s,h.id));
  s.enCours=true;
  return true;
}
export function bilanSante(s:SuiviSante,E:Etat){
  if(!s.enCours||!E.fin)return false;
  const victoire=E.fin==='gagne';
  s.defaites=victoire?0:s.defaites+1;
  s.tentatives++;
  if(victoire)s.mission++;
  s.blessures={};
  if(s.defaites<2){
    for(const h of E.heros){
      if(h.terre||h.sorti||h.pv<=0)s.blessures[h.id]=2;
      else if(h.releveCetteMission)s.blessures[h.id]=1;
    }
  }
  s.bilan=victoire?'victoire':'defaite';
  s.enCours=false;
  s.soin=null;
  return true;
}
export function lancerEtape(s:SuiviSante){
  if(s.enCours||s.mission>=parcours.length)return null;
  const E=missionEscorte(parcours[s.mission]);
  return appliquerDepart(s,E)?E:null;
}
export function simulerDefaite(s:SuiviSante){
  const E=lancerEtape(s);
  if(!E)return;
  for(const h of E.heros){h.pv=0;h.terre=3;}
  E.fin='equipe';
  bilanSante(s,E);s.bilan='simulation';
}
export interface SauvegardeSante {version:1; suivi:SuiviSante; partie:Etat|null; secondes:number}
export function relireSante(texte:string):SauvegardeSante|null{
  try {
    const r=JSON.parse(texte) as SauvegardeSante,s=r.suivi,p=r.partie;
    if(r.version!==1||!Number.isInteger(s.mission)||s.mission<0||s.mission>parcours.length||
      !Number.isInteger(s.tentatives)||!Number.isInteger(s.defaites)||s.tentatives<s.mission+s.defaites||s.defaites<0||
      typeof s.enCours!=='boolean'||s.enCours!==!!p||!Number.isFinite(r.secondes)||r.secondes<0||
      !s.blessures||typeof s.blessures!=='object'||Array.isArray(s.blessures)||
      Object.entries(s.blessures).some(([id,n])=>!Object.hasOwn(HEROS,id)||![1,2].includes(n))||
      (s.soin!==null&&!Object.hasOwn(s.blessures,s.soin)))return null;
    if(p){
      if(s.mission>=parcours.length||p.plateau!=='cour'||p.escorte?.profil!==parcours[s.mission]||
        p.heros?.length!==2||p.heros[0].id!=='isaure'||p.heros[1].id!=='fournaud'||!p.decor||!p.lieux||!p.ennemis)return null;
      // Fermeture entre la dernière action et la fin de son animation.
      if(p.fin){bilanSante(s,p);r.partie=null;r.secondes=0;}
    }
    return r;
  }catch{return null;}
}
