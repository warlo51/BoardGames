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
