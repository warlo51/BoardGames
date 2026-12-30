# Horde : reprise du projet

Jeu de zombies coopératif en 3D, dans l'app BoardGames (Nuxt 3). Page `/horde`, en ligne sur https://board-games-tau.vercel.app/horde.
Version 2 publiée le 30/12/2026 sous le nom « Rue des Blêmes ». Renommé « Horde » et remis en ligne le même jour, à la demande de l'utilisateur ; l'ancienne adresse `/blemes` renvoie vers `/horde`.

## Règles de travail

- Jeu **original** : ne rien reprendre de Zombicide, de Demeo ni d'une autre œuvre (nom, héros, cartes, règles, visuels), même modifié.
- Avant tout push sur `main` : aperçu Vercel (`npx vercel deploy --yes`, sans `--prod`), lien envoyé à l'utilisateur, attendre sa validation. Un push sur `main` met en ligne.
- Travailler dans une branche. Dépôt public `warlo51/BoardGames` : aucun secret, ni `.vercel/`, ni `.env`.
- Aucune dépense (API payante) sans accord. Écrire en français.
- Après une mise en ligne, corriger `ETAT_PROJETS.md` à la racine du dossier projets du NAS.

## Le jeu

De nos jours, quartier Saint-Loup, panne de courant. De 2 à 4 héros sur un même écran, téléphone ou ordinateur. But : trouver 3 fusibles, les poser dans le transformateur, puis monter tous ensemble dans le dernier bus avant la limite de tours.

- **Dés** : chaque héros lance les siens. Un dé sert à avancer, frapper (atteindre la résistance du zombie, dés additionnables), fouiller (3+), rallumer un lampadaire (4+).
- **Lumière** : un zombie éclairé perd 2 de résistance (sauf le Vigile), et la magie des zombies est bloquée.
- **Héros** : Nadia, Marcel, Inès, Tiago, Soline (feu, braises), Anselme (ombres). Chacun a un don, un coup d'éclat payé par un double, et un talent parmi deux à 5 de cran. À 12 de cran : un dé de plus.
- **Zombies** : Traînard, Cavaleur, Vigile, Souffleur, Murmurante (maudit, relève), Passeur (surgit du noir).
- **Armes au hasard** : base × état (rouillé, solide, d'exception) × particularité éventuelle.
- **Vagues** : tous les 3 tours, 2 dés plus un bonus qui monte avec la nuit. Silence, Procession, Débandade, Messe noire, Cordon, Grande extinction.
- **Difficultés** : Petite nuit, Nuit noire, Nuit blanche.

## Le code

| Fichier | Rôle |
| --- | --- |
| `utils/horde/regles.ts` | Toutes les règles et les textes, sans affichage. État = objet JSON, hasard à graine. Chaque action renvoie une liste de « faits » à animer. |
| `utils/horde/scene.ts` | Rendu Three.js : caméra, lumière par case, appuis, animations. |
| `utils/horde/figurines.ts`, `decor.ts` | Figurines et ville modelées en code, aucun fichier 3D. |
| `utils/horde/sons.ts` | Sons fabriqués en Web Audio. |
| `pages/horde/index.vue` | Interface (accueil, partie, fin). Sauvegarde : `horde-partie`, `horde-equipe` dans le localStorage (les anciennes clés `blemes-*` sont reprises). |
| `components/Horde/` | Dé et règles du jeu. |
| `tests/horde.test.ts` | Règles et mesure de difficulté : `node tests/horde.test.ts` (Node 24, environ 2 minutes). |

Dans `figurines.ts`, une couleur qui commence par `!` rend la pièce lumineuse. En développement, `window.horde` donne accès à l'état et à la scène.

Taux de victoire simulés avec 4 héros (bon joueur / joueur maladroit) : Petite nuit 100 / 82 %, Nuit noire 96 / 30 %, Nuit blanche 79 / 11 %.

## Direction artistique

Retour de l'utilisateur sur la V1 : « ça fait trop enfant ». Donc : sombre, adulte, proportions réalistes, jamais mignon.

- Nuit de pluie froide, bleu nuit et noir, une seule lumière chaude ambre. Matières usées, flaques, débris, un peu de sang séché, pas de gore.
- Couleurs : nuit `#0b0d0f`, bleu `#15273a`, ambre `#d98a34`, rouge rare `#a3261c`, os `#ddd6c6`. Feu `#ff8a30`, ombres `#8fd08a`, magie des zombies `#7fd4e6` et `#b48cff`.
- Titres en Saira Extra Condensed.

## Images en cours

L'utilisateur génère 48 images avec une autre IA. Prompt maître et liste numérotée : https://claude.ai/artifact/PFjkWQXjewoHfMBL7FqUmk

01-02 accueil et référence de style, 03-08 héros, 09-14 zombies, 15-20 vagues, 21-28 armes, 29-34 objets, 35-46 pouvoirs et sorts, 47-48 fins.

Le jeu n'a encore **aucun emplacement** pour elles. À leur arrivée : recadrer, convertir en WebP léger dans `public/horde/`, les placer dans l'accueil, les fiches, les cartes, les bannières de vague et les écrans de fin, puis faire un aperçu. Le plateau reste en 3D.

## Suite

1. Retour sur un vrai téléphone (fluidité) : testé seulement en simulation jusqu'ici.
2. Intégrer les images.
3. Idées évoquées, pas décidées : partie sur plusieurs téléphones (relais `utils/salon.ts`), autres missions et quartiers.
