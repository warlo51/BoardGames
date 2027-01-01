// Les huit missions de la campagne : textes, lieux à atteindre, surprises et chefs. Le moteur (regles.ts) appelle les fonctions de ce fichier
// aux moments utiles : fin de ronde, coup sur un chef, geste sur un lieu. L'avancement vit dans `E.mission`, en JSON comme le reste.
import { assemble } from './quartiers';
import { PLATEAUX, type Plateau, type Pose } from './plateaux';
import { ajouteBonus, allumees, atteint, blesse, BOUCHES, bouge, bruit, CHEMINEES, cl, debout, visible, ecart, ENNEMIS, entendu, heros, HEROS, H, installe, L, LAMPES, LG, libre, libreDecor, marche, monte, NIVEAU, onde, P, PAROIS, paie, peut, pose, restantes, voisines, X, Z, type MissionBonus, type Ennemi, type Etat, type Fait, type Heros } from './regles';

/** Un lieu de la mission. `plein` : la case est bloquée tant que le lieu n'est pas fait. `prend` : ce qu'on y charge ; `veut` : ce qu'il faut porter pour agir. */
export interface Site { c: number; nom: string; verbe: string; signe: string; actions: 1 | 2; bruit: number; fait: boolean; plein?: boolean; prend?: string; veut?: string; etape?: number; modele?: string; apres?: string; tour?: number; fois?: number }
export interface EtatMission { id: number; etape: number; n: number; sites: Site[]; porte: Record<string, string>; vu: string[]; secret?: number }
export interface But { texte: string; n: number; sur: number }
export interface Mission {
  id: number; titre: string; lieu: string; plateau: string; avant: string; apres: string; but: string; conseil: string; surprise: string; boss?: string;
  /** Réglage de la force des vagues et du nombre d'Éteints au départ, à 2, 3 et 4 héros (mesuré avec le robot). */
  dose?: [number, number, number];
  /** Lampes et rondes à tenir : la victoire ordinaire. Sinon la mission décide. */
  lampes?: boolean;
  prepare(E: Etat): void; buts(E: Etat): But[]; geste?(E: Etat, s: Site, h: Heros, F: Fait[]): void; ronde?(E: Etat, F: Fait[]): void; gagne?(E: Etat): boolean;
}
const OBJETS: Record<string, { nom: string; un: string }> = { vivres: { nom: 'vivres', un: 'une caisse de vivres' }, poudre: { nom: 'poudre', un: 'le baril de poudre' }, piece: { nom: 'pièce du bus', un: 'une pièce du bus-phare' } };
export const objetPorte = (E: Etat, id: string) => (E.mission?.porte[id] ? OBJETS[E.mission.porte[id]] : undefined);
const dit = (texte: string, fort = true): Fait => ({ t: 'dit', texte, fort });
/** Case d'un quartier du plateau, comptée depuis le coin de ce quartier. */
const en = (q: number, x: number, z: number) => cl((q % (LG / 11)) * 11 + x, Math.floor(q / (LG / 11)) * 12 + z);
const haut = (nom: string, x: number, z: number) => { const e = P.etages!.find((k) => k.nom === nom)!; return cl(e.g[0] + x, e.g[1] + z); };
const site = (c: number, nom: string, verbe: string, signe: string, o: Partial<Site> = {}): Site => ({ c, nom, verbe, signe, actions: 1, bruit: 0, fait: false, ...o });
const proche = (E: Etat, c: number, n = 1) => { const d = onde(c); return Array.from({ length: L * H }, (_, k) => k).filter((k) => libre(E, k) && d[k] >= n && d[k] < 999 && NIVEAU[k] === NIVEAU[c]).sort((a, b) => d[a] - d[b]); };
const chef = (E: Etat) => E.ennemis.find((e) => ENNEMIS[e.t].boss);
function surgit(E: Etat, t: string, c: number, F: Fait[], n = 1) { for (let i = 0; i < n && E.ennemis.length < 24; i++) { const k = proche(E, c)[0]; if (k !== undefined) pose(E, t, k, F).repondu = true; } }
function poseChef(E: Etat, t: string, c: number, pv: number) { const e = pose(E, t, libre(E, c) ? c : proche(E, c)[0], []); e.pv = e.debut = e.max = pv; return e; }
const une = (E: Etat, cle: string) => !E.mission!.vu.includes(cle) && !!E.mission!.vu.push(cle);
const reveille = (E: Etat) => { for (const e of E.ennemis) delete e.dort; };
/** Une vague de plus, tout de suite annoncée pour la fin de cette ronde. */
const renfort = (E: Etat, l: string[], par: number) => { if (E.vague) E.vague.liste.push(...l.map((t) => ({ t, par }))); else E.vague = { id: 'traine', liste: l.map((t) => ({ t, par })), quand: E.ronde }; };
const reste = (E: Etat) => E.mission!.sites.filter((s) => s.fait).length;
const sud = (E: Etat) => E.ennemis.filter((e) => !NIVEAU[e.c] && Z(e.c) >= 8).length;
const aupres = (E: Etat) => { const d = new Set([9, 10].flatMap((x) => [5, 6, 7, 8, 9].map((z) => en(1, x, z)))); return E.heros.filter((h) => debout(h) && !NIVEAU[h.c] && [...d].some((c) => ecart(c, h.c) <= 3)); };
const besoin = (E: Etat) => (E.mission!.id === 6 ? 2 : 3);

