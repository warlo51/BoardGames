<!-- L'avancée d'un objectif : des pions de cuivre, ou une barre quand il y en a trop pour les compter d'un coup d'œil. -->
<template>
  <span v-if="sur <= 8" class="pions" :class="{ fini: n >= sur }" role="img" :aria-label="`${n} sur ${sur}`"><i v-for="k in sur" :key="k" :class="{ plein: k <= n }" /></span>
  <span v-else class="barre" role="img" :aria-label="`${n} sur ${sur}`"><i :style="{ width: `${100 * n / sur}%` }" /><b>{{ n }}/{{ sur }}</b></span>
</template>

<script setup lang="ts">
defineProps<{ n: number; sur: number }>();
</script>

<style scoped>
.pions { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; } .pions i { width: 20px; height: 20px; border: 3px solid #a8692f; border-radius: 50%; background: #0a141b; box-shadow: inset 0 2px 4px #000, 0 1px 2px #000a; transition: background .4s; } .pions .plein { background: radial-gradient(circle at 42% 36%, #fff3b8, #ffb52e 52%, #d8700f); box-shadow: 0 0 9px #ffb52eaa; } 
.barre { position: relative; width: 100%; height: 20px; border: 3px solid #a8692f; border-radius: 10px; background: #0a141b; overflow: hidden; } .barre i { position: absolute; inset: 0 auto 0 0; height: auto; border: 0; border-radius: 0; background: linear-gradient(#ffcf6a, #d8801f); } .barre b { position: relative; font: 700 13px/14px Saira, sans-serif; text-shadow: 0 1px 2px #000; }
.fini .plein { background: radial-gradient(circle at 42% 36%, #e6ffe9, #58cf7c 55%, #1f7a43); box-shadow: 0 0 9px #58cf7c88; }
@media (max-width: 720px) { .pions i { width: 15px; height: 15px; } }
</style>
