<template>
  <aside class="objectifs" aria-label="Objectifs">
    <button class="titre" :aria-expanded="ouvert" @click="ouvert = !ouvert"><small>{{ M ? `Mission ${M.id}` : 'Partie libre' }}</small>{{ M?.titre ?? plan(v.plateau).nom }}</button>
    <template v-if="ouvert">
      <p v-if="M" class="but">{{ M.but }}</p>
      <ul><li v-for="b in buts" :key="b.texte" :class="{ fait: b.n >= b.sur }"><span>{{ b.texte }}</span><b>{{ b.n >= b.sur ? '✓' : `${b.n}/${b.sur}` }}</b></li></ul>
      <p v-if="M" class="conseil2">{{ M.conseil }}</p>
      <section v-if="civil">
        <h3>{{ CIVILS[civil.profil].nom }} <span>{{ '♥'.repeat(civil.pv) }}</span></h3>
        <p>{{ civil.avec ? `Suit ${HEROS[civil.avec].nom}. Rejoignez la croix verte.` : civil.soigne ? "Placez un héros à côté, puis « Escorter »." : "Blessé : soignez-le d'abord." }}{{ civil.garde ? ' À couvert pour cette ronde.' : '' }}</p>
        <button v-for="o in ordres" :key="o" :class="{ fort: o !== 'Protéger' }" :disabled="occupe" @click="$emit('agir', (x) => aiderCivil(x, o))">{{ o }}<small>1 action</small></button>
      </section>
      <section v-if="suivi" class="bonus">
        <small>Facultatif</small><h3>{{ suivi.fiche.titre }} <span>{{ v.bonus!.verse ? '✓' : `${suivi.nombre}/${suivi.total}` }}</span></h3>
        <p v-if="v.bonus!.verse">Obtenu : {{ v.bonus!.bilan }}</p>
        <template v-else><p>{{ suivi.fiche.texte }}</p><p class="gain">Gain : {{ suivi.recompense }}</p><button v-for="s in suivi.sites.filter((q) => !q.fait && ici(q.c))" :key="s.i" :disabled="occupe || !!s.raison" @click="$emit('agir', (x) => interagitBonus(x, s.i))"><b>{{ s.marque }}</b> {{ s.raison || s.verbe }}<small v-if="!s.raison">1 action</small></button></template>
      </section>
    </template>
  </aside>
</template>

<script setup lang="ts">
// Le panneau des objectifs : la mission, le civil à protéger et le défi facultatif.
import { computed, ref } from 'vue';
import { mission } from '~/utils/horde/essai-mission/missions';
import { plan } from '~/utils/horde/essai-mission/plateaux';
import { actionsCivil, aiderCivil, allumees, CIVILS, ecart, HEROS, interagitBonus, suiviBonus, type Etat, type Fait } from '~/utils/horde/essai-mission/regles';
const props = defineProps<{ v: Etat; occupe: boolean }>(); defineEmits<{ agir: [f: (E: Etat) => Fait[]] }>();
const ouvert = ref(true), M = computed(() => mission(props.v)), P = computed(() => plan(props.v.plateau));
const buts = computed(() => M.value?.buts(props.v) ?? [{ texte: 'Lampes allumées', n: Math.min(P.value.but, allumees(props.v)), sur: P.value.but }, { texte: 'Rondes tenues', n: props.v.tenu, sur: P.value.tenir }]);
const civil = computed(() => (props.v.escorte?.etat === 'attente' ? props.v.escorte : null)), ordres = computed(() => (civil.value && !props.v.jet ? actionsCivil(props.v) : [])), suivi = computed(() => (props.v.bonus ? suiviBonus(props.v) : null)), ici = (c: number) => { const q = props.v.heros.find((x) => x.id === props.v.actif); return !!q && ecart(q.c, c) <= 1; };
</script>

<style scoped>
.objectifs { position: absolute; z-index: 2; right: 14px; top: 84px; width: min(264px, 28vw); max-height: calc(100% - 300px); overflow: auto; padding: 10px 12px; display: grid; gap: 7px; background: #0f1a23ee; border: 1px solid #ac925c; border-radius: 8px; font-size: 15px; }
p, h3, ul { margin: 0; padding: 0; } ul { list-style: none; display: grid; gap: 4px; } small { display: block; font-size: 13px; color: #d8c8a8; font-weight: 400; }
button { width: 100%; min-height: 42px; margin-top: 4px; padding: 5px 10px; border: 1px solid #bc9053; border-radius: 4px; background: #16222d; color: inherit; font: 600 15px/1.2 Saira, sans-serif; cursor: pointer; text-align: left; } button:disabled { opacity: .55; cursor: default; } button:focus-visible { outline: 3px solid #56e3da; } .fort { background: #ffbc37; border-color: #ffbc37; color: #101923; } .fort small { color: #3c2c0c; }
.titre { margin: 0; padding: 0; min-height: 0; border: 0; background: none; font-size: 20px; color: #ffcf6a; } li { display: flex; justify-content: space-between; gap: 10px; padding: 4px 8px; border-radius: 4px; background: #1d2b36; } li.fait { color: #9fe3b8; } .conseil2 { color: #c9bfa9; font-size: 14px; } section { border-top: 1px solid #3f4e5a; padding-top: 7px; } h3 { font-size: 17px; line-height: 1.2; } h3 span { float: right; color: #ffcf6a; } .gain { color: #9fe3b8; }
@media (max-width: 720px) { .objectifs { top: 152px; width: 176px; right: 6px; padding: 7px; font-size: 13px; max-height: 34vh; } .conseil2 { display: none; } .titre { font-size: 16px; } }
</style>
