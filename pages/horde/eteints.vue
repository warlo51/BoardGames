<template>
  <main class="essai">
    <div class="vue">
      <canvas ref="toile" aria-label="Vue 3D des seize personnages des Éteints dans la cour" />
      <p v-if="etat" class="attente" role="status">{{ etat }}</p>
      <template v-else>
        <p class="mesure" aria-live="off"><b>{{ ips }}</b> images/s</p>
        <h2 v-if="perso" aria-live="polite">{{ perso.nom }}<small v-if="perso.titre">{{ perso.titre }}</small></h2>
      </template>
    </div>
    <nav aria-label="Personnages">
      <div><button v-for="[k, t] in GROUPES" :key="k" :aria-pressed="vue === k" @click="va(k)">{{ t }}</button><button v-if="perso" :aria-pressed="tourne" @click="bascule">Rotation</button></div>
      <div><button v-for="p in PERSONNAGES" :key="p.id" :aria-pressed="vue === p.id" @click="va(p.id)">{{ p.nom }}</button></div>
    </nav>
  </main>
</template>

<script setup lang="ts">
// Les 16 personnages des Éteints, fabriqués sur le PC. À juger avant les animations ; aucune partie ici.
import { PERSONNAGES } from '~/utils/horde/eteints';
useHead({ title: 'Horde, les Éteints en 3D', meta: [{ name: 'robots', content: 'noindex' }] });
type Cour = Awaited<ReturnType<typeof import('~/utils/horde/cour').creerCour>>;
const GROUPES: [string, string][] = [['tous', 'Tous'], ['heros', 'Les héros'], ['ennemi', 'Les ennemis'], ['boss', 'Les boss']];
const toile = ref<HTMLCanvasElement>(), etat = ref('Chargement des personnages…'), ips = ref(0), vue = ref('tous'), tourne = ref(true), perso = computed(() => PERSONNAGES.find((p) => p.id === vue.value));
let q: Cour | undefined, minuterie: ReturnType<typeof setInterval> | undefined, parti = false;
const va = (k: string) => { vue.value = k; q?.montre(k); };
const bascule = () => { tourne.value = !tourne.value; q?.tourne(tourne.value); };
onMounted(async () => {
  try {
    const { creerCour } = await import('~/utils/horde/cour'); const cree = await creerCour(toile.value!, true);
    if (parti) return cree.detruire();
    q = cree; etat.value = ''; minuterie = setInterval(() => { ips.value = q!.mesure.ips; }, 500);
  } catch (e) { console.error(e); etat.value = 'La 3D ne démarre pas sur cet appareil. Recharge la page, ou essaie un autre navigateur.'; }
});
onBeforeUnmount(() => { parti = true; clearInterval(minuterie); q?.detruire(); });
</script>

<style scoped>
.essai { position: fixed; inset: 0; display: grid; grid-template: minmax(0, 1fr) auto / minmax(0, 1fr); background: #0a1420; color: #f2e8d5; font: 16px/1.4 Saira, system-ui, sans-serif; overflow: hidden; }
.vue { position: relative; min-width: 0; min-height: 0; }
canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; touch-action: none; }
.attente { position: absolute; inset: 0; margin: 0; display: grid; place-content: center; padding: 24px; text-align: center; }
.mesure, h2 { position: absolute; top: max(12px, env(safe-area-inset-top)); margin: 0; padding: 6px 14px; background: #101923e6; border: 1px solid #bc9053; border-radius: 4px; }
.mesure { right: 12px; }
h2 { left: 12px; font: 600 20px/1.3 Saira, system-ui, sans-serif; }
small { display: block; font-size: 14px; font-weight: 400; }
nav { display: grid; gap: 8px; min-width: 0; padding: 10px 10px max(10px, env(safe-area-inset-bottom)); background: #101923; border-top: 1px solid #bc9053; }
nav div { display: flex; gap: 8px; overflow-x: auto; }
button { flex: none; white-space: nowrap; min-height: 44px; padding: 0 12px; border: 2px solid #bc9053; border-radius: 4px; background: none; color: inherit; font: 600 15px Saira, system-ui, sans-serif; cursor: pointer; }
button[aria-pressed='true'] { background: #ffbc37; border-color: #ffbc37; color: #101923; }
button:focus-visible { outline: 3px solid #56e3da; outline-offset: -4px; }
@media (min-width: 900px) {
  .essai { grid-template: minmax(0, 1fr) / 208px minmax(0, 1fr); }
  .vue { grid-column: 2; grid-row: 1; }
  nav { grid-column: 1; grid-row: 1; align-content: start; gap: 16px; padding: 12px; overflow-y: auto; border-top: 0; border-right: 1px solid #bc9053; }
  nav div { display: grid; gap: 4px; overflow: visible; }
  button { min-height: 32px; border-width: 1px; text-align: left; }
}
</style>
