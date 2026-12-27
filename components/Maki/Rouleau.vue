<template>
  <svg class="rouleau" viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="54" class="nori-vide" />
    <circle cx="60" cy="60" r="54" class="nori" pathLength="100" :stroke-dasharray="`${reste} 100`" transform="rotate(-90 60 60)" />
    <circle cx="60" cy="60" r="47" class="riz" />
    <circle cx="60" cy="60" r="41" class="grains" /><circle cx="60" cy="60" r="34" class="grains deux" />
    <circle cx="60" cy="60" r="28" class="coeur" />
    <text x="60" y="61" text-anchor="middle" dominant-baseline="central">{{ lettre }}</text>
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ lettre: string; reste?: number }>(), { reste: 100 });
</script>

<style>
.rouleau { display: block; width: 100%; height: auto; }
.rouleau circle { fill: none; }
.rouleau .nori { stroke: #1d2e26; stroke-width: 10; }
.rouleau .nori-vide { stroke: #ff7d5c; stroke-width: 10; }
.rouleau .riz { fill: #fffdf6; }
.rouleau .grains { stroke: #dcd9c8; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 5 9; }
.rouleau .grains.deux { stroke-dasharray: 4 8; }
.rouleau .coeur { fill: #ff7d5c; }
.rouleau text { font: 400 40px "Lilita One", Figtree, sans-serif; fill: #1d2e26; }
</style>
