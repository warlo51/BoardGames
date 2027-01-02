# Horde, films des coups critiques

Quand Fournaud achève un Mouché d'un coup critique, pelle en main, un film plein écran et muet de 5,8 s remplace l'attaque en 3D. Les règles, les dégâts et l'expérience ne changent pas.

- `utils/horde/essai-mission/films.ts` : liste des films, condition, réglage. Pour un autre duel : ajouter une ligne et ses deux fichiers dans `public/horde/films/`.
- `components/Horde/FilmCritique.vue` : lecteur. Bouton « Passer », clic ou Échap. S'il ne démarre pas en 1,5 s, l'attaque en 3D se joue.
- `scene.ts` : `surFilm` est appelé après les dés, dans le fait `jet`.
- Menu de la partie, « Films des critiques » : une fois par partie (par défaut), toujours, jamais. Gardé sur l'appareil (`horde-films`). Rien en mode Rapide ; « jamais » par défaut si l'appareil demande moins d'animations. En ligne, chacun garde son réglage.
- `/horde/duel` : page d'essai, avec ou sans le film (`duel.ts` cherche une graine qui donne le coup).

Images faites par Maxime, animées sur son PC avec Wan 2.2 (`IllustrationLab-wan22` sur le NAS), montées par `outils/horde/duel/monter.mjs`. Source en 848 x 480, agrandie en 1280 x 720. Son mis de côté à sa demande le 02/01/2027.

Test : `npx tsx tests/horde-films.test.ts`.
