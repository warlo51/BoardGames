<template>
  <main class="biblio">
    <aside aria-label="Objets de la bibliothèque">
      <header><h1>Bibliothèque de décors</h1><p>{{ FICHES.length }} objets<template v-if="charges < FICHES.length">, {{ charges }} chargés</template></p>
        <button :aria-pressed="!choix" @click="tout">Vue d'ensemble</button><NuxtLink to="/horde/exemple">Voir un exemple de plateau</NuxtLink></header>
      <section v-for="f in FAMILLES" :key="f.nom">
        <h2>{{ f.nom }} <span>{{ f.objets.length }}</span></h2>
        <button v-for="o in f.objets" :key="o.id" :id="`o-${o.id}`" class="objet" :aria-pressed="choix?.id === o.id" @click="va(o.id)">{{ o.nom }}<i v-if="o.etat !== 'intact'">{{ o.etat }}</i></button>
      </section>
    </aside>
    <div class="vue">
      <canvas ref="toile" aria-label="Vue 3D des objets. Glisser pour se déplacer, molette pour zoomer, clic droit pour tourner." />
      <p v-if="erreur" class="attente" role="status">{{ erreur }}</p>
      <p v-else class="mesure"><b>{{ ips }}</b> images/s</p>
      <article v-if="choix" class="fiche">
        <h2>{{ choix.nom }}</h2><p>{{ choix.texte }}</p><p class="detail">{{ choix.famille }} · {{ choix.cases.replace('x', '×') }} {{ choix.cases === '1 x 1' ? 'case' : 'cases' }} · {{ choix.etat }}</p>
        <div><button @click="suite(-1)">Précédent</button><button @click="suite(1)">Suivant</button></div>
      </article>
      <p v-else-if="!erreur" class="aide">Clique sur un objet pour le voir de près. Molette pour zoomer, clic droit pour tourner.</p>
    </div>
  </main>
</template>

<script setup lang="ts">
import { FAMILLES, FICHES, type Fiche } from '~/utils/horde/bibliotheque';
useHead({ title: 'Horde, bibliothèque de décors', meta: [{ name: 'robots', content: 'noindex' }] });
type Biblio = Awaited<ReturnType<typeof import('~/utils/horde/bibliotheque').creerBibliotheque>>;
const toile = ref<HTMLCanvasElement>(), erreur = ref(''), ips = ref(0), charges = ref(0), choix = ref<Fiche>(); const ordre = FAMILLES.flatMap((f) => f.objets);
let q: Biblio | undefined, minuterie: ReturnType<typeof setInterval> | undefined, parti = false;
const va = (id: string) => { choix.value = FICHES.find((f) => f.id === id); q?.va(id); document.getElementById(`o-${id}`)?.scrollIntoView({ block: 'nearest' }); };
const tout = () => { choix.value = undefined; q?.tout(); };
const suite = (n: number) => va(ordre[(ordre.findIndex((f) => f.id === choix.value!.id) + n + ordre.length) % ordre.length].id);
onMounted(async () => {
  try {
    const { creerBibliotheque } = await import('~/utils/horde/bibliotheque'); const cree = await creerBibliotheque(toile.value!, va, (n) => { charges.value = n; });
    if (parti) return cree.detruire();
    q = cree; minuterie = setInterval(() => { ips.value = q!.mesure.ips; }, 500);
  } catch (e) { console.error(e); erreur.value = 'La 3D ne démarre pas sur cet appareil. Recharge la page, ou essaie un autre navigateur.'; }
});
onBeforeUnmount(() => { parti = true; clearInterval(minuterie); q?.detruire(); });
</script>

<style scoped>
.biblio { position: fixed; inset: 0; display: grid; grid-template-columns: 290px 1fr; background: #0a1420; color: #f2e8d5; font: 16px/1.4 Saira, system-ui, sans-serif; }
aside { overflow-y: auto; padding: 16px 12px; background: #101923; border-right: 1px solid #bc905366; }
h1 { margin: 0; font-size: 20px; } header p { margin: 2px 0 12px; color: #c9bfa9; font-size: 14px; }
aside h2 { margin: 20px 0 6px; font-size: 14px; color: #ffbc37; display: flex; justify-content: space-between; } aside h2 span { color: #c9bfa9; font-weight: 400; }
button { min-height: 40px; padding: 0 14px; border: 1px solid #bc9053; border-radius: 4px; background: none; color: inherit; font: 600 15px Saira, system-ui, sans-serif; cursor: pointer; }
header button { width: 100%; } header a { display: block; margin-top: 10px; color: #ffbc37; font-size: 15px; }
.objet { display: flex; justify-content: space-between; align-items: center; gap: 8px; width: 100%; min-height: 34px; padding: 4px 10px; border: 0; font-weight: 400; text-align: left; }
.objet i { font-style: normal; font-size: 12px; color: #c9bfa9; } button:hover { background: #ffffff14; }
button[aria-pressed='true'] { background: #ffbc37; color: #101923; } button[aria-pressed='true'] i { color: #101923; }
button:focus-visible { outline: 3px solid #56e3da; outline-offset: -1px; }
.vue { position: relative; min-width: 0; min-height: 0; overflow: hidden; } canvas { display: block; width: 100%; height: 100%; touch-action: none; }
.attente { position: absolute; inset: 0; margin: 0; display: grid; place-content: center; padding: 24px; text-align: center; }
.mesure { position: absolute; top: 12px; left: 12px; margin: 0; padding: 6px 12px; background: #101923e6; border: 1px solid #bc9053; border-radius: 4px; }
.aide { position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); margin: 0; padding: 8px 14px; background: #101923e6; border-radius: 4px; white-space: nowrap; font-size: 14px; }
.fiche { position: absolute; left: 16px; bottom: 16px; width: min(440px, calc(100% - 32px)); box-sizing: border-box; padding: 14px 16px; background: #101923f0; border: 1px solid #bc9053; border-radius: 6px; }
.fiche h2 { margin: 0 0 4px; font-size: 19px; } .fiche p { margin: 0 0 8px; } .detail { color: #c9bfa9; font-size: 14px; } .fiche div { display: flex; gap: 8px; }
@media (max-width: 760px) { .biblio { grid-template: 1fr 38vh / 1fr; } aside { order: 2; border: 0; } .aide { white-space: normal; width: 80%; text-align: center; } }
</style>
