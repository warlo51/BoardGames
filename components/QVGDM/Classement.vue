<template>
  <ul class="stack">
    <li v-for="c in classement(candidats)" :key="c.id" class="joueur" :class="{ moi: c.id === moi }">
      <span class="rang">{{ c.rang }}</span><b>{{ c.nom }}<small v-if="detail(c)">{{ detail(c) }}</small></b>
      <span v-if="juste !== null && juste !== undefined && !(c.sorti && c.rep === null)" class="lettre" :class="c.rep === juste ? 'ok' : 'ko'">{{ c.rep === null ? 'Rien' : LETTRES[c.rep] }}</span>
      <span class="gain">{{ euros(c.niv) }}</span>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { LETTRES, classement, euros, type Candidat } from '@/utils/millions';

const props = defineProps<{ candidats: Candidat[]; moi?: string; juste?: number | null; bilan?: boolean }>();
const detail = (c: Candidat) => [
  props.bilan ? `${c.bons.length} ${c.bons.length > 1 ? 'bonnes réponses' : 'bonne réponse'}` : '',
  c.sorti ? `${c.sorti.motif === 'arret' ? 'arrêt' : 'erreur'} à la question ${c.sorti.n}` : '',
].filter(Boolean).join(', ');
</script>

<style>
.joueur { display: flex; align-items: center; gap: 12px; min-height: 50px; padding: 8px 14px; background: var(--soft); border-radius: 10px; }
.joueur b { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.joueur small { display: block; font-size: 15px; font-weight: 500; }
.joueur.moi { box-shadow: inset 0 0 0 2px var(--accent); }
.rang { min-width: 1.2em; color: var(--accent); font-weight: 700; }
.gain { font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
.lettre { font-weight: 700; padding: 2px 10px; border-radius: 8px; }
.lettre.ok { background: #1f8f4e; }
.lettre.ko { background: #b3261e; }
</style>
