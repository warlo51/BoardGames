<template>
  <div class="wrap candidat">
    <p v-if="!lien || muet" class="bandeau" role="status">Connexion avec l’animateur en cours…</p>

    <form v-if="!moi && !p?.ferme" class="stack" @submit.prevent="inscrire">
      <h1 class="title">Entre dans la partie</h1>
      <label class="field">Ton prénom<input v-model="prenom" class="input" maxlength="20" autocomplete="given-name" required></label>
      <p v-if="dejaPris" role="alert">{{ prenom.trim() }} est déjà dans la partie. Si c’est toi, touche ton prénom en dessous. Sinon, ajoute une initiale.</p>
      <button class="btn main" :disabled="!prenom.trim()">Rejoindre</button>
      <template v-if="p?.candidats.length"><p>Tu étais déjà dans la partie ? Touche ton prénom.</p><button v-for="c in p.candidats" :key="c.id" type="button" class="btn" @click="entrer(c.id, c.nom)">{{ c.nom }}</button></template>
      <p v-else-if="!p">Recherche de la partie {{ code }}… Vérifie le code si ça dure.</p>
    </form>

    <template v-else-if="p?.phase === 'fin'">
      <h1 class="title">{{ bilan }}</h1>
      <Classement :candidats="p.candidats" :moi="moi?.id" bilan />
      <NuxtLink v-if="p.ferme" class="btn lien" to="/">Tous les jeux</NuxtLink>
      <p v-else>Le maître du jeu peut relancer une partie. Reste ici.</p>
    </template>

    <template v-else-if="!p || !c || p.phase === 'salle'">
      <h1 class="title">{{ c ? `Bienvenue ${c.nom}` : 'Inscription en cours…' }}</h1>
      <p v-if="c">La question va s’afficher ici. Garde cette page ouverte.</p>
      <p v-if="p?.regle === 'tele'">Une erreur t’élimine, et tu repars avec le dernier palier : {{ euros(5) }} ou {{ euros(10) }}. Tu peux t’arrêter avant de répondre pour garder tes gains.</p>
      <p v-else>Une bonne réponse te fait monter d’un échelon. Une erreur ne te fait rien perdre.</p>
    </template>

    <template v-else>
      <div class="tete">
        <Sablier v-if="p.phase === 'question' && echeance" :secondes="secondes" :duree="p.duree" />
        <div><p class="sub">Question {{ p.n }} sur 15</p><p>{{ c.nom }}, {{ c.sorti ? 'tu repars avec' : 'tu as' }} {{ euros(c.niv) }}</p></div>
      </div>
      <h1 class="question">{{ p.q?.t ?? (p.phase === 'reponse' ? 'La bonne réponse' : p.attente ? 'Écoute bien la question' : 'Quelle est ta réponse ?') }}</h1>
      <div class="propositions" :class="{ lettres: !p.q }">
        <button v-for="(l, i) in LETTRES" :key="l" class="reponse" :class="classe(i)" :disabled="!ouvert || c.caches.includes(i)" @click="choix = i">
          <b>{{ l }}</b><span v-if="p.q">{{ c.caches.includes(i) ? '' : p.q.r[i] }}</span><span v-if="c.votes" class="votes">{{ c.votes[i] }}{{ c.avis ? ' %' : '' }}</span>
        </button>
      </div>
      <p v-if="c.votes && !c.avis && p.phase === 'question'">Les chiffres montrent ce que les autres ont répondu jusqu’ici.</p>
      <p v-if="message" class="sub" role="status">{{ message }}</p>
      <div v-if="ouvert && choix !== null" class="stack dernier">
        <p class="sub">Réponse {{ LETTRES[choix] }}. C’est ton dernier mot&nbsp;?</p>
        <div class="deux"><button class="btn main" @click="confirmer">Oui</button><button class="btn" @click="choix = null">Non</button></div>
      </div>
      <section v-if="p.phase === 'question' && !c.sorti" class="stack">
        <p v-if="ouvert">Bonne réponse : {{ euros(Math.min(15, c.niv + 1)) }}. Erreur : {{ p.regle === 'tele' ? `tu sors avec ${euros(palier(c.niv))}` : `tu gardes ${euros(c.niv)}` }}.</p>
        <div class="jokers"><button v-for="(nom, j) in jokers" :key="j" class="btn" :disabled="!ouvert || c.jokers[j] !== undefined || (j === 'avis' && p.theme === 'cartes' && p.candidats.length < 2)" @click="envoyerJoker(j)">{{ nom }}</button></div>
        <p v-if="c.jokers.appel === p.n">Appelle qui tu veux{{ p.duree ? ' : une minute de plus pour tout le monde' : '' }}.</p>
        <template v-if="p.regle === 'tele' && ouvert && c.niv">
          <div v-if="arret" class="stack"><p>Partir maintenant avec {{ euros(c.niv) }} ?</p><div class="deux"><button class="btn main" @click="partir">Je m’arrête</button><button class="btn" @click="arret = false">Je continue</button></div></div>
          <button v-else class="btn" @click="arret = true">M’arrêter avec {{ euros(c.niv) }}</button>
        </template>
      </section>
      <Classement v-else-if="p.phase === 'reponse'" :candidats="p.candidats" :moi="c.id" :juste="p.juste" />
    </template>
  </div>
