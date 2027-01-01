// Horde en ligne. L'hôte tient la partie et arbitre chaque geste ; les autres envoient leurs gestes et reçoivent l'état d'après, avec les faits à animer.
// Aucun serveur : les messages passent par les relais chiffrés de utils/salon.ts. Ici, ni règle ni 3D.
import { computed, ref, shallowRef } from 'vue';
import { codeValide, nouveauCode, nouvelId, ouvrirSalon, type Salon } from '~/utils/salon';
import type { Coup, Ordre } from './essai-mission/ordres';
import type { Difficulte } from './essai-mission/regles';
import type { Duree, Foule } from './essai-mission/plateaux';
import type { Decor } from './essai-mission/biomes';

/** À augmenter quand l'état ou les gestes changent : deux versions différentes ne jouent pas ensemble. */
export const VERSION = 1;
export const MAX_JOUEURS = 6, MAX_HEROS = 4;
export const TEINTES_JOUEURS = ['#ffbc37', '#56e3da', '#ff8d7a', '#b58bf5', '#8fdc7a', '#7ab6ff'];
export interface Joueur { id: string; nom: string; coul: number; la: boolean }
export interface Choix { mode: 'libre' | 'mission' | 'reprise'; mission: number; carte: string; duree: Duree; foule: Foule; decor: Decor; niveau: number; difficulte: Difficulte }
export interface Gain { id: string; n: number; niveau: number; monte: boolean }
/** Ce que tout le monde voit du salon. `qui` : le joueur de chaque héros. `n` : numéro du dernier coup. `equipe` : les seuls héros permis, pour une mission reprise. */
export interface Salle { v: number; hote: string; phase: 'salon' | 'jeu'; joueurs: Joueur[]; qui: Record<string, string>; choix: Choix; equipe: string[] | null; n: number; g: string; gains: Gain[] | null }
export interface Garde { code: string; moi: string; nom: string; quand: number }
export interface GardeHote extends Garde { salle: Salle; coup: Coup | null }

const lis = <T>(cle: string): T | null => { try { return JSON.parse(localStorage.getItem(cle) ?? 'null'); } catch { return null; } };
const ecris = (cle: string, v: unknown) => { try { if (v) localStorage.setItem(cle, JSON.stringify(v)); else localStorage.removeItem(cle); } catch { /* stockage refusé */ } };
const HOTE = 'horde-hote-v1', INVITE = 'horde-invite-v1', NOM = 'horde-pseudo', VIE = 24 * 3600e3;
const frais = <T extends Garde>(g: T | null) => (g && codeValide(g.code) && Date.now() - g.quand < VIE ? g : null);
export const gardeHote = () => { const g = frais(lis<GardeHote>(HOTE)); return g?.salle?.v === VERSION ? g : null; }, gardeInvite = () => frais(lis<Garde>(INVITE)), pseudo = () => lis<string>(NOM) ?? '';
export const propre = (nom: unknown) => String(nom ?? '').replace(/\s+/g, ' ').trim().slice(0, 16);

