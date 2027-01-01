import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
const copie=(E:R.Etat):R.Etat=>JSON.parse(JSON.stringify(E));
const missions=Object.keys(R.SECONDAIRES) as R.MissionBonus[];
assert.equal(missions.length,8);
for(const id of missions){
  const E=R.essaiBonus(id);
  R.aiderCivil(E,'Escorter');
  R.avance(E,'isaure',92);
  R.avance(E,'isaure',95);
  assert.equal(E.fin,'gagne',id);
  assert.equal(E.bonus!.verse,false);
  assert.equal(E.compte.actions,3);
  assert.deepEqual(R.interagitBonus(E,0),[]);
}
for(const id of missions){
  let E=R.essaiBonus(id);
  const suie=E.suie;
  if(id==='place') R.aiderCivil(E,'Protéger');
  else if(id==='lilas'){
    E.ennemis=E.ennemis.slice(0,3);
    E.ennemis.forEach((e,i)=>Object.assign(e,{c:[89,90,91][i],pv:1,armure:0,t:'mouche'}));
    for(let i=0;i<3;i++){
      E.hasard=10;
      R.attaque(E,'isaure',E.ennemis[0].n);
      assert.equal(E.compte.tues,i+1);
      assert.equal(E.bonus!.verse,i>=1);
      E=copie(E);
    }
    assert.equal(E.heros[1].xp,10);
  }else{
    E.heros[0].c=E.bonus!.cases[0];
    assert.equal(R.interagitBonus(E,0).length,1);
    assert.deepEqual(R.interagitBonus(E,0),[]);
    assert.equal(E.compte.actions,1);
    E=copie(E);
    assert.equal(R.suiviBonus(E).nombre,1);
    if(id==='ecole'){
      E.heros[0].c=86;
      R.termine(E);
      R.choisit(E,'fournaud');
    }else E.heros[0].c=E.bonus!.cases[1];
    assert.equal(R.interagitBonus(E,1).length,1,id);
  }
  assert.ok(E.bonus!.verse,id);
  const suivi=R.suiviBonus(E);
  assert.equal(suivi.nombre,suivi.total);
  if(suivi.fiche.gain==='armure')assert.deepEqual(E.heros.map(h=>h.bouclier),[1,1]);
  if(suivi.fiche.gain==='suie')assert.equal(E.suie,suie-2);
  if(id==='marche')assert.deepEqual(E.heros.map(h=>h.xp),[10,10]);
  const C=copie(E);
  assert.equal(R.ajouteBonus(C,id,C.bonus!.cases),false);
  for(let i=0;i<3;i++){
    R.suiviBonus(C);
    assert.deepEqual(R.interagitBonus(C,i),[]);
  }
  assert.deepEqual(copie(C),copie(E));
}
{
  const E=R.essaiBonus('depot');
  R.interagitBonus(E,0);E.ronde++;
  assert.equal(R.suiviBonus(E).nombre,0);
  E.heros[0].c=78;R.interagitBonus(E,1);
  assert.deepEqual(E.bonus!.faits,[1]);
  assert.equal(E.bonus!.verse,false);
}
for(const id of ['marche','canal','ecole','fontaine'] as const){
  const E=R.essaiBonus(id);
  if(id==='ecole')R.interagitBonus(E,0);
  if(id==='fontaine')E.heros[0].bruit=1;
  E.heros[0].c=E.bonus!.cases[1];
  const avant=copie(E);
  assert.deepEqual(R.interagitBonus(E,1),[]);
  assert.deepEqual(copie(E),avant);
}
console.log('8 victoires sans défi, 8 gains uniques, reprise et conditions spécifiques OK');
{
  const E=R.essaiBonus('marche');
  R.interagitBonus(E,0);
  R.termine(E);R.choisit(E,'fournaud');E.heros[1].c=79;
  assert.deepEqual(R.interagitBonus(E,1),[]);
  assert.equal(E.bonus!.verse,false);
}
{
  const E=R.essaiBonus('place');
  R.aiderCivil(E,'Protéger');
  const C=copie(E);
  C.escorte!.garde=false;
  R.aiderCivil(C,'Protéger');
  assert.deepEqual(C.heros.map(a=>a.bouclier),[1,1]);
}
{
  const E=R.essaiBonus('fournil');
  E.ennemis[0].c=74;
  assert.deepEqual(R.interagitBonus(E,0),[]);
  E.ennemis=[];E.feux.push({c:74,h:'fournaud'});
  assert.deepEqual(R.interagitBonus(E,0),[]);
  E.feux=[];E.heros[0].c=95;
  assert.deepEqual(R.interagitBonus(E,0),[]);
  assert.equal(E.compte.actions,0);
}
