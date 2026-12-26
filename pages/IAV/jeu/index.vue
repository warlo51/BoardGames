<template>
  <main class="iav">
    <div class="carnet">
      <div class="haut"><NuxtLink class="back" to="/">Tous les jeux</NuxtLink><h1 class="sub">Carnet d’enquête</h1></div>

      <section v-if="moi.length" class="moi">
        <h2 class="sub">Toi</h2>
        <button class="mains" :aria-expanded="grand" :aria-label="grand ? 'Réduire mes cartes' : 'Agrandir mes cartes'" @click="grand = !grand">
          <img v-for="c in moi" :key="c.img" :src="c.img" :alt="c.nom" :class="{ grand }">
        </button>
      </section>

      <div class="onglets" role="group" aria-label="Adversaires">
        <button v-for="c in adversaires" :key="c.id" class="btn" :aria-pressed="c.id === choisi" :style="c.id === choisi ? { background: c.fond, color: c.texte, borderColor: c.fond } : { borderColor: c.fond }" @click="choisi = c.id">{{ nom(c.id) }}</button>
      </div>

      <template v-if="choisi">
        <section class="stack">
          <h2 class="sub">Tes soupçons sur {{ nom(choisi) }}</h2>
          <div class="soupcons">
            <button v-for="s in SOUPCONS" :key="s.cle" :aria-label="`${s.nom} : ${carte(s)?.nom ?? 'inconnu'}. Toucher pour changer`" @click="suivante(s)">
              <img v-if="carte(s)" :src="carte(s)?.img" alt=""><span v-else>{{ s.nom }}</span>
            </button>
          </div>
          <p>Touche une carte pour passer à la suivante.</p>
        </section>

        <div class="vues" role="group" aria-label="Tableau affiché">
          <button v-for="t in TABLEAUX" :key="t.cle" class="btn" :aria-pressed="t.cle === vue" @click="vue = t.cle">{{ t.nom }}</button>
        </div>
        <div class="tableaux">
          <section v-for="t in TABLEAUX" :key="t.cle" :class="{ cache: t.cle !== vue }">
            <h2 class="sub">{{ t.nom }}</h2>
            <table>
              <thead><tr><th v-for="c in COLONNES" :key="c.nom" scope="col"><img v-if="c.icone" :src="c.icone" :alt="c.nom"><abbr v-else :title="c.nom">{{ c.lettre }}</abbr></th></tr></thead>
              <tbody>
                <tr v-for="(ligne, l) in grilles[t.cle]" :key="l">
                  <td v-for="(cell, c) in ligne" :key="c" :class="{ mien: t.cle === 'game' && miennes.includes(c) }">
                    <button :aria-label="`Carte ${l + 1}, ${COLONNES[c].nom}`" :aria-pressed="cell === 'X'" @click="cocher(t.cle, l, c)">{{ cell === 'X' ? '✕' : cell }}</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>
      </template>

      <div v-if="confirmer" class="stack fin"><p>Effacer tout le carnet et recommencer une enquête ?</p><div class="deux"><button class="btn main" @click="reset">Tout effacer</button><button class="btn" @click="confirmer = false">Retour</button></div></div>
      <button v-else class="btn" @click="confirmer = true">Nouvelle enquête</button>
    </div>
  </main>
</template>

<script setup lang="ts">
type Soupcon = { cle: string; nom: string; cartes: { nom: string; img: string }[] };
const SOUPCONS: Soupcon[] = [
  { cle: 'selectedPersoColor', nom: 'Personnage', cartes: PERSOS },
  { cle: 'selectedBodyColor', nom: 'Silhouette', cartes: SILHOUETTES },
  { cle: 'selectedCodeColor', nom: 'Code', cartes: CODES },
];
const TABLEAUX = [{ cle: 'game', nom: 'Cartes reçues' }, { cle: 'gameSend', nom: 'Cartes données' }];
const vide = () => Array.from({ length: 15 }, () => Array(8).fill('') as string[]);

const couleur = ref('');
const choisi = ref('');
const vue = ref('game');
const grand = ref(false);
const confirmer = ref(false);
const noms = ref<Record<string, string>>({});
const moi = ref<{ nom: string; img: string }[]>([]);
const miennes = ref<number[]>([]);
const soupcons = ref<Record<string, string | null>>({});
const grilles = ref<Record<string, string[][]>>({ game: vide(), gameSend: vide() });

const adversaires = computed(() => COULEURS.filter((c) => c.id !== couleur.value));
const nom = (id: string) => noms.value[id]?.trim() || id;
const lire = (cle: string) => { try { return JSON.parse(localStorage.getItem(cle) ?? 'null'); } catch { return null; } };