PLATEAUX['m2'] = assemble([['marche', 'lilas']], { nom: 'Le marché couvert', but: 9, tenir: 9, depart: [1], reglage: { depart: 2, debut: 5, vague: -1, dedans: -1 } });
PLATEAUX['m3'] = assemble([['ecole', 'place']], { nom: "L'école", but: 9, tenir: 9, depart: [1], reglage: { depart: 0, debut: 2, vague: 0, dedans: -1 } });
PLATEAUX['m4'] = assemble([['quai', 'quai']], { nom: 'Le quai du canal', but: 9, tenir: 9, depart: [0, [[6, 9], [7, 9], [7, 10], [6, 10]]], nids: (_, z) => z < 6, bouches: [{ ou: [18, 0], nom: 'le nord' }, { ou: [3, 0], nom: 'le nord-ouest' }, { ou: [21, 3], nom: "l'est" }], reglage: { depart: 2, debut: 2, vague: 0, dedans: -1 } });
PLATEAUX['m5'] = assemble([['place', 'lilas']], { nom: 'La rue des Lilas', but: 9, tenir: 9, boss: ['allumeur-noir'], reglage: { depart: 2, debut: 2, vague: 0, dedans: -1 } });
PLATEAUX['m6'] = assemble([['depot', 'lilas']], { nom: 'Le dépôt des bus', but: 9, tenir: 9, depart: [1], boss: ['chaudiere'], reglage: { depart: 1, debut: 0, vague: -1, dedans: -2 } });
// sous la poussière, c'est déjà le bus-phare
{ const P6 = PLATEAUX['m6'], avant = P6.decor; P6.decor = () => avant().map((p): Pose => (p[0] === 'bus' ? ['bus-phare', ...(p.slice(1) as [number, number])] : p)); }
PLATEAUX['m7'] = assemble([['quai', 'place'], ['lilas', 'ecole']], { nom: 'La place, cette nuit-là', but: 9, tenir: 9, depart: [1], reglage: { depart: 3, debut: 6, vague: 1, dedans: -1 } });
PLATEAUX['m8'] = grandFoyer();

