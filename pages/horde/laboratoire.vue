<template>
  <main class="labo">
    <section class="rendu"><canvas ref="toile" aria-label="Le plateau en trois dimensions" /><div ref="calque" hidden />
      <p v-if="etat" class="attente" role="status">{{ etat }}</p>
      <template v-else><span v-if="mode !== 'B'" class="badge">Avant</span><span v-if="mode !== 'A'" class="badge droite">Après</span>
        <div v-if="mode === 'AB'" class="separe" :style="{ left: coupe + '%' }" @pointerdown="glisse" @pointermove="glisse"><i>‹ ›</i></div></template>
    </section>
    <aside>
      <header><h1>Avant et après</h1><NuxtLink to="/horde">Retour au jeu</NuxtLink></header>
      <fieldset :disabled="!!etat || !!suite">
        <label>Mission<select v-model.number="mission" @change="monte()"><option v-for="m in MISSIONS" :key="m.id" :value="m.id">{{ m.id }}. {{ m.titre }}</option></select></label>
        <label>Suie<select v-model.number="suie" @change="peuple"><option :value="0">aucune</option><option :value="5">25 %</option><option :value="10">50 %</option><option :value="15">75 %</option><option :value="20">100 %</option></select></label>
        <label>Qualité<select v-model="profil" @change="regle"><option v-for="(p, id) in PROFILS" :key="id" :value="id">{{ p.nom }}</option></select></label>
        <label>Grande vague<input v-model="foule" type="checkbox" @change="peuple"></label>
        <nav aria-label="Vue"><button v-for="m in (['A', 'AB', 'B'] as const)" :key="m" :aria-pressed="mode === m" @click="mode = m">{{ { A: 'Avant', AB: 'Les deux', B: 'Après' }[m] }}</button></nav>
        <label v-if="mode === 'AB'">Séparation<input v-model.number="coupe" type="range" min="0" max="100"></label>
        <nav aria-label="Cadrage"><button @click="cadre(0.45)">Près</button><button @click="cadre(0.92)">Plateau</button></nav>
      </fieldset>
      <p class="ips"><b>{{ ips || '…' }}</b> images par seconde, {{ courant?.largeur }} × {{ courant?.hauteur }}, {{ courant?.appels }} appels, {{ Math.round((courant?.triangles ?? 0) / 1000) }} k triangles</p>
      <template v-if="suite"><progress max="100" :value="avance" /><p role="status">{{ suite }}</p><button @click="arret = true">Arrêter</button></template>
      <template v-else><button class="fort" :disabled="!!etat" @click="mesure('une')">Mesurer cette mission<small>une vingtaine de secondes</small></button><button :disabled="!!etat" @click="mesure('tout')">Mesurer les huit missions<small>petite et grande vague, environ cinq minutes</small></button></template>
      <p v-if="info" role="status">{{ info }}</p>
      <table v-if="lignes.length"><thead><tr><th>Essai</th><th>Images/s</th><th>95 % sous</th></tr></thead><tbody><tr v-for="(l, i) in lignes" :key="i"><td>{{ l.nom }}</td><td>{{ Math.round(l.r.ips) }}</td><td>{{ l.r.p95.toFixed(1) }} ms</td></tr></tbody></table>
      <button v-if="lignes.length && !suite" @click="exporte">Enregistrer les mesures</button>
    </aside>
  </main>
</template>

