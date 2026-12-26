<template>
  <main class="qv">
    <div class="wrap">
      <NuxtLink class="back" to="/QVGDM">Retour</NuxtLink>
      <h1 class="title">Rejoindre une partie</h1>
      <label class="field">Ton prénom<input v-model="prenom" class="input" maxlength="20" autocomplete="given-name"></label>
      <section class="stack">
        <h2 class="sub">Parties ouvertes</h2>
        <p v-if="!connecte">Connexion en cours…</p>
        <p v-else-if="!parties.length">Aucune partie pour l’instant. Le maître du jeu doit d’abord en créer une.</p>
        <template v-else>
          <p v-if="!prenom.trim()">Écris ton prénom, puis choisis la partie.</p>
          <button v-for="p in parties" :key="p" class="reponse seul" :disabled="!prenom.trim()" @click="rejoindre(p)"><span>{{ p }}</span></button>
        </template>
        <button class="btn" :disabled="!connecte" @click="lister">Actualiser</button>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import type { Socket } from 'socket.io-client';

const prenom = ref('');
const connecte = ref(false);
const parties = ref<string[]>([]);
let socket: Socket | undefined;

const lister = () => socket?.emit('message', JSON.stringify({ type: 'listParties' }));
const rejoindre = (id: string) => navigateTo({ path: `/QVGDM/jeu/${id}`, query: { playerName: prenom.value.trim() } });
useHead({ title: 'Rejoindre une partie' });
onMounted(() => {
  socket = connecter();
  socket.on('connect', () => { connecte.value = true; lister(); });
  socket.on('disconnect', () => { connecte.value = false; });
  socket.on('sessions', (m: string) => { parties.value = JSON.parse(m).filter((s: string) => !s.includes('[')); });
});
onBeforeUnmount(() => socket?.disconnect());
</script>
