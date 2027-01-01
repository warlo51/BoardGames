# Horde en ligne

Demandé le 01/01/2027. Le solo et le jeu à plusieurs sur un même écran ne changent pas ; « Jouer en ligne » s'ajoute à l'accueil.

## Ce que voit le joueur

- L'hôte crée un salon : un code, un lien `/horde#CODE`, un QR code. Jusqu'à six joueurs, de deux à quatre héros en tout, et pas plus par joueur que les places divisées par les présents (`utils/horde/partage.ts`) : 4 seul, 2 à deux, 2 à trois avec une place gardée pour chacun, 1 à quatre. Quand quelqu'un arrive, les héros en trop sont rendus.
- « Voir sa fiche » ouvre la fiche complète d'un héros, en ligne et en solo (`FicheHeros.vue`, conseils dans `essai-mission/profils.ts`).
- Partie libre, ou campagne de l'hôte (nouvelle, mission au choix, ou mission en cours). Seule la sauvegarde de l'hôte avance. Celles des invités ne sont jamais touchées.
- Les règles ne changent pas : un seul héros agit à la fois. Chacun sélectionne et vise de son côté ; le premier geste prend la main jusqu'à la fin du tour de ce héros.
- Recharger la page ramène dans la partie, hôte compris. Un joueur absent : l'hôte confie ses héros à quelqu'un (Menu, Joueurs), ou un autre les reprend. Hôte absent : la partie attend son retour.

## Comment ça marche

| Fichier | Rôle |
|---|---|
| `utils/horde/essai-mission/ordres.ts` | Chaque geste écrit comme une donnée (`['attaque', 12]`), et `arbitre`, qui le joue sur une copie ou le refuse. |
| `utils/horde/ligne.ts` | Le salon : présence, héros, numéros de coup, retards, sauvegardes. Ni règle ni 3D. |
| `components/Horde/Salon.vue`, `Joueurs.vue` | L'écran du salon, et qui joue quoi pendant la partie. |
| `pages/horde/index.vue`, « en ligne » | File des coups à animer, `anime`, `saute`, `lance`. |
| `utils/salon.ts` | Le transport, commun aux autres jeux : deux relais MQTT publics, messages chiffrés avec le code. |

- L'hôte fait foi. Il envoie l'état complet d'après et les faits à animer, compressés (environ 2 Ko sur un petit plateau). Un message perdu se rattrape donc au suivant, ou sur demande (`etat?`).
- Le hasard est dans l'état : seul l'hôte lance les dés.
- **Nouveau geste** : l'ajouter dans `GESTES`, et appeler `agir(['nom', …])`. Ne jamais passer une fonction à `agir`.
- **État ou gestes modifiés** : augmenter `VERSION` dans `ligne.ts`. Deux versions différentes ne jouent pas ensemble.

## Tests

`npx tsx tests/horde-ligne.test.ts` : mêmes gestes en local et chez l'hôte, mêmes états. Le parcours à deux navigateurs (salon, tours, rechargements, page cachée, coupure, fin de mission, seconde partie) a été joué avec un relais local, pas avec les relais publics.
