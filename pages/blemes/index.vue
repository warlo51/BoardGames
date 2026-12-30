<template>
  <main class="blemes">
    <canvas ref="toile" class="plateau" aria-label="Plateau de jeu en 3D" />
    <p v-if="panne" class="panne">{{ panne }} <NuxtLink to="/">Retour aux jeux</NuxtLink></p>

    <!-- Accueil -->
    <section v-if="ecran === 'accueil' && pret" class="accueil">
      <div class="colonne">
        <NuxtLink to="/" class="lien">Tous les jeux</NuxtLink>
        <h1 class="plaque"><small>Quartier Saint-Loup</small>Rue des Blêmes</h1>
        <p class="accroche">Coupure de courant, zombies dehors. Rallumez le quartier ensemble et attrapez le dernier bus.</p>
        <button v-if="sauvegarde" class="gros jaune" @click="reprendre">Reprendre la partie, tour {{ sauvegarde.tour }}</button>

        <h2>Votre équipe <span>2 à 4 héros</span></h2>
        <ul class="equipe">
          <li v-for="id in ORDRE" :key="id" :class="{ pris: choix[id].pris }" :style="{ '--c': HEROS[id].couleur }">
            <button :aria-pressed="choix[id].pris" @click="basculer(id)">
              <img :src="portraits[`${id}-pied`]" alt=""><b>{{ HEROS[id].nom }}</b><span>{{ HEROS[id].metier }}</span><em>{{ HEROS[id].don }}</em>
            </button>
            <input v-if="choix[id].pris" v-model="choix[id].joueur" maxlength="12" :aria-label="`Qui joue ${HEROS[id].nom} ?`" placeholder="Qui joue ?">
          </li>
        </ul>

        <h2>Difficulté</h2>
        <div class="niveaux" role="radiogroup" aria-label="Difficulté">
          <button v-for="(n, k) in NIVEAUX" :key="k" role="radio" :aria-checked="niveau === k" @click="niveau = k as Niveau"><b>{{ n.nom }}</b><span>{{ n.texte }}</span></button>
        </div>
        <button class="gros" :class="{ jaune: !sauvegarde }" @click="commencer">Nouvelle partie</button>
        <button class="gros discret" @click="regles = true">Comment jouer</button>
      </div>
    </section>

    <!-- Partie -->
    <template v-if="ecran === 'jeu' && etat">
      <header class="haut">
        <button class="rond" aria-label="Menu" @click="menu = true"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
        <button class="mission" @click="voirBut"><b>{{ but.titre }}</b><span>{{ but.detail }}</span></button>
        <div class="heure" :class="{ tard: reste <= 3 }"><b>{{ heure }}</b><span>{{ reste > 1 ? `bus : ${reste} tours` : 'dernier tour !' }}</span></div>
      </header>

      <p v-if="message" class="message" role="status">{{ message }}</p>

      <footer ref="bas" class="bas">
        <ul class="onglets">
          <li v-for="h in etat.heros" :key="h.id"><button :class="{ actif: h.id === choisi, sol: h.sol, monte: h.monte }" :style="{ '--c': HEROS[h.id].couleur }" :disabled="occupe" @click="choisir(h.id)">
            <img :src="portraits[h.id]" alt="">
            <span class="qui"><b>{{ h.joueur || HEROS[h.id].nom }}</b><i v-if="h.monte">dans le bus</i><i v-else-if="h.sol">à terre, {{ h.sol - 1 }} tour{{ h.sol > 2 ? 's' : '' }}</i><i v-else class="coeurs" :aria-label="`${h.pv} cœurs`"><s v-for="n in pvMax(etat)" :key="n" :class="{ vide: n > h.pv }" /></i></span>
            <em v-if="etat.phase === 'jouer' && h.des.length">{{ h.des.length }}</em>
          </button></li>
        </ul>

        <div v-if="etat.phase === 'lancer'" class="tiroir centre">
          <button class="gros jaune" :disabled="occupe" @click="lancerLesDes">{{ occupe ? 'Ça roule…' : 'Lancer les dés' }}</button>
        </div>
        <div v-else-if="heros" class="tiroir">
          <div class="ligne">
            <div class="des" :style="{ '--c': HEROS[heros.id].couleur }">
              <button v-for="(d, i) in heros.des" :key="i" class="de" :class="{ garde: pris.includes(i) }" :aria-pressed="pris.includes(i)" :aria-label="`Dé de ${d}`" @click="prendre(i)"><BlemesDe :n="d" /></button>
              <p v-if="!heros.des.length">{{ heros.monte ? 'À l’abri dans le bus.' : heros.sol ? 'À terre : un ami doit venir le relever (dé de 4 ou plus).' : 'Plus de dés pour ce tour.' }}</p>
            </div>
            <button class="rond" aria-label="Annuler la dernière action" :disabled="!passe.length || occupe" @click="annuler"><svg viewBox="0 0 24 24"><path d="M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3" /></svg></button>
          </div>
          <div v-if="actions.length || heros.sac.length" class="ligne defile">
            <button v-for="g in actions" :key="g.genre + g.index" class="action" :disabled="occupe || !peut(g)" @click="faire(g)">{{ NOMS[g.genre] }}<i>{{ g.besoin > 1 ? `${g.besoin}+` : 'tout dé' }}</i></button>
            <button v-for="(o, i) in heros.sac" :key="o + i" class="objet" :class="{ vise: visee && o === 'petard' }" :disabled="occupe" @click="prendreObjet(o)"><span :class="['icone', o]" />{{ OBJETS[o].nom }}</button>
          </div>
          <button class="gros" :class="{ jaune: !desRestants }" :disabled="occupe" @click="finirTour">{{ horde ? 'Les Blêmes avancent…' : 'Finir le tour' }}<small v-if="desRestants && !occupe">{{ desRestants }} dé{{ desRestants > 1 ? 's' : '' }} non joué{{ desRestants > 1 ? 's' : '' }}</small></button>
        </div>
      </footer>

      <div v-if="trouvaille" class="voile" @click="trouvaille = null">
        <div class="carte" role="dialog" aria-modal="true"><span :class="['icone', trouvaille]" /><b>{{ OBJETS[trouvaille].nom }}</b><p>{{ OBJETS[trouvaille].texte }}</p><button class="gros jaune">Dans le sac</button></div>
      </div>

      <div v-if="etat.phase === 'fin' && !occupe" class="voile">
        <div class="carte fin" role="dialog" aria-modal="true">
          <h2 class="plaque"><small>{{ NIVEAUX[etat.niveau].nom }}</small>{{ etat.gagne ? 'Sauvés !' : 'Perdu dans le noir' }}</h2>
          <p>{{ etat.raison }}</p>
          <p>{{ etat.tour }} tour{{ etat.tour > 1 ? 's' : '' }}, {{ etat.tues }} Blême{{ etat.tues > 1 ? 's' : '' }} éliminé{{ etat.tues > 1 ? 's' : '' }}, {{ etat.fusibles }} fusible{{ etat.fusibles > 1 ? 's' : '' }} posé{{ etat.fusibles > 1 ? 's' : '' }}.</p>
          <ul><li v-for="h in etat.heros" :key="h.id"><img :src="portraits[h.id]" alt=""><b>{{ h.joueur || HEROS[h.id].nom }}</b><span>{{ h.cran }} de cran</span></li></ul>
          <button class="gros jaune" @click="commencer">Rejouer</button><button class="gros discret" @click="quitter">Changer d’équipe</button>
        </div>
      </div>
    </template>

    <div v-if="menu" class="voile" @click.self="menu = false">
      <div class="carte" role="dialog" aria-modal="true" aria-label="Menu">
        <button class="gros jaune" @click="menu = false">Continuer</button>
        <button class="gros" @click="regles = true">Comment jouer</button>
        <button class="gros" @click="couperSon">{{ muet ? 'Remettre le son' : 'Couper le son' }}</button>
        <button class="gros" @click="vite = !vite">{{ vite ? 'Blêmes : vitesse rapide' : 'Blêmes : vitesse normale' }}</button>
        <button class="gros discret" @click="menu = false; quitter()">Quitter, la partie est gardée</button>
      </div>
    </div>
    <div v-if="regles" class="voile" @click.self="regles = false"><div class="carte longue" role="dialog" aria-modal="true" aria-label="Règles"><BlemesRegles :portraits="portraits" /><button class="gros jaune colle" @click="regles = false">J’ai compris</button></div></div>
  </main>
