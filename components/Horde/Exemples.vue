<template>
  <div class="exemples">
    <ol class="fil" aria-label="Les exemples"><li v-for="(q, i) in EXEMPLES" :key="q.titre"><button :aria-label="`${i + 1}. ${q.titre}`" :aria-current="i === n ? 'step' : undefined" :class="{ vu: vus.has(i) }" @click="va(i)" /></li></ol>
    <h3>{{ X.titre }}</h3>
    <button class="table" :class="{ attend: F.touche }" :aria-label="F.touche ? `${F.dit} Touche pour continuer.` : F.dit" @click="touche">
      <span v-for="l in F.lampes" :key="`h${l.x}${l.y}`" class="halo" :class="{ oui: l.oui }" :style="ou(l)" />
      <span v-for="i in 24" :key="i" class="case" :class="{ zone: F.zone?.includes(i - 1), rouge: F.rouge?.includes(i - 1), bleu: F.bleu?.includes(i - 1) }" />
      <span v-for="l in F.lampes" :key="`l${l.x}${l.y}`" class="lampe" :class="{ oui: l.oui }" :style="ou(l)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 1h6v2h-6zM6 5h12l-1 2h-10zM7 8h10l-2 10h-6zM8 20h8v3h-8z" /></svg></span>
      <span v-if="F.cache" class="cache" :style="ou(F.cache)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8l3-5h14l3 5v13H2zm8 2v4h4v-4z" /></svg></span>
      <span v-if="F.onde" :key="`o${pas}`" class="onde" :style="ou(F.onde)" />
      <span v-for="(p, id) in F.pions" :key="`${n}${id}`" class="pion" :class="{ eux: p.eux, actif: p.actif, mort: p.mort }" :style="ou(p)"><img :src="lien(`${p.eux ? 'ennemis' : 'heros'}/${p.de ?? id}-visage`)" alt=""><i v-if="p.signe" :class="p.signe[0]">{{ p.signe[1] }}</i></span>
      <span v-for="(f, i) in F.flotte" :key="`f${pas}${i}`" class="flotte" :class="f.c" :style="ou(f)">{{ f.t }}</span>
      <span v-if="F.doigt" class="doigt" :style="ou(F.doigt)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V4a2 2 0 014 0v6l5 1.500a2 2 0 011.500 2.300L18.500 20H10l-5-6a1.800 1.800 0 012.600-2.400z" /></svg></span>
      <span v-if="F.des" class="des"><b v-for="(d, i) in F.des" :key="`${pas}${i}`" :class="{ bien: d >= (F.il ?? 4) }">{{ d }}</b><em>{{ F.il ?? 4 }} ou plus : touché</em></span>
      <span v-if="F.butin" class="butin"><img v-for="b in F.butin" :key="b" :src="lien(`objets/${b}-mini`)" alt=""></span>
    </button>
    <div class="bas">
      <span v-if="F.carte" class="carte" :class="{ prise: F.carte === 2 }"><img :src="lien('armes/pelle-mini')" alt="">Pelle</span>
      <span v-if="F.actions !== undefined" class="actions" :aria-label="`${F.actions} actions`"><i v-for="i in 3" :key="i" :class="{ plein: i <= F.actions }" /><em>{{ F.actions }} action{{ F.actions > 1 ? 's' : '' }}</em></span>
      <span v-if="F.suie !== undefined" class="suie"><em>Suie {{ F.suie }}</em><span><i :style="{ width: `${F.suie * 5}%` }" /></span></span>
    </div>
    <p class="dit" aria-live="polite">{{ F.dit }}</p>
    <div class="nav"><button :disabled="!n" @click="va(n - 1)">Retour</button><button @click="va(n)">Revoir</button><button v-if="n < EXEMPLES.length - 1" class="fort" @click="va(n + 1)">Suivant</button><button v-else class="fort" @click="$emit('fini')">J'ai compris</button></div>
  </div>
</template>

