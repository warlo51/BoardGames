# Horde · Tiago | journal de reprise du 31/12/2026

Lire la dernière étape avant de continuer. Compléter ce fichier après chaque étape avec les fichiers, contrôles et la suite. Aucune mise en production sans validation. Branche horde, base d45a141. Voir aussi HORDE.md et les 5 références privées de Blender-Horde/references/ sur le NAS.

## 1. Inventaire

Tiago existe déjà sous public/horde/3d/tiago.glb (514 804 octets). Maillage unique, 3 textures WebP, animation procédurale dans utils/horde/modeles.ts. Garder les os, les axes des mains, la pelle et le silence. Cible : barbe et boucles noires, chemise ivoire, tablier violet fariné. L’atelier Windows ne prend que des primitives statiques. Conserver le GLB original, travailler sur une variante séparée. Suite : inspecter les pièces et préparer le portrait puis la variante animée.
## 2. Portrait et vignette

Deux WebP vérifiés par SHA-256, tiago-fournil.webp (600 × 900) et tiago-fournil-visage.webp (168 × 168) dans public/horde/img/heros. utils/horde/images.ts utilise ces noms pour Tiago seul. Portrait tiré de la planche heros.webp. Sources précédentes conservées. Suite : variante du GLB, puis vérifier les poses et les cadrages.

## 3. Repérage et référence animée

11 546 sommets, 8 087 triangles, 23 os. Plages de sommets identifiées par composantes dans Blender-Horde/validation-tiago/inspect.mjs. Référence rendue hors NAS dans Blender à partir des poses Three.js du jeu. Le modèle d’origine est très sombre de face. Suite : éclaircir la chemise, différencier le tablier, conserver les poids et les axes.

## 4. Variante du modèle

Fait par Claude le 31/12/2026, sur `horde` et `claude/project-thread-b9zn3q` (même historique).

- Nouveau script `outils/horde/tiago_fournil.py` (copie travaillée de `tiago.py`, conservé). Il écrit `public/horde/3d/tiago-fournil.glb`. Carrure élargie autour des os sans déplacer d'articulation, chemise ivoire à manches roulées, tablier violet fariné, nœud et boutons de laiton, torchon rayé, boucles et barbe fournies, pelle claire plus grande.
- Fabrication dans le cloud avec bpy. Ni le PC ni le NAS n'ont calculé : l'atelier Windows ne prend que des formes statiques.
- Contrôle : 23 os, mêmes noms, écart nul sur les matrices et les positions, axes des mains identiques. 8 395 triangles (8 087 avant), environ 500 Ko (515 avant).
- `utils/horde/modeles.ts` : la table `FICHIER` charge `tiago-fournil`. Retour en arrière : retirer cette ligne et la fonction `portrait` de `images.ts`. `tiago.glb` reste en place.
- Cause du modèle « très sombre de face » (étape 3) : ce n'était pas la lumière. Les faces du tablier et du bandeau étaient à l'envers, donc la cuisson prenait leur intérieur, noir ou vide. Corrigé par `dehors()` et `devant()`. `vetements.py` reprend aussi les points manqués par la cuisson sur le point voisin. Les autres héros ont sans doute le même défaut par endroits : à regarder quand on les refera.

## 5. Poses et plateau

- Vérifiés dans le jeu : repos, marche, frappe (armé et coup), touche, fouille, dos. Pelle bien en main, chemise sans déchirure bras levé. Animations inchangées. Vue du plateau sur téléphone (390 × 844) : Tiago se distingue nettement des autres.
- Limite connue, déjà présente avant : un genou peut traverser le tablier dans les poses très fléchies.
- Petit reflet gris sur la pommette droite, visible seulement de tout près.
- Pas testé : fluidité sur un vrai téléphone.

Suite : aperçu Vercel à faire valider par Maxime, puis mise en production seulement après son accord. Ensuite, décider si les cinq autres héros suivent la même direction.

## 6. Fabrication sur le PC

À la demande de Maxime, les personnages passent désormais par la file du PC (`Blender-Horde/README.md`, « Personnages articulés »). Essai réel `tiago-pc-01` le 31/12/2026 : même modèle, os identiques, 73 s. Le fichier du jeu n'a pas été remplacé, les deux sont équivalents.

