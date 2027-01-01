# Les Éteints · 44 · Engagement

01/01/2027 · DevHub 44045439 · à valider par Maxime. Base horde-decor c79190f avec les vagues de la 12. Les commits 0aed094 et 04466be reprennent la 43 validée et résolvent les conflits avec la 12. Ne pas appliquer la 43 une seconde fois. Pour reprendre après la 13, fusionner horde-44 sur une branche de travail ou reprendre seulement le dernier commit si les multidés sont déjà intégrés. Préserver les tests et changements du robot de la 13.

## Déplacement ordinaire

Compter les Éteints sur les quatre cases adjacentes au départ. Les murs et portes barricadées empêchent le contact. Le Rempart actif de Fournaud retire une menace pour ses voisins. Les figurines gardent leur place et une destination libre reste nécessaire.

| Menaces après couverture | Portée | Coût et jet |
|---|---|---|
| 0 | habituelle | 1 action |
| 1 | un pas en moins, minimum un | 1 action |
| 2 | un pas en moins, minimum un | 2 actions |
| 3 ou plus | un pas en moins, minimum un | 2 actions disponibles requises, 4+ sur 1d6. En cas d’échec, dépense 1 action et reste sur place. |

Recalculer après la poussée, la destruction du décor ou la mort. Les cheminées et le pas gratuit du hérisson gardent leur coût. Le dé de fuite ne déclenche ni critique ni usure. Les cases turquoise et la validation utilisent les mêmes règles. La boîte de confirmation s’ouvre pour une dépense de deux actions. Annuler ne consomme ni action ni hasard.

## Reproduire

Dans la branche, /horde/mission-essai#engagement ouvre la cour en exercice sans écraser la sauvegarde ni les statistiques. Grimaud en 90, Fournaud en 105, trois Éteints en 89, 104 et 76. Choisir la case 91 ou une autre case turquoise. Le résultat varie à chaque chargement. Sans fragment, ouverture normale. Vercel a refusé la préversion pour quota quotidien atteint. Fichier autonome Horde-44.html préparé pour Maxime avec les ressources intégrées, ouverture directe en exercice.

- npx tsx tests/horde-engagement.test.ts vérifie les quatre côtés, coûts, six faces, sauvegarde du hasard, passages, Rempart, Grimaud et pelle.
- npx tsx tests/horde-multides.test.ts vérifie les 24 armes.
- npx tsx tests/horde-essai.test.ts 24 en Nuit, avec puis sans pénalité sur le même lot de graines. Résultats identiques sur 144 parties par version. Victoires sur 24 à 2, 3 et 4 héros, cour 21, 22, 23 et place 12, 14, 14. Les tests de vagues passent. Le contrôle des intentions retrouve les mêmes 2023 annonces correctes sur 2026 dans les deux versions.
- Les résultats identiques du robot ne prouvent pas que le coût en combat est équilibré. Tester le choix de fuir au contact dans la 13. Vérifier la lisibilité et la durée du jet en partie réelle avant fusion.
