<template>
  <aside class="objectifs" :class="{ replie: !ouvert }" aria-label="Objectifs">
    <button class="titre" :aria-expanded="ouvert" :title="ouvert ? 'Replier la carte' : 'Déplier la carte'" @click="ouvert = !ouvert"><small>{{ M ? `Mission ${M.id}` : 'Partie libre' }}</small>{{ M?.titre ?? plan(v.plateau).nom }}</button>
    <div v-if="ouvert" class="dedans">
      <p v-if="M" class="but">{{ M.but }}</p>
      <ul><li v-for="b in buts" :key="b.texte" :class="{ fait: b.n >= b.sur }"><span>{{ b.texte }}</span><Avancee :n="b.n" :sur="b.sur" /></li></ul>
      <div v-if="P.reprend" class="ville" :style="{ gridTemplateColumns: `repeat(${Math.max(...P.quartiers!.map((q) => q.ou[0])) / 11 + 1}, 1fr)` }"><button v-for="(q, i) in P.quartiers" :key="i" :class="[vus[i] && `b-${q.biome ?? 'ville'}`, { repris: v.repris?.includes(i), ici: i === present, inconnu: !vus[i] }]" :title="vus[i] ? `${q.nom} : ${v.repris?.includes(i) ? 'repris' : `${q.lampes.filter((l) => v.lampes[l]).length} lampe sur ${q.lampes.length}`}. Clique pour y aller.` : 'Quartier inexploré'" :aria-label="vus[i] ? q.nom : 'Quartier inexploré'" @click="$emit('va', cl(q.ou[0] + 5, q.ou[1] + 6))"><template v-if="vus[i]"><i v-for="l in q.lampes" :key="l" :class="{ oui: v.lampes[l] }" /></template><b v-else>?</b></button></div>
      <section v-if="civil">
        <h3>{{ CIVILS[civil.profil].nom }} <span class="coeurs">{{ '♥'.repeat(civil.pv) }}</span></h3>
        <p>{{ civil.avec ? `Suit ${HEROS[civil.avec].nom}. Rejoignez la croix verte.` : civil.soigne ? "Placez un héros à côté, puis « Escorter »." : "Blessé : soignez-le d'abord." }}{{ civil.garde ? ' À couvert pour cette ronde.' : '' }}</p>
        <button v-for="o in ordres" :key="o" :class="{ fort: o !== 'Protéger' }" :disabled="occupe" @click="$emit('agir', (x) => aiderCivil(x, o))">{{ o }}<small>1 action</small></button>
      </section>
      <section v-if="suivi" class="bonus" :class="{ fait: v.bonus!.verse }">
        <h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l3.200 7.200 7.800.8-5.900 5.200 1.700 7.800L12 18l-6.800 4 1.700-7.800L1 9l7.800-.8z" /></svg>{{ suivi.fiche.titre }}<small>facultatif</small></h3>
        <p v-if="v.bonus!.verse">Obtenu : {{ v.bonus!.bilan }}</p>
        <template v-else><p>{{ suivi.fiche.texte }}</p><Avancee :n="suivi.nombre" :sur="suivi.total" /><p class="gain">Gain : {{ suivi.recompense }}</p><button v-for="s in suivi.sites.filter((q) => !q.fait && ici(q.c))" :key="s.i" :disabled="occupe || !!s.raison" @click="$emit('agir', (x) => interagitBonus(x, s.i))"><b>{{ s.marque }}</b> {{ s.raison || s.verbe }}<small v-if="!s.raison">1 action</small></button></template>
      </section>
      <details v-if="M" class="conseil2"><summary>Conseil</summary>{{ M.conseil }}</details>
    </div>
    <i class="bord" :style="{ borderImageSource: `url(${lien('cadres/dos-carte')})` }" />
  </aside>
</template>

<script setup lang="ts">
// Le panneau des objectifs : la mission, le civil à protéger et le défi facultatif.
import { computed, ref } from 'vue';
import Avancee from '~/components/Horde/Avancee.vue';
import { lien } from '~/utils/horde/eteints';
import { mission } from '~/utils/horde/essai-mission/missions';
import { plan } from '~/utils/horde/essai-mission/plateaux';
import { actionsCivil, aiderCivil, allumees, cl, CIVILS, explore, quartierDe, ecart, HEROS, interagitBonus, suiviBonus, type Etat, type Fait } from '~/utils/horde/essai-mission/regles';
const props = defineProps<{ v: Etat; occupe: boolean }>(); defineEmits<{ agir: [f: (E: Etat) => Fait[]]; va: [c: number] }>();
const ouvert = ref(true), M = computed(() => mission(props.v)), P = computed(() => plan(props.v.plateau));
const buts = computed(() => M.value?.buts(props.v) ?? [P.value.reprend ? { texte: 'Quartiers repris', n: props.v.repris?.length ?? 0, sur: P.value.reprend } : { texte: 'Lampes allumées', n: Math.min(P.value.but, allumees(props.v)), sur: P.value.but }, { texte: 'Rondes tenues', n: props.v.tenu, sur: P.value.tenir }]);
/** Un quartier est connu dès qu'un dixième de ses cases est découvert. */
const vus = computed(() => (P.value.quartiers ?? []).map((q) => { let n = 0; for (let z = 0; z < 12; z++) for (let x = 0; x < 11; x++) n += +explore(props.v, cl(q.ou[0] + x, q.ou[1] + z)); return n > 13; }));
const present = computed(() => { const q = props.v.heros.find((x) => x.id === props.v.actif); return q ? quartierDe(q.c) : -1; });
const civil = computed(() => (props.v.escorte?.etat === 'attente' ? props.v.escorte : null)), ordres = computed(() => (civil.value && !props.v.jet ? actionsCivil(props.v) : [])), suivi = computed(() => (props.v.bonus ? suiviBonus(props.v) : null)), ici = (c: number) => { const q = props.v.heros.find((x) => x.id === props.v.actif); return !!q && ecart(q.c, c) <= 1; };
</script>

