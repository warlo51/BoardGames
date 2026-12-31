<template>
  <div class="regles">
    <h2>Comment jouer</h2>
    <p class="but">La ville est dans le noir et les zombies arrivent. Trouvez <b>3 fusibles</b>, posez-les dans le <b>transformateur</b>, puis montez tous dans le <b>dernier bus</b>.</p>

    <h3>Un tour</h3>
    <ol>
      <li>Chaque héros a <b>3 actions</b>. Jouez-les dans l’ordre que vous voulez, en alternant les héros si besoin.</li>
      <li>La même action peut être répétée, sauf la fouille : une par tour et par héros.</li>
      <li>Finissez le tour : les zombies avancent et mordent, puis d’autres arrivent.</li>
    </ol>

    <h3>Les actions</h3>
    <dl>
      <dt><i>1</i>Avancer</dt><dd>3 cases. S’éloigner d’un zombie au contact coûte 1 action de plus par zombie. Un zombie sonné ne retient personne.</dd>
      <dt><i>1</i>Attaquer</dt><dd>Le seul moment où tu lances des dés : ceux de ton arme.</dd>
      <dt><i>1</i>Fouiller</dt><dd>À côté d’une caisse, une fois par tour et sans zombie au contact : un fusible, du matériel ou une arme au hasard.</dd>
      <dt><i>1</i>Rallumer</dt><dd>À côté d’un lampadaire éteint. Il tient 3 tours.</dd>
      <dt><i>1</i>Relever</dt><dd>À côté d’un ami à terre. Au bout de 3 tours sans aide, la partie est perdue.</dd>
      <dt><i>1</i>Poser les fusibles</dt><dd>À côté du transformateur.</dd>
      <dt><i>1</i>Compétence</dt><dd>À débloquer en gagnant des niveaux.</dd>
      <dt><i>2</i>Coup d’éclat</dt><dd>Le grand pouvoir de chaque héros, une fois par tour, à partir du niveau 5.</dd>
    </dl>
    <p>Utiliser un objet du sac ne coûte rien.</p>

    <h3>Attaquer</h3>
    <ol>
      <li>Touche un zombie à portée : l’app affiche tes chances de toucher, de faire un critique et de l’éliminer.</li>
      <li>Confirme : les dés de ton arme roulent. Chaque dé qui atteint <b>Toucher</b> inflige les <b>Dégâts</b>. Un dé <b>critique</b> (souvent un 6) inflige bien plus.</li>
      <li>Aucun dé réussi : c’est raté, et l’action est perdue.</li>
    </ol>
    <p>Le nombre au-dessus d’un zombie est la vie qui lui reste. Sa <b>résistance</b> est retirée de chaque coup reçu. Ses blessures restent d’une attaque à l’autre, et entre héros.</p>

    <h3>L’expérience et les niveaux</h3>
    <p>Au départ, un héros n’a que son arme et son don. Celui qui élimine un zombie gagne son <b>expérience</b> : 1 pour un zombie ordinaire, 2 ou 3 pour les plus coriaces. Les amis qui l’avaient blessé avant gagnent 1.</p>
    <p>Niveaux 2, 4 et 6 : une <b>compétence</b>. Niveau 3 : un <b>talent</b> au choix. Niveau 5 : le <b>coup d’éclat</b>. Niveau 7 : une <b>4e action</b> à chaque tour.</p>
    <p>Une compétence coûte 1 action et ne rate jamais. Elle a ensuite besoin de quelques tours de repos. Celles de Soline et d’Anselme se paient plutôt en braises ou en ombres.</p>
    <template v-for="id in ORDRE" :key="id"><h4>{{ HEROS[id].nom }}</h4><ul class="sorts"><li v-for="n in [2, 4, 5, 6]" :key="n"><HordePouvoir :k="gain(id, n).k" :couleur="HEROS[id].couleur" mini /><p><b>{{ gain(id, n).nom }}</b>, niveau {{ n }}. {{ gain(id, n).texte }}</p></li></ul></template>

    <h3>Les maisons</h3>
    <p>L’intérieur d’une maison est dans le noir : caisses et zombies y sont invisibles. Dès qu’un héros passe la porte, il s’arrête sur le seuil et l’intérieur est révélé à toute l’équipe, pour le reste de la partie.</p>

    <h3>Les entrées</h3>
    <p>Les zombies n’arrivent que par les quatre entrées hachurées en rouge : {{ BOUCHES.map((b) => b.nom).join(', ') }}. Un panneau rouge indique combien arrivent à la fin du tour. Si l’entrée est pleine, les autres attendent le tour suivant.</p>

    <h3>Les vagues</h3>
    <p>Tous les 3 tours, deux dés décident de la vague. Plus le total est haut, plus elle est dure. La nuit ajoute un point au tour 6, un autre au tour 12, et le retour du courant encore un.</p>
    <ul class="vagues"><li v-for="v in VAGUES" :key="v.nom"><img :src="imgVague(v.nom)" alt="" loading="lazy"><p><b>{{ v.nom }}</b>, {{ v.min ? `à partir de ${v.min}` : 'moins de 5' }}. {{ v.texte }}</p></li></ul>

    <h3>Les armes</h3>
    <p>Une arme de contact et une de tir par héros. Leur état et leur particularité sont tirés au hasard : solide ajoute des dégâts, d’exception touche aussi plus facilement. Une arme laissée au sol peut être ramassée par un ami.</p>
    <ul class="armes"><li v-for="(a, k) in ARMES" :key="k"><img :src="imgArme(k)" alt="" loading="lazy"><b>{{ a.nom }}</b><HordeStats :s="a" /></li></ul>
    <ul class="traits"><li v-for="t in TRAITS" :key="t.nom"><b>{{ t.nom }}.</b> {{ t.texte }}</li></ul>

    <h3>La lumière</h3>
    <p>Sous un lampadaire, un zombie subit <b>2 dégâts de plus</b> à chaque coup et perd une case de mouvement. Une entrée éclairée retient la moitié des arrivants. Les sorciers éclairés perdent leur magie.</p>

    <h3>Les zombies</h3>
    <p>Touche un zombie pour voir ses caractéristiques et, en rouge, les cases où il peut aller au prochain tour. Touche-le encore pour l’attaquer s’il est à portée.</p>
    <p>Un zombie lance <b>un dé</b> pour attaquer. Trop bas, il rate. Un <b>6</b> est un coup critique. S’il touche et qu’il possède un malus, un <b>second dé</b> décide si le héros le subit.</p>
    <ul class="traits"><li v-for="m in MALUS" :key="m.nom"><b>{{ m.nom }}.</b> {{ m.texte[0].toUpperCase() + m.texte.slice(1) }}.</li></ul>
    <ul class="bestiaire">
      <li v-for="(b, k) in ZOMBIES" :key="k"><img :src="imgZombie(k)" alt="" loading="lazy"><div><b>{{ b.nom }}</b><span>Vie {{ b.vie }}, résistance {{ b.dur }}, mouvement {{ b.pas }}</span><span>Puissance {{ b.mal }}<template v-if="b.critique > b.mal">, critique {{ b.critique }}</template>, touche à {{ b.toucher }}+</span><span>{{ b.malus ? `${MALUS[b.malus.m].nom} à ${b.malus.de}+` : 'Aucun malus' }}, expérience {{ b.xp }}</span><span>{{ b.texte }}</span></div></li>
    </ul>
    <p>Un zombie qui te rejoint n’attaque qu’au tour suivant, sauf le Cavaleur, qui attaque tout de suite.</p>

    <h3>Les bulles</h3>
    <p>Touche un héros ou un zombie sur le plateau pour voir ses caractéristiques à côté de lui.</p>

    <h3>Se déplacer sur le plateau</h3>
    <p>Un doigt pour glisser, deux doigts pour tourner et zoomer. À la souris : clic gauche, clic droit et molette.</p>
  </div>
