// Une ligne par question : question|bonne réponse|trois mauvaises. Les réponses sont mélangées au moment du tirage.
// Chaque liste va du plus facile au plus difficile ; les 15 questions d'une partie se répartissent dans l'ordre des niveaux.
const lire = (t: string) => t.trim().split('\n').map((l) => l.split('|'));

export const QUESTIONS: Record<'tous' | 'enfants', string[][][]> = {
  tous: [
    lire(`
De quelle couleur sont les Schtroumpfs ?|Bleus|Verts|Rouges|Jaunes
Combien de jours compte une année bissextile ?|366|365|364|360
Quel animal est Mickey ?|Une souris|Un chat|Un lapin|Un écureuil
Quel fruit sert à fabriquer le vin ?|Le raisin|La pomme|La cerise|La prune
Combien de pattes a une araignée ?|8|6|10|4
Quelle est la capitale de la France ?|Paris|Lyon|Marseille|Bordeaux
Avec quoi se joue la pétanque ?|Des boules|Des quilles|Des fléchettes|Des raquettes
Quel est le petit de la vache ?|Le veau|Le poulain|L’agneau|Le chevreau
Dans quel pays se trouve Rome ?|En Italie|En Espagne|En Grèce|Au Portugal
Que met Cendrillon au bal ?|Des pantoufles de verre|Des bottes de cuir|Des sabots de bois|Des sandales d’or
Combien de couleurs a le drapeau français ?|3|2|4|5
Quel repas prend-on le matin ?|Le petit déjeuner|Le dîner|Le goûter|Le souper
Quel insecte fabrique le miel ?|L’abeille|La fourmi|Le papillon|La libellule
Quel est le contraire de « chaud » ?|Froid|Tiède|Sec|Doux
Combien de minutes y a-t-il dans une heure ?|60|100|24|30
Quel personnage apporte des cadeaux en descendant par la cheminée ?|Le Père Noël|Le marchand de sable|La petite souris|Le Père Fouettard
Quel légume fait pleurer quand on le coupe ?|L’oignon|La carotte|Le concombre|La courgette
Dans quel sport marque-t-on des essais ?|Le rugby|Le tennis|Le basket|La natation
Quelle planète habitons-nous ?|La Terre|Mars|Vénus|Jupiter
Quel mois vient juste après juin ?|Juillet|Août|Mai|Septembre
Quel animal miaule ?|Le chat|Le chien|La poule|Le mouton
Avec quel ingrédient fait-on principalement les frites ?|La pomme de terre|Le riz|Le maïs|Le navet
Comment s’appelle le chien d’Obélix ?|Idéfix|Milou|Rantanplan|Médor
Combien de roues a un vélo classique ?|2|3|4|1
Quel objet ouvre une serrure ?|Une clé|Une fourchette|Une éponge|Une ampoule
Quelle saison suit l’hiver ?|Le printemps|L’été|L’automne|La mousson
Quel nain de Blanche-Neige éternue sans arrêt ?|Atchoum|Dormeur|Prof|Grincheux
De quoi est fait un bonhomme de neige ?|De neige|De sable|De papier|De coton
Quel est le métier de celui qui fait le pain ?|Boulanger|Boucher|Plombier|Fleuriste
Dans quoi range-t-on un livre ?|Une bibliothèque|Un réfrigérateur|Une baignoire|Un four
Combien de doigts a une main humaine, en général ?|5|4|6|10
Quel astre éclaire la Terre le jour ?|Le Soleil|La Lune|Mars|L’étoile Polaire
Quelle couleur obtient-on en mélangeant du bleu et du jaune ?|Vert|Orange|Violet|Marron
Dans le conte, qui veut manger le Petit Chaperon rouge ?|Le loup|L’ours|Le renard|Le dragon
Quel fromage est célèbre pour ses trous ?|L’emmental|Le camembert|Le roquefort|Le brie
Combien de cartes compte un jeu classique, sans les jokers ?|52|32|48|64
Que boit-on dans une flûte lors d’une fête ?|Du champagne|De la soupe|Du café|Du chocolat chaud
Quel animal est surnommé « le roi de la jungle » ?|Le lion|Le tigre|L’éléphant|Le gorille
Dans quel sport Zinédine Zidane est-il devenu célèbre ?|Le football|Le handball|Le tennis|Le cyclisme
Quelle est la première lettre de l’alphabet ?|A|B|E|Z
Dans quelle ville se trouve la tour Eiffel ?|Paris|Lille|Nice|Londres
Que produit une poule ?|Des œufs|Du lait|De la laine|Du miel
Quel est le prénom du sorcier Potter ?|Harry|Ron|Neville|Drago
Avec quoi se brosse-t-on les dents ?|Du dentifrice|Du shampoing|Du cirage|De la lessive
Combien font 7 × 8 ?|56|54|63|48
Quel héros grimpe aux murs en lançant des toiles ?|Spider-Man|Superman|Batman|Hulk
Quel est le jour qui précède dimanche ?|Samedi|Vendredi|Lundi|Jeudi
Quelle boisson chaude prépare-t-on avec un sachet ou des feuilles ?|Le thé|Le jus d’orange|Le lait|La limonade
Quelle fête célèbre-t-on le 31 octobre ?|Halloween|Pâques|La Chandeleur|Noël
Quel vêtement porte-t-on aux pieds ?|Des chaussettes|Des gants|Une écharpe|Un bonnet
Que mange-t-on traditionnellement à la Chandeleur ?|Des crêpes|Une bûche|Des huîtres|Une dinde
Dans la galette des rois, qu’est-ce qui est caché ?|Une fève|Une noix|Une pièce d’or|Un bonbon
Quel animal a des piquants sur le dos ?|Le hérisson|La taupe|Le lapin|L’écureuil
Quel instrument a des touches noires et blanches ?|Le piano|La guitare|Le tambour|La flûte
Combien de joueurs s’affrontent dans un match de tennis en simple ?|2|4|6|11
Quel personnage a un nez qui s’allonge quand il ment ?|Pinocchio|Peter Pan|Aladdin|Bambi
Quel est le plus grand : un kilomètre, un mètre, un centimètre ou un millimètre ?|Le kilomètre|Le mètre|Le centimètre|Le millimètre
De quel pays vient la pizza ?|D’Italie|De Suède|Du Mexique|Du Japon
Comment appelle-t-on la maison des Inuits faite de neige ?|Un igloo|Un tipi|Une yourte|Une hutte
Quel animal est Dumbo ?|Un éléphant|Un lion|Un cheval|Un ours
Quel professionnel soigne les dents ?|Le dentiste|Le vétérinaire|L’opticien|Le coiffeur
Dans quel récipient fait-on cuire des pâtes ?|Une casserole|Une carafe|Un arrosoir|Un vase
Quelle est la couleur d’une émeraude ?|Verte|Rouge|Bleue|Noire
Quel oiseau symbolise la paix ?|La colombe|Le corbeau|Le vautour|La pie
Combien de côtés a un triangle ?|3|4|5|6
Quel est le prénom de la petite sœur de Bart Simpson qui joue du saxophone ?|Lisa|Marge|Maggie|Patty
Quel animal porte une coquille sur le dos ?|L’escargot|La grenouille|La souris|Le serpent
Quel est le féminin de « roi » ?|Reine|Princesse|Duchesse|Comtesse
À quel jeu crie-t-on « échec et mat » ?|Aux échecs|Aux dames|Au Monopoly|Au poker
Que faut-il composer en France pour appeler les pompiers ?|Le 18|Le 12|Le 36|Le 10
Quelle couleur de feu oblige à s’arrêter ?|Rouge|Vert|Bleu|Blanc
Quel est l’ingrédient principal du guacamole ?|L’avocat|Le concombre|Le kiwi|Le brocoli
Quel moyen de transport roule sur des rails ?|Le train|L’avion|Le bateau|La moto
Quel dessert glacé se mange dans un cornet ?|La glace|La tarte|Le flan|La mousse
Dans quel pays vivent les kangourous à l’état sauvage ?|En Australie|Au Canada|En Égypte|En Norvège
Quel est l’ami fidèle de Tintin, un petit chien blanc ?|Milou|Idéfix|Pif|Snoopy
Quel outil sert à enfoncer un clou ?|Un marteau|Une scie|Un tournevis|Une pince
Combien d’heures y a-t-il dans une journée ?|24|12|48|20
Quel fruit est jaune, allongé et s’épluche ?|La banane|La fraise|La cerise|Le raisin
Dans quel film un enfant est-il oublié par sa famille à Noël ?|Maman, j’ai raté l’avion|Titanic|Les Dents de la mer|E.T.
Quel animal construit des barrages ?|Le castor|Le renard|Le cerf|Le sanglier
Quel est le contraire de « lent » ?|Rapide|Lourd|Grand|Calme
Avec quoi un peintre étale-t-il la peinture ?|Un pinceau|Une aiguille|Un marteau|Une louche
Quel aliment produit la vache ?|Le lait|Les œufs|Le miel|Le sucre
Où dort-on en camping ?|Sous une tente|Dans une armoire|Dans un phare|Dans un ascenseur
Quelle est la monnaie utilisée en France ?|L’euro|Le dollar|La livre|Le yen
Quel est le prénom de la femme de Homer Simpson ?|Marge|Lisa|Edna|Selma
Combien de nains accompagnent Blanche-Neige ?|7|6|8|5
Que porte-t-on pour se protéger de la pluie ?|Un parapluie|Un maillot de bain|Des palmes|Un éventail
Quel sport se pratique dans une piscine ?|La natation|Le ski|L’équitation|Le judo
Quelle pièce de la maison sert à cuisiner ?|La cuisine|Le grenier|La chambre|Le garage
Quel animal hennit ?|Le cheval|La vache|Le canard|Le cochon
Quel dessert mange-t-on souvent à Noël en France ?|La bûche|La galette des rois|Les crêpes|Les bugnes
Dans quel conte trouve-t-on une maison en pain d’épices ?|Hansel et Gretel|Le Petit Poucet|Barbe-Bleue|Peau d’Âne
Quel est le cri du coq en français ?|Cocorico|Miaou|Coin-coin|Meuh
Qui est l’ennemi juré de Batman, au visage de clown ?|Le Joker|Lex Luthor|Thanos|Magneto
Quelle est la couleur du cheval blanc d’Henri IV ?|Blanc|Noir|Gris|Marron
Quel animal est Winnie, l’ami de Porcinet ?|Un ours|Un tigre|Un âne|Un lapin
Que trouve-t-on au centre d’une pêche ?|Un noyau|Des pépins|Une arête|Une coquille
Combien de centimes y a-t-il dans un euro ?|100|10|50|1 000
`),
    lire(`
Quelle est la capitale de l’Espagne ?|Madrid|Barcelone|Séville|Valence
Quel fleuve traverse Paris ?|La Seine|La Loire|Le Rhône|La Garonne
Qui a peint la Joconde ?|Léonard de Vinci|Michel-Ange|Raphaël|Botticelli
Combien de joueurs une équipe de football aligne-t-elle sur le terrain ?|11|10|12|15
Quel est le plus grand océan du monde ?|L’océan Pacifique|L’océan Atlantique|L’océan Indien|L’océan Arctique
En quelle année a eu lieu la prise de la Bastille ?|1789|1799|1815|1715
Quel gaz les plantes absorbent-elles pour la photosynthèse ?|Le dioxyde de carbone|L’hélium|L’hydrogène|Le méthane
Qui a écrit « Les Misérables » ?|Victor Hugo|Émile Zola|Gustave Flaubert|Honoré de Balzac
Quelle est la capitale de l’Allemagne ?|Berlin|Munich|Francfort|Hambourg
Quel est l’animal terrestre le plus rapide ?|Le guépard|Le lion|L’antilope|Le lévrier
Combien de dents a normalement un adulte, dents de sagesse comprises ?|32|28|30|36
Quel est le plus haut sommet des Alpes ?|Le mont Blanc|Le Cervin|Le mont Rose|La Meije
Quelle planète est surnommée « la planète rouge » ?|Mars|Vénus|Saturne|Mercure
Quel chanteur interprétait « Allumer le feu » ?|Johnny Hallyday|Eddy Mitchell|Michel Sardou|Renaud
Quel est le symbole chimique de l’eau ?|H₂O|CO₂|O₂|NaCl
Dans quel pays se trouve la ville de Marrakech ?|Au Maroc|En Tunisie|En Algérie|En Égypte
Quel acteur joue Jack dans « Titanic » ?|Leonardo DiCaprio|Brad Pitt|Tom Cruise|Johnny Depp
De quelle région la quiche est-elle une spécialité ?|La Lorraine|La Bretagne|La Provence|La Corse
Quel roi était surnommé « le Roi-Soleil » ?|Louis XIV|Louis XVI|François Ier|Henri IV
Combien de continents compte-t-on selon le modèle des cinq anneaux olympiques ?|5|4|7|8
Quel est l’organe qui pompe le sang ?|Le cœur|Le foie|Le poumon|Le rein
Quelle ville est surnommée « la Ville rose » ?|Toulouse|Montpellier|Nantes|Strasbourg
Quel instrument joue un violoniste ?|Le violon|La harpe|L’alto|La contrebasse
Quelle est la langue officielle du Brésil ?|Le portugais|L’espagnol|Le brésilien|L’italien
Qui est le créateur d’Astérix, avec Albert Uderzo ?|René Goscinny|Hergé|Franquin|Peyo
Dans quel sport Rafael Nadal s’est-il illustré ?|Le tennis|Le golf|Le football|La Formule 1
Quel fromage bleu est affiné dans les caves de l’Aveyron ?|Le roquefort|Le comté|Le reblochon|Le maroilles
Quelle est la capitale du Royaume-Uni ?|Londres|Manchester|Dublin|Édimbourg
Quel est le plus grand mammifère du monde ?|La baleine bleue|L’éléphant d’Afrique|Le cachalot|La girafe
Quelle matière obtient-on en fondant du sable à très haute température ?|Du verre|Du plastique|De l’acier|Du papier
Quel est le nom de la fée dans « Peter Pan » ?|Clochette|Mélusine|Carabosse|Morgane
Dans quel pays se trouvent les pyramides de Gizeh ?|En Égypte|Au Mexique|Au Pérou|Au Soudan
Combien de zéros y a-t-il dans un million ?|6|5|7|9
Quel est l’ingrédient de base du houmous ?|Le pois chiche|La lentille|L’aubergine|Le haricot rouge
Quel président français a précédé Emmanuel Macron ?|François Hollande|Nicolas Sarkozy|Jacques Chirac|François Mitterrand
Quel est le nom du robot doré de « Star Wars » ?|C-3PO|R2-D2|BB-8|Wall-E
Quel oiseau ne vole pas mais nage très bien ?|Le manchot|L’autruche|Le pélican|La mouette
Quelle mer borde Nice ?|La mer Méditerranée|La mer du Nord|La Manche|La mer Noire
Quelle est la durée d’un match de football, hors prolongations ?|90 minutes|80 minutes|60 minutes|100 minutes
Quel groupe a chanté « Yellow Submarine » ?|Les Beatles|Les Rolling Stones|Queen|ABBA
Qui a composé « La Flûte enchantée » ?|Mozart|Beethoven|Chopin|Vivaldi
Quelle est la capitale du Portugal ?|Lisbonne|Porto|Faro|Coimbra
Quel est le premier livre de la saga Harry Potter ?|À l’école des sorciers|La Chambre des secrets|La Coupe de feu|Le Prisonnier d’Azkaban
Avec quoi fabrique-t-on traditionnellement le cidre ?|Des pommes|Du houblon|Des poires|Du raisin
Quel empereur a été battu à Waterloo ?|Napoléon Ier|Charlemagne|Napoléon III|Jules César
Quelle partie du corps soigne un cardiologue ?|Le cœur|La peau|Les yeux|Les os
Quel pays a la forme d’une botte ?|L’Italie|La Grèce|La Croatie|Le Portugal
Combien de cordes a une guitare classique ?|6|4|5|8
Dans quelle ville se trouve la statue de la Liberté offerte par la France ?|New York|Washington|Boston|Chicago
Quel métal précieux a pour symbole Au ?|L’or|L’argent|Le platine|Le cuivre
Quel animal est le symbole du WWF ?|Le panda|Le tigre|L’éléphant|Le koala
Quel navire a coulé en 1912 après avoir heurté un iceberg ?|Le Titanic|Le Lusitania|Le Normandie|Le Bismarck
Quelle épice jaune donne sa couleur à la paella ?|Le safran|La cannelle|Le paprika|Le poivre
Quel héros de Molière est un hypocondriaque ?|Argan|Harpagon|Tartuffe|Monsieur Jourdain
Quelle est la monnaie du Japon ?|Le yen|Le yuan|Le won|Le baht
Combien de secondes y a-t-il dans trois minutes ?|180|120|150|300
Qui a écrit « Le Petit Prince » ?|Antoine de Saint-Exupéry|Jules Verne|Marcel Pagnol|Jean de La Fontaine
Quelle course cycliste se termine traditionnellement sur les Champs-Élysées ?|Le Tour de France|Le Giro|Paris-Roubaix|La Vuelta
Quel est le petit du cerf ?|Le faon|Le marcassin|Le renardeau|Le levraut
Quel est le petit du sanglier ?|Le marcassin|Le faon|Le porcelet|Le louveteau
Dans quelle ville se trouve le Colisée ?|Rome|Athènes|Naples|Vérone
Quel acteur français jouait Obélix dans « Mission Cléopâtre » ?|Gérard Depardieu|Christian Clavier|Jamel Debbouze|Alain Chabat
De quel pays le sushi est-il originaire dans sa forme actuelle ?|Du Japon|De Thaïlande|Du Vietnam|De Corée du Nord
Quelle est la capitale de la Belgique ?|Bruxelles|Anvers|Liège|Bruges
Quel est le plus long os du corps humain ?|Le fémur|Le tibia|L’humérus|Le radius
Quel appareil mesure la température ?|Le thermomètre|Le baromètre|L’altimètre|Le chronomètre
Quel dieu grec règne sur l’Olympe et lance la foudre ?|Zeus|Poséidon|Hadès|Apollon
Quelle école de magie fréquente Harry Potter ?|Poudlard|Beauxbâtons|Durmstrang|Narnia
Quel sport se joue avec un volant ?|Le badminton|Le squash|Le hockey|Le ping-pong
Quelle chanteuse interprétait « La Vie en rose » ?|Édith Piaf|Dalida|Barbara|Juliette Gréco
Combien d’années dure un siècle ?|100|10|1 000|50
Quel monument parisien a été gravement touché par un incendie en avril 2019 ?|Notre-Dame|Le Sacré-Cœur|Le Panthéon|L’Opéra Garnier
Quelle est la plus grande île française de la Méditerranée ?|La Corse|Porquerolles|L’île de Ré|Belle-Île
Quel animal peut changer de couleur ?|Le caméléon|L’iguane|La tortue|Le crocodile
Dans quel pays se trouve la Grande Muraille ?|En Chine|En Inde|Au Japon|En Mongolie
Quel réalisateur a signé « E.T. » et « Jurassic Park » ?|Steven Spielberg|George Lucas|James Cameron|Ridley Scott
Quel ustensile est indispensable pour monter des blancs en neige ?|Un fouet|Une râpe|Une écumoire|Un économe
Quel département porte le numéro 75 ?|Paris|Le Rhône|Les Yvelines|La Gironde
Quelle étoile est la plus proche de la Terre ?|Le Soleil|Sirius|L’étoile Polaire|Bételgeuse
Que mange principalement le panda géant ?|Du bambou|Des poissons|Du miel|De l’eucalyptus
Que mange principalement le koala ?|Des feuilles d’eucalyptus|Du bambou|Des insectes|Des noix
Dans quel jeu achète-t-on la rue de la Paix ?|Le Monopoly|Le Cluedo|La Bonne Paye|Le Risk
Quelle est la capitale de la Grèce ?|Athènes|Sparte|Thessalonique|Corinthe
Combien y a-t-il de lettres dans l’alphabet français ?|26|24|25|28
Avec les graines de quel arbre fabrique-t-on le chocolat ?|Le cacaoyer|Le caféier|Le noisetier|Le cocotier
Quel pays a remporté la Coupe du monde de football 2018 ?|La France|La Croatie|L’Allemagne|Le Brésil
Quel personnage de dessin animé vit dans un ananas sous la mer ?|Bob l’éponge|Nemo|Oggy|Barbapapa
Quel astronaute a marché le premier sur la Lune ?|Neil Armstrong|Buzz Aldrin|Youri Gagarine|Michael Collins
Quel est le nom chimique du sel de cuisine ?|Le chlorure de sodium|Le bicarbonate de soude|Le nitrate d’argent|Le sulfate de cuivre
Quel héros vole aux riches pour donner aux pauvres ?|Robin des Bois|Zorro|D’Artagnan|Ivanhoé
Quelle ville accueille le Festival de cinéma remettant la Palme d’or ?|Cannes|Deauville|Avignon|Venise
Quel fruit sèche-t-on pour obtenir un pruneau ?|La prune|Le raisin|L’abricot|La figue
Quel personnage de la mythologie avait des serpents pour cheveux ?|Méduse|Pandore|Circé|Athéna
Dans quel océan se trouve l’île de La Réunion ?|L’océan Indien|L’océan Atlantique|L’océan Pacifique|L’océan Arctique
Quel est le nom du cow-boy de « Toy Story » ?|Woody|Buzz|Lucky|Rex
Quel arbre produit des glands ?|Le chêne|Le hêtre|Le sapin|Le bouleau
Combien de pays ont une frontière terrestre avec le Portugal ?|1|2|3|0
Quelle est la capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver
Quel savant est célèbre pour la formule E = mc² ?|Albert Einstein|Isaac Newton|Galilée|Louis Pasteur
Quelle danse vient de Buenos Aires ?|Le tango|La valse|Le flamenco|La samba
`),
    lire(`
Quelle est la capitale de l’Australie ?|Canberra|Sydney|Melbourne|Perth
Qui a peint « Guernica » ?|Pablo Picasso|Salvador Dalí|Joan Miró|Francisco de Goya
En quelle année est tombé le mur de Berlin ?|1989|1987|1991|1985
Quel est le plus long fleuve de France ?|La Loire|Le Rhône|La Seine|La Garonne
Quelle est la plus petite planète du système solaire ?|Mercure|Mars|Vénus|Neptune
Qui a écrit « Germinal » ?|Émile Zola|Guy de Maupassant|Victor Hugo|Stendhal
Quel pays compte le plus de fuseaux horaires, outre-mer compris ?|La France|La Russie|Les États-Unis|Le Royaume-Uni
Quel est le nom moderne de l’omoplate ?|La scapula|La clavicule|Le sternum|La rotule
Quel philosophe a écrit « Je pense, donc je suis » ?|René Descartes|Blaise Pascal|Voltaire|Jean-Jacques Rousseau
Quelle est la capitale de la Turquie ?|Ankara|Istanbul|Izmir|Antalya
Quel compositeur est devenu sourd ?|Beethoven|Mozart|Bach|Schubert
Quel est le gaz le plus présent dans l’air ?|L’azote|L’oxygène|Le dioxyde de carbone|L’argon
Combien de cases y a-t-il sur un échiquier ?|64|100|81|49
Dans quelle ville a été assassiné John F. Kennedy ?|Dallas|Houston|Washington|Memphis
Quel mousquetaire ne figure pas dans le titre mais rejoint Athos, Porthos et Aramis ?|D’Artagnan|Rochefort|Planchet|Tréville
Quel peintre s’est coupé une oreille ?|Vincent van Gogh|Paul Gauguin|Claude Monet|Paul Cézanne
Quelle est la capitale du Maroc ?|Rabat|Casablanca|Marrakech|Fès
Quelle vitamine le corps produit-il grâce au soleil ?|La vitamine D|La vitamine C|La vitamine A|La vitamine K
Quel réalisateur a tourné « Pulp Fiction » ?|Quentin Tarantino|Martin Scorsese|Francis Ford Coppola|David Fincher
Quelle bataille de 1515 a été gagnée par François Ier ?|Marignan|Azincourt|Pavie|Bouvines
Quel est l’ingrédient principal du tzatziki, avec le yaourt ?|Le concombre|L’aubergine|La tomate|Le poivron
Combien de joueurs compte une équipe de rugby à XV sur le terrain ?|15|13|11|7
Quel est l’élément chimique dont le symbole est Fe ?|Le fer|Le fluor|Le francium|Le phosphore
Dans quel pays se trouve le Machu Picchu ?|Au Pérou|En Bolivie|Au Mexique|Au Chili
Quelle reine de France a été guillotinée en 1793 ?|Marie-Antoinette|Catherine de Médicis|Marie Leszczynska|Anne d’Autriche
Quel écrivain a créé Sherlock Holmes ?|Arthur Conan Doyle|Agatha Christie|Edgar Allan Poe|Maurice Leblanc
Quel écrivain a créé Arsène Lupin ?|Maurice Leblanc|Gaston Leroux|Georges Simenon|Eugène Sue
Quelle est la vitesse approximative de la lumière dans le vide ?|300 000 km/s|30 000 km/s|3 000 km/s|3 000 000 km/s
Quel animal a pour cri le barrissement ?|L’éléphant|Le rhinocéros|Le cerf|L’hippopotame
Quel sculpteur a créé la statue de la Liberté ?|Auguste Bartholdi|Auguste Rodin|Gustave Eiffel|Antoine Bourdelle
Quel chef gaulois a affronté César à Alésia ?|Vercingétorix|Brennus|Ambiorix|Clovis
Quel est le plus grand désert chaud du monde ?|Le Sahara|Le désert de Gobi|Le Kalahari|L’Atacama
Quelle ville italienne est célèbre pour ses gondoles ?|Venise|Florence|Gênes|Turin
Quel groupe a sorti l’album « The Dark Side of the Moon » ?|Pink Floyd|Led Zeppelin|Deep Purple|Genesis
Dans quel musée la Joconde est-elle exposée ?|Le Louvre|Le musée d’Orsay|Le Prado|Les Offices
En quelle année les femmes ont-elles obtenu le droit de vote en France ?|1944|1936|1958|1918
Quel est le plus petit pays du monde ?|Le Vatican|Monaco|Saint-Marin|Le Liechtenstein
Quel organe produit l’insuline ?|Le pancréas|Le foie|La rate|L’estomac
Quel est le nom du voilier de la légende condamné à errer sur les mers ?|Le Hollandais volant|La Méduse|Le Bounty|L’Argo
Quelle appellation désigne un angle de plus de 90° et de moins de 180° ?|Obtus|Aigu|Droit|Plat
Qui a découvert le vaccin contre la rage ?|Louis Pasteur|Alexander Fleming|Robert Koch|Marie Curie
Quelle fleur est l’emblème des Pays-Bas ?|La tulipe|La rose|Le lys|L’œillet
Quel fleuve traverse Londres ?|La Tamise|La Severn|Le Tibre|Le Shannon
Quel film raconte l’histoire d’un lion nommé Simba ?|Le Roi lion|Madagascar|Le Livre de la jungle|Tarzan
Comment s’appelle le vaisseau de Han Solo ?|Le Faucon Millenium|L’Enterprise|Le Nostromo|L’Étoile de la mort
Quel pays est surnommé « le pays du Soleil-Levant » ?|Le Japon|La Chine|La Corée du Sud|La Thaïlande
De quel instrument jouait Louis Armstrong ?|La trompette|Le saxophone|La clarinette|Le piano
Combien de temps la Lune met-elle environ pour faire le tour de la Terre ?|27 jours|7 jours|365 jours|14 jours
Quel sommet est le plus haut du monde au-dessus du niveau de la mer ?|L’Everest|Le K2|L’Annapurna|Le Kilimandjaro
Quelle est la ville natale de Napoléon Ier ?|Ajaccio|Bastia|Bonifacio|Corte
Quel est le sport de Teddy Riner ?|Le judo|La boxe|La lutte|Le karaté
Quel scientifique aurait compris la gravité en voyant tomber une pomme ?|Isaac Newton|Galilée|Johannes Kepler|Nicolas Copernic
Quelle est la capitale de la Suisse, de fait ?|Berne|Genève|Zurich|Lausanne
Quel plat russe est une soupe de betterave aussi très populaire en Ukraine ?|Le bortsch|Le goulasch|Les blinis|Le gaspacho
Qui a écrit « Roméo et Juliette » ?|William Shakespeare|Charles Dickens|Oscar Wilde|Lord Byron
Quel navigateur génois a atteint l’Amérique en 1492 ?|Christophe Colomb|Vasco de Gama|Magellan|Jacques Cartier
Quel est le nom scientifique des animaux qui mangent de tout ?|Omnivores|Herbivores|Carnivores|Insectivores
Quelle est la capitale de la Pologne ?|Varsovie|Cracovie|Gdansk|Prague
Quelle est la capitale de la Hongrie ?|Budapest|Bucarest|Vienne|Sofia
Quelle est la capitale de la Roumanie ?|Bucarest|Budapest|Belgrade|Sofia
Quel acteur incarne Forrest Gump ?|Tom Hanks|Robin Williams|Kevin Costner|Jim Carrey
Combien de degrés mesure la somme des angles d’un triangle ?|180|90|270|360
Quel jeu vidéo met en scène un plombier moustachu ?|Super Mario|Sonic|Zelda|Pac-Man
Quel empire avait pour capitale Constantinople de 330 à 1453 ?|L’Empire byzantin|L’Empire perse|L’Empire mongol|L’Empire carolingien
Dans quelle région se trouve le Mont-Saint-Michel ?|La Normandie|La Bretagne|Les Pays de la Loire|Les Hauts-de-France
Quel est le masculin de « jument » ?|L’étalon|Le bélier|Le taureau|Le bouc
Quel dessert italien contient du mascarpone et du café ?|Le tiramisu|La panna cotta|Le cannolo|Le panettone
Quel roman de Jules Verne met en scène Phileas Fogg ?|Le Tour du monde en quatre-vingts jours|Vingt mille lieues sous les mers|L’Île mystérieuse|Michel Strogoff
Quel capitaine commande le Nautilus ?|Nemo|Achab|Crochet|Haddock
Quel est le vrai prénom de Coco Chanel ?|Gabrielle|Simone|Colette|Marguerite
Quel oiseau pond ses œufs dans le nid des autres ?|Le coucou|Le merle|La mésange|Le rouge-gorge
Quel est l’organe le plus étendu du corps humain ?|La peau|Le foie|Le cerveau|Le poumon
Dans quel pays se trouve la ville de Petra, taillée dans la roche ?|En Jordanie|En Syrie|En Égypte|Au Liban
Quel héros de Cervantès combat des moulins à vent ?|Don Quichotte|Sancho Panza|Don Juan|Le Cid
Quel pays a pour drapeau une feuille d’érable ?|Le Canada|Le Liban|La Norvège|La Nouvelle-Zélande
Quel arbre figure sur le drapeau du Liban ?|Le cèdre|L’olivier|Le palmier|Le chêne
Combien de sommets a un cube ?|8|6|12|4
Combien d’arêtes a un cube ?|12|8|6|10
Quel groupe suédois a gagné l’Eurovision avec « Waterloo » ?|ABBA|Roxette|Ace of Base|Europe
Quel instrument sert à observer les étoiles lointaines ?|Le télescope|Le microscope|Le périscope|Le stéthoscope
Quel président français a fait construire la pyramide du Louvre ?|François Mitterrand|Georges Pompidou|Jacques Chirac|Valéry Giscard d’Estaing
Quel est le nom de l’épée du roi Arthur ?|Excalibur|Durandal|Joyeuse|Tizona
Quel est le nom de l’épée de Roland ?|Durandal|Excalibur|Joyeuse|Andúril
Combien de couleurs compte-t-on traditionnellement dans l’arc-en-ciel ?|7|5|6|9
Combien de côtés a un hexagone ?|6|5|7|8
Quelle est la plus grande des planètes du système solaire ?|Jupiter|Saturne|Neptune|Uranus
Quel sculpteur a réalisé « Le Penseur » ?|Auguste Rodin|Camille Claudel|Aristide Maillol|Antoine Bourdelle
Quel est le pays d’origine du fado ?|Le Portugal|L’Espagne|Le Brésil|L’Argentine
Quel acteur a incarné James Bond le premier au cinéma ?|Sean Connery|Roger Moore|George Lazenby|Timothy Dalton
Quel chanteur belge a écrit « Ne me quitte pas » ?|Jacques Brel|Stromae|Adamo|Arno
Quel plat est composé de chou, de charcuterie et de pommes de terre en Alsace ?|La choucroute|Le cassoulet|L’aligot|La potée limousine
Quel ingrédient donne au cassoulet sa base ?|Les haricots blancs|Les lentilles|Les pois cassés|Le riz
Quel peintre est célèbre pour ses Nymphéas ?|Claude Monet|Édouard Manet|Auguste Renoir|Edgar Degas
Dans quelle ville se déroulaient les Jeux olympiques antiques ?|Olympie|Athènes|Delphes|Sparte
Quelle ville a accueilli les Jeux olympiques d’été de 2012 ?|Londres|Pékin|Rio de Janeiro|Athènes
Combien de vers compte un sonnet ?|14|12|10|16
Quel peuple a construit les drakkars ?|Les Vikings|Les Romains|Les Phéniciens|Les Celtes
Quel est l’animal emblème de la Nouvelle-Zélande ?|Le kiwi|Le koala|Le dodo|L’émeu
Quelle île a vu disparaître le dodo ?|L’île Maurice|Madagascar|La Réunion|Mayotte
Quelle partie de la plante du safran récolte-t-on ?|Les stigmates|Les racines|Les graines|Les feuilles
`),
    lire(`
Quelle est la capitale du Kazakhstan ?|Astana|Almaty|Tachkent|Bichkek
Quelle est la capitale de la Nouvelle-Zélande ?|Wellington|Auckland|Christchurch|Dunedin
Quel traité a mis fin à la guerre entre l’Allemagne et les Alliés en 1919 ?|Le traité de Versailles|Le traité de Westphalie|Le traité de Verdun|Le traité de Rome
Qui a peint « La Jeune Fille à la perle » ?|Johannes Vermeer|Rembrandt|Frans Hals|Jan van Eyck
Quel est le métal liquide à température ambiante ?|Le mercure|Le plomb|L’étain|Le zinc
Quel roi de France a signé l’édit de Nantes ?|Henri IV|Louis XIII|Henri III|Charles IX
Quel roi a révoqué l’édit de Nantes ?|Louis XIV|Louis XV|Louis XIII|Henri IV
Qui a écrit « L’Étranger » ?|Albert Camus|Jean-Paul Sartre|André Malraux|Boris Vian
Quel compositeur a écrit « Les Quatre Saisons » ?|Antonio Vivaldi|Jean-Sébastien Bach|Georg Friedrich Haendel|Joseph Haydn
Quel est le plus grand lac d’Afrique ?|Le lac Victoria|Le lac Tanganyika|Le lac Tchad|Le lac Malawi
Quelle est la plus profonde fosse océanique connue ?|La fosse des Mariannes|La fosse des Tonga|La fosse de Porto Rico|La fosse du Japon
En quelle année a débuté la guerre de Cent Ans ?|1337|1415|1214|1453
Quel savant a proposé le premier un modèle héliocentrique détaillé à la Renaissance ?|Nicolas Copernic|Ptolémée|Tycho Brahe|Aristote
Combien d’os compte environ le squelette d’un adulte ?|206|186|256|306
Quel écrivain colombien a signé « Cent ans de solitude » ?|Gabriel García Márquez|Mario Vargas Llosa|Pablo Neruda|Jorge Luis Borges
Quel film de 1994 suit l’évasion d’Andy Dufresne ?|Les Évadés|La Ligne verte|Papillon|Alcatraz
Quel dieu égyptien a une tête de chacal ?|Anubis|Horus|Thot|Sobek
Quel dieu égyptien a une tête de faucon ?|Horus|Anubis|Khnoum|Seth
Quelle est la capitale du Vietnam ?|Hanoï|Hô Chi Minh-Ville|Hué|Da Nang
Quelle plante sert à fabriquer la tequila ?|L’agave|L’aloès|La canne à sucre|Le maïs
Quelle ville a été ensevelie avec Herculanum en l’an 79 ?|Pompéi|Ostie|Syracuse|Paestum
Quel volcan a détruit Pompéi ?|Le Vésuve|L’Etna|Le Stromboli|Le Vulcano
Quel cinéaste a réalisé « Psychose » ?|Alfred Hitchcock|Stanley Kubrick|Orson Welles|Fritz Lang
Quel cinéaste a réalisé « 2001, l’Odyssée de l’espace » ?|Stanley Kubrick|Ridley Scott|Steven Spielberg|Andreï Tarkovski
Quel pays a Reykjavik pour capitale ?|L’Islande|La Finlande|Le Danemark|L’Estonie
Quel est le numéro atomique de l’hydrogène ?|1|2|8|0
Quel est l’élément chimique de symbole K ?|Le potassium|Le krypton|Le phosphore|Le calcium
Quel est l’élément chimique de symbole Pb ?|Le plomb|Le platine|Le palladium|Le plutonium
Quelle impératrice était l’épouse de Napoléon avant Marie-Louise ?|Joséphine|Eugénie|Désirée|Hortense
Quel empereur romain a succédé à Auguste ?|Tibère|Néron|Caligula|Claude
Qui a écrit « Les Fleurs du mal » ?|Charles Baudelaire|Arthur Rimbaud|Paul Verlaine|Stéphane Mallarmé
Quel poète a écrit « Le Bateau ivre » ?|Arthur Rimbaud|Paul Verlaine|Charles Baudelaire|Guillaume Apollinaire
Quel architecte a conçu la Sagrada Família ?|Antoni Gaudí|Le Corbusier|Santiago Calatrava|Oscar Niemeyer
Quel détroit sépare l’Espagne du Maroc ?|Le détroit de Gibraltar|Le Bosphore|Le détroit d’Ormuz|Le détroit de Messine
Quelle est la plus grande île du monde ?|Le Groenland|Madagascar|Bornéo|La Nouvelle-Guinée
Quel peintre a réalisé « La Persistance de la mémoire », aux montres molles ?|Salvador Dalí|René Magritte|Max Ernst|Giorgio De Chirico
Quel peintre a écrit « Ceci n’est pas une pipe » sur une toile ?|René Magritte|Salvador Dalí|Marcel Duchamp|Paul Delvaux
Quelle bataille navale opposa Nelson à la flotte franco-espagnole en 1805 ?|Trafalgar|Aboukir|Lépante|Actium
Quelle bataille Napoléon gagne-t-il le 2 décembre 1805 ?|Austerlitz|Iéna|Wagram|Marengo
Quel président américain a aboli l’esclavage pendant la guerre de Sécession ?|Abraham Lincoln|George Washington|Thomas Jefferson|Ulysses Grant
Quel pays africain n’a jamais été durablement colonisé et a pour capitale Addis-Abeba ?|L’Éthiopie|Le Kenya|La Somalie|L’Ouganda
Quel os de l’avant-bras se trouve du côté du petit doigt ?|L’ulna (cubitus)|Le radius|L’humérus|Le péroné
Quel nom porte la peur des araignées ?|L’arachnophobie|L’agoraphobie|L’ophiophobie|L’acrophobie
Quel nom porte la peur du vide et des hauteurs ?|L’acrophobie|La claustrophobie|L’agoraphobie|L’hydrophobie
Quel opéra de Bizet se déroule à Séville ?|Carmen|Tosca|Aïda|Norma
Qui a composé « Le Lac des cygnes » ?|Tchaïkovski|Stravinsky|Prokofiev|Rachmaninov
Qui a composé le « Boléro » ?|Maurice Ravel|Claude Debussy|Erik Satie|Camille Saint-Saëns
Quel groupe a pour chanteur Freddie Mercury ?|Queen|Genesis|The Who|The Clash
De quel pays Zanzibar fait-il partie ?|La Tanzanie|Le Kenya|Le Mozambique|Madagascar
Quel est le nom de la monnaie de la Suède ?|La couronne|Le mark|L’euro|Le florin
Quel vin blanc doux est produit au sud de Bordeaux ?|Le sauternes|Le muscadet|Le chablis|Le sancerre
Dans quelle région produit-on le chablis ?|La Bourgogne|La Champagne|L’Alsace|La Savoie
Quel fromage entre dans la composition du vrai pesto genovese, avec le pecorino ?|Le parmesan|La mozzarella|Le gorgonzola|La ricotta
Quelle Française a reçu deux prix Nobel ?|Marie Curie|Irène Joliot-Curie|Simone Veil|Françoise Barré-Sinoussi
Qui a découvert la pénicilline ?|Alexander Fleming|Louis Pasteur|Robert Koch|Edward Jenner
Combien de cœurs possède une pieuvre ?|3|1|2|4
Quel mammifère pond des œufs ?|L’ornithorynque|La chauve-souris|Le tatou|Le pangolin
Quel est l’unité de mesure de la résistance électrique ?|L’ohm|Le volt|L’ampère|Le watt
Quelle unité mesure la pression ?|Le pascal|Le newton|Le joule|Le tesla
Quel explorateur a donné son nom au détroit au sud de l’Amérique ?|Magellan|Cook|Drake|Vespucci
Quel personnage de Balzac dit « À nous deux maintenant ! » en regardant Paris ?|Rastignac|Vautrin|Le père Goriot|Lucien de Rubempré
Quel roman commence par « Longtemps, je me suis couché de bonne heure » ?|Du côté de chez Swann|Madame Bovary|Le Rouge et le Noir|Voyage au bout de la nuit
Qui a écrit « Le Rouge et le Noir » ?|Stendhal|Balzac|Flaubert|Zola
Qui a écrit « Madame Bovary » ?|Gustave Flaubert|Stendhal|George Sand|Alphonse Daudet
Quel roman de George Orwell met en scène Big Brother ?|1984|La Ferme des animaux|Hommage à la Catalogne|Un peu d’air frais
Quel auteur russe a écrit « Guerre et Paix » ?|Léon Tolstoï|Fiodor Dostoïevski|Anton Tchekhov|Nicolas Gogol
Quel auteur russe a écrit « Crime et Châtiment » ?|Fiodor Dostoïevski|Léon Tolstoï|Ivan Tourgueniev|Alexandre Pouchkine
Quel pays a remporté la première Coupe du monde de football, en 1930 ?|L’Uruguay|Le Brésil|L’Argentine|L’Italie
Quel athlète jamaïcain a couru le 100 mètres en 9 s 58 en 2009 ?|Usain Bolt|Yohan Blake|Asafa Powell|Carl Lewis
Quelle est la distance officielle d’un marathon ?|42,195 km|40 km|41,195 km|42,5 km
Sur quelle surface se joue Wimbledon ?|Le gazon|La terre battue|Le béton|Le synthétique
Quelle ville a accueilli les premiers Jeux olympiques modernes, en 1896 ?|Athènes|Paris|Londres|Rome
Quel est le point culminant de l’Afrique ?|Le Kilimandjaro|Le mont Kenya|Le mont Cameroun|Le Toubkal
Quelle est la planète la plus chaude du système solaire ?|Vénus|Mercure|Mars|Jupiter
Quelle planète a une grande tache rouge ?|Jupiter|Saturne|Mars|Neptune
Comment appelle-t-on un groupe de loups ?|Une meute|Un troupeau|Un essaim|Une harde
Comment appelle-t-on la science des tremblements de terre ?|La sismologie|La vulcanologie|La météorologie|La topologie
Quel est le nom de la femelle du sanglier ?|La laie|La hase|La biche|La truie
Quel est le nom de la femelle du lièvre ?|La hase|La laie|La lapine|La renarde
Quel fut le premier président de la Ve République ?|Charles de Gaulle|René Coty|Vincent Auriol|Georges Pompidou
Quel ministre a fait voter l’abolition de la peine de mort en 1981 ?|Robert Badinter|Jack Lang|Simone Veil|Gaston Defferre
Quel empereur s’est fait couronner à Rome en l’an 800 ?|Charlemagne|Clovis|Otton Ier|Pépin le Bref
Quel mur antique traverse le nord de l’Angleterre ?|Le mur d’Hadrien|Le mur d’Antonin|Le mur de Trajan|Le mur d’Aurélien
Qui a peint le plafond de la chapelle Sixtine ?|Michel-Ange|Raphaël|Léonard de Vinci|Le Caravage
Qui a peint « Le Cri » ?|Edvard Munch|Gustav Klimt|Egon Schiele|Vassily Kandinsky
Qui a peint « Le Baiser », couvert de feuilles d’or ?|Gustav Klimt|Edvard Munch|Alfons Mucha|Marc Chagall
Dans quelle ville se trouve le musée de l’Ermitage ?|Saint-Pétersbourg|Moscou|Vienne|Kiev
Dans quelle ville se trouve le musée du Prado ?|Madrid|Barcelone|Lisbonne|Séville
Quel langage est à la base des pages web ?|HTML|Python|C++|Cobol
Quel mathématicien grec aurait crié « Eurêka ! » dans son bain ?|Archimède|Pythagore|Thalès|Euclide
Quelle est la racine carrée de 169 ?|13|12|14|17
Quel est le premier nombre premier ?|2|1|3|0
En chiffres romains, que vaut la lettre D ?|500|50|100|1 000
Quel fleuve traverse Vienne, Budapest et Belgrade ?|Le Danube|Le Rhin|L’Elbe|La Vistule
Dans quel pays se trouve la ville de Tombouctou ?|Au Mali|Au Niger|Au Sénégal|Au Tchad
Quel port français est célèbre pour ses « bourgeois » sculptés par Rodin ?|Calais|Dunkerque|Le Havre|Cherbourg
Quel personnage de la mythologie devait rouler un rocher pour l’éternité ?|Sisyphe|Tantale|Prométhée|Atlas
Quel titan a volé le feu aux dieux ?|Prométhée|Cronos|Atlas|Épiméthée
Quel héros a tué le Minotaure ?|Thésée|Persée|Hercule|Jason
Quel est le nom du cheval ailé de la mythologie grecque ?|Pégase|Bucéphale|Sleipnir|Cerbère
`),
    lire(`
Quelle est la capitale du Bhoutan ?|Thimphou|Katmandou|Paro|Gangtok
Quelle est la capitale du Burkina Faso ?|Ouagadougou|Bobo-Dioulasso|Bamako|Niamey
Quelle est la capitale de la Mongolie ?|Oulan-Bator|Bichkek|Douchanbé|Achgabat
Quelle est la capitale du Sri Lanka, siège du Parlement ?|Sri Jayawardenepura Kotte|Kandy|Galle|Jaffna
Quelle est la capitale du Liechtenstein ?|Vaduz|Schaan|Balzers|Triesen
Quelle est la capitale de l’Équateur ?|Quito|Guayaquil|Cuenca|Lima
Quelle est la capitale du Suriname ?|Paramaribo|Georgetown|Cayenne|Bridgetown
Quel est l’élément chimique de symbole W ?|Le tungstène|Le vanadium|Le titane|Le bismuth
Quel est l’élément chimique de symbole Sn ?|L’étain|L’antimoine|Le strontium|Le samarium
Quel est l’élément chimique de symbole Sb ?|L’antimoine|L’étain|Le scandium|Le sélénium
Quel est le numéro atomique du carbone ?|6|4|12|14
En quelle année Constantinople est-elle prise par les Ottomans ?|1453|1492|1389|1529
En quelle année est signé le traité de Verdun, qui partage l’Empire carolingien ?|843|814|987|732
En quelle année Hugues Capet est-il élu roi des Francs ?|987|843|1066|1180
En quelle année Guillaume le Conquérant gagne-t-il la bataille d’Hastings ?|1066|1099|1016|1154
Quelle bataille Philippe Auguste gagne-t-il en 1214 ?|Bouvines|Crécy|Poitiers|Marignan
Quel roi de France fut fait prisonnier à Poitiers en 1356 ?|Jean II le Bon|Philippe VI|Charles V|Charles VI
Quel roi de France fut fait prisonnier à Pavie en 1525 ?|François Ier|Louis XII|Henri II|Charles VIII
Quel roi de France meurt en 1559 après une blessure reçue dans un tournoi ?|Henri II|François II|Charles IX|Louis XII
Quel moine a assassiné Henri III ?|Jacques Clément|François Ravaillac|Robert-François Damiens|Jean Châtel
Qui a assassiné Henri IV ?|François Ravaillac|Jacques Clément|Robert-François Damiens|Jean Châtel
Qui a assassiné Marat dans sa baignoire ?|Charlotte Corday|Olympe de Gouges|Manon Roland|Théroigne de Méricourt
Quel peintre a représenté « La Mort de Marat » ?|Jacques-Louis David|Eugène Delacroix|Antoine-Jean Gros|Théodore Géricault
Qui a peint « Le Radeau de la Méduse » ?|Théodore Géricault|Eugène Delacroix|Jacques-Louis David|Gustave Courbet
Qui a peint « Un enterrement à Ornans » ?|Gustave Courbet|Jean-François Millet|Édouard Manet|Camille Corot
Qui a peint « Les Ménines » ?|Diego Vélasquez|Francisco de Goya|Le Greco|Bartolomé Murillo
Qui a peint « Le Jardin des délices » ?|Jérôme Bosch|Pieter Bruegel l’Ancien|Jan van Eyck|Hans Memling
Qui a peint « Les Époux Arnolfini » ?|Jan van Eyck|Rogier van der Weyden|Hans Holbein le Jeune|Jérôme Bosch
Quel peintre a créé « Les Ambassadeurs », avec un crâne déformé au premier plan ?|Hans Holbein le Jeune|Albrecht Dürer|Lucas Cranach|Jan van Eyck
Quel compositeur a écrit « Le Sacre du printemps » ?|Igor Stravinsky|Serge Prokofiev|Dmitri Chostakovitch|Claude Debussy
Quel compositeur a écrit les « Gymnopédies » ?|Erik Satie|Claude Debussy|Gabriel Fauré|Francis Poulenc
Quel compositeur a écrit « La Moldau » ?|Bedřich Smetana|Antonín Dvořák|Leoš Janáček|Béla Bartók
Quel compositeur a écrit « Pierre et le Loup » ?|Serge Prokofiev|Igor Stravinsky|Modeste Moussorgski|Camille Saint-Saëns
Qui a composé l’opéra « Nabucco » ?|Giuseppe Verdi|Giacomo Puccini|Gioachino Rossini|Vincenzo Bellini
Qui a composé l’opéra « Turandot », resté inachevé ?|Giacomo Puccini|Giuseppe Verdi|Gaetano Donizetti|Richard Strauss
Qui a écrit « À rebours » ?|Joris-Karl Huysmans|Villiers de L’Isle-Adam|Octave Mirbeau|Barbey d’Aurevilly
Qui a écrit « La Princesse de Clèves » ?|Madame de La Fayette|Madame de Sévigné|Madeleine de Scudéry|Madame de Staël
Qui a écrit « Les Liaisons dangereuses » ?|Choderlos de Laclos|Marivaux|L’abbé Prévost|Crébillon fils
Qui a écrit « Manon Lescaut » ?|L’abbé Prévost|Marivaux|Denis Diderot|Choderlos de Laclos
Qui a écrit « Le Maître et Marguerite » ?|Mikhaïl Boulgakov|Boris Pasternak|Vladimir Nabokov|Maxime Gorki
Qui a écrit « Le Guépard », adapté au cinéma par Visconti ?|Giuseppe Tomasi di Lampedusa|Alberto Moravia|Italo Calvino|Dino Buzzati
Qui a écrit « Le Désert des Tartares » ?|Dino Buzzati|Italo Calvino|Primo Levi|Cesare Pavese
Quel roman a valu à Romain Gary son second Goncourt, sous le nom d’Émile Ajar ?|La Vie devant soi|Gros-Câlin|Les Racines du ciel|La Promesse de l’aube
Quel écrivain a refusé le prix Nobel de littérature en 1964 ?|Jean-Paul Sartre|Albert Camus|Samuel Beckett|André Gide
Quel écrivain a refusé le prix Goncourt en 1951 ?|Julien Gracq|Jean Giono|Louis Aragon|Marcel Aymé
Quel est le premier lauréat du prix Nobel de littérature, en 1901 ?|Sully Prudhomme|Anatole France|Frédéric Mistral|Romain Rolland
Quel est le vrai nom de Molière ?|Jean-Baptiste Poquelin|François-Marie Arouet|Henri Beyle|Jean Racine
Quel est le vrai nom de Voltaire ?|François-Marie Arouet|Jean-Baptiste Poquelin|Pierre Caron|Henri Beyle
Quel est le vrai nom de Stendhal ?|Henri Beyle|Aurore Dupin|François-Marie Arouet|Gérard Labrunie
Sous quel nom Aurore Dupin est-elle connue ?|George Sand|Colette|Daniel Stern|Marguerite Yourcenar
Sous quel nom Gérard Labrunie est-il connu ?|Gérard de Nerval|Lautréamont|Tristan Corbière|Alfred de Vigny
Quelle fut la première femme élue à l’Académie française ?|Marguerite Yourcenar|Simone de Beauvoir|Jacqueline de Romilly|Colette
Quel réalisateur a tourné « Le Septième Sceau » ?|Ingmar Bergman|Carl Theodor Dreyer|Andreï Tarkovski|Michelangelo Antonioni
Quel réalisateur a tourné « Les Sept Samouraïs » ?|Akira Kurosawa|Yasujirō Ozu|Kenji Mizoguchi|Takeshi Kitano
Quel réalisateur a tourné « Metropolis » ?|Fritz Lang|Friedrich Wilhelm Murnau|Robert Wiene|Ernst Lubitsch
Quel réalisateur a tourné « La Règle du jeu » ?|Jean Renoir|Marcel Carné|René Clair|Jean Vigo
Quel réalisateur a tourné « Le Cuirassé Potemkine » ?|Sergueï Eisenstein|Dziga Vertov|Vsevolod Poudovkine|Andreï Tarkovski
Quelle actrice est la première à avoir reçu l’Oscar de la meilleure actrice ?|Janet Gaynor|Mary Pickford|Bette Davis|Greta Garbo
Quel est le nom du traîneau dans « Citizen Kane » ?|Rosebud|Xanadu|Snowball|Blizzard
Quelle est la plus grande lune de Saturne ?|Titan|Encelade|Rhéa|Japet
Quelle est la plus grande lune du système solaire ?|Ganymède|Titan|Callisto|Io
Autour de quelle planète tourne Triton ?|Neptune|Uranus|Saturne|Jupiter
Autour de quelle planète tournent Phobos et Déimos ?|Mars|Jupiter|Uranus|Neptune
Quelle est l’étoile la plus brillante du ciel nocturne ?|Sirius|Véga|Arcturus|Canopus
Quelle est l’étoile la plus proche du Soleil ?|Proxima du Centaure|L’étoile de Barnard|Sirius|Alpha du Centaure A
Quel astronome a découvert Uranus en 1781 ?|William Herschel|Urbain Le Verrier|Charles Messier|Edmond Halley
Quel astronome français a prédit par le calcul la position de Neptune ?|Urbain Le Verrier|François Arago|Pierre-Simon de Laplace|Charles Messier
Quel mathématicien a démontré le dernier théorème de Fermat ?|Andrew Wiles|Grigori Perelman|Alexandre Grothendieck|Cédric Villani
Quel mathématicien a démontré la conjecture de Poincaré ?|Grigori Perelman|Andrew Wiles|Terence Tao|Laurent Schwartz
Quel mathématicien français est mort en duel à 20 ans ?|Évariste Galois|Niels Abel|Augustin Cauchy|Joseph Fourier
Quelle est la troisième décimale du nombre pi ?|1|4|5|9
Combien de faces a un icosaèdre ?|20|12|10|24
Combien de faces a un dodécaèdre ?|12|20|10|8
Quel os est le plus petit du corps humain ?|L’étrier|Le marteau|L’enclume|Le vomer
Dans quel organe se trouvent les îlots de Langerhans ?|Le pancréas|Le foie|Le rein|Le cerveau
Quelle glande produit la mélatonine ?|L’épiphyse|La thyroïde|L’hypophyse|Le thymus
Quel nom scientifique porte la peur du chiffre 13 ?|La triskaïdékaphobie|L’hexakosioïhexékontahexaphobie|La paraskevidékatriaphobie|L’arithmophobie
Comment appelle-t-on un amateur d’étiquettes de fromage ?|Un tyrosémiophile|Un œnographile|Un philuméniste|Un copocléphile
Que collectionne un copocléphile ?|Les porte-clés|Les capsules de champagne|Les boîtes d’allumettes|Les cartes postales
Que collectionne un placomusophile ?|Les capsules de champagne|Les plaques de rue|Les porte-clés|Les fèves
Que collectionne un numismate ?|Les pièces et médailles|Les timbres|Les papillons|Les cartes à jouer
Quel est le cri de la cigogne ?|Elle claquette|Elle cacarde|Elle jabote|Elle trompette
Quel animal glapit ?|Le renard|Le cerf|Le sanglier|L’âne
Quel oiseau cacarde ?|L’oie|Le dindon|La perdrix|Le pigeon
Dans quel pays se trouve le lac Assal, point le plus bas d’Afrique ?|À Djibouti|En Éthiopie|En Érythrée|En Égypte
Quel est le point le plus bas des terres émergées ?|Les rives de la mer Morte|La vallée de la Mort|Le lac Assal|La mer Caspienne
Quel est le lac le plus profond du monde ?|Le lac Baïkal|Le lac Tanganyika|Le lac Supérieur|Le Loch Ness
Quel pays compte le plus d’îles selon les relevés géographiques ?|La Suède|L’Indonésie|Les Philippines|La Grèce
Quel pays est entièrement entouré par l’Afrique du Sud ?|Le Lesotho|L’Eswatini|Le Botswana|La Namibie
Quels sont les deux pays doublement enclavés du monde ?|Le Liechtenstein et l’Ouzbékistan|Le Laos et la Mongolie|La Suisse et l’Autriche|Le Népal et le Bhoutan
Quelle reine d’Égypte a envoyé une expédition au pays de Pount ?|Hatchepsout|Néfertiti|Cléopâtre VII|Néfertari
Quel pharaon a imposé le culte d’Aton ?|Akhenaton|Ramsès II|Toutânkhamon|Séthi Ier
Qui a découvert la tombe de Toutânkhamon en 1922 ?|Howard Carter|Auguste Mariette|Jean-François Champollion|Gaston Maspero
Quel général carthaginois a vaincu les Romains à Cannes en 216 av. J.-C. ?|Hannibal|Hamilcar|Hasdrubal|Hannon
Quel général romain a vaincu Hannibal à Zama ?|Scipion l’Africain|Fabius Maximus|Marius|Sylla
Quel empereur romain a conquis la Dacie, victoire racontée sur une colonne à Rome ?|Trajan|Hadrien|Titus|Vespasien
Quelle muse grecque inspire l’Histoire ?|Clio|Calliope|Thalie|Uranie
Quelle muse grecque inspire la danse ?|Terpsichore|Euterpe|Melpomène|Érato
Quel est le nom du chien à trois têtes des Enfers ?|Cerbère|Orthos|Argos|Fenrir
Quel est le nom du cheval d’Alexandre le Grand ?|Bucéphale|Pégase|Incitatus|Marengo
`),
  ],
  enfants: [
    lire(`
De quelle couleur est une fraise mûre ?|Rouge|Bleue|Noire|Violette
Quel animal dit « ouaf ouaf » ?|Le chien|Le chat|La vache|Le canard
Combien de pattes a un chat ?|4|2|6|8
Combien font 2 + 3 ?|5|4|6|7
Quel animal a une très longue trompe ?|L’éléphant|Le lion|Le lapin|L’ours
Quel animal a un très long cou ?|La girafe|Le cochon|La souris|Le hérisson
Où vivent les poissons ?|Dans l’eau|Dans les arbres|Dans les nuages|Dans un terrier
Que voit-on briller dans le ciel la nuit ?|Les étoiles|Les fleurs|Les poissons|Les voitures
Quel animal donne de la laine ?|Le mouton|La poule|Le cheval|Le poisson
De quelle couleur est l’herbe ?|Verte|Rose|Bleue|Orange
Dans quoi dort un bébé ?|Un berceau|Un panier à linge|Une boîte aux lettres|Un four
Quel jour vient après lundi ?|Mardi|Jeudi|Dimanche|Samedi
Qui éteint les incendies ?|Les pompiers|Les boulangers|Les facteurs|Les clowns
Que met-on sur la tête quand il fait froid ?|Un bonnet|Des gants|Des bottes|Un collier
Comment s’appelle la petite sœur d’Elsa dans « La Reine des neiges » ?|Anna|Ariel|Raiponce|Belle
Comment s’appelle le bonhomme de neige de « La Reine des neiges » ?|Olaf|Sven|Kristoff|Marcel
Quel animal est Peppa ?|Un cochon|Un lapin|Un mouton|Un chat
Dans « La Pat’ Patrouille », quel animal sont Chase et Marcus ?|Des chiens|Des chats|Des ours|Des oiseaux
Quel animal adore les carottes dans les histoires ?|Le lapin|Le lion|Le requin|Le loup
Combien de roues a une voiture ?|4|2|3|6
Quel fruit est jaune et courbé ?|La banane|La cerise|La fraise|Le raisin
Où va-t-on pour apprendre à lire ?|À l’école|À la piscine|Au garage|À la plage
Que fait-on avec un ballon de foot ?|On tape dedans avec le pied|On le mange|On dort dedans|On écrit avec
Quel animal fait « meuh » ?|La vache|Le mouton|Le cheval|L’âne
Quel animal fait « coin-coin » ?|Le canard|Le coq|Le cochon|La grenouille
Quelle partie du corps sert à sentir les odeurs ?|Le nez|Les oreilles|Les genoux|Les pieds
Avec quoi écoute-t-on la musique ?|Les oreilles|Le nez|Les mains|Les cheveux
Combien as-tu de doigts avec tes deux mains ?|10|5|8|12
Quel animal saute et porte son bébé dans une poche ?|Le kangourou|Le singe|Le zèbre|Le dauphin
Quel animal a des rayures noires et blanches ?|Le zèbre|Le lion|L’éléphant|Le crocodile
Que dit-on quand on reçoit un cadeau ?|Merci|Au revoir|Bonne nuit|Pardon
Dans quelle saison tombe la neige, en général ?|L’hiver|L’été|Le printemps|L’automne
Quelle forme est toute ronde ?|Le cercle|Le carré|Le triangle|Le rectangle
Qui vole sur un balai dans les contes ?|La sorcière|Le pirate|Le chevalier|Le roi
Que cherche un pirate ?|Un trésor|Un parapluie|Une salade|Un devoir
Que crache un dragon ?|Du feu|Du lait|Des bulles|De la confiture
Où habite un roi ?|Dans un château|Dans une niche|Dans une coquille|Dans un nid
Quel est le bébé du chien ?|Le chiot|Le chaton|Le poussin|L’agneau
Quel est le bébé du chat ?|Le chaton|Le chiot|Le veau|Le poulain
Quel est le bébé de la poule ?|Le poussin|Le caneton|L’agneau|Le chiot
Quel véhicule vole dans le ciel ?|L’avion|Le train|Le vélo|Le bateau
Quel véhicule va dans l’espace ?|La fusée|Le tracteur|Le bus|La trottinette
Quel engin utilise l’agriculteur dans son champ ?|Le tracteur|Le sous-marin|La fusée|Le métro
De quelle couleur est le Petit Chaperon du conte ?|Rouge|Vert|Jaune|Bleu
Combien y a-t-il de petits cochons dans l’histoire du loup ?|3|2|5|7
Avec quoi coupe-t-on du papier ?|Des ciseaux|Une gomme|Une cuillère|Un crayon
Avec quoi mange-t-on la soupe ?|Une cuillère|Un couteau|Des ciseaux|Une règle
Quel légume orange pousse sous la terre ?|La carotte|La tomate|La salade|Le petit pois
Qui apporte une pièce quand on perd une dent ?|La petite souris|Le loup|Le lapin de Pâques|Le Père Noël
Que cherche-t-on dans le jardin à Pâques ?|Des œufs en chocolat|Des citrouilles|Des sapins|Des coquillages
`),
    lire(`
Combien font 6 + 7 ?|13|12|14|15
Combien font 5 × 4 ?|20|15|25|9
Combien de mois y a-t-il dans une année ?|12|10|7|24
Combien de jours y a-t-il dans une semaine ?|7|5|6|10
Quel est le plus grand animal du monde ?|La baleine bleue|L’éléphant|La girafe|Le requin
Quelle couleur obtient-on en mélangeant du rouge et du jaune ?|Orange|Vert|Violet|Marron
Quelle couleur obtient-on en mélangeant du rouge et du blanc ?|Rose|Gris|Vert|Orange
Quel animal dort tout l’hiver ?|La marmotte|Le cheval|La vache|Le chat
Que devient la chenille ?|Un papillon|Une abeille|Une araignée|Une coccinelle
Que devient le têtard ?|Une grenouille|Un poisson|Un lézard|Une tortue
Comment appelle-t-on un animal qui mange de la viande ?|Un carnivore|Un herbivore|Un végétarien|Un ruminant
Combien de pattes a un insecte ?|6|4|8|10
Quel Pokémon jaune lance des éclairs ?|Pikachu|Salamèche|Carapuce|Bulbizarre
Comment s’appelle le frère de Mario ?|Luigi|Toad|Bowser|Yoshi
Comment s’appelle le poisson-clown perdu que son papa cherche ?|Nemo|Dory|Polochon|Willy
Quel animal est Simba ?|Un lion|Un tigre|Un ours|Un loup
Quelle princesse a de très longs cheveux magiques ?|Raiponce|Mulan|Jasmine|Tiana
Dans quel film des jouets prennent-ils vie ?|Toy Story|Cars|Ratatouille|Bambi
Quel animal cuisine dans « Ratatouille » ?|Un rat|Un chat|Un chien|Un pigeon
Qui est l’ami gourmand d’Astérix, tombé dans la potion magique ?|Obélix|Panoramix|Assurancetourix|Abraracourcix
Que lance Spider-Man ?|Des toiles|Des flammes|Des boomerangs|Des glaçons
Quel pays habitent les Parisiens ?|La France|L’Italie|L’Espagne|Le Brésil
Quel grand monument en fer se trouve à Paris ?|La tour Eiffel|Le Colisée|Big Ben|La tour de Pise
Sur quoi tourne la Terre pour faire le jour et la nuit ?|Sur elle-même|Sur la Lune|Sur Mars|Sur un arc-en-ciel
Que boit une plante avec ses racines ?|De l’eau|Du lait|Du jus d’orange|Du chocolat
Quel animal construit une toile ?|L’araignée|La fourmi|La mouche|L’escargot
Quel oiseau peut répéter des mots ?|Le perroquet|Le canard|La poule|Le hibou
Quel oiseau est réputé pour vivre la nuit ?|La chouette|Le coq|La mouette|Le moineau
Quelle est la maison de l’oiseau ?|Le nid|Le terrier|La niche|La ruche
Quelle est la maison du lapin sauvage ?|Le terrier|Le nid|La ruche|L’étable
Dans quelle maison dort le chien ?|La niche|La ruche|L’écurie|Le poulailler
Où dorment les chevaux ?|À l’écurie|Au poulailler|Dans une ruche|Dans un aquarium
Combien de côtés a un carré ?|4|3|5|6
Quel est le contraire de « grand » ?|Petit|Gros|Long|Fort
Quel est le contraire de « jour » ?|Nuit|Matin|Midi|Soir
Quel sport se pratique sur la neige ?|Le ski|Le tennis|La natation|Le judo
Quel instrument frappe-t-on avec des baguettes ?|Le tambour|La flûte|Le violon|La trompette
Quel aliment vient du lait ?|Le fromage|Le pain|Le jambon|La confiture
Avec quoi fait-on du pain ?|De la farine|Du sable|Du riz soufflé|Du chocolat
Quel fruit a des pépins et sert à faire de la compote ?|La pomme|La banane|La noix|La fraise
Que faut-il porter à vélo pour protéger sa tête ?|Un casque|Un bonnet de bain|Une couronne|Un béret
De quelle couleur est le bonhomme du feu quand les piétons peuvent traverser ?|Vert|Rouge|Orange|Bleu
Quel dinosaure avait de tout petits bras et de grandes dents ?|Le tyrannosaure|Le diplodocus|Le tricératops|Le stégosaure
Quel dinosaure avait trois cornes ?|Le tricératops|Le tyrannosaure|Le diplodocus|Le vélociraptor
Qui a trouvé une lampe avec un génie ?|Aladdin|Peter Pan|Pinocchio|Mowgli
Quel ours est l’ami de Mowgli ?|Baloo|Winnie|Paddington|Petit Ours brun
Comment s’appelle l’ennemi de Peter Pan ?|Le capitaine Crochet|Le capitaine Haddock|Barbe-Noire|Jafar
Qui a croqué une pomme empoisonnée ?|Blanche-Neige|Cendrillon|Raiponce|Belle
En quoi se transforme le carrosse de Cendrillon à minuit ?|En citrouille|En pomme|En ballon|En chou
Quel jouet est fait de petites briques à emboîter ?|Les Lego|Les billes|Les poupées|Les toupies
`),
    lire(`
Combien font 9 × 6 ?|54|45|56|63
Combien font 100 − 37 ?|63|73|67|57
Quelle est la moitié de 50 ?|25|20|15|30
Combien y a-t-il de centimètres dans un mètre ?|100|10|1 000|50
Combien de planètes tournent autour du Soleil ?|8|7|9|12
Quelle planète a de grands anneaux bien visibles ?|Saturne|Mars|Vénus|La Terre
Quelle est la planète la plus proche du Soleil ?|Mercure|Vénus|La Terre|Neptune
Quelle est la capitale de l’Italie ?|Rome|Venise|Milan|Naples
Quelle est la capitale de l’Angleterre ?|Londres|Liverpool|Oxford|Dublin
Sur quel continent se trouve la France ?|L’Europe|L’Afrique|L’Asie|L’Amérique
Sur quel continent vivent les girafes sauvages ?|L’Afrique|L’Europe|L’Océanie|L’Antarctique
Où vit l’ours polaire ?|En Arctique|En Antarctique|En Australie|Au Sahara
Où vivent les manchots empereurs ?|En Antarctique|En Arctique|En France|Au Canada
Quel fruit donne l’olivier ?|L’olive|L’orange|La figue|La datte
Quel arbre garde ses aiguilles en hiver ?|Le sapin|Le chêne|Le pommier|Le peuplier
Comment appelle-t-on un animal qui ne mange que des plantes ?|Un herbivore|Un carnivore|Un omnivore|Un insectivore
Le dauphin est un…|Mammifère|Poisson|Reptile|Oiseau
La chauve-souris est un…|Mammifère|Oiseau|Insecte|Reptile
Le crocodile est un…|Reptile|Mammifère|Poisson|Amphibien
Quel organe sert à respirer ?|Les poumons|L’estomac|Le foie|Les reins
Quel organe sert à réfléchir ?|Le cerveau|Le cœur|L’estomac|Le poumon
Comment s’appelaient les rois de l’Égypte antique ?|Les pharaons|Les empereurs|Les tsars|Les sultans
Quels monuments servaient de tombeaux aux pharaons ?|Les pyramides|Les châteaux forts|Les igloos|Les phares
Comment s’appelaient les combattants des arènes romaines ?|Les gladiateurs|Les mousquetaires|Les samouraïs|Les cow-boys
Quel guerrier du Moyen Âge portait une armure ?|Le chevalier|Le cow-boy|Le pirate|Le gladiateur
Quelle grotte de Dordogne est célèbre pour ses animaux peints à la préhistoire ?|Lascaux|Versailles|Carcassonne|Chambord
Quel gros animal poilu vivait à l’époque des hommes préhistoriques ?|Le mammouth|Le tricératops|Le dodo|Le dragon
Quelle héroïne française a combattu les Anglais au Moyen Âge ?|Jeanne d’Arc|Marie Curie|Cléopâtre|Marie-Antoinette
Quelle fête nationale célèbre-t-on le 14 juillet ?|La fête de la France|Noël|Pâques|Halloween
Quel état de l’eau est solide ?|La glace|La vapeur|La pluie|La rosée
À quelle température l’eau gèle-t-elle ?|0 °C|10 °C|100 °C|37 °C
À quelle température l’eau bout-elle au bord de la mer ?|100 °C|50 °C|0 °C|200 °C
Quel sorcier a une cicatrice en forme d’éclair ?|Harry Potter|Merlin|Gandalf|Panoramix
Qui prépare la potion magique dans « Astérix » ?|Panoramix|Assurancetourix|Ordralfabétix|Bonemine
Dans « Star Wars », de quelle couleur est Yoda ?|Vert|Bleu|Rouge|Noir
Quel est le sabre des Jedi ?|Le sabre laser|Le sabre d’or|L’épée de bois|Le katana
Quel super-héros porte un bouclier rond ?|Captain America|Batman|Hulk|Flash
Quel super-héros devient vert quand il se fâche ?|Hulk|Iron Man|Thor|Superman
Dans « Minecraft », quel monstre vert explose ?|Le creeper|Le zombie|Le squelette|L’araignée
Quelle est la langue parlée en Espagne ?|L’espagnol|L’italien|L’anglais|L’allemand
Comment dit-on « chat » en anglais ?|Cat|Dog|Bird|Horse
Comment dit-on « rouge » en anglais ?|Red|Blue|Green|Yellow
Comment dit-on « bonjour » en espagnol ?|Hola|Ciao|Hello|Danke
Quel est le pluriel de « cheval » ?|Chevaux|Chevals|Chevales|Chevaus
Quel est le féminin de « acteur » ?|Actrice|Acteuse|Acteure|Actresse
Combien de joueurs y a-t-il dans une équipe de basket sur le terrain ?|5|6|7|11
Tous les combien d’années ont lieu les Jeux olympiques d’été ?|4 ans|2 ans|1 an|10 ans
Quel appareil indique le nord ?|La boussole|Le thermomètre|La montre|La balance
Quelle montagne crache de la lave ?|Le volcan|La colline|La dune|Le glacier
Dans la fable, qui gagne la course contre le lièvre ?|La tortue|Le renard|La fourmi|Le corbeau
`),
  ],
};
