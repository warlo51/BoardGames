<script setup lang="ts">
// La carte qu'on glisse vers le plateau (tâche 28 ter) : elle suit le pointeur, un trait la relie à la main, et l'étiquette dit ce qui va se passer.
import { computed } from 'vue';
import ApercuAttaque, { type Apercu } from '~/components/Horde/ApercuAttaque.vue';
const props = defineProps<{ geste: { k: { titre: string }; x: number; y: number; de: [number, number]; c: number; dit: string; cibles: number; apercu?: Apercu | null }; image: string }>();
const trait = computed(() => { const { x, y, de: [a, b] } = props.geste; return `M${a} ${b} Q${(a + x) / 2} ${Math.min(b, y) - 60} ${x} ${y}`; });
const texte = computed(() => props.geste.dit || (props.geste.cibles ? 'Dépose-la sur une case en couleur' : 'Aucune cible à portée'));
/** La carte passe à gauche du pointeur quand le bord droit est trop près, pour que l'étiquette reste lisible. */
const aGauche = computed(() => props.geste.x > innerWidth - 380);
</script>

<template>
  <div class="geste" :class="{ bon: geste.c >= 0 }" aria-hidden="true">
    <svg><path :d="trait" /><circle :cx="geste.x" :cy="geste.y" r="7" /></svg>
    <div class="carte" :class="{ gauche: aGauche, large: geste.apercu, haute: geste.y > 420 }" :style="{ left: `${geste.x}px`, top: `${geste.y}px` }"><img :src="image" alt=""><div v-if="geste.apercu" class="vers"><b>{{ geste.apercu.nom }}</b><ApercuAttaque :a="geste.apercu" /></div><p v-else><b>{{ geste.k.titre }}</b>{{ texte }}</p></div>
  </div>
</template>

<style scoped>
.geste { position: fixed; inset: 0; z-index: 7; pointer-events: none; --c: #d8c8a8; } .geste.bon { --c: #7ef0a0; }
svg { position: absolute; inset: 0; width: 100%; height: 100%; } path { fill: none; stroke: var(--c); stroke-width: 4; stroke-dasharray: 2 11; stroke-linecap: round; filter: drop-shadow(0 0 4px #000); } circle { fill: var(--c); stroke: #101923; stroke-width: 2; }
.carte { position: absolute; display: flex; align-items: center; gap: 10px; width: max-content; max-width: 270px; padding: 6px 12px 6px 6px; border: 2px solid var(--c); border-radius: 8px; background: #101923f5; box-shadow: 0 8px 22px #000b; transform: translate(20px, 14px); } .carte.gauche { transform: translate(calc(-100% - 20px), 14px); }
.carte.large { max-width: none; width: 320px; align-items: flex-start; padding: 10px 12px; } .carte.large > img { display: none; } .carte.haute.large { transform: translate(20px, calc(-100% - 14px)); } .carte.gauche.haute.large { transform: translate(calc(-100% - 20px), calc(-100% - 14px)); } .vers { flex: 1; min-width: 0; } .vers > b { margin-bottom: 4px; }
img { flex: none; width: 54px; height: 54px; border-radius: 5px; object-fit: cover; object-position: 50% 14%; background: #123041; } p { margin: 0; font-size: 14px; line-height: 1.25; } b { display: block; font-size: 16px; } .bon p { color: #e6ffe9; }
</style>