export const MISSIONS: Mission[] = [
  { id: 1, titre: 'La cour du fournil', lieu: 'Cour du fournil', plateau: 'cour', dose: [-0.7, -0.4, 0.25], lampes: true,
    avant: "Saint-Loup s'est éteinte en une nuit. Il reste une lampe, celle du fournil, et ceux qui se serrent autour. Dehors, des silhouettes de suie tournent dans la cour. Rallumez ce que vous pouvez : tant qu'il y a de la lumière, elles hésitent.",
    apres: "La cour tient. Au matin, une voix a crié depuis le marché : il reste des vivres sous la halle, et personne pour aller les chercher.",
    but: 'Avoir quatre lampes allumées, puis tenir quatre rondes.', conseil: 'Avance groupé, et rallume une lampe avant de te battre : la lumière fait toucher plus souvent.', surprise: "Le four se réveille quand la deuxième lampe brûle. À trois et quatre héros, la troisième attire un Éteigneur.",
    prepare() {}, buts: (E) => [{ texte: 'Lampes allumées', n: Math.min(P.but, allumees(E)), sur: P.but }, { texte: 'Rondes tenues', n: E.tenu, sur: P.tenir }],
    ronde(E, F) { if (allumees(E) >= 2 && une(E, 'four')) { F.push(dit('Le four gronde : une Escarbille saute de la cheminée !')); surgit(E, 'escarbille', P.cheminees.map(([x, z]) => cl(x, z))[0], F); }
      // à trois et quatre, la troisième lampe attire ceux qui les éteignent
      if (E.heros.length > 2 && allumees(E) >= 3 && une(E, 'eteigneur')) { F.push(dit("Trop de lumière : un Éteigneur entre dans la cour. Il va droit sur la lampe la plus proche !")); const i = (E.graine >>> 3) % BOUCHES.length; surgit(E, 'eteigneur', BOUCHES[i].c, F); if (E.heros.length > 3) surgit(E, 'escarbille', BOUCHES[(i + 1) % BOUCHES.length].c, F); } } },
  { id: 2, titre: 'Le marché couvert', lieu: 'Marché couvert', plateau: 'm2', dose: [-0.9, 0.25, 0.6],
    avant: "Les Éteints dorment debout sous la halle, au milieu des étals. La nourriture de la ville est là, à portée de main. Entrez à pas de loup, chargez les caisses, et ne sonnez la cloche de personne.",
    apres: "On a mangé, ce soir. Et on a compté. Il manque Lison, la petite du souffleur de verre. Quelqu'un l'a vue courir vers l'école.",
    but: 'Rapporter les caisses de vivres à la charrette.', conseil: "Les Éteints endormis ne se réveillent qu'au bruit, à un coup ou à un héros à deux cases en vue. Passe large et choisis des gestes silencieux.", surprise: 'Une Filandière dort dans les poutres.',
    prepare(E) { E.mission!.sites = [site(en(1, 6, 9), 'La charrette', 'Déposer les vivres', '⌂', { plein: true, modele: 'charrette', tour: 90, veut: 'vivres', fois: 0 }), ...[en(0, 4, 7), en(0, 1, 0), en(0, 9, 1), en(0, 6, 7), haut('Le logement', 1, 0)].map((c, i) => site(c, ['Sous la halle', 'La poissonnerie', 'La brocante', 'Sous la halle', 'Le logement'][i], 'Charger la caisse', '●', { plein: true, modele: 'vivres', prend: 'vivres' }))]; for (const e of E.ennemis) if (X(e.c) < 11) e.dort = true; },
    buts: (E) => [{ texte: 'Caisses dans la charrette', n: E.mission!.n, sur: besoin(E) }], gagne: (E) => E.mission!.n >= besoin(E),
    geste(E, s, h, F) { const M = E.mission!; if (s.prend) F.push(dit(`${HEROS[h.id].nom} charge une caisse : un pas de moins tant qu'elle est portée.`, false)); else { M.n++; F.push(dit(`Caisse ${M.n} sur ${besoin(E)} dans la charrette.`)); } if (M.n >= 2 && une(E, 'fil')) { F.push(dit('Un fil casse dans les poutres : une Filandière tombe au milieu de la halle, et tout le monde se réveille !')); reveille(E); surgit(E, 'filandiere', en(0, 5, 7), F); surgit(E, 'mouche', en(0, 5, 7), F, 2); } } },
  { id: 3, titre: "L'école", lieu: 'École', plateau: 'm3', dose: [0.6, 0.8, 0.8],
    avant: "Il y a encore une lueur derrière les vitres de l'école. Une toute petite, qui bouge. Lison s'est cachée, et elle ne répondra qu'à quelqu'un qui s'approche vraiment.",
    apres: "Lison n'a pas lâché la main de son sauveur avant le fournil. Elle a dit une chose, une seule : « Ils arrivent par les ponts. »",
    but: "Trouver Lison, puis la conduire jusqu'au bus de la place.", conseil: "Trois cachettes possibles, dont une à l'étage. Lison suit celui qui l'a trouvée : garde les autres autour d'eux.", surprise: "La cloche de l'école a une corde, et Lison a peur du noir.",
    prepare(E) { E.mission!.sites = [site(en(0, 7, 2), 'La bibliothèque', 'Appeler Lison', '?'), site(haut('Les salles de classe', 0, 4), 'Derrière le globe', 'Appeler Lison', '?'), site(en(0, 9, 7), 'Le gymnase', 'Appeler Lison', '?')]; E.mission!.secret = [1, 2, 0][E.graine % 3]; },
    buts: (E) => [{ texte: 'Trouver Lison', n: +!!E.escorte, sur: 1 }, { texte: 'La conduire au bus', n: +(E.escorte?.etat === 'sauve'), sur: 1 }],
    geste(E, s, h, F) { const M = E.mission!; if (M.sites.indexOf(s) !== M.secret) { E.suie = Math.max(0, E.suie - 1); F.push({ t: 'suie', n: E.suie }, dit('Personne ici. Une lanterne oubliée : 1 de suie en moins.')); return; }
      const c = voisines(h.c).find((k) => libre(E, k)) ?? proche(E, h.c)[0]; E.escorte = { profil: 'enfant', c, sortie: en(1, 8, 5), pv: 3, soigne: true, avec: h.id, garde: false, aide: false, etat: 'attente', objectif: 'principal' }; for (const q of M.sites) q.fait = true;
      { const moins = Math.min(E.suie, 2 * E.heros.length - 2); E.suie -= moins; F.push(dit(`Lison est là ! Elle suit ${HEROS[h.id].nom}, et sa veilleuse retire ${moins} de suie.`), { t: 'suie', n: E.suie }); } const k = en(0, 5, 6); E.bruits.push({ c: k, n: 3 }); E.compte.bruit += 3; F.push({ t: 'bruit', c: k, n: 3 }, dit("En sortant, elle a tiré la corde : la cloche de l'école sonne dans tout le quartier !")); entendu(E, k, 3, F); renfort(E, ['mouche', ...(E.heros.length > 2 ? ['escarbille'] : [])], 0); } },
  { id: 4, titre: 'Le quai du canal', lieu: 'Quai du canal', plateau: 'm4', dose: [0, 0, 0],
    avant: "Deux ponts, un canal, et toute la suie du nord qui pousse. On ne tiendra pas les deux. Il y a un baril de poudre à la guinguette, de l'autre côté. À vous de choisir quel pont saute, et lequel vous défendrez.",
    apres: "Le calme est revenu sur l'eau. Trop vite. Cette nuit, les réverbères de la rue des Lilas se sont rallumés tout seuls. En noir.",
    but: "Faire sauter un pont, puis garder la rive sud vide cinq rondes.", conseil: "Une ronde ne compte que si aucun Éteint n'est sur la rive sud à la fin. Reste devant ton pont, et barre-le.", surprise: 'Une péniche tire sur ses amarres.',
    prepare(E) { E.mission!.sites = [site(en(0, 4, 0), 'La guinguette', 'Prendre la poudre', '●', { prend: 'poudre' }), ...[0, 1].map((q) => site(en(q, 2, 8), `Le pont de ${q ? "l'est" : "l'ouest"}`, 'Faire sauter ce pont', '✦', { veut: 'poudre', actions: 2, bruit: 3, etape: 1 }))]; },
    buts: (E) => [{ texte: 'Prendre la poudre', n: +(E.mission!.etape > 0), sur: 1 }, { texte: 'Faire sauter un pont', n: +(E.mission!.etape > 1), sur: 1 }, { texte: 'Rondes sans Éteint au sud', n: E.mission!.n, sur: 5 }], gagne: (E) => E.mission!.n >= 5,
    geste(E, s, _h, F) { const M = E.mission!; if (s.prend) { M.etape = 1; F.push(dit('Le baril est lourd : un pas de moins. Choisis ton pont, par la rive sud.')); return; }
      const q = M.sites.indexOf(s) - 1, l = [2, 3].flatMap((x) => [6, 7].map((z) => en(q, x, z))); for (const e of E.ennemis.filter((k) => l.includes(k.c))) { E.ennemis.splice(E.ennemis.indexOf(e), 1); E.compte.tues++; F.push({ t: 'brule', e: e.n, degats: 9, mort: true }); } (E.decor.bloques ??= []).push(...l); installe(E); M.etape = 2; M.secret = q; for (const k of M.sites) k.fait = true; F.push({ t: 'sautePont', c: l[0] }, dit("Le pont s'effondre dans le canal. Il n'en reste qu'un à tenir !")); },
    ronde(E, F) { const M = E.mission!; if (M.etape < 2) return; if (!sud(E)) { M.n++; F.push(dit(`La rive sud est vide : ${M.n} ronde${M.n > 1 ? 's' : ''} sur 5.`)); } else F.push(dit(`${sud(E)} Éteint${sud(E) > 1 ? 's' : ''} sur la rive sud : cette ronde ne compte pas.`)); if (M.n >= 2 && une(E, 'peniche')) { const q = M.secret!; (E.decor.ouvertes ??= []).push(en(q, 6, 6), en(q, 6, 7)); installe(E); F.push({ t: 'passerelle', c: en(q, 6, 6) }, dit("Une amarre casse : la péniche se met en travers, et sa passerelle touche les deux rives. Un nouveau passage !")); } } },
  { id: 5, titre: 'La rue des Lilas', lieu: 'Rue des Lilas', plateau: 'm5', dose: [-0.9, -0.4, -0.1], boss: 'allumeur-noir',
    avant: "Il était maître allumeur, avant. Il connaît chaque réverbère de la ville par son prénom. Maintenant il passe derrière vous, et il les retourne. Tant que ses quatre feux noirs brûlent, rien ne l'atteint vraiment.",
    apres: "Quand il est tombé, sa lanterne a roulé jusqu'au caniveau. Dedans, un papier plié : le plan du dépôt, et trois mots. « Réparez le phare. »",
    but: "Retourner les réverbères noirs, puis vaincre l'Allumeur Noir.", conseil: "Chaque réverbère noir lui donne 1 point d'armure. Une ronde sur deux, il va en rallumer un : attends-le là-bas.", surprise: 'Blessé, il souffle toutes les lampes.',
    prepare(E) { E.mission!.sites = [[3, 4], [7, 4], [5, 11], [9, 11]].map(([x, z]) => site(en(1, x, z), 'Un réverbère noir', 'Le retourner', '◆', { plein: true, modele: 'reverbere-noir', apres: 'reverbere-crosse', tour: x > 5 ? 180 : 0, actions: 1, bruit: 1 })); poseChef(E, 'allumeur-noir', en(1, 5, 7), [0, 0, 13, 34, 48][E.heros.length]); armure(E); },
    buts: (E) => [{ texte: 'Réverbères retournés', n: reste(E), sur: 4 }, { texte: "L'Allumeur Noir", n: +!chef(E), sur: 1 }], gagne: (E) => !chef(E),
    geste(E, _s, h, F) { armure(E); E.suie = Math.max(0, E.suie - 1); F.push({ t: 'suie', n: E.suie }, dit(`${HEROS[h.id].nom} retourne un réverbère noir : l'Allumeur perd 1 d'armure.`)); },
    ronde(E, F) { const e = chef(E); if (e && e.pv <= e.max! / 2 && une(E, 'souffle')) { F.push(dit("L'Allumeur Noir ouvre sa lanterne : toutes les lampes s'éteignent d'un coup !")); E.lampes.forEach((a, i) => { if (a) { E.lampes[i] = false; F.push({ t: 'lampe', i, a: false, par: e.n }); } }); surgit(E, 'mouche', e.c, F, E.heros.length > 2 ? 2 : 1); } } },
  { id: 6, titre: 'Le dépôt des bus', lieu: 'Dépôt des bus', plateau: 'm6', dose: [-0.9, -0.6, -1], boss: 'chaudiere',
    avant: "Le bus-phare est là, sous la poussière, avec sa grande lanterne sur le toit. Il lui manque deux pièces, et il y a trois endroits où chercher. Et quelque chose de lourd dort dans l'atelier, qui siffle quand on parle trop fort.",
    apres: "Le moteur a toussé, puis il a pris. La lanterne du toit a fait le tour des façades. Dans toute la ville, des volets se sont ouverts. Ce soir, on rassemble tout le monde sur la place.",
    but: 'Monter les pièces sur le bus, et vaincre la Chaudière.', conseil: "Ferme ses trois vannes : chacune lui retire 2 d'armure. Elle va droit sur le héros le plus proche et casse les murs qui la gênent.", surprise: 'À la dernière pièce, la pression monte.',
    prepare(E) { E.mission!.sites = [site(en(0, 8, 7), 'Le bus-phare', 'Monter la pièce', '⌂', { veut: 'piece', fois: 0, bruit: 1 }), site(haut('La mezzanine', 0, 4), 'La mezzanine', 'Prendre la courroie', '●', { prend: 'piece' }), site(en(0, 10, 0), 'La station', 'Prendre la batterie', '●', { prend: 'piece' }), site(en(1, 10, 0), 'La quincaillerie', 'Prendre la lentille', '●', { prend: 'piece' }), ...[[0, 1, 9], [0, 10, 11], [0, 0, 4]].map(([q, x, z]) => site(en(q, x, z), 'Une vanne', 'Fermer la vanne', '◆', { plein: true, modele: 'levier', apres: 'levier', bruit: 1 }))]; poseChef(E, 'chaudiere', en(0, 4, 6), 6 + 5 * E.heros.length).dort = true; armure(E); },
    buts: (E) => [{ texte: 'Pièces montées', n: E.mission!.n, sur: besoin(E) }, { texte: 'Vannes fermées', n: E.mission!.sites.filter((s) => s.signe === '◆' && s.fait).length, sur: 3 }, { texte: 'La Chaudière', n: +!chef(E), sur: 1 }], gagne: (E) => E.mission!.n >= besoin(E) && !chef(E),
    geste(E, s, h, F) { const M = E.mission!; if (s.prend) return void F.push(dit(`${HEROS[h.id].nom} porte la pièce : un pas de moins.`, false)); if (s.veut) { M.n++; F.push(dit(`Pièce ${M.n} sur ${besoin(E)} montée.`)); if (M.n === besoin(E) && chef(E) && une(E, 'pression')) { F.push(dit('La lanterne du bus éblouit la Chaudière. Elle siffle, la pression monte : elle avance plus vite !')); } return; } armure(E); const k = chef(E); if (k?.dort) { delete k.dort; F.push({ t: 'signe', e: k.n, texte: 'Elle se réveille' }); } F.push(dit("La vanne est fermée : la Chaudière perd 2 d'armure.")); } },
  { id: 7, titre: 'La nuit blanche', lieu: 'Place de la Fontaine', plateau: 'm7', dose: [2.6, 2.8, 2.6],
    avant: "Tout Saint-Loup est derrière les volets de la place. Le bus-phare chauffe. Il lui faut huit rondes pour partir, et il ne partira pas sans vous. La suie le sait : elle arrive par toutes les rues.",
    apres: "Le bus a traversé la ville comme un soleil bas. Puis la fontaine a tremblé. Sous la pierre, un escalier. Et au fond, un feu qu'on a enfermé il y a très longtemps.",
    but: 'Garder une lampe de la place allumée huit rondes, puis rejoindre le bus-phare.', conseil: "Deux lampes éclairent la place. Une ronde sans aucune des deux ne compte pas. Barricade et garde des forces pour le départ.", surprise: 'À la quatrième ronde, le reste de la ville s\'éteint.',
    prepare(E) { E.mission!.sites = []; const i = lampesPlace(E); i.forEach((k) => { E.lampes[k] = true; E.cassees[k] = false; }); },
    buts: (E) => [{ texte: 'Rondes avec la place éclairée', n: E.mission!.n, sur: 8 }, { texte: 'Héros près du bus-phare', n: E.mission!.n >= 8 ? aupres(E).length : 0, sur: E.heros.filter(debout).length }], gagne: () => false,
    ronde(E, F) { const M = E.mission!; if (M.n >= 8) { if (aupres(E).length === E.heros.filter(debout).length) { E.fin = 'gagne'; F.push(dit('Tout le monde est à bord !'), { t: 'fin' }); } else F.push(dit('Le bus-phare attend : il manque du monde à bord.')); return; }
      if (lampesPlace(E).some((i) => E.lampes[i])) { M.n++; F.push(dit(M.n >= 8 ? 'Le moteur tourne ! Tous au bus-phare : finissez une ronde à trois cases de lui.' : `La place brille encore : ${M.n} ronde${M.n > 1 ? 's' : ''} sur 8.`)); } else F.push(dit('Plus aucune lampe sur la place : cette ronde ne compte pas.'));
      if (M.n >= 4 && une(E, 'noir')) { const p = lampesPlace(E); E.lampes.forEach((a, i) => { if (a && !p.includes(i)) { E.lampes[i] = false; F.push({ t: 'lampe', i, a: false, par: 0 }); } }); F.push(dit("Le reste de la ville s'éteint d'un souffle. Ils arrivent par deux rues à la fois !")); renfort(E, Array.from({ length: E.heros.length }, (_, i) => (i % 3 === 2 ? 'escarbille' : 'mouche')), 1); }
      if (M.n >= 6 && une(E, 'moteur')) { F.push(dit('Le moteur prend, et toute la ville l’entend. Une dernière vague se lève !')); renfort(E, Array.from({ length: 2 * E.heros.length }, (_, i) => (i % 4 === 3 ? 'cireux' : i % 3 === 2 ? 'escarbille' : 'mouche')), 0); } } },
  { id: 8, titre: 'Le Grand Foyer', lieu: 'Sous la fontaine', plateau: 'm8', dose: [-0.2, -0.9, -1.1], boss: 'mere-suie',
    avant: "Voilà d'où vient la suie. Un feu qu'on a privé d'air, et qui a appris à respirer les lueurs des autres. Mère-Suie ne dort pas : elle se nourrit. Quatre habitants sont encore pendus à ses fils.",
    apres: "Le Grand Foyer respire de nouveau. Une à une, les lueurs sont remontées par l'escalier, et chacune a su où aller. Dehors, il faisait jour. Sur la place, quelqu'un a demandé qui avait éteint les lampes. Personne n'a répondu. On n'en avait plus besoin.",
    but: 'Libérer les habitants, puis vaincre Mère-Suie.', conseil: "Chaque cocon ouvert lui retire 1 d'armure, et la lueur libérée la brûle à chaque fin de ronde.", surprise: 'À la moitié de ses forces, elle se décroche.',
    prepare(E) { E.mission!.sites = [[3, 3], [12, 3], [2, 9], [13, 9]].map(([x, z]) => site(cl(x, z), 'Un habitant prisonnier', 'Ouvrir le cocon', '♥', { plein: true, modele: 'suie-cocon', apres: 'bocaux-lueur', bruit: 1 })); poseChef(E, 'mere-suie', cl(7, 7), [0, 0, 54, 58, 74][E.heros.length]); armure(E); },
    buts: (E) => [{ texte: 'Habitants libérés', n: reste(E), sur: 4 }, { texte: 'Mère-Suie', n: +!chef(E), sur: 1 }], gagne: (E) => !chef(E),
    geste(E, _s, h, F) { armure(E); for (const a of E.heros.filter((q) => debout(q) && ecart(q.c, h.c) <= 2)) { a.bouclier += 2; F.push({ t: 'protege', h: a.id, texte: 'Bouclier 2' }); } F.push(dit("L'habitant est libre : sa lueur monte vers Mère-Suie.")); },
    ronde(E, F) { const e = chef(E), n = reste(E); if (!e) return; if (n) { const d = 2 * n; e.pv = Math.round((e.pv - d) * 100) / 100; const mort = e.pv <= 0; F.push({ t: 'brule', e: e.n, degats: d, mort }); if (mort) { E.ennemis.splice(E.ennemis.indexOf(e), 1); E.compte.tues++; return; } }
      if (e.pv <= e.max! / 2 && une(E, 'decroche')) { F.push(dit("Mère-Suie se décroche de ses fils : elle marche ! La suie déborde.")); monte(E, 2, F); } const mouches = E.ennemis.filter((q) => q.t === 'mouche').length; if (mouches < 2 * E.heros.length) surgit(E, 'mouche', e.c, F, E.heros.length > 2 ? 2 : 1); } },
];
const lampesPlace = (E: Etat) => { void E; return LAMPES.map((l, i) => ({ c: l.c, i })).filter(({ c }) => X(c) >= 11 && X(c) < 22 && Z(c) < 12).map(({ i }) => i); };
/** L'armure d'un chef suit l'avancement de la mission. */
function armure(E: Etat) { const e = chef(E), M = E.mission!; if (!e) return; e.armure = Math.max(0, M.id === 5 ? 4 - reste(E) : M.id === 6 ? 4 - 2 * M.sites.filter((s) => s.signe === '◆' && s.fait).length : 4 - reste(E)); }

