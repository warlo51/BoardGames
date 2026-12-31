<template>
  <main class="mission">
    <div class="vue">
      <canvas ref="toile" aria-label="La cour du fournil en 3D" />
      <div ref="calque" class="calque" aria-hidden="true" />
      <dl v-if="V && ecran === 'jeu'" class="legende-lumiere" aria-label="Ce que change la lumière">
        <div v-for="n in [1, 0, -1]" :key="n" :class="[`l${n + 1}`, { ici: caseVue === n }]"><dt>{{ LUM[n + 1] }}</dt><dd>tu touches à {{ chance(n) }} %, on te touche à {{ chance(-n) }} %</dd></div>
      </dl>
      <p v-if="conseil && ecran === 'jeu' && !V?.jet" class="conseil"><span>{{ conseil }}</span><button @click="ferme">Compris</button></p>
      <p v-if="annonce" class="annonce" :class="{ phase: annonce.phase }" role="status">{{ annonce.texte }}</p>
    </div>

    <template v-if="V && ecran === 'jeu'">
      <header>
        <p class="but"><b>Objectif</b> {{ allumees(V) }} lampe{{ allumees(V) > 1 ? 's' : '' }} allumée{{ allumees(V) > 1 ? 's' : '' }} sur {{ PLATEAUX[V.plateau].but }}, puis tenir {{ PLATEAUX[V.plateau].tenir }} rondes. <span class="points" :title="`${V.tenu} ronde(s) tenue(s)`"><i v-for="n in PLATEAUX[V.plateau].tenir" :key="n" :class="{ plein: n <= V.tenu }" /></span></p>
        <div class="suie" :title="`Suie : ${V.suie} sur ${SUIE_MAX}`"><span>Suie <b>{{ V.suie }}</b>/{{ SUIE_MAX }}</span><div><i :style="{ width: `${Math.min(100, 5 * V.suie)}%` }" /><em style="left: 50%" /></div><small>{{ V.vague ? `${VAGUES[V.vague.id].nom} entre par ${BOUCHES[V.vague.bouche].nom} en fin de ronde` : `Prochaine vague à ${(V.haut >> 1) * 2 + 2}` }}</small></div>
        <p class="ronde">Ronde <b>{{ V.ronde }}</b><small>{{ duree }}</small></p>
        <div class="outils"><button @click="scene?.recentre(h?.c ?? V.heros.find(debout)?.c)">Recentrer</button><button v-if="V.plateau !== 'cour'" @click="scene?.recentre(undefined, true)">Voir tout</button><button :aria-pressed="grille" @click="regleGrille(!grille)">Quadrillage</button><button :aria-pressed="rapide" @click="rapide = !rapide; scene?.vitesse(rapide ? 1.9 : 1)">Rapide</button><button @click="aide = true">Règles</button><button @click="quitte">Quitter</button></div>
      </header>

      <aside v-if="cible" class="cible">
        <button class="ferme" aria-label="Fermer" @click="cibleN = null">×</button>
        <img :src="lien(`ennemis/${cible.t}-visage`)" alt="" width="64" height="64">
        <h2>{{ ENNEMIS[cible.t].nom }}</h2><p>{{ ENNEMIS[cible.t].texte }}</p>
        <dl><div><dt>Vie</dt><dd>{{ fr(cible.pv) }}/{{ ENNEMIS[cible.t].pv }}</dd></div><div><dt>Armure</dt><dd>{{ cible.armure }}</dd></div><div><dt>Pas</dt><dd>{{ ENNEMIS[cible.t].pas }}</dd></div><div><dt>Dégâts</dt><dd>{{ ENNEMIS[cible.t].deg }}</dd></div></dl>
        <dl class="res"><div v-for="(el, i) in ELEMENTS" :key="el" :class="[{ moi: h?.el === el, craint: cible.res[i] < 0 }]"><dt>{{ el }}</dt><dd>{{ Math.abs(cible.res[i]) }} %</dd></div></dl><p class="legende">Résistance par élément. En vert, une faiblesse.</p>
        <template v-if="h"><p v-if="coup" class="prevu">{{ LUM[lumiere(V, cible.c) + 1] }} : <b>{{ coup.chance }} %</b> de toucher.<br>Touche : <b>{{ fr(coup.normal) }}</b> dégâts. Sur un 6 : <b>{{ fr(coup.crit) }}</b>.<template v-if="libre && !occupe"><br><span class="ouie">{{ phraseBruit(h.bruit + HEROS[h.id].bruit) }}</span></template></p><p v-else class="prevu">Hors de portée de {{ HEROS[h.id].nom }}.</p>
          <button v-if="coup" class="fort" :disabled="!libre || occupe" @click="frappe">Attaquer<small>{{ bruitDe(HEROS[h.id].bruit) }}</small></button></template>
      </aside>

      <section v-if="V.jet && !occupe" class="jet" role="alertdialog" aria-label="Attaque ratée">
        <h2>Raté : le dé fait {{ V.jet.de }}</h2><p>Forcer l'arme relance le dé une fois. Elle prend une marque d'usure et l'attaque fait 1 bruit de plus.</p>
        <div><button class="fort" @click="agir((E) => force(E, true))">Forcer<small>{{ chanceJet }} % de toucher</small></button><button @click="agir((E) => force(E, false))">Laisser</button></div>
      </section>

      <footer>
        <div class="equipe">
          <button v-for="q in V.heros" :key="q.id" :aria-pressed="V.actif === q.id" :disabled="occupe || q.joue || !!q.terre || q.sorti" :class="{ joue: q.joue, terre: q.terre || q.sorti }" @click="prend(q.id)">
            <img :src="lien(`heros/${q.id}-visage`)" alt="" width="46" height="46"><span><b>{{ HEROS[q.id].nom }}</b><small>{{ q.sorti ? 'Hors de la mission' : q.terre ? `À terre, ${q.terre} ronde${q.terre > 1 ? 's' : ''}` : `${q.pv}/${HEROS[q.id].pv} cœurs` }}</small><small v-if="q.joue && !q.terre && !q.sorti">A joué</small></span>
          </button>
        </div>
        <div v-if="h" class="tour">
          <p class="etat"><b>{{ HEROS[h.id].nom }}</b> <span class="jetons"><i v-for="n in ACTIONS" :key="n" :class="{ plein: n <= restantes(V, h) }" /></span> {{ restantes(V, h) }} action{{ restantes(V, h) > 1 ? 's' : '' }}
            <span class="puce">{{ HEROS[h.id].arme }}{{ h.el === 'neutre' ? '' : ` de ${h.el}` }} · {{ HEROS[h.id].deg }} dégâts · portée {{ HEROS[h.id].por }}</span><span v-if="h.usure" class="puce" :class="{ mal: h.usure > 2 }">Usure {{ h.usure }}/3</span><span class="puce" :class="{ ouie: ecoute.n }">{{ occupe ? (h.bruit ? `Bruit ${h.bruit}` : 'Aucun bruit') : phraseBruit(ecoute.n) }}</span><span v-if="h.englue" class="puce mal">Englué</span><span v-if="h.aveugle" class="puce mal">Aveuglé</span><span v-if="h.fele" class="puce mal">Bras fêlé</span><span v-if="essaimPerdu(V, h)" class="puce mal">Essaim dispersé</span> <span class="aide">{{ consigne }}</span></p>
          <div class="actions">
            <button :disabled="occupe || !libre || !P?.cases.length" :aria-pressed="vise === 'pouvoir'" :title="HEROS[h.id].effet" @click="lancePouvoir" @pointerenter="survolBruit = P?.cases.length ? BRUIT_POUVOIR[h.id] ?? 0 : 0" @pointerleave="survolBruit = 0">{{ HEROS[h.id].pouvoir }}<small>{{ P?.cases.length ? bruitDe(BRUIT_POUVOIR[h.id] ?? 0) : P?.motif }}</small></button>
            <button v-if="lampe" class="fort" :disabled="occupe || !libre || restantes(V, h) < lampe.actions" @click="agir((E) => allume(E, E.actif!))" @pointerenter="survolBruit = lampe.bruit" @pointerleave="survolBruit = 0">{{ lampe.actions > 1 ? 'Réparer' : 'Rallumer' }}<small>{{ lampe.actions > 1 ? '2 actions, bruit 1' : bruitDe(0) }}</small></button>
            <button v-if="cachesProches(V, h.id).length" :disabled="occupe || !libre || h.sac.length >= HEROS[h.id].sac" @click="agir((E) => fouille(E, E.actif!))">Fouiller<small>{{ bruitDe(0) }}</small></button>
            <button v-if="aRelever(V, h.id).length" class="fort" :disabled="occupe || !libre" @click="agir((E) => releve(E, E.actif!))">Relever {{ HEROS[aRelever(V, h.id)[0].id].nom }}<small>{{ bruitDe(0) }}</small></button>
            <button v-for="(o, i) in h.sac" :key="i" class="objet" :disabled="occupe || !libre || (o === 'cire' && !h.usure)" :aria-pressed="vise === o" :title="OBJETS[o].texte" @click="sort(o)"><img :src="lien(`objets/${OBJETS[o].image}-mini`)" alt="" width="34" height="34">{{ OBJETS[o].nom }}<small>{{ o === 'grelots' ? 'bruit 4, au loin' : bruitDe(0) }}</small></button>
            <button class="fin" :disabled="occupe || !!V.jet" @click="agir(termine)">Finir le tour</button>
          </div>
        </div>
        <p v-else class="aide">{{ occupe ? 'La ville bouge…' : 'Choisis le héros qui joue maintenant.' }}</p>
      </footer>
    </template>

    <section v-if="ecran !== 'jeu'" class="accueil">
      <div>
        <template v-if="ecran === 'fin' && V">
          <h1>{{ V.fin === 'gagne' ? 'La cour est rallumée' : V.fin === 'suie' ? 'La suie a tout recouvert' : "Plus personne n'est debout" }}</h1>
          <p>{{ PLATEAUX[V.plateau].nom }} : {{ V.ronde }} ronde{{ V.ronde > 1 ? 's' : '' }}, {{ duree }}, {{ V.compte.tues }} Éteint{{ V.compte.tues > 1 ? 's' : '' }} vaincu{{ V.compte.tues > 1 ? 's' : '' }}.</p>
          <button class="fort grand" @click="commence(V!.plateau, V!.graine)">Rejouer la même partie</button>
        </template>
        <template v-else><h1>Mission d'essai des Éteints</h1><p>Trois actions par héros. La lumière aide à toucher et protège. Le bruit fait venir les Éteints.</p></template>
        <p v-if="chargement" class="charge" role="status">{{ chargement }}</p>
        <template v-else>
          <button v-if="reprise && ecran === 'debut'" class="fort grand" @click="reprend">Reprendre ma partie, ronde {{ reprise.E.ronde }}</button>
          <fieldset><legend>L'équipe, de deux à quatre héros</legend><div class="choix"><label v-for="(q, id) in HEROS" :key="id" :class="{ pris: equipe.includes(id) }"><input v-model="equipe" type="checkbox" :value="id" :disabled="!equipe.includes(id) && equipe.length > 3"><img :src="lien(`heros/${id}-visage`)" alt="" width="60" height="60"><span><b>{{ q.nom }}</b><em>{{ q.role }}</em><small>{{ q.effet }}</small><small class="faible">{{ q.faiblesse }}</small></span></label></div></fieldset>
          <div class="versions"><button v-for="(p, id) in PLATEAUX" :key="id" class="fort grand" :disabled="equipe.length < 2" @click="commence(id)">{{ p.nom }}<small>{{ p.intro }}</small></button></div>
          <button @click="aide = true">Lire les règles en deux minutes</button>
          <table v-if="bilans.length"><caption>Tes parties</caption><thead><tr><th>Plateau</th><th>Héros</th><th>Résultat</th><th>Rondes</th><th>Durée</th></tr></thead><tbody><tr v-for="(b, i) in bilans" :key="i"><td>{{ PLATEAUX[b.mode as NomPlateau]?.nom ?? 'Ancien essai' }}</td><td>{{ b.n }}</td><td>{{ b.gagne ? 'Gagné' : 'Perdu' }}</td><td>{{ b.rondes }}</td><td>{{ temps(b.s) }}</td></tr></tbody></table>
        </template>
      </div>
    </section>

    <section v-if="aide" class="regles" role="dialog" aria-label="Règles de la mission" @click.self="aide = false">
      <div><button class="ferme" aria-label="Fermer" @click="aide = false">×</button><h2>Les règles en bref</h2>
        <ul><li><b>But :</b> rallume le nombre de lampes demandé, puis finis trois rondes sans qu'il redescende. Tu perds si la suie arrive à 20 ou si plus aucun héros n'est debout.</li>
          <li><b>Un tour :</b> choisis un héros, puis touche une case turquoise pour avancer, un ennemi pour l'attaquer, ou un bouton. Termine avec « Finir le tour ».</li>
          <li><b>Bruit :</b> chaque point s'entend à 3 cases. Dès que le héros finit son tour, les Éteints qui ont entendu avancent et frappent. La zone bleue et les « ! » les montrent avant que tu agisses. Une boîte à grelots les envoie ailleurs.</li>
          <li><b>Lumière :</b> sur une case éclairée, tu touches à 67 % et les ennemis te touchent à 33 %. Dans le noir, c'est l'inverse.</li>
          <li><b>Lampes :</b> rallumer une lampe éteinte prend une action. Réparer une lampe cassée en prend deux et fait 1 bruit. L'Éteigneur éteint les lampes, le Conduit les casse.</li>
          <li><b>Suie :</b> elle monte de 1 par ronde et déclenche une vague à chaque nouveau nombre pair. Rallumer une lampe la fait baisser de 1. À 10, les rues sans lampe deviennent noires.</li>
          <li><b>Dés :</b> chaque attaque lance un vrai dé sur le plateau. Il faut 4 ou plus, 3 en pleine lumière, 5 dans le noir. Un 6 double les dégâts. Les dés noirs sont ceux des Éteints.</li>
          <li><b>Pas dans cet essai :</b> les voies, les niveaux, le décor à casser et les armes trouvées. Ils viendront après ton choix.</li></ul></div>
    </section>
  </main>
