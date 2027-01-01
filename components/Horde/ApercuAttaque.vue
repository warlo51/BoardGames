<script setup lang="ts">
// Ce que donnerait l'attaque, avant de la lancer : chance de toucher, dégâts, chance d'achever, et la vie qui resterait.
import { computed } from 'vue';
export interface Apercu { nom: string; pv: number; max: number; nombre: number; il: number; chance: number; mini: number; maxi: number; moyen: number; tue: number; bruit: number; entendu: number; autres: number; risque: string }
const props = defineProps<{ a: Apercu }>();
const fr = (n: number) => String(Math.round(n * 10) / 10).replace('.', ','), part = (n: number) => `${Math.max(0, Math.min(100, 100 * n / props.a.max))}%`, degats = computed(() => props.a.mini === props.a.maxi ? fr(props.a.mini) : `${fr(props.a.mini)} à ${fr(props.a.maxi)}`);
</script>

<template>
  <div class="apercu" :class="{ fatal: a.tue >= 50 }">
    <div class="gros"><p><b>{{ a.chance }} %</b><small>de toucher</small></p><p><b>{{ degats }}</b><small>dégâts</small></p><p class="tue"><b>{{ a.tue }} %</b><small>de l'achever</small></p></div>
    <div class="vie" :title="`${fr(a.pv)} de vie sur ${a.max}`"><i class="perdue" :style="{ width: part(a.pv) }" /><i class="peut" :style="{ width: part(a.pv - a.mini) }" /><i class="sure" :style="{ width: part(a.pv - a.maxi) }" /><span>{{ a.maxi >= a.pv ? (a.mini >= a.pv ? 'Une touche suffit' : `${fr(a.pv)} de vie, peut tomber`) : `${fr(a.pv)} de vie, il en restera au moins ${fr(a.pv - a.maxi)}` }}</span></div>
    <p class="des">{{ a.nombre }} dé{{ a.nombre > 1 ? 's' : '' }}, {{ a.il }} ou plus. {{ a.bruit ? `Bruit ${a.bruit} : ${a.entendu ? `${a.entendu} Éteint${a.entendu > 1 ? 's' : ''} répond${a.entendu > 1 ? 'ent' : ''}` : 'personne ne répond'}.` : 'Sans bruit.' }}<template v-if="a.autres"> Touche aussi {{ a.autres }} autre{{ a.autres > 1 ? 's' : '' }}.</template></p>
    <p v-if="a.risque" class="risque">{{ a.risque }}</p>
  </div>
</template>

<style scoped>
.apercu { display: grid; gap: 6px; font-size: 13px; line-height: 1.25; color: #f2e8d5; } p { margin: 0; }
.gros { display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 10px; } .gros p { display: grid; } .gros b { font-size: 21px; line-height: 1.05; white-space: nowrap; } .gros small { font-size: 12px; color: #d8c8a8; } .tue b { color: #ffb36b; } .fatal .tue b { color: #7ef0a0; }
.vie { position: relative; height: 19px; border: 1px solid #05080a; border-radius: 4px; background: #241012; overflow: hidden; } .vie i { position: absolute; inset: 0 auto 0 0; } .perdue { background: repeating-linear-gradient(135deg, #ff8a5c 0 5px, #a33a20 5px 10px); animation: clignote 1s ease-in-out infinite alternate; } .peut { background: #b5642f; } .sure { background: #7a5fd6; } .vie span { position: absolute; inset: 0; font-size: 12px; font-weight: 600; line-height: 17px; text-align: center; text-shadow: 0 0 3px #000, 0 0 3px #000, 0 0 3px #000; }
.des { color: #d8c8a8; } .risque { padding: 3px 7px; border-radius: 4px; background: #6b241a; } @keyframes clignote { to { opacity: .55; } } @media (prefers-reduced-motion: reduce) { .perdue { animation: none; } }
</style>
