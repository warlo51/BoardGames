<template>
  <main class="qv">
    <ClientOnly><Player :game-id="String(route.params.gameId)" :player-name="String(route.query.playerName ?? '')" :is-game-master="route.query.isGameMaster === 'true'" /></ClientOnly>
  </main>
</template>

<script setup lang="ts">
import Player from '@/components/QVGDM/Player.vue';

const route = useRoute();
useHead({ title: 'Qui veut gagner des millions' });
</script>
