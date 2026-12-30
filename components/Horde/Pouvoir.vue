<template>
  <img v-if="!DESSINS[k]" :src="imgPouvoir(k as SortId, mini)" alt="">
  <span v-else class="dessin" :style="{ '--c': couleur }"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="DESSINS[k]" /></svg></span>
</template>
<script setup lang="ts">
// L'image d'un pouvoir, ou son dessin tant qu'il n'a pas d'illustration.
import { DESSINS } from '@/utils/horde/icones';
import { imgPouvoir } from '@/utils/horde/images';
import type { HerosId, SortId } from '@/utils/horde/regles';
defineProps<{ k: SortId | HerosId | 'talent' | 'action'; couleur?: string; mini?: boolean }>();
</script>
<style scoped>
.dessin { display: grid; place-items: center; width: 100%; height: 100%; background: radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--c, #8a949b) 62%, #0b0d0f), #14191c 95%); }
.dessin svg { width: min(62%, 120px); height: 74%; fill: none; stroke: #fff6e4; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
</style>
