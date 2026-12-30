<template>
  <main class="horde">
    <canvas ref="toile" class="plateau" aria-label="Plateau de jeu en 3D" />
    <p v-if="panne" class="panne">{{ panne }} <NuxtLink to="/">Retour aux jeux</NuxtLink></p>

    <!-- Accueil -->
    <section v-if="ecran === 'accueil' && pret" class="accueil">
      <div class="colonne">
        <NuxtLink to="/" class="lien">Tous les jeux</NuxtLink>
        <h1 class="plaque"><small>Quartier Saint-Loup</small>Horde</h1>
        <p class="accroche">Le quartier est dans le noir et les morts marchent. Rallumez-le ensemble, ou manquez le dernier bus.</p>
        <button v-if="sauvegarde" class="gros jaune" @click="reprendre">Reprendre la partie, tour {{ sauvegarde.tour }}</button>

        <h2>Votre équipe <span>{{ nbPris }} sur 4 au maximum</span></h2>
        <ul class="equipe">
          <li v-for="id in ORDRE" :key="id" :class="{ pris: choix[id].pris }" :style="{ '--c': HEROS[id].couleur }">
            <button :aria-pressed="choix[id].pris" @click="basculer(id)">
              <img :src="portraits[`${id}-pied`]" alt=""><b>{{ HEROS[id].nom }}</b><span>{{ HEROS[id].metier }}</span><em>{{ HEROS[id].don }}</em><em class="fort"><strong>{{ HEROS[id].eclat.nom }}</strong>{{ HEROS[id].eclat.texte }}</em>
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

      <p v-if="!annonce" class="vague" :class="{ proche: etat.vague === 1 }">{{ etat.vague === 1 ? 'Vague à la fin de ce tour' : `Vague dans ${etat.vague} tours` }}</p>
      <div v-if="annonce?.nom" class="annonce" role="status"><small v-if="annonce.des[0]">{{ annonce.des[0] }} + {{ annonce.des[1] }}<template v-if="bonusNuit"> + {{ bonusNuit }} (la nuit avance)</template></small><b>{{ annonce.nom }}</b><span>{{ annonce.texte }}</span></div>
      <p v-if="message" class="message" role="status">{{ message }}</p>

      <footer ref="bas" class="bas">
        <ul class="onglets">
          <li v-for="h in etat.heros" :key="h.id"><button :class="{ actif: h.id === choisi, sol: h.sol, monte: h.monte }" :style="{ '--c': HEROS[h.id].couleur }" :disabled="occupe" @click="choisir(h.id)">
            <img :src="portraits[h.id]" alt="">
            <span class="qui"><b>{{ h.joueur || HEROS[h.id].nom }}</b><i v-if="h.monte">dans le bus</i><i v-else-if="h.sol">à terre, {{ h.sol - 1 }} tour{{ h.sol > 2 ? 's' : '' }}</i><i v-else class="coeurs" :aria-label="`${h.pv} cœurs`"><s v-for="n in pvMax(etat, h)" :key="n" :class="{ vide: n > h.pv }" /></i></span>
            <em v-if="etat.phase === 'jouer' && h.des.length">{{ h.des.length }}</em>
          </button></li>
        </ul>

        <div v-if="etat.phase === 'lancer'" class="tiroir centre">
          <button class="gros jaune" :disabled="occupe" @click="lancerLesDes">{{ occupe ? 'Ça roule…' : 'Lancer les dés' }}</button>
        </div>
        <div v-else-if="heros" class="tiroir">
          <div class="ligne">
            <div class="des" :style="{ '--c': HEROS[heros.id].couleur }">
              <button v-for="(d, i) in heros.des" :key="i" class="de" :class="{ garde: pris.includes(i) }" :aria-pressed="pris.includes(i)" :aria-label="`Dé de ${d}`" @click="prendre(i)"><HordeDe :n="d" /></button>
              <p v-if="!heros.des.length">{{ heros.monte ? 'À l’abri dans le bus.' : heros.sol ? 'À terre : un ami doit venir le relever (dé de 4 ou plus).' : 'Plus de dés pour ce tour.' }}</p>
            </div>
            <button class="rond" aria-label="Annuler la dernière action" :disabled="!passe.length || occupe" @click="annuler"><svg viewBox="0 0 24 24"><path d="M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3" /></svg></button>
          </div>
          <div v-if="R.actif(heros)" class="ligne defile pouvoirs">
            <span v-if="R.mage(heros.id)" class="charge" :class="heros.id" :aria-label="`${heros.charge} charges`"><s v-for="n in R.chargeMax(heros)" :key="n" :class="{ vide: n > heros.charge }" /></span>
            <button v-for="k in R.sortsDe(heros.id)" :key="k" class="action sort" :class="[heros.id, { vise: visee === k }]" :disabled="occupe || !R.peutLancer(etat, heros, k, pris)" @click="sort(k)">{{ R.SORTS[k].nom }}<i>{{ R.SORTS[k].cout }}</i></button>
            <button class="action eclat" :class="{ vise: visee === 'eclat' }" :disabled="occupe || !eclatPret" @click="faireEclat()">{{ HEROS[heros.id].eclat.nom }}<i>double</i></button>
          </div>
          <div v-if="actions.length || heros.sac.length || heros.armes.coup || heros.armes.tir" class="ligne defile">
            <button v-for="g in actions" :key="g.genre + g.index" class="action" :disabled="occupe || !peut(g)" @click="faire(g)">{{ NOMS[g.genre] }}<i>{{ g.besoin > 1 ? `${g.besoin}+` : 'tout dé' }}</i></button>
            <button v-for="a in armesDe(heros)" :key="R.nomArme(a)" class="objet arme" :class="`rang${a.rang}`" @click="dire(decrire(a), 5000)"><b>+{{ R.bonusArme(a) }}</b>{{ R.ARMES[a.base].nom }}</button>
            <button v-for="(o, i) in heros.sac" :key="o + i" class="objet" :class="{ vise: visee === 'petard' && o === 'petard' }" :disabled="occupe" @click="prendreObjet(o)"><span :class="['icone', o]" />{{ OBJETS[o].nom }}</button>
          </div>
          <button class="gros" :class="{ jaune: !desRestants }" :disabled="occupe" @click="finirTour">{{ horde ? 'Les zombies avancent…' : 'Finir le tour' }}<small v-if="desRestants && !occupe">{{ desRestants }} dé{{ desRestants > 1 ? 's' : '' }} non joué{{ desRestants > 1 ? 's' : '' }}</small></button>
        </div>
      </footer>

      <div v-if="trouvaille" class="voile" @click="trouvaille = null">
        <div class="carte" role="dialog" aria-modal="true"><span :class="['icone', trouvaille]" /><b>{{ OBJETS[trouvaille].nom }}</b><p>{{ OBJETS[trouvaille].texte }}</p><button class="gros jaune">Dans le sac</button></div>
      </div>

      <div v-if="arme && !occupe && !trouvaille" class="voile">
        <div class="carte butin" role="dialog" aria-modal="true" aria-label="Arme trouvée">
          <small>{{ HEROS[arme.h.id].nom }} trouve</small>
          <div class="fiche" :class="`rang${arme.a.rang}`"><b>{{ R.nomArme(arme.a) }}</b><p>{{ decrire(arme.a) }}</p></div>
          <template v-if="arme.ancienne"><small>à la place de</small><div class="fiche ancienne"><b>{{ R.nomArme(arme.ancienne) }}</b><p>{{ decrire(arme.ancienne) }}</p></div></template>
          <button class="gros jaune" @click="trancher(true)">Prendre</button><button class="gros discret" @click="trancher(false)">Laisser au sol</button>
        </div>
      </div>
      <div v-else-if="talent && !occupe && !trouvaille" class="voile">
        <div class="carte butin" role="dialog" aria-modal="true" aria-label="Nouveau talent">
          <img :src="portraits[talent.id]" alt=""><b>{{ HEROS[talent.id].nom }} s’endurcit</b><p>Choisis un talent, pour toute la partie.</p>
          <button v-for="t in HEROS[talent.id].talents" :key="t" class="fiche" @click="apprendre(t)"><b>{{ R.TALENTS[t].nom }}</b><p>{{ R.TALENTS[t].texte }}</p></button>
        </div>
      </div>

      <div v-if="etat.phase === 'fin' && !occupe" class="voile">
        <div class="carte fin" role="dialog" aria-modal="true">
          <h2 class="plaque"><small>{{ NIVEAUX[etat.niveau].nom }}</small>{{ etat.gagne ? 'Sauvés !' : 'Perdu dans le noir' }}</h2>
          <p>{{ etat.raison }}</p>
          <p>{{ etat.tour }} tour{{ etat.tour > 1 ? 's' : '' }}, {{ etat.tues }} zombie{{ etat.tues > 1 ? 's' : '' }} éliminé{{ etat.tues > 1 ? 's' : '' }}, {{ etat.fusibles }} fusible{{ etat.fusibles > 1 ? 's' : '' }} posé{{ etat.fusibles > 1 ? 's' : '' }}.</p>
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
        <button class="gros" @click="vite = !vite">{{ vite ? 'Zombies : vitesse rapide' : 'Zombies : vitesse normale' }}</button>
        <button class="gros discret" @click="menu = false; quitter()">Quitter, la partie est gardée</button>
      </div>
    </div>
    <div v-if="regles" class="voile" @click.self="regles = false"><div class="carte longue" role="dialog" aria-modal="true" aria-label="Règles"><HordeRegles :portraits="portraits" /><button class="gros jaune colle" @click="regles = false">J’ai compris</button></div></div>
  </main>
