<script setup lang="ts">
// Un équipement ou un pouvoir, sur le support peint 164 : image, nom, trois médaillons, cinq cases, texte.
import HordeCadre from '~/components/Horde/Cadre.vue';
defineProps<{ image: string; titre: string; rang: number; genre: string; chiffres: [string, string, string][]; cotes: [string, string][]; texte: string }>();
const COURT: Record<string, string> = { deg: 'dés', por: 'portée', bru: 'bruit', nb: 'reste' }, CASES = ['z1', 'z2', 'z4', 'z8', 'z10'], RONDS = ['z5', 'z6', 'z7'];
</script>

<template>
  <HordeCadre id="equipement" class="equipement" :class="`r${rang}`">
    <template #z0><img :src="image" alt=""></template>
    <template #z3><p class="nom"><b>{{ titre }}</b><small>{{ genre }}</small></p></template>
    <template v-for="(z, i) in RONDS" :key="z" #[z]><p v-if="chiffres[i]" class="val"><b>{{ chiffres[i][1] }}</b><small>{{ COURT[chiffres[i][0]] }}</small></p></template>
    <template v-for="(z, i) in CASES" :key="z" #[z]><p v-if="cotes[i]" class="val" :class="cotes[i][1].toLowerCase()"><b>{{ cotes[i][1] }}</b><small>{{ cotes[i][0] }}</small></p></template>
    <template #z9><p class="texte" :class="{ long: texte.length > 105 }">{{ texte }}</p></template>
  </HordeCadre>
</template>

<style scoped>
.nom { margin: 0; line-height: 1.02; } .nom b { display: block; font-size: 6cqw; } .nom small { font-size: 3.9cqw; color: #d8c8a8; }
.val { margin: 0; display: grid; justify-items: center; line-height: 1; } .val b { font-size: 5.8cqw; } .val small { margin-top: 1px; font-size: 3.5cqw; color: #d8c8a8; }
.texte { margin: 0; padding: 0 1.5cqw; font-size: 4.7cqw; line-height: 1.18; } .texte.long { font-size: 4cqw; }
.r1 .nom b { color: #f0a468; } .r2 .nom b { color: #6eeef1; } .r3 .nom b { color: #ffcf5a; } .feu b { color: #ff9a5c; } .eau b { color: #7cc8ff; } .air b { color: #d9f0ff; } .terre b { color: #b9d27a; }
</style>