</template>

<script setup lang="ts">
import * as R from '@/utils/blemes/regles';
import type { Bleme, Case, Etat, Fait, Geste, HerosId, Niveau, Objet } from '@/utils/blemes/regles';
import type { Scene, Tape } from '@/utils/blemes/scene';
import { creerSons } from '@/utils/blemes/sons';
import BlemesDe from '@/components/Blemes/De.vue';
import BlemesRegles from '@/components/Blemes/Regles.vue';

const { HEROS, NIVEAUX, OBJETS, ORDRE, pvMax } = R;
useHead({
  title: 'Rue des Blêmes',
  meta: [{ name: 'theme-color', content: '#11102a' }],
  link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,700;1,900&family=Barlow:wght@500;700&display=swap' }],
});

const CLE = 'blemes-partie', CLE_EQUIPE = 'blemes-equipe';
const NOMS: Record<Geste['genre'], string> = { fouiller: 'Fouiller', allumer: 'Rallumer', poser: 'Poser les fusibles', relever: 'Relever' };
const toile = ref<HTMLCanvasElement>(), bas = ref<HTMLElement>();
const ecran = ref<'accueil' | 'jeu'>('accueil'), pret = ref(false), panne = ref('');
const portraits = ref<Record<string, string>>({}), etat = ref<Etat | null>(null), sauvegarde = ref<Etat | null>(null);
const choix = reactive(Object.fromEntries(ORDRE.map((id) => [id, { pris: true, joueur: '' }])) as Record<HerosId, { pris: boolean; joueur: string }>);
const niveau = ref<Niveau>('balade'), choisi = ref<HerosId>('nadia'), pris = ref<number[]>([]), passe = ref<string[]>([]);
const occupe = ref(false), horde = ref(false), visee = ref(false), menu = ref(false), regles = ref(false), muet = ref(false), vite = ref(false), message = ref(''), trouvaille = ref<Objet | null>(null);
let scene: Scene | undefined, minuterie: ReturnType<typeof setTimeout> | undefined;
const sons = creerSons();