</template>

<script setup lang="ts">
import * as R from '@/utils/horde/regles';
import type { Arme, Zombie, Case, Etat, Fait, Geste, Heros, HerosId, Niveau, Objet, SortId, Talent } from '@/utils/horde/regles';
import type { Scene, Tape } from '@/utils/horde/scene';
import { creerSons } from '@/utils/horde/sons';
import HordeDe from '@/components/Horde/De.vue';
import HordeRegles from '@/components/Horde/Regles.vue';

const { HEROS, NIVEAUX, OBJETS, ORDRE, pvMax } = R;
useHead({
  title: 'Horde',
  meta: [{ name: 'theme-color', content: '#0b0d0f' }],
  link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Saira+Extra+Condensed:wght@600;700&family=Saira+Semi+Condensed:wght@400;600&display=swap' }],
});

const CLE = 'horde-partie', CLE_EQUIPE = 'horde-equipe';
const NOMS: Record<Geste['genre'], string> = { fouiller: 'Fouiller', allumer: 'Rallumer', poser: 'Poser les fusibles', relever: 'Relever' };
const toile = ref<HTMLCanvasElement>(), bas = ref<HTMLElement>();
const ecran = ref<'accueil' | 'jeu'>('accueil'), pret = ref(false), panne = ref('');
const portraits = ref<Record<string, string>>({}), etat = ref<Etat | null>(null), sauvegarde = ref<Etat | null>(null);
const choix = reactive(Object.fromEntries(ORDRE.map((id) => [id, { pris: ['nadia', 'tiago', 'soline', 'anselme'].includes(id), joueur: '' }])) as Record<HerosId, { pris: boolean; joueur: string }>);
const niveau = ref<Niveau>('balade'), choisi = ref<HerosId>('nadia'), pris = ref<number[]>([]), passe = ref<string[]>([]);
const occupe = ref(false), horde = ref(false), visee = ref<null | 'petard' | 'eclat' | SortId>(null), annonce = ref<{ des: [number, number]; nom: string; texte: string } | null>(null), menu = ref(false), regles = ref(false), muet = ref(false), vite = ref(false), message = ref(''), trouvaille = ref<Objet | null>(null);
let scene: Scene | undefined, minuterie: ReturnType<typeof setTimeout> | undefined;
const sons = creerSons();