</template>

<script setup lang="ts">
import Classement from '@/components/QVGDM/Classement.vue';
import Sablier from '@/components/QVGDM/Sablier.vue';
import { JOKERS, LETTRES, classement, euros, palier, type Joker, type Vue } from '@/utils/millions';
import { nouvelId, ouvrirSalon, type Salon } from '@/utils/salon';

const props = defineProps<{ code: string }>();
const p = ref<Vue>();
const moi = ref<{ id: string; nom: string }>();
const prenom = ref('');
const lien = ref(false);
const choix = ref<number | null>(null);
const envoye = ref<{ essai: number; rep: number } | null>(null); // gardé pour renvoyer si le message se perd
const echeance = ref<number | null>(null);
const maintenant = ref(Date.now());
const dejaPris = ref(false);
const arret = ref(false);
const entendu = ref(Date.now()); // dernier signe de l'animateur, qui en donne un toutes les 4 secondes
let relanceA = Date.now();
let salon: Salon | undefined;
let horloge: ReturnType<typeof setInterval>;
let relance: ReturnType<typeof setInterval>;

const c = computed(() => p.value?.candidats.find((x) => x.id === moi.value?.id));
const secondes = computed(() => Math.max(0, Math.ceil(((echeance.value ?? 0) - maintenant.value) / 1000)));
const valide = computed(() => (envoye.value && envoye.value.essai === p.value?.essai ? envoye.value.rep : null));
const ouvert = computed(() => p.value?.phase === 'question' && !p.value.clos && !p.value.attente && !!c.value && !c.value.sorti && !c.value.fait && valide.value === null && (!echeance.value || secondes.value > 0));
const jokers = computed(() => { const { moitie, ...autres } = JOKERS; return (p.value?.theme !== 'cartes' ? { moitie, ...autres } : { ...autres, avis: 'Avis des autres' }) as Partial<Record<Joker, string>>; });
const muet = computed(() => !!p.value && !p.value.ferme && maintenant.value - entendu.value > 10000);
const message = computed(() => {
  if (!p.value || !c.value) return '';
  if (c.value.sorti && (c.value.sorti.n < p.value.n || c.value.sorti.motif === 'arret')) return c.value.sorti.motif === 'arret' ? 'Tu t’es arrêté là. Regarde la suite !' : 'Tu es éliminé. Regarde la suite !';
  if (p.value.phase === 'reponse') return c.value.rep === null ? 'Tu n’as pas répondu' : c.value.rep === p.value.juste ? 'Bonne réponse !' : 'Mauvaise réponse';
  if (p.value.attente) return 'Tu pourras répondre dès la fin de la lecture';
  if (c.value.fait) return 'Réponse enregistrée';
  if (valide.value !== null) return 'Envoi de ta réponse…';
  return ouvert.value ? '' : 'Temps écoulé';
});
const bilan = computed(() => {
  const l = classement(p.value?.candidats ?? []);
  const m = l.find((x) => x.id === moi.value?.id);
  if (!m) return 'Partie terminée';
  return m.rang > 1 ? `Tu repars avec ${euros(m.niv)}` : l.filter((x) => x.rang === 1).length > 1 ? `Égalité à ${euros(m.niv)}` : `Tu gagnes avec ${euros(m.niv)}`;
});
const classe = (i: number) => {
  if (p.value?.phase === 'reponse') return i === p.value.juste ? 'juste' : i === c.value?.rep ? 'fausse' : '';
  return i === (valide.value ?? choix.value) ? 'choisie' : '';
};

