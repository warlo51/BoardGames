<template>
  <section class="aide3" role="dialog" aria-label="Comment jouer" @click.self="$emit('ferme')">
    <div>
      <header><h2>Comment jouer</h2><button @click="$emit('ferme')">Fermer</button></header>
      <nav><button v-for="(q, k) in ONGLETS" :key="k" :aria-pressed="vu === k" @click="vu = k">{{ q }}</button></nav>
      <div v-if="vu === 'bref'" class="bref">
        <ol><li><b>Ensemble.</b> Toute l'équipe gagne ou perd ensemble. La partie est perdue si la suie atteint 20, ou si plus aucun héros n'est debout.</li>
          <li><b>Chacun son tour.</b> Choisis un héros à gauche. Il a trois actions : avancer, attaquer, rallumer, fouiller, soigner.</li>
          <li><b>Clique ou glisse.</b> Clique dans la zone turquoise pour avancer. En la survolant, tu vois le chemin et le nombre d'actions. Glisse une carte de la main jusqu'à sa cible, ou clique un ennemi pour le viser.</li>
          <li><b>La lumière aide.</b> Sur une case éclairée, tu touches mieux et on te touche moins. Dans le noir, c'est l'inverse.</li>
          <li><b>Le bruit attire.</b> À la fin du tour d'un héros, tous les Éteints qui l'ont entendu viennent vers lui. La zone bleue les montre avant.</li>
          <li><b>La suie monte.</b> Elle gagne 1 point par ronde et appelle des vagues, annoncées une ronde à l'avance. Rallumer, fouiller et agir pour la mission la font baisser.</li>
          <li><b>Passe la souris.</b> Le plateau n'affiche que des symboles : survole-les pour lire leur nom, ou un Éteint à portée pour voir tes chances et tes dégâts. Le menu peut afficher les noms en permanence.</li>
          <li><b>Lis leurs intentions.</b> Chaque Éteint affiche ce qu'il fera en fin de ronde. Bouge, bloque ou frappe pour changer la suite.</li></ol>
        <p>Pour la caméra : glisse avec le bouton gauche pour te déplacer, avec le bouton droit pour tourner, et la molette pour zoomer.</p>
        <p><b>En ligne.</b> L'hôte ouvre un salon et envoie le lien ou le code. Chacun choisit ses héros. Un seul héros agit à la fois : tu peux viser et préparer ton coup en même temps que les autres, et le premier qui agit prend la main jusqu'à la fin du tour de son héros. Si quelqu'un part, « Joueurs » dans le menu permet de reprendre ses héros.</p>
      </div>
      <div v-else-if="vu === 'heros'" class="betes"><article v-for="(q, id) in HEROS" :key="id"><img :src="lien(`heros/${id}-visage`)" alt=""><div><h3>{{ q.nom }}, {{ q.role.toLowerCase() }}</h3><p>{{ q.effet }}</p><p class="faible">{{ q.faiblesse }}</p><p v-for="v in VOIES[id]" :key="v.id"><b>Voie {{ v.nom }}, {{ v.role.toLowerCase() }}.</b> {{ v.dons.map((d) => `${d[0]} : ${d[1]}`).join(' ') }}</p></div></article></div>
      <div v-else-if="vu === 'eteints'" class="betes"><article v-for="(q, id) in ENNEMIS" :key="id"><img :src="lien(`ennemis/${id}-visage`)" alt=""><div><h3>{{ q.nom }}<small v-if="q.boss"> chef</small></h3><p>{{ q.texte }}</p><p class="parade"><b>Pour le battre :</b> {{ q.parade }}</p></div></article></div>
      <div v-else class="tout">
        <details><summary>Se battre</summary><ul><li><b>Longs trajets :</b> loin de tout danger, un héros avance de deux fois plus de cases par action. Le trajet s'arrête, sur une case rouge, dès qu'un Éteint est à deux pas ou peut tirer, et à l'entrée d'un lieu inexploré. Une avance normale n'est jamais raccourcie. Au contact, ou avec un civil, on avance normalement. Le menu permet de revenir au déplacement classique.</li><li><b>Engagement :</b> compte les Éteints sur les quatre cases voisines au départ, hors murs et barricades. Un ou plusieurs retirent un pas (minimum un). Dès deux, avancer coûte deux actions. Dès trois, il faut aussi réussir un 4+ au dé. Un échec coûte une action sans bouger. Sans passage libre, repousse ou élimine un ennemi.</li>
          <li><b>Couverture :</b> le Rempart de Fournaud retire une menace à chaque allié voisin. Les cheminées et les pas gratuits de Grimaud gardent leur coût habituel.</li>
          <li><b>Dés :</b> 2d6 signifie deux dés à six faces. Chaque dé qui atteint le seuil indiqué touche. Un critique double sa touche. Les bonus fixes vont sur la meilleure touche, puis l’armure et la résistance s’appliquent au total. Les pouvoirs gardent un dé par cible. Les dés noirs sont ceux des Éteints.</li>
          <li><b>Lumière :</b> une cible éclairée est plus facile à toucher pour les héros (seuil −1), une cible dans le noir est plus difficile à toucher (+1). Pour les Éteints, c’est l’inverse.</li>
          <li><b>Tirs alliés :</b> avec une arme qui porte à 3 cases ou plus, un tir entièrement raté inflige 1 dégât au premier allié sur sa trajectoire. Une arme en ligne inflige 1 dégât à chaque allié sur toute la ligne, même derrière la cible. Le jeu te prévient et te demande avant de tirer. Les pouvoirs ne blessent jamais un allié.</li>
          <li><b>Intentions :</b> chaque Éteint affiche ce qu'il fera en fin de ronde : le héros qu'il vise et ses dégâts, ou la lampe en danger. Déplace-toi, bloque-le ou vaincs-le pour changer la suite. Clique sur lui pour voir son chemin en rouge et la façon de le battre. Un bruit peut le faire agir plus tôt.</li></ul></details>
        <details><summary>La ville</summary><ul><li><b>Bruit :</b> chaque point s'entend à 3 cases. Dès que le héros finit son tour, les Éteints qui ont entendu avancent et frappent. La zone bleue et les « ! » les montrent avant que tu agisses. Une boîte à grelots les envoie ailleurs.</li>
          <li><b>Lampes :</b> rallumer une lampe éteinte prend une action. Réparer une lampe cassée en prend deux et fait 1 bruit. L'Éteigneur éteint les lampes, le Conduit les casse.</li>
          <li><b>Suie :</b> elle monte de 1 par ronde. Rallumer une lampe la fait baisser de 1. À 10, les rues sans lampe deviennent noires.</li>
          <li><b>Vagues :</b> une vague se prépare à chaque nouveau nombre pair de suie. Le haut de l'écran montre qui vient et par où, une ronde entière à l'avance. Les entrées sont marquées sur le plateau. Les vagues grossissent à 5, 10 et 15 de suie, et la même ne vient jamais deux fois de suite.</li>
          <li><b>Voile noir :</b> tu ne vois que ce que l'équipe a déjà découvert. Le voile se lève autour des héros, jusqu'à huit cases et tant que rien ne cache la vue, et il ne retombe plus. On ne peut ni viser ni rejoindre une case encore cachée. Les lieux à atteindre pour la mission restent indiqués.</li>
          <li><b>Nature :</b> en forêt, au bord du lac, aux champs, dans la carrière ou les ruines, des Éteints sont embusqués. Ils sortent quand un héros met le pied dans un nouveau lieu. On traverse l'eau par les passerelles.</li>
          <li><b>Partie libre sur mesure :</b> il faut reprendre des quartiers. Un quartier est repris quand toutes ses lampes brûlent en même temps, et elles ne s'éteignent plus. Toute l'équipe regagne alors jusqu'à 4 cœurs, les héros à terre se relèvent et la suie baisse de 3. Ensuite, il reste quelques rondes à tenir. Sur la carte des objectifs, chaque case est un quartier : clique dessus pour y aller.</li>
          <li><b>Chaque vague a sa manière :</b> <template v-for="q in VAGUES" :key="q.nom">{{ q.nom }} : {{ q.texte }} </template></li>
          <li><b>Couleur des cartes :</b> rouge pour les dégâts, vert pour le soin, bleu pour la protection, or pour la lumière, violet pour la ruse, brun pour les outils.</li>
          <li><b>Bâtiments :</b> l'intérieur reste dans le noir tant qu'aucun héros n'y est entré. Un Éteint que tu aperçois par l'ouverture reste visible.</li>
          <li><b>Événements :</b> chaque vague annoncée apporte une carte, bonne ou mauvaise, affichée en haut à gauche avec son effet. Elle commence la ronde après l'arrivée de la vague et s'arrête toute seule. Les douze cartes passent toutes avant qu'une revienne.</li>
          <li><b>Bâtiments :</b> un intérieur inexploré cache peut-être des Éteints. À 3 pas, tes héros entendent : silence, ça remue ou ça grouille. Le premier qui entre, ou qui perce un mur, le découvre et gagne 10 points d'expérience. Les Éteints cachés surgissent alors, jamais à côté d'un héros, et n'agissent qu'en fin de ronde. Un intérieur se découvre une seule fois. Certaines maisons ont un étage : on y monte par l'échelle, et on peut viser la rue depuis une fenêtre brisée. Sur la maison, une étiquette montre ou retire l'étage.</li></ul></details>
        <details><summary>L'équipement</summary><ul><li><b>Fouille :</b> une cachette qui scintille prend une action. Elle donne deux objets au hasard et retire 1 de suie. Une fois sur quatre, elle cache aussi un objet réservé au héros qui fouille : ouvragé, rare ou légendaire.</li>
          <li><b>Sac :</b> quatre places, deux pour Grimaud. Les objets réservés n'en prennent pas. On donne librement à un voisin, sauf les objets réservés.</li>
          <li><b>Deux mains, une protection :</b> une arme à deux mains occupe tout. Avec une arme à une main, la main gauche peut tenir un bouclier, une lanterne ou une seconde arme de même portée. Cette paire ajoute un dé, qui fait 2 dégâts s'il touche, et 1 de bruit. L'arme de droite garde son élément et son effet. Une protection et un accessoire à la fois. Ce qui est tenu ou porté ne prend pas de place dans le sac, et rien n'agit depuis le sac.</li>
          <li><b>Cartes à usage unique :</b> reconnaissables à leur sceau rouge, une par cachette. Chaque héros en garde trois, à part du sac. Un rond plein coûte une action, un rond vide est gratuit. Jouée, la carte disparaît.</li>
          <li><b>Combiner :</b> six paires d'objets en donnent un plus fort. Le sac prévient quand c'est possible.</li>
          <li><b>Usure :</b> forcer un raté use l'arme. À trois marques, elle fait 1 dégât de moins et ne se force plus. Change d'arme, ou utilise un pain de cire.</li></ul></details>
        <details><summary>Le décor</summary><ul><li><b>Alliés :</b> un héros passe par-dessus ses alliés, et leur case ne lui coûte aucun pas. Il ne peut pas s'arrêter sur eux. Un Éteint, lui, bloque le passage.</li>
          <li><b>Barricader :</b> avec des planches, une action ferme une porte et fait 1 bruit. Elle tient 6 dégâts. Les Éteints font le tour s'il est court, sinon ils la frappent. Le bruit la traverse, mais porte 3 cases de moins. Une planche bouche aussi une cheminée.</li>
          <li><b>Percer un mur :</b> avec la barre à brèche, deux actions et 3 bruits. Le passage reste ouvert pour tout le monde, Conduits compris.</li>
          <li><b>Renverser un réverbère :</b> deux actions et 3 bruits, sans objet. Il fait 4 dégâts sur trois cases et en bloque deux. La lampe est perdue et la suie monte de 1. Il faut garder assez de lampes pour gagner.</li></ul></details>
        <details><summary>Progresser</summary><ul><li><b>Expérience :</b> elle tombe tout de suite, et un niveau peut se gagner en pleine mission. Vaincre un Éteint rapporte de 10 à 40 points, et 10 aux alliés qui l'ont blessé. Rallumer une lampe ou relever un allié rapporte 10 points, soigner 3 par cœur rendu, 12 au plus par ronde. Fournaud gagne 10 points à chaque coup reçu à la place d'un allié. Elle reste acquise même si la mission échoue.</li>
          <li><b>Niveaux :</b> à 100 points, le héros choisit une voie et reçoit son premier don. Il en reçoit d'autres à 280 et 540 points. Ses dons se lisent dans sa fiche, en bas à droite : clique dessus pour la déplier. Au refuge, la voie se change librement. Après le niveau 4, chaque palier de 150 points donne un éclat de lueur : un petit avantage définitif au choix.</li></ul></details>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// Comment jouer : l'essentiel d'abord, puis le détail par sujet. Les textes des héros et des Éteints viennent des règles.
