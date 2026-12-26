<template>
  <div class="wrap">
    <NuxtLink class="back" to="/QVGDM">Quitter</NuxtLink>
    <div>
      <p>Partie</p>
      <h1 class="code">{{ gameId }}</h1>
    </div>
    <p v-if="isGameMaster">Les candidats touchent «&nbsp;Rejoindre une partie&nbsp;» et choisissent ce code.</p>
    <p v-else>Le maître du jeu va bientôt lancer la partie.</p>
    <section class="stack">
      <h2 class="sub">Dans la salle</h2>
      <ul class="stack">
        <li v-for="p in players" :key="p.name" class="joueur"><b>{{ p.name }}</b><span v-if="p.isGameMaster">Maître du jeu</span></li>
      </ul>
    </section>
    <button v-if="isGameMaster" class="btn main" @click="emit('start')">Lancer la partie</button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ gameId: string; isGameMaster: boolean; players: { name: string; isGameMaster: boolean }[] }>();
const emit = defineEmits<{ start: [] }>();
</script>

<style>
.code { font-weight: 700; font-size: 52px; line-height: 1; letter-spacing: .08em; color: var(--accent); overflow-wrap: anywhere; }
.joueur { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 50px; padding: 8px 14px; background: var(--soft); border-radius: 10px; }
.joueur b { min-width: 0; overflow-wrap: anywhere; }
</style>
