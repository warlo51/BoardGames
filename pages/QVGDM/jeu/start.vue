<template>
  <main class="qv">
    <form class="wrap" @submit.prevent="creer">
      <NuxtLink class="back" to="/QVGDM">Retour</NuxtLink>
      <h1 class="title">Créer une partie</h1>
      <p>Tu seras le maître du jeu.</p>
      <label class="field">Ton prénom<input v-model="prenom" class="input" maxlength="20" autocomplete="given-name" required></label>
      <button class="btn main" :disabled="!prenom.trim()">Ouvrir la salle d’attente</button>
    </form>
  </main>
</template>

<script setup lang="ts">
const prenom = ref('');
// Code court et sans caractères ambigus, pour le lire à voix haute.
const code = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[n % 24]).join('');
const creer = () => navigateTo({ path: `/QVGDM/jeu/${code()}`, query: { playerName: prenom.value.trim(), isGameMaster: 'true' } });
useHead({ title: 'Créer une partie' });
</script>