import { ref } from 'vue';
import { ENNEMIS, HEROS, VAGUES } from '~/utils/horde/essai-mission/regles';
import { VOIES } from '~/utils/horde/essai-mission/voies';
defineProps<{ lien: (p: string) => string }>(); defineEmits<{ ferme: [] }>();
const ONGLETS = { bref: "L'essentiel", heros: 'Les héros', eteints: 'Les Éteints', tout: 'Toutes les règles' }, vu = ref<keyof typeof ONGLETS>('bref');
</script>

<style scoped>
.aide3 { position: fixed; inset: 0; z-index: 20; overflow: auto; display: grid; padding: 20px; background: #060c11d9; color: #f2e8d5; font: 16px/1.5 Saira, system-ui, sans-serif; } .aide3 > div { margin: auto; width: min(900px, 100%); box-sizing: border-box; display: grid; gap: 14px; padding: 20px 24px 26px; background: #101923; border: 1px solid #bc9053; border-radius: 8px; }
header { display: flex; justify-content: space-between; align-items: center; } h2, h3, p, ul, ol { margin: 0; } h2 { font-size: 32px; color: #ffcf6a; } h3 { font-size: 19px; } h3 small { color: #ffb29c; font-weight: 600; } nav { display: flex; flex-wrap: wrap; gap: 6px; }
button { min-height: 42px; padding: 5px 14px; border: 1px solid #bc9053; border-radius: 4px; background: #16222d; color: inherit; font: 600 16px Saira, sans-serif; cursor: pointer; } button[aria-pressed='true'] { background: #1d6d68; border-color: #56e3da; } button:focus-visible { outline: 3px solid #56e3da; }
.bref ol { display: grid; gap: 10px; padding-left: 24px; font-size: 17px; } .bref p { margin-top: 14px; color: #d8c8a8; } .betes { display: grid; gap: 12px; } .betes article { display: grid; grid-template-columns: 84px 1fr; gap: 14px; } .betes img { width: 84px; height: 84px; border-radius: 6px; } .parade { color: #ffe2a8; } .faible { color: #ffb29c; } .tout { display: grid; gap: 6px; } summary { cursor: pointer; padding: 8px 0; font-size: 19px; font-weight: 600; color: #ffcf6a; } .tout ul { display: grid; gap: 8px; padding: 0 0 10px 20px; }
</style>