const heros = computed(() => etat.value?.heros.find((h) => h.id === choisi.value));
const actions = computed(() => (etat.value && heros.value ? R.gestes(etat.value, heros.value) : []));
const desRestants = computed(() => etat.value?.heros.reduce((n, h) => n + h.des.length, 0) ?? 0);
const reste = computed(() => (etat.value ? R.dernierTour(etat.value) - etat.value.tour + 1 : 0));
const heure = computed(() => { const m = 23 * 60 + 40 + (etat.value ? etat.value.tour - 1 : 0) * 10; return `${Math.floor(m / 60) % 24} h ${String(m % 60).padStart(2, '0')}`; });
const but = computed(() => {
  const e = etat.value!;
  if (e.courant) return { titre: 'Tous au bus !', detail: `${e.heros.filter((h) => h.monte).length} sur ${e.heros.length} à bord` };
  const enMain = e.heros.reduce((n, h) => n + h.sac.filter((o) => o === 'fusible').length, 0);
  if (enMain && e.fusibles + enMain >= 3) return { titre: 'Portez les fusibles', detail: `au transformateur, ${e.fusibles} sur 3 posés` };
  return { titre: 'Trouvez 3 fusibles', detail: `${e.fusibles + enMain} trouvé${e.fusibles + enMain > 1 ? 's' : ''}, ${e.fusibles} posé${e.fusibles > 1 ? 's' : ''}` };
});
const peut = (g: Geste) => !!heros.value && !!R.choisirDes(heros.value, g.besoin, pris.value, true);

function dire(t: string, duree = 3200) { message.value = t; clearTimeout(minuterie); minuterie = setTimeout(() => { message.value = ''; }, duree); }
function garder() { try { if (etat.value && etat.value.phase !== 'fin') localStorage.setItem(CLE, JSON.stringify(etat.value)); else localStorage.removeItem(CLE); } catch { /* stockage refusé : on joue sans */ } }

// Montre ce que le héros choisi peut faire.
function reperer() {
  const e = etat.value, h = heros.value;
  if (!scene || !e) return;
  const m = { cases: [] as number[], cibles: new Map<number, boolean>(), gestes: [] as Case[], heros: h && !h.monte ? h.id : null, visee: visee.value };
  if (e.phase === 'jouer' && h && R.actif(h)) {
    if (visee.value) { for (let y = 0; y < R.H; y++) for (let x = 0; x < R.L; x++) if (Math.hypot(x - h.x, y - h.y) <= 5 && R.voit(h, { x, y })) m.cases.push(y * R.L + x); }
    else if (h.des.length) {
      if (pris.value.length < 2) m.cases = [...R.portee(e, h).keys()];
      for (const b of e.blemes) if (cible(b)) m.cibles.set(b.id, true);
      m.gestes = actions.value.filter(peut).map((g) => g.ou);
    }
  }
  scene.marquer(m);
}
function cible(b: Bleme) { const e = etat.value!, h = heros.value!, a = R.attaque(e, h, b); return !!a && !!R.choisirDes(h, Math.max(1, R.resistance(e, b) - a.bonus), pris.value); }