const carte = (s: Soupcon) => s.cartes.find((c) => c.img === soupcons.value[s.cle]);
const suivante = (s: Soupcon) => {
  const c = s.cartes[s.cartes.findIndex((x) => x.img === soupcons.value[s.cle]) + 1];
  soupcons.value[s.cle] = c?.img ?? null;
  if (c) localStorage.setItem(s.cle + choisi.value, c.img);
  else localStorage.removeItem(s.cle + choisi.value);
};
const cocher = (cle: string, l: number, c: number) => {
  const ligne = grilles.value[cle][l];
  ligne[c] = ligne[c] === 'X' ? '' : 'X';
  localStorage.setItem(cle + choisi.value, JSON.stringify(grilles.value[cle]));
};
const reset = () => {
  for (const k of ['gamerPerso', 'gamerColor', 'gamerBody', 'gamerCode', 'gamerNames']) localStorage.removeItem(k);
  for (const c of COULEURS) for (const k of ['game', 'gameSend', ...SOUPCONS.map((s) => s.cle)]) localStorage.removeItem(k + c.id);
  navigateTo('/IAV');
};

watch(choisi, (id) => {
  for (const t of TABLEAUX) grilles.value[t.cle] = lire(t.cle + id) ?? vide();
  for (const s of SOUPCONS) soupcons.value[s.cle] = localStorage.getItem(s.cle + id);
});
useHead({ title: 'Carnet d’enquête' });
onMounted(() => {
  const perso = PERSOS.findIndex((p) => p.id === localStorage.getItem('gamerPerso'));
  const corps = localStorage.getItem('gamerBody');
  if (perso < 0) return navigateTo('/IAV', { replace: true });
  couleur.value = localStorage.getItem('gamerColor') ?? '';
  noms.value = lire('gamerNames') ?? {};
  moi.value = [PERSOS[perso], SILHOUETTES.find((s) => s.id === corps), CODES.find((c) => c.id === localStorage.getItem('gamerCode'))].filter((c) => !!c);
  // Colonnes grisées : ta propre lettre et ta silhouette (même ordre que COLONNES).
  miennes.value = [perso, 4 + ['Grand&Costaud', 'Grand&Mince', 'Petit&Mince', 'Petit&Costaud'].indexOf(corps ?? '')];
  choisi.value = adversaires.value[0].id;
});
</script>

<style scoped>
.carnet { max-width: 980px; margin: 0 auto; display: grid; gap: 22px; }
.carnet > * { min-width: 0; }
.haut { display: flex; justify-content: space-between; align-items: center; }
.moi { display: flex; align-items: center; gap: 16px; }
.mains { display: flex; gap: 8px; min-width: 0; }
.mains img { height: 74px; border-radius: 4px; min-width: 0; object-fit: contain; }
.mains img.grand { height: auto; width: calc((100% - 16px) / 3); max-width: 170px; }
.onglets { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; position: sticky; top: 0; z-index: 2; background: var(--bg); padding: 10px 0; }
.onglets .btn { border-width: 2px; padding-inline: 8px; }
.soupcons { display: grid; grid-template-columns: repeat(3, minmax(0, 150px)); gap: 10px; }
.soupcons button { aspect-ratio: 3 / 5; border-radius: 8px; overflow: hidden; background: var(--soft); border: 1px dashed var(--line); font: 600 18px/1.2 var(--title); }
.soupcons img { width: 100%; height: 100%; object-fit: cover; }
.vues, .deux { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.vues [aria-pressed="true"] { background: var(--ink); color: var(--bg); }
.tableaux h2 { display: none; }
.cache { display: none; }
table { width: 100%; table-layout: fixed; border-collapse: separate; border-spacing: 3px; }
th { height: 46px; font: 600 24px/1 var(--title); }
th abbr { text-decoration: none; }
th img { height: 44px; width: 100%; max-width: 30px; object-fit: cover; margin: 0 auto; border-radius: 4px; }
td { padding: 0; background: var(--soft); border-radius: 5px; }
td.mien { background: repeating-linear-gradient(135deg, var(--line) 0 3px, transparent 3px 8px); }
td button { display: block; width: 100%; height: 40px; font-size: 20px; font-weight: 700; border-radius: 5px; }
td button[aria-pressed="true"] { background: var(--accent); color: var(--on); }
@media (min-width: 820px) {
  .vues { display: none; }
  .tableaux { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; }
  .tableaux h2 { display: block; margin-bottom: 8px; }
  .cache { display: block; }
}
</style>
