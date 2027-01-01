// Toutes les règles pour le joueur : un nom, une phrase courte, et le détail pour qui le veut.
import { VAGUES } from './regles';
export type Regle = [nom: string, court: string, detail?: string];
export const REGLES: { titre: string; regles: Regle[] }[] = [
  { titre: 'Ton tour', regles: [
    ['Actions', 'Trois par héros et par tour.', 'Avancer, attaquer, utiliser un pouvoir, rallumer, fouiller, soigner : une action chacun, sauf indication contraire.'],
    ['Longs trajets', 'Loin du danger, tu avances deux fois plus loin.', "Le trajet s'arrête sur une case rouge dès qu'un Éteint est à deux pas ou peut tirer, et à l'entrée d'un lieu inexploré. Une avance normale n'est jamais raccourcie. Au contact, ou avec un civil, on avance normalement. Le menu permet de revenir au déplacement classique."],
    ['Alliés', 'Tu passes à travers eux, sans t’y arrêter.', "Leur case ne coûte aucun pas. Un Éteint, lui, bloque le passage."],
    ['Symboles', 'Passe la souris dessus pour lire leur nom.', 'Le menu peut afficher les noms en permanence. Survoler un Éteint à portée montre tes chances et tes dégâts.'],
    ['Caméra', 'Glisse pour te déplacer, molette pour zoomer.', 'Bouton droit pour tourner. Sur un téléphone : un doigt déplace, deux doigts zooment et tournent.'] ] },
  { titre: 'Se battre', regles: [
    ['Dés', '4 ou plus touche, en pénombre.', "2d6 signifie deux dés. Chaque dé qui atteint le seuil touche. Un critique double sa touche. Les bonus fixes vont sur la meilleure touche, puis l'armure et la résistance s'appliquent au total. Les pouvoirs gardent un dé par cible. Les dés noirs sont ceux des Éteints."],
    ['Lumière', 'Cible éclairée : plus facile à toucher.', "Seuil −1 pour les héros, +1 si la cible est dans le noir. Pour les Éteints, c'est l'inverse."],
    ['Intentions', 'Chaque Éteint annonce son prochain coup.', "Le héros visé et ses dégâts, ou la lampe en danger. Bouge, bloque ou frappe pour changer la suite. Clique sur lui pour voir son chemin et la façon de le battre. Un bruit peut le faire agir plus tôt."],
    ['Être encerclé', 'Des ennemis au contact te retiennent.', "On compte les Éteints des quatre cases voisines au départ, hors murs et barricades. Un ou plusieurs : un pas de moins. Dès deux : avancer coûte deux actions. Dès trois : il faut aussi réussir un 4+, sinon tu perds une action sans bouger. Sans passage libre, repousse ou élimine un ennemi. Le Rempart de Fournaud retire une menace à chaque allié voisin."],
    ['Tirs alliés', 'Un tir raté peut blesser un allié devant toi.', "Avec une arme qui porte à 3 cases ou plus, un tir entièrement raté inflige 1 dégât au premier allié sur sa trajectoire. Une arme en ligne touche chaque allié de la ligne. Le jeu te prévient avant. Les pouvoirs ne blessent jamais un allié."],
    ['Usure', 'Forcer un dé raté abîme l’arme.', "À trois marques, elle fait 1 dégât de moins et ne se force plus. Change d'arme, ou utilise un pain de cire."] ] },
  { titre: 'La ville', regles: [
    ['Bruit', 'Chaque point s’entend à 3 cases.', "Dès que le héros finit son tour, les Éteints qui ont entendu avancent et frappent. La zone bleue et les « ! » les montrent avant que tu agisses. Une boîte à grelots les envoie ailleurs."],
    ['Lampes', 'Rallumer : 1 action, et 1 de suie en moins.', "Réparer une lampe cassée prend deux actions et fait 1 bruit. L'Éteigneur éteint les lampes, le Conduit les casse."],
    ['Suie', '+1 par ronde. À 20, c’est perdu.', "Rallumer, fouiller et agir pour la mission la font baisser. À 10, les rues sans lampe deviennent noires."],
    ['Vagues', 'Une tous les 2 points de suie, annoncée avant.', "Le haut de l'écran montre qui vient et par où, une ronde entière à l'avance. Les vagues grossissent à 5, 10 et 15 de suie, et la même ne vient jamais deux fois de suite. " + Object.values(VAGUES).map((q) => `${q.nom} : ${q.texte}`).join(' ')],
    ['Événements', 'Chaque vague apporte une carte, bonne ou mauvaise.', "Elle est affichée en haut à gauche, commence la ronde après l'arrivée de la vague et s'arrête toute seule. Les douze cartes passent toutes avant qu'une revienne."],
    ['Voile noir', 'Tu ne vois que ce que l’équipe a découvert.', "Il se lève autour des héros, jusqu'à huit cases si rien ne cache la vue, et ne retombe plus. On ne peut ni viser ni rejoindre une case encore cachée. Les lieux de la mission restent indiqués."],
    ['Bâtiments', 'Noirs tant que personne n’est entré.', "À 3 pas, tes héros entendent : silence, ça remue ou ça grouille. Le premier qui entre, ou qui perce un mur, gagne 10 points d'expérience. Les Éteints cachés surgissent, jamais à côté d'un héros, et n'agissent qu'en fin de ronde. Certaines maisons ont un étage : on y monte par l'échelle, et on peut viser la rue depuis une fenêtre brisée."],
    ['Nature', 'Des Éteints y sont embusqués.', 'Ils sortent quand un héros met le pied dans un nouveau lieu. On traverse l’eau par les passerelles.'],
    ['Reprendre un quartier', 'Allume toutes ses lampes en même temps.', "En partie libre sur mesure. Elles ne s'éteignent plus, toute l'équipe regagne jusqu'à 4 cœurs, les héros à terre se relèvent et la suie baisse de 3. Ensuite, il reste quelques rondes à tenir. Sur la carte des objectifs, clique sur un quartier pour y aller."] ] },
  { titre: 'L’équipement', regles: [
    ['Fouiller', 'Deux objets, et 1 de suie en moins.', "Une cachette qui scintille prend une action. Une fois sur quatre, elle cache aussi un objet réservé au héros qui fouille : ouvragé, rare ou légendaire."],
    ['Sac', 'Quatre places, deux pour Grimaud.', "Les objets réservés n'en prennent pas. On donne librement à un voisin, sauf les objets réservés. Rien n'agit depuis le sac."],
    ['Deux mains', 'Une arme à droite, un objet à gauche.', "Une arme à deux mains occupe tout. Sinon, la gauche peut tenir un bouclier, une lanterne ou une seconde arme de même portée : un dé de plus, qui fait 2 dégâts, et 1 de bruit. L'arme de droite garde son élément et son effet. Une protection et un accessoire à la fois."],
    ['Cartes au sceau rouge', 'Elles ne servent qu’une fois.', 'Une par cachette, trois au plus par héros, à part du sac. Un rond plein coûte une action, un rond vide est gratuit.'],
    ['Combiner', 'Deux objets peuvent en faire un meilleur.', 'Six paires existent. Le sac prévient quand c’est possible.'],
    ['Couleur des cartes', 'Rouge : dégâts. Vert : soin. Bleu : protection.', 'Or pour la lumière, violet pour la ruse, brun pour les outils.'] ] },
  { titre: 'Le décor', regles: [
    ['Barricader', 'Avec des planches, ferme une porte.', "Une action, 1 bruit, et elle tient 6 dégâts. Les Éteints font le tour s'il est court, sinon ils la frappent. Le bruit la traverse, mais porte 3 cases de moins. Une planche bouche aussi une cheminée."],
    ['Percer un mur', 'Avec la barre à brèche.', 'Deux actions et 3 bruits. Le passage reste ouvert pour tout le monde, Conduits compris.'],
    ['Renverser un réverbère', '4 dégâts sur trois cases.', 'Deux actions et 3 bruits, sans objet. Il bloque deux cases. La lampe est perdue et la suie monte de 1 : garde assez de lampes pour gagner.'] ] },
  { titre: 'Progresser', regles: [
    ['Expérience', 'Elle tombe tout de suite, et reste acquise.', "Vaincre un Éteint rapporte de 10 à 40 points, et 10 aux alliés qui l'ont blessé. Rallumer une lampe ou relever un allié : 10. Soigner : 3 par cœur rendu, 12 au plus par ronde. Fournaud gagne 10 points à chaque coup reçu à la place d'un allié."],
    ['Niveaux', 'À 100, 280 et 540 points.', "Au premier, le héros choisit une voie et reçoit un don, puis un autre à chaque niveau. Ses dons se lisent dans sa fiche, en bas à droite. Au refuge, la voie se change librement. Après le niveau 4, chaque palier de 150 points donne un éclat de lueur : un petit avantage définitif au choix."] ] },
  { titre: 'En ligne', regles: [
    ['Entrer', 'L’hôte envoie un lien ou un code.', 'Chacun choisit ses héros dans le salon. La page de l’hôte doit rester ouverte.'],
    ['Qui joue', 'Le premier qui agit prend la main.', "Un seul héros agit à la fois, jusqu'à la fin de son tour. Les autres peuvent viser et préparer leur coup en même temps."],
    ['Quelqu’un part', 'Ouvre « Joueurs » dans le menu.', 'Tu peux y reprendre ses héros.'] ] },
];
