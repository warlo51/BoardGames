<template>
  <main class="qv">
    <Maitre v-if="maitre" :code="maitre.code" :depart="maitre.partie" @termine="maitre = undefined; reprise = undefined" />
    <Candidat v-else-if="code" :key="code" :code="code" />

    <form v-else-if="creation" class="wrap" @submit.prevent="creer">
      <button type="button" class="back" @click="creation = false">Retour</button>
      <h1 class="title">Créer une partie</h1>
      <p>Tu seras le maître du jeu : cet écran affiche les questions et le QR code.</p>
      <fieldset class="stack"><legend class="sub">Questions</legend>
        <label v-for="o in THEMES" :key="o.v" class="option"><input v-model="theme" type="radio" name="theme" :value="o.v"><span><b>{{ o.nom }}</b><br>{{ o.aide }}</span></label>
      </fieldset>
      <fieldset v-if="theme !== 'cartes'" class="stack"><legend class="sub">Qui voit les questions ?</legend>
        <label class="option"><input v-model="lecture" type="radio" name="lecture" :value="false"><span><b>Tout le monde</b><br>Elles s’affichent aussi sur les téléphones</span></label>
        <label class="option"><input v-model="lecture" type="radio" name="lecture" :value="true"><span><b>Seulement moi</b><br>Tu les lis à voix haute, les téléphones ont A, B, C et D</span></label>
      </fieldset>
      <fieldset class="stack"><legend class="sub">En cas d’erreur</legend>
        <label class="option"><input v-model="regle" type="radio" name="regle" value="douce"><span><b>On continue</b><br>Personne n’est éliminé, personne ne perd ses gains</span></label>
        <label class="option"><input v-model="regle" type="radio" name="regle" value="tele"><span><b>On sort, comme à la télé</b><br>Le candidat repart avec le dernier palier</span></label>
      </fieldset>
      <fieldset class="stack"><legend class="sub">Temps pour répondre</legend>
        <div class="durees"><label v-for="d in DUREES" :key="d" class="option"><input v-model="duree" type="radio" name="duree" :value="d"><b>{{ d ? d + ' s' : 'Sans' }}</b></label></div>
      </fieldset>
      <button class="btn main">Afficher le QR code</button>
    </form>

    <div v-else class="wrap">
      <NuxtLink class="back" to="/">Tous les jeux</NuxtLink>
      <img class="logo" src="/covers/millions.jpg" alt="Qui veut gagner des millions">
      <p>Un écran pose les questions. Chaque candidat scanne le QR code et répond depuis son téléphone.</p>
      <div class="stack">
        <button v-if="reprise" class="reponse seul" @click="maitre = reprise"><span>Reprendre ma partie</span></button>
        <button class="reponse seul" @click="creation = true"><span>Créer une partie</span></button>
      </div>
      <form class="stack" @submit.prevent="rejoindre">
        <label class="field">Code de la partie<input v-model="saisie" class="input" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>
        <p v-if="erreur" role="alert">Ce code n’est pas bon : il a 6 lettres ou chiffres.</p>
        <button class="btn">Rejoindre une partie</button>
      </form>
    </div>
  </main>
</template>

<script setup lang="ts">
import Candidat from '@/components/QVGDM/Candidat.vue';
import Maitre from '@/components/QVGDM/Maitre.vue';
import { nouvellePartie, type Partie } from '@/utils/millions';
import { codeValide, nouveauCode } from '@/utils/salon';

const THEMES = [
  { v: 'tous', nom: 'Tout public', aide: '500 questions, de facile à très difficile' },
  { v: 'enfants', nom: 'Enfants', aide: '150 questions, à partir de 5 ans environ' },
  { v: 'cartes', nom: 'Les cartes de ma boîte', aide: 'L’app n’affiche aucune question : tu lis tes cartes' },
] as const;
const DUREES = [30, 60, 0];

const code = ref('');
const saisie = ref('');
const erreur = ref(false);
const creation = ref(false);
const theme = ref<Partie['theme']>('tous');
const duree = ref(60);
const lecture = ref(false);
const regle = ref<Partie['regle']>('douce');
const maitre = ref<{ code: string; partie: Partie }>();
const reprise = ref<{ code: string; partie: Partie }>();
let verrou: WakeLockSentinel | undefined;

const creer = () => { maitre.value = { code: nouveauCode(), partie: nouvellePartie(theme.value, duree.value, lecture.value || theme.value === 'cartes', regle.value) }; };
const rejoindre = () => {
  const c = saisie.value.trim().toUpperCase();
  erreur.value = !codeValide(c);
  if (!erreur.value) location.hash = c;
};
const lireAdresse = () => { const c = location.hash.slice(1).toUpperCase(); code.value = codeValide(c) ? c : ''; };
// L'écran reste allumé pendant la partie ; iOS relâche le verrou à chaque passage en arrière-plan.
const veiller = async () => { if (!document.hidden && (maitre.value || code.value)) try { verrou = await navigator.wakeLock?.request('screen'); } catch { /* refusé */ } };

useHead({ title: 'Qui veut gagner des millions' });
watch([maitre, code], veiller);
onMounted(() => {
  lireAdresse();
  try { const d = JSON.parse(localStorage.getItem('millions-maitre') ?? 'null'); if (d?.partie?.regle) reprise.value = d; } catch { /* rien à reprendre */ }
  addEventListener('hashchange', lireAdresse);
  document.addEventListener('visibilitychange', veiller);
});
onBeforeUnmount(() => {
  removeEventListener('hashchange', lireAdresse);
  document.removeEventListener('visibilitychange', veiller);
  verrou?.release();
});
</script>

<style>
.logo { width: 100%; border-radius: 12px; }
/* Le losange étiré du plateau télé : un contour (le lien) et un fond (::before) découpés pareil. */
.reponse { --fond: var(--soft); --trait: var(--line); --coupe: polygon(18px 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 18px 100%, 0 50%); position: relative; isolation: isolate; display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 10px 32px; background: var(--trait); clip-path: var(--coupe); font-weight: 700; font-size: 20px; text-align: left; overflow-wrap: anywhere; touch-action: manipulation; }
.reponse::before { content: ""; position: absolute; inset: 2px 3px; z-index: -1; background: var(--fond); clip-path: var(--coupe); }
.reponse b { color: var(--accent); }
.reponse.seul { justify-content: center; text-align: center; }
.qv .reponse:focus-visible { outline: none; --trait: #ffffff; }
.option { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 10px 14px; background: var(--soft); border: 1px solid var(--line); border-radius: 10px; }
.option input { width: 20px; height: 20px; flex: none; accent-color: var(--accent); }
.option:has(:checked) { border-color: var(--accent); }
.durees { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
fieldset legend { margin-bottom: 12px; }
.reponse.choisie { --fond: var(--accent); color: var(--on); }
.reponse.juste { --fond: #1f8f4e; --trait: #8df0b3; }
.reponse.fausse { --fond: #b3261e; --trait: #ffb4ab; }
.reponse.choisie b, .reponse.juste b, .reponse.fausse b { color: inherit; }
.reponse:disabled:not(.choisie, .juste, .fausse) { opacity: .5; }
</style>
