<template>
  <!-- Une manche : chacun écrit -->
  <template v-if="p.phase === 'ecriture'">
    <div v-if="lancement" class="lancer" role="status">
      <Rouleau :lettre="lettreDe" />
      <p class="sub">{{ p.finalistes ? 'Manche finale' : `Manche ${p.n} sur ${p.manches}` }}</p>
    </div>
    <template v-else>
      <div class="barre">
        <Rouleau :lettre="p.lettre" :reste="Math.min(100, (secondes / p.duree) * 100)" />
        <div><p class="temps" role="timer">{{ temps }}</p><p>{{ etat }}</p></div>
      </div>
      <form v-if="joue(p, moi)" class="stack" @submit.prevent>
        <label v-for="(_, i) in reps" :key="i" class="field ligne">
          <span>{{ p.carte[i] ?? `Catégorie ${i + 1} de ta carte` }}</span>
          <input :ref="(el) => { champs[i] = el as HTMLInputElement }" v-model="reps[i]" class="input" maxlength="60" autocomplete="off" autocapitalize="sentences" :enterkeyhint="i < NB - 1 ? 'next' : 'done'" :disabled="fige" @keydown.enter.prevent="apres(i)">
          <small v-if="reps[i].trim().length > 2 && !bonneLettre(reps[i], p.lettre)">Le premier mot important doit commencer par {{ p.lettre }}</small>
        </label>
        <button type="button" class="btn main" :disabled="temporel" @click="fini = !fini">{{ fini ? 'Reprendre mes réponses' : 'J’ai fini' }}</button>
      </form>
      <template v-else><h1 class="title">Les finalistes écrivent</h1><p>Tu jugeras leurs réponses juste après : {{ noms(p.finalistes ?? []) }}.</p><ol v-if="p.carte.length" class="stack"><li v-for="c in p.carte" :key="c">{{ c }}</li></ol></template>
    </template>
  </template>

  <!-- Les réponses, catégorie par catégorie -->
  <template v-else-if="p.phase === 'votes'">
    <div class="barre fixe"><Rouleau :lettre="p.lettre" /><div><p>Catégorie {{ p.cat + 1 }} sur {{ NB }}</p><h1 class="sub">{{ p.carte[p.cat] ?? 'Lisez-la sur vos cartes' }}</h1></div></div>
    <ul class="stack">
      <li v-for="g in liste" :key="g.cle" class="rep" :class="{ refusee: g.refuse }">
        <div class="tete-rep"><div><b class="mot">{{ g.texte }}</b><p>{{ noms(g.ids) }}</p></div><span class="pts" :aria-label="`${g.points} point${g.points > 1 ? 's' : ''}`">{{ g.points }}</span></div>
        <p v-if="g.defaut">{{ g.defaut === 'lettre' ? `Ne commence pas par ${p.lettre}` : 'Déjà utilisée dans cette manche' }}</p>
        <template v-else-if="g.conteste">
          <p role="status">{{ g.refuse ? 'Refusée' : 'Acceptée' }} : {{ g.refus.length }} contre sur {{ g.electeurs.length }}. {{ g.ids.includes(moi) ? 'Défends-toi !' : '' }}</p>
          <div v-if="g.electeurs.includes(moi)" class="deux"><button class="btn" :class="{ main: vote(g) === true }" :aria-pressed="vote(g) === true" @click="voter(g, true)">J’accepte</button><button class="btn" :class="{ main: vote(g) === false }" :aria-pressed="vote(g) === false" @click="voter(g, false)">Je refuse</button></div>
        </template>
        <button v-else-if="g.electeurs.includes(moi)" class="contester" @click="voter(g, false)">Contester</button>
      </li>
    </ul>
    <p v-if="!liste.length" class="sub">Personne n’a trouvé.</p>
    <p v-else-if="muets.length">Sans réponse : {{ noms(muets) }}</p>
  </template>

  <template v-else-if="p.phase === 'manche'">
    <h1 class="title">{{ titreManche }}</h1>
    <ol class="stack">
      <li v-for="j in rang" :key="j.id" class="rep joueur-maki" :class="{ moi: j.id === moi }"><div><b class="mot">{{ j.nom }}</b><p>{{ manches(j.id) }}</p></div><span class="pts large">{{ j.points[p.n - 1] ?? 0 }}</span></li>
    </ol>
    <details v-if="mesReponses.length"><summary class="btn">Mes réponses en {{ p.lettre }}</summary><ul class="stack mes"><li v-for="r in mesReponses" :key="r.i"><span>{{ p.carte[r.i] ?? `Catégorie ${r.i + 1}` }}</span><b>{{ r.texte }}, {{ r.points }} pt{{ r.points > 1 ? 's' : '' }}</b></li></ul></details>
  </template>

  <template v-else-if="p.phase === 'creatif'">
    <h1 class="title">Encore à égalité</h1>
    <template v-if="!joue(p, moi) && !ancienFinaliste"><p>Qui a été le plus créatif ? À toi de choisir.</p><button v-for="id in p.finalistes" :key="id" class="btn" :class="{ main: p.coups[moi] === id }" :aria-pressed="p.coups[moi] === id" @click="emit('msg', { type: 'coup', essai: p.essai, pour: id })">{{ noms([id]) }}</button></template>
    <p v-else>Les autres votent pour le plus créatif : {{ noms(p.finalistes ?? []) }}.</p>
    <p role="status">{{ Object.keys(p.coups).length }} vote{{ Object.keys(p.coups).length > 1 ? 's' : '' }} reçu{{ Object.keys(p.coups).length > 1 ? 's' : '' }}</p>
  </template>

  <template v-else-if="p.phase === 'fin'">
    <div class="lancer"><Rouleau :lettre="noms(p.gagnants.slice(0, 1)).charAt(0).toUpperCase() || 'M'" /></div>
    <h1 class="title centre">{{ p.gagnants.length > 1 ? `Victoire partagée : ${noms(p.gagnants)}` : p.gagnants.length ? `${noms(p.gagnants)} gagne la partie` : 'Partie terminée' }}</h1>
    <ol class="stack"><li v-for="j in final" :key="j.id" class="rep joueur-maki" :class="{ moi: j.id === moi }"><div><b class="mot">{{ j.nom }}</b><p>{{ j.total }} points en tout</p></div><span class="pts large">{{ victoires(p, j.id) }}</span></li></ol>
    <p>Le grand chiffre compte les manches gagnées.</p>
  </template>
