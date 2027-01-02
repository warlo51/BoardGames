<template>
  <main class="duel">
    <canvas ref="toile" aria-label="Le plateau en trois dimensions" /><div ref="calque" class="calque" />
    <p v-if="etat" class="attente" role="status">{{ etat }}</p>
    <footer v-else><div><h1>Fournaud contre le Mouché</h1><p>{{ info }}</p></div>
      <nav><button class="fort" :disabled="occupe" @click="frappe(true)">Coup critique, avec le film</button><button :disabled="occupe" @click="frappe(false)">Le même, sans le film</button><NuxtLink to="/horde">Aller au jeu</NuxtLink></nav></footer>
    <FilmCritique ref="ecran" />
  </main>
</template>

<script setup lang="ts">
// Essai du film de coup critique : une vraie attaque du jeu, avec ses règles, dont on a choisi des dés qui achèvent le Mouché.
import FilmCritique from '~/components/Horde/FilmCritique.vue';
import { FILMS } from '~/utils/horde/essai-mission/films';
import { coupDuDuel } from '~/utils/horde/essai-mission/duel';
import { X, Z } from '~/utils/horde/essai-mission/regles';
import type { creerScene } from '~/utils/horde/essai-mission/scene';
useHead({ title: 'Duel : Fournaud contre le Mouché', meta: [{ name: 'robots', content: 'noindex' }] });
const PRET = 'Une vraie attaque du jeu, avec des dés choisis pour être critiques.';
const toile = ref<HTMLCanvasElement>(), calque = ref<HTMLElement>(), ecran = ref<InstanceType<typeof FilmCritique>>(), etat = ref('Préparation du plateau…'), info = ref(PRET), occupe = ref(false);
let S: Awaited<ReturnType<typeof creerScene>> | undefined, parti = false, film = true;
const D = coupDuDuel();
function pose() { S!.vide(); S!.devoile(D.avant); S!.synchro(D.avant, null); const [h] = D.avant.heros, e = D.avant.ennemis[0]; S!.cadrage((X(h.c) + X(e.c)) / 2 + 0.5, (Z(h.c) + Z(e.c)) / 2 + 0.5, 0.3); }
async function frappe(avec: boolean) {
  if (occupe.value || !S) return; occupe.value = true; film = avec; info.value = PRET; pose();
  try { await S.joue(D.faits, D.apres); } catch (e) { console.error(e); } if (parti) return;
  if (!avec) info.value = "L'attaque en 3D, telle qu'elle est aujourd'hui."; occupe.value = false;
}
onMounted(async () => {
  try {
    const m = await import('~/utils/horde/essai-mission/scene'), s = await m.creerScene(toile.value!, calque.value!, (k, sur) => { etat.value = `Chargement du plateau… ${Math.round(100 * k / sur)} %`; });
    if (parti) return s.detruire(); S = s;
    S.surFilm(async (f) => { if (!film) return false; const vu = await ecran.value?.joue(f) ?? false; info.value = vu ? PRET : "Le film n'a pas pu démarrer ici : le jeu a montré l'attaque en 3D."; return vu; });
    ecran.value?.prepare(FILMS[0]); pose(); etat.value = '';
  } catch (e) { console.error(e); etat.value = 'La 3D ne démarre pas sur cet appareil.'; }
});
onBeforeUnmount(() => { parti = true; S?.detruire(); });
</script>

<style scoped>
.duel { position: fixed; inset: 0; z-index: 10; overflow: hidden; background: #0c151e; color: #f2e8d5; font: 17px/1.4 Saira, system-ui, sans-serif; } canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; } .calque { position: absolute; inset: 0; pointer-events: none; } .attente { position: absolute; inset: 0; margin: 0; display: grid; place-items: center; background: #0c151e; color: #ffcf6a; }
footer { position: absolute; inset: auto 0 0; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px 24px; padding: 14px 18px max(14px, env(safe-area-inset-bottom)); background: #101923f0; border-top: 1px solid #bc9053; } h1, p { margin: 0; } h1 { font-size: 24px; line-height: 1.2; color: #ffcf6a; } nav { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; } button { min-height: 44px; padding: 8px 16px; border: 1px solid #55636f; border-radius: 5px; background: #16222d; color: inherit; font: inherit; cursor: pointer; } .fort { background: #1d5552; border-color: #56e3da; } button:disabled { opacity: 0.5; } button:focus-visible, a:focus-visible { outline: 3px solid #56e3da; } a { padding: 10px 4px; color: #7fe9e0; }
</style>
