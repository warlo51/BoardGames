<template>
  <main class="essai">
    <canvas v-show="vue === 'avant'" ref="ta" /><canvas v-show="vue === 'apres'" ref="tb" />
    <header><h1>Essai 3D</h1><p>{{ vue === 'avant' ? 'Rendu actuel, celui qui est en ligne' : 'Nouveau rendu : Nadia, le Traînard et la rue' }}</p></header>
    <nav>
      <div class="bascule" role="group" aria-label="Version affichée"><button :aria-pressed="vue === 'avant'" @click="montrer('avant')">Avant</button><button :aria-pressed="vue === 'apres'" @click="montrer('apres')">Après</button></div>
      <div class="plans"><button @click="cadre('rue')">La rue</button><button @click="cadre('nadia')">Nadia</button><button @click="cadre('zombie')">Le Traînard</button><button :disabled="occupe" @click="action">Voir une attaque</button></div>
    </nav>
  </main>
</template>

<script setup lang="ts">
// Page d'essai du nouveau rendu : la même situation, avant et après. À supprimer une fois le choix fait, avec utils/horde/avant.
import * as R from '@/utils/horde/regles';
import type { Case, Etat, Fait } from '@/utils/horde/regles';
useHead({ title: 'Horde, essai 3D', meta: [{ name: 'robots', content: 'noindex' }, { name: 'theme-color', content: '#0b0d0f' }], link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Saira+Extra+Condensed:wght@600;700&family=Saira+Semi+Condensed:wght@400;600&display=swap' }] });
type Vue = 'avant' | 'apres';
const ta = ref<HTMLCanvasElement>(), tb = ref<HTMLCanvasElement>(), vue = ref<Vue>('apres'), occupe = ref(false);
const scenes: Partial<Record<Vue, any>> = {};
let plan = 'rue';

function situation(): Etat {
  const e = R.nouvellePartie([{ id: 'nadia', joueur: '' }, { id: 'nadia', joueur: '' }], 'nuit', 4);
  e.heros = [e.heros[0]]; Object.assign(e.heros[0], { x: 5, y: 4 });
  e.zombies = [[7, 4], [6, 3], [4, 2], [8, 3], [2, 3], [4, 6]].map(([x, y], i) => ({ ...e.zombies[0], id: i + 1, sorte: 'trainard', x, y }));
  e.lampes.forEach((l, i) => { l.reste = [3, 3, 0, 3, 0, 0][i]; }); e.annonce = R.BOUCHES.map(() => []);
  return e;
}
const PLANS: Record<string, [Case, number]> = { rue: [{ x: 5, y: 4 }, 13], nadia: [{ x: 5, y: 4 }, 5], zombie: [{ x: 6, y: 3 }, 5] };
function cadre(p: string) { plan = p; const [c, d] = PLANS[p]; scenes[vue.value]?.viser(c, d); }
async function montrer(v: Vue) {
  vue.value = v; await nextTick();
  if (!scenes[v]) {
    const m = v === 'avant' ? await import('@/utils/horde/avant/scene') : await import('@/utils/horde/scene');
    const s: any = m.creerScene((v === 'avant' ? ta : tb).value!, { tape: () => {}, son: () => {}, jet: () => {}, annonce: () => {} });
    scenes[v] = s; await s.pret; s.accorder(situation()); s.cadrer(PLANS.rue[0]);
  }
  if (import.meta.dev) Object.assign(window, { essai: { scenes, cadre, montrer, action, situation } });
  cadre(plan);
}
async function action() {
  occupe.value = true; const s = scenes[vue.value], e = situation();
  s.accorder(e); await s.viser({ x: 6, y: 4 }, 7);
  const apres = situation(); apres.zombies = apres.zombies.filter((b) => b.id !== 1); Object.assign(apres.heros[0], { x: 6, y: 4 }); 
  await s.jouer([{ t: 'marche', qui: 'nadia', chemin: [{ x: 6, y: 4 }] }, { t: 'mord', id: 1, qui: 'nadia', mal: 1 }, { t: 'coup', qui: 'nadia', cibles: [1], vers: { x: 7, y: 4 } }, { t: 'mort', id: 1 }] as unknown as Fait[], apres);
  setTimeout(() => { s.accorder(situation()); occupe.value = false; }, 2400);
}
onMounted(async () => { await document.fonts.load('600 40px "Saira Extra Condensed"').catch(() => {}); await montrer('apres'); });
onBeforeUnmount(() => { for (const s of Object.values(scenes)) s?.detruire(); });
</script>

<style scoped>
.essai { position: fixed; inset: 0; background: #0b0d0f; color: #ddd6c6; font-family: 'Saira Semi Condensed', sans-serif; overflow: hidden; }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; }
header { position: absolute; top: calc(env(safe-area-inset-top) + 14px); left: 16px; right: 16px; pointer-events: none; text-shadow: 0 1px 8px #000; }
h1 { font: 700 30px/1 'Saira Extra Condensed', sans-serif; } p { font-size: 15px; margin-top: 4px; }
nav { position: absolute; left: 12px; right: 12px; bottom: calc(env(safe-area-inset-bottom) + 14px); display: grid; gap: 10px; justify-items: center; }
.bascule, .plans { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
button { min-height: 44px; padding: 0 14px; border: 1px solid #ddd6c640; background: #0b0d0fd0; color: inherit; font: 600 15px 'Saira Semi Condensed', sans-serif; }
.bascule { gap: 0; } .bascule button { min-width: 116px; font-size: 18px; } .bascule button[aria-pressed='true'] { background: #d98a34; color: #14100a; border-color: #d98a34; }
button:focus-visible { outline: 2px solid #ddd6c6; outline-offset: 2px; } button:disabled { opacity: 0.5; }
</style>
