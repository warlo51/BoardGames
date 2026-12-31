<template>
  <article class="heros" :style="{ '--c': f.couleur }">
    <header><img :src="imgHeros(h.id)" alt=""><div><b>{{ f.nom }}</b><span>{{ f.metier }}</span></div></header>
    <p>{{ f.don }}</p>
    <div v-if="h.maux.length" class="maux"><p v-for="m in h.maux" :key="m"><strong>{{ MALUS[m].nom }}.</strong> {{ MALUS[m].texte.replace('au prochain tour', 'pendant ce tour').replace('du prochain tour', 'de ce tour') }}</p></div>
    <h3>Niveau {{ niveauHeros(h) }}</h3>
    <p>{{ reste ? `Encore ${reste.manque} d’expérience pour le niveau ${reste.niveau}. Chaque zombie éliminé en donne.` : 'Niveau maximum atteint.' }}</p>
    <div v-for="g in gains" :key="g.n" class="pouvoir" :class="{ ferme: g.n > niveauHeros(h) }"><HordePouvoir :k="g.k" :couleur="f.couleur" /><div><b>{{ g.nom }}</b><i>{{ g.n > niveauHeros(h) ? `Au niveau ${g.n}` : g.prix }}</i><p>{{ g.texte }}</p></div></div>
    <h3>Équipement</h3>
    <div v-if="!h.armes.coup" class="pouvoir sans"><div><b>{{ f.arme }}</b><HordeStats :s="MAINS[h.id]" /></div></div>
    <template v-if="armes.length || h.sac.length">
      <div v-for="a in armes" :key="nomArme(a)" class="pouvoir"><img :src="imgArme(a.base)" alt=""><div><b>{{ nomArme(a) }}</b><HordeStats :s="statsArme(a)" /><p v-if="a.trait">{{ TRAITS[a.trait].nom }} : {{ TRAITS[a.trait].texte }}</p></div></div>
      <div v-for="(o, i) in h.sac" :key="o + i" class="pouvoir"><img :src="imgObjet(o)" alt=""><div><b>{{ OBJETS[o].nom }}</b><p>{{ OBJETS[o].texte }}</p></div></div>
    </template>
  </article>
</template>
<script setup lang="ts">
import HordePouvoir from '@/components/Horde/Pouvoir.vue';
import HordeStats from '@/components/Horde/Stats.vue';
import { HEROS, MAINS, MALUS, OBJETS, PALIERS, SORTS, TALENTS, TRAITS, gain, niveauHeros, nomArme, prix, statsArme, suivant } from '@/utils/horde/regles';
import type { Arme, Heros, SortId } from '@/utils/horde/regles';
import { imgArme, imgHeros, imgObjet } from '@/utils/horde/images';
const props = defineProps<{ h: Heros }>();
const f = computed(() => HEROS[props.h.id]), reste = computed(() => suivant(props.h));
const gains = computed(() => PALIERS.slice(1).map((_, i) => {
  const n = i + 2, g = gain(props.h.id, n), t = props.h.talent;
  if (g.k === 'talent' && t) return { n, k: g.k, nom: TALENTS[t].nom, texte: TALENTS[t].texte, prix: 'Talent, toujours actif' };
  return { n, ...g, prix: g.k in SORTS ? prix(g.k as SortId) : g.k in HEROS ? '2 actions, une fois par tour.' : '' };
}));
const armes = computed(() => [props.h.armes.coup, props.h.armes.tir].filter((a): a is Arme => !!a));
</script>
<style scoped>
.heros { display: grid; gap: 10px; }
header { position: relative; margin: -18px -18px 0; overflow: hidden; border-radius: 6px 6px 0 0; }
header img { width: 100%; aspect-ratio: 1 / 1.08; object-fit: cover; object-position: 50% 12%; display: block; }
header div { position: absolute; inset: auto 0 0; padding: 70px 18px 8px; background: linear-gradient(#15191c00, #15191cd9 60%, #15191c); }
header b { font: 600 44px/1 var(--plaque); display: block; } header span { color: var(--jaune); }
h3 { font: 600 21px/1.1 var(--plaque); margin-top: 6px; color: var(--jaune); }
strong { font-weight: 600; }
.pouvoir { display: grid; grid-template-columns: 104px 1fr; gap: 12px; align-items: center; background: #0c0f11; border: 1px solid #2b3237; border-radius: 5px; overflow: hidden; padding-right: 10px; }
.pouvoir.sans { grid-template-columns: 1fr; padding: 0 10px; }
.pouvoir img { width: 104px; height: 100%; min-height: 104px; object-fit: cover; }
.maux { background: #3a1d55; border-radius: 5px; padding: 8px 12px; }
.ferme { opacity: .62; } .ferme > :first-child { filter: grayscale(1); } .pouvoir > span { min-height: 104px; }
.pouvoir > div { padding: 8px 0; } .pouvoir b { font: 600 24px/1 var(--plaque); display: block; } .pouvoir i { font-style: normal; font-size: 14px; color: var(--jaune); } .pouvoir p { font-size: 16px; line-height: 1.3; }
@media (max-height: 480px) and (orientation: landscape) { header img { aspect-ratio: 2.2; object-position: 50% 14%; } }
</style>