async function serre(o: unknown) { const b = new Uint8Array(await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); }
const desserre = async <T>(z: string): Promise<T> => JSON.parse(await new Response(new Blob([Uint8Array.from(atob(z), (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text());

/** Deux onglets du même navigateur ne doivent pas se prendre pour le même joueur. */
function unOnglet(moi: () => string | null) { const c = new BroadcastChannel('horde-onglets'); let pris = false; c.onmessage = ({ data: d }) => { if (d.q && d.q === moi()) c.postMessage({ r: d.q }); else if (d.r) pris = true; }; return { libre: async (id: string) => { pris = false; c.postMessage({ q: id }); await new Promise((f) => setTimeout(f, 150)); return !pris; }, ferme: () => c.close() }; }

interface Branchement {
  /** L'hôte joue ce geste. Rend le coup, ou `null` s'il est refusé. */
  arbitre: (o: Ordre, heros: string | null, joueur: string) => Coup | null;
  /** Un coup à montrer. `net` : sans animation, on vient d'arriver ou on a raté quelque chose. */
  recoit: (c: Coup, net: boolean, partie: string) => void;
  /** La partie est finie ou arrêtée, tout le monde revient au salon. */
  auSalon: () => void;
  refus: (pourquoi: string) => void;
}
export function useLigne(B: Branchement) {
  const salle = shallowRef<Salle | null>(null), code = ref(''), moi = ref(''), hote = ref(false), branche = ref(false), hoteCache = ref(false), entendu = ref(0), maintenant = ref(Date.now()), probleme = ref(''), attend = ref(false);
  let S: Salon | null = null, bat: ReturnType<typeof setInterval> | undefined, dernier: Coup | null = null, serie = 0, essai: ReturnType<typeof setTimeout> | undefined, retard = 0, enAttente = new Map<number, Coup>(), patience: ReturnType<typeof setTimeout> | undefined, partie = '', recu = 0, chaine: Promise<void> = Promise.resolve();
  const vus = new Map<string, { t: number; cache: boolean }>(), onglet = typeof document === 'undefined' ? null : unOnglet(() => (salle.value || code.value ? moi.value : null));
  const actif = computed(() => !!code.value), nom = ref('');
  const joueur = (id?: string) => salle.value?.joueurs.find((j) => j.id === id) ?? null, de = (heros: string) => joueur(salle.value?.qui[heros]), aMoi = (heros: string) => !actif.value || salle.value?.qui[heros] === moi.value;
  const hoteLa = computed(() => hote.value || !salle.value || maintenant.value - entendu.value < (hoteCache.value ? 90000 : 18000));

  // ---------- l'hôte ----------
  const sauve = () => { if (hote.value && salle.value) ecris(HOTE, { code: code.value, moi: moi.value, nom: nom.value, quand: Date.now(), salle: salle.value, coup: dernier && { ...dernier, F: [] } } satisfies GardeHote); };
  const publie = () => { if (hote.value && salle.value) void S?.envoyer({ t: 'salle', s: salle.value, cache: document.hidden }); };
  /** À chaque connexion, l'hôte redit où on en est. */
  const annonce = () => { publie(); if (salle.value?.phase === 'jeu' && dernier) enOrdre(() => diffuse('etat', dernier!)); };
  /** Change le salon et le dit à tous. */
  const regle = (f: (s: Salle) => void) => { if (!hote.value || !salle.value) return; const s: Salle = JSON.parse(JSON.stringify(salle.value)); f(s); salle.value = s; sauve(); publie(); };
  const presence = () => { if (!salle.value) return; const la = (j: Joueur) => j.id === moi.value || Date.now() - (vus.get(j.id)?.t ?? 0) < (vus.get(j.id)?.cache ? 90000 : 16000); if (salle.value.joueurs.some((j) => la(j) !== j.la)) regle((s) => { for (const j of s.joueurs) j.la = la(j); }); };
  const diffuse = async (t: 'coup' | 'etat', c: Coup) => { const s = salle.value!, z = await serre(t === 'etat' ? { ...c, F: [] } : c); void S?.envoyer({ t, s, n: s.n, g: s.g, z }); };
  /** Les envois gardent leur ordre, même si la compression d'un coup prend plus longtemps. */
  const enOrdre = (f: () => Promise<void>) => { chaine = chaine.then(f).catch((e) => console.error(e)); };
  function joueChez(o: Ordre, heros: string | null, id: string) { const c = B.arbitre(o, heros, id); if (!c || !salle.value) return false; dernier = c; regle2((s) => { s.n++; }); enOrdre(() => diffuse('coup', c)); B.recoit(c, false, salle.value.g); return true; }
  const regle2 = (f: (s: Salle) => void) => { const s: Salle = JSON.parse(JSON.stringify(salle.value)); f(s); salle.value = s; sauve(); };
  /** L'hôte lance une partie : tous reçoivent l'état de départ. */
  function commence(c: Coup) { dernier = c; regle2((s) => { s.phase = 'jeu'; s.n++; s.g = nouvelId(); s.gains = null; }); enOrdre(() => diffuse('etat', c)); return salle.value!.g; }
  const arrete = () => { dernier = null; regle((s) => { s.phase = 'salon'; for (const id of Object.keys(s.qui)) if (!s.joueurs.find((j) => j.id === s.qui[id])?.la) delete s.qui[id]; }); };
  function chezHote(o: any) {
    const s = salle.value; if (!s || typeof o.id !== 'string' || o.id === moi.value) return;
    if (o.t === 'parti') { vus.delete(o.id); if (s.phase === 'salon') regle((q) => { q.joueurs = q.joueurs.filter((j) => j.id !== o.id); for (const h in q.qui) if (q.qui[h] === o.id) delete q.qui[h]; }); else presence(); return; }
    if (o.t === 'ici') {
      if (o.v !== VERSION) return void S?.envoyer({ t: 'non', pour: o.id, fatal: true, raison: 'Ta page et celle de l’hôte n’ont pas la même version du jeu. Rechargez-la tous les deux.' });
      const nouveau = !s.joueurs.some((j) => j.id === o.id), n0 = propre(o.nom) || 'Joueur'; vus.set(o.id, { t: Date.now(), cache: !!o.cache });
      if (nouveau) {
        // le même pseudo, absent : c'est lui qui revient d'un autre appareil
        const ancien = s.joueurs.find((j) => j.nom.toLowerCase() === n0.toLowerCase() && !j.la && j.id !== moi.value);
        if (!ancien && s.joueurs.length >= MAX_JOUEURS) return void S?.envoyer({ t: 'non', pour: o.id, fatal: true, raison: 'Le salon est complet.' });
        regle((q) => { if (ancien) { const j = q.joueurs.find((x) => x.id === ancien.id)!; j.id = o.id; j.la = true; for (const h in q.qui) if (q.qui[h] === ancien.id) q.qui[h] = o.id; return; } let nom2 = n0; for (let i = 2; q.joueurs.some((j) => j.nom.toLowerCase() === nom2.toLowerCase()); i++) nom2 = `${n0.slice(0, 13)} ${i}`; const coul = TEINTES_JOUEURS.findIndex((_, i) => !q.joueurs.some((j) => j.coul === i)); q.joueurs.push({ id: o.id, nom: nom2, coul, la: true }); });
      } else presence();
      if (nouveau || o.n === 0) { if (s.phase === 'jeu' && dernier) enOrdre(() => diffuse('etat', dernier!)); else if (!nouveau) publie(); } return;
    }
    if (!s.joueurs.some((j) => j.id === o.id)) return; vus.set(o.id, { t: Date.now(), cache: false });
    if (o.t === 'heros') prendHeros(o.h, o.id); else if (o.t === 'etat?') { if (s.phase === 'jeu' && dernier) enOrdre(() => diffuse('etat', dernier!)); else publie(); }
    else if (o.t === 'ordre') { const tard = o.n !== s.n && o.o?.[0] !== 'voie'; if (s.phase !== 'jeu' || tard || !joueChez(o.o, o.h, o.id)) void S?.envoyer({ t: 'non', pour: o.id, n: s.n, raison: tard ? 'Un autre joueur a agi juste avant toi.' : 'Ce geste n’est plus possible.' }); }
  }
  /** Prend un héros libre, le rend, ou reprend celui d'un joueur absent. L'hôte peut aussi le donner à quelqu'un. */
  function prendHeros(h: string, id: string, force = false) {
    if (!hote.value) return void S?.envoyer({ t: 'heros', id: moi.value, h }); const s = salle.value!; if (typeof h !== 'string' || !/^[a-z]+$/.test(h)) return; const a = s.qui[h], absent = !!a && !s.joueurs.find((j) => j.id === a)?.la;
    if (s.phase === 'jeu') { if (a !== id && (force || absent || !a)) regle((q) => { q.qui[h] = id; }); return; }
    if (a === id) regle((q) => { delete q.qui[h]; }); else if ((!a || absent || force) && (a || Object.keys(s.qui).length < MAX_HEROS) && (!s.equipe || s.equipe.includes(h))) regle((q) => { q.qui[h] = id; });
  }

  // ---------- l'invité ----------
  const demandeEtat = () => void S?.envoyer({ t: 'etat?', id: moi.value });
  const ici = (n = recu) => void S?.envoyer({ t: 'ici', v: VERSION, id: moi.value, nom: nom.value, cache: document.hidden, n });
  function avance(net = false) { clearTimeout(patience); while (enAttente.has(recu + 1)) { const c = enAttente.get(recu + 1)!; enAttente.delete(++recu); B.recoit(c, net, partie); net = false; } if (enAttente.size) patience = setTimeout(() => { const n = Math.max(...enAttente.keys()), c = enAttente.get(n)!; enAttente.clear(); recu = n; B.recoit(c, true, partie); avance(); }, 900); }
  async function chezInvite(o: any) {
    if (o.t === 'non') { if (o.pour !== moi.value) return; attend.value = false; clearTimeout(essai); if (o.fatal) { const r = o.raison; quitte(false); probleme.value = r; return; } B.refus(o.raison); if (o.n !== undefined && o.n > recu) retard ||= Date.now(); return; }
    entendu.value = Date.now(); if (o.t === 'salle') hoteCache.value = !!o.cache; if (o.t === 'ferme') { quitte(false); probleme.value = 'L’hôte a fermé le salon.'; B.auSalon(); return; } const s = o.s as Salle; if (!s || s.v !== VERSION) return;
    const avant = salle.value; if (!avant || s.n >= avant.n) salle.value = s;
    if (o.t === 'salle') { if (s.phase === 'salon') { enAttente.clear(); partie = ''; recu = s.n; if (avant?.phase === 'jeu') B.auSalon(); } else if (s.n > recu || s.g !== partie) { if (!retard) retard = Date.now(); else if (Date.now() - retard > 2500) { retard = 0; demandeEtat(); } } else retard = 0; return; }
    if (o.n <= recu && o.g === partie) return; const c = await desserre<Coup>(o.z); retard = 0; attend.value = false; clearTimeout(essai);
    if (o.t === 'etat' || o.g !== partie) { if (o.n < recu) return; enAttente.clear(); partie = o.g; recu = o.n; B.recoit(c, true, partie); } else { enAttente.set(o.n, c); avance(); }
  }

  // ---------- commun ----------
  /** Un geste d'ici : arbitré tout de suite chez l'hôte, envoyé chez les autres. */
  function ordonne(o: Ordre, heros: string | null) {
    if (hote.value) { if (!joueChez(o, heros, moi.value)) B.refus('Ce geste n’est plus possible.'); return; }
    if (attend.value || !salle.value) return; attend.value = true; const n = ++serie; void S?.envoyer({ t: 'ordre', id: moi.value, o, h: heros, n: recu }); clearTimeout(essai); essai = setTimeout(() => { if (attend.value && n === serie) { attend.value = false; demandeEtat(); B.refus('L’hôte ne répond pas. Réessaie dans un instant.'); } }, 8000);
  }
  async function ouvre(c: string) {
    probleme.value = ''; code.value = c; ecris(NOM, nom.value); entendu.value = Date.now(); const etait = S; etait?.fermer(); history.replaceState(history.state, '', `#${c}`);
    try { const s = await ouvrirSalon('horde', c, hote.value, (o) => { if (S !== s) return; if (hote.value) chezHote(o); else void chezInvite(o).catch((e) => console.error(e)); }, (oui) => { branche.value = oui; if (oui && S) (hote.value ? annonce() : ici(0)); }); if (code.value !== c) { s.fermer(); return; } S = s; if (s.ouvert()) (hote.value ? annonce() : ici(0)); }
    catch { code.value = ''; probleme.value = 'Le salon ne s’ouvre pas. Vérifie ta connexion, puis réessaie.'; return; }
    clearInterval(bat); bat = setInterval(() => { maintenant.value = Date.now(); if (!S?.ouvert()) return; if (hote.value) { presence(); publie(); } else ici(salle.value ? recu : 0); }, 5000);
  }
  const identite = async (id?: string) => { moi.value = ''; return id && await (onglet?.libre(id) ?? true) ? id : nouvelId(); };
  async function cree(pseudo0: string, choix: Choix) { nom.value = propre(pseudo0) || 'Hôte'; hote.value = true; moi.value = nouvelId(); dernier = null; salle.value = { v: VERSION, hote: moi.value, phase: 'salon', joueurs: [{ id: moi.value, nom: nom.value, coul: 0, la: true }], qui: {}, choix, equipe: null, n: 0, g: '', gains: null }; const c = nouveauCode(); code.value = c; sauve(); await ouvre(c); }
  /** L'hôte a rechargé sa page : la partie repart de la sauvegarde. */
  async function reprendHote(g: GardeHote) { if (!await (onglet?.libre(g.moi) ?? true)) { probleme.value = 'Cette partie est déjà ouverte dans un autre onglet.'; return null; } nom.value = g.nom; hote.value = true; moi.value = g.moi; dernier = g.coup; salle.value = g.salle; code.value = g.code; regle2((s) => { s.n++; for (const j of s.joueurs) j.la = j.id === g.moi; }); void ouvre(g.code); return g.coup; }
  async function rejoint(c: string, pseudo0: string) { const g = gardeInvite(); nom.value = propre(pseudo0) || 'Joueur'; hote.value = false; salle.value = null; recu = 0; partie = ''; enAttente.clear(); attend.value = false; const id = await identite(g?.code === c ? g.moi : undefined); moi.value = id; ecris(INVITE, { code: c, moi: id, nom: nom.value, quand: Date.now() } satisfies Garde); await ouvre(c); }
  /** Quitte le salon. `dit` : prévenir les autres. L'hôte garde sa partie, sauf s'il ferme le salon pour de bon. */
  function quitte(dit = true, pourDeBon = false) { if (dit && S) void S.envoyer(hote.value ? { t: pourDeBon ? 'ferme' : 'salle', s: salle.value } : { t: 'parti', id: moi.value }); if (hote.value) { if (pourDeBon) ecris(HOTE, null); else sauve(); } else if (salle.value?.phase !== 'jeu') ecris(INVITE, null); clearInterval(bat); clearTimeout(essai); clearTimeout(patience); S?.fermer(); S = null; code.value = ''; salle.value = null; hote.value = false; branche.value = false; attend.value = false; dernier = null; partie = ''; recu = 0; enAttente = new Map(); vus.clear(); history.replaceState(history.state, '', location.pathname); }
  const cache = () => { if (S && code.value) (hote.value ? publie() : ici()); };
  const surveille = () => document.addEventListener('visibilitychange', cache), ferme = () => { document.removeEventListener('visibilitychange', cache); clearInterval(bat); clearTimeout(essai); clearTimeout(patience); sauve(); S?.fermer(); S = null; onglet?.ferme(); };
  return { salle, code, moi, hote, branche, probleme, attend, actif, hoteLa, joueur, de, aMoi, regle, commence, arrete, prendHeros, ordonne, cree, reprendHote, rejoint, quitte, surveille, ferme };
}
export type Ligne = ReturnType<typeof useLigne>;