/** La caverne du Grand Foyer, dessinée à part : 16 x 13, un feu étouffé au centre, quatre alcôves. */
function grandFoyer(): Plateau {
  const l = 16, h = 13, T = ['O..o.......o...O', '................', '..C..........C..', '.L............L.', '....O......O....', '................', '......OOOO......', '................', 'F...O......O...F', '................', '.K............K.', '..C..o....o..C..', 'O......//......O'], g = (k: string) => T.flatMap((r, z) => [...r].flatMap((q, x) => (k.includes(q) ? [[x, z] as [number, number]] : []))), decor: Pose[] = [];
  for (let x = 0; x < l; x++) { decor.push([x % 4 === 1 ? 'suie-mur' : 'mur-plein', x + 0.5, -0.2]); if (x !== 7 && x !== 8) decor.push(['mur-abime', x + 0.5, h + 0.2]); } for (let z = 0; z < h; z++) decor.push(['mur-abime', -0.2, z + 0.5, 90], ['mur-abime', l + 0.2, z + 0.5, 90]);
  decor.push(['foyer-etouffe', 8, 5.4], ...g('O').filter(([, z]) => z > 1 && z < 11 && z !== 6).map(([x, z]): Pose => [x < 8 ? 'foyer-pilier' : 'foyer-pilier-brise', x + 0.5, z + 0.5]), ['suie-colonne', 0.5, 0.5], ['suie-colonne', 15.5, 0.5], ['suie-nid', 0.5, 12.5], ['suie-nid', 15.5, 12.5], ['foyer-tuyau', 3.5, 0.5], ['foyer-tuyau-perce', 11.5, 0.5], ['tas-gravats', 5.5, 11.5], ['lanternes-sol', 10.5, 11.5], ['escalier-souterrain', 8, 13.4, 180], ...g('F').map(([x, z]): Pose => ['cheminee-eteinte', x + 0.5, z + 0.5, x ? -90 : 90]), ['suie-flaque', 5.5, 9.5], ['suie-flaque', 11.2, 2.4]);
  return { nom: 'Le Grand Foyer', intro: '', l, h, but: 9, tenir: 9, reglage: { depart: 2, debut: 3, vague: 1 }, boss: ['mere-suie'], lampes: [...g('L'), ...g('K')].map((ou, i) => ({ ou, modele: 'socle' as const, tour: 0, cassee: i > 1 })), cheminees: g('F'), caches: g('C').map((ou) => ({ ou, modele: 'coffre-lueurs', tour: ou[0] < 8 ? 45 : -45 })), bouches: [{ ou: [0, 6], nom: "l'ouest" }, { ou: [15, 6], nom: "l'est" }, { ou: [7, 0], nom: 'le fond' }], blocs: g('o'), opaques: g('O'), murs: [], portes: [], noires: [], interieurs: [], places: [[7, 11], [8, 11], [6, 11], [9, 11]], nids: [[5, 3], [10, 3], [1, 6], [14, 6], [7, 2], [8, 9], [3, 7], [12, 7]], foyers: [[8, 0.6, 5.4, 3.2], ...Array.from({ length: 5 }, () => [0, -99, 0, 1])], sol: { allees: [[0, 5, 16, 8], [7, 8, 9, 13]], trottoirs: [], ronds: [{ x: 8, z: 5.4, r: 3.4 }] }, decor: () => decor };
}