<script setup lang="ts">
// Comment jouer, en exemples : un petit plateau de 6 cases sur 4, une phrase courte par image, et un geste à faire soi-même.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { EXEMPLES, image, type Ici } from '~/utils/horde/essai-mission/exemples';
const props = defineProps<{ lien: (p: string) => string }>(); defineEmits<{ fini: [] }>();
const n = ref(0), pas = ref(0), vus = ref(new Set<number>()), X = computed(() => EXEMPLES[n.value]), F = computed(() => image(X.value, pas.value)); let attente: ReturnType<typeof setTimeout> | undefined;
const ou = (p: Ici) => ({ left: `${(p.x + 0.5) * 100 / 6}%`, top: `${(p.y + 0.5) * 25}%` });
/** Chaque image reste le temps de la lire ; une image à toucher attend le joueur. */
function suite() { clearTimeout(attente); if (pas.value >= X.value.images.length - 1) { vus.value = new Set(vus.value).add(n.value); return; } if (!F.value.touche) attente = setTimeout(avance, 900 + F.value.dit.length * 38); }
function avance() { if (pas.value < X.value.images.length - 1) pas.value++; suite(); }
function va(i: number) { clearTimeout(attente); n.value = i; pas.value = 0; suite(); }
function touche() { if (pas.value >= X.value.images.length - 1) va(n.value); else avance(); }
/** Les portraits et les cartes se chargent d'avance : aucune image ne manque au milieu d'un exemple. */
onMounted(() => { suite(); for (const q of ['heros/odalie-visage', 'heros/fournaud-visage', 'heros/isaure-visage', 'heros/grimaud-visage', 'heros/aubeline-visage', 'heros/ambroise-visage', 'ennemis/mouche-visage', 'ennemis/escarbille-visage', 'armes/pelle-mini', 'objets/bocal-lueur-mini', 'objets/lame-feu-mini']) new Image().src = props.lien(q); }); onBeforeUnmount(() => clearTimeout(attente));
</script>

