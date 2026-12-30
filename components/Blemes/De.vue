<template>
  <svg viewBox="0 0 60 60" aria-hidden="true"><circle v-for="([x, y], i) in points" :key="i" :cx="15 + x * 15" :cy="15 + y * 15" r="5.6" fill="currentColor" /></svg>
</template>
<script setup lang="ts">
const p = defineProps<{ n: number }>();
const P: Record<number, number[][]> = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] };
const points = computed(() => P[p.n]);
</script>
