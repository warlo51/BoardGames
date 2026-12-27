// Catégories écrites pour l'app (celles de la boîte ne sont pas recopiées). Une par ligne.
const lignes = (t: string) => t.trim().split('\n');

export const CATEGORIES = {
  famille: lignes(`
Ce que mamie cache dans son sac
Une excuse pour ne pas faire ses devoirs
Un objet qu’on perd tout le temps
Ce qui fait du bruit la nuit
Une mauvaise idée de cadeau
Le nom d’un chat très paresseux
Quelque chose qui sent mauvais
Ce qu’un extraterrestre rapporterait chez lui
Une raison d’arriver en retard
Ce qu’on trouve sous un canapé
Un super-pouvoir complètement inutile
Ce qui rend papi grognon
Un parfum de glace à ne jamais goûter
Quelque chose de mou
Ce qu’on ne met pas dans une machine à laver
Un métier qui n’existe pas encore
Ce qu’un pirate a dans les poches
Une chose qu’on fait en cachette
Le nom d’un restaurant de fantômes
Quelque chose qui pique
Ce qu’on emporte sur une île déserte
Un animal qu’on ne veut pas dans son lit
Ce qui fait pleurer
Un mot qu’on crie dans un manège
Quelque chose de plus grand qu’une girafe
Ce qu’on trouve chez le dentiste
Une garniture de crêpe surprenante
Une chose impossible à cacher sous un pull
Ce qu’un dragon mange au petit déjeuner
Un sport à inventer
Ce qu’on dit quand on perd à un jeu
Quelque chose qui colle aux doigts
Un déguisement raté
Ce qui prend trop de place dans une valise
Une chose que les parents répètent sans arrêt
Le titre d’un film très ennuyeux
Ce qu’on voit par la fenêtre d’un train
Un ingrédient de potion magique
Quelque chose qui rebondit
Ce qu’un chien raconterait s’il parlait
Un nom de planète inventé
Quelque chose qu’on ne prête pas
Ce qui fait peur dans une cave
Une chose à ne pas faire dans un ascenseur
Un légume qui ferait un bon prénom
Ce qu’on trouve au fond d’un cartable
Une bonne raison de rester au lit
Quelque chose qui flotte
Le métier du Père Noël en été
Ce qui énerve la maîtresse ou le maître
Un objet utile pour attraper un nuage
Quelque chose de minuscule
Ce qu’on commande quand on n’a pas envie de cuisiner
Un cri de guerre pour une équipe
Ce qui se casse facilement
Une chose qu’on ferait si on était invisible
Un cadeau pour un vampire
Quelque chose qu’on trouve à la plage
Ce qu’on ne dit pas à un géant
Une invention qui changerait les vacances
Ce qui fond
Le nom d’un bateau
Quelque chose qu’on compte pour s’endormir
Ce qui rend une fête réussie
Un personnage célèbre qu’on inviterait à dîner
Quelque chose qu’on trouve dans une forêt
Ce qu’un robot a du mal à faire
Une bêtise de vacances
Quelque chose qu’on garde pendant des années
Ce que contient la soupe d’une sorcière
Un mot doux ridicule
Quelque chose qui tourne
Ce qu’on offre à la fête des mères
Une chose qu’on trouve dans un château
Le pire endroit pour éternuer
Quelque chose qu’on achète et qui ne sert jamais
Ce qui fait rire un bébé
Un pays où passer l’hiver
Quelque chose qui brille
Ce qu’on trouve dans un tiroir de cuisine
Une raison d’appeler les pompiers
Le nom d’un cheval de course très lent
Quelque chose qu’on lance
Ce qu’un roi demanderait à son cuisinier
Une odeur qu’on adore
Ce qu’on fait un dimanche de pluie
Quelque chose de plat
Une chose qu’on ne trouve jamais au supermarché
Ce qu’un moustique dirait pour s’excuser
Un instrument de musique inventé
Quelque chose qu’on met sur sa tête
Ce qu’on trouve dans la poche d’un magicien
Une chanson qu’on ne peut pas s’enlever de la tête
Quelque chose qui a des dents
Ce qui rend un voyage en voiture interminable
Un prénom de grand-père
Quelque chose qu’on peut plier
Ce qu’on emporte au camping
Une chose qu’on ne fait qu’une fois par an
Le nom d’une école de sorciers
Quelque chose qui fait des bulles
Ce que mange un ogre au régime
Un titre pour ses propres mémoires
Quelque chose de vert
Ce qu’on trouve dans un vaisseau spatial
Une activité à faire avec les pieds
Quelque chose de froid
Ce qui manque à la maison
Un plat de cantine
Quelque chose qui n’aime pas la pluie
Ce qu’on entend dans une ferme
Un surnom pour un ami très grand
Quelque chose qu’on ouvre avec les dents
Ce qui se cache dans un grenier
Une chose que font tous les héros de film
Quelque chose qui se mange avec les doigts
Ce qu’on demande au génie de la lampe
Une ville où aller en week-end
Quelque chose qu’on recycle
Ce qui rend jaloux un petit frère ou une petite sœur
Un nom de lessive
Quelque chose qu’on trouve dans un hôpital
Ce qu’on découvre en creusant un trou
Une règle à imposer si on devient président
Quelque chose qui vole
Ce qu’on fait quand il n’y a plus de téléphone
Un gâteau d’anniversaire très étrange
Quelque chose de rond
Ce qu’un yéti met dans son sac de sport
Une bonne cachette
Quelque chose qu’on casse en jouant au ballon dans le salon
Ce qui fait courir très vite
Un objet du futur
Quelque chose qui a un bouton
Ce que les adultes ne comprennent pas
Un nom de groupe de rock formé par des grands-mères
Quelque chose qu’on trouve dans une piscine
Ce qui donne le hoquet
Une chose dont on a honte sur les vieilles photos
Quelque chose qu’on voit de très loin
Ce qu’on écrit sur une carte postale
Un trésor sans aucune valeur
Quelque chose qui laisse des miettes
Ce qu’un escargot fait quand il est pressé
Un animal qui ferait un bon professeur
Quelque chose qui se porte autour du cou
Ce qu’on trouve chez le coiffeur
Une chose plus facile à dire qu’à faire
Quelque chose de très lourd
Ce qu’on met dans un sandwich
Un endroit où l’on chuchote
Quelque chose qui pousse
Ce qui rend un épouvantail heureux
Le pire métier du monde
Quelque chose qu’on collectionne
Ce qu’on prépare pour un pique-nique
Un titre de livre pour enfants
Quelque chose qu’on fait mieux que les adultes
`),
  adultes: lignes(`
Une raison de quitter une soirée avant minuit
Ce qu’on trouve chez son ex
Le vrai motif d’un arrêt maladie
Une phrase à ne pas dire au premier rendez-vous
Ce qu’on regrette le lendemain matin
Le nom d’un cocktail douteux
Un sujet qui ruine un repas de famille
Ce que cache l’historique de recherche de mamie
Une excuse pour ne pas aller chez les beaux-parents
Un pseudo sur une application de rencontre
Ce qu’on fait quand le patron a le dos tourné
Un prénom de tonton gênant
Quelque chose qui tue le désir
Ce qu’on achète après trois verres
Une réponse à « on fait un bébé ? »
Un truc qu’on ne prête pas à ses colocataires
Ce que contient le tiroir de la table de nuit
Une mauvaise idée de tatouage
Le pire cadeau de Saint-Valentin
Ce qui met l’ambiance dans un mariage
Un motif de divorce
Quelque chose qu’on simule
Ce que pense le chat quand on est au lit
Une phrase entendue en réunion et qui ne veut rien dire
Un endroit insolite pour un câlin
Ce qu’on murmure à l’oreille
Le nom d’un club libertin de province
Une chose qu’on fait nu
Ce qu’on crie quand on se cogne le petit orteil
Un bon alibi
Quelque chose qu’on trouve dans un festival
Le surnom secret d’un collègue
Ce qu’on ne dit jamais à son banquier
Une chose qui vieillit mal
Un remède contre la gueule de bois
Ce qu’on dit pour écourter un appel
Une célébrité avec qui partir en week-end
Quelque chose de sensuel à tort
Ce qu’un voisin entend à travers le mur
Le titre d’un film érotique tourné dans une ferme
Une question piège d’entretien d’embauche
Ce qu’on fait quand on est célibataire
Une passion inavouable
Un tue-l’amour au petit déjeuner
Ce qu’on trouve dans les toilettes d’un bar
Quelque chose qui se déguste lentement
Une insulte de grand-mère
Ce qu’on met sur son CV sans que ce soit vrai
Le nom d’un parfum bon marché
Une raison d’appeler son psy
Quelque chose qu’on cache avant l’arrivée des invités
Ce qui rend quelqu’un irrésistible
Un métier qui fait fantasmer
Une chose à ne pas faire pendant un enterrement
Ce qu’on dit en ratant son créneau
Quelque chose de trop petit
Un fantasme de retraité
Ce qui se passe à l’enterrement de vie de célibataire
Une phrase de drague ratée
Quelque chose qui demande de l’endurance
Ce qu’on fait à trois
Un plat aphrodisiaque
Une chose que l’on fait avec ses mains
Ce que les parents faisaient avant d’avoir des enfants
Un nom de vin imbuvable
Quelque chose qu’on lèche
Ce qu’on oublie chez un coup d’un soir
Une mauvaise résolution
Un prétexte pour envoyer un message à son ex
Ce qui coûte trop cher pour ce que c’est
Quelque chose qu’on attache
Le nom d’un salon de massage louche
Une chose qui arrive toujours le vendredi à 17 h
Ce qu’on avoue après minuit
Un accessoire de soirée
Quelque chose qu’on fait mieux dans le noir
Ce qui se passe dans la salle de la photocopieuse
Une phrase à ne pas dire à une belle-mère
Un indice qu’on est devenu vieux
Quelque chose qu’on enlève en premier
Ce que dirait un préservatif s’il parlait
Une façon élégante de dire non
Un groupe de soutien qui devrait exister
Quelque chose qui gratte
Ce qu’on trouve dans la boîte à gants d’un séducteur
Une chose qui fait transpirer
Le slogan d’un site de rencontre pour paresseux
Ce qui rend un silence gênant
Quelque chose qu’on avale sans réfléchir
Une chanson pour faire l’amour
Ce qu’on raconte au médecin sans donner tous les détails
Un défaut qui devient charmant
Quelque chose de dur
Ce qui fait fuir un voisin
Une position de yoga inventée
Le pire moment pour rire
Quelque chose qu’on fait en talons
Ce qu’on trouve dans la valise d’un politicien
Une raison de bloquer quelqu’un
Un mot de passe trop facile à deviner
Quelque chose qu’on ne fait pas sobre
Ce qui se passe quand les enfants dorment
Une maladie imaginaire
Un détail qui trahit un menteur
Quelque chose de mouillé
Ce que l’on fait au bureau et jamais chez soi
Une spécialité régionale qui fait peur
Un bon motif de vengeance
Quelque chose qui finit toujours trop vite
Ce qu’on dit quand on a oublié un prénom
Une chose que mamie faisait mieux que tout le monde
Un lieu à éviter après 2 h du matin
Quelque chose qu’on partage à deux
Ce qui manque dans la vie de couple
Une superstition à inventer
Un vice supportable
Quelque chose qu’on retrouve dans son lit
Ce qu’on fait pour impressionner
Une chose à négocier avant d’emménager ensemble
Le nom d’un yacht de nouveau riche
`),
};