const heros = computed(() => etat.value?.heros.find((h) => h.id === choisi.value));
const actions = computed(() => (etat.value && heros.value ? R.gestes(etat.value, heros.value) : []));
const nbPris = computed(() => ORDRE.filter((id) => choix[id].pris).length);
const bonusNuit = computed(() => (etat.value ? R.elan(etat.value) : 0));
const armesDe = (h: Heros) => [h.armes.coup, h.armes.tir].filter((a): a is Arme => !!a);
const decrire = (a: Arme) => { const b = R.ARMES[a.base]; return `${b.genre === 'tir' ? `Tir à ${b.loin} cases` : b.loin > 1 ? 'Contact, jusqu’à 2 cases' : 'Contact'}, +${R.bonusArme(a)}.${a.trait ? ` ${R.TRAITS[a.trait].nom} : ${R.TRAITS[a.trait].texte}` : ''}`; };
const arme = computed(() => { const h = etat.value?.heros.find((x) => x.trouvee); return h ? { h, a: h.trouvee!, ancienne: h.armes[R.ARMES[h.trouvee!.base].genre] } : null; });
const talent = computed(() => (etat.value?.phase === 'fin' ? undefined : etat.value?.heros.find((x) => x.choix)));
const eclatPret = computed(() => { const e = etat.value, h = heros.value; if (!e || !h || !R.actif(h) || !R.double(h, pris.value)) return false; return R.mage(h.id) ? h.charge < R.chargeMax(h) : R.ciblesEclat(e, h).length > 0; });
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
  const m = { cases: [] as number[], cibles: new Map<number, boolean>(), gestes: [] as Case[], heros: h && !h.monte ? h.id : null, visee: !!visee.value };
  if (e.phase === 'jouer' && h && R.actif(h)) {
    if (visee.value && visee.value !== 'petard') m.cases = (visee.value === 'eclat' ? R.ciblesEclat(e, h) : R.ciblesSort(e, h, visee.value)).map((c) => c.y * R.L + c.x);
    else if (visee.value) { for (let y = 0; y < R.H; y++) for (let x = 0; x < R.L; x++) if (Math.hypot(x - h.x, y - h.y) <= 5 && R.voit(h, { x, y })) m.cases.push(y * R.L + x); }
    else if (h.des.length) {
      if (pris.value.length < 2) m.cases = [...R.portee(e, h).keys()];
      for (const b of e.zombies) if (cible(b)) m.cibles.set(b.id, true);
      m.gestes = actions.value.filter(peut).map((g) => g.ou);
    }
  }
  scene.marquer(m);
}
function cible(b: Zombie) { const e = etat.value!, h = heros.value!, a = R.attaque(e, h, b); return !!a && !!R.choisirDes(h, Math.max(1, R.resistance(e, b) - a.bonus), pris.value); }

