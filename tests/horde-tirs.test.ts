import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';

function banc(zone=false, hasard=5){
  const E=R.nouvelle('cour',['isaure','fournaud','grimaud'],48);
  E.heros.forEach((a,i)=>a.c=[88,89,91][i]);
  E.ennemis=E.ennemis.slice(0,2);
  E.ennemis[0].c=90; E.ennemis[1].c=92;
  const [h,a,b]=E.heros;
  h.main=E.pieces++;
  h.sac.push({id:zone?'souffle-brasier':'lance-tuiles', n:h.main, rang:0, el:zone?'feu':'neutre', usure:0});
  E.hasard=hasard;
  R.choisit(E,h.id);
  return {E,h,a,b,n:E.ennemis[0].n};
}
assert.deepEqual(R.trajetTir(88,118),[103,118]);
assert.deepEqual(R.trajetTir(118,88),[103,88]);
{
  const {E,h,a,b,n}=banc();
  const avant=structuredClone(E);
  assert.deepEqual(R.exposition(E,h.id,n),{cases:[89,90],allies:[a.id],zone:false});
  assert.deepEqual(E,avant);
  const pv=a.pv;
  R.attaque(E,h.id,n);
  assert.equal(E.jet?.allie,a.id);
  assert.equal(a.pv,pv);
  const copie=JSON.parse(JSON.stringify(E));
  R.force(copie,true);
  assert.equal(copie.heros[1].pv,pv);
  R.force(E,false);
  assert.equal(a.pv,pv-1);
  assert.equal(b.pv,avant.heros[2].pv);
  assert.deepEqual(R.force(E,false),[]);
}
{
  const {E,h,a,n}=banc(false,10);
  const pv=a.pv;
  assert.ok(R.attaque(E,h.id,n).some(f=>f.t==='de' && f.crit && f.faces.includes(1)));
  assert.equal(a.pv,pv);
}
for (const graine of [5,48,91]){
  const {E,h,a,b,n}=banc(true,graine);
  assert.deepEqual(R.exposition(E,h.id,n),{cases:[89,90,91,92],allies:[a.id,b.id],zone:true});
  const pa=a.pv,pb=b.pv;
  const F=R.attaque(E,h.id,n);
  while(E.jet) F.push(...R.force(E,false));
  assert.equal(F.filter(f=>f.t==='jet').length,2);
  assert.equal(a.pv,pa-1);
  assert.equal(b.pv,pb-1);
  assert.equal(E.compte.actions,1);
}
{
  const {E,h,a,b,n}=banc(true);
  a.bouclier=1; b.pv=1;
  const pv=a.pv;
  const F=R.attaque(E,h.id,n);
  assert.equal(a.pv,pv);assert.equal(a.bouclier,0);
  assert.equal(b.terre,3); assert.ok(F.some(f=>f.t==='tombe'&&f.h===b.id));
}
{
  const {E,h,a,n}=banc(true);
  a.terre=3;
  const porte=R.PORTES[0];
  h.c=porte.a; E.ennemis[0].c=porte.b;
  assert.ok(R.exposition(E,h.id,n).cases.includes(porte.b));
  E.decor.barres.push([0,6]);
  assert.deepEqual(R.exposition(E,h.id,n).cases,[]);
  assert.deepEqual(R.attaque(E,h.id,n),[]);
  assert.equal(E.compte.actions,0);
  h.c=R.PAROIS[0].a; E.ennemis[0].c=R.PAROIS[0].b;
  assert.deepEqual(R.exposition(E,h.id,n).cases,[]);
}
console.log('Tirs alliés OK');
