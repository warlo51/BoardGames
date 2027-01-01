<script setup lang="ts">
// La fiche d'un Éteint ou d'un boss, sur les supports peints 162 et 163 : chaque fenêtre porte une information.
import { computed } from 'vue';
import HordeCadre from '~/components/Horde/Cadre.vue';
import type { Ennemi, FicheEnnemi } from '~/utils/horde/essai-mission/regles';
const props = defineProps<{ e: Ennemi; fiche: FicheEnnemi; lien: (p: string) => string; haut: number; prepare: string }>();
const max = computed(() => props.e.max ?? props.fiche.pv), fr = (n: number) => String(Math.round(n * 10) / 10).replace('.', ','), image = computed(() => props.lien(`ennemis/${props.e.t}`)), position = computed(() => ({ objectPosition: `50% ${props.haut}%` }));
</script>

<template>
  <HordeCadre v-if="fiche.boss" id="boss" class="monstre boss">
    <template #z0><b class="nom">{{ fiche.nom }}</b></template>
    <template #z1><img :src="image" alt="" :style="position"></template>
    <template #z2><span class="jauge"><i :style="{ width: `${100 * e.pv / max}%` }" /></span></template>
    <template #z3><p class="ligne"><span><b>{{ fr(e.pv) }}</b>/{{ max }} vie</span><span><b>{{ e.armure }}</b> armure</span></p></template>
    <template #z4><p class="ligne"><span><b>{{ fiche.deg }}</b> dégâts</span><span><b>{{ fiche.pas }}</b> pas</span></p></template>
    <template #z5><p class="ligne">Portée <b>{{ fiche.por }}</b></p></template>
  </HordeCadre>
  <HordeCadre v-else id="ennemi" class="monstre">
    <template #z0><img :src="image" alt="" :style="position"></template>
    <template #z1><b class="nom">{{ fiche.nom }}</b></template>
    <template #z2><p class="rond vie" :title="`Vie : ${fr(e.pv)} sur ${max}`"><svg viewBox="0 0 24 24"><path d="M12 22C4 15 1 11 1 7a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 4-3 8-11 15z" /></svg><b>{{ fr(e.pv) }}</b></p></template>
    <template #z3><p class="rond" title="Armure"><svg viewBox="0 0 24 24"><path d="M12 1l9 3v8c0 6-4 9-9 11-5-2-9-5-9-11v-8z" /></svg><b>{{ e.armure }}</b></p></template>
    <template #z4><p class="rond" title="Pas par ronde"><svg viewBox="0 0 24 24"><path d="M6 2h8v9l8 5v6H6z" /></svg><b>{{ fiche.pas }}</b></p></template>
    <template #z5><p class="rond" title="Dégâts"><svg viewBox="0 0 24 24"><path d="M20 2l2 2-11 13 2 2-2 2-3-3-4 4-2-2 4-4-3-3 2-2 2 2z" /></svg><b>{{ fiche.deg }}</b></p></template>
    <template #z6><p class="texte">{{ prepare || fiche.texte }}</p></template>
  </HordeCadre>
</template>

<style scoped>
.nom { font-size: 8.4cqw; line-height: 1; } .boss .nom { font-size: 5.6cqw; }
.rond { margin: 0; display: grid; justify-items: center; line-height: 1; } .rond b { font-size: 7.6cqw; } .rond svg { width: 4cqw; height: 4cqw; margin-bottom: .4cqw; fill: #b7a4e6; } .vie svg { fill: #e0543c; } .vie b { color: #ff8f78; }
.texte { margin: 0; padding: 0 2cqw; font-size: 4.5cqw; line-height: 1.16; }
.ligne { margin: 0; display: flex; gap: 4cqw; font-size: 3.5cqw; white-space: nowrap; } .ligne b { font-size: 4.6cqw; }
.jauge { position: absolute; inset: 0; background: #2b1210; } .jauge i { display: block; height: 100%; background: linear-gradient(#ff7a5c, #b8311e); transition: width .4s; }
</style>