// ---------- ce que le moteur demande ----------
export const dose = (E: Etat) => mission(E)?.dose?.[E.heros.length - 2] ?? 0;
export const mission = (E: Etat) => (E.mission ? MISSIONS[E.mission.id - 1] : undefined);
export function commenceMission(E: Etat, id: number) { installe(E); E.mission = { id, etape: 0, n: 0, sites: [], porte: {}, vu: [] }; MISSIONS[id - 1].prepare(E); cases(E); for (const h of E.heros) if (!libreDecor(h.c)) throw Error('départ bouché'); E.ennemis = E.ennemis.filter((e) => { if (libreDecor(e.c)) return true; const k = proche(E, e.c)[0]; if (k === undefined) return false; e.c = k; return true; });
  const d = dose(E), n = Math.round(Math.abs(d) * E.heros.length); for (let i = 0; i < n; i++) { if (d > 0) { const c = P.nids[(E.graine + i * 5) % P.nids.length]; surgit(E, 'mouche', cl(...c), []); } else { const k = E.ennemis.findIndex((e) => !ENNEMIS[e.t].boss); if (k >= 0) E.ennemis.splice(k, 1); } }
  for (const e of E.ennemis) e.repondu = false;
  // l'objectif facultatif de la mission
  if (id === 7) { const c = proche(E, en(1, 2, 9), 0)[0]; E.escorte = { profil: 'blesse', c, sortie: en(1, 8, 8), pv: 3, soigne: false, avec: null, garde: false, aide: false, etat: 'attente', objectif: 'bonus' }; }
  ajouteBonus(E, FACULTATIFS[id - 1], id === 5 || id === 7 ? [] : lieuxBonus(E, id)); return E; }
