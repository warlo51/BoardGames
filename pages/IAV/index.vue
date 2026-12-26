<template>
  <main class="iav">
    <div v-if="etape < 0" class="wrap">
      <NuxtLink class="back" to="/">Tous les jeux</NuxtLink>
      <img class="boite" src="/covers/intrigues.jpg" alt="">
      <h1 class="title">Intrigues à Venise</h1>
      <p>Prépare ton carnet d’enquête : ton identité secrète, ta couleur et tes adversaires.</p>
      <button class="btn main" @click="etape = 0">Commencer l’enquête</button>
    </div>
    <div v-else class="wrap">
      <div class="haut"><button class="back" @click="etape--">Retour</button><span>{{ etape + 1 }} sur 5</span></div>
      <h1 class="title">{{ ETAPES[etape].titre }}</h1>
      <div v-if="etape < 3" class="cartes">
        <button v-for="c in ETAPES[etape].cartes" :key="c.id" :aria-label="c.nom" @click="choisir(c.id)"><img :src="c.img" alt=""></button>
      </div>
      <div v-else-if="etape === 3" class="cartes couleurs">
        <button v-for="c in COULEURS" :key="c.id" :style="{ background: c.fond, color: c.texte }" @click="choisir(c.id)">{{ c.id }}</button>
      </div>
      <form v-else class="stack" @submit.prevent="valider">
        <label v-for="c in COULEURS.filter((c) => c.id !== choix.gamerColor)" :key="c.id" class="nom">
          <span class="pion" :style="{ background: c.fond, color: c.texte }">{{ c.id }}</span>
          <input v-model="noms[c.id]" class="input" maxlength="20" autocomplete="off" placeholder="Prénom" :aria-label="`Prénom du joueur ${c.id}`">
        </label>
        <button class="btn main">Ouvrir le carnet</button>
      </form>
    </div>
  </main>
</template>

<script setup lang="ts">
const ETAPES: { cle: string; titre: string; cartes?: { id: string; nom: string; img: string }[] }[] = [
  { cle: 'gamerPerso', titre: 'Qui es-tu ?', cartes: PERSOS },
  { cle: 'gamerBody', titre: 'Quelle est ta silhouette ?', cartes: SILHOUETTES },
  { cle: 'gamerCode', titre: 'Quel est ton code ?', cartes: CODES },
  { cle: 'gamerColor', titre: 'Quelle est ta couleur ?' },
  { cle: 'gamerNames', titre: 'Qui sont tes adversaires ?' },
];
const etape = ref(-1);
const choix = ref<Record<string, string>>({});
const noms = ref<Record<string, string>>({});

const choisir = (id: string) => {
  const { cle } = ETAPES[etape.value];
  choix.value[cle] = id;
  localStorage.setItem(cle, id);
  etape.value++;
};
const valider = () => {
  localStorage.setItem('gamerNames', JSON.stringify(noms.value));
  navigateTo('/IAV/jeu');
};
useHead({ title: 'Intrigues à Venise' });
onMounted(() => {
  // Une enquête est déjà en cours sur ce téléphone : on y retourne.
  if (ETAPES.every((e) => localStorage.getItem(e.cle))) navigateTo('/IAV/jeu', { replace: true });
});
</script>

<style scoped>
.boite { width: 100%; border-radius: 12px; }
.haut { display: flex; justify-content: space-between; align-items: center; }
.cartes { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.cartes button { border-radius: 8px; overflow: hidden; }
.cartes img { width: 100%; height: min(34dvh, 300px); object-fit: contain; }
.couleurs button { min-height: 130px; font: 600 26px/1 var(--title); }
.nom { display: grid; grid-template-columns: 84px 1fr; gap: 10px; }
.pion { display: grid; place-items: center; border-radius: 10px; font-weight: 700; }
</style>
