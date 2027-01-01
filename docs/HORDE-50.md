# Horde · 50 · Objectifs secondaires

01/01/2027 · a2ebfdd5 · branche locale horde-50 depuis horde-49 81293d1. Le travail de la 47 sur horde-decor reste séparé. Aucun push ni déploiement.

## Comparer deux parcours

Ouvrir /horde/mission-essai#defis ou Horde-50.html sur ordinateur. La cour du fournil sert de terrain commun aux huit essais. L’objectif principal reste de ramener Lison au refuge. « Changer de défi » puis « Recommencer avec ce défi » remplace la tentative en cours.

- Sans détour, cliquer sur Escorter, Vers le refuge et Atteindre le refuge. Trois actions suffisent. Le bilan signale le défi ignoré sans pénalité.
- Pour tester la récompense du fournil, prélever A avec Isaure puis avancer sur la case juste devant B (92) et prélever B. Chaque héros debout reçoit un point de bouclier. Recharger avant et après B pour tester la reprise. Continuer avec Fournaud ou passer la ronde pour revenir chercher Lison.
- Variante avec escorte immédiate, prélever A, escorter Lison et avancer vers le refuge. Un autre héros peut alors rejoindre B.

## Catalogue proposé aux missions 30 à 32

| Mission | Défi | Condition | Gain immédiat |
| --- | --- | --- | --- |
| 1 · Fournil | La dernière fournée | Deux braises, ordre libre | +1 bouclier |
| 2 · Marché | Le colis oublié | Même porteur de A à B | +1 XP |
| 3 · École | Les deux registres | Un héros différent pour chaque registre | −2 suie |
| 4 · Canal | Les eaux noires | Fermer A avant d’ouvrir B | −2 suie |
| 5 · Rue des Lilas | La garde de l’Allumeur | Deux Éteints vaincus depuis l’activation | +1 XP |
| 6 · Dépôt | Coupure d’urgence | Deux conduites dans la même ronde | +1 bouclier |
| 7 · Place | À couvert ! | Utiliser Protéger sur le civil | +1 bouclier |
| 8 · Fontaine | Le silence de Mère-Suie | Deux évents, bruit du héros à zéro à chaque interaction | −2 suie |

Une action par interaction, sur la case ou à un pas accessible. Feu et ennemi sur le site empêchent l’action. La chasse et la protection utilisent les actions existantes. XP et bouclier concernent chaque héros debout. La suie ne descend pas sous zéro. Le gain est acquis immédiatement dans cette partie. Aucun bonus de campagne permanent ajouté.

## Reprise Claude

Dans regles.ts, appeler ajouteBonus une fois à la création de chaque mission, avec deux cases de sa propre carte ou [] pour la chasse et la protection. Les coordonnées de essaiBonus ne concernent que la cour. Prévoir un civil pour la place. Garder les marqueurs de scene.ts et sortir le panneau facultatif de l’encart d’escorte dans la 28 quand les cartes sans civil seront branchées. Les missions, les boss et la persistance intermissions de la 33 ne sont pas inclus dans cet exercice.

Etat.bonus est facultatif. Enregistrer ensemble le compteur initial des victimes, les sites réalisés, le premier intervenant, la ronde, le reçu verse, le bilan et les statistiques de l’équipe. Ne pas réinitialiser à la reprise. suiviBonus est une lecture seule. La démo utilise horde-defis-v1 en stockage local si disponible, séparé de la 49 et de la partie normale. La fin supprime cette sauvegarde. Réconcilier la 47, la 48 et la 44 bis avant l’intégration commune.

## Vérifications

Avec tsx, les suites horde-defis, horde-escorte, horde-interieurs, horde-multides, horde-evenements et horde-engagement dans tests/ passent. TypeScript strict sur regles.ts. Les huit variantes autorisent la victoire sans gain. Les huit gains ont été testés avec sérialisation. Vérifications de changement de porteur, délai, bruit, ordre et cases bloquées. Chromium WebGL sur ordinateur pour le chargement. Vue avec scène simulée pour le rechargement avant et après B, le changement de défi et une victoire sans détour. Pas de test tactile physique.
