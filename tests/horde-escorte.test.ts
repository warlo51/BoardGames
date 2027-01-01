import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
const reprend=(E:R.Etat):R.Etat=>JSON.parse(JSON.stringify(E));
{
  const E=R.missionEscorte('enfant');
  const p=E.escorte!;
  assert.equal(R.libre(E,p.c),false);
  assert(!R.casesHuile(E,'isaure').includes(p.c));
  assert.deepEqual(R.actionsCivil(E),['Escorter','Protéger']);
  R.aiderCivil(E,'Escorter');
  assert.deepEqual(R.aiderCivil(E,'Escorter'),[]);
  const suite=R.avance(E,'isaure',92);
  assert.deepEqual(suite.find(f=>f.t==='civil'),{t:'civil',chemin:[87,88,89,90,91]});
  const C=reprend(E);
  assert.deepEqual(R.avance(C,'isaure',95),R.avance(E,'isaure',95));
  assert.deepEqual(reprend(E),reprend(C));
  assert.equal(C.fin,'gagne');
  assert.equal(C.compte.actions,3);
  assert.equal(C.escorte!.etat,'sauve');
  assert.deepEqual(R.avance(C,'isaure',94),[]);
  assert.deepEqual(R.actionsCivil(C),[]);
}
{
  const E=R.missionEscorte('blesse');
  assert.deepEqual(R.aiderCivil(E,'Escorter'),[]);
  assert.equal(E.compte.actions,0);
  R.aiderCivil(E,'Soigner');
  R.aiderCivil(E,'Escorter');
  assert.equal(E.escorte!.avec,'isaure');
  E.heros[0].terre=3;E.actif=null; E.heros[1].c=101;
  R.choisit(E,'fournaud');R.aiderCivil(E,'Prendre le relais');
  assert.equal(E.escorte!.avec,'fournaud');
}
for(const profil of ['artisan','guide'] as const){
  const E=R.missionEscorte(profil);
  R.aiderCivil(E,'Escorter');
  assert.ok(E.escorte!.aide);
  if(profil==='artisan')assert.equal(R.enMain(E.heros[0]).usure,0);
  else assert.ok(R.CACHES.includes(E.escorte!.indice!));
  const avant=reprend(E);
  assert.deepEqual(R.avance(E,'isaure',91),[]);
  assert.deepEqual(reprend(E),avant);
  E.ennemis[0].c=95;
  assert.equal(R.distanceRefuge(E)[88],999);
}
for(const objectif of ['bonus','principal'] as const){
  const E=R.missionEscorte('enfant',objectif), p=E.escorte!;
  E.ennemis[0].c=101;
  R.aiderCivil(E,'Protéger');
  R.dangerCivil(E,[]);
  assert.equal(p.pv,2);assert.equal(p.garde,false);
  R.dangerCivil(E,[]);assert.equal(p.pv,1);
  const suie=E.suie;
  R.dangerCivil(E,[]);R.dangerCivil(E,[]);
  assert.equal(p.etat,'perdu');
  assert.equal(E.fin,objectif==='bonus'?null:'civil');
  assert.equal(E.suie,suie+(objectif==='bonus'?2:0));
}
{
  const E=R.missionEscorte('panique');
  R.dangerCivil(E,[]);
  assert.notEqual(E.escorte!.c,87);
  assert.equal(E.compte.bruit,2);
  assert.equal(E.escorte!.pv,2);
}
{
  const E=R.missionEscorte('enfant');
  const {a,b}=R.PORTES[0];
  E.heros[0].c=a;E.escorte!.c=b;
  E.decor.barres.push([0,6]);
  assert.deepEqual(R.aiderCivil(E,'Escorter'),[]);
  E.escorte!.avec='isaure';E.escorte!.c=R.voisines(a)[0];
  assert.deepEqual(R.avance(E,'isaure',b),[]);
  assert.equal(E.compte.actions,0);
}
{
  const E=R.missionEscorte('enfant','bonus');
  R.aiderCivil(E,'Escorter');R.avance(E,'isaure',92);R.avance(E,'isaure',95);
  assert.equal(E.fin,null);assert.equal(E.escorte!.etat,'sauve');
}
console.log('Escorte OK · 5 profils, sortie, sauvegarde, relais, obstacles, protection et perte');
{
  const E=R.missionEscorte('panique');
  E.ennemis=E.ennemis.filter(e=>e.c===101);
  E.ennemis[0].t='mouche';
  R.termine(E);R.choisit(E,'fournaud');R.termine(E);
  assert.equal(E.ronde,2);
  assert.ok(E.bruits.some(b=>b.n===2&&b.c===E.escorte!.c));
  assert.equal(E.escorte!.pv,2);
}
{
  const E=R.missionEscorte('enfant');
  R.aiderCivil(E,'Escorter');
  E.ennemis=[]; E.feux.push({c:89,h:'isaure'});
  assert.deepEqual(R.avance(E,'isaure',89),[]);
  assert.equal(E.escorte!.c,87);
  E.feux=[];
  E.heros[1].c=89;
  // un allié ne bouche jamais le passage, même à un héros qui guide un civil
  assert.ok(R.atteignables(E,'isaure').has(92));
  assert.equal(E.compte.actions,1);
}