</template>

<script setup lang="ts">
// Mission d'essai (tâche 05) : la même partie avec trois actions fixes ou des dés d'équipe. Page séparée, le jeu en ligne ne change pas.
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { PLATEAUX, type NomPlateau } from '~/utils/horde/essai-mission/plateaux';
import { ACTIONS, allume, allumees, aRelever, attaque, atteignables, avance, BOUCHES, cachesProches, chance, charge, choisit, ciblesPouvoir, coutLampe, degats, debout, ELEMENTS, ENNEMIS, entendent, essaimPerdu, force, fouille, HEROS, LAMPES, lampesProches, libreDecor, lumiere, modifie, nouvelle, objet, OBJETS, peut, pouvoir, releve, restantes, SUIE_MAX, termine, VAGUES, visables, voisines, ecart, type Etat, type Fait, type Objet } from '~/utils/horde/essai-mission/regles';
useHead({ title: "Horde, mission d'essai", meta: [{ name: 'robots', content: 'noindex' }] });
type Scene = Awaited<ReturnType<typeof import('~/utils/horde/essai-mission/scene').creerScene>>; interface Bilan { mode: string; n: number; gagne: boolean; rondes: number; s: number }
const lien = (p: string) => `/horde/eteints/${p}.webp`, fr = (n: number) => String(Math.round(n * 100) / 100).replace('.', ','), temps = (s: number) => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')}`;
const LUM = ['Dans le noir', 'En pénombre', 'En pleine lumière'], BRUIT_POUVOIR: Record<string, number> = { isaure: 1, grimaud: 1, ambroise: 2 }, CLE = 'horde-essai-partie', CLE_BILAN = 'horde-essai-bilans';
const toile = ref<HTMLCanvasElement>(), calque = ref<HTMLElement>(), chargement = ref('Chargement de la cour…'), ecran = ref<'debut' | 'jeu' | 'fin'>('debut'), aide = ref(false), grille = ref(false), rapide = ref(false), occupe = ref(false), equipe = ref(['odalie', 'fournaud', 'isaure', 'aubeline']), annonce = ref<{ texte: string; phase: boolean } | null>(null), bilans = ref<Bilan[]>([]), reprise = shallowRef<{ E: Etat; s: number } | null>(null), secondes = ref(0), duree = computed(() => temps(secondes.value));
/** V : la partie telle qu'elle est montrée. E avance d'abord, V suit quand l'animation est finie. */
const V = shallowRef<Etat | null>(null), scene = shallowRef<Scene>(), vise = ref<null | 'pouvoir' | Objet>(null), cibleN = ref<number | null>(null); let E: Etat | null = null, parti = false, horloge: ReturnType<typeof setInterval> | undefined, efface: ReturnType<typeof setTimeout> | undefined;
const h = computed(() => V.value?.actif ? V.value.heros.find((q) => q.id === V.value!.actif)! : null), cible = computed(() => V.value?.ennemis.find((e) => e.n === cibleN.value) ?? null), P = computed(() => h.value ? ciblesPouvoir(V.value!, h.value.id) : null);
const libre = computed(() => !!h.value && peut(V.value!, h.value.id)), bruitDe = (n: number) => (n ? `bruit ${n}` : 'sans bruit');
const coup = computed(() => { const q = h.value, e = cible.value; if (!q || !e || !visables(V.value!, q.id).some((x) => x.n === e.n)) return null; const d = HEROS[q.id].deg; return { chance: chance(modifie(V.value!, q, e.c)), normal: degats(q, e, d, false), crit: degats(q, e, d, true) }; });
const lampe = computed(() => { const i = h.value ? lampesProches(V.value!, h.value.id)[0] : undefined; return i === undefined ? null : coutLampe(V.value!, i); });
/** Le bruit montré au joueur : celui déjà fait, plus celui de l'action visée. Les grelots font le leur, là où ils tombent. */
const survolBruit = ref(0), caseSous = ref(-1), ecoute = computed(() => {
  const S = V.value, q = h.value; if (!S || !q || occupe.value) return { c: 0, n: 0, qui: [] as number[] }; const appat = vise.value === 'grelots' && caseSous.value >= 0 && libreDecor(caseSous.value) && ecart(caseSous.value, q.c) <= 5;
  const c = appat ? caseSous.value : q.c, n = appat ? 4 : q.bruit + Math.max(survolBruit.value, vise.value === 'pouvoir' ? BRUIT_POUVOIR[q.id] ?? 0 : coup.value && peut(S, q.id) ? HEROS[q.id].bruit : 0); return { c, n, qui: entendent(S, c, n).map((e) => e.n) };
});
const phraseBruit = (n: number) => { if (!n) return 'Aucun bruit'; const q = n === ecoute.value.n ? ecoute.value.qui.length : entendent(V.value!, h.value!.c, n).length; return `Bruit ${n} : ${q ? `${q} Éteint${q > 1 ? 's' : ''} ${q > 1 ? 'vont' : 'va'} répondre` : 'personne ne répond'}`; };
const caseVue = computed(() => { const S = V.value; if (!S) return null; const c = caseSous.value >= 0 ? caseSous.value : cible.value?.c ?? h.value?.c; return c === undefined ? null : lumiere(S, c); });
/** Conseils montrés une seule fois, au moment où ils servent. */
const CONSEILS: Record<string, string> = { lampe: "Une lampe éteinte est tout près. Mets ce héros à côté d'elle, puis appuie sur Rallumer.", cassee: 'Cette lampe est cassée. La réparer prend deux actions et fait 1 bruit.', bruit: "La zone bleue montre qui entend ce bruit. Les Éteints marqués « ! » viendront à la fin du tour de ce héros.", noir: 'Ce héros est dans le noir : on le touche à 67 %. Finis plutôt son tour dans la lumière.', appat: "La boîte à grelots attire les Éteints à l'endroit où tu la lances. Elle éloigne la horde d'un allié." };
const vus = ref<string[]>([]), cleConseil = computed(() => { const S = V.value, q = h.value; if (!S || !q || occupe.value) return null; const pres = (i: number) => ecart(LAMPES[i].c, q.c) <= 5; const l = [lampe.value && lampe.value.actions > 1 && 'cassee', q.sac.includes('grelots') && 'appat', ecoute.value.qui.length && 'bruit', lumiere(S, q.c) < 0 && 'noir', LAMPES.some((_, i) => !S.lampes[i] && !S.cassees[i] && pres(i)) && 'lampe'].filter((x): x is string => !!x && !vus.value.includes(x)); return l[0] ?? null; }), conseil = computed(() => cleConseil.value && CONSEILS[cleConseil.value]);
const ferme = () => { if (cleConseil.value) vus.value = [...vus.value, cleConseil.value]; try { localStorage.setItem('horde-essai-conseils', JSON.stringify(vus.value)); } catch { /* stockage refusé */ } };
watch(ecoute, (e) => scene.value?.ecoute(e.c, e.n, new Set(e.qui)));
const chanceJet = computed(() => { const j = V.value?.jet, e = j && V.value!.ennemis.find((q) => q.n === j.e); return e ? chance(modifie(V.value!, V.value!.heros.find((q) => q.id === j!.h)!, e.c)) : 0; });
const consigne = computed(() => { if (!h.value) return ''; if (vise.value === 'pouvoir') return `${HEROS[h.value.id].effet} Choisis une case en couleur.`; if (vise.value === 'grelots') return 'Choisis où lancer les grelots.'; if (vise.value === 'bocal') return 'Choisis qui soigner.'; if (!restantes(V.value!, h.value)) return 'Plus aucune action : finis le tour.'; return 'Touche une case turquoise pour avancer, un ennemi pour le viser.'; });
const garde = () => { try { if (E && !E.fin) localStorage.setItem(CLE, JSON.stringify({ E, s: secondes.value })); else localStorage.removeItem(CLE); } catch { /* stockage refusé */ } };
/** Cases en couleur : avancer, attaquer, aider, selon ce que le joueur vise. */
function propose() {
  const m = new Map<number, number>(), S = V.value, q = h.value; if (S && q && !occupe.value && !S.jet) {
    if (vise.value === 'pouvoir') for (const k of P.value!.cases) m.set(k, P.value!.type === 'ennemi' ? 2 : 4); else if (vise.value === 'grelots') { for (let k = 0; k < PLATEAUX[S.plateau].l * PLATEAUX[S.plateau].h; k++) if (libreDecor(k) && ecart(k, q.c) <= 5) m.set(k, 4); } else if (vise.value === 'bocal') { for (const a of S.heros) if (debout(a) && (a === q || voisines(q.c).includes(a.c)) && (a.pv < HEROS[a.id].pv || a.fele)) m.set(a.c, 4); }
    else { for (const k of atteignables(S, q.id).keys()) m.set(k, 1); if (libre.value) for (const e of visables(S, q.id)) m.set(e.c, 2); } }
  scene.value?.propose(m); return m;
}
const montre = () => { V.value = JSON.parse(JSON.stringify(E)); scene.value!.synchro(V.value!); propose(); };
async function agir(f: (E: Etat) => Fait[]) {
  if (!E || occupe.value) return; occupe.value = true; vise.value = null; survolBruit.value = 0; const F = f(E); garde(); if (V.value!.jet) V.value = { ...V.value!, jet: null }; scene.value!.propose(new Map());
  try { await scene.value!.joue(F, E); } catch (e) { console.error(e); } if (parti || !E) return; occupe.value = false; montre(); if (cibleN.value !== null && !cible.value) cibleN.value = null; if (E.fin) finit(); else if (!E.actif) { const l = E.heros.filter((q) => !q.joue && debout(q)); if (l.length === 1) prend(l[0].id); }
}
function finit() { clearInterval(horloge); bilans.value = [{ mode: E!.plateau, n: E!.heros.length, gagne: E!.fin === 'gagne', rondes: E!.ronde, s: Math.round(secondes.value) }, ...bilans.value].slice(0, 12); try { localStorage.setItem(CLE_BILAN, JSON.stringify(bilans.value)); } catch { /* stockage refusé */ } garde(); reprise.value = null; setTimeout(() => { if (!parti) ecran.value = 'fin'; }, 1200); }
const prend = (id: string) => { if (!E || occupe.value || !choisit(E, id)) return; vise.value = null; survolBruit.value = 0; montre(); scene.value!.suis(h.value!.c); };
const frappe = () => { const n = cibleN.value; if (n !== null) void agir((S) => attaque(S, S.actif!, n)); };
const lancePouvoir = () => { if (P.value!.type === 'direct') return void agir((S) => pouvoir(S, S.actif!)); vise.value = vise.value === 'pouvoir' ? null : 'pouvoir'; propose(); };
const sort = (o: Objet) => { if (o === 'cire') return void agir((S) => objet(S, S.actif!, o)); vise.value = vise.value === o ? null : o; propose(); };
function clic(k: number) {
  const S = V.value; if (!S || !E || occupe.value || S.jet || ecran.value !== 'jeu') return; const m = propose(), e = S.ennemis.find((q) => q.c === k), a = S.heros.find((q) => q.c === k && !q.sorti);
  if (vise.value) { const v = vise.value; if (!m.has(k)) { vise.value = null; propose(); return; } return void agir((x) => v === 'pouvoir' ? pouvoir(x, x.actif!, k) : objet(x, x.actif!, v, v === 'bocal' ? a!.id : k)); }
  if (e) { if (cibleN.value === e.n && coup.value && libre.value) return frappe(); cibleN.value = e.n; return; } if (a) return prend(a.id); if (m.get(k) === 1) { cibleN.value = null; return void agir((x) => avance(x, x.actif!, k)); } cibleN.value = null;
}
/** Charge le décor d'un plateau. Il est gardé tant qu'on ne change pas de plateau. */
let monte: NomPlateau | null = null;
async function dresse(nom: NomPlateau) {
  if (monte === nom && scene.value) return true; scene.value?.detruire(); scene.value = undefined; monte = null; charge(nom); chargement.value = 'Chargement du plateau…';
  try { const { creerScene } = await import('~/utils/horde/essai-mission/scene'), S = await creerScene(toile.value!, calque.value!, (n, sur) => { chargement.value = `Chargement du plateau… ${Math.round(100 * n / sur)} %`; }); if (parti) { S.detruire(); return false; } scene.value = S; monte = nom; chargement.value = ''; S.vitesse(rapide.value ? 1.9 : 1); S.quadrille(grille.value); S.surClic(clic); S.surSurvol((k) => { caseSous.value = k; });
    S.surDit((texte, fort, phase) => { annonce.value = { texte, phase }; clearTimeout(efface); efface = setTimeout(() => { annonce.value = null; }, phase ? 1300 : 3200); }); return true;
  } catch (e) { console.error(e); chargement.value = 'La 3D ne démarre pas sur cet appareil. Recharge la page, ou essaie un autre navigateur.'; return false; }
}
/** Le choix du quadrillage reste d'une partie à l'autre. */
function regleGrille(oui: boolean) { grille.value = oui; scene.value?.quadrille(oui); try { localStorage.setItem('horde-quadrillage', oui ? '1' : ''); } catch { /* stockage refusé */ } }
async function lance(e: Etat, s: number) { if (!await dresse(e.plateau)) return; E = e; secondes.value = s; scene.value!.vide(); occupe.value = false; vise.value = null; cibleN.value = null; ecran.value = 'jeu'; montre(); setTimeout(() => { if (!parti) scene.value?.recentre(E?.heros.find(debout)?.c); }, 80); /* une fois les panneaux en place */ garde(); clearInterval(horloge); horloge = setInterval(() => { if (!document.hidden && !aide.value) secondes.value++; }, 1000); }
const commence = async (nom: NomPlateau, graine?: number) => { const ids = E && graine !== undefined ? E.heros.map((q) => q.id) : Object.keys(HEROS).filter((id) => equipe.value.includes(id)); if (await dresse(nom)) await lance(nouvelle(nom, ids, graine ?? Math.floor(Math.random() * 1e9)), 0); };
const reprend = () => { const r = reprise.value!; reprise.value = null; lance(r.E, r.s); };
const quitte = () => { clearInterval(horloge); if (E && !E.fin) reprise.value = { E: JSON.parse(JSON.stringify(E)), s: secondes.value }; E = null; occupe.value = false; annonce.value = null; ecran.value = 'debut'; };
onMounted(async () => {
  try { grille.value = localStorage.getItem('horde-quadrillage') === '1'; } catch { /* stockage refusé */ }
  try { bilans.value = JSON.parse(localStorage.getItem(CLE_BILAN) ?? '[]'); const r = JSON.parse(localStorage.getItem(CLE) ?? 'null'); if (r?.E?.heros && r.E.plateau in PLATEAUX && r.E.cassees) reprise.value = r; } catch { /* rien à reprendre */ }
  try { vus.value = JSON.parse(localStorage.getItem('horde-essai-conseils') ?? '[]'); } catch { /* aucun conseil lu */ }
  await dresse(reprise.value?.E.plateau ?? 'cour'); if (location.hash === '#test') (window as any).essai = { get S() { return scene.value; }, get E() { return E; }, get occupe() { return occupe.value; }, clic };
});
onBeforeUnmount(() => { parti = true; clearInterval(horloge); clearTimeout(efface); scene.value?.detruire(); });
</script>

