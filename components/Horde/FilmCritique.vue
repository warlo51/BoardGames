<template>
  <section class="film" :class="{ cache: !actif }" :inert="!actif" :aria-hidden="!actif" role="dialog" aria-modal="true" :aria-label="film?.titre ?? 'Coup critique'" @click="passe()">
    <video ref="video" muted playsinline preload="auto" disablepictureinpicture tabindex="-1" @ended="finit(true)" @error="finit(false)" />
    <button ref="bouton" @click.stop="finit(true)">Passer</button>
  </section>
</template>

<script setup lang="ts">
// Le film d'un coup critique, en plein écran et sans son. Au repos il reste là, transparent : Safari refuse de lancer une vidéo absente de la page. S'il ne démarre pas vite, `joue` rend faux et l'attaque en 3D prend sa place.
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import type { Film } from '~/utils/horde/essai-mission/films';
const video = ref<HTMLVideoElement>(), bouton = ref<HTMLButtonElement>(), actif = ref(false), film = shallowRef<Film>();
let rend: ((vu: boolean) => void) | null = null, garde: ReturnType<typeof setTimeout> | undefined, depuis = 0, avant: HTMLElement | null = null;
/** Charge le film à l'avance, pour qu'il parte au moment du coup. */
function prepare(f: Film) { const v = video.value; if (!v || film.value?.id === f.id) return; film.value = f; v.muted = true; v.poster = f.affiche; v.src = f.src; v.load(); }
function finit(vu: boolean) { const r = rend; if (!r) return; rend = null; clearTimeout(garde); video.value?.pause(); if (actif.value) { actif.value = false; avant?.focus?.({ preventScroll: true }); } avant = null; r(vu); }
/** Un clic n'importe où passe le film, sauf juste après son arrivée : ce clic visait encore le plateau. */
const passe = () => { if (performance.now() - depuis > 500) finit(true); };
function joue(f: Film): Promise<boolean> {
  finit(false); prepare(f); const v = video.value; if (!v || document.hidden) return Promise.resolve(false);
  return new Promise<boolean>((ok) => {
    rend = ok; const moi = ok; garde = setTimeout(() => finit(false), 1500); if (v.error) v.load(); v.currentTime = 0;
    v.play().then(() => {
      if (rend !== moi) return; clearTimeout(garde); garde = setTimeout(() => finit(true), (f.secondes + 4) * 1000); avant = document.activeElement as HTMLElement | null; depuis = performance.now(); actif.value = true; void nextTick(() => bouton.value?.focus({ preventScroll: true }));
    }, () => { if (rend === moi) finit(false); });
  });
}
const touche = (e: KeyboardEvent) => { if (!actif.value) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finit(true); } else if (e.key === 'Tab') { e.preventDefault(); bouton.value?.focus(); } };
const cache = () => { if (document.hidden && actif.value) finit(true); };
onMounted(() => { addEventListener('keydown', touche, true); document.addEventListener('visibilitychange', cache); });
onBeforeUnmount(() => { finit(false); removeEventListener('keydown', touche, true); document.removeEventListener('visibilitychange', cache); });
defineExpose({ prepare, joue, arrete: () => finit(false) });
</script>

<style scoped>
.film { position: fixed; inset: 0; z-index: 40; display: grid; place-items: center; background: #05090d; cursor: pointer; transition: opacity 0.18s ease-out; } .film.cache { opacity: 0; pointer-events: none; transition: none; } video { width: 100%; height: 100%; object-fit: contain; display: block; }
button { position: absolute; right: max(18px, env(safe-area-inset-right)); bottom: max(18px, env(safe-area-inset-bottom)); min-height: 44px; padding: 8px 18px; border: 1px solid #bc9053; border-radius: 5px; background: #101923d9; color: #f2e8d5; font: 600 17px/1.2 Saira, system-ui, sans-serif; cursor: pointer; } button:focus-visible { outline: 3px solid #56e3da; }
</style>
