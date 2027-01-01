# Les Éteints · 55 · Précalcul Cycles

01/01/2027 · Horde · Graphismes · df5622b0 · BoardGames-55 sur b7dda2c. Préférence de Maxime pour Figurines peintes et Feu de forge. La salle témoin de quatre mètres de côté est indépendante du plateau. Les sources de test reprennent les tons orange et bleu de la 54.2. Les intensités Cycles restent à calibrer en 56.

## Utilisation

Sur Windows, compte IllustrationLab habituel, file disponible et non suspendue, ouvrir Blender-Horde/Lancer-Forge55-PC.cmd depuis le partage Projets Dev. Garder la fenêtre jusqu’à « Termine ». Une seule commande pour l’installation, le test local, puis les deux demandes sur la file. Pas de redémarrage prévu. Aucun rendu sur le NAS et aucun changement des automatismes de prise ou des paramètres d’arrêt. Les conditions de veille de l’agent restent applicables.

Sur le NAS depuis BoardGames-55, lire l’état sans soumettre de travail avec
`node outils/horde/bake55/lot.mjs`.
Les résultats sont sous IllustrationLab/data/blender/resultats/forge55-{test,salle}-v1-N. L’indice N commence à 1. Chaque dossier contient modele.blend, modele.glb, apercu.png, rapport.json et, après le contrôle du lanceur, forge55-rgba.png. L’aperçu montre les îlots de lumière indirecte et non une vue de la salle.

Si la fenêtre se ferme, relancer le même fichier. Il reprend le suivi des demandes existantes et extrait les atlas manquants. Après une erreur, corriger la cause et relancer, seule l’étape échouée reçoit un nouvel identifiant (10 essais maximum, pas de boucle de soumission automatique). Un résultat marqué terminé mais endommagé bloque par sécurité. Inspecter le dossier et le rapport avant d’intervenir. Le premier essai local écrit forge55-erreur.log dans %LOCALAPPDATA%/IllustrationLab en cas d’échec Blender. Ensuite consulter blender-erreur.log de l’agent.

## Installation réversible

La version installée SL-04 doit correspondre à l’empreinte attendue. Une entrée locale dans personnages/fabrication-personnage.py intercepte exclusivement les deux noms de recettes fixes forge55-test et forge55-salle. La file accepte ces identifiants via le champ personnage existant. Les autres noms passent au moteur d’origine sauvegardé dans fabrication-personnage-avant55.py. Les deux identifiants sont ajoutés à la liste locale lue à chaque demande. Aucun chemin ou script n’est fourni par la demande. Les fichiers de service du NAS, le catalogue public et les scripts des héros restent inchangés.

Pour désactiver avec la file libre, exécuter `Lancer-Forge55-PC.cmd --retirer` depuis le dossier du lanceur sous Windows. Le programme rétablit l’entrée d’origine et retire les deux noms, conserve la sauvegarde et le calcul local inactif. Une réinstallation complète des personnages peut remplacer cette extension. Relancer le lanceur après vérification de la compatibilité. Le fichier lanceur.cmd est le modèle versionné à copier sous Blender-Horde/Lancer-Forge55-PC.cmd. Le chemin relatif suppose BoardGames-55 et Blender-Horde dans le même partage.

## Contrat pour la 56

- Petit essai 192² à 4 échantillons, puis 384² à 64. Priorité OptiX, CUDA puis CPU à quatre fils selon la détection. Vérifier le moteur réellement sélectionné dans rapport.json. Le calcul n’emploie que des surfaces fixes. Exclure les personnages, portes, parois destructibles et lampes mobiles des futurs précalculs.
- Neuf quadrilatères, 18 triangles, UV de matière TEXCOORD_0 et atlas indépendant TEXCOORD_1. Neuf cellules disjointes avec retrait de cinq pixels. Filtrage séparé par cellule. Bake DIFFUSE indirect seul sans albédo, AO séparée. Images sources dans le .blend. Réimportation du GLB avant acceptation.
- Dans Three.js charger le PNG RGBA sans conversion couleur, sans prémultiplication, flipY faux, canal 1. Décoder en linéaire par RGB × RGB × 4. Alpha = occlusion ambiante. Les mêmes octets sont intégrés dans le bufferView indiqué par json.extras.forge55 du GLB. Ne pas traiter l’alpha comme transparence. Comparer avec et sans AO dynamique et éviter de cumuler deux occlusions ou de doubler la lumière indirecte. Ne pas appliquer l’atlas à un autre maillage.
- Validation hors NAS, Blender 4.3.2 CPU avec les modules de file et d’agent copiés du NAS. Deux calculs réels, incident simulé sur la seconde demande, reprise, relance sans doublon et restauration testées. Salle à 64 échantillons sans saturation. Windows, Blender 5.3 et RTX 4070 à confirmer sur le PC fixe. Ni intégration en jeu ni déploiement.
- Test reproductible sur poste de calcul uniquement depuis bake55 avec Node 22.20 ou supérieur. Exécuter `node test.mjs <dossier-modules-IllustrationLab> <chemin-fabrication-personnage.py-original> <exécutable-Blender>`. Utilise une file temporaire indépendante.
