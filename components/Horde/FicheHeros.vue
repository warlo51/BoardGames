<template>
  <dialog ref="boite" class="fiche-heros" aria-labelledby="nom-fiche" @close="$emit('ferme')" @click.self="boite?.close()">
    <div class="cadre">
      <header><button aria-label="Héros précédent" @click="$emit('va', voisin(-1))">‹</button><h2 id="nom-fiche">{{ f.nom }}<small>{{ titre }}</small></h2><button aria-label="Héros suivant" @click="$emit('va', voisin(1))">›</button><button class="ferme" @click="boite?.close()">Fermer</button></header>
      <div ref="corps" class="corps">
        <div class="gauche"><img :key="id" :src="lien(`heros/${id}`)" :alt="f.nom">
          <dl><div><dt>Cœurs</dt><dd>{{ f.pv }}</dd></div><div><dt>Pas par action</dt><dd>{{ f.pas }}</dd></div><div><dt>Places de sac</dt><dd>{{ f.sac }}</dd></div><div><dt>Portée</dt><dd>{{ f.por }}</dd></div></dl></div>
        <div class="droite">
          <p class="role"><b>{{ ROLES[f.role] }}</b><span>{{ f.role }}</span><span>Prise en main {{ p.prise.toLowerCase() }}</span></p>
          <p>{{ p.resume }}</p>
          <section class="pour"><h3>Pour toi si tu aimes</h3><ul><li v-for="a in p.aime" :key="a">{{ a }}</li></ul></section>
          <section><h3>Son pouvoir : {{ f.pouvoir }}</h3><p>{{ f.effet }}</p></section>
          <section class="faible"><h3>Sa faiblesse</h3><p>{{ f.faiblesse }}</p></section>
          <section><h3>Conseil pour débuter</h3><p>{{ p.conseil }}</p></section>
          <section><h3>Son arme de départ</h3><div class="objet"><img :src="lien(`${imageDe(depart)}-mini`)" alt=""><p><b>{{ nomDe(depart) }}</b><br>{{ des }} dé{{ des > 1 ? 's' : '' }}, touche à {{ seuil }} ou plus, {{ Math.floor(f.deg / des) }} dégâts par dé réussi, portée {{ f.por }}, bruit {{ f.bruit }}.</p></div></section>
          <section><h3>Ses deux voies <small>Une seule à choisir, au niveau 2</small></h3><div class="voies"><article v-for="v in VOIES[id]" :key="v.id"><h4>{{ v.nom }}<small>{{ ROLES[v.role] }}</small></h4><p v-for="(d, i) in v.dons" :key="i"><b>Niveau {{ i + 2 }}, {{ d[0] }}.</b> {{ d[1] }}</p></article></div></section>
          <section><h3>Son équipement à trouver <small>Réservé à {{ f.nom }}</small></h3><div v-for="o in autres" :key="o" class="objet"><img :src="lien(`${imageDe(o)}-mini`)" alt=""><p><b>{{ nomDe(o) }}</b><br>{{ PERSOS[o].effets[0] }}</p></div></section>
        </div>
      </div>
      <footer><p v-if="note">{{ note }}</p><button class="fort" :disabled="!pris && !permis" @click="$emit('choisit', id)">{{ pris ? `Ne plus prendre ${f.nom}` : `Choisir ${f.nom}` }}</button></footer>
    </div>
  </dialog>
</template>

<script setup lang="ts">
// La fiche complète d'un héros, pour choisir avant de jouer : en solo comme dans le salon en ligne.
import { computed, onMounted, ref, watch } from 'vue';
import { HEROS as GENS, lien } from '~/utils/horde/eteints';
import { imageDe, nomDe, PERSOS } from '~/utils/horde/essai-mission/equipement';
import { PROFILS_JOUEUR, ROLES } from '~/utils/horde/essai-mission/profils';
import { HEROS, PROFILS } from '~/utils/horde/essai-mission/regles';
import { VOIES } from '~/utils/horde/essai-mission/voies';
const props = defineProps<{ id: string; pris: boolean; permis: boolean; note?: string }>(); defineEmits<{ ferme: []; va: [id: string]; choisit: [id: string] }>();
const boite = ref<HTMLDialogElement>(), corps = ref<HTMLElement>(), ids = Object.keys(HEROS), f = computed(() => HEROS[props.id]), p = computed(() => PROFILS_JOUEUR[props.id]), titre = computed(() => GENS.find((g) => g.id === props.id)?.titre), voisin = (n: number) => ids[(ids.indexOf(props.id) + n + ids.length) % ids.length];
const siens = computed(() => Object.keys(PERSOS).filter((k) => PERSOS[k].heros === props.id)), depart = computed(() => siens.value.find((k) => PERSOS[k].genre === 'depart')!), autres = computed(() => siens.value.filter((k) => k !== depart.value)), des = computed(() => PROFILS[depart.value][0]), seuil = computed(() => PROFILS[depart.value][1]);
onMounted(() => boite.value?.showModal()); watch(() => props.id, () => corps.value?.scrollTo(0, 0));
</script>

