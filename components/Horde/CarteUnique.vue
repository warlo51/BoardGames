<script setup lang="ts">
// Une carte à usage unique, sur le support à sceau rouge 325 : image, nom, coût en actions, portée, texte.
import { computed } from 'vue';
import HordeCadre from '~/components/Horde/Cadre.vue';
import { UNIQUES } from '~/utils/horde/essai-mission/uniques';
const props = defineProps<{ id: string }>(), u = computed(() => UNIQUES[props.id]), portee = computed(() => (u.value.vise === 'soi' ? u.value.zone ?? 0 : u.value.por));
</script>

<template>
  <HordeCadre id="usage-unique" class="unique">
    <template #z0><img :src="`/horde/eteints/objets/${id}.webp`" alt=""></template>
    <template #z1><b class="nom" :class="{ long: u.nom.length > 17 }">{{ u.nom }}</b></template>
    <template #z2><i class="cout" :class="{ libre: u.libre }" :title="u.libre ? 'Gratuite' : 'Une action'" /></template>
    <template #z3><b class="por" :title="portee ? `Portée ${portee}` : 'Sur soi'">{{ portee > 20 ? '∞' : portee || '•' }}</b></template>
    <template #z4><p class="texte">{{ u.texte }}</p></template>
  </HordeCadre>
</template>

<style scoped>
.nom { font-size: 5.6cqw; line-height: 1; color: #ffe2a8; } .nom.long { font-size: 4.7cqw; }
.cout { width: 5cqw; height: 5cqw; border: 1px solid #ffbc37; border-radius: 50%; background: #ffbc37; } .cout.libre { background: none; border-style: dashed; } .por { font-size: 6cqw; line-height: 1; }
.texte { margin: 0; padding: 0 1.5cqw; font-size: 4.7cqw; line-height: 1.17; }
</style>
