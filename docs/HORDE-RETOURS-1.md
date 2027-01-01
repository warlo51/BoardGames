# Retours du 01/01/2027 (mission 1 à quatre héros, 10 minutes, trop simple)

- Expérience : elle tombe tout de suite, s'affiche sur la figurine et dans une barre sous le portrait. Comptée par dizaines (`PALIERS` 0, 100, 280, 540 ; un éclat tous les 150). Une mission perdue ne reprend plus rien, seul le sac revient en arrière. Anciennes sauvegardes converties à la lecture (`echelle: 2`) : même niveau, mêmes éclats.
- Lecture : une seule couleur pour se déplacer (turquoise), le coût s'écrit au bout du chemin survolé. Héros qui joue : nom, anneau et rai de lumière ; les socles des autres sont ternis.
- Mission 1 : quatre rondes à tenir au lieu de trois. À trois et quatre héros, la troisième lampe attire un Éteigneur, avec une Escarbille à quatre.
- Robot, Nuit, victoires à 2 / 3 / 4 héros : 67 / 92 / 94 % avant, 65 / 72 / 68 % après ; rondes à quatre : 4,8 avant, 7,1 après. Veilleuse : environ 95 %.
- Barre d'état du centre supprimée, fiche du héros en bas à droite, à déplier (support 161).
- Plateau presque sans texte : des symboles, le nom au survol, et « Noms sur le plateau » dans le menu pour les remettre. L'intention d'un ennemi = épée, dégâts, portrait du héros visé.
- Survoler un ennemi avec une carte choisie, ou y glisser la carte : chance de toucher, dégâts mini et maxi, chance de l'achever, vie restante, bruit. Calcul exact sur toutes les faces des dés (`apercu()` dans la page).
- Supports dessinés par l'utilisateur : ennemi 162 et boss 163 (`CarteMonstre`), équipement 164 (`CarteEquipement`), vague 165 (annonce).
- Carte survolée : en grand, toujours en bas à gauche (`.loupe`). Six usages de carte (`USAGES`, `SERT` dans la page) : dégâts rouge, soin vert, protection bleu, lumière or, ruse violet, outil brun, avec un symbole pour ne pas dépendre de la couleur seule.
- Intérieurs inexplorés dans le noir (`assombrit`, `noye`, `cache` dans `scene.ts`, `noirs` et `voiles` dans `sculpture.ts`) : décor noirci, étages, cachettes et Éteints masqués jusqu'à l'entrée d'un héros, puis la pièce s'éclaire. Un Éteint vu par l'ouverture reste montré. Affichage seulement, aucune règle changée.
- Carte objectif (`Objectifs.vue`, `Avancee.vue`) : cadre de cuivre des cartes en main (support 166), une avancée en pions qui s'allument, le conseil replié. Carte événement (`EvenementsVague.vue`) : support 165, une scène faite d'images du jeu, flèche verte ou rouge, losanges = rondes. L'événement déjà en cours se fait petit, son effet revient au survol.

## Partie libre sur mesure (01/01, 10h40)

- Sa demande : choisir la taille de la carte, la difficulté, etc., jusqu'à deux ou trois fois le quartier complet.
- Réglages : carte (Ruelle 2 quartiers, Quartier 4, Faubourg 6, Ville 8, Ville entière 12, soit 44 x 36 cases), difficulté, durée (courte, normale, longue), horde (clairsemée, normale, grouillante), niveau, héros. Les deux plateaux dessinés restent.
- Le nom du plateau contient tout : `quartiers:a+b/c+d?taille.duree.foule` (`surCarte`, `surMesure`, `TAILLES`, `DUREES`, `HORDES` dans `plateaux.ts`). Rejouer et reprendre n'ont besoin de rien d'autre.
- But propre à ce mode : reprendre des quartiers (`P.reprend`, `E.repris`). Toutes les lampes d'un quartier allumées ensemble : il est repris pour de bon, jusqu'à 4 cœurs rendus, héros à terre relevés, suie -3. Puis quelques rondes à tenir. Avec les lampes simultanées, le robot ne gagnait jamais sur 12 quartiers.
- Sur un grand plateau la suie monte moins vite (`souffle`), les Éteints lointains dorment au départ, les vagues entrent par les bords proches de l'équipe.
- Robot, trois héros, Nuit, réglages normaux : 89 / 60 / 62 / 68 / 64 % de victoires de la plus petite à la plus grande (16 à 75 parties selon la taille, donc à quelques points près, davantage pour les plus grandes). Six quartiers : Veilleuse 78 %, Nuit noire 24 %. Les minutes affichées sont une estimation : rondes du robot x héros x 30 s.
- Dessin au-delà de quatre quartiers (`vaste` dans `scene.ts`) : décor découpé par quartier, huit lumières prêtées aux lampes proches, ombre qui suit la caméra, étiquettes hors champ écartées. L'obscurité des intérieurs est lue dans une image, sans limite de nombre. Images par seconde à mesurer par lui.
