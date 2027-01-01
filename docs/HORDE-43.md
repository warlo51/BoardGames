# Les Éteints · 43 · Combat multidés

Aperçu validé par Maxime le 01/01/2027. Base horde-decor 5366f45 avec les cartes de la 28 bis. Travail isolé dans BoardGames-43 sur horde-43. Reprendre le commit 2f596b7 de la 43 sur la branche de travail. En cas de conflit, conserver les modifications ultérieures de la mission et rejouer les deux tests. Aucun changement de la version publique.

## Règles d’essai

Les trois actions restent fixes. Un clic sur la carte en main vise, un second attaque. La fiche de la cible indique la probabilité d’au moins une touche avant forçage, marque comprise. Le jet se fait par cible. Les pouvoirs conservent un dé par cible. Les ennemis gardent leurs propres règles.

PROFILS dans utils/horde/essai-mission/regles.ts contient les 24 couples nombre de dés et seuil. La lumière sur la cible abaisse le seuil de 1, le noir le relève de 1. La puissance de base divisée par le nombre de dés donne les dégâts entiers par touche. Le reste, la rareté et le bonus de voie sont appliqués une seule fois à la meilleure touche. L’usure maximale retire 1 à cette même touche. Chaque dé critique double sa part. Défense et résistance s’appliquent après addition. Les effets au contact et l’XP ne sont résolus qu’une fois par cible.

Exemple avec le fouet légendaire de feu, 4d6 à 4+, 1 par touche et +3 de rang. Sur 6, 6, 4, 1, on obtient 2 + 2 + 1 + 6 = 11. Avec 2 d’armure et +50 % de résistance il reste 4,5 dégâts. Avec −50 % de faiblesse il en reste 13,5.

En cas d’échec complet, la marque d’Isaure relance automatiquement un seul dé. Si tout rate encore, forcer relance toute la poignée une seule fois avec une marque d’usure et un point de bruit avant modificateurs. Une réussite partielle ne peut pas être forcée.

## Vérification

- npx tsx tests/horde-multides.test.ts couvre les 24 armes, 22 230 jets, les extrêmes élémentaires, l’usure, la marque et la reprise avant forçage.
- npx tsx tests/horde-essai.test.ts 36 sur la base puis sur cette branche. Victoires sur 36 par configuration, avec les mêmes graines.

| Plateau | 2 héros avant → après | 3 héros | 4 héros |
|---|---|---|---|
| Cour | 28 → 29 | 35 → 35 | 35 → 35 |
| Place | 24 → 20 | 17 → 23 | 24 → 21 |

163 victoires sur 216 dans chaque version. Les jets supplémentaires modifient la suite aléatoire. La tâche 13 devra étendre les séries sur la Place et adapter la sélection des armes du robot, qui estime encore leur puissance nominale. Ne pas conclure à l’équilibre par arme sur ce seul total.

- Vérification WebGL isolée avec le module des.ts, 60 dés par groupes de un à quatre, contrôle des faces supérieures puis du retrait. Build de prévisualisation Vercel et accès HTTP 200 vérifiés. À contrôler dans la mission complète, lisibilité des dés en combat rapproché, sur tablette et avec une attaque en ligne.
- Aperçu https://board-games-kweykz7bv-warlo51s-projects.vercel.app/horde/mission-essai
