<template>
  <dl class="stats" :aria-label="`${s.jets} dé${s.jets > 1 ? 's' : ''}, touche à ${s.toucher} ou plus, ${s.degats} dégâts, critique ${s.critique}`">
    <div v-for="c in cases" :key="c.nom" :class="c.sens"><dt>{{ c.nom }}</dt><dd>{{ c.valeur }}<small v-if="c.detail">{{ c.detail }}</small></dd></div>
  </dl>
</template>
<script setup lang="ts">
import type { Stats } from '@/utils/horde/regles';
// « contre » : l'arme actuelle, pour colorer ce qui est mieux ou moins bien.
const p = defineProps<{ s: Stats; contre?: Stats }>();
const sens = (a: number, b?: number) => (b === undefined || a === b ? '' : a > b ? 'mieux' : 'moins');
const cases = computed(() => { const { s, contre: c } = p; return [
  { nom: 'Dés', valeur: s.jets, sens: sens(s.jets, c?.jets) },
  { nom: 'Toucher', valeur: `${s.toucher}+`, sens: sens(-s.toucher, c && -c.toucher) },
  { nom: 'Dégâts', valeur: s.degats, sens: sens(s.degats, c?.degats) },
  { nom: 'Critique', valeur: s.critique, detail: s.des < 6 ? `sur ${s.des}+` : 'sur 6', sens: sens(s.critique, c?.critique) },
  { nom: 'Portée', valeur: s.loin, sens: sens(s.loin, c?.loin) },
]; });
</script>
<style scoped>
.stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; text-align: center; margin: 6px 0; }
.stats div { background: #1d2327; border-radius: 4px; padding: 4px 1px 5px; min-width: 0; }
dt { font: 600 15px/1.15 "Saira Extra Condensed", sans-serif; color: #a9b0b3; }
dd { font: 600 25px/1 "Saira Extra Condensed", sans-serif; color: var(--os, #ddd6c6); padding: 0; }
small { display: block; font: 400 12px/1.1 "Saira Semi Condensed", sans-serif; color: #d98a34; }
.mieux dd { color: #8fd08a; } .moins dd { color: #ee8a74; }
</style>
