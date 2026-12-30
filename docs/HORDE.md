# Horde : reprise du projet

Jeu de zombies coopératif en 3D, dans l'app BoardGames (Nuxt 3). Page `/horde`, en ligne sur https://board-games-tau.vercel.app/horde.
Version 2 publiée le 30/12/2026 sous le nom « Rue des Blêmes ». Renommé « Horde » et remis en ligne le même jour, à la demande de l'utilisateur ; l'ancienne adresse `/blemes` renvoie vers `/horde`.

## Règles de travail

- Jeu **original** : ne rien reprendre de Zombicide, de Demeo ni d'une autre œuvre (nom, héros, cartes, textes, tableaux de valeurs, visuels), même modifié. Depuis le 30/12/2026, l'utilisateur veut qu'on s'inspire des mécaniques de combat de Zombicide (armes à statistiques, jet pour toucher) ; valeurs, textes et critiques sont propres à Horde.
- Avant tout push sur `main` : aperçu Vercel (`npx vercel deploy --yes`, sans `--prod`), lien envoyé à l'utilisateur, attendre sa validation. Un push sur `main` met en ligne.
- Travailler dans une branche. Dépôt public `warlo51/BoardGames` : aucun secret, ni `.vercel/`, ni `.env`.
- Aucune dépense (API payante) sans accord. Écrire en français.
- Après une mise en ligne, corriger `ETAT_PROJETS.md` à la racine du dossier projets du NAS.

## Le jeu

De nos jours, quartier Saint-Loup, panne de courant. De 2 à 4 héros sur un même écran, téléphone ou ordinateur. But : trouver 3 fusibles, les poser dans le transformateur, puis monter tous ensemble dans le dernier bus avant la limite de tours.

