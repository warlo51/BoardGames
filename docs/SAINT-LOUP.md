# Horde · Saint-Loup · SL-05 validé

Lire les étapes 29 à 32 du journal REPRISE-TIAGO.md. Vérifier `sha256sum -c docs/SL-05.sha256`. [Prévisualisation](https://board-games-6grl9668i-warlo51s-projects.vercel.app/horde) avec Marcel SL-05 et Tiago SL-04 PC. Sélectionner Marcel et contrôler son profil, sa moustache et son lancer. La finition est appliquée au GLB après Blender. Maxime a validé les deux figurines le 31 décembre 2026, voir étape 33.

## Historique SL-04 PC

Lire les étapes 26 à 28 en priorité. Installation Windows confirmée. Pour reprendre la version fabriquée sur le PC, utiliser docs/SL-04-PC.sha256 puis node tests/tiago-sl04.mjs. Les manifestes SL-04 et SL-03 correspondent aux états antérieurs. Recette tiago-sl04, modèle utilisé tiago-sl04-pc.glb. Statut en attente de validation de Maxime.

## Étude SL-04 précédente

Lire les étapes 22 à 25 de REPRISE-TIAGO.md. Le style et les fiches restent ceux de SL-03. Pour la preview de Tiago utiliser docs/SL-04.sha256, recette tiago-sl04, largeur 1,14, taille 0,75. La variante tiago-fournil reste historique et conserve son bandeau. La section suivante décrit la base SL-03 sur le commit 95c2960.

## Référence SL-03

Proposition en attente d’accord de Maxime. Dernière production connue sur main 2cfad70. Ne pas déduire une validation à partir d’un rendu ou d’une capture. SL-01 et SL-02 sont archivés.

## Reprendre exactement

1. Lire docs/REPRISE-TIAGO.md à partir de l’étape 16 dans BoardGames-horde. Consulter le dernier commit indiqué dans ETAT_PROJETS.md à la racine du NAS. Comparer les réglages au fichier docs/SL-03.sha256 avec `sha256sum -c docs/SL-03.sha256` dans le dépôt. Ces empreintes couvrent le code, la caméra, le rendu et les assets utilisés.
2. Sur le NAS, ouvrir Blender-Horde/design/SL-03 et lancer `node verifier.mjs` puis `sha256sum -c sources.sha256`. Le moteur archivé sert à reproduire le texte sans suivre les changements d’IllustrationLab. En cas d’écart, conserver le dernier état validé et consigner ce qui a changé.
3. Dans le constructeur de prompt 3D d’IllustrationLab, importer le JSON du personnage au lieu de recharger un préréglage évolutif. Le Markdown du même nom fait foi pour cette version. Comparer le texte obtenu et joindre les images indiquées. Le JSON contient leurs noms, pas leurs pixels. Sur le NAS, planches dans Blender-Horde/references et portraits dans BoardGames-horde/public/horde/img/heros. Dans le ZIP, utiliser images/.
4. Les planches héros et équipe déterminent les silhouettes et les costumes. Le portrait détermine les traits. Le texte explicite prime, notamment Tiago sans bandeau. Les images accueil, plateau et combat déterminent l’ambiance. Aucune ne fournit un profil ou dos orthographique. Signaler les choix nécessaires. Battlemarked est la référence de jouabilité. Garder les créations de Saint-Loup et le jeu silencieux.

## Deux livrables distincts

La sculpture vise 6,5 têtes, A-pose, plafond de 12 000 triangles, socle pavé amovible et outil séparé. Conserver le .blend. Le premier GLB sans rig ni socle est un intermédiaire. Ne pas le substituer directement au jeu. Les mesures des fiches sont des cibles de travail.

L’intégration exige le squelette compatible, les poids, les axes de prise, l’outil lié à la main et un seul maillage animé avec ses textures. Le jeu ajoute le socle (rayon de base 0,36 et hauteur 0,085) et les effets. Jambes fixes. Largeur X/Z des anciens héros ajustée dans modeles.ts, Tiago ×1,24, Marcel ×1,15, autres ×1,07. Tête ×1,10. Ne pas cumuler mécaniquement ces corrections avec une nouvelle sculpture. Aucun prompt ne modifie les scripts Windows déjà installés. Calcul Blender via la file PC uniquement. Le constructeur génère du texte, il ne remplace pas l’étape de fabrication.

## Contrôle et validation

Comparer face, profil, dos, trois quarts et plongée sur le plateau à 390 × 844 et 1280 × 768. Tester frappe, prise de l’outil, étendue des socles, cases et lisibilité des dés. Couleurs principales bleu pétrole #101923, ivoire #FAEBCD, laiton #BC9053, jaune #FFBC37, déplacement #56E3DA. Caméra Duel pendant le jet, 0,74 s à l’aller, 0,38 s au retour. Option Plateau fixe et préférence de mouvement réduit.

À chaque étape, inscrire fichiers, valeurs, résultats, limites et prochaine action dans le journal. Après accord explicite, enregistrer la date, le périmètre, le commit et la preview acceptés. Pour la suite créer une nouvelle version sans réécrire celle approuvée.