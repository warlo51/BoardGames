// Dessins des compétences qui n'ont pas encore d'illustration (cadre de 24 × 24, au trait).
import type { HerosId, Malus, SortId } from './regles';
export const DESSINS: Partial<Record<SortId | HerosId | 'talent' | 'action', string>> = {
  depart: 'M3 8h6M2 12h8M3 16h6M12.5 6l6.5 6-6.5 6',
  portiere: 'M5 21V10l6-7h8v18zM5 11.5h14M14.5 15.5H17',
  'passage-force': 'M2.5 12H16M11 6.5 16.5 12 11 17.5M20.5 4v5M20.5 15v5',
  plombee: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M5 8.5c4 2 10 2 14 0M5 15.5c4-2 10-2 14 0',
  rafle: 'M3 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0M13 12h8M18 9l3 3-3 3M3 19h18',
  cochonnet: 'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M3 3l5 5M8 4.5V8H4.5M21 21l-5-5M16 19.5V16h3.5M21 3l-5 5M16 4.5V8h3.5M3 21l5-5M8 19.5V16H4.5',
  decharge: 'M13 3 7 13h4.5L10.5 21 17 10.5h-4.5zM2.5 7.5l2.5 1M2.5 16.5l2.5-1M21.5 7.5l-2.5 1M21.5 16.5l-2.5-1',
  derivation: 'M12 8a4.5 4.5 0 0 0-2 8.5V18h4v-1.5A4.5 4.5 0 0 0 12 8M10.5 21h3M12 2v3M4.5 5l2 2M19.5 5l-2 2M2 12.5h3M19 12.5h3',
  arc: 'M2.5 12.5 7 6l1.5 7L13 4l1.5 10L18 8l3.5 5M5 19.5h2M11 19.5h2M17 19.5h2',
  fournee: 'M4 18.5V14c0-5 4-8.5 8-8.5s8 3.5 8 8.5v4.5zM8.5 9l1.5 4M13 8.5l1.5 4',
  farine: 'M7 16.5a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 7.5a4.5 4.5 0 0 1 0 9zM8 20.5h.1M12 20.5h.1M16 20.5h.1',
  pain: 'M3 16.5C3 13.5 7 12 12 12s9 1.5 9 4.5-2 3.5-9 3.5-9-.5-9-3.5M8 3.5c-1 2 1 3 0 5M12 2.5c-1 2 1 3 0 5M16 3.5c-1 2 1 3 0 5',
  talent: 'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z',
  action: 'M12 5v14M5 12h14',
};
// Les malus infligés par les zombies.
export const MAUX: Record<Malus, string> = {
  etourdi: 'M12 12a1.5 1.5 0 0 1 1.5-1.5c2 0 3 1.5 3 3.5 0 3-2.5 5-5 5-4 0-6.5-3-6.5-7 0-5 3.5-8 8-8 4 0 7 2.5 8 6',
  entrave: 'M9 4H6a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3h3M15 12h3a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3h-3M7 8h6a3 3 0 0 1 3 3v0M17 16h-6a3 3 0 0 1-3-3v0',
  saigne: 'M12 3c4 5 6.5 8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 11 8 8 12 3z',
  effroi: 'M2.5 12c3-4.5 6-6.5 9.5-6.5s6.5 2 9.5 6.5c-3 4.5-6 6.5-9.5 6.5S5.5 16.5 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
};
