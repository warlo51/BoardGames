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
