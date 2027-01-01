// Les niveaux et les deux voies de chaque héros : des données, aucune règle. La première voie renforce le rôle principal, la seconde ouvre le rôle secondaire.
export interface Voie { id: string; nom: string; role: string; dons: [nom: string, texte: string][] }
/** Points d'expérience qui ouvrent les niveaux 1 à 4. */
export const PALIERS = [0, 100, 280, 540];
const DOUBLE: [string, string] = ['Pouvoir doublé', 'Son pouvoir sert deux fois par ronde.'];
export const VOIES: Record<string, [Voie, Voie]> = {
  odalie: [
    { id: 'phare', nom: 'Phare', role: 'Soutien', dons: [['Halo', "Une lampe qu'elle rallume éclaire aussi un allié à 6 cases, jusqu'à son prochain tour. Une fois par tour."], ['Halo mobile', 'Cette lumière suit l’allié pendant son prochain déplacement.'], DOUBLE] },
    { id: 'lueur', nom: 'Lueur de vie', role: 'Heal', dons: [['Lumière réparatrice', "Une lampe qu'elle rallume rend 3 cœurs aux alliés placés dans sa lumière. Une fois par tour."], ['Flamme protectrice', "Ils reçoivent aussi un bouclier qui absorbe 2 dégâts, jusqu'à son prochain tour."], ['Dernière braise', 'Une fois par mission, un allié éclairé qui tomberait reste debout avec 1 cœur.']] }],
  fournaud: [
    { id: 'fournee', nom: 'Fournée', role: 'Tank', dons: [['Interception', 'Même sans son pouvoir, il prend un coup destiné à un voisin, une fois par ronde.'], ['Four fermé', 'Ce coup fait 2 dégâts de moins, mais la suie monte de 1.'], DOUBLE] },
    { id: 'brasier', nom: 'Brasier', role: 'DPS', dons: [['Braises vives', 'Après avoir pris un coup, sa prochaine touche fait 2 dégâts de plus.'], ['Retour de flamme', 'La moitié de ce coup touche aussi un voisin de la cible.'], DOUBLE] }],
  isaure: [
    { id: 'prisme', nom: 'Prisme', role: 'DPS', dons: [['Rayon concentré', 'Avec Trois rayons, un rayon sans cible ajoute 2 dégâts au rayon principal.'], ['Rayon plein', 'Deux rayons sans cible ajoutent 4 dégâts.'], DOUBLE] },
    { id: 'rosace', nom: 'Rosace', role: 'Soutien', dons: [['Rosace', "La cible touchée est marquée : le prochain allié ignore 20 points de sa résistance, et la fiche montre la meilleure arme de l'équipe."], ['Grande rosace', "L'allié ignore 40 points de résistance."], DOUBLE] }],
  grimaud: [
    { id: 'toits', nom: 'Toits', role: 'DPS', dons: [['Proie isolée', "2 dégâts de plus sur un Éteint qui n'a aucun autre Éteint à côté de lui."], ['Par surprise', "En sortant d'une cheminée, le bonus vaut même si la cible est entourée."], DOUBLE] },
    { id: 'fumee', nom: 'Fumée', role: 'Soutien', dons: [['Écran de fumée', "À la fin de son tour, efface 1 bruit au prochain tour de l'allié le plus proche, à 3 cases au plus."], ['Fumée épaisse', 'Efface 2 bruits.'], DOUBLE] }],
  aubeline: [
    { id: 'miel', nom: 'Miel', role: 'Heal', dons: [['Miel réparateur', 'Son soin rend 5 cœurs au lieu de 3.'], ['Essaim régénérateur', "La cible regagne ensuite 1 cœur par ronde pendant trois rondes, tant que l'essaim tient."], ['Gelée royale', 'Une fois par mission, son soin rend 8 cœurs et retire tous les malus.']] },
    { id: 'essaim', nom: 'Essaim', role: 'Soutien', dons: [['Chemin de lucioles', "Quand elle éclaire une case, le chemin de l'allié le plus proche jusqu'à cette case s'éclaire aussi."], ['Lucioles fidèles', 'Une lueur suit cet allié pendant son prochain tour.'], DOUBLE] }],
  ambroise: [
    { id: 'appel', nom: 'Appel', role: 'Soutien', dons: [['Étourdi', "Un Éteint attiré par l'Appel perd son prochain déplacement."], ['Double étourdi', 'Deux Éteints le perdent.'], DOUBLE] },
    { id: 'suie', nom: 'Suie', role: 'Tank', dons: [['Défi', "Après un Appel, un Éteint attiré assez proche d'Ambroise pour le frapper doit l'attaquer lui."], ['Manteau de suie', "Si Ambroise n'est pas en pleine lumière, ce coup fait 2 dégâts de moins."], DOUBLE] }],
};
