# Cartes à usage unique

Demandées le 01/01/2027 (images 301 à 324, cadre 325). Données : `utils/horde/essai-mission/uniques.ts`. Règles : `ciblesUnique` et `unique` dans `regles.ts`. Mise en scène : `uniques3d.ts`. Carte : `components/Horde/CarteUnique.vue`. Modèles : `public/horde/3d/decor/unique-*.glb` (lot 7, PC de l'utilisateur).

- Une carte par cachette (`REGLES.uniques`, en %), tirée avec un hasard séparé : les graines existantes donnent le même plateau. Communes en double dans le paquet, rares en un exemplaire.
- Trois cartes au plus par héros (`POCHE`), à part du sac. On peut les donner à un voisin. Elles passent d'une mission à l'autre.
- Une action, sauf les cartes « gratuites ». Les dégâts ignorent l'armure, comptent la résistance à l'élément, ne touchent jamais un héros ni un civil.
- Robot, 60 parties par réglage, avec et sans les cartes : écarts de victoires dans le bruit de mesure, il en joue environ une par partie.

| Carte | Coût | Portée | Effet |
|---|---|---|---|
| Grenade de braise | 1 action | 4 | 3 dégâts de feu sur une case et ses voisines, sans compter l’armure. Fait fondre 1 de cire. |
| Ampoule de crue | 1 action | 4 | 2 dégâts d’eau sur une case et ses voisines, sans compter l’armure, puis repousse d’une case. |
| Bourrasque en bouteille | 1 action | soi | Repousse de 2 cases tous les Éteints à 2 cases du héros. |
| Graine de roc | 1 action | 4 | 4 dégâts de terre à un Éteint, sans compter l’armure. Il ne peut pas bouger à son prochain geste. |
| Clous de toiture | 1 action | 3 | Piège une case libre : 3 dégâts au premier Éteint qui y entre. Le piège reste en place. |
| Pétard de foire | 1 action | 5 | Un Éteint ne fait plus rien jusqu’à la fin de la ronde. Sans effet sur un chef. Le bruit attire les autres vers lui. |
| Tisane de tilleul | 1 action | 1 | Rend 6 cœurs, à soi ou à un voisin. |
| Pansement de toile | gratuite | 1 | Rend 2 cœurs, soigne une fêlure, la cire et l’aveuglement, à soi ou à un voisin. |
| Étincelle de cœur | 1 action | 3 | Relève un héros à terre à 3 cases au plus, avec 5 cœurs. |
| Pain d’épices partagé | 1 action | soi | Rend 2 cœurs au héros et à tous ceux qui sont à 3 cases au plus. |
| Craie de veilleur | 1 action | 2 | Aucun Éteint n’entre sur la case tracée, jusqu’à la fin de la ronde suivante. |
| Parapluie de fer | gratuite | soi | Annule le prochain coup reçu par ce héros. |
| Flacon de brume | 1 action | soi | Aucun Éteint ne peut viser ce héros jusqu’à son prochain tour. |
| Ressorts de galoche | 1 action | 6 | Saute jusqu’à 6 cases, même par-dessus un mur ou un Éteint. |
| Café de nuit | gratuite | soi | Donne une action de plus ce tour. |
| Sifflet de rappel | gratuite | toute distance | Échange sa place avec un autre héros debout, à toute distance. |
| Passe-partout | gratuite | soi | Fouille une cachette voisine sans dépenser d’action. |
| Fusée de détresse | 1 action | 10 | Éclaire 3 cases autour d’un point jusqu’à la fin de la ronde suivante, et lève le voile noir tout autour. |
| Mèche éternelle | 1 action | toute distance | Rallume une lampe déjà découverte, même cassée, à toute distance. |
| Éponge à suie | 1 action | soi | Retire 2 de suie à la ville. |
| Plume muette | gratuite | soi | Le héros ne fait aucun bruit ce tour, même celui déjà fait. |
| Sablier fêlé | 1 action | soi | Retarde d’une ronde la vague annoncée. |
| Fragment d’aube (rare) | 1 action | soi | 6 dégâts de lumière à tous les Éteints en vue à 2 cases, sans compter l’armure. |
| Cloche de minuit (rare) | 1 action | soi | Les Éteints à 4 cases au plus ne font plus rien jusqu’à la fin de la ronde. Sans effet sur un chef. |