<script setup lang="ts">
// Laboratoire graphique : l'image d'avant (A) et la nouvelle (B) sur les huit missions, et les mesures de l'appareil.
import { PROFILS, type Profil } from '~/utils/horde/graphismes';
import { duel, resume, revue, type Essai, type Resume } from '~/utils/horde/labo';
import { depart, nouvelleCampagne } from '~/utils/horde/essai-mission/campagne';
import { MISSIONS } from '~/utils/horde/essai-mission/missions';
import { charge, H, installe, L, libre, NIVEAU, X, Z, type Etat } from '~/utils/horde/essai-mission/regles';
import type { creerScene, Labo, Trame } from '~/utils/horde/essai-mission/scene';
useHead({ title: 'Les Éteints, avant et après', meta: [{ name: 'robots', content: 'noindex' }] });
const toile = ref<HTMLCanvasElement>(), calque = ref<HTMLElement>(), etat = ref('Préparation du plateau…'), mission = ref(1), suie = ref(0), profil = ref<Profil>('beau'), foule = ref(false), mode = ref<Labo['mode']>('AB'), coupe = ref(50), ips = ref(0), courant = shallowRef<Trame>(), suite = ref(''), avance = ref(0), info = ref(''), arret = ref(false);
interface Ligne { nom: string; mission: number; vague: string; essai: Essai; r: Resume; appels: number; triangles: number; textures: number; largeur: number; hauteur: number }
const lignes = ref<Ligne[]>([]); let S: Awaited<ReturnType<typeof creerScene>> | undefined, parti = false, tour = 0, E: Etat, n = 0, depuis = 0, prend: ((t: Trame) => void) | null = null;
const labo: Labo = { mode: 'AB', separation: 0.5, verrou: false, trame(t) { n++; if (t.temps - depuis > 700) { ips.value = depuis ? Math.round(n * 1000 / (t.temps - depuis)) : 0; n = 0; depuis = t.temps; courant.value = t; } prend?.(t); } };
watch([mode, coupe], () => { labo.mode = mode.value; labo.separation = coupe.value / 100; });
const regle = () => S?.regle(PROFILS[profil.value].r);
function cadre(zoom: number) { const h = E.heros; S?.cadrage(h.reduce((s, q) => s + X(q.c) + 0.5, 0) / h.length, h.reduce((s, q) => s + Z(q.c) + 0.5, 0) / h.length - 1, zoom); }
function peuple() {
  E = depart(nouvelleCampagne(['odalie', 'fournaud', 'isaure', 'grimaud'], 'nuit'), mission.value, 53); installe(E); E.suie = suie.value; E.lampes = E.lampes.map((l, i) => l || i % 2 === 0);
  if (foule.value) { const o = E.heros[0].c, types = E.ennemis.length ? E.ennemis.slice() : []; if (types.length) for (const [i, c] of Array.from({ length: L * H }, (_, k) => k).filter((k) => !NIVEAU[k] && libre(E, k)).sort((a, b) => Math.hypot(X(a) - X(o), Z(a) - Z(o)) - Math.hypot(X(b) - X(o), Z(b) - Z(o))).slice(0, 20).entries()) E.ennemis.push({ ...types[i % types.length], c, n: 1000 + i }); }
  E.explore = '1'.repeat(L * H); S?.vide(); S?.devoile(E); S?.synchro(E, null);
}
async function monte() {
  const moi = ++tour; etat.value = 'Préparation du plateau…'; S?.detruire(); S = undefined;
  try {
    charge(MISSIONS[mission.value - 1].plateau); const m = await import('~/utils/horde/essai-mission/scene'), s = await m.creerScene(toile.value!, calque.value!, (k, sur) => { etat.value = `Chargement du plateau… ${Math.round(100 * k / sur)} %`; }, { labo });
    if (parti || moi !== tour) { s.detruire(); return false; } S = s; regle(); peuple(); cadre(0.92); etat.value = ''; return true;
  } catch (e) { console.error(e); etat.value = 'La 3D ne démarre pas sur cet appareil.'; return false; }
}
function glisse(e: PointerEvent) { const t = e.currentTarget as HTMLElement; if (e.type === 'pointerdown') t.setPointerCapture(e.pointerId); if (!t.hasPointerCapture(e.pointerId)) return; const z = t.parentElement!.getBoundingClientRect(); coupe.value = Math.round(Math.max(0, Math.min(100, (e.clientX - z.left) * 100 / z.width))); }
/** Une série : un temps de chauffe, puis deux secondes d'images. */
const serie = () => new Promise<{ ms: number[]; t: Trame }>((ok, non) => { let debut = 0, avant = 0, t0: Trame; const ms: number[] = []; prend = (t) => { if (arret.value || document.hidden) { prend = null; non(new Error(arret.value ? 'Mesure arrêtée.' : 'Mesure arrêtée : la page est passée en arrière-plan.')); return; } debut ||= t.temps; if (t.temps - debut < 700) return; if (avant) ms.push(t.temps - avant); avant = t.temps; if (!t0 || t.appels > t0.appels) t0 = t; if (t.temps - debut > 2700 && ms.length > 1) { prend = null; ok({ ms, t: t0 }); } }; });
async function mesure(quoi: 'une' | 'tout') {
  const garde = { m: mission.value, f: foule.value, p: profil.value, v: mode.value }; lignes.value = []; info.value = ''; arret.value = false; suite.value = 'Mesure…'; avance.value = 0;
  try {
    const plan = quoi === 'une' ? [{ m: garde.m, f: garde.f, essais: [...duel(garde.p), ...revue()] }] : MISSIONS.flatMap((q) => [false, true].map((f) => ({ m: q.id, f, essais: duel(garde.p) }))), total = plan.reduce((s, p) => s + p.essais.length, 0); let fait = 0;
    for (const p of plan) {
      if (mission.value !== p.m) { mission.value = p.m; foule.value = p.f; if (!await monte()) throw new Error('La mesure s’est arrêtée au chargement.'); } else if (foule.value !== p.f) { foule.value = p.f; peuple(); } cadre(0.92); S!.verrouille(true); labo.verrou = true;
      const series = new Map<string, { essai: Essai; ms: number[]; t: Trame }>();
      for (const e of p.essais) { suite.value = `Mission ${p.m}, ${p.f ? 'grande' : 'petite'} vague : ${e.cote === 'A' ? 'avant' : 'après'}, ${PROFILS[e.profil].nom}`; if (profil.value !== e.profil) { profil.value = e.profil; regle(); } labo.mode = e.cote; const r = await serie(), cle = e.cote + e.profil, q = series.get(cle); if (q) q.ms.push(...r.ms); else series.set(cle, { essai: e, ...r }); avance.value = 100 * ++fait / total; }
      for (const q of series.values()) lignes.value.push({ nom: `${p.m}${p.f ? ', grande vague' : ''}, ${q.essai.cote === 'A' ? 'avant' : 'après'}, ${PROFILS[q.essai.profil].nom}`, mission: p.m, vague: p.f ? 'grande' : 'petite', essai: q.essai, r: resume(q.ms), appels: q.t.appels, triangles: q.t.triangles, textures: q.t.textures, largeur: q.t.largeur, hauteur: q.t.hauteur });
    }
  } catch (e) { info.value = (e as Error).message; }
  prend = null; labo.verrou = false; S?.verrouille(false); labo.mode = mode.value = garde.v; profil.value = garde.p; foule.value = garde.f; if (mission.value !== garde.m) { mission.value = garde.m; suite.value = ''; await monte(); } else { regle(); peuple(); } suite.value = '';
}
function exporte() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ version: 66, date: new Date().toISOString(), appareil: S?.appareil, mesures: lignes.value }, null, 2)], { type: 'application/json' })); a.download = 'horde-mesures.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
onMounted(async () => { await monte(); if (location.hash === '#test') (window as any).labo = { get S() { return S; }, lignes, get E() { return E; } }; }); onBeforeUnmount(() => { parti = true; arret.value = true; S?.detruire(); });
</script>

