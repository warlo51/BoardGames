// Intrigues à Venise : les cartes du jeu. Les valeurs « id » sont celles gardées dans le localStorage.
export const PERSOS = [
  { id: 'Lord_Fiddlebottom', nom: 'Lord Fiddlebottom', lettre: 'F', img: '/IAV/perso/lord_fiddlebottom.jpg' },
  { id: 'Col_Bubble', nom: 'Col. Bubble', lettre: 'B', img: '/IAV/perso/col_bubble.jpg' },
  { id: 'Madame_Zsa_Zsa', nom: 'Mme Zsa Zsa', lettre: 'Z', img: '/IAV/perso/ZsaZsa.jpg' },
  { id: 'Agent_X', nom: 'Agent X', lettre: 'X', img: '/IAV/perso/agent_x.jpg' },
];
export const SILHOUETTES = [
  { id: 'Grand&Costaud', nom: 'Grand et costaud', img: '/IAV/body/body_grand_gros.jpg' },
  { id: 'Grand&Mince', nom: 'Grand et mince', img: '/IAV/body/body_grand.jpg' },
  { id: 'Petit&Mince', nom: 'Petit et mince', img: '/IAV/body/body_petit.jpg' },
  { id: 'Petit&Costaud', nom: 'Petit et costaud', img: '/IAV/body/body_petit_gros.jpg' },
];
export const CODES = ['Alpha', 'Bravo', 'Charlie', 'Delta'].map((nom) => ({ id: nom[0], nom, img: `/IAV/codes/${nom[0]}.jpg` }));
export const COULEURS = [
  { id: 'Rouge', fond: '#d9483b', texte: '#ffffff' },
  { id: 'Vert', fond: '#2f8a4c', texte: '#ffffff' },
  { id: 'Jaune', fond: '#f2bd35', texte: '#14262b' },
  { id: 'Bleu', fond: '#3f74d1', texte: '#ffffff' },
];
export const COLONNES = [
  ...PERSOS.map((p) => ({ nom: p.nom, lettre: p.lettre, icone: '' })),
  ...['grand', 'maigre', 'petit', 'gros'].map((n) => ({ nom: n, lettre: '', icone: `/IAV/icons/icon_${n}.jpg` })),
];