<style scoped>
.mission { position: fixed; inset: 0; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; background: #0a1319; color: #f2e8d5; font: 16px/1.35 Saira, system-ui, sans-serif; overflow: hidden; }
.vue { position: relative; grid-row: 2; min-width: 0; min-height: 0; overflow: hidden; } canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; touch-action: none; } .calque { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
p, h1, h2, dl, dd, ul { margin: 0; } button { min-height: 44px; padding: 5px 14px; border: 1px solid #bc9053; border-radius: 4px; background: #16222df2; color: inherit; font: 600 16px/1.15 Saira, system-ui, sans-serif; cursor: pointer; } button small { display: block; margin-top: 2px; font-size: 13px; font-weight: 400; color: #d8c8a8; } button:hover:not(:disabled) { background: #24364a; } button:disabled { opacity: .5; cursor: default; } button[aria-pressed='true'] { background: #1d6d68; border-color: #56e3da; } button:focus-visible, label:focus-within { outline: 3px solid #56e3da; outline-offset: 2px; } .fort { background: #ffbc37; border-color: #ffbc37; color: #101923; } .fort small { color: #3c2c0c; } .fort:hover:not(:disabled) { background: #ffd06d; }
header { position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 22px; padding: 8px 14px; background: #101923eb; border-bottom: 1px solid #bc905380; } .but { flex: 1 1 260px; } .but b { color: #ffbc37; } .points i, .jetons i { display: inline-block; width: 12px; height: 12px; margin-right: 4px; border: 1px solid #ffbc37; border-radius: 50%; } i.plein { background: #ffbc37; } .suie { flex: 0 1 300px; } .suie div { position: relative; height: 9px; margin: 3px 0; border-radius: 5px; background: #2a333c; overflow: hidden; } .suie i { display: block; height: 100%; background: linear-gradient(90deg, #5b45c9, #a78bff); transition: width .4s; } .suie em { position: absolute; top: 0; width: 2px; height: 100%; background: #f2e8d5; } .suie small, .ronde small { display: block; font-size: 14px; color: #d8c8a8; } .outils { display: flex; gap: 6px; } .outils button { min-height: 36px; padding: 2px 10px; font-size: 14px; }
footer { position: relative; z-index: 2; grid-row: 3; display: grid; align-content: start; gap: 6px; min-height: 176px; padding: 8px 14px max(8px, env(safe-area-inset-bottom)); background: #101923eb; border-top: 1px solid #bc905380; } .equipe, .actions { display: flex; flex-wrap: wrap; gap: 8px; } .equipe button { display: flex; align-items: center; gap: 9px; padding: 4px 14px 4px 4px; text-align: left; } .equipe img { border-radius: 3px; object-fit: cover; } .equipe .joue { opacity: .55; } .equipe .terre img { filter: grayscale(1) brightness(.6); } .equipe button:disabled:not(.joue):not(.terre) { opacity: .8; }
.tour { display: contents; } .etat { line-height: 1.5; } .puce { display: inline-block; margin: 2px 0 2px 8px; padding: 1px 9px; border-radius: 10px; background: #26343f; font-size: 14px; } .puce.mal { background: #7a2b22; } .aide { color: #d8c8a8; } .etat .aide { margin-left: 10px; } .objet { display: grid; grid-template-columns: 34px auto; column-gap: 8px; align-items: center; text-align: left; } .objet img { grid-row: span 2; } .fin { margin-left: auto; border-width: 2px; }
.annonce { position: absolute; z-index: 1; top: 14px; left: 50%; transform: translateX(-50%); max-width: 90%; padding: 7px 18px; background: #101923e6; border-left: 3px solid #a78bff; font-size: 17px; text-align: center; } .annonce.phase { font-size: 23px; font-weight: 600; }
.cible { position: absolute; z-index: 2; top: 84px; right: 12px; width: 268px; padding: 12px; background: #101923f2; border: 1px solid #bc9053; border-radius: 6px; } .cible img { float: left; margin-right: 10px; border-radius: 4px; object-fit: cover; } .cible h2 { font-size: 20px; } .cible > p { font-size: 15px; } .cible > .legende { font-size: 13px; } .cible dl { clear: both; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; padding-top: 10px; } .cible dl div { padding: 3px; border-radius: 4px; background: #22303b; text-align: center; } dt { font-size: 13px; color: #d8c8a8; } dt::first-letter { text-transform: uppercase; } dd { font-weight: 600; font-size: 15px; white-space: nowrap; } .res .moi { outline: 2px solid #ffbc37; } .res .craint dd { color: #8be08f; } .legende { margin-top: 4px; font-size: 13px; color: #d8c8a8; } .prevu { margin: 10px 0; } .cible .fort { width: 100%; } .ferme { position: absolute; top: 4px; right: 4px; min-height: 36px; width: 36px; padding: 0; border: 0; background: none; font-size: 24px; }
.jet { position: absolute; z-index: 3; left: 50%; bottom: 190px; transform: translateX(-50%); width: min(400px, 92%); padding: 18px; background: #101923f7; border: 2px solid #ffbc37; border-radius: 6px; text-align: center; } .jet div { display: flex; justify-content: center; gap: 10px; margin-top: 14px; } .jet p { margin-top: 6px; }
.accueil, .regles { position: absolute; inset: 0; z-index: 4; overflow: auto; display: grid; padding: 20px; background: #0a1319c9; } .accueil > div, .regles > div { position: relative; margin: auto; width: min(920px, 100%); display: grid; gap: 16px; padding: 24px; background: #101923f5; border: 1px solid #bc9053; border-radius: 8px; } .accueil > div > button { justify-self: start; } h1 { font-size: 32px; line-height: 1.1; } .grand { padding: 12px 20px; font-size: 18px; } fieldset { margin: 0; padding: 0; border: 0; min-width: 0; } legend { margin-bottom: 8px; font-weight: 600; } .choix { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 8px; } .choix label { display: flex; gap: 10px; padding: 8px; border: 2px solid #3b4a57; border-radius: 6px; cursor: pointer; } .choix .pris { border-color: #ffbc37; background: #2a2a20; } .choix input { position: absolute; opacity: 0; } .choix img { flex: none; border-radius: 4px; object-fit: cover; } .choix em { margin-left: 8px; font-style: normal; color: #ffbc37; font-size: 14px; } .choix small { display: block; font-size: 14px; } .faible { color: #d9a59b; } .versions { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; } table { border-collapse: collapse; } caption { text-align: left; font-weight: 600; padding-bottom: 6px; } th, td { padding: 5px 10px 5px 0; text-align: left; border-top: 1px solid #3b4a57; } .regles { z-index: 6; } .regles > div { width: min(680px, 100%); } .regles ul { display: grid; gap: 9px; padding-left: 20px; }
.legende-lumiere { position: absolute; left: 10px; bottom: 10px; display: grid; gap: 3px; font-size: 14px; pointer-events: none; } .legende-lumiere div { display: flex; gap: 8px; padding: 2px 10px; border-left: 4px solid #6d7f8c; background: #101923e6; opacity: .85; } .legende-lumiere dt { min-width: 122px; font-size: 14px; color: inherit; } .legende-lumiere dd { font-size: 14px; font-weight: 400; } .legende-lumiere .l2 { border-color: #ffbc37; } .legende-lumiere .l0 { border-color: #3a2f8f; } .legende-lumiere .ici { opacity: 1; background: #26343f; } .legende-lumiere .ici dt { font-weight: 700; }
.conseil { position: absolute; z-index: 2; left: 50%; bottom: 14px; transform: translateX(-50%); display: flex; align-items: center; gap: 14px; width: max-content; max-width: min(560px, 94%); padding: 8px 8px 8px 16px; background: #101923f2; border: 1px solid #56e3da; border-radius: 6px; } .puce.ouie { background: #14507e; } span.ouie:not(.puce) { color: #8fd0ff; }
.calque :deep(div) { position: absolute; left: 0; top: 0; will-change: transform; white-space: nowrap; } .calque :deep(.vie) { width: 34px; height: 6px; border: 1px solid #05080a; border-radius: 3px; background: #2b1210; } .calque :deep(.vie i) { display: block; height: 100%; border-radius: 2px; background: #a78bff; } .calque :deep(.heros i) { background: #ffbc37; } .calque :deep(.heros) { width: 44px; height: 7px; } .calque :deep(.heros.fini) { opacity: .5; } .calque :deep(.alerte)::after { content: '!'; position: absolute; left: 50%; bottom: 7px; transform: translateX(-50%); color: #7fd8ff; font: 800 22px Saira, sans-serif; text-shadow: 0 0 4px #000, 0 0 4px #000; }
.calque :deep(.flotte) { font: 700 21px Saira, sans-serif; text-shadow: 0 0 3px #000, 0 1px 5px #000; } .calque :deep(.bien) { color: #ffd06d; } .calque :deep(.mal) { color: #ff7d68; } .calque :deep(.rate) { color: #c9d2d8; } .calque :deep(.de) { color: #fff; font-size: 17px; } .calque :deep(.bruit) { color: #7fd8ff; } .calque :deep(.lampe-morte), .calque :deep(.vague-ici), .calque :deep(.cache) { padding: 1px 9px; border-radius: 10px; background: #101923d9; font-size: 14px; } .calque :deep(.lampe-morte) { color: #ffd06d; border: 1px dashed #ffbc37; } .calque :deep(.lampe-morte.cassee) { color: #ff9d8a; border-color: #ff7d68; } .calque :deep(.vague-ici) { color: #fff; background: #5b3fd0; font-weight: 600; } .calque :deep([hidden]) { display: none; }
@media (max-width: 720px) { header { gap: 4px 12px; padding: 6px 10px; } .but { flex-basis: 100%; font-size: 14px; } .suie { flex: 1; } .cible { top: auto; bottom: 0; right: 0; left: 0; width: auto; } .equipe button { padding-right: 8px; } .equipe img { width: 38px; height: 38px; } .equipe small { font-size: 12px; } .accueil, .regles { padding: 8px; } .accueil > div { padding: 14px; } footer { min-height: 300px; } .legende-lumiere dd { display: none; } .legende-lumiere div:not(.ici) { display: none; } .legende-lumiere dt { min-width: 0; } }
</style>