</template>
<script setup lang="ts">
import HordePouvoir from '@/components/Horde/Pouvoir.vue';
import HordeStats from '@/components/Horde/Stats.vue';
import { ARMES, BOUCHES, HEROS, MALUS, ORDRE, TRAITS, VAGUES, ZOMBIES, gain } from '@/utils/horde/regles';
import { imgArme, imgVague, imgZombie } from '@/utils/horde/images';
</script>
<style scoped>
.regles { display: grid; gap: 10px; }
h2 { font: 600 30px/1 var(--plaque); }
h3 { font: 600 21px/1.1 var(--plaque); margin-top: 12px; color: var(--jaune); }
h4 { font: 600 20px/1 var(--plaque); margin-top: 6px; }
ol { list-style: decimal; padding-left: 22px; display: grid; gap: 6px; }
dl { display: grid; gap: 4px; }
dt { font-weight: 700; display: flex; gap: 10px; align-items: center; margin-top: 6px; }
dt i { font: 600 18px/30px var(--plaque); width: 34px; height: 30px; text-align: center; border-radius: 7px; background: var(--os); color: #120d08; }
dd { padding-left: 44px; }
.sorts, .vagues { display: grid; gap: 8px; font-size: 16px; line-height: 1.3; }
.sorts li { display: grid; grid-template-columns: 60px 1fr; gap: 12px; align-items: center; } .sorts li > :first-child { width: 60px; height: 60px; border-radius: 4px; overflow: hidden; } .sorts img { width: 60px; height: 60px; border-radius: 4px; }
.vagues { grid-template-columns: 1fr 1fr; gap: 12px; } .vagues img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 4px; margin-bottom: 4px; filter: brightness(1.35); }
.armes { display: grid; gap: 10px; } .armes li { display: grid; grid-template-columns: 76px 1fr; column-gap: 12px; align-items: center; } .armes img { grid-row: span 2; width: 76px; height: 76px; border-radius: 4px; } .armes b { font: 600 22px/1 var(--plaque); }
.traits { display: grid; gap: 4px; font-size: 16px; line-height: 1.3; } .traits b { font-weight: 600; }
.bestiaire { display: grid; gap: 8px; }
.bestiaire li { display: grid; grid-template-columns: 112px 1fr; gap: 12px; align-items: center; }
.bestiaire img { width: 112px; aspect-ratio: 3 / 4; object-fit: cover; border-radius: 4px; filter: brightness(1.25); } .bestiaire b { font: 600 24px/1.1 var(--plaque); }
.bestiaire span { display: block; font-size: 16px; }
</style>
