# Les Éteints · Graphismes (tâches 56 à 66)

01/01/2027, branche `horde-graphismes`. Les notes 53 à 55 restent valables pour le comparateur d'origine et le précalcul Cycles.

## Ce qui change dans le jeu

- **Lumière indirecte et occlusion (56)**, `utils/horde/indirect.ts` : une carte vue du dessus, calculée au chargement, assombrit les recoins. Une seconde carte ajoute la lumière renvoyée par les lampes allumées, refaite quand une lampe change. Pas de précalcul Cycles dans le jeu : les plateaux sur mesure sont tirés au hasard, les lampes s'éteignent et les murs cassent.
- **Matières (57)**, `utils/horde/sculpture.ts` : style « Figurines peintes » avec « Feu de forge », choisi par Maxime à la tâche 54.
- **Ombres (58)** : carte de 1024 à 4096 et cadence selon le profil. La tache sous les figurines n'existe que si l'ombre de contact est coupée, pour ne pas assombrir deux fois.
- **Air (59)**, `utils/horde/atmosphere.ts` et `image.ts` : brume basse, faisceaux, poussières, braises des foyers.
- **Suie (60)** : paliers à 25, 50, 75 et 100 %, avec retour arrière. Les fissures violettes n'arrivent qu'au dernier.
- **Armes (61)** : la main gauche porte aussi son élément ; éclat selon la rareté ; éclair de coup critique sur les deux mains.
- **Missions (62)** : une ambiance par mission, `MISSIONS_AMBIANCE` dans `utils/horde/graphismes.ts`.
- **Réglages (64)** : Menu, puis « Graphismes ». Automatique, Léger, Équilibré, Beau, Maximum, gardé sur l'appareil (`horde-graphismes`). Automatique descend d'un cran après quatre secondes sous 40 images/s à netteté déjà réduite. Si la 3D s'arrête, le jeu repart en Léger.

Corrigé au passage : depuis 2a6f3f2, `scene.fog`, la lumière d'ensemble et les reflets étaient avalés par un commentaire en fin de ligne dans `scene.ts`. La production n'avait donc ni brume, ni lumière d'ensemble, ni reflets.

## Comparer et mesurer (66)

`/horde/laboratoire` : avant et après sur les huit missions, suie, qualité, grande vague, puis mesure A, B, B, A et export JSON. « Avant » reprend le rendu de production, avec les ombres du profil choisi. L'écran limite les images par seconde (souvent 60) : regarder aussi « 95 % sous ».

Aucune vraie carte graphique n'a été mesurée. Relevés dans le conteneur, **rendu logiciel**, mission 1, 560 x 400 : ils servent à comparer les lignes entre elles seulement.

| Essai | ms par image |
|---|---|
| Avant, Beau | 345 |
| Après, Beau | 376 |
| Après, Léger | 183 |
| Après, Équilibré | 312 |
| Après, Maximum | 398 |

Ombres seules (carte, cadence, contact 16) : 1024 chaque image 329 ms ; 2048 351 ; 4096 400 ; 4096 une image sur deux 384 ; 4096 jamais refaite 318. Contact 8 au lieu de 16 : 359 ; sans contact : 371, donc dans le bruit de mesure. Mémoire de la carte : 4, 17 et 67 Mo.

Budget proposé, à confirmer sur les appareils de Maxime : 95 % des images sous 20 ms en Beau sur ordinateur, sous 33 ms sur téléphone.

## Salle précalculée (56)

`node outils/horde/bake55/salle.mjs <dossier>` : la salle de la 55 avec lampe et mur mobiles. Lampe éteinte, la lumière précalculée reste au mur (luminosité 39,5 contre 18,7 si on la suit) ; un mur posé ne la coupe pas. L'occlusion de l'image en plus de celle de l'atlas assombrit peu (58,0 à 57,2) mais compte deux fois. Il faudrait un atlas par lampe et par état de mur. Décision : calcul au chargement, le précalcul reste réservé à un décor fixe.

## Textures KTX2 (63)

Seules 16 figurines et 6 armes ont des textures, en WebP, 4,9 Mo en tout et 145 Mo une fois chez la carte graphique si tout est chargé. Essai sur quatre figurines, douze textures, KTX-Software 4.4.2 :

| Format | Fichier | Carte graphique | Décodage |
|---|---|---|---|
| WebP (actuel) | 1,28 Mo | 36,9 Mo | 121 ms |
| ETC1S | 1,69 Mo | 9,2 Mo | 43 à 67 ms |
| UASTC | 6,95 Mo | 9,2 Mo | 115 à 183 ms |

ETC1S abîme les reliefs (écart moyen de 5 à 6 degrés, 1 % au-dessus de 32 à 48), UASTC les garde mieux (2 à 2,6 degrés). Il faut aussi 585 Ko de décodeur. Décision : WebP gardé. Si un téléphone manque de mémoire, prendre ETC1S pour les couleurs et UASTC pour les reliefs : mémoire divisée par quatre, téléchargement à peu près doublé. Essai fait dans un navigateur d'ordinateur, pas sur un téléphone.

## WebGPU et TSL (65)

À réécrire pour migrer : toute la matière de `sculpture.ts` (`onBeforeCompile`) et des `ShaderMaterial` en GLSL dans 8 fichiers (`atmosphere`, `ciel`, `image`, `indirect`, `cour`, `elements`, `magie`, `scene`). Le moteur WebGPU de three.js 0.188 n'appelle pas `onBeforeCompile`.

`node outils/horde/webgpu65/essai.mjs <dossier>` : même petite scène, matière en GLSL et en TSL. Avec le repli WebGL 2 du nouveau moteur, l'image est presque la même (écart moyen 0,9 sur 255, 0,2 % de points différents) et le temps égal (64 ms chacun, rendu logiciel). Le vrai WebGPU n'a pas pu tourner dans le conteneur : gain de vitesse inconnu. Décision : rester en WebGL 2.

## Tests

`npx tsx tests/horde-graphismes.test.ts` et `npx tsx tests/horde-labo.test.ts`.
