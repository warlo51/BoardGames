# Les Éteints · 54 · Couleur et lumière

01/01/2027 · DevHub Horde · Graphismes, ebc0d86b. Travail isolé sur horde-graphismes-54, dossier BoardGames-54, base 5874d2c de la 53. Aucun déploiement. Reprendre cette branche pour la suite graphique, conserver les modifications parallèles de Claude lors de la fusion.

## Référence confirmée par Maxime

MacBook Pro M1 Pro, 2380 × 1560, ratio 2, prototype 53.1, Cour, graine 53. Caméra [7.017051,6.950096,13.522125], cible [6.648485,0,6.782638], champ 32°. Avec les quatre effets, 10 figurines à 102,46 i/s et P95 16,7 ms, puis 30 à 87,07 i/s et P95 17 ms. Sans les quatre effets, 113,99 puis 95,42 i/s. Objectif proposé de 60 i/s sur ce Mac. Ces relevés concernent la 53, sans combat animé. La cadence ne mesure pas directement le temps GPU. Pour la 54 comparer A et B dans le même export.

## Protocole reproductible

Ouvrir Horde-54.html extrait du ZIP ou /horde/laboratoire dans cette branche. A reste le rendu de la 53. B reprend les quatre effets activés, exposition 1,20, même lumière et même gamma, seule la courbe change. Regarder la lanterne et ses barres, le métal des armes, la couleur des socles, la lecture des silhouettes sur les pavés. Copier A réinitialise tous les paramètres B. Sans effets reprend le témoin B de la 53. Pour isoler la conversion de sortie, copier A puis cocher seulement sRGB. Pour isoler l’IBL, copier A et ne déplacer que le curseur des reflets.

La courbe ACES est l’approximation du jeu. AgX provient de tonemapping_pars_fragment de Three.js r188, exposition du renderer à 1. Le shader final applique une seule conversion, gamma 1/2,2 historique ou sRGBTransferOETF au choix. Ne pas ajouter de conversion automatique en aval. Les couleurs de lumière sont passées à THREE.Color.set. Même environnement PMREM, même lune et mêmes lampes.

| Profil | IBL | Ciel | Sol | Force | Face | Intensité |
|---|---:|---|---|---:|---|---:|
| Cour actuelle | 0,55 | #86a6bc | #3e2e22 | 1,05 | #ffe2c0 | 0,75 |
| Clair de lune | 0,38 | #819acc | #322b42 | 0,83 | #c1d9ff | 0,54 |
| Feu de forge | 0,72 | #93a1bc | #844121 | 0,95 | #ffad62 | 1,25 |
| Atelier · métal | 1,12 | #bfccda | #625049 | 1 | #fff1d9 | 0,94 |

Ces profils sont des essais. Aucune direction artistique validée. En vue divisée, si la lumière diffère, deux rendus HDR successifs partagent la caméra et la simulation. La découpe porte sur la sortie finale pour conserver l’occlusion et le halo. Mesurer avec le bouton ABBA qui utilise une seule vue à la fois. Export 54.1 avec ambiance, IBL personnalisée, courbe, transfert, exposition, effets et intervalles. Tester Grande vague et noter le profil préféré avant toute modification du rendu en jeu.

## Vérifications

Tests tsx 53 et 54, TypeScript strict de labo.ts et compilation Vite réussis. Fichier autonome chargé sous Chromium logiciel, contrôle de la vue divisée, des valeurs IBL des profils, de l’annulation par redimensionnement, de la grande vague et du JSON ABBA Feu de forge AgX sRGB à 0,72. Pics de 209 appels de chaque côté en mesure à 590 × 426. ZIP vérifié après décompression. Restent la validation M1 Pro et le contrôle Nuxt après réunion des branches.

## Révision 54.2 · quatre rendus

Retour de Maxime sur la 54.1 du 01/01/2027, AgX brut semble terne. Continuer dans BoardGames-54 sur la base 47c31ea. La version 54.2 remplace la sélection de courbe du labo par quatre styles B et conserve les ambiances. Le témoin A reste fixe. Ouvrir Horde-54-v2.html après extraction. Démarrage en vue divisée sur Figurines peintes. Copier A réinitialise tous les réglages. Cliquer sur un style conserve la lumière, l’exposition, le transfert et les effets choisis. Pour une comparaison à paramètres identiques, garder Cour actuelle et les réglages initiaux.

| Style B | Courbe | Saturation relative | Contraste | Gain |
|---|---|---:|---:|---:|
| ACES actuel | ACES du jeu | 1 | 1 | 1 |
| ACES amélioré | ACES du jeu | 1,18 | 1,09 | 1,035 |
| AgX corrigé | AgX | 1,58 | 1,22 | 1,12 |
| Figurines peintes | ACES du jeu | 1 | 1 | 1 |

Les corrections globales des styles amélioré et corrigé utilisent une courbe en S et limitent la saturation pour rester dans les couleurs affichables. Pour le style peint, preparePeinture dans scene.ts agit directement sur le matériau des corps. Saturation locale 1,28, ombres bleutées, lumière chaude, liseré directionnel (0,41 / 0,30 / 0,16). Les accessoires séparés, socles et décors gardent leur matériau. En vue divisée le style peint exige deux rendus pour isoler les halos. Mesurer via ABBA en plein cadre. Le JSON 54.2 contient profilB, essai.style et les réglages de lumière. L’identifiant peint renvoie au shader de cette révision. Maxime a choisi « Figurines peintes » avec « Feu de forge » pour les prochains essais (01/01/2027). Garder A comme témoin. En B sélectionner le style peint puis la lumière forge (IBL 0,72, ciel #93a1bc, sol #844121, force 0,95, face #ffad62, intensité 1,25). Conserver les autres réglages par défaut pour reproduire le test (ACES, exposition 1,20, quatre effets actifs, sRGB exacte décochée). Le ZIP 54.2 démarre encore sur Cour actuelle. Mesure M1 Pro avec 30 figurines et intégration en jeu en attente.

Vérifications 54.2 effectuées sous Chromium logiciel sur le fichier autonome. Quatre vues à cadrage fixe, 30 figurines et export JSON contrôlé séparément à horloge normale. Tests tsx, contrôle strict de labo.ts, compilation Vite et intégrité du ZIP validés. Tests Nuxt et M1 Pro à faire.
