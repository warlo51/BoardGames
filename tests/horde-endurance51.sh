#!/usr/bin/env bash
# Depuis la racine du dépôt. Réutilise le robot sans lancer les autres suites du fichier.
set -eu
f=$(mktemp tests/.endurance51-XXXXXXXX.ts)
trap 'rm -f "$f"' EXIT
sed '/^\/\/ règles précises/,$d' tests/horde-essai.test.ts > "$f"
cat >> "$f" <<'TS'
import {nouveauSuivi,appliquerDepart,bilanSante} from '../utils/horde/essai-mission/infirmerie.ts';
for(const plateau of ['cour','place'] as const)for(const ids of [['isaure','fournaud'],['isaure','fournaud','aubeline'],['isaure','fournaud','aubeline','odalie']]){
  const s=nouveauSuivi();let gagne=0,blesses=0;
  for(let i=1;i<=8;i++){
    const E=joue(plateau,ids,i,e=>{assert(appliquerDepart(s,e));blesses+=e.heros.filter(h=>h.pv<R.HEROS[h.id].pv).length;});
    assert(bilanSante(s,E));if(E.fin==='gagne')gagne++;
    if(s.defaites>=2)assert.equal(Object.keys(s.blessures).length,0);
  }
  console.log(plateau,ids.length,gagne,blesses);
}
TS
"${TSX:-tsx}" "$f"
