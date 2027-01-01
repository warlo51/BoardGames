<template>
  <section class="graph" role="dialog" aria-label="Graphismes" @click.self="$emit('ferme')">
    <div>
      <header><h2>Graphismes</h2><button @click="$emit('ferme')">Fermer</button></header>
      <p v-if="repli" class="repli" role="status">La 3D s'était arrêtée. Le jeu est repassé en Léger pour repartir sans risque.</p>
      <ul><li><button :aria-pressed="choix === 'auto'" @click="$emit('choisit', 'auto')"><b>Automatique</b><span>Choisit selon ton appareil, et allège si ça ralentit. En ce moment : {{ PROFILS[actuel].nom }}.</span></button></li>
        <li v-for="(p, id) in PROFILS" :key="id"><button :aria-pressed="choix === id" @click="$emit('choisit', id)"><b>{{ p.nom }}</b><span>{{ p.texte }}</span></button></li></ul>
      <p class="ips">{{ ips || '…' }} images par seconde. Ton choix est gardé sur cet appareil.</p>
    </div>
  </section>
</template>

<script setup lang="ts">
// Les réglages graphiques, à changer pendant la partie : l'image derrière se met à jour tout de suite.
import { PROFILS, type ChoixProfil, type Profil } from '~/utils/horde/graphismes';
defineProps<{ choix: ChoixProfil; actuel: Profil; ips: number; repli: boolean }>(); defineEmits<{ ferme: []; choisit: [c: ChoixProfil] }>();
</script>

<style scoped>
.graph { position: fixed; inset: 0; z-index: 20; overflow: auto; display: grid; padding: 16px; background: #060c1166; color: #f2e8d5; font: 16px/1.4 Saira, system-ui, sans-serif; } .graph > div { margin: auto 0 auto auto; width: min(380px, 100%); box-sizing: border-box; display: grid; gap: 12px; padding: 16px 18px; background: #101923f5; border: 1px solid #bc9053; border-radius: 8px; }
header { display: flex; justify-content: space-between; align-items: center; } h2, p, ul { margin: 0; } h2 { font-size: 26px; color: #ffcf6a; } ul { display: grid; gap: 7px; padding: 0; list-style: none; } button { min-height: 42px; padding: 7px 13px; border: 1px solid #55636f; border-radius: 5px; background: #16222d; color: inherit; font: inherit; cursor: pointer; } li button { display: grid; width: 100%; text-align: left; } li span { color: #cfd6da; font-size: 15px; } button[aria-pressed='true'] { background: #1d5552; border-color: #56e3da; } button:focus-visible { outline: 3px solid #56e3da; } .ips { color: #cfd6da; font-variant-numeric: tabular-nums; } .repli { padding: 8px 12px; border-left: 3px solid #ff9a6a; background: #33221a; }
@media (max-width: 560px) { .graph { padding: 8px; } .graph > div { margin: auto 0 0; width: 100%; } }
</style>
