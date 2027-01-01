import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
import {exemple,nouveauSuivi,choisirSoin,departPV,lancerEtape,appliquerDepart,bilanSante,simulerDefaite,relireSante,type SuiviSante} from '../utils/horde/essai-mission/infirmerie.ts';

const sauve=(suivi:SuiviSante,partie:R.Etat|null)=>JSON.stringify({version:1,suivi,partie,secondes:42});
{
  const s=exemple();
  choisirSoin(s,'isaure');choisirSoin(s,'fournaud');
  assert.equal(departPV(s,'isaure'),6);
  assert.equal(departPV(s,'fournaud'),12);
  const E=lancerEtape(s)!;
  assert.equal(lancerEtape(s),null);
  choisirSoin(s,'isaure');
  assert.equal(s.soin,'fournaud');
  R.aiderCivil(E,'Escorter');R.avance(E,'isaure',92);
  E.heros[0].pv=4;
  const r=relireSante(sauve(s,E))!;
  assert.equal(r.secondes,42);
  assert.equal(appliquerDepart(r.suivi,r.partie!),false);
  assert.equal(r.partie!.heros[0].pv,4);
  R.avance(r.partie!,'isaure',95);
  const fin=relireSante(sauve(r.suivi,r.partie))!;
  assert.equal(fin.partie,null);
  assert.equal(fin.suivi.mission,1);
  assert.equal(fin.suivi.tentatives,1);
  assert.deepEqual(fin.suivi.blessures,{});
  assert.equal(bilanSante(fin.suivi,r.partie!),false);
  assert.deepEqual(relireSante(JSON.stringify(fin)),fin);
}
{
  const s=nouveauSuivi(),E=lancerEtape(s)!;
  const [a,b]=E.heros;
  b.c=89;b.pv=0;b.terre=3;
  assert.equal(R.releve(E,a.id)[0].t,'releve');
  a.sorti=true;a.pv=0;
  E.fin='suie';assert.ok(bilanSante(s,E));
  assert.deepEqual(s.blessures,{isaure:2,fournaud:1});
  const suivant=lancerEtape(s)!;
  assert.deepEqual(suivant.heros.map(h=>h.pv),[5,11]);
  assert.deepEqual(suivant.heros.map(h=>h.actions),[3,3]);
  suivant.fin='gagne';bilanSante(s,suivant);
  assert.deepEqual(s.blessures,{});
}
{
  let s=nouveauSuivi();
  for(let i=1;i<=100;i++){
    simulerDefaite(s);
    s=relireSante(sauve(s,null))!.suivi;
    assert.equal(s.mission,0);
    assert.equal(s.defaites,i);
    if(i>1)assert.deepEqual(s.blessures,{});
  }
  const E=lancerEtape(s)!;
  R.aiderCivil(E,'Escorter');R.avance(E,'isaure',92);R.avance(E,'isaure',95);
  assert.equal(E.fin,'gagne');
  assert.ok(bilanSante(s,E));assert.equal(s.defaites,0);
  assert.equal(s.mission,1);
  simulerDefaite(s);assert.equal(s.mission,1);
  assert.equal(s.blessures.isaure,2);
  for(const profil of ['blesse','guide']){
    const e=lancerEtape(s)!;assert.equal(e.escorte!.profil,profil);
    e.fin='gagne';bilanSante(s,e);
  }
  assert.equal(lancerEtape(s),null);
}
assert.equal(relireSante('null'),null);
assert.equal(relireSante('{'),null);
assert.equal(relireSante(sauve({...exemple(),enCours:true},null)),null);
console.log('Infirmerie OK · soins, relève, reprise, bilan unique, 100 défaites et victoire');
{
  const s=exemple();choisirSoin(s,'fournaud');
  for(const profil of ['enfant','blesse','guide']){
    const E=lancerEtape(s)!;assert.equal(E.escorte!.profil,profil);
    if(profil==='blesse')R.aiderCivil(E,'Soigner');
    if(profil==='guide'){R.attaque(E,'isaure',E.ennemis[0].n);if(E.jet)R.force(E,true);}
    R.aiderCivil(E,'Escorter');
    for(let i=0;i<8&&!E.fin;i++){
      R.choisit(E,'isaure');
      const d=R.distanceRefuge(E);
      const c=[...R.atteignables(E,'isaure').keys()].sort((a,b)=>d[a]-d[b])[0];
      if(c!==undefined && d[c]<d[E.heros[0].c])R.avance(E,'isaure',c);
      else {
        R.termine(E);
        R.choisit(E,'fournaud');R.termine(E);
      }
    }
    assert.equal(E.fin,'gagne',profil);
    bilanSante(s,E);
  }
  assert.equal(s.mission,3);
  console.log('Trois escortes réussies à la suite');
}
