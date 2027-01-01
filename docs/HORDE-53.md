# Les Éteints · 53 · Laboratoire graphique

01/01/2027 · À valider par Maxime. DevHub, projet Horde · Graphismes (53–66), ticket 71f2cbde. Branche locale horde-graphismes-53 dans BoardGames-53, base horde-decor 8e16556. Claude peut poursuivre les règles dans son dossier. Ne pas écraser les évolutions de scene.ts et image.ts lors de la réunion des branches. Aucun changement de règles, du PC, d’IllustrationLab ou de production.

## Reproduire

Ouvrir /horde/laboratoire dans le projet Nuxt de cette branche ou Horde-53.html hors ligne sur ordinateur avec WebGL 2. La démo autonome embarque les ressources et utilise des URL blob. La page Nuxt utilise les chemins habituels. Cour du fournil, graine 53, Isaure, Fournaud, Grimaud et Aubeline sur 90, 92, 89 et 93. Six ennemis. Grande vague ajoute vingt ennemis pour tester la charge. Trois cadrages, glissement de la ligne, rotation et zoom. Aucun état de partie enregistré.

## Référence visuelle

A reprend les réglages de la base. La lumière directionnelle conserve sa carte d’ombres 4096 actualisée une image sur deux, l’environnement son intensité 0,55. Le traitement final combine occlusion de contact, halo ×0,26, courbe de type ACES avec exposition ×1,2, saturation ×0,93, ombres froides, vignette et gamma 1/2,2. B démarre sans occlusion de contact, halo, étalonnage ni vignette. Les ombres de la lune et la courbe ACES restent présentes. Copier A puis modifier une seule option pour juger les détails du cuir, les reflets métalliques, les pieds et la lumière des lanternes.

## Mesures

La vue divisée partage le tampon HDR. La mesure utilise successivement le cadre entier A, B, B, A avec caméra et temps de simulation verrouillés. Chaque phase prévoit 750 ms de chauffe puis environ 2,5 s de relevés, au moins deux intervalles. La résolution adaptative est suspendue dans le labo, ratio de rendu plafonné à 2. Un changement de cadrage, de taille ou le passage en arrière-plan invalide la mesure. La mission normale garde sa gestion de résolution.

Exporter le JSON. Les intervalles requestAnimationFrame en ms incluent les attentes du navigateur. Les i/s valent 1000 divisé par la moyenne. Le P95 prend le rang supérieur. Les compteurs de triangles et textures correspondent à une image ayant le maximum d’appels pour ce réglage. Le nombre de textures ne mesure pas la mémoire vidéo. Refaire trois fois par appareil à fenêtre identique, puis avec la grande vague. Joindre appareil et navigateur au JSON. Comparer les médianes de ces essais et vérifier la lisibilité à la distance de jeu.

## Contrôles et suite

- tests/horde-labo.test.ts via tsx et contrôle TypeScript strict de labo.ts réussis.
- Démo Vite testée dans Chromium avec WebGL logiciel. Chargement, interruption au redimensionnement, événement de masquage simulé, export JSON et passage à 30 figurines vérifiés. À 590 × 426, 10 figurines, pics de 209 appels en A et 206 en B. Les deux passes d’occlusion et celle du halo sont évitées en B. Quatre intervalles par côté seulement sur ce test logiciel, cadence inexploitable pour choisir un profil matériel.
- Restent la validation visuelle, les relevés sur appareils physiques et le test Nuxt après intégration. Pour la 54, garder A fixe et introduire les alternatives AgX et éclairage dans B. Vérifier la conversion de sortie unique. Conserver WebGL 2 pendant les comparaisons. Ne pas lancer le baking ni la migration WebGPU avec la 53.