## 7. Mise en ligne

Validé par Maxime le 31/12/2026 à 11 h 39 (« c'est ok »), poussé sur `main`. Version précédente : `c399192`. Suite à décider avec lui : les cinq autres héros dans le même style, fabriqués sur le PC.

## 8. Changement de cap : figurines dessinées

Demande de Maxime le 31/12/2026 à 11 h 49 : les modèles et le site ne respectaient pas ses maquettes. Il veut un style dessiné, des personnages sur socle, jambes fixes, et seul le haut du corps animé.

- `utils/horde/miniature.ts` : le style. Texture ramenée à des aplats, trait d'encre là où la couleur change, lumière en trois valeurs, coque noire autour de la silhouette, socle pavé à liseré coloré (rouge pour les zombies). S'applique aux douze personnages (genre `perso` de `matieres.ts`).
- `modeles.ts` : la marche a disparu. Bassin et jambes gardent la pose de repos pendant tous les gestes. Tête agrandie de 10 %. Os et poids inchangés.
- `scene.ts` : `deplacer` soulève la figurine et la repose de case en case ; à terre, elle bascule avec son socle.
- Tiago : pelle retournée, tête du côté du pouce, portée haute à deux mains ; geste `ABAT`. Visage dessiné par `outils/horde/visages/dessine.py` (`<nom>-encre.webp`, six héros), à la place de la photo.
- Contrôles : règles (`tests/horde.test.ts`), `nuxt build`, repos sur trois côtés, frappe, touche, signe, déplacement, héros à terre, plateau sur téléphone. En rendu logiciel, donc fluidité sur un vrai téléphone non mesurée.
- Les cinq autres héros ont suivi le même jour : `nadia_bus.py`, `marcel_petanque.py`, `ines_reseau.py`, `soline_braise.py`, `anselme_mousse.py`, outils communs dans `bd.py`. Mêmes os que les anciens, 8 000 à 9 000 triangles, 460 à 700 Ko. Table `FICHIER` de `modeles.ts`.
- `base.py` : l'ombre des creux ne regarde plus que la pièce elle-même et teinte au lieu de noircir. Avant, une cape ou un manteau noircissait tout ce qu'il couvrait.
- Point faible : la chevelure de Soline, à reprendre avec une planche de face, profil et dos si Maxime en fournit une.

Suite : validation des six héros, fabrication de la série sur le PC (relancer `Activer-Personnages-PC.cmd`), zombies, puis accueil, choix d'équipe et écran de jeu.

## 9. Diagnostic du 31/12, départ cd8dc7c sur horde

La capture n'est pas une comparaison entre deux moteurs. Blender-Horde/fabrication-personnage.py exécute un script local choisi par nom, avec des teintes optionnelles. Aucun prompt ni image de référence dans cette étape. Le test PC de l'étape 6 n'a pas remplacé le GLB. Dans outils/horde/tiago_fournil.py, carrure() conserve chaque articulation, élargit de 6 à 7 % le torse en X et épaissit les bras. La planche montre un buste bien plus massif. La main libre semble décollée du manche sur la capture de face. À contrôler avec les poses. Dans utils/horde/miniature.ts le lissage, les paliers de couleur et de lumière et le contour interne à 88 % aplatissent la gouache. Distinguer silhouette, pose et rendu avant de refaire un modèle. Suite : accueil, équipe, HUD et essai de rendu. Aucun calcul Blender sur le NAS.

## 10. Illustrations

Nouveau fond sans interface public/horde/img/saint-loup.webp, six portraits et six vignettes dans heros/*-bd*.webp, produits d’après les planches privées accueil, équipe et héros. Les anciennes images restent disponibles. Suite : intégrer les écrans et tester les cadrages.

## 11. Référence de jouabilité précisée par Maxime

Demeo × Dungeons & Dragons: Battlemarked est la référence de jouabilité depuis la conception. Favoriser la lecture tactique sur table, la sélection des figurines, les coûts et la prévision des attaques. Visuels originaux de Saint-Loup selon les cinq planches. Ne pas changer les règles pendant cette passe visuelle.

## 12. Essai Three.js

Même GLB tiago-fournil (491 424 octets) chargé dans Chromium avec les matériaux et poses du jeu, caméra fixe, deux lumières de contrôle. Main gauche hors du manche au repos confirmée de profil puis rapprochée dans modeles.ts (bg, ag). Carrure X/Z à 1,24 pour Tiago, 1,15 pour Marcel et 1,07 pour les autres héros. miniature.ts réduit les traits intérieurs, conserve plus de texture et adoucit les transitions. scene.ts passe les cases de déplacement au turquoise. Aucun GLB modifié. La frappe reste à une main, le buste élargi ne remplace pas une sculpture de référence. Suite : interface.

## 13. Interface intégrée

pages/horde/index.vue et saint-loup.css séparent le menu et l’équipe. Accueil accessible même après échec WebGL, vitesse des zombies, règles, sauvegarde, 2 à 4 héros, noms, dons, difficultés. Plaques laiton, actions, tour et phase sur grand écran, vignettes et habillage des jets. utils/horde/images.ts pointe vers les nouvelles illustrations. Test Chromium logiciel avec Vue/Vite isolé à 1280 × 768 et 390 × 844. Retour au menu, remplacement de Nadia par Marcel, saisie du nom Max, Nuit noire, lancement et composition sauvegardée contrôlés. Seul le GLB de Tiago était présent dans ce test local, les autres utilisaient les figurines de secours. Recadrage mobile ajusté après contrôle. Suite : build Nuxt en preview, tests des règles, validation.

## 14. Comparaison des six héros

Rendus isolés WebGL des six GLB du dépôt. Cinq héros partageaient la même orientation de buste et de tête via GARDE. Variations de regards, appuis, perche d’Inès et bras des mages dans modeles.ts, contrôlées de face. Limite de sculpture visible sur les cheveux de Soline, les volumes de Marcel et les vêtements. Le premier build Vercel a réussi. Nouvelle preview requise après ces poses et la correction de portée CSS pour la carte de progression.

## 15. Preview à valider

https://board-games-du7vf7hzx-warlo51s-projects.vercel.app/horde — accès Vercel du projet, redirection pour les visiteurs anonymes. Build Nuxt réussi, vercel curl /horde 200, titre et nouveau fond confirmés. tests/horde.test.ts OK avec Node 24 hors NAS. Second test Chromium logiciel, douze GLB et matieres.jpg présents, équipe, difficulté, entrée sur le plateau, quitter et reprendre OK. Pas de test sur téléphone physique ni de partie complète manuelle. Les illustrations de butin, le décor 3D et la chorégraphie des combats restent ceux du jeu. Le modèle de Tiago n’a pas été refabriqué. Suite : attendre validation explicite de Maxime avant main. Pour la sculpture, commencer par les épaules de Tiago, puis veste et ventre de Marcel, cheveux de Soline, comparaison face/profil/dos et plongée. Conserver les socles et les jambes fixes. Utiliser la file PC si régénération, jamais de Blender sur NAS.

## 16. Fiches partagées SL-01, proposition à valider

Constructeur repéré dans IllustrationLab-3d/3d, test-prompt3d.mjs OK (105 champs). Aucun déploiement d’IllustrationLab ici. Sur le NAS, Blender-Horde/design/SL-01 contient six héros et le zombie en JSON v1 réimportables et en Markdown. Vérification avec node Blender-Horde/design/figer.mjs SL-01 --verifier depuis la racine. Le script détecte les écarts de sources, références, fiches et prompts. Ne jamais écraser SL-01. Le socle et l’accessoire séparé servent au travail Blender. À l’export jeu, socle géré par Three.js, équipement pondéré, squelette conservé. La fiche décrit une cible, pas les mesures des anciens GLB.

## 17. Correction de référence et Tiago

SL-01 est obsolète. Le contrôle a détecté une modification des préréglages pendant le travail (socle de Nadia passé de 1,30 × 0,15 m à 0,97 × 0,12 m). SL-02 est la proposition à utiliser. Sept allers-retours JSON et 77 blocs vérifiés. Ne pas suivre automatiquement les préréglages les plus récents. Comparer les écarts avant de créer une version.

node outils/horde/tiago-sans-bandeau.mjs retire 220 triangles du dessin de Tiago en filtrant les indices de l’export connu. 8 175 triangles restent visibles. Contrôle du visage sous Three.js. Le script refuse un GLB source différent. Pour une nouvelle sculpture, supprimer la pièce bandeau dans Blender à la source. Retour possible via FICHIER dans modeles.ts.

## 18. SL-03 remplace SL-01 et SL-02

Nouveau changement des valeurs par défaut et du texte produit dans IllustrationLab-3d. SL-03 fige désormais aussi le générateur et le schéma (moteur/), au lieu de dépendre de la version en chantier. Depuis Blender-Horde/design/SL-03, exécuter node verifier.mjs puis sha256sum -c sources.sha256. Les sept JSON redonnent exactement les sept Markdown. Budget explicite 12 000, 6,5 têtes, socle de contrôle exclu du GLB, A-pose, arme séparée. Le GLB de sculpture est intermédiaire et non articulé. Seul l’export ultérieur adapté aux os du jeu peut remplacer une figurine. Ne pas utiliser figer.mjs pour vérifier SL-03. Statut proposé.

## 19. Caméra de duel

scene.ts calcule une vue de combat indépendante de la caméra tactique. Centre entre attaquant et cible, Y 0,78, direction latérale la plus proche avec composante verticale 0,83, distance minimale 4,3 ajustée à la portée et au format. Entrée 0,74 s pendant le jet, retour 0,38 s. Le geste du joueur annule le plan. index.vue ajoute le choix Duel ou Plateau fixe aux deux menus, clé horde-camera. Préférence système de réduction des mouvements respectée par défaut. Suite : dés et validation de scène.

## 20. Lecture du combat

index.vue et saint-loup.css affichent arme, seuils et nombre de dés avant l’attaque en conservant les probabilités. Les cubes CSS montrent les valeurs de R.frapper sans relancer les dés. Animation de 650 ms, décalage 45 ms par dé, désactivée en mouvement réduit. Le gain affiché est le delta réel d’XP du héros actif après résolution. Contrôle en vue mobile 390 × 844 avec Tiago contre un traînard blessé, graine 42, dés 2 et 4, 5 dégâts calculés, +1 XP. Aucun changement dans les règles.

## 21. Livraison SL-03 à valider

https://board-games-e13z9cm9k-warlo51s-projects.vercel.app/horde — build réussi. Accès authentifié 200 pour /horde et le GLB de Tiago, empreinte identique à la variante testée. Voir SAINT-LOUP.md et SL-03.sha256 (36 contrôles). Test Node 24 des règles réussi. Chromium logiciel, scénario de contrôle Tiago (9,8), Inès (10,9), traînard (9,9) avec plaie 3, Nuit noire, graine 42. Le jet 2 et 4 laisse 2 actions et donne 1 XP. Vue rapprochée rendue et réglage fixe enregistré. En rendu logiciel, le test ralenti image par image a dépassé 40 s. Contrôle terminé en ne rendant que les images utiles. La fenêtre de niveau doit être fermée avant d’ouvrir le menu en utilisation normale. Pas de mesure de fluidité sur téléphone, pas de test de tous les angles, occultations possibles. Aucun lancement PC, aucune nouvelle sculpture complète ni publication de l’onglet IllustrationLab. Prochaine étape après retour de Maxime : comparer les volumes et contrôler les obstacles de caméra avant de décliner une sculpture sur les six héros.

## 22. Audit des fichiers Windows avant SL-04

Dernier reçu installation-personnages.json à 10 h 34 UTC. 13 modèles, dont tiago-fournil. Cinq variantes de héros et bd.py sont absents du reçu. base.py, personnages.py, vetements.py et tiago_fournil.py ont changé depuis. Le statut personnages=true du PC ne prouve pas la version. Le canal PC accepte seulement des identifiants locaux et teintes. Ne pas exécuter des scripts reçus dans la file. Suite : variante Python versionnée, test d’installation et vérification des empreintes.

## 23. Correctif de l’atelier SL-04

Recette tiago_sl04.py, enveloppes communes volumes_sl04.py et option saint_loup dans tiago_fournil.py. Les anciennes commandes restent compatibles. L’installateur Windows teste tiago-sl04 (23 os, 6 000 à 12 000 triangles, empreinte du script) avant échange local. Quatre vues dont profil. Le reçu inventorie désormais scripts et visages. Le diagnostic de commander.mjs refuse une commande tiago-sl04 sur installation obsolète. Ancienne configuration NAS conservée dans Blender-Horde/sauvegarde-sl03. Contrôles de syntaxe Python et Node OK. Installation demandée à Maxime. Ne jamais déduire le succès d’après le seul état en ligne.

## 24. Cinq recettes ignorées par l’ancien installateur

Le filtre cherchait rendu( en début de ligne. Les cinq variantes BD utilisaient un appel sur la ligne de if __name__ == '__main__'. catalogue.mjs accepte les deux formes et contrôle la concordance du nom avec le fichier. node test-catalogue.mjs valide 19 recettes, six héros actuels, exclusion des utilitaires et les teintes de Tiago SL-04. Après succès, publication atomique de personnages-3d.json sur le NAS. IllustrationLab/modeles3d.mjs relit le catalogue à la consultation et à la création. Test node test-modeles3d.mjs OK. Un redémarrage du conteneur est nécessaire pour charger le nouveau code serveur.

## 25. Étude SL-04 en preview, sans publication

https://board-games-my2l0yrgf-warlo51s-projects.vercel.app/horde — HTML et GLB vérifiés en HTTP 200 via Vercel, empreinte du GLB identique. Dans BoardGames-horde, python outils/horde/apercu_sl04.py avec NumPy reconstruit l’étude à partir de la topologie SL-03. Elle reprend la déformation de volumes_sl04.py sur les sommets existants, normales adaptées et pelle mesurée 1,50 × 0,32 m. Échelle transversale du jeu ramenée de 1,24 à 1,14. Rendus Three.js face, trois quarts, profil, dos et frappe contrôlés. Les règles passent sous Node 24. Le GLB de prévisualisation est une étude, distincte de la nouvelle cuisson Blender du PC. Ne pas remplacer le GLB sans comparer les deux. Vérifier docs/SL-04.sha256 (41 fichiers) et, depuis Blender-Horde, design/SL-04/atelier.sha256.

Dernier reçu consulté encore ancien. Suite : installation Windows, vérification de node commander.mjs (installation.pret doit valoir true et les 19 recettes doivent être dans installation-personnages.json), revue de apercu-essai-personnages.png, redémarrage du conteneur IllustrationLab pour la nouvelle lecture du catalogue. Vérifier le GLB réellement fabriqué avant validation de la série. Ne pas pousser main sans accord.

## 26. Installation Windows confirmée

Maxime a installé et redémarré. Reçu du 31/12/2026 à 14 h 43 (Paris), SL-04, aucun écart de scripts ou visages. Les 8 empreintes de l’atelier sont conformes. 19 recettes et 19 entrées correspondantes dans le catalogue dont tiago-sl04. Test Windows 37 s, 9 028 triangles, quatre vues contrôlées. La pelle déborde sur certains cadrages de contrôle. Fabrication demandée via commander.mjs, identifiant tiago-sl04-pc-01.

## 27. Fabrication réelle terminée et intégrée sur horde

IllustrationLab/data/blender/resultats/tiago-sl04-pc-01/ contient modele.blend, modele.glb, aperçu et rapport. Temps dans la file active 97,6 s. Blender 5.3.1, 9 028 triangles, 523 944 octets. L’empreinte de la recette correspond à tiago_sl04.py. GLB copié à l’identique dans public/horde/3d/tiago-sl04-pc.glb et chargé par FICHIER. node tests/tiago-sl04.mjs confirme la compatibilité des 23 os, des matrices, des axes et paumes. Deux zéros de translation différaient uniquement par leur signe. Contrôle Three.js face, trois quarts, profil, dos, plongée et frappe. Variante d’étude toujours disponible pour comparaison.

## 28. Prévisualisation SL-04 PC à valider

https://board-games-kzjubwlg9-warlo51s-projects.vercel.app/horde — accès Vercel du projet. Build réussi, HTML et GLB servis en 200, fichier déployé identique octet par octet à celui du PC. docs/SL-04-PC.sha256 vérifie 43 fichiers. Scénario mobile simulé de l’étape 21 rejoué avec le GLB PC et capture du duel, 2 actions restantes, +1 XP, caméra fixe enregistrée. Pas de mesure de performance sur téléphone réel. Seul Tiago est remplacé. En attente de validation de Maxime avant publication et déclinaison sur les autres héros. Prochaine sculpture proposée pour Marcel.

## 29. Marcel SL-05 · lancement

Base 500f4b0. Partir de la fiche SL-03/marcel.json. Le PC déclare SL-04 à jour et propose marcel-petanque. Teintes de travail sauvegardées dans Blender-Horde/design/SL-05/marcel.json. Demande marcel-sl05-01. Ancien modèle contrôlé de face, profil, trois quarts, dos, plongée et lancer. Silhouette trop longiligne, moustache peu visible. Suite : appliquer une passe de sculpture reproductible au GLB du PC. Ne pas modifier le poste pour ce traitement.

## 30. Export PC de Marcel

Blender 5.3.1, 7 817 triangles, 23 os, GLB de 471 184 octets. Script marcel_petanque.py vérifié par empreinte. Garder IllustrationLab/data/blender/resultats/marcel-sl05-01/ sur le NAS avec le .blend et le GLB source. La numérotation des sommets a changé depuis l’export antérieur. Les opérations suivantes sont liées à ce fichier exact.

## 31. Finition de Marcel et intégration

À la racine de BoardGames-horde avec Python et NumPy 2, reproduire la finition avec

```sh
python outils/horde/finition/marcel.py ../IllustrationLab/data/blender/resultats/marcel-sl05-01/modele.glb public/horde/3d/marcel-sl05.glb
node tests/marcel-sl05.mjs
node tests/tiago-sl04.mjs
```

Le script vérifie le SHA-256 source, élargit la taille et arrondit le ventre avec le polo, les bandes et la sangle. Il déplace la sacoche, accentue la casquette et fait tomber les ailes de la moustache. Normales recalculées par transformation inverse transposée. Ce traitement intervient après Blender. Le .blend et la génération manuelle brute ne contiennent donc pas la finition. Ne pas réutiliser ces indices sur un autre export. Seul le chemin de Marcel change dans modeles.ts. Ancien fichier conservé. Tests des deux personnages réussis, y compris les axes, paumes et matrices.

## 32. Contrôle du jeu et prévisualisation

[Version à valider](https://board-games-6grl9668i-warlo51s-projects.vercel.app/horde). Accès Vercel authentifié. HTTP 200 pour /horde et le GLB de Marcel, identique octet par octet à celui du dépôt. Les 47 empreintes de docs/SL-05.sha256 sont vérifiées.

Comparaison Three.js avant/après en six vues, puis test local sous Chromium 390 × 844 avec rendu logiciel. Partie nuit, graine 42, Marcel et Inès, traînard blessé en (9,10), plaie 3. Lancer à deux cases, seuil 4+, 5 dégâts, élimination, 2 actions restantes et 1 XP. Caméra fixe sélectionnée et mémorisée. Tests de règles passés avec Node 24. Aucun relevé de performance sur téléphone physique. Valider le volume du ventre, la moustache et la lecture en plongée avant de décliner le style. Pas de publication en production.

## 33. Validation de Maxime le 31 décembre 2026

Maxime a validé ensemble Tiago SL-04 PC et Marcel SL-05 dans la prévisualisation de l’étape 32. Référence visuelle 4f0bd33, 47 empreintes dans docs/SL-05.sha256. Utiliser les GLB terminés pour les comparaisons. La recette brute de Marcel requiert encore la finition de l’étape 31. Conserver les réglages de caméra et d’encrage. Pour les autres héros, comparer les six vues et une attaque sur plateau avec ces références avant de demander une nouvelle validation. Nadia est proposée pour la prochaine étude.