async function executer(avant: string, faits: Fait[] | null, refus: string, irreversible = false) {
  if (!faits) { dire(refus); return; }
  passe.value = irreversible ? [] : [...passe.value, avant];
  pris.value = []; visee.value = false; occupe.value = true;
  await scene!.jouer(faits, toRaw(etat.value!));
  occupe.value = false;
  for (const f of faits) {
    if (f.t === 'trouve') trouvaille.value = f.objet;
    if (f.t === 'cran') dire(f.niveau === 2 ? `${HEROS[f.qui].nom} prend du cran. ${HEROS[f.qui].don2}` : `${HEROS[f.qui].nom} n’a plus peur : un dé de plus à chaque tour.`, 5000);
    if (f.t === 'courant') dire('Le courant est revenu. Tout le monde au bus !', 5000);
  }
  garder();
  const h = heros.value;
  if (etat.value!.phase === 'jouer' && h && !h.des.length) { const n = etat.value!.heros.find((x) => x.des.length); if (n) await choisir(n.id); }
  else if (h && faits[0]?.t === 'marche' && !h.monte) suivre(h);
  reperer();
}
// La caméra ne suit le héros que s'il s'approche du bord de la partie visible.
function suivre(h: Case) {
  const q = scene!.projette(h.x - 7.5, 0.4, h.y - 5.5), l = innerWidth, bord = bas.value!.getBoundingClientRect();
  const plancher = bord.width < l * 0.8 ? innerHeight : bord.top;
  if (q.x < l * 0.25 || q.x > l * 0.75 || q.y < 80 + plancher * 0.2 || q.y > plancher * 0.78) scene!.viser(h);
}
const photo = () => JSON.stringify(etat.value);

async function taper(t: Tape) {
  const e = etat.value, h = heros.value;
  if (!e || !h || occupe.value || ecran.value !== 'jeu') return;
  if (e.phase !== 'jouer') { if (t.quoi === 'heros') choisir(t.id); return; }
  if (visee.value) { if (t.quoi === 'case') { const a = photo(); await executer(a, R.utiliser(e, h, 'petard', t.ou), 'Trop loin, ou caché derrière un mur.'); } return; }
  if (t.quoi === 'heros') { const g = actions.value.find((x) => x.genre === 'relever' && e.heros[x.index].id === t.id); return g ? faire(g) : choisir(t.id); }
  if (t.quoi === 'geste') { const g = actions.value.find((x) => x.ou.x === t.ou.x && x.ou.y === t.ou.y); return g && faire(g); }
  if (t.quoi === 'bleme') {
    const b = e.blemes.find((x) => x.id === t.id)!, a = R.attaque(e, h, b), n = R.BLEMES[b.sorte];
    if (!a) return dire(`${n.nom} : résistance ${R.resistance(e, b)}. Trop loin pour ${HEROS[h.id].nom}.`);
    const f = photo();
    return executer(f, R.frapper(e, h, b, pris.value), `Il faut ${Math.max(1, R.resistance(e, b) - a.bonus)} au total pour ce ${n.nom}.`);
  }
  if (t.ou.x === h.x && t.ou.y === h.y) return;
  if (!h.des.length) return dire(h.monte || h.sol ? 'Choisis un autre héros.' : 'Plus de dés pour ce héros.');
  const f = photo();
  await executer(f, R.marcher(e, h, t.ou, pris.value), R.solide(t.ou.x, t.ou.y) ? 'Avance juste à côté pour t’en servir.' : pris.value.length > 1 ? 'Un seul dé pour avancer.' : 'Trop loin pour un seul dé.');
}
async function faire(g: Geste) { const a = photo(); await executer(a, R.agir(etat.value!, heros.value!, g, pris.value), `Il faut un dé de ${g.besoin} ou plus.`, g.genre === 'fouiller' || g.genre === 'poser'); }
async function prendreObjet(o: Objet) {
  const e = etat.value!;
  if (OBJETS[o].usage === 'garde') return dire(OBJETS[o].texte);
  if (OBJETS[o].usage === 'cible') { visee.value = !visee.value; if (visee.value) dire('Touche la case où lancer le pétard.', 5000); return reperer(); }
  const a = photo();
  await executer(a, R.utiliser(e, heros.value!, o), o === 'trousse' ? 'Personne n’est blessé ici.' : 'Pas maintenant.');
}
function prendre(i: number) { if (occupe.value) return; pris.value = pris.value.includes(i) ? pris.value.filter((x) => x !== i) : [...pris.value, i]; reperer(); }
async function choisir(id: HerosId) {
  choisi.value = id; pris.value = []; visee.value = false; reperer();
  const h = heros.value; if (h && !h.monte) await scene?.viser(h);
}
function annuler() {
  const a = passe.value.at(-1); if (!a) return;
  passe.value = passe.value.slice(0, -1); etat.value = JSON.parse(a); pris.value = []; visee.value = false;
  scene!.accorder(toRaw(etat.value!)); garder(); reperer();
}
async function lancerLesDes() {
  sons.reveiller();
  const e = etat.value!; occupe.value = true;
  const essai: Etat = JSON.parse(photo()); R.lancer(essai);
  await scene!.lancerDes(essai);
  etat.value = essai; scene!.accorder(essai); occupe.value = false; passe.value = []; garder();
  const h = heros.value; await choisir(h && h.des.length ? h.id : e.heros.find(R.actif)!.id);
  if (e.tour === 1) dire('Touche une case bleue pour avancer.', 6000);
}
async function finirTour() {
  const e = etat.value!; occupe.value = horde.value = true; passe.value = []; pris.value = []; visee.value = false;
  const avant = e.tour, faits = R.tourDesBlemes(e);
  const { reglage } = scene!, v = reglage.vitesse;
  reglage.vitesse = v * (vite.value ? 2.2 : 1);
  await scene!.jouer(faits, toRaw(e));
  reglage.vitesse = v;
  occupe.value = horde.value = false; sons.tension = Math.min(1, e.blemes.length / 16 + (e.courant ? 0.3 : 0)); garder(); reperer();
  if (e.phase === 'fin') sauvegarde.value = null;
  else if (e.annonce.flat().includes('souffleur')) dire('Un Souffleur approche : pastille rouge sur le plateau.', 5000);
  else if (avant === 1) dire('Les pastilles violettes annoncent les prochains Blêmes.', 6000);
}
function voirBut() {
  const e = etat.value!; if (occupe.value) return;
  if (e.courant) { scene!.viser(R.ARRET[0]); return dire('Rejoins l’arrêt de bus, une des deux cases jaunes.'); }
  if (e.heros.some((h) => h.sac.includes('fusible'))) { scene!.viser(R.TRANSFO); return dire('Le transformateur est ici, devant la pharmacie.'); }
  scene!.viser({ x: 7, y: 5 }, 25); dire('Les fusibles sont cachés dans les coffres orange.');
}