- **Actions** : 3 par héros et par tour (4 à partir de 8 de cran), sans aucun dé en début de tour, à la demande de l'utilisateur (30/12/2026, principe de Zombicide). Avancer de 3 cases, attaquer, fouiller, rallumer, relever, poser : 1 action. Fouiller : une fois par tour et sans zombie au contact. S'éloigner d'un zombie au contact : 1 action de plus par zombie non sonné. Coup d'éclat : 2 actions, une fois par tour. Objets gratuits. Une ancienne sauvegarde à dés est convertie par `mettreAJour`.
- **Dés** : seulement pour attaquer, et pour tirer les vagues.
- **Attaque** : une action, puis les dés de l'arme. Chaque dé qui atteint « Toucher » inflige les dégâts, un dé critique (6, parfois 5) inflige les dégâts critiques, aucun dé réussi est un échec. Les blessures s'additionnent (`plaie`). Magie, coups d'éclat et bouteille de gaz ne ratent jamais.
- **Viser** : un premier appui sur un zombie montre les chances exactes de toucher, de critique et d'éliminer ; un second appui ou « Attaquer » lance les dés.
- **Lumière** : un zombie éclairé perd 2 de résistance (sauf le Vigile), et la magie des zombies est bloquée.
- **Héros** : Nadia, Marcel, Inès, Tiago, Soline (feu, braises), Anselme (ombres). Chacun a un don, un coup d'éclat, et un talent parmi deux à 5 de cran.
- **Zombies** : Traînard, Cavaleur, Vigile, Souffleur, Murmurante (maudit, appelle un Traînard), Passeur (surgit du noir).
- **Armes au hasard** : base (dés, toucher, dégâts, critique, portée) × état (solide : +1 dégât ; d'exception : +1 dégât, +2 critique, touche plus facilement) × particularité éventuelle. Tables `ARMES` et `MAINS` (arme de départ de chaque héros).
- **Maisons dans le noir** : à la demande de l'utilisateur (30/12/2026), l'intérieur d'une boutique est caché (caisses, zombies, armes au sol) jusqu'à ce qu'un héros y entre ; il est alors révélé à tous pour la partie (`vus`, `cache`, `visible`, fait `revele`). On s'arrête sur le seuil d'une maison inconnue. Un zombie caché ne se vise pas, sauf au contact.
- **Entrées** : à la demande de l'utilisateur (30/12/2026), les zombies n'apparaissent que sur les cases de `BOUCHES`, hachurées en rouge avec un panneau : les cinq du départ, les vagues et l'appel de la Murmurante. Entrée pleine : ils attendent le tour suivant. Le Passeur se déplace toujours par magie, mais entre par une entrée.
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
| `utils/horde/images.ts` | Adresses et préchargement des illustrations. |
| `components/Horde/` | Dé, statistiques d'arme, fiche de héros et règles du jeu. |
| `tests/horde.test.ts` | Règles et mesure de difficulté : `node tests/horde.test.ts` (Node 22.18 ou plus, environ 30 secondes sur 4 cœurs). |

Dans `figurines.ts`, une couleur qui commence par `!` rend la pièce lumineuse. En développement, `window.horde` donne accès à l'état et à la scène.

Taux de victoire simulés avec 4 héros (bon joueur / joueur maladroit) : Petite nuit 100 / 73 %, Nuit noire 97 / 30 %, Nuit blanche 72 / 4 %.

## Direction artistique

Retour de l'utilisateur sur la V1 : « ça fait trop enfant ». Donc : sombre, adulte, proportions réalistes, jamais mignon.

- Nuit de pluie froide, bleu nuit et noir, une seule lumière chaude ambre. Matières usées, flaques, débris, un peu de sang séché, pas de gore.
- Couleurs : nuit `#0b0d0f`, bleu `#15273a`, ambre `#d98a34`, rouge rare `#a3261c`, os `#ddd6c6`. Feu `#ff8a30`, ombres `#8fd08a`, magie des zombies `#7fd4e6` et `#b48cff`.
- Titres en Saira Extra Condensed.

## Images

Les 48 illustrations générées par l'utilisateur sont dans `public/horde/img/` (1,6 Mo en tout, WebP). Prompt maître et liste numérotée : https://claude.ai/artifact/PFjkWQXjewoHfMBL7FqUmk. Originaux (26 Mo) chez l'utilisateur, dans `Téléchargements/Horde`, numérotés comme la liste.

| Numéros | Fichiers | Où |
| --- | --- | --- |
| 01, 02 | `accueil` (téléphone), `accueil-large` (à partir de 900 px) | Fond de l'accueil |
| 03-08 | `heros/<id>`, `<id>-visage` | Choix d'équipe, onglets, fiche du héros, talent, fin |
| 09-14 | `zombies/<sorte>`, `<sorte>-visage` | Règles, message quand on touche un zombie |
| 15-20 | `vagues/<nom>` | Annonce de vague, règles |
| 21-28 | `armes/<id>`, `<id>-mini` | Arme trouvée, boutons, règles, fiche |
| 29-34 | `objets/<id>`, `<id>-mini` | Objet trouvé, boutons, fiche |
| 35-46 | `pouvoirs/<héros ou sort>`, `-mini` | Boutons, carte montrée au lancement, règles, fiche |
| 47, 48 | `victoire`, `defaite` | Écrans de fin |

Les 02, 14, 17 et 46 ont été refaites le 30/12/2026 ; l'utilisateur garde la 48 telle quelle (corps et sang). Le Passeur a un haut-de-forme sur la 14, encore un chapeau pointu sur la 18.

Adresses dans `utils/horde/images.ts`. Tailles : fiches 600 px de large, cartes 560, vagues 1280, `-visage` 168, `-mini` 128 (recadrés serrés, un peu éclaircis). En cours de partie, les grandes images se chargent une par une en arrière-plan. Cache d'un jour : pour remplacer une image tout de suite, changer son nom. Le plateau et les figurines restent en 3D ; la ville n'est plus dessinée derrière l'accueil.

La fiche d'un héros (`components/Horde/Fiche.vue`) s'ouvre en touchant son onglet quand il est déjà choisi.

## Suite

1. Retour sur un vrai téléphone (fluidité) : testé seulement en simulation jusqu'ici.
2. Idées évoquées, pas décidées : partie sur plusieurs téléphones (relais `utils/salon.ts`), autres missions et quartiers.