<style scoped>
.labo { position: fixed; inset: 0; z-index: 10; display: grid; grid-template-columns: 1fr 330px; background: #0c151e; color: #f2e8d5; font: 16px/1.4 Saira, system-ui, sans-serif; } .rendu { position: relative; min-width: 0; min-height: 0; overflow: hidden; } canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; } .attente { position: absolute; inset: 0; margin: 0; display: grid; place-items: center; background: #0c151e; color: #ffcf6a; }
.badge { position: absolute; top: 14px; left: 14px; padding: 4px 12px; border-radius: 4px; background: #0c151ee0; color: #ffcf6a; font-weight: 700; pointer-events: none; } .badge.droite { left: auto; right: 14px; color: #7fe9e0; } .separe { position: absolute; top: 0; bottom: 0; width: 2px; background: #f2e8d5; cursor: ew-resize; touch-action: none; } .separe::before { content: ''; position: absolute; inset: 0 -20px; } .separe i { position: absolute; top: 50%; left: 1px; width: 44px; height: 44px; transform: translate(-50%, -50%); display: grid; place-items: center; border-radius: 50%; background: #f2e8d5; color: #16222d; font-style: normal; font-weight: 700; font-size: 22px; }
aside { display: grid; align-content: start; gap: 12px; padding: 16px; overflow: auto; background: #101923; border-left: 1px solid #bc9053; } header { display: flex; justify-content: space-between; align-items: center; gap: 10px; } h1 { margin: 0; font-size: 24px; color: #ffcf6a; } a { color: #7fe9e0; } p { margin: 0; } fieldset { display: grid; gap: 9px; margin: 0; padding: 0; border: 0; min-width: 0; } label { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 40px; } label select { max-width: 200px; } input[type='checkbox'] { width: 22px; height: 22px; accent-color: #56e3da; } input[type='range'] { flex: 1; accent-color: #56e3da; }
nav { display: flex; gap: 6px; } nav button { flex: 1; } button, select { min-height: 42px; padding: 7px 12px; border: 1px solid #55636f; border-radius: 5px; background: #16222d; color: inherit; font: inherit; cursor: pointer; } button small { display: block; color: #cfd6da; font-size: 14px; } button[aria-pressed='true'], .fort { background: #1d5552; border-color: #56e3da; } button:disabled { opacity: 0.5; } button:focus-visible, select:focus-visible, input:focus-visible { outline: 3px solid #56e3da; } .ips { color: #cfd6da; font-variant-numeric: tabular-nums; } .ips b { color: #ffcf6a; } progress { width: 100%; accent-color: #56e3da; } table { width: 100%; border-collapse: collapse; font-size: 15px; font-variant-numeric: tabular-nums; } th { text-align: left; color: #ffcf6a; } td, th { padding: 4px 6px 4px 0; border-bottom: 1px solid #2c3a46; }
@media (max-width: 760px) { .labo { grid-template-columns: 1fr; grid-template-rows: 52dvh 1fr; } aside { border-left: 0; border-top: 1px solid #bc9053; } }
</style>
