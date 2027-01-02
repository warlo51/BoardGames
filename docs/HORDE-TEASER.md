# Horde, teaser de l'écran titre

Demandé par Maxime le 02/01/2027. Ses illustrations 123 à 138, recadrées en 16:9 et animées sur son PC avec Wan 2.2 (`IllustrationLab-wan22` sur le NAS, demandes `06-teaser-*`), plus le coup de Fournaud du film de critique.

- `components/Horde/Teaser.vue` : boucle muette derrière l'écran titre (`teaser-fond.mp4`, sans texte, 26 s) et lecture en plein écran avec les textes (`teaser.mp4`, 28 s), bouton « Voir le teaser ». Pas de boucle si l'appareil demande moins d'animations ou économise ses données : la galerie des héros reste.
- Montage : `horde/teaser/plans.py` dans les fichiers du projet Claude. Source en 848 x 480 à 16 images/s, portée à 1280 x 720 et 32 images/s.
