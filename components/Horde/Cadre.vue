<!-- Horde : un cadre peint, son contenu glissé derrière les fenêtres. Emplacement « z0 », « z1 »… = fenêtres de haut en bas, de gauche à droite. -->
<template>
  <figure class="cadre" :style="{ aspectRatio: String(c.rapport) }">
    <div v-for="(z, i) in c.zones" :key="i" class="fenetre" :style="{ left: `${z[0] - 0.4}%`, top: `${z[1] - 0.4}%`, width: `${z[2] + 0.8}%`, height: `${z[3] + 0.8}%` }"><slot :name="`z${i}`" /></div>
    <img class="bord" :src="c.src" alt="" loading="lazy">
  </figure>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { cadre, type CadreId } from '~/utils/horde/eteints';
const props = defineProps<{ id: CadreId }>();
const c = computed(() => cadre(props.id));
</script>

<style scoped>
.cadre { position: relative; width: 100%; margin: 0; container-type: inline-size; color: #f3e6c8; }
.fenetre { position: absolute; display: grid; place-content: center; overflow: hidden; background: #10161f; text-align: center; }
.fenetre :slotted(img) { width: 100%; height: 100%; object-fit: cover; position: absolute; inset: 0; }
.bord { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
</style>