<style scoped>
.exemples { display: grid; gap: 12px; justify-items: center; } h3, p { margin: 0; } h3 { font-size: 24px; color: #ffcf6a; }
.fil { display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; } .fil button { width: 30px; height: 30px; padding: 0; border: 0; background: none; cursor: pointer; } .fil button::before { content: ''; display: block; width: 14px; height: 14px; margin: auto; border-radius: 50%; background: #35485a; } .fil .vu::before { background: #bc9053; } .fil [aria-current]::before { background: #ffcf6a; box-shadow: 0 0 0 4px #ffcf6a40; }
button:focus-visible { outline: 3px solid #56e3da; outline-offset: 2px; }
.table { position: relative; display: grid; grid-template-columns: repeat(6, 1fr); width: min(560px, 100%, 60vh); aspect-ratio: 3 / 2; padding: 0; overflow: hidden; border: 1px solid #55636f; border-radius: 8px; background: #141d25; color: inherit; font: inherit; cursor: pointer; }
.case { margin: 1px; border-radius: 3px; border: 1px solid #0a1016; background: #26323b; box-shadow: inset 0 1px #ffffff14; transition: background .3s; } .case:nth-of-type(3n) { background: #2b363d; } .case:nth-of-type(5n) { background: #222d36; } .case.zone { background: #2f6f6c; border-color: #56e3da80; } .case.rouge { background: #7c3a33; border-color: #ff7d6890; } .case.bleu { background: #2b558c; border-color: #6fb0ff70; }
.halo, .lampe, .cache, .pion, .flotte, .doigt, .onde { position: absolute; transform: translate(-50%, -50%); } .halo { width: 66%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(#ffb45a8c, #ffb45a30 45%, transparent 68%); opacity: 0; transition: opacity .6s; } .halo.oui { opacity: 1; }
.lampe svg, .cache svg { display: block; width: clamp(34px, 8vw, 54px); fill: #66727c; transition: fill .5s; } .lampe.oui svg { fill: #ffd27a; filter: drop-shadow(0 0 8px #ffb45a); } .cache svg { fill: #c08a4a; filter: drop-shadow(0 0 6px #ffcf6a90); }
.pion { width: 13.5%; aspect-ratio: 1; transition: left .7s ease-in-out, top .7s ease-in-out, opacity .5s, scale .5s; } .pion img { display: block; width: 100%; height: 100%; box-sizing: border-box; border: 3px solid #9b7b45; border-radius: 50%; object-fit: cover; background: #0d141b; } .pion.eux img { filter: brightness(1.7); background: #241a45; } .pion.actif img { border-color: #ffcf6a; box-shadow: 0 0 12px #ffcf6a80; } .pion.eux img { border-color: #7a5cf0; } .pion.mort { opacity: 0; scale: .4; }
.pion i { position: absolute; left: 50%; bottom: 92%; transform: translateX(-50%); min-width: 20px; padding: 0 6px; border-radius: 10px; background: #2a1f52; color: #fff; font: 700 15px/22px Saira, sans-serif; white-space: nowrap; } .pion i.mal { background: #a63a2a; } .pion i.ouie { background: #2563b0; }
.flotte { z-index: 3; padding: 1px 8px; border-radius: 10px; background: #0d141bd9; font: 700 17px Saira, sans-serif; white-space: nowrap; animation: monte 1s ease-out both; } .flotte.bien { color: #9fe8a8; } .flotte.mal { color: #ff9a86; } .flotte.or { color: #ffcf6a; } @keyframes monte { from { opacity: 0; margin-top: 14px; } to { opacity: 1; margin-top: -34px; } }
.onde { width: 100%; aspect-ratio: 1; border: 3px solid #6fb0ff; border-radius: 50%; animation: onde 1.2s ease-out both; } @keyframes onde { from { scale: .1; opacity: 1; } to { scale: 1; opacity: 0; } }
.doigt { z-index: 4; margin: 20px 0 0 10px; animation: tape 1s ease-in-out infinite; } .doigt svg { display: block; width: 38px; fill: #fff; stroke: #101923; stroke-width: 1.2; } @keyframes tape { 50% { translate: 0 9px; scale: .9; } }
.des { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); display: flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 8px; background: #0b1219e6; } .des b { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 7px; background: #5b6570; color: #10161c; font-size: 22px; animation: roule .5s ease-out; } .des b.bien { background: #ffcf6a; } .des em { font-style: normal; font-size: 15px; white-space: nowrap; } @keyframes roule { from { rotate: 200deg; scale: .3; } }
.butin { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); display: flex; gap: 8px; } .butin img { width: 66px; height: 66px; border: 2px solid #ffcf6a; border-radius: 6px; object-fit: cover; animation: roule .5s ease-out; }
.bas { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 8px 22px; min-height: 48px; } em { font-style: normal; } .carte { display: flex; align-items: center; gap: 8px; padding: 4px 14px 4px 4px; border: 2px solid #c8553a; border-radius: 6px; background: #1d1414; font-weight: 600; transition: translate .4s; } .carte img { width: 38px; height: 38px; object-fit: cover; border-radius: 4px; } .carte.prise { translate: 0 -8px; box-shadow: 0 0 0 3px #ffcf6a; }
.actions { display: flex; align-items: center; gap: 5px; } .actions i { width: 15px; height: 15px; border: 2px solid #ffcf6a; border-radius: 50%; transition: background .3s; } .actions i.plein { background: #ffcf6a; } .actions em { margin-left: 4px; } .suie { display: flex; align-items: center; gap: 8px; } .suie > span { width: 110px; height: 11px; border-radius: 6px; background: #2a2636; overflow: hidden; } .suie i { display: block; height: 100%; background: #9a7cff; transition: width .6s; }
.dit { display: grid; place-items: center; min-height: 54px; font-size: 20px; line-height: 1.3; text-align: center; text-wrap: balance; } .nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; } .nav button { min-height: 44px; padding: 5px 18px; border: 1px solid #bc9053; border-radius: 4px; background: #16222d; color: inherit; font: 600 17px Saira, sans-serif; cursor: pointer; } .nav button:disabled { opacity: .4; cursor: default; } .nav .fort { background: #ffcf6a; color: #1b1408; }
@media (prefers-reduced-motion: reduce) { .pion, .halo, .carte { transition: none; } .doigt, .flotte, .onde, .des b, .butin img { animation: none; } .flotte { margin-top: -34px; } .onde { opacity: .5; scale: 1; } }
</style>
