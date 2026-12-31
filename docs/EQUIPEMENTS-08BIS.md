# Les Éteints · Équipements exclusifs 167 à 178

Les douze illustrations fournies sont rattachées à leur héros par EXCLUSIFS dans utils/horde/eteints.ts. Le catalogue /horde/images#exclusifs ouvre les images en grand. Dans la fiche de héros, les deux boutons changent la vignette tenue. Les objets communs restent séparés. Les règles de fouille, la sauvegarde et le changement en main dans le jeu 3D restent à intégrer avec les tâches 04 et 08.

Sur le NAS, les originaux numérotés sont dans Blender-Horde/design/les-eteints/08-bis-images/originaux. Depuis la racine du dépôt, sur un poste équipé d’ImageMagick 7.1, lancer

```sh
bash outils/horde/images/equipements-08bis.sh ../Blender-Horde/design/les-eteints/08-bis-images/originaux
```

Armes de face détourées en 720 px de haut, accessoires carrés en 640 px, miniatures en 160 px. Conserver les profils des originaux pour les modèles. Pour le simulateur autonome, depuis 08-bis-elements avec Three.js installé, compiler atelier06.js avec rolldown atelier06.js -p browser -f iife -m -o res06.js puis lancer node catalogue.cjs suivi du chemin absolu de la racine du dépôt. Les illustrations détaillées restent distinctes des modèles 3D de démonstration.
