# Personnages de Horde sur le PC

Copie de référence des fichiers posés dans `Blender-Horde/` sur le NAS. Après une modification ici, les recopier là-bas.

- **Installer ou mettre à jour** (sur le PC, compte habituel) : `Activer-Personnages-PC.cmd`. Il installe les bibliothèques, l'anatomie et les scripts de `outils/horde`, fabrique Tiago pour essai, puis met en place. En cas d'échec, rien n'est changé. La première fois, redémarrer Windows puis le conteneur IllustrationLab.
- **Demander un personnage** (depuis `Blender-Horde` sur le NAS) : écrire `{"personnage":"tiago-fournil"}` dans un fichier, puis `node commander.mjs tiago-pc-01 fichier.json`. Suivre avec `node commander.mjs tiago-pc-01`.
- **Variante de couleurs, sans rien réinstaller** : `{"personnage":"tiago-fournil","teintes":{"tablier":["1f5a4a","2f7a64"]}}`. Les noms sont ceux des `matiere('...')` du script, avec deux teintes sans dièse.
- **Nouveau personnage** : écrire `outils/horde/<nom>.py`, qui finit par `rendu('<nom>', ...)`, le déposer dans `BoardGames-horde/outils/horde`, puis relancer une fois `Activer-Personnages-PC.cmd`. Rien à redémarrer.
- **Résultats** : `IllustrationLab/data/blender/resultats/<identifiant>/` (modele.glb prêt pour le jeu, modele.blend, apercu.png, rapport.json). Rien n'est publié tout seul.

Le PC n'exécute que les scripts installés par ce fichier. Une demande ne transporte jamais de code. Python 3.13 (Blender 5.3) : après un changement de version de Blender, remplacer scipy et pillow dans `Blender-Horde/paquets/` et mettre à jour `sommes.txt`.
