// npx tsx tests/horde-multides.test.ts
import assert from 'node:assert/strict';
import * as R from '../utils/horde/essai-mission/regles.ts';
import { COMMUNS, PERSOS, estArme } from '../utils/horde/essai-mission/equipement.ts';

const ids = Object.keys({...COMMUNS, ...PERSOS}).filter(estArme);
assert.deepEqual(Object.keys(R.PROFILS).sort(), ids.sort());
function banc(id: string) {
  const qui = PERSOS[id]?.heros ?? 'odalie';
  const E = R.nouvelle('cour', [qui, qui === 'fournaud' ? 'isaure' : 'fournaud'], 5);
  E.actif = qui;
  const h = E.heros[0], e = E.ennemis[0];
  h.c = R.cl(7,7);
  E.heros[1].c = R.cl(6,7);
  E.ennemis = [e];
  Object.assign(e, { c:R.cl(8,7), pv:100, t:'mouche', res:[0,0,0,0], armure:0 });
  const p = R.enMain(h);
  Object.assign(p, {id, rang:0, el:'neutre'});
  return {E,h,e,p};
}
let cas = 0;
for (const id of ids) {
  const {h,e,p} = banc(id);
  for (const rang of (PERSOS[id] ? [0,1,2,3] as const : [0] as const)) {
    p.rang = rang;
    const a = R.arme(h);
    for (const mod of [-1,0,1]) {
      const {il, nombre, chance} = R.viseDes(h,mod);
      assert.equal(il,a.seuilBase-mod);
      assert.equal(R.viseDes(h,mod,false).nombre,1);
      let succes=0;
      for(let i=0;i<6**nombre;i++){
        const faces = Array.from({length:nombre},(_,k)=>1+Math.floor(i/6**k)%6);
        const touches = faces.filter(d=>d>=il);
        const crit = touches.filter(d=>d>=(a.crit5?5:6));
        if(touches.length) succes++;
        const fixe = a.deg - a.parDe*nombre;
        const attendu = touches.length ? (touches.length+crit.length)*a.parDe + fixe*(crit.length?2:1) : 0;
        assert.equal(R.salve(h,e,a.deg,faces,il),attendu,id);
        cas++;
      }
      assert.equal(chance, Math.round(100*succes/6**nombre));
    }
  }
}
{
  const {h,e,p} = banc('fouet-meches');
  p.rang=3; p.el='feu'; e.armure=2;
  for(const r of [-50,0,50]){
    e.res[0]=r;
    // 6, 6, 4, 1 donne 5 + 6 de rareté, puis 2 d'armure.
    assert.equal(R.salve(h,e,7,[6,6,4,1],4),9*(1-r/100));
    p.usure=3;
    assert.equal(R.salve(h,e,7,[6,6,4,1],4),7*(1-r/100));
    p.usure=0;
  }
}
for(const oui of [true,false]){
  const {E,h,e,p} = banc('perche');
  e.marque={h:"isaure",n:1,r:0};
  let trouve=false;
  for(let i=1;i<=200&&!trouve;i++){
    const c=structuredClone(E);
    c.hasard=i*7919;
    const f=R.attaque(c,h.id,e.n);
    if(!c.jet) continue;
    const jets=f.filter(a=>a.t==='de');
    assert.deepEqual(jets.map(a=>a.faces.length),[2,1]);
    assert.deepEqual(c.jet.faces,[jets[1].de,jets[0].faces[1]]);
    const copie=JSON.parse(JSON.stringify(c));
    const suite=R.force(c,oui);
    assert.deepEqual(R.force(copie,oui),suite);
    assert.deepEqual(suite.filter(a=>a.t==='de').map(a=>a.faces.length),oui?[2]:[]);
    assert.equal(R.enMain(c.heros[0]).usure,p.usure+Number(oui));
    assert.equal(c.heros[0].actions,2);
    assert.equal(c.jet,null);
    trouve=true;
  }
  assert(trouve);
}
console.log(ids.length,'armes,',cas,'jets, défense, marque et relances OK');
