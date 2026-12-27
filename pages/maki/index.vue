<template>
  <main class="maki">
    <Meneur v-if="meneur" :code="meneur.code" :depart="meneur.partie" @termine="meneur = undefined; reprise = undefined; creation = false" />
    <Invite v-else-if="code" :key="code" :code="code" />

    <form v-else-if="creation" class="wrap" @submit.prevent="creer">
      <button type="button" class="back" @click="creation = false">Retour</button>
      <h1 class="title">Créer une partie</h1>
      <label class="field">Ton prénom<input v-model="prenom" class="input" maxlength="20" autocomplete="given-name" required></label>
      <fieldset class="stack"><legend class="sub">Catégories</legend>
        <label v-for="s in SOURCES" :key="s.v" class="option"><input v-model="source" type="radio" name="source" :value="s.v"><span><b>{{ s.nom }}</b><br>{{ s.aide }}</span></label>
      </fieldset>
      <fieldset class="stack"><legend class="sub">Temps pour écrire</legend>
        <div class="durees"><label v-for="d in [120, 180, 240]" :key="d" class="option"><input v-model="duree" type="radio" name="duree" :value="d"><b>{{ d / 60 }} min</b></label></div>
      </fieldset>
      <fieldset class="stack"><legend class="sub">Manches</legend>
        <div class="durees"><label v-for="m in [1, 3, 5]" :key="m" class="option"><input v-model="manches" type="radio" name="manches" :value="m"><b>{{ m }}</b></label></div>
      </fieldset>
      <button class="btn main">Afficher le QR code</button>
    </form>

    <div v-else class="wrap">
      <NuxtLink class="back" to="/">Tous les jeux</NuxtLink>
      <div class="plateau"><Rouleau lettre="M" /><Rouleau lettre="M" /><Rouleau lettre="M" /></div>
      <h1 class="title grand">Mamie Moule Maki</h1>
      <p>Une lettre, huit catégories farfelues, deux minutes. De 2 à 12 joueurs, chacun écrit sur son téléphone.</p>
      <div class="stack">
        <button v-if="reprise" class="btn main" @click="meneur = reprise">Reprendre ma partie</button>
        <button class="btn" :class="{ main: !reprise }" @click="creation = true">Créer une partie</button>
      </div>
      <form class="stack" @submit.prevent="rejoindre">
        <label class="field">Code de la partie<input v-model="saisie" class="input" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>
        <p v-if="erreur" role="alert">Ce code n’est pas bon : il a 6 lettres ou chiffres.</p>
        <button class="btn">Rejoindre une partie</button>
      </form>
      <Regles />
    </div>
  </main>
</template>

<script setup lang="ts">
import Invite from '@/components/Maki/Invite.vue';
import Meneur from '@/components/Maki/Meneur.vue';
import Regles from '@/components/Maki/Regles.vue';
import Rouleau from '@/components/Maki/Rouleau.vue';
import { joueur, nouvellePartie, type Partie } from '@/utils/maki';
import { codeValide, nouveauCode, nouvelId } from '@/utils/salon';

const SOURCES = [
  { v: 'famille', nom: 'En famille', aide: 'Drôles et sans gêne, dès 8 ans environ' },
  { v: 'adultes', nom: 'Entre adultes', aide: 'Plus coquines, à garder pour l’apéro' },
  { v: 'boite', nom: 'Les cartes de ma boîte', aide: 'L’app fait le dé, le sablier, les votes et les points' },
] as const;

const code = ref('');
const saisie = ref('');
const erreur = ref(false);
const creation = ref(false);
const prenom = ref('');
const source = ref<Partie['source']>('famille');
const duree = ref(120);
const manches = ref(5);
const meneur = ref<{ code: string; partie: Partie }>();
const reprise = ref<{ code: string; partie: Partie }>();
let verrou: WakeLockSentinel | undefined;

const creer = () => { if (prenom.value.trim()) meneur.value = { code: nouveauCode(), partie: nouvellePartie(source.value, duree.value, manches.value, [joueur(nouvelId(), prenom.value.trim())]) }; };
const rejoindre = () => {
  const c = saisie.value.trim().toUpperCase();
  erreur.value = !codeValide(c);
  if (!erreur.value) location.hash = c;
};
const lireAdresse = () => { const c = location.hash.slice(1).toUpperCase(); code.value = codeValide(c) ? c : ''; };
// L'écran reste allumé pendant la partie ; iOS relâche le verrou à chaque passage en arrière-plan.
const veiller = async () => { if (!document.hidden && (meneur.value || code.value)) try { verrou = await navigator.wakeLock?.request('screen'); } catch { /* refusé */ } };

useHead({ title: 'Mamie Moule Maki', link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Bagel+Fat+One&display=swap' }] });
watch([meneur, code], veiller);
onMounted(() => {
  lireAdresse();
  try { const d = JSON.parse(localStorage.getItem('maki-meneur') ?? 'null'); if (d?.partie?.joueurs?.length) reprise.value = d; } catch { /* rien à reprendre */ }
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
.plateau { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.maki .bandeau { background: var(--accent); color: var(--on); border-radius: 10px; padding: 8px 14px; font-weight: 700; text-align: center; }
.maki .code { font: 700 32px/1 Figtree, sans-serif; letter-spacing: .06em; }
.maki .invite { display: grid; grid-template-columns: minmax(0, 190px) 1fr; gap: 16px; align-items: center; }
.maki .qr { background: #fff; border-radius: 10px; aspect-ratio: 1; overflow: hidden; }
.maki .qr svg { width: 100%; height: 100%; display: block; }
.maki .deux { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.maki .joueur { display: flex; align-items: center; gap: 12px; min-height: 50px; padding: 8px 14px; background: var(--soft); border-radius: 10px; }
.maki .joueur b { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.maki .retirer { min-height: 44px; padding: 0 4px; text-decoration: underline; text-underline-offset: 3px; }
.maki .option { display: flex; align-items: center; gap: 12px; min-height: 56px; padding: 10px 14px; background: var(--soft); border: 1px solid var(--line); border-radius: 10px; }
.maki .option input { width: 20px; height: 20px; flex: none; accent-color: var(--accent); }
.maki .option:has(:checked) { border-color: var(--ink); }
.maki .durees { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.maki fieldset legend { margin-bottom: 12px; }
.maki .btn.lien { display: grid; place-items: center; }
.maki .title { font-weight: 400; }
.maki .sub { font-weight: 400; }
.grand { font-size: clamp(40px, 12vw, 58px); line-height: 1; }
</style>
