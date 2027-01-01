# Horde · 44 bis · Comparer les déplacements

01/01/2027 · d274722e · à valider. Branche horde-44bis issue de ce9d1cc (44). Pas de mise en production. La mission normale garde le déplacement classique.

## Reproduire

Ouvrir /horde/mission-essai#navigation dans la branche. La démo autonome Horde-44bis.html ouvre directement cet exercice sans sauvegarde. Place, graine 43, Grimaud et Fournaud, difficulté Nuit. Changer de mode conserve la position et les actions. Recommencer restaure le plateau initial. Comparer les mêmes trajets et noter le nombre de tours avant la deuxième lampe, les arrêts inattendus et la lisibilité des menaces.

## Réglages à tester

- Classique conserve avance et atteignables. Hybride conserve les trois actions de départ. Hors danger, chaque déplacement vaut 8 pas pour Grimaud, 6 pour Fournaud. En combat, 4 et 3.
- Menace à deux pas via le décor franchissable ou à portée réelle de tir avec ligne de vue. On peut sélectionner la première case menacée. Le chemin ne traverse pas cette limite. Recalcul au mouvement suivant. Au contact, la règle de dégagement 44 prévaut, y compris le jet et les coûts.
- Le trajet peut enchaîner des déplacements sur des étapes libres. Turquoise, or, violet pour 1, 2, 3 actions. Rouge pour un arrêt imposé. Survol pour le tracé et le coût. Confirmation au-delà d’une action. Grille masquée en exploration.
- Les secteurs Rue et intérieurs réutilisent les rectangles du plateau (noires). Ils identifient le lieu. Aucun déclenchement de vague cachée ou événement de salle ajouté. Coordonner ces effets avec les tâches 45 et 46 avant intégration.

## Vérification et reprise

Avec tsx, exécuter tests/horde-navigation.test.ts (815 trajets, deux cartes, trois niveaux de contact), tests/horde-engagement.test.ts et tests/horde-multides.test.ts. Les trois passent. Vérification du rendu Chromium WebGL sur ordinateur et des commandes Vue en 390 × 844 avec scène simulée. Pas de test tactile physique. Le fichier autonome embarque les médias, adapte leur chargement et le démarrage hors ligne. Les sources NAS restent la référence.

Après validation uniquement, reprendre le commit de 44 bis sur une branche contenant déjà 44. Réconcilier toute modification simultanée de regles.ts, scene.ts et mission-essai.vue. Ne pas imposer les seuils à la campagne sans test du rythme des objectifs et des vagues.

## Intégration au jeu, 01/01/2027, à valider

Branche `horde-44bis-integre`, depuis `main` 9e5c218. `navigation`, `menaces` et `voyage` dans `regles.ts`, test `tests/horde-navigation.test.ts`. Différences avec l'essai : une avance normale n'est jamais raccourcie, seul le long trajet s'arrête au danger ; arrêt aussi à l'entrée d'un intérieur inexploré ; passage par-dessus un allié, même au bord du danger ; pas de long trajet au contact ni avec un civil. Étages et missions compris. Le menu « Longs trajets » revient au classique (`horde-deplacement`). L'exercice `#navigation` n'est pas repris.

Corrigé au passage : en escorte, un allié posé sur l'arrivée empêchait la victoire.
