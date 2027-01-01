// npx tsx tests/horde-engagement.test.ts
import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';

function cour(n: number) {
  const E = R.nouvelle('cour', ['grimaud','fournaud'],43);
  const [h,tank] = E.heros;
  h.c = 90; tank.c = 105;
  E.ennemis = E.ennemis.slice(0,n);
  E.ennemis.forEach((e,i) => { e.c = [89,104,76,91][i]; });
  R.choisit(E,h.id);
  return {E,h,tank};
}
for(const n of [0,1,2,3,4]){
  const {E,h} = cour(n);
  const etat = R.engagement(E,h);
  assert.equal(etat.proches,n);
  assert.equal(etat.pas,n ? 3 : 4);
  assert.equal(etat.cout,n>=2 ? 2 : 1);
  assert.equal(etat.seuil,n>=3 ? 4 : 0);
  assert.equal(R.atteignables(E,h.id).has(91),n<4);
  if(n<3){
    const avant=E.hasard;
    assert.equal(R.avance(E,h.id,91).length,1);
    assert.equal(h.actions,n<2?2:1);
    assert.equal(E.compte.actions,3-h.actions);
    assert.equal(E.hasard,avant);
  }
  if(n===4){
    const avant=JSON.stringify(E);
    assert.equal(R.atteignables(E,h.id).size,0);
    assert.deepEqual(R.avance(E,h.id,91),[]);
    assert.equal(JSON.stringify(E),avant);
  }
}
for(const n of [2,3]){
  const {E,h}=cour(n);
  h.actions=1;
  const avant=JSON.stringify(E);
  assert.equal(R.atteignables(E,h.id).size,0);
  assert.deepEqual(R.avance(E,h.id,91),[]);
  assert.equal(JSON.stringify(E),avant);
}
const faces = new Set<number>();
for(let i=0;i<60;i++){
  const {E,h}=cour(3);
  E.hasard=i;
  const copie=JSON.parse(JSON.stringify(E));
  const F=R.avance(E,h.id,91);
  assert.deepEqual(R.avance(copie,h.id,91),F);
  const j=F[0];
  assert(j.t==='degagement');
  faces.add(j.face);
  const passe=j.face>=4;
  assert.equal(j.reussi,passe);
  assert.equal(h.c,passe?91:90);
  assert.equal(h.actions,passe?1:2);
  assert.equal(E.compte.actions,passe?2:1);
  assert.equal(h.bruit,0);
  assert.equal(R.enMain(h).usure,0);
}
assert.equal(faces.size,6);
{
  const {E,h,tank}=cour(3);
  tank.c=91;
  R.choisit(E,tank.id);
  assert(R.pouvoir(E,tank.id).length && tank.rempart);
  assert.equal(R.engagement(E,h).pression,2);
  assert.equal(R.engagement(E,h).seuil,0);
  tank.terre=1;
  assert.equal(R.engagement(E,h).pression,3);
  tank.terre=0; tank.c=105;
  assert.equal(R.engagement(E,h).pression,3);
}
{
  const {E,h}=cour(1);
  const porte=R.PORTES[0]; h.c=porte.a; E.ennemis[0].c=porte.b;
  assert.equal(R.engagement(E,h).proches,1);
  E.decor.barres.push([0,6]); R.installe(E);
  assert.equal(R.engagement(E,h).proches,0);
  const mur=R.PAROIS[0]; h.c=mur.a; E.ennemis[0].c=mur.b;
  assert.equal(R.engagement(E,h).proches,0);
  E.decor.trous.push(0); R.installe(E);
  assert.equal(R.engagement(E,h).proches,1);
}
{
  const {E,h}=cour(3);
  h.pas={n:1,tout:true,de:89};
  h.actions=0;
  assert(R.recule(E,h.id,91).length);
  assert.equal(h.actions,0);
  assert.equal(E.compte.actions,0);
}
{
  const {E,h}=cour(2);
  h.c=R.voisines(R.CHEMINEES[0]).find(c=>R.libreDecor(c) && R.voisines(c).filter(R.libreDecor).length>=2)!;
  const libres=R.voisines(h.c).filter(R.libreDecor);
  E.ennemis.forEach((e,i)=>{e.c=libres[i]});
  assert.equal(R.engagement(E,h).cout,2);
  const c=R.ciblesPouvoir(E,h.id).cases[0];
  assert(R.pouvoir(E,h.id,c).some(f=>f.t==='cheminee'));
  assert.equal(h.actions,2);
}
{
  const {E,h,tank}=cour(2);
  tank.c=90; h.c=105;
  R.choisit(E,tank.id);
  R.enMain(tank).rang=1;
  E.ennemis[0].pv=99;
  let ok=false;
  for(let i=0;i<50&&!ok;i++){
    const C=structuredClone(E);
    C.hasard=i;
    R.attaque(C,tank.id,C.ennemis[0].n);
    if(C.ennemis[0].c===89) continue;
    assert.equal(R.engagement(C,C.heros[1]).cout,1);
    ok=true;
  }
  assert(ok);
}
console.log('Engagement OK · 0 à 4 voisins, six faces, coûts, Rempart, murs, Grimaud et pelle');
