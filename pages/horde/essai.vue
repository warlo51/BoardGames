<template>
  <main class="essai">
    <canvas ref="toile" aria-label="Vue 3D du nouveau quartier de Horde" />
    <p v-if="etat" class="attente" role="status">{{ etat }}</p>
    <template v-else>
      <p class="mesure" aria-live="off"><b>{{ ips }}</b> images/s<small>netteté {{ net }}</small></p>
      <nav aria-label="Vue">
        <div><button v-for="[k, t] in VUES" :key="k" :aria-pressed="vue === k" @click="va(k)">{{ t }}</button></div>
        <div>
          <button v-for="[k, t] in MODES" :key="k" :aria-pressed="mode === k" @click="montre(k)">{{ t }}</button>
          <button :aria-pressed="traits" @click="traits = !traits; q?.contours(traits)">Contours</button>
        </div>
      </nav>
    </template>
  </main>
</template>

<script setup lang="ts">
// Page d'essai du nouveau décor : elle ne lance aucune partie.
useHead({ title: 'Horde, essai du décor', meta: [{ name: 'robots', content: 'noindex' }] });
type Quartier = Awaited<ReturnType<typeof import('~/utils/horde/quartier').creerQuartier>>;
type Vue = 'place' | 'boutique' | 'quartier'; type Mode = 'facade' | 'ouvert' | 'etage';
const VUES: [Vue, string][] = [['place', 'La place'], ['boutique', 'Boulangerie'], ['quartier', 'Quartier']];
const MODES: [Mode, string][] = [['facade', 'Façade'], ['ouvert', 'Intérieur'], ['etage', 'Étage']];
const toile = ref<HTMLCanvasElement>(), etat = ref('Chargement du quartier…'), ips = ref(0), net = ref('…'), vue = ref<Vue>('place'), mode = ref<Mode>('facade'), traits = ref(true);
let q: Quartier | undefined, minuterie: ReturnType<typeof setInterval> | undefined, parti = false;
const va = (k: Vue) => { vue.value = k; q?.vue(k); };
const montre = (k: Mode) => { mode.value = k; q?.boutiques(k === 'ouvert'); q?.etage(k === 'etage'); };
onMounted(async () => {
  try {
    const { creerQuartier } = await import('~/utils/horde/quartier'); const cree = await creerQuartier(toile.value!);
    if (parti) return cree.detruire();
    q = cree; etat.value = ''; minuterie = setInterval(() => { ips.value = q!.mesure.ips; if (q!.mesure.nettete) net.value = q!.mesure.nettete.toFixed(1).replace('.', ','); }, 500);
  } catch (e) { console.error(e); etat.value = 'La 3D ne démarre pas sur cet appareil. Recharge la page, ou essaie un autre navigateur.'; }
});
onBeforeUnmount(() => { parti = true; clearInterval(minuterie); q?.detruire(); });
</script>

<style scoped>
.essai { position: fixed; inset: 0; background: #0a1420; color: #f2e8d5; font: 16px/1.4 Saira, system-ui, sans-serif; overflow: hidden; }
canvas { display: block; width: 100%; height: 100%; touch-action: none; }
.attente { position: absolute; inset: 0; margin: 0; display: grid; place-content: center; padding: 24px; text-align: center; }
.mesure { position: absolute; top: max(12px, env(safe-area-inset-top)); left: 12px; margin: 0; padding: 6px 12px; background: #101923e6; border: 1px solid #bc9053; border-radius: 4px; }
small { display: block; font-size: 13px; }
nav { position: absolute; left: 0; right: 0; bottom: 0; display: grid; gap: 8px; padding: 12px 12px max(12px, env(safe-area-inset-bottom)); background: #101923e6; }
nav div { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
button { white-space: nowrap; min-height: 44px; padding: 0 14px; border: 2px solid #bc9053; border-radius: 4px; background: none; color: inherit; font: 600 15px Saira, system-ui, sans-serif; cursor: pointer; }
button[aria-pressed='true'] { background: #ffbc37; border-color: #ffbc37; color: #101923; }
button:focus-visible { outline: 3px solid #56e3da; outline-offset: 2px; }
@media (min-width: 900px) {
  nav { left: 50%; right: auto; bottom: 16px; transform: translateX(-50%); grid-auto-flow: column; gap: 24px; padding: 8px; border: 1px solid #bc9053; border-radius: 6px; }
  nav div { flex-wrap: nowrap; }
}
@media (max-width: 600px) {
  nav { gap: 6px; padding: 8px 8px max(8px, env(safe-area-inset-bottom)); }
  nav div { gap: 6px; flex-wrap: nowrap; }
  button { flex: 1 1 auto; padding: 0 8px; font-size: 14px; }
}
</style>
