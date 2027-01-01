# Horde · 48 · Tirs alliés et zones d’effet

01/01/2027 · ba8979da · Branche horde-48 sur horde-decor 4c14f4e, avec 43, 44, 45, 46. La 44 bis reste séparée. Exercice à valider avant intégration. Aucune publication.

## Tester sur ordinateur

Ouvrir /horde/mission-essai#tirs ou Horde-48.html hors ligne. Cour, graine 48 et hasard fixé à 5. Isaure en 88, Fournaud en 89, Mouché en 90, Grimaud en 91. Aucune écriture de partie en exercice. Les boutons de reprise réinitialisent la scène.

1. Lire les noms avant de tirer. Annuler conserve les actions.
2. Lance-tuiles, double raté. Laisser coûte 1 PV à Fournaud. Rejouer et forcer donne un succès, sans perte alliée.
3. Rejouer la zone au Souffle-brasier. Fournaud et Grimaud perdent chacun 1 PV avant protections, même derrière la cible. Aucun dégât supplémentaire en forçant.

## Décisions proposées

- Arme de portée nominale ≥ 3, même à courte distance. Le premier allié debout sur le segment est exposé si toute la salve échoue après marque et éventuelle relance. Les angles effleurés ne comptent pas. Le champ facultatif jet.allie conserve le risque en sauvegarde.
- Les deux armes en ligne frappent chaque allié debout une fois sur la portée complète, quel que soit le résultat contre les ennemis. Murs et barricades bloquent selon voit. La trajectoire est orange et les alliés exposés en rouge. L’aperçu utilise exposition comme le moteur. Tous les chemins de tir passent par la confirmation Vue.
- Un point fixe sans multiplication critique, rang ni élément. Rempart et protections personnelles fonctionnent, sans interception ou XP pour avoir blessé un allié. Pouvoirs ciblés préservés. Huile et chute de réverbère gardent leurs interdictions de viser un héros. Pas de nouvelle explosion circulaire.
- La 28 reprendra le composant de visée et les avertissements. La 13 devra faire tenir compte du risque au robot. Lors du rapprochement avec 44 bis, conserver les couleurs de visée prioritaires sur le déplacement. Le rendu 3D actuel des armes communes utilise toujours le modèle personnel de repli, à traiter en 47.

## Contrôles

Exécuter avec tsx les tests horde-tirs, horde-multides, horde-engagement, horde-evenements et horde-interieurs sous tests/ (extension .test.ts). Vérifiés sur NAS. Contrôle du chargement réel sous Chromium WebGL sur ordinateur et des interactions Vue avec scène simulée. Pas de test tactile physique.

Le journal de horde-essai.test.ts 6 atteint la fin après 36 parties et les vérifications de niveaux. 302 vagues conformes. 2 écarts sur 2 356 intentions ennemies, à investiguer séparément. Le processus a poursuivi après le délai de commande. Les 900 parties sont consignées (Cour puis Place, 150 parties par configuration). Victoires à deux 68 % et 53 %, à trois 95 % et 56 %, à quatre 96 % et 59 %. Ce test ne mesure pas isolément les tirs alliés.
