<template>
  <div class="sablier" role="timer" :style="{ '--p': Math.min(100, (secondes / duree) * 100) + '%' }"><b>{{ secondes }}</b></div>
</template>

<script setup lang="ts">
defineProps<{ secondes: number; duree: number }>();
</script>

<style>
.sablier { width: 76px; aspect-ratio: 1; flex: none; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(closest-side, var(--bg) 80%, transparent 82%), conic-gradient(var(--accent) var(--p), var(--soft) 0); font-size: 28px; font-variant-numeric: tabular-nums; }
</style>