async function executer(avant: string, faits: Fait[] | null, refus: string, irreversible = false) {
  if (!faits) { dire(refus); return; }
  passe.value = irreversible ? [] : [...passe.value, avant];
  pris.value = []; visee.value = null; occupe.value = true;
  await scene!.jouer(faits, toRaw(etat.value!));
  occupe.value = false;
  for (const f of faits) {
    if (f.t === 'trouve') trouvaille.value = f.objet;
    if (f.t === 'cran' && f.niveau === 3) dire(`${HEROS[f.qui].nom} n’a plus peur : un dé de plus à chaque tour.`, 5000);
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
  if (visee.value) {
    if (t.quoi !== 'case') return;
    const a = photo(), v = visee.value, b = e.zombies.find((x) => x.x === t.ou.x && x.y === t.ou.y);
    if (v === 'petard') return executer(a, R.utiliser(e, h, 'petard', t.ou), 'Trop loin, ou caché derrière un mur.', true);
    if (v === 'eclat') return executer(a, R.eclat(e, h, pris.value, b), 'Touche un zombie en vue.', true);
    return executer(a, R.lancerSort(e, h, v, pris.value, t.ou), v === 'trait' && b ? `${R.ZOMBIES[b.sorte].nom} : aucun dé assez fort.` : 'Touche une case orange.', true);
  }
  if (t.quoi === 'heros') { const g = actions.value.find((x) => x.genre === 'relever' && e.heros[x.index].id === t.id); return g ? faire(g) : choisir(t.id); }
  if (t.quoi === 'geste') { const g = actions.value.find((x) => x.ou.x === t.ou.x && x.ou.y === t.ou.y); return g && faire(g); }
  if (t.quoi === 'zombie') {
    const b = e.zombies.find((x) => x.id === t.id)!, a = R.attaque(e, h, b), n = R.ZOMBIES[b.sorte];
    if (!a) return dire(`${n.nom} : résistance ${R.resistance(e, b)}. Trop loin pour ${HEROS[h.id].nom}.`);
    const f = photo();
    return executer(f, R.frapper(e, h, b, pris.value), `${n.nom} : il faut ${Math.max(1, R.resistance(e, b) - a.bonus)} au total.`, true);
  }
  if (t.ou.x === h.x && t.ou.y === h.y) return;
  if (!h.des.length) return dire(h.monte || h.sol ? 'Choisis un autre héros.' : 'Plus de dés pour ce héros.');
  const f = photo();
  await executer(f, R.marcher(e, h, t.ou, pris.value), R.solide(t.ou.x, t.ou.y) ? 'Avance juste à côté pour t’en servir.' : pris.value.length > 1 ? 'Un seul dé pour avancer.' : 'Trop loin pour un seul dé.');
}
async function sort(k: SortId) {
  const e = etat.value!, h = heros.value!;
  if (R.SORTS[k].cible) { visee.value = visee.value === k ? null : k; if (visee.value) dire(R.SORTS[k].texte, 6000); return reperer(); }
  await executer(photo(), R.lancerSort(e, h, k, pris.value), 'Pas maintenant.', true);
}
async function faireEclat() {
  const e = etat.value!, h = heros.value!, { nom, texte, cible: vise } = HEROS[h.id].eclat;
  if (vise) { visee.value = visee.value === 'eclat' ? null : 'eclat'; if (visee.value) dire(`${nom} : ${texte}`, 6000); return reperer(); }
  await executer(photo(), R.eclat(e, h, pris.value), 'Le double n’est pas assez fort pour ceux-là.', true);
}
async function trancher(oui: boolean) { const { h } = arme.value!; await executer(photo(), R.prendreArme(etat.value!, h, oui), '', true); }
async function apprendre(t: Talent) { await executer(photo(), R.choisirTalent(etat.value!, talent.value!, t), '', true); }
async function faire(g: Geste) { const a = photo(); await executer(a, R.agir(etat.value!, heros.value!, g, pris.value), `Il faut un dé de ${g.besoin} ou plus.`, g.genre === 'fouiller' || g.genre === 'poser'); }
async function prendreObjet(o: Objet) {
  const e = etat.value!;
  if (OBJETS[o].usage === 'garde') return dire(OBJETS[o].texte);
  if (OBJETS[o].usage === 'cible') { visee.value = visee.value ? null : 'petard'; if (visee.value) dire('Touche la case où lancer la bouteille.', 5000); return reperer(); }
  const a = photo();
  await executer(a, R.utiliser(e, heros.value!, o), o === 'trousse' ? 'Personne n’est blessé ici.' : 'Pas maintenant.');
}
function prendre(i: number) { if (occupe.value) return; pris.value = pris.value.includes(i) ? pris.value.filter((x) => x !== i) : [...pris.value, i]; reperer(); }
async function choisir(id: HerosId) {
  choisi.value = id; pris.value = []; visee.value = null; reperer();
  const h = heros.value; if (h && !h.monte) await scene?.viser(h);
}
function annuler() {
  const a = passe.value.at(-1); if (!a) return;
  passe.value = passe.value.slice(0, -1); etat.value = JSON.parse(a); pris.value = []; visee.value = null;
  scene!.accorder(toRaw(etat.value!)); garder(); reperer();
}
async function lancerLesDes() {
  sons.reveiller();
  const e = etat.value!; occupe.value = true;
  const essai: Etat = JSON.parse(photo()); R.lancer(essai);
  await scene!.lancerDes(essai);
  etat.value = essai; scene!.accorder(essai); occupe.value = false; passe.value = []; garder();
  const h = heros.value; await choisir(h && h.des.length ? h.id : e.heros.find(R.actif)!.id);
  if (e.tour === 1) dire('Touche une case claire pour avancer.', 6000);
}
async function finirTour() {
  const e = etat.value!; occupe.value = horde.value = true; passe.value = []; pris.value = []; visee.value = null;
  const avant = e.tour, faits = R.tourDesZombies(e);
  const { reglage } = scene!, v = reglage.vitesse;
  reglage.vitesse = v * (vite.value ? 2.2 : 1);
  await scene!.jouer(faits, toRaw(e));
  reglage.vitesse = v;
  occupe.value = horde.value = false; sons.tension = Math.min(1, e.zombies.length / 16 + (e.courant ? 0.3 : 0)); garder(); reperer();
  if (e.phase === 'fin') sauvegarde.value = null;
  else if (avant === 1) dire('Les plaques grises annoncent les prochains zombies.', 6000);
}
function voirBut() {
  const e = etat.value!; if (occupe.value) return;
  if (e.courant) { scene!.viser(R.ARRET[0]); return dire('Rejoins l’arrêt de bus, une des deux cases jaunes.'); }
  if (e.heros.some((h) => h.sac.includes('fusible'))) { scene!.viser(R.TRANSFO); return dire('Le transformateur est ici, devant la pharmacie.'); }
  scene!.viser({ x: 7, y: 5 }, 25); dire('Les fusibles sont cachés dans les caisses vertes.');
}

function basculer(id: HerosId) { const n = ORDRE.filter((x) => choix[x].pris).length; if (choix[id].pris ? n <= 2 : n >= 4) return; choix[id].pris = !choix[id].pris; }
function commencer() {
  sons.reveiller();
  const equipe = ORDRE.filter((id) => choix[id].pris).map((id) => ({ id, joueur: choix[id].joueur.trim() }));
  try { localStorage.setItem(CLE_EQUIPE, JSON.stringify({ choix, niveau: niveau.value })); } catch { /* sans gravité */ }
  entrer(R.nouvellePartie(equipe, niveau.value, (Math.random() * 2 ** 31) | 0)); garder();
}
function reprendre() { sons.reveiller(); entrer(sauvegarde.value!); }
async function entrer(e: Etat) {
  etat.value = e; ecran.value = 'jeu'; choisi.value = (e.heros.find((h) => h.des.length) ?? e.heros.find(R.actif) ?? e.heros[0]).id;
  passe.value = []; pris.value = []; visee.value = null; trouvaille.value = null; message.value = ''; sons.tension = 0;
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
    const s = JSON.parse(localStorage.getItem(CLE_EQUIPE) ?? localStorage.getItem('blemes-equipe-2') ?? 'null'); if (s) { for (const id of ORDRE) Object.assign(choix[id], s.choix[id]); if (s.niveau in NIVEAUX) niveau.value = s.niveau; }
    // Le jeu s'est d'abord appelé « Rue des Blêmes » : une partie commencée sous ce nom est reprise telle quelle.
    const vieille = JSON.parse(localStorage.getItem('blemes-partie-2') ?? 'null');
    if (vieille) { const { blemes, ...reste } = vieille; if (!localStorage.getItem(CLE)) localStorage.setItem(CLE, JSON.stringify({ ...reste, zombies: blemes })); localStorage.removeItem('blemes-partie-2'); }
    sauvegarde.value = JSON.parse(localStorage.getItem(CLE) ?? 'null');
  } catch { /* sauvegarde illisible : on repart de zéro */ }
  await Promise.race([Promise.all([document.fonts.load('600 40px "Saira Extra Condensed"')]), new Promise((ok) => setTimeout(ok, 2500))]).catch(() => {});
  try {
    const { creerScene } = await import('@/utils/horde/scene');
    if (!toile.value) return;
    scene = creerScene(toile.value, { tape: taper, son: sons.jouer, annonce: (a) => { annonce.value = a; } });
  } catch (e) { console.error(e); panne.value = 'Ce navigateur n’arrive pas à afficher la 3D. Essaie avec Chrome ou Safari à jour.'; return; }
  portraits.value = scene.portraits;
  scene.accorder(R.nouvellePartie((['nadia', 'marcel', 'soline', 'anselme'] as HerosId[]).map((id) => ({ id, joueur: '' })), 'nuit', 4));
  veilleur = new ResizeObserver(mesurer);
  pret.value = true;
  if (import.meta.dev) Object.assign(window, { horde: { scene, etat, choisi, occupe, trouvaille, R } });
});
onBeforeUnmount(() => { veilleur?.disconnect(); clearTimeout(minuterie); sons.arreter(); scene?.detruire(); });
</script>

