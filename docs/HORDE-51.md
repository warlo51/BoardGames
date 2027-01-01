# Horde · 51 · L’infirmerie

01/01/2027 · 2bfd4923 · branche horde-51, base horde-50 1d0ae1d. Démo isolée sans push ni déploiement. La 47 reste indépendante.

## Essayer

Ouvrir /horde/mission-essai#infirmerie ou Horde-51.html sur ordinateur. La première visite montre un exemple de retour au camp. Isaure a été relevée, Fournaud est resté à terre. Le soin peut être réattribué ou annulé avant le départ. Sélectionner Fournaud donne 6/7 et 12/12 au départ. Secourir Lison, Basile puis Nora dans la cour. Pour Basile, soigner le civil avant de le recruter. Pour Nora, neutraliser le Mouché de la rue avant de partir facilite l’escorte.

Le bouton Simuler une défaite ajoute à cette démo un échec où les deux héros sont tombés. Deux clics permettent de vérifier le repos complet. Le bouton n’apparaît pas pendant une mission. La fin de la troisième escorte propose de recommencer.

## Réglages proposés

- Seule une mise à terre laisse une blessure. Héros relevé et debout en fin de mission, −1 PV. À terre ou sorti, −2 PV. Une seconde chute prime sur une relève passée. Les blessures ne s’additionnent pas.
- La pénalité ne concerne que les PV au départ de la prochaine tentative. PV maximum, soins, actions et aptitudes restent inchangés. Un soin gratuit au camp annule la pénalité d’un héros. Le passage par la mission remplace toutes les blessures précédentes.
- En cas d’échec, conserver le numéro de mission. À partir du deuxième échec de suite, tout le monde repart à pleine vie jusqu’à la prochaine victoire. La victoire remet la série à zéro.

## Raccordement 33 et 35

Le suivi de santé est séparé du scénario dans utils/horde/essai-mission/infirmerie.ts. En campagne réelle, initialiser nouveauSuivi() sans blessure. exemple(), lancerEtape(), relireSante() et le bouton de simulation sont propres à la démonstration de trois escortes. Le moteur note releveCetteMission lors d’une relève. Commencer une tentative avec une équipe rétablie et des indicateurs de relève remis à zéro, appeler appliquerDepart une seule fois puis conserver ensemble le suivi, l’état du plateau et le temps. À la fin appeler bilanSante une fois. Le numéro de mission doit avoir une seule source lors de la fusion avec la 33. Pour les anciennes sauvegardes, absence de marque de relève vaut faux.

La clé locale horde-infirmerie-v1 garde aussi le soin choisi. La reprise en mission restaure les PV réels. Si la dernière action a été sauvegardée avant la fin de son animation, la relecture clôture la tentative. La 33 n’existe pas encore. XP, inventaire et voies ne sont pas transmis entre ces exercices. Reprendre les scénarios réels et leur format de sauvegarde avec la 33, puis vérifier la durée et les victoires avec la 35.

## Tests

- tsx tests/horde-infirmerie.test.ts vérifie soin, relève, reprise en cours et en fin d’animation, non-cumul, 100 défaites simulées suivies d’une victoire et trois escortes gagnées successivement via les règles. Les suites défis, escorte, engagement, intérieurs, événements et multidés passent aussi.
- bash tests/horde-endurance51.sh avec tsx dans le PATH ou TSX indiquant le binaire. Huit graines par configuration sans soin gratuit. Cour, 7/8 avec deux héros, 5/8 avec trois, 8/8 avec quatre. Place, 5/8, 5/8, 6/8. Total 36 victoires sur 48, 44 départs individuels pénalisés. Aucun blocage. Ce petit échantillon ne valide pas l’équilibre de la future campagne.
- TypeScript strict sur le moteur et l’infirmerie. Chromium sur ordinateur, affichage du camp, attribution du soin et première escorte avec WebGL. Vue avec scène simulée pour le rechargement, la transition et la simulation d’échecs. Aucun test tactile physique.
