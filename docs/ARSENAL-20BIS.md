# Les Éteints · 20 bis · e92ce505

Préversion du 31 décembre 2026 à valider avec Maxime sur /horde/eteints#arsenal.
Branche locale horde-20bis issue de 468ffe4. Elle contient déjà la galerie 08 bis via 77e3d88 (reprise de cf336a3). Préserver les exports de Claude et leurs socles.

## Reproduire les modèles

Depuis la racine du jeu avec les dépendances installées, lancer `node outils/horde/arsenal.mjs` puis `node outils/horde/verifier-arsenal.mjs`. La vérification seule fonctionne sans dépendances. Aucun travail sur le PC fixe. Les sections, rayons et courbes proviennent des vues de face et de profil des planches 167 à 172. Les volumes sont reconstruits par script. La texture projetée provient de la face WebP de la galerie. Le dos reprend la face et la vue de profil reste à apprécier en rotation. Origine au milieu de la poignée, axe longitudinal +Y. Six GLB autonomes avec EXT_texture_webp.

| Héros | Variante | Triangles |
|---|---|---:|
| Odalie | Fouet de mèches | 2 228 |
| Fournaud | Tisonnier à crochets | 1 036 |
| Isaure | Coupe-verre | 1 408 |
| Grimaud | Corde à suie | 4 800 |
| Aubeline | Dard des ruches | 1 712 |
| Ambroise | Diapason fendu | 1 820 |

## Reprise par Claude

- utils/horde/eteints.ts associe les six identifiants EXCLUSIFS à la galerie. utils/horde/arsenal.ts contient les prises, la séparation sur le squelette existant et le montage des variantes. Les plages sont en triangles, fin exclue. Avant de remplacer un GLB de héros, contrôler le maillage, la plage, les poids hand_r et la position. Une empreinte incompatible bloque le chargement pour éviter de découper le corps. Recalibrer et mettre à jour le contrôle indépendant après vérification visuelle.
- acteur.ts, troupe.ts, cour.ts et sorts.ts relient le choix aux gestes et aux effets. La page conserve un choix par héros jusqu’au rechargement. Le lien ouvre Odalie seule avec le fouet rare de feu. La variante commence à Ouvragé. Tester Neutre, Feu, Eau, Air et Terre indépendamment du rang.
- Les bonus affichés et les effets servent à la démonstration. Restent à relier dans les missions l’inventaire par exemplaire, les dégâts, les critiques et le profil élémentaire de chaque adversaire. Une résistance positive réduit les dégâts, une faiblesse négative les augmente, avec bornes de −50 % à +50 %. Les accessoires restent illustrés.

## Recette

1. Sur chaque héros, alterner les deux armes en rotation et contrôler la main de profil. Vérifier la disparition de la flamme initiale d’Odalie et de la chaîne d’Ambroise. Contrôler aussi les crochets de Fournaud de face.
2. Activer Adversaire et lancer Attaque puis Pouvoir. Tester Avancer, Encaisser et Tomber. Revenir au premier héros après un passage par Tous et contrôler la tenue.
3. Vérifier sur tablette la taille des commandes et la fluidité dans la cour avant publication.

Contrôles effectués sur une scène WebGL isolée avec la troupe réelle de 16 personnages, les deux choix, six attaques alternatives et cinq gestes. Construction Vercel réussie. Page et six GLB servis en HTTP 200 par Vercel avec accès authentifié. Comparaison binaire des six armes réussie. Validation visuelle de la page complète et essai sur appareil physique à faire.
