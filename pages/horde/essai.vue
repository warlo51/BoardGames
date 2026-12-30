<template>
  <main class="essai">
    <canvas v-show="vue === 'avant'" ref="ta" /><canvas v-show="vue === 'apres'" ref="tb" />
    <header><h1>{{ plan === 'portrait' ? NOMS[rang][1] : 'Essai 3D' }}</h1><p>{{ vue === 'avant' ? 'Rendu actuel, celui qui est en ligne' : 'Nouveau rendu, d’après tes planches et tes textures' }}</p></header>
    <nav>
      <div class="bascule" role="group" aria-label="Version affichée"><button :aria-pressed="vue === 'avant'" @click="montrer('avant')">Avant</button><button :aria-pressed="vue === 'apres'" @click="montrer('apres')">Après</button></div>
      <div class="plans"><button @click="voir(-1)" aria-label="Personnage précédent">‹</button><button @click="cadre('tous')">Les douze</button><button @click="voir(1)" aria-label="Personnage suivant">›</button><button @click="cadre('rue')">La rue</button></div>
      <div class="plans"><button v-for="(a, k) in ACTIONS" :key="k" :disabled="occupe" @click="action(a)">{{ a.nom }}</button></div>
    </nav>
  </main>
</template>

<script setup lang="ts">
// Page d'essai du nouveau rendu : la même situation, avant et après. À supprimer une fois le choix fait, avec utils/horde/avant.
import * as R from '@/utils/horde/regles';
import type { Etat, HerosId, Sorte } from '@/utils/horde/regles';
useHead({ title: 'Horde, essai 3D', meta: [{ name: 'robots', content: 'noindex' }, { name: 'theme-color', content: '#0b0d0f' }], link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Saira+Extra+Condensed:wght@600;700&family=Saira+Semi+Condensed:wght@400;600&display=swap' }] });
type Vue = 'avant' | 'apres';
const ta = ref<HTMLCanvasElement>(), tb = ref<HTMLCanvasElement>(), vue = ref<Vue>('apres'), occupe = ref(false), plan = ref('tous'), rang = ref(0);
const scenes: Partial<Record<Vue, any>> = {};
const EQUIPE: HerosId[] = ['nadia', 'marcel', 'ines', 'tiago', 'soline', 'anselme'], MEUTE: Sorte[] = ['trainard', 'cavaleur', 'vigile', 'souffleur', 'murmure', 'passeur'];
const NOMS = [...EQUIPE.map((k) => [k, R.HEROS[k].nom]), ...MEUTE.map((k) => [k, R.ZOMBIES[k].nom])];

function situation(): Etat {
  const e = R.nouvellePartie(EQUIPE.map((id) => ({ id, joueur: '' })), 'nuit', 4), z = e.zombies[0];
  e.heros.forEach((h, i) => Object.assign(h, { x: 4 + i, y: 7 }));
  e.zombies = MEUTE.map((sorte, i) => ({ ...z, id: i + 1, sorte, x: 4 + i, y: 4, sonne: false }));
  e.lampes.forEach((l) => { l.reste = 3; }); e.annonce = R.BOUCHES.map(() => []);
  return e;
}
const poser = () => { const s = scenes[vue.value], a = s?.interne?.pionsH; if (!a) return; for (const p of [...a.values(), ...s.interne.pionsB.values()]) p.g.rotation.y = 0.2; }; // tout le monde face à nous
function cadre(p: string) {
  plan.value = p; const s = scenes[vue.value]; if (!s) return; s.accorder(situation()); poser();
  if (p !== 'portrait') return void s.viser({ x: 6.5, y: p === 'rue' ? 5 : 5.6 }, (p === 'rue' ? 17 : 9.5) * (innerWidth < innerHeight ? 1.5 : 1));
  const i = rang.value, ou = { x: 4 + (i % 6), y: i < 6 ? 7 : 4 }; void s.viser(ou, 5.2);
}
function voir(d: number) { rang.value = plan.value === 'portrait' ? (rang.value + d + 12) % 12 : d > 0 ? 0 : 11; cadre('portrait'); }
async function montrer(v: Vue) {
  vue.value = v; await nextTick();
  if (!scenes[v]) {
    const m = v === 'avant' ? await import('@/utils/horde/avant/scene') : await import('@/utils/horde/scene');
    const s: any = m.creerScene((v === 'avant' ? ta : tb).value!, { tape: () => {}, son: () => {}, jet: () => {}, annonce: () => {} });
    scenes[v] = s; await s.pret; s.accorder(situation()); s.cadrer({ x: 6.5, y: 5.5 });
  }
  if (import.meta.dev) Object.assign(window, { essai: { scenes, cadre, montrer, action, situation, ACTIONS, rang, voir } });
  cadre(plan.value);
}
// Chaque démonstration joue de vrais évènements du jeu ; les personnages reprennent ensuite leur place.
const p = (i: number, y: number) => ({ x: 4 + i, y });
const ACTIONS = {
  attaque: { nom: 'Attaque', ou: p(0, 5), faits: [{ t: 'marche', qui: 'nadia', chemin: [p(0, 6), p(0, 5)] }, { t: 'mord', id: 1, qui: 'nadia', mal: 1 }, { t: 'coup', qui: 'nadia', cibles: [1], vers: p(0, 4) }, { t: 'mort', id: 1 }] },
  tir: { nom: 'Boule d’acier', ou: p(1.5, 5.5), faits: [{ t: 'tir', qui: 'marcel', cibles: [2], vers: p(1, 4) }, { t: 'mort', id: 2 }, { t: 'marche', qui: 'ines', chemin: [p(2, 6), p(2, 5)] }, { t: 'coup', qui: 'ines', cibles: [3], vers: p(2, 4) }, { t: 'sonne', id: 3 }] },
  magie: { nom: 'Magie', ou: p(3.5, 5.5), faits: [{ t: 'magie', qui: 'soline', nom: '', vers: p(4, 4), sombre: false }, { t: 'mort', id: 5 }, { t: 'magie', qui: 'anselme', nom: '', vers: p(5, 4), sombre: true }, { t: 'mort', id: 6 }] },
  zombies: { nom: 'Pouvoirs zombies', ou: p(3.5, 5.3), faits: [{ t: 'magie', id: 5, nom: '', vers: p(4, 7), sombre: false }, { t: 'souffle', id: 4, lampe: 1 }, { t: 'saut', id: 6, vers: p(5, 6) }, { t: 'mord', id: 6, qui: 'anselme', mal: 1 }] },
  boum: { nom: 'Explosion', ou: p(3, 5), faits: [{ t: 'boum', vers: p(3, 4) }, { t: 'mort', id: 3 }, { t: 'mort', id: 4 }, { t: 'mort', id: 5 }] },
} as const;
async function action(a: { ou: { x: number; y: number }; faits: readonly unknown[] }) {
  occupe.value = true; const s = scenes[vue.value], e = situation(), morts = a.faits.filter((f: any) => f.t === 'mort').map((f: any) => f.id);
  s.accorder(e); poser(); await s.viser(a.ou, innerWidth < innerHeight ? 10 : 8); const apres = situation(); apres.zombies = apres.zombies.filter((b) => !morts.includes(b.id));
  for (const f of a.faits as any[]) { if (f.t === 'marche') Object.assign(apres.heros.find((h) => h.id === f.qui)!, f.chemin.at(-1)); if (f.t === 'saut') Object.assign(apres.zombies.find((b) => b.id === f.id)!, f.vers); if (f.t === 'souffle') apres.lampes[f.lampe].reste = 0; }
  await s.jouer(a.faits, apres); setTimeout(() => { s.accorder(situation()); poser(); occupe.value = false; }, 1800);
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
