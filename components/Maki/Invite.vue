<template>
  <div class="wrap">
    <p v-if="!lien || muet" class="bandeau" role="status">Connexion avec le meneur en cours…</p>
    <form v-if="!moi && !p?.ferme" class="stack" @submit.prevent="inscrire">
      <h1 class="title">Entre dans la partie</h1>
      <label class="field">Ton prénom<input v-model="prenom" class="input" maxlength="20" autocomplete="given-name" required></label>
      <p v-if="dejaPris" role="alert">{{ prenom.trim() }} est déjà dans la partie. Si c’est toi, touche ton prénom en dessous. Sinon, ajoute une initiale.</p>
      <button class="btn main" :disabled="!prenom.trim() || !p">Rejoindre</button>
      <p v-if="!p">Recherche de la partie {{ code }}… Vérifie le code si ça dure.</p>
      <template v-else-if="p.joueurs.length > 1"><p>Tu étais déjà dans la partie ? Touche ton prénom.</p><button v-for="j in p.joueurs.slice(1)" :key="j.id" type="button" class="btn" @click="entrer(j.id, j.nom)">{{ j.nom }}</button></template>
    </form>
    <template v-else-if="p && moi && (dedans || p.ferme) && p.phase !== 'salle'">
      <Table :p="p" :moi="moi.id" :code="code" :echeance="echeance" :maintenant="maintenant" @msg="envoyer" />
      <NuxtLink v-if="p.ferme" class="btn lien" to="/">Tous les jeux</NuxtLink>
    </template>
    <NuxtLink v-else-if="p?.ferme" class="btn lien" to="/">La partie est terminée, voir tous les jeux</NuxtLink>
    <template v-else>
      <h1 class="title">{{ dedans ? `Bienvenue ${dedans.nom}` : 'Inscription en cours…' }}</h1>
      <p v-if="dedans">Le dé va rouler ici. Garde cette page ouverte.</p>
      <Regles />
    </template>
  </div>
</template>

<script setup lang="ts">
import Regles from '@/components/Maki/Regles.vue';
import Table from '@/components/Maki/Table.vue';
import type { Vue } from '@/utils/maki';
import { nouvelId, ouvrirSalon, type Salon } from '@/utils/salon';

const props = defineProps<{ code: string }>();
const p = ref<Vue>();
const moi = ref<{ id: string; nom: string }>();
const prenom = ref('');
const dejaPris = ref(false);
const lien = ref(false);
const echeance = ref<number | null>(null);
const maintenant = ref(Date.now());
const entendu = ref(Date.now());
let relanceA = Date.now();
let salon: Salon | undefined;
let parti = false;
let horloge: ReturnType<typeof setInterval>;
let relance: ReturnType<typeof setInterval>;

const dedans = computed(() => p.value?.joueurs.find((j) => j.id === moi.value?.id));
const muet = computed(() => !!p.value && !p.value.ferme && maintenant.value - entendu.value > 10000);
const garder = () => { try { sessionStorage.setItem('maki-joueur', JSON.stringify({ code: props.code, moi: moi.value })); } catch { /* stockage bloqué */ } };
const inscrire = () => {
  const nom = prenom.value.trim();
  dejaPris.value = !!p.value?.joueurs.some((j) => j.nom.toLowerCase() === nom.toLowerCase());
  if (!dejaPris.value) entrer(nouvelId(), nom);
};
const entrer = (id: string, nom: string) => { moi.value = { id, nom }; garder(); synchroniser(); };
const envoyer = (m: Record<string, unknown>) => { if (moi.value) salon?.envoyer({ ...m, id: moi.value.id }); };
const synchroniser = () => {
  if (!salon?.ouvert() || !moi.value || !p.value || p.value.ferme) return;
  if (p.value.retires.includes(moi.value.id)) { moi.value = undefined; garder(); return; }
  if (!dedans.value) salon.envoyer({ type: 'join', ...moi.value });
};
const recevoir = (o: Vue) => {
  if (!Array.isArray(o.joueurs) || (p.value && o.v <= p.value.v)) return;
  maintenant.value = entendu.value = Date.now();
  echeance.value = o.reste === null ? null : Date.now() + o.reste;
  p.value = o;
  if (o.ferme) { sessionStorage.removeItem('maki-joueur'); salon?.fermer(); return; }
  synchroniser();
};
onMounted(async () => {
  try { const d = JSON.parse(sessionStorage.getItem('maki-joueur') ?? 'null'); if (d?.code === props.code) moi.value = d.moi; } catch { /* rien à reprendre */ }
  horloge = setInterval(() => {
    maintenant.value = Date.now();
    if (muet.value && maintenant.value - relanceA > 10000) { relanceA = maintenant.value; salon?.relancer(); }
  }, 100);
  relance = setInterval(synchroniser, 1200);
  const saluer = () => salon?.envoyer({ type: 'salut' });
  const s = await ouvrirSalon('maki', props.code, false, recevoir, (ok) => { lien.value = ok; if (ok) saluer(); });
  if (parti) return s.fermer();
  salon = s;
  if (salon.ouvert()) saluer();
});
onBeforeUnmount(() => { parti = true; clearInterval(horloge); clearInterval(relance); salon?.fermer(); });
</script>