</template>

<script setup lang="ts">
import Rouleau from '@/components/Maki/Rouleau.vue';
import { LETTRES, NB, bonneLettre, groupes, joue, victoires, type Groupe, type Vue } from '@/utils/maki';

// echeance : heure de fin sur l'horloge de ce téléphone.
const props = defineProps<{ p: Vue; moi: string; code: string; echeance: number | null; maintenant: number }>();
const emit = defineEmits<{ msg: [Record<string, unknown>] }>();

const reps = ref<string[]>(Array(NB).fill(''));
const fini = ref(false);
const champs: HTMLInputElement[] = [];
let rev = 0;

const restant = computed(() => Math.max(0, (props.echeance ?? 0) - props.maintenant));
const lancement = computed(() => restant.value > props.p.duree * 1000);
const secondes = computed(() => Math.ceil(restant.value / 1000));
const temps = computed(() => `${Math.floor(secondes.value / 60)}:${String(secondes.value % 60).padStart(2, '0')}`);
// Le dé roule, puis s'arrête sur la lettre une seconde et demie avant le chrono.
const lettreDe = computed(() => (restant.value - props.p.duree * 1000 > 1500 ? LETTRES[Math.floor(props.maintenant / 100) % LETTRES.length] : props.p.lettre));
const temporel = computed(() => props.p.phase !== 'ecriture' || !restant.value);
const fige = computed(() => fini.value || temporel.value);
const etat = computed(() => {
  if (!restant.value) return 'Stop ! On pose les feutres.';
  const actifs = props.p.joueurs.filter((j) => joue(props.p, j.id));
  return `${actifs.filter((j) => j.fini).length} sur ${actifs.length} ont fini`;
});
const apres = (i: number) => { if (champs[i + 1]) champs[i + 1].focus(); else champs[i]?.blur(); };

// Brouillon gardé par onglet, puis renvoyé tant que le meneur n'a pas la dernière version.
const cleBrouillon = () => `${props.code}/${props.p.essai}/${props.moi}`;
const envoyer = () => {
  const j = props.p.joueurs.find((x) => x.id === props.moi);
  if (j && rev > j.rev && props.p.phase === 'ecriture' && joue(props.p, props.moi)) emit('msg', { type: 'reps', essai: props.p.essai, rev, reps: [...reps.value], fini: fini.value });
};
let charge = false;
watch(() => props.p.essai, () => {
  charge = true;
  let d: any;
  try { d = JSON.parse(sessionStorage.getItem('maki-brouillon') ?? 'null'); } catch { /* rien */ }
  const bon = d?.cle === cleBrouillon();
  reps.value = bon ? d.reps : Array(NB).fill('');
  fini.value = bon ? d.fini : false;
  rev = bon ? d.rev : 0;
  nextTick(() => { charge = false; });
}, { immediate: true });
watch([reps, fini], () => {
  if (charge) return;
  rev++;
  try { sessionStorage.setItem('maki-brouillon', JSON.stringify({ cle: cleBrouillon(), reps: reps.value, fini: fini.value, rev })); } catch { /* stockage bloqué */ }
}, { deep: true });
watch(fini, () => { if (!charge) nextTick(envoyer); });
watch(() => !restant.value, (stop) => { if (stop) { envoyer(); navigator.vibrate?.(200); } });
const relance = setInterval(envoyer, 900);
onBeforeUnmount(() => clearInterval(relance));