export const FACULTATIFS: MissionBonus[] = ['fournil', 'marche', 'ecole', 'canal', 'lilas', 'depot', 'place', 'fontaine'];
/** Deux cases pour l'objectif facultatif : près des fours dans la cour, sinon à l'écart du chemin direct, toujours les mêmes pour une même graine. */
function lieuxBonus(E: Etat, id: number): number[] {
  const ok = (c: number) => libre(E, c) && !NIVEAU[c] && !E.mission!.sites.some((s) => ecart(s.c, c) < 2) && !E.heros.some((h) => ecart(h.c, c) < 3) && !LAMPES.some((l) => l.c === c) && !E.ennemis.some((e) => e.c === c);
  if (id === 1) { const l = CHEMINEES.map((c) => voisines(c).find(ok)); if (l.length > 1 && l[0] !== undefined && l[1] !== undefined) return [l[0], l[1]]; }
  const d = marche(E.heros[0].c), l = Array.from({ length: L * H }, (_, c) => c).filter((c) => ok(c) && d[c] > 3 && d[c] < 15), a = l[(E.graine * 31) % l.length], m = marche(a), k = l.filter((c) => m[c] > 3 && m[c] < 8);
  return [a, k[(E.graine * 17) % k.length]];
}
/** Les lieux « pleins » bloquent leur case tant qu'ils ne sont pas vidés ; ceux qui laissent un objet derrière eux la gardent. */
function cases(E: Etat) { const M = E.mission!, l = M.sites.filter((s) => s.plein && (!s.fait || s.apres)).map((s) => s.c); E.decor.lieux = l; installe(E); }
export const sitesVus = (E: Etat) => (E.mission?.sites ?? []).filter((s) => !s.fait && (s.etape === undefined || s.etape === E.mission!.etape));
/** Ce que le héros actif peut faire aux lieux voisins, avec la raison quand c'est impossible. */
export function gestes(E: Etat): { i: number; s: Site; raison: string }[] {
  const M = E.mission, h = E.actif ? heros(E, E.actif) : undefined; if (!M || !h || !debout(h)) return [];
  return sitesVus(E).filter((s) => h.c === s.c || ecart(h.c, s.c) === 1).map((s) => ({ i: M.sites.indexOf(s), s, raison: !peut(E, h.id) ? 'Plus d’action' : s.prend && M.porte[h.id] ? 'Il porte déjà quelque chose' : s.veut && M.porte[h.id] !== s.veut ? `Il faut ${OBJETS[s.veut].un}` : restantes(E, h) < s.actions ? `${s.actions} actions` : M.id === 4 && s.veut && E.heros.some((a) => !a.sorti && surPont(a.c, M.sites.indexOf(s) - 1)) ? 'Un héros est sur le pont' : '' }));
}
const surPont = (c: number, q: number) => !NIVEAU[c] && [6, 7].includes(Z(c)) && [2, 3].includes(X(c) - 11 * q);
export function interagis(E: Etat, i: number): Fait[] {
  installe(E); const M = E.mission, g = gestes(E).find((q) => q.i === i); if (!M || !g || g.raison) return []; const h = heros(E, E.actif!), s = g.s, F: Fait[] = []; for (let k = 0; k < s.actions; k++) paie(E, h); if (s.bruit) { const n = bruit(E, h, s.bruit); entendu(E, h.c, n, F); }
  if (s.prend) M.porte[h.id] = s.prend; if (s.veut) delete M.porte[h.id]; if (s.fois === undefined) s.fait = true; else s.fois++; F.push({ t: 'geste', h: h.id, c: s.c }); mission(E)!.geste?.(E, s, h, F); cases(E); h.xp += 10; if (E.suie > 0 && M.id > 1) { E.suie--; F.push({ t: 'suie', n: E.suie }); } verifie(E, F); return F;
}
/** Un héros qui tombe lâche ce qu'il porte : n'importe qui peut le ramasser. */
export function lache(E: Etat, h: Heros, F: Fait[]) { const M = E.mission, o = M?.porte[h.id]; if (!M || !o) return; delete M.porte[h.id]; M.sites.push(site(h.c, `Lâché par ${HEROS[h.id].nom}`, 'Ramasser', '●', { prend: o, modele: o === 'vivres' ? 'vivres' : 'cageots' })); F.push(dit(`${HEROS[h.id].nom} lâche ${OBJETS[o].un}.`)); }
/** Victoire immédiate : un chef vaincu, la dernière caisse posée. */
export function verifie(E: Etat, F: Fait[]) { if (!E.fin && mission(E)?.gagne?.(E)) { E.fin = 'gagne'; F.push({ t: 'fin' }); } }
export function finRonde(E: Etat, F: Fait[]) { mission(E)?.ronde?.(E, F); verifie(E, F); }
export const pasCharge = (E: Etat, h: Heros) => +!!E.mission?.porte[h.id];

