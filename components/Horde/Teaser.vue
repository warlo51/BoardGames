<template>
  <video v-if="anime" ref="fond" class="fond" :class="{ pret }" src="/horde/films/teaser-fond.mp4" muted loop playsinline autoplay disablepictureinpicture tabindex="-1" aria-hidden="true" @playing="pret = true" @error="anime = false" />
  <Teleport to="body">
    <dialog ref="boite" class="salle" aria-label="Teaser de Horde" @close="ferme" @click.self="boite?.close()">
      <video v-if="ouvert" src="/horde/films/teaser.mp4" poster="/horde/films/teaser.jpg" muted autoplay controls playsinline @ended="boite?.close()" />
      <button autofocus @click="boite?.close()">Fermer</button>
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
// Le teaser de Horde : en boucle derrière l'écran titre, et en plein écran avec ses textes par `montre()`. Muet. La galerie des héros reste dessous tant que la vidéo n'a pas démarré.
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
const fond = ref<HTMLVideoElement>(), boite = ref<HTMLDialogElement>(), anime = ref(false), pret = ref(false), ouvert = ref(false);
/** Pas de boucle si l'appareil demande moins d'animations ou économise ses données ; le bouton reste. */
onMounted(() => { anime.value = !matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData; document.addEventListener('visibilitychange', veille); });
const joue = () => { const v = fond.value; if (v) { v.muted = true; v.play().catch(() => {}); } }, veille = () => { if (document.hidden) fond.value?.pause(); else if (!ouvert.value) joue(); };
function montre() { ouvert.value = true; fond.value?.pause(); boite.value?.showModal(); }
function ferme() { ouvert.value = false; void nextTick(joue); }
onBeforeUnmount(() => document.removeEventListener('visibilitychange', veille));
defineExpose({ montre });
</script>

<style scoped>
.fond { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 42% 50%; opacity: 0; transition: opacity 0.8s; } .fond.pret { opacity: 1; } @media (max-aspect-ratio: 3/4) { .fond { height: 64%; } }
.salle { width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: #05090d; } .salle[open] { display: grid; place-items: center; } .salle video { width: 100%; height: 100dvh; object-fit: contain; }
.salle button { position: absolute; top: max(14px, env(safe-area-inset-top)); right: max(14px, env(safe-area-inset-right)); min-height: 44px; padding: 8px 18px; border: 1px solid #bc9053; border-radius: 5px; background: #101923d9; color: #f2e8d5; font: 600 17px/1.2 Saira, system-ui, sans-serif; cursor: pointer; } .salle button:focus-visible { outline: 3px solid #56e3da; }
</style>
