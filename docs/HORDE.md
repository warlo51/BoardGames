# Horde : reprise du projet

**Commencer par [SAINT-LOUP.md](SAINT-LOUP.md) et la fin de [REPRISE-TIAGO.md](REPRISE-TIAGO.md).** SL-05 associe Marcel retravaillé après export à Tiago SL-04 PC. Voir les étapes 29 à 33, version validée le 31 décembre 2026. Les notes anciennes restent historiques.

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

- **Actions** : 3 par héros et par tour (4 au niveau 7), sans aucun dé en début de tour, à la demande de l'utilisateur (30/12/2026, principe de Zombicide). Avancer de 3 cases, attaquer, fouiller, rallumer, relever, poser : 1 action. Fouiller : une fois par tour et sans zombie au contact. S'éloigner d'un zombie au contact : 1 action de plus par zombie non sonné. Compétence : 1 action. Coup d'éclat : 2 actions, une fois par tour. Objets gratuits. Une ancienne sauvegarde à dés est convertie par `mettreAJour`.
- **Dés** : seulement pour attaquer, et pour tirer les vagues.
- **Attaque** : une action, puis les dés de l'arme. Chaque dé qui atteint « Toucher » inflige les dégâts, un dé critique (6, parfois 5) inflige les dégâts critiques, aucun dé réussi est un échec. Les blessures s'additionnent (`plaie`). Magie, coups d'éclat et bouteille de gaz ne ratent jamais.
- **Viser** : un premier appui sur un zombie montre les chances exactes de toucher, de critique et d'éliminer ; un second appui ou « Attaquer » lance les dés.
- **Lumière** : un zombie éclairé subit 2 dégâts de plus par coup (sauf le Vigile) et perd une case de mouvement, et la magie des zombies est bloquée.
- **Héros** : Nadia, Marcel, Inès, Tiago, Soline (feu, braises), Anselme (ombres). Au départ, chacun n'a que son arme et son don ; le reste se débloque par niveaux.
- **Expérience et niveaux** (demande de l'utilisateur, 31/12/2026) : seuls les zombies éliminés donnent de l'expérience (1 à 3 selon la sorte, champ `xp` de `ZOMBIES`), à celui qui achève ; les amis qui avaient blessé le zombie (`par`) gagnent 1. Seuils : `PALIERS` (1, 3, 4, 6, 8, 10). Niveaux 2, 4, 6 : une compétence ; 3 : un talent parmi deux ; 5 : le coup d'éclat ; 7 : une 4e action. `gain(id, niveau)` et `suivant(h)` décrivent ces étapes pour l'interface.
- **Compétences** : trois par héros, dans `SORTS` (l'ordre du tableau est l'ordre de déblocage). Les mages paient en braises ou en ombres (`cout`) et commencent à en gagner au niveau 2 ; les autres attendent quelques tours (`repos`, décompté dans `debutTour`). Elles ne ratent jamais. Effets des non-mages : `metier()`. Animations : fait `skill` dans `scene.ts`.
- **Anciennes sauvegardes** : `mettreAJour` change le « cran » en expérience.
- **Pas de son** : musique et bruitages retirés à la demande de l'utilisateur (31/12/2026). Ne pas en remettre sans lui demander.
- **Zombies** : Traînard, Cavaleur, Vigile, Souffleur, Murmurante (maudit, appelle un Traînard), Passeur (surgit du noir).
- **Caractéristiques des zombies** (demande de l'utilisateur, 31/12/2026), dans `ZOMBIES` : vie, résistance (`dur`, retirée de chaque coup, 1 dégât au minimum), mouvement (`pas`), puissance (`mal`, `critique` sur un 6), dé pour toucher, malus éventuel. `tient(e, b)` donne les dégâts à porter en un coup pour éliminer.
- **Attaque d'un zombie** : un dé contre `toucher`. S'il touche et inflige des dégâts, un second dé contre `malus.de` décide du malus. Le Traînard n'en a pas. La malédiction de la Murmurante passe aussi par ce dé.
- **Malus** (`MALUS`, champ `maux` du héros), effacés au début du tour des zombies suivant : étourdissement (une action de moins), entrave (2 cases de moins), saignement (un cœur perdu en fin de tour sauf soin, ne met jamais à terre), effroi (1 de plus pour toucher).
- **Sélection d'un ennemi** : toucher un zombie, même hors de portée, montre ses caractéristiques dans une bulle accrochée à lui (`accrocher()` dans `index.vue`, à la demande de l'utilisateur) et sa zone (`zoneDe`) en rouge. Si la bulle ne tient nulle part, la vue glisse une fois (`glisser` dans `scene.ts`). On peut changer de héros sans la fermer. Toucher la figurine d'un héros ouvre la même bulle pour lui (31/12/2026) ; la barre du bas choisit sans l'ouvrir. Le toucher encore attaque s'il est à portée.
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
| `utils/horde/figurines.ts`, `decor.ts` | Figurines de secours (si un modèle 3D ne se charge pas) et ville modelées en code. |
| `utils/horde/modeles.ts`, `matieres.ts` | Personnages 3D articulés, matières et lumière. |
| `utils/horde/effets.ts` | Effets : flammes, fumée, éclairs, impacts, magie, brume. |
| `pages/horde/index.vue` | Interface (accueil, partie, fin). Sauvegarde : `horde-partie`, `horde-equipe` dans le localStorage (les anciennes clés `blemes-*` sont reprises). |
| `utils/horde/images.ts` | Adresses et préchargement des illustrations. |
| `components/Horde/` | Dé, statistiques d'arme, fiche de héros et règles du jeu. |
| `tests/horde.test.ts` | Règles et mesure de difficulté : `node tests/horde.test.ts` (Node 22.18 ou plus, environ 30 secondes sur 4 cœurs). |

Dans `figurines.ts`, une couleur qui commence par `!` rend la pièce lumineuse. En développement, `window.horde` donne accès à l'état et à la scène.

Taux de victoire simulés avec 4 héros (bon joueur / joueur maladroit) : Petite nuit 99 / 62 %, Nuit noire 89 / 21 %, Nuit blanche 59 / 4 %. En fin de partie, les héros sont en moyenne au niveau 4 ou 5. Pour compenser les débuts sans pouvoir, le `flux` de zombies a été baissé d'environ 20 %.

## Direction artistique en production

Retour de l'utilisateur sur la V1 : « ça fait trop enfant ». Donc : sombre, adulte, proportions réalistes, jamais mignon.

- Nuit de pluie froide, bleu nuit et noir, une seule lumière chaude ambre. Matières usées, flaques, débris, un peu de sang séché, pas de gore.
- Couleurs : nuit `#0b0d0f`, bleu `#15273a`, ambre `#d98a34`, rouge rare `#a3261c`, os `#ddd6c6`. Feu `#ff8a30`, ombres `#8fd08a`, magie des zombies `#7fd4e6` et `#b48cff`.
- Titres en Saira Extra Condensed.

## Nouvelle direction artistique du 31 décembre 2026

Pour Tiago, suivre [le journal de reprise](REPRISE-TIAGO.md) et le compléter à chaque étape.

Première passe en prévisualisation, étapes 9 à 15 du journal. Référence de jouabilité précisée par Maxime le 31/12/2026, Demeo × Dungeons & Dragons: Battlemarked. Les références visuelles restent les créations originales de Saint-Loup. Sur le NAS, lire `Blender-Horde/README.md` et ouvrir les cinq WebP de `Blender-Horde/references/` depuis la racine Projets Dev. Ce sont des maquettes. Les règles, les valeurs, les sauvegardes et les actions viennent du jeu actuel. Conserver le mode silencieux demandé par Maxime.

**Saint-Loup sous la pluie.** BD franco-belge adulte, gouache et ombres à l’encre, figurines de collection peintes sur des socles pavés à liseré coloré. Garde-robe de quartier, outils du quotidien et magie. Lisibilité en plongée avant le détail des visages. Bleu pétrole #101923, lune #426486, réverbères #FFB454, texte ivoire #F2E8D5. Plaques émaillées sombres, coins coupés, filet laiton, titres condensés, boutons jaune signal, anciens tickets de bus comme motif discret. Réserver le turquoise aux déplacements et au focus, le rouge au danger. Associer formes et symboles aux couleurs.

| Référence | Ce qu’il faut traduire dans le jeu |
| --- | --- |
| heros.webp | Comparer chaque portrait à la silhouette de sa figurine à l’échelle réelle du plateau. |
| accueil.webp | Nadia et Inès face au bus dans la pluie. Menu à gauche. Garder la reprise de partie, les règles et un accueil utilisable si WebGL échoue. |
| equipe.webp | Six grandes cartes, sélection cochée distincte du focus, don de la carte consultée, difficulté et lancement. Préserver 2 à 4 héros, noms des joueurs et accès tactile aux détails. |
| plateau.webp | Diorama, commerces en coupe, reflets contenus, lumière ambre localisée. Objectif, phase et départ en haut. Portrait, PV, niveau, XP, actions, équipiers et fin du tour en bas. Garder la vague, les coûts, l’inventaire et les pouvoirs accessibles. Conserver le brouillard des maisons. Adapter à un petit écran. |
| combat.webp | Reprendre les figurines et les dés du jeu. Avant le jet, garder les probabilités. Distinguer échec, touche et critique. Gros plan bref pour les moments forts, évitable. Afficher dégâts et XP sans bloquer chaque attaque. |

| Héros | Silhouette et accessoire |
| --- | --- |
| Nadia | Casquette, parka bordeaux, foulard moutarde au vent, clé en croix. Mobilité. |
| Marcel | Silhouette ramassée, moustache blanche, béret, veste brique et boule acier. Tir. |
| Inès | Casque jaune à lampe frontale, veste turquoise, gants et perche isolante. Soutien. |
| Tiago | Carrure large, barbe et boucles noires, manches ivoire retroussées, tablier violet fariné et pelle à four. Mêlée. |
| Soline | Cheveux roux, cape orange, canne et flamme dans la main. Feu. |
| Anselme | Grand chapeau, manteau vert mousse, pelle et lueur spectrale. Ombres. |

**Figurines (31/12/2026).** Style dessiné sur socle, jambes fixes, haut du corps animé : voir `utils/horde/miniature.ts` et la section 8 du journal. Cela remplace la consigne de garder la marche.

**Reprise.** Commencer par une variante isolée de Tiago quand Maxime le demandera. Les douze GLB animés existent déjà. Préserver le squelette, les noms d’os, les points lumineux, les poses, l’échelle et le chargement actuel. Tester le portrait et le pion ensemble, la marche, la frappe et une foule sur mobile. Les réverbères de test restent hors production. Prévisualisation et validation avant publication.

## Images

Les 48 illustrations générées par l'utilisateur sont dans `public/horde/img/` (1,6 Mo en tout, WebP). Prompt maître et liste numérotée : https://claude.ai/artifact/PFjkWQXjewoHfMBL7FqUmk. Originaux (26 Mo) chez l'utilisateur, dans `Téléchargements/Horde`, numérotés comme la liste.

| Numéros | Fichiers | Où |
| --- | --- | --- |
| 01, 02 | `accueil` (téléphone), `accueil-large` (à partir de 900 px) | Fond de l'accueil |
| 03-08 | `heros/<id>`, `<id>-visage` | Choix d'équipe, portraits, fiche du héros, talent, fin |
| 09-14 | `zombies/<sorte>`, `<sorte>-visage` | Règles, message quand on touche un zombie |
| 15-20 | `vagues/<nom>` | Annonce de vague, règles |
| 21-28 | `armes/<id>`, `<id>-mini` | Arme trouvée, boutons, règles, fiche |
| 29-34 | `objets/<id>`, `<id>-mini` | Objet trouvé, boutons, fiche |
| 35-46 | `pouvoirs/<héros ou sort>`, `-mini` | Boutons, carte montrée au lancement, règles, fiche |
| 47, 48 | `victoire`, `defaite` | Écrans de fin |

Les 02, 14, 17 et 46 ont été refaites le 30/12/2026 ; l'utilisateur garde la 48 telle quelle (corps et sang). Le Passeur a un haut-de-forme sur la 14, encore un chapeau pointu sur la 18.

Adresses dans `utils/horde/images.ts`. Tailles : fiches 600 px de large, cartes 560, vagues 1280, `-visage` 168, `-mini` 128 (recadrés serrés, un peu éclaircis). En cours de partie, les grandes images se chargent une par une en arrière-plan. Cache d'un jour : pour remplacer une image tout de suite, changer son nom. Le plateau et les figurines restent en 3D ; la ville n'est plus dessinée derrière l'accueil.

Les 12 compétences des héros sans magie n'ont pas encore d'illustration : `utils/horde/icones.ts` contient leurs dessins au trait, affichés par `components/Horde/Pouvoir.vue`. Pour en illustrer une : ajouter `pouvoirs/<id>.webp` et `-mini`, puis retirer son dessin.
La fiche d'un héros (`components/Horde/Fiche.vue`) s'ouvre en touchant son portrait quand il est déjà choisi.

## Rendu 3D

Retour de l'utilisateur : « les graphismes sont atroces ». Les douze personnages, la rue et les effets ont été refaits, validés et mis en ligne le 31/12/2026.

- **Personnages** : `public/horde/3d/<nom>.glb` (300 à 650 Ko, 5 Mo en tout, 5 000 à 8 600 triangles, couleur en 1024, relief en 512). Fabriqués par `outils/horde/<nom>.py` avec Blender en module Python, gratuit et sans interface. Corps neutre de MakeHuman (domaine public, CC0) ; visages, vêtements (vraie simulation de tissu), accessoires et matières faits ici d'après les planches multi-vues de l'utilisateur, dont les visages sont projetés sur la peau. Outils communs : `personnages.py`, `vetements.py`, `base.py`. Après fabrication, lancer `allege.py` sur les `.glb`.
- **Refaire ou ajouter un personnage** : `python3 -m venv v && v/bin/pip install bpy pillow scipy`, puis `pip download --no-deps anny`, dézipper et lancer `MPFB=<dossier>/anny/data/mpfb2 v/bin/python outils/horde/nadia.py` (`--voir` pour un rendu de contrôle dans le dossier temporaire). Les visages recadrés des planches sont dans `outils/horde/visages/`. Sur le PC de l'utilisateur, passer par la file de l'atelier : voir `outils/horde/atelier/LISEZ-MOI.md`. Copier `nadia.py` ou `trainard.py` comme point de départ, puis déclarer le nom, l'échelle, les teintes et les gestes dans `utils/horde/modeles.ts`.
- **Tiago** : version « fournil » (`outils/horde/tiago_fournil.py`, `tiago-fournil.glb`), première figurine de la nouvelle direction artistique, validée et mise en ligne le 31/12/2026. L'ancien `tiago.glb` est conservé.
- **Animations** : calculées dans `modeles.ts` (repos, marche, frappe, touche, signe, fouille, chute). Une pose donne la direction de chaque membre, dans le repère du buste ; `pg` et `pd` orientent les mains, donc l'arme tenue. Les points lumineux portés (lampe, flammes, yeux) sont écrits dans le `.glb` par le script.
- **Effets** : dix textures de l'utilisateur, préparées par `outils/horde/effets.py` dans `public/horde/effets/` (512 pixels, 196 Ko en tout). Impact et étincelles sur les coups, cercle au sol pour la magie, flamme pour Soline et les feux, ombre pour Anselme, glace pour la Murmurante, éclair pour Inès et le courant, fumée et brume pour les explosions, les arrivées et le souffle.
- **Matières** : `utils/horde/matieres.ts` (relief, flaques et gouttes, reflets des lampadaires, brume basse). `Moule.sorte` choisit la matière d'un morceau de décor : 1 brique, 2 enduit, 3 bois, 4 zinc, 5 bitume, 6 dalle, 7 laque. Textures répétables : `outils/horde/textures.py`.
- Fluidité : à vérifier sur un vrai téléphone, surtout avec beaucoup de zombies.

## Suite

1. Retour sur un vrai téléphone (fluidité) : testé seulement en simulation jusqu'ici.
2. Idées évoquées, pas décidées : partie sur plusieurs téléphones (relais `utils/salon.ts`), autres missions et quartiers.