<style scoped>
.fiche-heros { box-sizing: border-box; width: min(960px, 96vw); max-width: none; height: min(800px, 94dvh); max-height: none; margin: auto; padding: 0; overflow: hidden; border: 2px solid #bc9053; border-radius: 8px; background: #101923; color: #f2e8d5; font: 16px/1.4 Saira, system-ui, sans-serif; } .fiche-heros::backdrop { background: #060913cc; }
.cadre { height: 100%; display: flex; flex-direction: column; } p, h2, h3, h4, ul, dl, dd { margin: 0; padding: 0; }
button { min-height: 44px; min-width: 44px; padding: 6px 14px; border: 1px solid #bc9053; border-radius: 4px; background: #16222d; color: inherit; font: 600 16px/1.2 Saira, system-ui, sans-serif; cursor: pointer; } button:hover:not(:disabled) { background: #24364a; } button:disabled { opacity: .5; cursor: default; } button:focus-visible { outline: 3px solid #56e3da; outline-offset: 2px; } .fort { background: #ffbc37; border-color: #ffbc37; color: #101923; } .fort:hover:not(:disabled) { background: #ffd06d; }
header { flex: none; display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid #37444e; } .ferme { margin-left: auto; } h2 { font-size: 28px; line-height: 1.05; color: #ffcf6a; } h2 small { display: block; margin-top: 3px; font-size: 14px; font-weight: 400; color: #d8c8a8; } h3 { margin-bottom: 4px; font-size: 18px; color: #ffcf6a; } h3 small, h4 small { margin-left: 8px; font-size: 14px; font-weight: 400; color: #d8c8a8; }
.corps { flex: 1; min-height: 0; overflow: auto; display: grid; grid-template-columns: 300px minmax(0, 1fr); align-items: start; gap: 22px; padding: 16px; } .gauche { position: sticky; top: 0; display: grid; gap: 10px; } .gauche > img { width: 100%; max-height: 420px; object-fit: cover; object-position: 50% 8%; border-radius: 6px; } .droite { display: grid; gap: 16px; }
dl { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } dl div { padding: 6px 10px; border-radius: 4px; background: #1b2a35; } dt { font-size: 13px; color: #d8c8a8; } dd { font-size: 22px; font-weight: 700; line-height: 1.1; }
.role { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 16px; color: #d8c8a8; } .role b { font-size: 20px; color: #f2e8d5; } .pour { padding: 12px 14px; border-radius: 6px; background: #15403d; } .pour ul { padding-left: 20px; list-style: disc; } .faible p { color: #ffb29c; }
.objet { display: flex; align-items: center; gap: 12px; margin-top: 6px; } .objet img { flex: none; width: 56px; height: 56px; object-fit: contain; } .voies { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px; } article { display: grid; align-content: start; gap: 6px; padding: 10px 12px; border: 1px solid #3f4e5a; border-radius: 6px; font-size: 14px; } h4 { font-size: 17px; }
footer { flex: none; display: flex; justify-content: flex-end; align-items: center; gap: 14px; padding: 12px 16px; border-top: 1px solid #37444e; } footer p { flex: 1; font-size: 14px; color: #d8c8a8; }
@media (max-width: 720px) { .corps { grid-template-columns: minmax(0, 1fr); } .gauche { position: static; } .gauche > img { height: 230px; } dl { grid-template-columns: repeat(4, minmax(0, 1fr)); } dl div { padding: 6px; } dt { font-size: 12px; line-height: 1.15; min-height: 28px; } header { padding: 10px; gap: 8px; } h2 { font-size: 23px; } }
</style>
