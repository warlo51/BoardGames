# Horde · 49 · La dernière traversée

01/01/2027 · d2be01f6 · branche locale horde-49 depuis horde-decor d213ef9 (46 et glisser-déposer inclus). Rien de publié. Ne pas écraser le travail parallèle sur la 47. Les branches 44 bis et 48 restent à réunir.

## Essai à reproduire

/horde/mission-essai#escorte ou Horde-49.html sur ordinateur. Cour, graine 49. Isaure en 88, Fournaud en 100, civil en 87. Objectif principal au refuge 95. Un pion 3D à capuche décliné par couleur. La croix verte repère l’arrivée.

- Lison sert d’initiation. Escorter, Vers le refuge (92), Atteindre le refuge (95). On peut aussi choisir les cases manuellement.
- Basile doit être soigné avant de partir, pour une action supplémentaire.
- Éloi est menacé en 101 par un Mouché voisin de sa case. Seul et sans protection, il tente une fuite vers une case sûre. Son cri de 2 bruits est transmis à la ronde suivante.
- Maëlle répare une arme usée au recrutement. Nora signale une cache non fouillée. Pour ces deux variantes un Mouché en 91 bloque le chemin direct. L’aide est à usage unique.
- Choix disponible dans Règles et autres civils et sur le bilan final. Recommencer remplace seulement l’exercice.

## Règles proposées

Une action pour recruter, soigner, changer d’escorte ou protéger depuis une case voisine sans mur. Le civil suit à un pas sur le chemin du héros, sans traverser un obstacle, le feu ou un autre pion. Le groupe ne saute pas par-dessus les alliés. Le mouvement ordinaire garde les coûts et jets de dégagement. La traversée d’une cheminée et la chute de l’escorte rompent le lien. Un voisin peut reprendre la mission.

Deux PV. Après le mouvement de la horde, un ou plusieurs ennemis adjacents infligent un seul dégât par ronde. Protéger annule cette menace pendant la ronde. Les ennemis gardent leur ciblage habituel sur les héros. Atteindre la sortie avec le civil juste derrière le sauve. Un héros seul sur la sortie ne suffit pas.

## Reprise Claude

Etat.escorte est facultatif. Pour les missions 30 à 32, définir départ, sortie praticable et objectif sur le plateau de la mission. La démonstration remplace la victoire des lampes par le sauvetage et la perte entraîne la défaite civil. Le mode bonus du moteur conserve les lampes et applique +2 suie à la perte une seule fois. La 33 devra conserver cet état en campagne. Pas encore de campagne branchée ni de groupe de plusieurs civils.

La page utilise la clé indépendante horde-escorte-v1 (état et secondes) si le stockage local est disponible. La fin supprime cette clé. Pour réunir les versions, appeler suitCivil aussi lors des segments hybrides de la 44 bis et arrêter le trajet après évacuation. Préserver la rupture du lien dans le gestionnaire commun de chute de la 48, revoir les tirs alliés pour les civils et la sélection de l’arme à réparer avec la 47. Aucun changement de ces branches effectué.

## Contrôles

Avec tsx, exécuter tests/horde-escorte.test.ts puis les suites horde-engagement, horde-evenements, horde-interieurs et horde-multides. Toutes passent. Le test d’escorte couvre le rechargement JSON, l’arrivée, le relais, la perte selon la mission, le feu, les obstacles, la protection, les cinq profils et le cri à la ronde suivante. TypeScript strict sur regles.ts. Chromium WebGL sur ordinateur pour le chargement du fichier autonome. Test Vue avec scène simulée pour le parcours complet, la reprise après rechargement et le soin. Pas de test tactile physique.
