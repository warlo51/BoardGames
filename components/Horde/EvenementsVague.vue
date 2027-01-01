<script setup lang="ts">
// Cartes d'événement de la mission d'essai (tâche 45) : celles qui agissent, puis celle qu'apportera la vague annoncée.
import { computed } from 'vue';
import HordeCadre from '~/components/Horde/Cadre.vue';
import { EVENEMENTS, reste, type EnCours } from '~/utils/horde/essai-mission/evenements';
const props = defineProps<{ partie: { ronde: number; cours: EnCours[]; vague: { evt?: string; quand: number } | null }; lien: (p: string) => string }>();
/** Chaque scène se compose d'images du jeu : une ou plusieurs figurines, ou un objet. */
const SCENES: Record<string, string[]> = { cendre: ['ennemis/nuee-pied'], flammes: ['objets/lanterne-poing'], retombees: ['ennemis/mere-suie-pied'], pluie: ['objets/bocal-lueur'], echo: ['objets/boite-grelots'], brume: ['armes/enfumoir'], file: ['ennemis/mouche-pied', 'ennemis/mouche-pied', 'ennemis/mouche-pied', 'ennemis/mouche-pied'], egares: ['ennemis/mouche-pied'], presse: ['ennemis/escarbille-pied', 'ennemis/mouche-pied', 'ennemis/escarbille-pied'], ballot: ['objets/planches-clous'], cire: ['objets/pain-cire'], meches: ['armes/perche'] };
const s = (n: number) => `${n} ronde${n > 1 ? 's' : ''}`;
const cartes = computed(() => {
  const E = props.partie, l = E.cours.map((q) => ({ cle: `${q.id}-${q.debut}`, id: q.id, vient: false, n: reste(E, q), quand: reste(E, q) > 1 ? `Encore ${s(reste(E, q))}` : 'Dernière ronde' })), v = E.vague;
  if (v?.evt) { const d = EVENEMENTS[v.evt].duree; l.push({ cle: `${v.evt}-${v.quand + 1}`, id: v.evt, vient: true, n: d, quand: d ? `Avec la vague, pour ${s(d)}` : 'Compté dans la vague annoncée' }); }
  return l.map((q) => ({ ...q, ...EVENEMENTS[q.id] }));
});
</script>

<template>
  <ul v-if="cartes.length" class="evenements" aria-label="Événements" aria-live="polite">
    <li v-for="q in cartes" :key="q.cle" :class="[q.bon ? 'bon' : 'mal', q.vient ? 'vient' : 'agit']" :tabindex="q.vient ? undefined : 0" :aria-label="`${q.nom}. ${q.texte} ${q.quand}`">
      <HordeCadre id="vague">
        <template #z0><span class="scene" :class="[q.genre, { troupe: SCENES[q.id][0].startsWith('ennemis') }]"><img v-for="(x, i) in SCENES[q.id]" :key="i" :src="lien(x)" alt=""></span></template>
        <template #z1><b class="nom">{{ q.nom }}</b></template>
      </HordeCadre>
      <span class="signe" :title="q.bon ? 'Bon pour vous' : 'Mauvais pour vous'"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="q.bon ? 'M12 3l9 10h-5v8H8v-8H3z' : 'M12 21L3 11h5V3h8v8h5z'" /></svg></span>
      <div class="effet"><p>{{ q.texte }}</p><em><span class="rondes" aria-hidden="true"><i v-for="k in q.n" :key="k" /></span>{{ q.vient ? 'Avec la vague' : q.quand }}</em></div>
    </li>
  </ul>
</template>

<style scoped>
.evenements { position: absolute; z-index: 2; left: 134px; top: 74px; display: grid; gap: 10px; width: 236px; margin: 0; padding: 0; list-style: none; pointer-events: none; }
li { position: relative; filter: drop-shadow(0 5px 9px #000b); animation: pose .4s ease-out; } .bon { --c: #58cf7c; --f: #123f25; } .mal { --c: #ee6a4e; --f: #541b12; }
.scene { position: absolute; inset: 0; display: flex; justify-content: center; align-items: center; overflow: hidden; background: radial-gradient(ellipse at 50% 70%, var(--t, #3a2780), #0a0c14 78%); } .lumiere { --t: #8a6212; } .suie { --t: #43268c; } .bruit { --t: #1d5276; } .renforts { --t: #7a2818; } .ressources { --t: #1f5d3a; }
.scene img { position: static; width: auto; height: 104%; object-fit: contain; filter: drop-shadow(0 0 6px #0009); }   .scene:not(.troupe) img { -webkit-mask: radial-gradient(circle, #000 46%, transparent 70%); mask: radial-gradient(circle, #000 46%, transparent 70%); } .troupe { align-items: flex-start; } .troupe img { height: 190%; margin: 2px -4% 0; }
.nom { white-space: nowrap; font-size: 5.1cqw; line-height: 1; } .signe { position: absolute; right: -5px; top: -6px; display: grid; place-items: center; width: 28px; height: 28px; border: 2px solid var(--c); border-radius: 50%; background: var(--f); } .signe svg { width: 15px; height: 15px; fill: var(--c); }
.effet { margin: -7px 9px 0; padding: 11px 11px 7px; border: 2px solid #5f5a5c; border-top: 0; border-radius: 0 0 7px 7px; background: linear-gradient(#1b1a20, #15171e); } .effet p { margin: 0; font-size: 14px; line-height: 1.22; color: #f3e6c8; }
em { display: flex; align-items: center; gap: 7px; margin-top: 4px; font-style: normal; font-size: 13px; font-weight: 600; color: var(--c); } .rondes { display: inline-flex; gap: 4px; } .rondes:empty { display: none; } .rondes i { width: 9px; height: 9px; transform: rotate(45deg); background: var(--c); } .vient .rondes i { background: none; box-shadow: inset 0 0 0 2px var(--c); } .vient .scene { opacity: .8; }
/* Une carte déjà lue quand elle est arrivée se fait petite ; son texte revient au survol. */
.vient { order: -1; } .agit { width: 196px; pointer-events: auto; transition: width .15s; } .agit .effet { padding: 9px 8px 6px; margin: -5px 6px 0; } .agit .effet p { display: none; margin-bottom: 4px; } .agit em { margin: 0; justify-content: center; } .agit:hover, .agit:focus-visible { width: 236px; z-index: 1; outline: none; } .agit:hover .effet p, .agit:focus-visible .effet p { display: block; }
@keyframes pose { from { opacity: 0; transform: translateX(-24px); } }
@media (prefers-reduced-motion: reduce) { li { animation: none; } }
@media (max-width: 720px) { .evenements { left: 88px; top: 184px; width: 104px; gap: 4px; } .agit, .agit:hover { width: 92px; } .effet { padding: 9px 5px 4px; margin: -5px 3px 0; } .effet p { display: none; } em { margin: 0; font-size: 11px; } .signe { width: 20px; height: 20px; } .signe svg { width: 10px; height: 10px; } .nom { font-size: 5.1cqw; } }
</style>