function basculer(id: HerosId) { const n = ORDRE.filter((x) => choix[x].pris).length; if (choix[id].pris && n <= 2) return; choix[id].pris = !choix[id].pris; }
function commencer() {
  sons.reveiller();
  const equipe = ORDRE.filter((id) => choix[id].pris).map((id) => ({ id, joueur: choix[id].joueur.trim() }));
  try { localStorage.setItem(CLE_EQUIPE, JSON.stringify({ choix, niveau: niveau.value })); } catch { /* sans gravité */ }
  entrer(R.nouvellePartie(equipe, niveau.value, (Math.random() * 2 ** 31) | 0)); garder();
}
function reprendre() { sons.reveiller(); entrer(sauvegarde.value!); }
async function entrer(e: Etat) {
  etat.value = e; ecran.value = 'jeu'; choisi.value = (e.heros.find((h) => h.des.length) ?? e.heros.find(R.actif) ?? e.heros[0]).id;
  passe.value = []; pris.value = []; visee.value = false; trouvaille.value = null; message.value = ''; sons.tension = 0;
  scene!.accorder(toRaw(e)); reperer(); await nextTick(); mesurer(); scene!.cadrer(heros.value!);
}
function quitter() { garder(); sauvegarde.value = etat.value?.phase === 'fin' ? null : etat.value; ecran.value = 'accueil'; scene!.vitrine(); }
function couperSon() { muet.value = !muet.value; sons.muette(muet.value); }
function mesurer() { // place prise par le tiroir : en bas, ou à droite sur un téléphone couché
  const b = bas.value; if (!b) return;
  const couche = innerHeight <= 480 && innerWidth > innerHeight;
  scene?.marges(couche ? 0 : b.offsetHeight - 60, couche ? b.offsetWidth : 0);
}

let veilleur: ResizeObserver | undefined;
watch(bas, (b) => { veilleur?.disconnect(); if (b) veilleur?.observe(b); });
onMounted(async () => {
  try {
    const s = JSON.parse(localStorage.getItem(CLE_EQUIPE) ?? 'null'); if (s) { for (const id of ORDRE) Object.assign(choix[id], s.choix[id]); if (s.niveau in NIVEAUX) niveau.value = s.niveau; }
    sauvegarde.value = JSON.parse(localStorage.getItem(CLE) ?? 'null');
  } catch { /* sauvegarde illisible : on repart de zéro */ }
  await Promise.race([Promise.all([document.fonts.load('700 40px "Barlow Condensed"'), document.fonts.load('italic 900 40px "Barlow Condensed"')]), new Promise((ok) => setTimeout(ok, 2500))]).catch(() => {});
  try {
    const { creerScene } = await import('@/utils/blemes/scene');
    if (!toile.value) return;
    scene = creerScene(toile.value, { tape: taper, son: sons.jouer });
  } catch (e) { console.error(e); panne.value = 'Ce navigateur n’arrive pas à afficher la 3D. Essaie avec Chrome ou Safari à jour.'; return; }
  portraits.value = scene.portraits;
  scene.accorder(R.nouvellePartie(ORDRE.map((id) => ({ id, joueur: '' })), 'nuit', 4));
  veilleur = new ResizeObserver(mesurer);
  pret.value = true;
  if (import.meta.dev) Object.assign(window, { blemes: { scene, etat, choisi, occupe, trouvaille, R } });
});
onBeforeUnmount(() => { veilleur?.disconnect(); clearTimeout(minuterie); sons.arreter(); scene?.detruire(); });
</script>

