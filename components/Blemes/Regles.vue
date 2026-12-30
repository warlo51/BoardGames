<template>
  <div class="regles">
    <h2>Comment jouer</h2>
    <p class="but">La ville est dans le noir et les Blêmes arrivent. Trouvez <b>3 fusibles</b>, posez-les dans le <b>transformateur</b>, puis montez tous dans le <b>dernier bus</b>.</p>

    <h3>Un tour</h3>
    <ol>
      <li>Lancez les dés : chaque héros a les siens.</li>
      <li>Jouez les héros dans l’ordre que vous voulez, en alternant si besoin. Chaque action dépense un dé.</li>
      <li>Finissez le tour : les Blêmes avancent et mordent, puis d’autres arrivent.</li>
    </ol>

    <h3>À quoi sert un dé</h3>
    <dl>
      <dt><i>1+</i>Avancer</dt><dd>N’importe quel dé, 3 cases. Garde tes petits dés pour ça.</dd>
      <dt><i class="rouge">4</i>Frapper</dt><dd>Atteins le nombre affiché sur le Blême. Tu peux additionner plusieurs dés.</dd>
      <dt><i>3+</i>Fouiller</dt><dd>À côté d’un coffre : un fusible ou du matériel.</dd>
      <dt><i>4+</i>Rallumer</dt><dd>À côté d’un lampadaire éteint. Il tient 3 tours.</dd>
      <dt><i>4+</i>Relever</dt><dd>À côté d’un ami à terre. Au bout de 3 tours sans aide, la partie est perdue.</dd>
    </dl>
    <p>L’app choisit le dé qui gaspille le moins. Pour en imposer un, touche-le avant d’agir.</p>

    <h3>La lumière</h3>
    <p>Sous un lampadaire, un Blême perd <b>2 de résistance</b> et une case de déplacement. Une rue éclairée ne laisse entrer qu’un Blême à la fois.</p>

    <h3>Les Blêmes</h3>
    <ul class="bestiaire">
      <li v-for="(b, k) in BLEMES" :key="k"><img :src="portraits[k]" alt=""><div><b>{{ b.nom }}</b><span>Résistance {{ b.dur }}, {{ b.pas }} cases, {{ b.mal }} cœur{{ b.mal > 1 ? 's' : '' }}</span><span>{{ b.texte }}</span></div></li>
    </ul>
    <p>Un Traînard ou un Souffleur qui te rejoint ne mord qu’au tour suivant. Un Cavaleur mord tout de suite.</p>

    <h3>Le cran</h3>
    <p>Chaque Blême éliminé, fusible trouvé ou lampadaire rallumé donne du cran. À 5, ton don s’améliore. À 12, tu lances un dé de plus.</p>

    <h3>Se déplacer sur le plateau</h3>
    <p>Un doigt pour glisser, deux doigts pour tourner et zoomer. À la souris : clic gauche, clic droit et molette.</p>
  </div>
</template>
<script setup lang="ts">
import { BLEMES } from '@/utils/blemes/regles';
defineProps<{ portraits: Record<string, string> }>();
</script>
<style scoped>
.regles { display: grid; gap: 10px; }
h2 { font: 700 30px/1 var(--plaque); }
h3 { font: 700 21px/1.1 var(--plaque); margin-top: 12px; color: var(--jaune); }
ol { list-style: decimal; padding-left: 22px; display: grid; gap: 6px; }
dl { display: grid; gap: 4px; }
dt { font-weight: 700; display: flex; gap: 10px; align-items: center; margin-top: 6px; }
dt i { font: 700 18px/30px var(--plaque); width: 34px; height: 30px; text-align: center; border-radius: 7px; background: #fff; color: #14122b; }
dt i.rouge { background: var(--rouge); color: #fff; border-radius: 50%; width: 30px; margin: 0 2px; }
dd { padding-left: 44px; }
.bestiaire { display: grid; gap: 8px; }
.bestiaire li { display: grid; grid-template-columns: 84px 1fr; gap: 12px; align-items: center; }
.bestiaire img { width: 84px; height: 84px; }
.bestiaire span { display: block; font-size: 16px; }
</style>
