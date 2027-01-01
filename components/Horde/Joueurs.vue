<template>
  <section class="joueurs" role="dialog" aria-label="Joueurs">
    <header><h2>Joueurs</h2><button @click="$emit('ferme')">Fermer</button></header>
    <ul><li v-for="id in heros" :key="id">
      <img :src="lien(`heros/${id}-visage`)" alt=""><b>{{ HEROS[id].nom }}</b><span :class="{ parti: !de(id)?.la }"><i :style="{ background: TEINTES_JOUEURS[de(id)?.coul ?? 0] }" />{{ de(id) ? `${de(id)!.nom}${de(id)!.id === moi ? ' (toi)' : ''}${de(id)!.la ? '' : ', absent'}` : 'Personne' }}</span>
      <select v-if="s.hote === moi" :value="s.qui[id] ?? ''" :aria-label="`Qui joue ${HEROS[id].nom} ?`" @change="$emit('prend', id, ($event.target as HTMLSelectElement).value)"><option v-if="!s.qui[id]" value="" disabled>Choisir</option><option v-for="j in s.joueurs" :key="j.id" :value="j.id">{{ j.nom }}</option></select>
      <button v-else-if="!de(id)?.la && s.qui[id] !== moi" @click="$emit('prend', id, moi)">Je le joue</button>
    </li></ul>
    <p>{{ s.hote === moi ? 'Tu peux confier un héros à un autre joueur à tout moment.' : 'Tu peux reprendre les héros d’un joueur absent.' }}</p>
  </section>
</template>

<script setup lang="ts">
// Qui joue quel héros, pendant une partie en ligne.
import { HEROS } from '~/utils/horde/essai-mission/regles';
import { TEINTES_JOUEURS, type Salle } from '~/utils/horde/ligne';
const props = defineProps<{ s: Salle; moi: string; heros: string[]; lien: (p: string) => string }>(); defineEmits<{ prend: [heros: string, joueur: string]; ferme: [] }>();
const de = (id: string) => props.s.joueurs.find((j) => j.id === props.s.qui[id]);
</script>

<style scoped>
.joueurs { position: absolute; z-index: 7; left: 50%; top: 50%; transform: translate(-50%, -50%); box-sizing: border-box; width: min(520px, 94%); max-height: 90%; overflow: auto; display: grid; gap: 12px; padding: 20px; background: #101923f7; border: 2px solid #ffbc37; border-radius: 8px; }
header { display: flex; justify-content: space-between; align-items: center; } h2, p, ul { margin: 0; padding: 0; } h2 { color: #ffcf6a; } ul { list-style: none; display: grid; gap: 8px; }
li { display: grid; grid-template-columns: 48px 90px minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 52px; } li img { width: 48px; height: 48px; border-radius: 6px; object-fit: cover; object-position: 50% 10%; } li i { display: inline-block; width: 11px; height: 11px; margin-right: 7px; border-radius: 50%; } .parti { color: #a9b4ba; }
button, select { min-height: 44px; padding: 5px 12px; border: 1px solid #bc9053; border-radius: 4px; background: #16222d; color: inherit; font: 600 16px/1.15 Saira, system-ui, sans-serif; cursor: pointer; } button:focus-visible, select:focus-visible { outline: 3px solid #56e3da; outline-offset: 2px; }
@media (max-width: 480px) { li { grid-template-columns: 48px minmax(0, 1fr) auto; } li span { grid-column: 2; grid-row: 2; } li select, li button { grid-column: 3; grid-row: 1 / 3; max-width: 120px; } }
</style>
