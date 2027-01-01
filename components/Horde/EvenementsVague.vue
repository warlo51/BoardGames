<script setup lang="ts">
// Cartes d'événement de la mission d'essai (tâche 45) : celles qui agissent, puis celle qu'apportera la vague annoncée.
import { computed } from 'vue';
import { EVENEMENTS, reste, type EnCours } from '~/utils/horde/essai-mission/evenements';
const props = defineProps<{ partie: { ronde: number; cours: EnCours[]; vague: { evt?: string; quand: number } | null }; lien: (p: string) => string }>();
/** Images du jeu reprises en attendant des illustrations propres à chaque carte. */
const IMAGES: Record<string, string> = { cendre: 'ennemis/nuee-visage', flammes: 'objets/lanterne-poing-mini', retombees: 'ennemis/mere-suie-visage', pluie: 'objets/bocal-lueur-mini', echo: 'objets/boite-grelots-mini', brume: 'armes/enfumoir-mini', file: 'ennemis/mouche-visage', egares: 'ennemis/mouche-visage', presse: 'ennemis/escarbille-visage', ballot: 'objets/planches-clous-mini', cire: 'objets/pain-cire-mini', meches: 'armes/perche-mini' };
const s = (n: number) => `${n} ronde${n > 1 ? 's' : ''}`;
const cartes = computed(() => {
  const E = props.partie, l = E.cours.map((q) => ({ cle: `${q.id}-${q.debut}`, id: q.id, vient: false, quand: reste(E, q) > 1 ? `Encore ${s(reste(E, q))}` : 'Dernière ronde' })), v = E.vague;
  if (v?.evt) { const d = EVENEMENTS[v.evt].duree; l.push({ cle: `${v.evt}-${v.quand + 1}`, id: v.evt, vient: true, quand: d ? `Avec la vague, pour ${s(d)}` : 'Compté dans la vague annoncée' }); }
  return l.map((q) => ({ ...q, ...EVENEMENTS[q.id] }));
});
</script>

<template>
  <ul v-if="cartes.length" class="evenements" aria-label="Événements" aria-live="polite">
    <li v-for="q in cartes" :key="q.cle" :class="[q.bon ? 'bon' : 'mal', { vient: q.vient }]">
      <img :src="lien(IMAGES[q.id])" alt=""><div><b>{{ q.nom }}</b><em>{{ q.quand }}</em><p>{{ q.texte }}</p></div>
    </li>
  </ul>
</template>

<style scoped>
.evenements { position: absolute; z-index: 2; left: 132px; top: 74px; display: grid; gap: 8px; width: 268px; margin: 0; padding: 0; list-style: none; pointer-events: none; }
li { display: flex; gap: 10px; padding: 8px 12px 9px 8px; border: 1px solid; border-left-width: 4px; border-radius: 6px; background: #101923f2; box-shadow: 0 4px 12px #0009; animation: pose .4s ease-out; }
.bon { border-color: #5fb884; } .mal { border-color: #e0705a; } .vient { border-style: dashed; border-left-style: solid; background: #101923d9; }
img { flex: none; width: 46px; height: 46px; border-radius: 6px; object-fit: cover; background: #14232e; }
b { display: block; font-size: 16px; line-height: 1.15; } em { display: block; font-style: normal; font-size: 13px; font-weight: 600; } .bon em { color: #a9e3a4; } .mal em { color: #ffb09e; }
p { margin: 3px 0 0; font-size: 14px; line-height: 1.2; color: #e9dcc2; }
@keyframes pose { from { opacity: 0; transform: translateX(-24px); } }
@media (prefers-reduced-motion: reduce) { li { animation: none; } }
@media (max-width: 720px) { .evenements { left: 90px; top: 184px; width: 112px; } img, p { display: none; } b { font-size: 13px; } em { font-size: 11px; } li { padding: 5px 7px; } }
</style>
