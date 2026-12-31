// Horde : adresses des illustrations (public/horde/img). « mini » et « visage » sont des recadrages serrés pour les boutons.
import { ARMES, OBJETS, sortsDe } from './regles';
import { DESSINS } from './icones';
import type { ArmeId, HerosId, Objet, Sorte, SortId } from './regles';

const lien = (p: string) => `/horde/img/${p}.webp`;
const portrait = (id: HerosId) => id === 'tiago' ? 'tiago-fournil' : id;
export const ACCUEIL = lien('accueil'), ACCUEIL_LARGE = lien('accueil-large'), VICTOIRE = lien('victoire'), DEFAITE = lien('defaite');
export const imgHeros = (id: HerosId) => lien(`heros/${portrait(id)}`);
export const visageHeros = (id: HerosId) => lien(`heros/${portrait(id)}-visage`);
export const imgZombie = (s: Sorte) => lien(`zombies/${s}`);
export const visageZombie = (s: Sorte) => lien(`zombies/${s}-visage`);
export const imgArme = (a: ArmeId, mini = false) => lien(`armes/${a}${mini ? '-mini' : ''}`);
export const imgObjet = (o: Objet, mini = false) => lien(`objets/${o}${mini ? '-mini' : ''}`);
// Un sort porte son nom ; un coup d'éclat, celui de son héros.
export const imgPouvoir = (k: SortId | HerosId, mini = false) => lien(`pouvoirs/${k}${mini ? '-mini' : ''}`);
const VAGUE: Record<string, string> = { Silence: 'silence', Procession: 'procession', Débandade: 'debandade', 'Messe noire': 'messe-noire', Cordon: 'cordon', 'Grande extinction': 'grande-extinction' };
export const imgVague = (nom: string) => (VAGUE[nom] ? lien(`vagues/${VAGUE[nom]}`) : '');

// Les images d'une partie, de la plus urgente à la moins urgente, chargées une par une pendant que l'on joue.
const deja = new Set<string>();
export async function precharger(equipe: HerosId[]) {
  if ((navigator as any).connection?.saveData) return;
  const liste = [
    ...equipe.flatMap((id) => [id, ...sortsDe(id)]).filter((k) => !DESSINS[k]).map((k) => imgPouvoir(k)), ...Object.keys(VAGUE).map(imgVague),
    ...(Object.keys(OBJETS) as Objet[]).map((o) => imgObjet(o)), ...(Object.keys(ARMES) as ArmeId[]).map((a) => imgArme(a)), VICTOIRE, DEFAITE,
  ];
  for (const src of liste) {
    if (deja.has(src)) continue;
    deja.add(src);
    await new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = src; });
  }
}