const noms = (ids: string[]) => ids.map((id) => props.p.joueurs.find((j) => j.id === id)?.nom).filter(Boolean).join(', ');
const liste = computed(() => groupes(props.p, props.p.cat));
const muets = computed(() => props.p.joueurs.filter((j) => joue(props.p, j.id) && !j.reps[props.p.cat]?.trim()).map((j) => j.id));
const vote = (g: Groupe) => props.p.votes[`${props.p.cat}|${g.cle}`]?.[props.moi];
const voter = (g: Groupe, ok: boolean) => emit('msg', { type: 'vote', essai: props.p.essai, cat: props.p.cat, cle: g.cle, ok });

const rang = computed(() => props.p.joueurs.filter((j) => joue(props.p, j.id)).sort((a, b) => (b.points[props.p.n - 1] ?? 0) - (a.points[props.p.n - 1] ?? 0)));
const titreManche = computed(() => {
  const max = rang.value[0]?.points[props.p.n - 1] ?? 0;
  const g = rang.value.filter((j) => j.points[props.p.n - 1] === max);
  if (!max) return 'Aucun point cette fois';
  return g.length > 1 ? `Égalité : ${g.map((j) => j.nom).join(', ')}` : `${g[0].nom} gagne la manche`;
});
const manches = (id: string) => { const v = victoires(props.p, id); return v ? `${v} manche${v > 1 ? 's' : ''} gagnée${v > 1 ? 's' : ''}` : 'Aucune manche gagnée'; };
const mesReponses = computed(() => Array.from({ length: NB }, (_, i) => ({ i, g: groupes(props.p, i).find((x) => x.ids.includes(props.moi)) })).filter((x) => x.g).map(({ i, g }) => ({ i, texte: props.p.joueurs.find((j) => j.id === props.moi)!.reps[i], points: g!.points })));
const ancienFinaliste = computed(() => (props.p.joueurs.find((j) => j.id === props.moi)?.points[props.p.n - 1] ?? null) !== null);
const final = computed(() => props.p.joueurs.map((j) => ({ ...j, total: j.points.reduce<number>((a, b) => a + (b ?? 0), 0) })).sort((a, b) => Number(props.p.gagnants.includes(b.id)) - Number(props.p.gagnants.includes(a.id)) || victoires(props.p, b.id) - victoires(props.p, a.id) || b.total - a.total));
</script>

<style>
.lancer { display: grid; justify-items: center; gap: 16px; padding: 24px 0; }
.lancer .rouleau { width: min(62vw, 260px); }
.barre { position: sticky; top: 0; z-index: 2; display: grid; grid-template-columns: 76px 1fr; gap: 14px; align-items: center; margin: 0 -16px; padding: calc(8px + env(safe-area-inset-top)) 16px 8px; background: var(--bg); }
.temps { font: 400 34px/1 "Lilita One", Figtree, sans-serif; font-variant-numeric: tabular-nums; }
.ligne span { line-height: 1.25; }
.ligne small { font-size: 15px; font-weight: 500; }
.rep { display: grid; gap: 10px; padding: 14px; background: var(--soft); border-radius: 14px; }
.tete-rep, .joueur-maki { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center; }
.mot { font-size: 21px; line-height: 1.2; overflow-wrap: anywhere; }
.refusee .mot { text-decoration: line-through; }
.pts { display: grid; place-items: center; width: 44px; aspect-ratio: 1; border-radius: 50%; background: var(--accent); color: var(--on); font: 400 22px "Lilita One", Figtree, sans-serif; }
.pts.large { width: 54px; font-size: 26px; }
.refusee .pts { background: transparent; color: inherit; box-shadow: inset 0 0 0 2px var(--line); }
.contester { justify-self: start; min-height: 44px; text-decoration: underline; text-underline-offset: 3px; }
.joueur-maki.moi { box-shadow: inset 0 0 0 2px var(--accent); }
.centre { text-align: center; }
.maki summary { display: grid; place-items: center; cursor: pointer; }
.mes { margin-top: 14px; }
.mes li { display: grid; }
</style>