<style scoped>
.objectifs { position: absolute; z-index: 2; right: 14px; top: 74px; width: min(270px, 28vw); max-height: calc(100% - 300px); display: flex; flex-direction: column; padding: 15px 15px 16px; border-radius: 12px; background: radial-gradient(ellipse at 50% 0, #1c5367, #0f2c3a 58%, #0b1d28); box-shadow: 0 6px 18px #000b; font-size: 15px; }
.bord { position: absolute; inset: 0; border: 15px solid transparent; border-image: none 78 / 15px stretch; pointer-events: none; }
.dedans { display: grid; gap: 9px; min-height: 0; padding: 9px 4px 2px; overflow: auto; scrollbar-width: thin; scrollbar-color: #bc8040 transparent; }
p, h3, ul { margin: 0; padding: 0; } p { line-height: 1.28; } ul { list-style: none; display: grid; gap: 8px; } small { display: block; font-size: 13px; color: #e0cfa8; font-weight: 400; }
button { width: 100%; min-height: 42px; margin-top: 4px; padding: 5px 10px; border: 1px solid #bc9053; border-radius: 4px; background: #16222d; color: inherit; font: 600 15px/1.2 Saira, sans-serif; cursor: pointer; text-align: left; } button:disabled { opacity: .55; cursor: default; } button:focus-visible { outline: 3px solid #56e3da; } .fort { background: #ffbc37; border-color: #ffbc37; color: #101923; } .fort small { color: #3c2c0c; }
.titre { flex: none; margin: 0; min-height: 0; padding: 5px 8px 7px; border: 0; border-bottom: 2px solid #b9773a; border-radius: 3px 3px 0 0; background: linear-gradient(#3b2413, #25160c); font-size: 20px; font-family: inherit; line-height: 1.1; color: #ffcf6a; text-align: center; } .replie .titre { border-bottom: 0; border-radius: 3px; }
.ville { display: grid; gap: 4px; width: fit-content; margin: 2px auto; } .ville button { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 4px; width: 46px; min-height: 40px; margin: 0; padding: 3px; border-color: #55636b; } .ville .repris { background: #a8691c; border-color: #ffcf6a; } .ville .b-foret { background: #1f3a24; } .ville .b-lac { background: #1d4358; } .ville .b-campagne { background: #55551f; } .ville .b-carriere { background: #4c4740; } .ville .b-ruines { background: #41384a; } .ville .inconnu { background: #070b10; border-style: dashed; color: #6f7f88; } .ville .ici { outline: 2px solid #56e3da; } .ville i { width: 9px; height: 9px; border: 1px solid #a8692f; border-radius: 50%; background: #0a141b; } .ville .oui { background: #ffc94d; box-shadow: 0 0 6px #ffb52e; }
.but { text-align: center; } li { display: grid; gap: 5px; justify-items: center; } li > span:first-child { font-weight: 600; } li.fait, .bonus.fait { color: #9fe3b8; }
section { display: grid; gap: 6px; padding-top: 9px; border-top: 2px solid #8a5526; text-align: center; } h3 { font-size: 17px; line-height: 1.15; color: #ffe2a8; } h3 svg { width: 15px; height: 15px; margin-right: 5px; vertical-align: -1px; fill: #ffc94d; } h3 .coeurs { color: #ff7b62; } h3 small { margin-top: 1px; } .gain { color: #9fe3b8; font-size: 14px; }
.conseil2 { font-size: 14px; line-height: 1.28; color: #dccfb4; } summary { width: max-content; margin: 0 auto; padding: 2px 12px; border: 1px solid #8a5526; border-radius: 12px; color: #e0cfa8; cursor: pointer; } .conseil2[open] summary { margin-bottom: 5px; }
@media (max-width: 720px) { .objectifs { top: 184px; width: 180px; right: 6px; padding: 10px; font-size: 13px; max-height: 34vh; } .bord { border-width: 10px; border-image-width: 10px; } .conseil2 { display: none; } .titre { font-size: 16px; } .dedans { padding: 6px 2px 0; } }
</style>