/** Les trois chefs. Chacun agit à sa manière ; ses coups passent par les mêmes dés que les autres. */
export function agitChef(E: Etat, e: Ennemi, pas: number, F: Fait[]) {
  const M = E.mission, V = E.heros.filter(visible); if (!V.length) return; const pres = [...V].sort((a, b) => ecart(a.c, e.c) - ecart(b.c, e.c))[0], f = ENNEMIS[e.t];
  if (e.t === 'allumeur-noir' && M) {
    const r = E.ronde % 2 === 0 ? M.sites.filter((s) => s.fait).sort((a, b) => ecart(a.c, e.c) - ecart(b.c, e.c))[0] : undefined;
    if (r) { bouge(E, e, r.c, pas + 1, 1, F); if (!E.ennemis.includes(e)) return; if (ecart(e.c, r.c) === 1) { r.fait = false; armure(E); F.push({ t: 'signe', e: e.n, texte: 'Réverbère noirci', quoi: 'noircit' }); return; } }
  }
  if (e.t === 'chaudiere') {
    const vite = pas + 2 * +!!M?.vu.includes('pression'), d = marche(pres.c), porte = (c: number) => Math.min(...PAROIS.flatMap((m, i) => (E.decor.trous.includes(i) || (m.a !== c && m.b !== c) ? [] : [d[m.a === c ? m.b : m.a]])), 999), ici = porte(e.c);
    if (ici + 3 < d[e.c]) { const i = PAROIS.findIndex((m, k) => !E.decor.trous.includes(k) && (m.a === e.c || m.b === e.c) && d[m.a === e.c ? m.b : m.a] === ici); E.decor.trous.push(i); installe(E); F.push({ t: 'decor', quoi: 'perce', i, e: e.n }); bouge(E, e, pres.c, 2, 1, F); } else bouge(E, e, pres.c, vite, 1, F);
    if (!E.ennemis.includes(e)) return; for (const h of E.heros.filter((q) => visible(q) && atteint(e.c, q.c, 1)).slice(0, 2)) blesse(E, e, h, F); return;
  }
  if (e.t === 'mere-suie' && !M?.vu.includes('decroche')) { const l = V.filter((h) => atteint(e.c, h.c, f.por)).sort((a, b) => a.pv - b.pv)[0]; if (l) blesse(E, e, l, F); return; }
  bouge(E, e, pres.c, pas, f.por, F); if (!E.ennemis.includes(e)) return; const c = V.filter((h) => atteint(e.c, h.c, f.por)).sort((a, b) => ecart(a.c, e.c) - ecart(b.c, e.c) || a.pv - b.pv)[0]; if (c) blesse(E, e, c, F);
}