const garder = () => { try { sessionStorage.setItem('millions-candidat', JSON.stringify({ code: props.code, moi: moi.value, envoye: envoye.value })); } catch { /* stockage bloqué */ } };
// Gardé par onglet, pas par téléphone : deux onglets du même navigateur sont deux candidats.
const inscrire = () => {
  const nom = prenom.value.trim();
  dejaPris.value = !!p.value?.candidats.some((x) => x.nom.toLowerCase() === nom.toLowerCase());
  if (!dejaPris.value) entrer(nouvelId(), nom);
};
const partir = () => { arret.value = false; choix.value = null; salon?.envoyer({ type: 'arret', id: moi.value!.id, essai: p.value!.essai }); };
const entrer = (id: string, nom: string) => { moi.value = { id, nom }; garder(); synchroniser(); };
const confirmer = () => {
  if (!p.value || choix.value === null) return;
  envoye.value = { essai: p.value.essai, rep: choix.value };
  garder();
  navigator.vibrate?.(60);
  synchroniser();
};
const envoyerJoker = (joker: Joker) => { choix.value = null; salon?.envoyer({ type: 'joker', id: moi.value!.id, essai: p.value!.essai, joker }); };
const synchroniser = () => {
  if (!salon?.ouvert() || !moi.value || !p.value || p.value.ferme) return;
  if (p.value.retires.includes(moi.value.id)) { moi.value = undefined; garder(); return; }
  if (!c.value) salon.envoyer({ type: 'join', ...moi.value });
  else if (valide.value !== null && !c.value.fait && p.value.phase === 'question' && !p.value.clos) salon.envoyer({ type: 'rep', id: moi.value.id, ...envoye.value });
};
const recevoir = (o: Vue) => {
  if (!Array.isArray(o.candidats) || (p.value && o.v <= p.value.v)) return;
  if (o.essai !== p.value?.essai) { choix.value = null; arret.value = false; }
  p.value = o;
  maintenant.value = entendu.value = Date.now();
  echeance.value = o.reste === null ? null : Date.now() + o.reste;
  if (o.ferme) { sessionStorage.removeItem('millions-candidat'); salon?.fermer(); return; }
  synchroniser();
};

onMounted(async () => {
  try { const d = JSON.parse(sessionStorage.getItem('millions-candidat') ?? 'null'); if (d?.code === props.code) { moi.value = d.moi; envoye.value = d.envoye; } } catch { /* rien à reprendre */ }
  horloge = setInterval(() => {
    const restait = ouvert.value;
    maintenant.value = Date.now();
    if (restait && echeance.value && !secondes.value && choix.value !== null) confirmer(); // temps écoulé : la réponse choisie part quand même
    if (muet.value && maintenant.value - relanceA > 10000) { relanceA = maintenant.value; salon?.relancer(); }
  }, 250);
  relance = setInterval(synchroniser, 1200);
  // « salut » demande au maître du jeu un état frais : le message gardé par le relais a un chrono dépassé.
  const saluer = () => salon?.envoyer({ type: 'salut' });
  salon = await ouvrirSalon('millions', props.code, false, recevoir, (ok) => { lien.value = ok; if (ok) saluer(); });
  if (salon.ouvert()) saluer();
});
onBeforeUnmount(() => { clearInterval(horloge); clearInterval(relance); salon?.fermer(); });
</script>

<style>
.reponse span { flex: 1; min-width: 0; }
.candidat .reponse { width: 100%; }
.candidat .propositions.lettres { grid-template-columns: 1fr 1fr; }
.lettres .reponse { min-height: 104px; justify-content: center; font-size: 44px; }
.reponse .votes { flex: none; font-variant-numeric: tabular-nums; }
.jokers { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; }
.btn.lien { display: grid; place-items: center; }
.dernier { position: sticky; bottom: 12px; z-index: 1; background: var(--bg); border: 1px solid var(--line); border-radius: 14px; padding: 16px; }
</style>
