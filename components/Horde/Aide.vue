<template>
  <section class="aide3" role="dialog" aria-label="Comment jouer" @click.self="$emit('ferme')">
    <div>
      <header><h2>Comment jouer</h2><button @click="$emit('ferme')">Fermer</button></header>
      <nav><button v-for="(q, k) in ONGLETS" :key="k" :aria-pressed="vu === k" @click="vu = k">{{ q }}</button></nav>
      <HordeExemples v-if="vu === 'bref'" :lien="lien" @fini="$emit('ferme')" />
      <div v-else-if="vu === 'heros'" class="betes"><details v-for="(q, id) in HEROS" :key="id"><summary><img :src="lien(`heros/${id}-visage`)" alt=""><span><b>{{ q.nom }}</b><em>{{ PROFILS_JOUEUR[id]?.resume ?? q.role }}</em></span></summary><div><p>{{ q.effet }}</p><p class="faible">{{ q.faiblesse }}</p><p v-for="v in VOIES[id]" :key="v.id"><b>Voie {{ v.nom }}.</b> {{ v.dons.map((d) => `${d[0]} : ${d[1]}`).join(' ') }}</p></div></details></div>
      <div v-else-if="vu === 'eteints'" class="betes"><article v-for="(q, id) in ENNEMIS" :key="id"><img :src="lien(`ennemis/${id}-visage`)" alt=""><div><h3>{{ q.nom }}<small v-if="q.boss"> chef</small></h3><p>{{ q.texte }}</p><p class="parade"><b>Pour le battre :</b> {{ q.parade }}</p></div></article></div>
      <div v-else class="tout">
        <label class="cherche"><span>Chercher une règle</span><input v-model="mot" type="search" placeholder="lampe, sac, barricade…"></label>
        <section v-for="t in trouvees" :key="t.titre"><h3>{{ t.titre }}</h3><div class="regles"><component :is="r[2] ? 'details' : 'div'" v-for="r in t.regles" :key="r[0]" class="regle"><component :is="r[2] ? 'summary' : 'p'"><b>{{ r[0] }}</b><span>{{ r[1] }}</span></component><p v-if="r[2]" class="plus">{{ r[2] }}</p></component></div></section>
        <p v-if="!trouvees.length">Aucune règle avec ce mot.</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// Comment jouer : des exemples à faire soi-même d'abord, puis les fiches, puis chaque règle en une ligne avec son détail replié.
import { computed, ref } from 'vue';
import HordeExemples from './Exemples.vue';
import { REGLES } from '~/utils/horde/essai-mission/regles-courtes';
import { ENNEMIS, HEROS } from '~/utils/horde/essai-mission/regles';
import { PROFILS_JOUEUR } from '~/utils/horde/essai-mission/profils';
import { VOIES } from '~/utils/horde/essai-mission/voies';
defineProps<{ lien: (p: string) => string }>(); defineEmits<{ ferme: [] }>();
const ONGLETS = { bref: 'En exemples', heros: 'Les héros', eteints: 'Les Éteints', tout: 'Toutes les règles' }, vu = ref<keyof typeof ONGLETS>('bref'), mot = ref('');
const nu = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), trouvees = computed(() => { const m = nu(mot.value.trim()); return REGLES.map((t) => ({ ...t, regles: t.regles.filter((r) => !m || nu(r.join(' ')).includes(m)) })).filter((t) => t.regles.length); });
</script>

<style scoped>
.aide3 { position: fixed; inset: 0; z-index: 20; overflow: auto; display: grid; padding: 20px; background: #060c11d9; color: #f2e8d5; font: 16px/1.5 Saira, system-ui, sans-serif; } .aide3 > div { margin: auto; width: min(900px, 100%); box-sizing: border-box; display: grid; gap: 14px; padding: 20px 24px 26px; background: #101923; border: 1px solid #bc9053; border-radius: 8px; }
header { display: flex; justify-content: space-between; align-items: center; } h2, h3, p, ul, ol { margin: 0; } h2 { font-size: 32px; color: #ffcf6a; } h3 { font-size: 19px; } h3 small { color: #ffb29c; font-weight: 600; } nav { display: flex; flex-wrap: wrap; gap: 6px; }
button { min-height: 42px; padding: 5px 14px; border: 1px solid #bc9053; border-radius: 4px; background: #16222d; color: inherit; font: 600 16px Saira, sans-serif; cursor: pointer; } button[aria-pressed='true'] { background: #1d6d68; border-color: #56e3da; } button:focus-visible { outline: 3px solid #56e3da; }
.betes { display: grid; gap: 12px; } .betes article { display: grid; grid-template-columns: 84px 1fr; gap: 14px; } .betes img { width: 84px; height: 84px; border-radius: 6px; } .parade { color: #ffe2a8; } .faible { color: #ffb29c; }
.betes summary { display: flex; align-items: center; gap: 14px; cursor: pointer; } .betes summary img { width: 64px; height: 64px; } .betes summary b { display: block; font-size: 19px; color: #ffcf6a; } .betes summary em { font-style: normal; } .betes details > div { display: grid; gap: 6px; padding: 8px 0 8px 78px; }
.tout { display: grid; gap: 18px; } .regles { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(360px, 100%), 1fr)); gap: 8px; margin-top: 8px; align-items: start; } .regle { padding: 9px 13px; border: 1px solid #35485a; border-radius: 6px; background: #16222d; } summary { cursor: pointer; } summary::marker { color: #bc9053; } .regle b { color: #ffcf6a; } .regle b + span { margin-left: 8px; } .plus { margin-top: 8px; padding-top: 8px; border-top: 1px solid #35485a; color: #d8c8a8; }
.cherche { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; } .cherche input { flex: 1 1 220px; min-height: 42px; box-sizing: border-box; padding: 5px 12px; border: 1px solid #bc9053; border-radius: 4px; background: #0b1219; color: inherit; font: 16px Saira, sans-serif; } .cherche input:focus-visible, summary:focus-visible { outline: 3px solid #56e3da; }
@media (max-width: 560px) { .aide3 { padding: 8px; } .aide3 > div { padding: 14px 12px 18px; } .betes details > div { padding-left: 0; } }
</style>