<style scoped>
.horde { --plaque: "Saira Extra Condensed", "Arial Narrow", sans-serif; --jaune: #d98a34; --rouge: #a3261c; --bleu: #15273a; --nuit: #0b0d0f; --os: #ddd6c6; position: fixed; inset: 0; overflow: hidden; color: var(--os); background: radial-gradient(80% 55% at 50% 42%, #1d252c, #11161a 60%, var(--nuit)); font: 400 17px/1.4 "Saira Semi Condensed", system-ui, sans-serif; color-scheme: dark; user-select: none; -webkit-user-select: none; }
.horde::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(75% 60% at 50% 45%, #0000 55%, #000b); }
.accueil, .haut, .bas, .message, .vague, .annonce, .panne { z-index: 1; }
.plateau { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; outline: none; }
.panne { position: absolute; inset: auto 16px 40%; text-align: center; }
.panne a, .lien { text-decoration: underline; text-underline-offset: 3px; }
button { touch-action: manipulation; }
button:focus-visible, input:focus-visible, a:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
button:disabled { opacity: .5; }

/* plaque de rue émaillée */
.plaque { background: radial-gradient(9px 26px at 1% 12%, #5a2f18, #0000), radial-gradient(30px 7px at 99% 98%, #5a2f18, #0000), radial-gradient(4px 40px at 91% 0, #4a2814b0, #0000), radial-gradient(60px 60px at 100% 100%, #3a201399, #0000), radial-gradient(3px 30px at 14% 0, #4a281499, #0000), var(--bleu); border: 4px solid #2a4335; border-radius: 3px; box-shadow: inset 0 0 0 1px #8d9288, inset 0 0 40px #0009, 0 10px 30px #000a; padding: 12px 18px 14px; font: 600 clamp(44px, 13vw, 70px)/.92 var(--plaque); text-align: center; text-wrap: balance; }
.plaque small { display: block; font-size: 18px; line-height: 1.2; margin-bottom: 4px; }

.accueil { position: absolute; inset: 0; overflow-y: auto; background: linear-gradient(#0b0d0f00 0, #0b0d0f00 24vh, #0b0d0ff2 48vh); }
.colonne { max-width: 560px; margin: 0 auto; padding: calc(14px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom)); display: grid; gap: 14px; }
.colonne .plaque { margin-top: 24vh; }
.lien { justify-self: start; padding: 8px 0; position: absolute; }
.accroche { font-size: 19px; text-wrap: pretty; }
h2 { font: 600 26px/1 var(--plaque); margin-top: 10px; }
h2 span { font: 500 16px "Saira Semi Condensed", sans-serif; margin-left: 6px; }
.equipe { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.equipe li { background: #14181b; border-radius: 5px; border: 1px solid #2b3237; display: grid; grid-template-rows: 1fr auto; overflow: hidden; }
.equipe li.pris { border-color: var(--c); background: #1b2125; }
.equipe li:not(.pris) img { filter: grayscale(1) brightness(.9); }
.equipe button { display: grid; justify-items: center; align-content: start; text-align: center; padding: 6px 8px 10px; }
.equipe img { width: 130px; height: 130px; }
.equipe b { font: 600 25px/1 var(--plaque); }
.equipe span { font-size: 15px; line-height: 1.25; margin: 3px 0 6px; color: var(--jaune); }
.equipe em { font-style: normal; font-size: 15px; line-height: 1.3; }
.equipe .fort { margin-top: 6px; } .equipe strong { font-weight: 600; color: #f0e8d6; display: block; }
.equipe input { min-width: 0; margin: 0 8px 8px; padding: 8px; min-height: 42px; font-size: 16px; border-radius: 8px; background: #0c0f11; color: #fff; text-align: center; user-select: text; -webkit-user-select: text; }
.equipe input::placeholder { color: #8b9296; }
.niveaux { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.niveaux button { background: #14181b; border: 1px solid #2b3237; border-radius: 4px; padding: 9px 4px; }
.niveaux button[aria-checked=true] { border-color: var(--jaune); background: #1b2125; }
.niveaux b { display: block; font: 600 20px/1.1 var(--plaque); }
.niveaux span { font-size: 14px; display: block; line-height: 1.2; }

.gros { width: 100%; min-height: 52px; padding: 8px 16px; border-radius: 5px; background: #252c31; font: 600 23px/1.1 var(--plaque); display: flex; gap: 12px; align-items: center; justify-content: center; }
.gros small { font: 500 15px "Saira Semi Condensed", sans-serif; }
.gros.jaune { background: var(--jaune); color: #120d08; }
.gros.discret { background: none; text-decoration: underline; text-underline-offset: 4px; }
.gros:active:not(:disabled), .rond:active:not(:disabled) { transform: translateY(1px); }

.haut { position: absolute; inset: 0 0 auto; padding: calc(8px + env(safe-area-inset-top)) 10px 0; display: flex; gap: 8px; align-items: stretch; pointer-events: none; }
.haut > * { pointer-events: auto; }
.rond { flex: none; width: 48px; height: 48px; border-radius: 5px; background: #14181b; display: grid; place-items: center; }
.rond svg { width: 26px; fill: none; stroke: #fff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.mission { flex: 1; max-width: 330px; margin: 0 auto; min-width: 0; background: var(--bleu); border-radius: 6px; border: 2px solid #2a4335; box-shadow: inset 0 0 0 1px #6f756f; padding: 2px 8px 4px; line-height: 1.15; }
.mission b { display: block; font: 600 21px/1.05 var(--plaque); }
.mission span, .heure span { font-size: 14px; display: block; line-height: 1.15; }
.heure { flex: none; width: 96px; background: #14181b; border-radius: 5px; padding: 4px 6px; text-align: center; }
.heure b { font: 600 21px/1.05 var(--plaque); font-variant-numeric: tabular-nums; white-space: nowrap; }
.heure.tard { background: var(--rouge); }
.message { position: absolute; top: calc(108px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); width: max-content; max-width: min(92vw, 460px); background: var(--os); color: #120d08; font-weight: 700; padding: 9px 14px; border-radius: 4px; text-align: center; line-height: 1.25; pointer-events: none; text-wrap: balance; }

.bas { position: absolute; inset: auto 0 0; max-width: 620px; margin: 0 auto; padding: 0 8px calc(8px + env(safe-area-inset-bottom)); }
.onglets { display: flex; gap: 5px; align-items: flex-end; }
.onglets li { flex: 1; min-width: 0; }
.onglets button { position: relative; width: 100%; display: grid; justify-items: center; background: #14181b; border-radius: 5px 5px 0 0; padding: 2px 3px 6px; border-top: 3px solid var(--c); }
.onglets button.actif { background: #181d20; padding-bottom: 12px; }
.onglets img { width: 54px; height: 54px; }
.onglets .sol img { transform: rotate(90deg); filter: grayscale(1); } .onglets .monte img { opacity: .4; }
.qui { min-width: 0; max-width: 100%; text-align: center; line-height: 1.1; }
.qui b { display: block; font: 600 18px/1.05 var(--plaque); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qui i { font-style: normal; font-size: 13px; }
.coeurs { display: flex; gap: 2px; justify-content: center; margin-top: 3px; }
.coeurs s { width: 12px; height: 11px; background: #b23a2e; clip-path: path("M6 11 0.8 5.6A3 3 0 0 1 6 1.8a3 3 0 0 1 5.2 3.8Z"); }
.coeurs s.vide { background: #343b40; }
.onglets em { position: absolute; top: 3px; right: 4px; min-width: 22px; height: 22px; border-radius: 6px; background: var(--os); color: #120d08; font: 600 17px/22px var(--plaque); }
.tiroir { background: #181d20; border-radius: 0 0 6px 6px; padding: 10px; display: grid; gap: 9px; }
.ligne { display: flex; gap: 8px; align-items: center; min-width: 0; }
.des { flex: 1; display: flex; gap: 7px; min-height: 52px; align-items: center; min-width: 0; }
.des p { font-size: 16px; line-height: 1.25; }
.de { flex: 0 1 52px; aspect-ratio: 1; border-radius: 5px; background: #0d1012; color: color-mix(in srgb, var(--c) 55%, #fff); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--c) 75%, #fff); transition: transform .12s; }
.de.garde { transform: translateY(-6px); background: color-mix(in srgb, var(--c) 55%, #fff); color: #0d1012; }
.defile { overflow-x: auto; scrollbar-width: none; margin: 0 -10px; padding: 0 10px; }
.action, .objet { flex: none; min-height: 46px; border-radius: 4px; padding: 0 12px; font-weight: 700; font-size: 16px; display: flex; align-items: center; gap: 8px; background: #22292d; }
.action { background: var(--os); color: #120d08; }
.action i { font: 600 17px/1 var(--plaque); background: #120d08; color: #fff; border-radius: 5px; padding: 4px 6px; }
.objet { border: 1px solid #353d42; }
.objet.vise, .action.vise { background: var(--rouge); color: #fff; }
.objet.arme b { color: var(--jaune); font: 600 20px/1 var(--plaque); } .rang1 { border-color: #7d8b93 !important; } .rang2 { border-color: var(--jaune) !important; }
.pouvoirs .action { background: #22292d; color: var(--os); border: 1px solid #56615f; }
.pouvoirs .action i { background: #0c0f11; }
.pouvoirs .soline { border-color: #c9632a; } .pouvoirs .anselme { border-color: #5d9a63; }
.pouvoirs .action.eclat { border-color: var(--os); } .pouvoirs .action.vise { background: var(--rouge); }
.charge { flex: none; display: flex; gap: 4px; padding-right: 4px; } .charge s { width: 10px; height: 20px; border-radius: 2px; background: #ff8a35; } .charge.anselme s { background: #79c98a; } .charge s.vide { background: #30373b !important; }
.vague { position: absolute; top: calc(72px + env(safe-area-inset-top)); right: 10px; background: #14181b; padding: 3px 9px; border-radius: 4px; font: 600 18px/1.2 var(--plaque); pointer-events: none; }
.vague.proche { background: var(--rouge); color: #fff; }
.annonce { position: absolute; inset: 22% 0 auto; padding: 16px; text-align: center; pointer-events: none; background: linear-gradient(90deg, #0000, #060708e8 25% 75%, #0000); display: grid; gap: 2px; z-index: 3; }
.annonce b { font: 600 clamp(44px, 13vw, 76px)/.95 var(--plaque); color: #e6573f; } .annonce small { font: 600 24px/1 var(--plaque); } .annonce span { font-size: 18px; }
.butin img { width: 110px; height: 110px; justify-self: center; } .butin > b { font-size: 34px; }
.fiche { background: #0c0f11; border: 1px solid #39424a; border-radius: 4px; padding: 12px; text-align: center; } .fiche b { font: 600 27px/1.05 var(--plaque); display: block; } .fiche p { font-size: 16px; line-height: 1.35; margin-top: 4px; } .fiche.ancienne { opacity: .7; }

.voile { position: absolute; inset: 0; background: #050607d0; display: grid; place-items: center; padding: 16px; z-index: 5; overflow-y: auto; }
.carte { width: 100%; max-width: 400px; background: #15191c; border-radius: 6px; padding: 18px; display: grid; gap: 10px; text-align: center; }
.carte > b { font: 600 30px/1 var(--plaque); }
.carte > .icone { width: 84px; height: 84px; justify-self: center; }
.carte.longue { max-width: 520px; text-align: left; max-height: calc(100dvh - 32px); overflow-y: auto; padding-bottom: 0; }
.colle { position: sticky; bottom: 12px; margin-bottom: 12px; }
.fin .plaque { font-size: 40px; margin: 0; }
.fin ul { display: flex; justify-content: center; gap: 8px; } .fin li { display: grid; justify-items: center; line-height: 1.15; flex: 1; min-width: 0; } .fin img { width: 64px; } .fin li b { font: 600 19px var(--plaque); } .fin li span { font-size: 14px; }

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
  .accueil { background: linear-gradient(90deg, #0b0d0ff5 0 36%, #0b0d0f00 62%); } .colonne { margin: 0 0 0 4vw; max-width: 460px; } .colonne .plaque { margin-top: 56px; }
}
@media (max-height: 480px) and (orientation: landscape) { /* téléphone couché : tiroir sur le côté */
  .bas { inset: auto 0 0 auto; width: 300px; margin: 0; } .onglets img { width: 34px; height: 34px; } .tiroir { gap: 6px; padding: 7px; } .de { flex-basis: 42px; } .des { min-height: 42px; } .gros { min-height: 42px; }
}
</style>