<style scoped>
.blemes { --plaque: "Barlow Condensed", "Arial Narrow", sans-serif; --jaune: #ffd23f; --rouge: #e4372e; --bleu: #17469a; --nuit: #11102a; position: fixed; inset: 0; overflow: hidden; color: #fff; background: radial-gradient(90% 60% at 50% 42%, #3b3a78, #1d1b45 60%, var(--nuit)); font: 500 17px/1.4 Barlow, system-ui, sans-serif; color-scheme: dark; user-select: none; -webkit-user-select: none; }
.plateau { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; outline: none; }
.panne { position: absolute; inset: auto 16px 40%; text-align: center; }
.panne a, .lien { text-decoration: underline; text-underline-offset: 3px; }
button { touch-action: manipulation; }
button:focus-visible, input:focus-visible, a:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
button:disabled { opacity: .5; }

/* plaque de rue émaillée */
.plaque { background: var(--bleu); border: 5px solid #1e7a4c; border-radius: 6px; box-shadow: inset 0 0 0 2px #e9f3ff, 0 6px 0 #0a0920; padding: 12px 18px 14px; font: 700 clamp(40px, 12vw, 64px)/.95 var(--plaque); text-align: center; text-wrap: balance; }
.plaque small { display: block; font-size: 18px; line-height: 1.2; margin-bottom: 4px; }

.accueil { position: absolute; inset: 0; overflow-y: auto; background: linear-gradient(#11102a00 0, #11102a00 24vh, #11102ae8 46vh); }
.colonne { max-width: 560px; margin: 0 auto; padding: calc(14px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom)); display: grid; gap: 14px; }
.colonne .plaque { margin-top: 24vh; }
.lien { justify-self: start; padding: 8px 0; position: absolute; }
.accroche { font-size: 19px; text-wrap: pretty; }
h2 { font: 700 26px/1 var(--plaque); margin-top: 10px; }
h2 span { font: 500 16px Barlow, sans-serif; margin-left: 6px; }
.equipe { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.equipe li { background: #24224f; border-radius: 12px; border: 3px solid #45427f; display: grid; grid-template-rows: 1fr auto; overflow: hidden; }
.equipe li.pris { border-color: var(--c); background: #2e2b63; }
.equipe li:not(.pris) img { filter: grayscale(1) brightness(.6); }
.equipe button { display: grid; justify-items: center; align-content: start; text-align: center; padding: 6px 8px 10px; }
.equipe img { width: 130px; height: 130px; }
.equipe b { font: 700 25px/1 var(--plaque); }
.equipe span { font-size: 15px; line-height: 1.25; margin: 3px 0 6px; color: var(--jaune); }
.equipe em { font-style: normal; font-size: 15px; line-height: 1.3; }
.equipe input { min-width: 0; margin: 0 8px 8px; padding: 8px; min-height: 42px; font-size: 16px; border-radius: 8px; background: #17163a; color: #fff; text-align: center; user-select: text; -webkit-user-select: text; }
.equipe input::placeholder { color: #b9b6e6; }
.niveaux { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.niveaux button { background: #24224f; border: 3px solid #45427f; border-radius: 10px; padding: 9px 4px; }
.niveaux button[aria-checked=true] { border-color: var(--jaune); background: #2e2b63; }
.niveaux b { display: block; font: 700 20px/1.1 var(--plaque); }
.niveaux span { font-size: 14px; display: block; line-height: 1.2; }

.gros { width: 100%; min-height: 52px; padding: 8px 16px; border-radius: 12px; background: #3b3880; font: 700 23px/1.1 var(--plaque); display: flex; gap: 12px; align-items: center; justify-content: center; }
.gros small { font: 500 15px Barlow, sans-serif; }
.gros.jaune { background: var(--jaune); color: #14122b; }
.gros.discret { background: none; text-decoration: underline; text-underline-offset: 4px; }
.gros:active:not(:disabled), .rond:active:not(:disabled) { transform: translateY(1px); }

.haut { position: absolute; inset: 0 0 auto; padding: calc(8px + env(safe-area-inset-top)) 10px 0; display: flex; gap: 8px; align-items: stretch; pointer-events: none; }
.haut > * { pointer-events: auto; }
.rond { flex: none; width: 48px; height: 48px; border-radius: 12px; background: #24224f; display: grid; place-items: center; }
.rond svg { width: 26px; fill: none; stroke: #fff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.mission { flex: 1; max-width: 330px; margin: 0 auto; min-width: 0; background: var(--bleu); border-radius: 6px; border: 3px solid #1e7a4c; box-shadow: inset 0 0 0 1px #e9f3ff; padding: 2px 8px 4px; line-height: 1.15; }
.mission b { display: block; font: 700 21px/1.05 var(--plaque); }
.mission span, .heure span { font-size: 14px; display: block; line-height: 1.15; }
.heure { flex: none; width: 96px; background: #24224f; border-radius: 12px; padding: 4px 6px; text-align: center; }
.heure b { font: 700 21px/1.05 var(--plaque); font-variant-numeric: tabular-nums; white-space: nowrap; }
.heure.tard { background: var(--rouge); }
.message { position: absolute; top: calc(80px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); width: max-content; max-width: min(92vw, 460px); background: #fff; color: #14122b; font-weight: 700; padding: 9px 14px; border-radius: 10px; text-align: center; line-height: 1.25; pointer-events: none; text-wrap: balance; }

.bas { position: absolute; inset: auto 0 0; max-width: 620px; margin: 0 auto; padding: 0 8px calc(8px + env(safe-area-inset-bottom)); }
.onglets { display: flex; gap: 5px; align-items: flex-end; }
.onglets li { flex: 1; min-width: 0; }
.onglets button { position: relative; width: 100%; display: grid; justify-items: center; background: #24224f; border-radius: 12px 12px 0 0; padding: 2px 3px 6px; border-top: 5px solid var(--c); }
.onglets button.actif { background: #37346f; padding-bottom: 12px; }
.onglets img { width: 54px; height: 54px; }
.onglets .sol img { transform: rotate(90deg); filter: grayscale(1); } .onglets .monte img { opacity: .4; }
.qui { min-width: 0; max-width: 100%; text-align: center; line-height: 1.1; }
.qui b { display: block; font: 700 18px/1.05 var(--plaque); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qui i { font-style: normal; font-size: 13px; }
.coeurs { display: flex; gap: 2px; justify-content: center; margin-top: 3px; }
.coeurs s { width: 12px; height: 11px; background: #ff5a6e; clip-path: path("M6 11 0.8 5.6A3 3 0 0 1 6 1.8a3 3 0 0 1 5.2 3.8Z"); }
.coeurs s.vide { background: #6a67a3; }
.onglets em { position: absolute; top: 3px; right: 4px; min-width: 22px; height: 22px; border-radius: 6px; background: #fff; color: #14122b; font: 700 17px/22px var(--plaque); }
.tiroir { background: #37346f; border-radius: 0 0 14px 14px; padding: 10px; display: grid; gap: 9px; }
.ligne { display: flex; gap: 8px; align-items: center; min-width: 0; }
.des { flex: 1; display: flex; gap: 7px; min-height: 52px; align-items: center; min-width: 0; }
.des p { font-size: 16px; line-height: 1.25; }
.de { flex: 0 1 52px; aspect-ratio: 1; border-radius: 11px; background: color-mix(in srgb, var(--c) 72%, #fff); color: #14122b; box-shadow: 0 4px 0 color-mix(in srgb, var(--c) 60%, #000); transition: transform .12s; }
.de.garde { transform: translateY(-7px); background: #fff; box-shadow: 0 4px 0 #b9b6e6, 0 0 0 3px var(--jaune); }
.defile { overflow-x: auto; scrollbar-width: none; margin: 0 -10px; padding: 0 10px; }
.action, .objet { flex: none; min-height: 46px; border-radius: 10px; padding: 0 12px; font-weight: 700; font-size: 16px; display: flex; align-items: center; gap: 8px; background: #1f1d4a; }
.action { background: #fff; color: #14122b; }
.action i { font: 700 17px/1 var(--plaque); background: #14122b; color: #fff; border-radius: 5px; padding: 4px 6px; }
.objet.vise { background: var(--rouge); }

.voile { position: absolute; inset: 0; background: #0b0a1fb8; display: grid; place-items: center; padding: 16px; z-index: 5; overflow-y: auto; }
.carte { width: 100%; max-width: 400px; background: #2b2960; border-radius: 16px; padding: 18px; display: grid; gap: 10px; text-align: center; }
.carte > b { font: 700 30px/1 var(--plaque); }
.carte > .icone { width: 84px; height: 84px; justify-self: center; }
.carte.longue { max-width: 520px; text-align: left; max-height: calc(100dvh - 32px); overflow-y: auto; padding-bottom: 0; }
.colle { position: sticky; bottom: 12px; margin-bottom: 12px; }
.fin .plaque { font-size: 40px; margin: 0; }
.fin ul { display: flex; justify-content: center; gap: 8px; } .fin li { display: grid; justify-items: center; line-height: 1.15; flex: 1; min-width: 0; } .fin img { width: 64px; } .fin li b { font: 700 19px var(--plaque); } .fin li span { font-size: 14px; }

.icone { width: 28px; height: 28px; background: center / contain no-repeat; flex: none; }
.fusible { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cg transform='rotate(-35 20 20)'%3E%3Crect x='9' y='13' width='22' height='14' fill='%23cfeaff'/%3E%3Cpath d='M9 20h6l3-4 4 8 3-4h6' fill='none' stroke='%23e4372e' stroke-width='2.4'/%3E%3Crect x='2' y='12' width='9' height='16' rx='2' fill='%23ffd23f'/%3E%3Crect x='29' y='12' width='9' height='16' rx='2' fill='%23ffd23f'/%3E%3C/g%3E%3C/svg%3E"); }
.trousse { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M14 11V7h12v4' fill='none' stroke='%23fff' stroke-width='3'/%3E%3Crect x='3' y='11' width='34' height='24' rx='4' fill='%23e4372e'/%3E%3Cpath d='M20 16v14M13 23h14' stroke='%23fff' stroke-width='5'/%3E%3C/svg%3E"); }
.cafe { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect x='12' y='2' width='16' height='8' rx='2' fill='%23c9d3ea'/%3E%3Crect x='10' y='10' width='20' height='28' rx='4' fill='%231f8a7d'/%3E%3Crect x='10' y='18' width='20' height='8' fill='%23ffd23f'/%3E%3C/svg%3E"); }
.bengale { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M8 36 24 16' stroke='%23e4372e' stroke-width='7' stroke-linecap='round'/%3E%3Cpath d='m28 1 2 7 7-2-4 6 5 5-7 1-1 7-5-6-6 3 2-7-5-5 7-1Z' fill='%23ffd23f'/%3E%3C/svg%3E"); }
.petard { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect x='12' y='14' width='16' height='24' rx='3' fill='%23e4372e'/%3E%3Cpath d='M12 20h16M12 32h16' stroke='%23ffd23f' stroke-width='3'/%3E%3Cpath d='M20 14q0-8 8-8' fill='none' stroke='%23fff' stroke-width='2.5'/%3E%3Ccircle cx='30' cy='6' r='4' fill='%23ffd23f'/%3E%3C/svg%3E"); }
.club { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M31 3 14 31' stroke='%23c9d3ea' stroke-width='3.5' stroke-linecap='round'/%3E%3Cpath d='M15 28 5 30q-3 6 3 7h8Z' fill='%23f0a94e'/%3E%3C/svg%3E"); }
.rollers { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M9 3h13v11l12 5v8H9Z' fill='%23ff7a3d'/%3E%3Cpath d='M9 27h25' stroke='%23fff' stroke-width='3'/%3E%3Cg fill='%23ffd23f'%3E%3Ccircle cx='13' cy='33' r='4'/%3E%3Ccircle cx='22' cy='33' r='4'/%3E%3Ccircle cx='31' cy='33' r='4'/%3E%3C/g%3E%3C/svg%3E"); }
.lancepierre { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M20 38V24M20 25 10 8M20 25 30 8' stroke='%23c98f4e' stroke-width='5' stroke-linecap='round'/%3E%3Cpath d='M10 9q10 9 20 0' fill='none' stroke='%23e58ac0' stroke-width='2.5'/%3E%3C/svg%3E"); }

@media (min-width: 900px) {
  .accueil { background: linear-gradient(90deg, #11102af0 0 36%, #11102a00 62%); } .colonne { margin: 0 0 0 4vw; max-width: 460px; } .colonne .plaque { margin-top: 56px; }
}
@media (max-height: 480px) and (orientation: landscape) { /* téléphone couché : tiroir sur le côté */
  .bas { inset: auto 0 0 auto; width: 300px; margin: 0; } .onglets img { width: 34px; height: 34px; } .tiroir { gap: 6px; padding: 7px; } .de { flex-basis: 42px; } .des { min-height: 42px; } .gros { min-height: 42px; }
}
</style>
