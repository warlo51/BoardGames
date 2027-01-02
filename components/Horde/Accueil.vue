<template>
  <section class="accueil3" :class="vue">
    <div class="galerie" aria-hidden="true"><i v-for="id in ids" :key="id" :style="{ backgroundImage: `url(${lien('heros/' + id)})` }" /><HordeTeaser v-if="vue === 'titre'" ref="teaser" /></div>

    <!-- titre -->
    <div v-if="vue === 'titre'" class="titre">
      <h1>Horde<span>Les Éteints</span></h1>
      <p>Saint-Loup s'est éteinte en une nuit. Rallumez ses lampes, seul, à plusieurs autour du même écran, ou chacun chez soi.</p>
      <p v-if="charge" class="charge" role="status">{{ charge }}</p>
      <nav>
        <button v-if="C?.partie" class="fort" :disabled="!!charge" @click="$emit('reprend')">Reprendre la mission {{ C.partie.E.mission!.id }}<small>{{ MISSIONS[C.partie.E.mission!.id - 1].titre }}, ronde {{ C.partie.E.ronde }}</small></button>
        <button v-if="C" :class="{ fort: !C.partie }" @click="vue = 'refuge'">{{ C.partie ? 'Voir le refuge' : 'Continuer la campagne' }}<small>{{ finie(C) ? 'Les huit missions sont terminées' : `Mission ${C.etape} sur 8` }}</small></button>
        <button v-else class="fort" @click="vue = 'neuve'">Commencer la campagne<small>Huit missions, la première explique tout</small></button>
        <button v-if="libre" :disabled="!!charge" @click="$emit('reprendLibre')">Reprendre la partie libre<small>Ronde {{ libre }}</small></button>
        <button @click="vue = 'libre'">Partie libre<small>Choisis la carte, sa taille et la difficulté</small></button>
        <button @click="$emit('ligne')">Jouer en ligne<small>Chacun sur son écran, avec un code</small></button>
        <button @click="teaser?.montre()">Voir le teaser<small>28 secondes, sans le son</small></button>
        <button @click="$emit('aide')">Comment jouer</button>
      </nav>
      <NuxtLink to="/">Tous les jeux</NuxtLink>
    </div>

    <!-- nouvelle campagne et partie libre : composer l'équipe -->
    <div v-else-if="vue !== 'refuge'" class="page">
      <header><h2>{{ vue === 'neuve' ? 'Qui part le premier ?' : 'Partie libre' }}</h2><button @click="vue = 'titre'">Retour</button></header>
      <p>{{ vue === 'neuve' ? "Choisis de deux à quatre héros. Tu pourras changer d'équipe entre deux missions." : 'Compose ton équipe, puis règle ta partie. Elle ne change rien à la campagne.' }}</p>
      <ul class="troupe"><li v-for="(q, id) in HEROS" :key="id"><button :aria-pressed="equipe.includes(id)" :disabled="!equipe.includes(id) && equipe.length > 3" @click="bascule(id)"><img :src="lien(`heros/${id}-buste`)" alt=""><b>{{ q.nom }}</b><em>{{ q.role }}</em><small>{{ q.effet }}</small><small class="faible">{{ q.faiblesse }}</small></button><button class="voir" :aria-label="`Voir la fiche de ${q.nom}`" @click="fiche = String(id)">Voir sa fiche</button></li></ul>
      <FicheHeros v-if="fiche" :id="fiche" :pris="equipe.includes(fiche)" :permis="equipe.length < 4" :note="equipe.includes(fiche) ? 'Dans ton équipe.' : equipe.length > 3 ? 'Ton équipe a déjà quatre héros.' : ''" @va="fiche = $event" @ferme="fiche = ''" @choisit="bascule" />
      <h3>Difficulté</h3><div class="rang"><button v-for="(q, id) in DIFFICULTES" :key="id" :aria-pressed="difficulte === id" @click="difficulte = id">{{ q.nom }}<small>{{ q.texte }}</small></button></div>
      <template v-if="vue === 'libre'">
        <h3>Niveau de départ</h3><div class="rang"><button v-for="n in 4" :key="n" :aria-pressed="niv === n" @click="niv = n">Niveau {{ n }}<small>{{ NIVEAUX[n - 1] }}</small></button></div>
        <h3>Carte <small>Les quartiers sont tirés au hasard à chaque partie.</small></h3>
        <div class="cartes"><button v-for="(t, id) in TAILLES" :key="id" :aria-pressed="carte === id" @click="carte = id"><i class="mini" :style="{ gridTemplateColumns: `repeat(${t.cols}, 1fr)`, width: `${t.cols * 22}px` }"><i v-for="k in t.cols * t.rangs" :key="k" /></i><b>{{ t.nom }}</b><small>{{ t.cols * t.rangs }} quartiers, {{ t.cols * 11 }} × {{ t.rangs * 12 }} cases</small></button>
          <button v-for="p in PLATEAUX_LIBRES" :key="p.id" :aria-pressed="carte === p.id" @click="carte = p.id"><i class="mini seul" :class="p.id"><i /></i><b>{{ p.nom }}</b><small>{{ p.texte }}</small></button></div>
        <template v-if="surMesure"><h3>Durée</h3><div class="rang"><button v-for="(d, id) in DUREES" :key="id" :aria-pressed="duree === id" @click="duree = id">{{ d.nom }}<small>{{ reprises(surMesure, id) }} quartiers à reprendre, puis {{ d.tenir }} rondes à tenir</small></button></div>
          <h3>Décor <small>Les milieux s'accordent entre eux : la ville touche les champs, le lac ou les ruines, jamais la carrière.</small></h3><div class="rang decors"><button v-for="(d, id) in DECORS" :key="id" :aria-pressed="decor === id" @click="decor = id">{{ d.nom }}<small>{{ d.texte }}</small></button></div>
          <h3>Horde</h3><div class="rang"><button v-for="(f, id) in HORDES" :key="id" :aria-pressed="foule === id" @click="foule = id">{{ f.nom }}<small>{{ { rare: 'Peu d’Éteints au départ, vagues plus faibles', normale: 'L’équilibre prévu', dense: 'Des rues pleines, vagues plus fortes' }[id] }}</small></button></div></template>
        <div class="lance"><p><b>{{ surMesure ? TAILLES[surMesure].nom : PLATEAUX_LIBRES.find((p) => p.id === carte)!.nom }}</b>, {{ rangee.length }} héros, {{ DIFFICULTES[difficulte].nom }}<template v-if="surMesure"><br>Environ {{ minutes(surMesure, duree, rangee.length) }} minutes</template></p><button class="fort depart" :disabled="equipe.length < 2 || !!charge" @click="$emit('libre', { carte, duree, foule, decor, equipe: rangee, niveau: niv, difficulte })">Lancer la partie</button></div>
      </template>
      <button v-else class="fort depart" :disabled="equipe.length < 2" @click="$emit('neuve', { equipe: rangee, difficulte }); vue = 'refuge'">Ouvrir le refuge</button>
      <p v-if="equipe.length < 2" class="note">Il faut au moins deux héros.</p><p v-if="charge" class="charge" role="status">{{ charge }}</p>
    </div>

    <!-- refuge : la mission suivante, l'équipe, l'infirmerie -->
    <div v-else-if="C" class="page refuge">
      <header><h2>Le refuge</h2><div><button @click="$emit('aide')">Comment jouer</button><button v-if="enLigne" class="fort" @click="$emit('ligne')">Retour au salon</button><button v-else @click="vue = 'titre'">Accueil</button></div></header>
      <p v-if="enLigne" class="note">Tu prépares la prochaine mission du salon. Chaque joueur choisit ses héros dans le salon.</p>
      <p v-if="C.dernier" class="retour" role="status"><b>{{ MISSIONS[C.dernier.id - 1].titre }} : {{ C.dernier.gagne ? 'réussie.' : 'échouée.' }}</b> {{ C.dernier.gagne ? MISSIONS[C.dernier.id - 1].apres : C.defaites > 1 ? 'Deux échecs de suite : toute l’équipe a pris le temps de se soigner.' : 'L’équipe garde l’expérience gagnée et peut repartir tout de suite.' }}</p>
      <div class="colonnes">
        <ol class="chemin" aria-label="Les huit missions"><li v-for="m in MISSIONS" :key="m.id"><button :aria-pressed="choisie === m.id" :disabled="m.id > C.etape" :class="{ faite: m.id < C.etape, ici: m.id === C.etape }" @click="choix = m.id"><i>{{ m.id < C.etape ? '✓' : m.id }}</i><b>{{ m.id > C.etape ? 'Mission à venir' : m.titre }}</b><small>{{ m.lieu }}</small></button></li></ol>
        <article class="ordre">
          <img :src="lien(`ennemis/${AFFICHE[M.id - 1]}`)" alt="">
          <div><small>Mission {{ M.id }}, {{ M.lieu }}</small><h3>{{ M.titre }}</h3><p>{{ M.avant }}</p><p><b>But.</b> {{ M.but }}</p><p><b>Conseil.</b> {{ M.conseil }}</p><p><b>Facultatif : {{ S.titre }}.</b> {{ S.texte }} {{ PRIMES[S.gain] }}.</p>
            <button class="fort depart" :disabled="!!charge || equipeC.length < 2" @click="$emit('part', M.id)">{{ charge || (enLigne ? 'Choisir cette mission' : C.partie ? 'Abandonner la mission en cours et partir' : M.id < C.etape ? 'Rejouer cette mission' : 'Partir en mission') }}</button>
            <p v-if="C.partie" class="note">Une mission est en cours. <button v-if="!enLigne" class="lien" @click="$emit('reprend')">La reprendre</button></p><p v-if="finie(C)" class="note">La campagne est finie. Tu peux rejouer chaque mission, avec tes héros.</p></div>
        </article>
      </div>
      <h3>L'équipe <small>{{ equipeC.length }} sur 4, deux au minimum. {{ C.partie ? 'Elle ne change pas pendant une mission.' : C.soin ? 'Le soin est donné.' : blesses ? 'Un seul soin disponible avant le départ.' : 'Tout le monde est en forme.' }}</small></h3>
      <ul class="fiches"><li v-for="(q, id) in HEROS" :key="id" :class="{ pris: equipeC.includes(id) }">
        <img :src="lien(`heros/${id}-buste`)" alt=""><div><h4>{{ q.nom }} <em>niveau {{ niv3(id) }}</em></h4><p class="role">{{ q.role }}</p>
          <p class="xp"><span><i :style="{ width: `${avancee(id)}%` }" /></span>{{ C.heros[id].xp }}{{ prochain(C.heros[id]) ? ` sur ${prochain(C.heros[id])!.a} pour : ${prochain(C.heros[id])!.quoi}` : ' points, tout est acquis' }}</p>
          <p :class="{ mal: C.heros[id].blessure && C.soin !== id }">♥ {{ pvDepart(C, id) }} au départ{{ C.soin === id ? ', soigné' : C.heros[id].blessure ? `, ${C.heros[id].blessure > 1 ? 'blessé' : 'secoué'} : −${C.heros[id].blessure}` : '' }}</p>
          <p v-if="C.heros[id].perso.length" class="sacoche"><img v-for="p in [...C.heros[id].perso, ...C.heros[id].sac]" :key="p.n" :src="lien(`${imageDe(p.id)}-mini`)" :title="nomDe(p.id)" :alt="nomDe(p.id)"></p>
          <p v-if="C.heros[id].eclats.length" class="note">{{ C.heros[id].eclats.map((e) => ECLATS[e].nom).join(', ') }}</p>
          <div v-if="niv3(id) > 1" class="voies"><button v-for="v in VOIES[id]" :key="v.id" :aria-pressed="C.heros[id].voie === v.id" :disabled="!!C.partie" :title="v.dons.map((d) => d[0] + ' : ' + d[1]).join('\n')" @click="$emit('voie', id, v.id)">{{ v.nom }}<small>{{ v.role }}</small></button></div>
          <div v-if="eclatsAChoisir(C.heros[id]) && !C.partie" class="eclats"><b>Un éclat de lueur à choisir</b><button v-for="(e, k) in ECLATS" :key="k" class="fort" :disabled="C.heros[id].eclats.filter((x) => x === k).length >= e.max" @click="$emit('eclat', id, k)">{{ e.nom }}<small>{{ e.texte }}</small></button></div>
          <div class="gestes"><button v-if="C.heros[id].blessure && !C.partie" :aria-pressed="C.soin === id" @click="$emit('soin', id)">{{ C.soin === id ? 'Annuler le soin' : 'Soigner' }}</button><button v-if="!enLigne" :aria-pressed="equipeC.includes(id)" :disabled="!!C.partie || (equipeC.includes(id) ? equipeC.length < 3 : equipeC.length > 3)" @click="$emit('equipe', id)">{{ equipeC.includes(id) ? "Dans l'équipe" : 'Reste au refuge' }}</button></div>
        </div></li></ul>
      <p class="note">Un héros relevé pendant une mission perd 1 cœur au départ suivant, un héros resté à terre en perd 2. Ceux qui restent au refuge gagnent la moitié de l'expérience moyenne.</p>
      <details v-if="C.journal.length"><summary>Journal des missions</summary><ul class="journal"><li v-for="(l, i) in C.journal" :key="i">{{ MISSIONS[l.id - 1].titre }} : {{ l.gagne ? 'réussie' : 'échouée' }}, {{ l.n }} héros, {{ l.rondes }} rondes, {{ Math.round(l.s / 60) }} min{{ l.bonus ? ', objectif facultatif rempli' : '' }}</li></ul></details>
      <details><summary>Changer la difficulté ou recommencer</summary><div class="rang"><button v-for="(q, id) in DIFFICULTES" :key="id" :aria-pressed="C.difficulte === id" :disabled="!!C.partie" @click="$emit('difficulte', id)">{{ q.nom }}<small>{{ q.texte }}</small></button><button @click="efface = !efface">Recommencer la campagne</button><button v-if="efface" class="danger" @click="efface = false; vue = 'neuve'; $emit('oublie')">Oui, tout effacer</button></div></details>
    </div>
  </section>
</template>

<script setup lang="ts">
// L'accueil de Horde : titre, composition de l'équipe, refuge entre deux missions. Aucune règle ici.
import { computed, ref } from 'vue';
import HordeTeaser from '~/components/Horde/Teaser.vue';
import FicheHeros from '~/components/Horde/FicheHeros.vue';
import { ECLATS, PAS_ECLAT, eclatsAChoisir, finie, prochain, pvDepart, type Campagne } from '~/utils/horde/essai-mission/campagne';
import { imageDe, nomDe } from '~/utils/horde/essai-mission/equipement';
import { MISSIONS, FACULTATIFS } from '~/utils/horde/essai-mission/missions';
import { DIFFICULTES, HEROS, PRIMES, SECONDAIRES, type Difficulte } from '~/utils/horde/essai-mission/regles';
import { DUREES, HORDES, minutes, reprises, TAILLES, type Duree, type Foule, type Taille } from '~/utils/horde/essai-mission/plateaux';
import type { Decor } from '~/utils/horde/essai-mission/biomes';
import { DECORS, NIVEAUX, PLATEAUX_LIBRES } from '~/utils/horde/essai-mission/choix';
import { PALIERS, VOIES } from '~/utils/horde/essai-mission/voies';
const props = defineProps<{ c: Campagne | null; libre: number; charge: string; lien: (p: string) => string; debut?: 'titre' | 'refuge'; /** Le refuge, ouvert par l'hôte depuis le salon en ligne. */ enLigne?: boolean }>();
defineEmits<{ ligne: []; reprend: []; reprendLibre: []; aide: []; oublie: []; part: [id: number]; equipe: [id: string]; soin: [id: string]; voie: [id: string, v: string]; eclat: [id: string, e: string]; difficulte: [d: Difficulte]; neuve: [o: { equipe: string[]; difficulte: Difficulte }]; libre: [o: { carte: string; duree: Duree; foule: Foule; decor: Decor; equipe: string[]; niveau: number; difficulte: Difficulte }] }>();
const teaser = ref<InstanceType<typeof HordeTeaser>>(), ids = Object.keys(HEROS), C = computed(() => props.c), vue = ref<'titre' | 'neuve' | 'libre' | 'refuge'>(props.debut ?? 'titre'), equipe = ref(['odalie', 'fournaud', 'isaure']), difficulte = ref<Difficulte>('nuit'), niv = ref(2), choix = ref(0), efface = ref(false), fiche = ref('');
const rangee = computed(() => ids.filter((id) => equipe.value.includes(id))), bascule = (id: string) => { equipe.value = equipe.value.includes(id) ? equipe.value.filter((q) => q !== id) : [...equipe.value, id]; };
const choisie = computed(() => choix.value || Math.min(MISSIONS.length, C.value?.etape ?? 1)), M = computed(() => MISSIONS[choisie.value - 1]), S = computed(() => SECONDAIRES[FACULTATIFS[choisie.value - 1]]), equipeC = computed(() => C.value?.equipe ?? []), blesses = computed(() => Object.values(C.value?.heros ?? {}).some((f) => f.blessure));
const niv3 = (id: string) => PALIERS.filter((p) => C.value!.heros[id].xp >= p).length;
const avancee = (id: string) => { const f = C.value!.heros[id], n = prochain(f), bas = niv3(id) < 4 ? PALIERS[niv3(id) - 1] : (n?.a ?? PAS_ECLAT) - PAS_ECLAT; return n ? 100 * (f.xp - bas) / (n.a - bas) : 100; };
const AFFICHE = ['mouche', 'filandiere', 'conduit', 'escarbille', 'allumeur-noir', 'chaudiere', 'eteigneur', 'mere-suie'];
const decor = ref<Decor>('melange'), carte = ref<string>('quatre'), duree = ref<Duree>('normale'), foule = ref<Foule>('normale'), surMesure = computed(() => (carte.value in TAILLES ? carte.value as Taille : null));
</script>

<style scoped>
.accueil3 { position: fixed; inset: 0; z-index: 10; overflow: auto; background: #0a1319; color: #f2e8d5; font: 16px/1.4 Saira, system-ui, sans-serif; }
p, h1, h2, h3, h4, ul, ol { margin: 0; padding: 0; } ul, ol { list-style: none; } p { max-width: 76ch; }
button { min-height: 44px; padding: 7px 14px; border: 1px solid #bc9053; border-radius: 4px; background: #16222df2; color: inherit; font: 600 16px/1.2 Saira, system-ui, sans-serif; cursor: pointer; } button small { display: block; margin-top: 2px; font-size: 13px; font-weight: 400; color: #d8c8a8; } button:hover:not(:disabled) { background: #24364a; } button:disabled { opacity: .5; cursor: default; } button[aria-pressed='true'] { background: #1d6d68; border-color: #56e3da; } button:focus-visible { outline: 3px solid #56e3da; outline-offset: 2px; }
.fort { background: #ffbc37; border-color: #ffbc37; color: #101923; } .fort small { color: #3c2c0c; } .fort:hover:not(:disabled) { background: #ffd06d; } .danger { background: #7a2b22; border-color: #e0705f; }
.galerie { position: fixed; inset: 0; display: grid; grid-template-columns: repeat(6, 1fr); } .galerie i { background-size: cover; background-position: 50% 22%; } .galerie::after { content: ''; position: absolute; inset: 0; background: linear-gradient(#0a131900 30%, #0a1319e0 68%, #0a1319); } .accueil3:not(.titre) .galerie { opacity: .16; } .accueil3.titre .galerie { opacity: 1; }
div.titre { position: relative; min-height: 100%; box-sizing: border-box; padding: 24px clamp(20px, 5vw, 80px) 40px; display: flex; flex-direction: column; justify-content: flex-end; align-items: flex-start; gap: 14px; } .titre h1 { font-size: clamp(64px, 10vw, 132px); line-height: .9; font-weight: 700; color: #ffcf6a; text-shadow: 0 4px 30px #000; } .titre h1 span { display: block; margin-top: 8px; font-size: .3em; font-weight: 600; color: #f2e8d5; } .titre > p { font-size: 19px; text-shadow: 0 1px 8px #000; } .titre nav { display: flex; flex-wrap: wrap; gap: 10px; } .titre nav button { min-width: 190px; min-height: 62px; text-align: left; font-size: 18px; } .titre a { color: #d8c8a8; }
.page { position: relative; width: min(1180px, 100%); box-sizing: border-box; margin: 0 auto; padding: 22px 20px 48px; display: grid; gap: 14px; } .page header { display: flex; justify-content: space-between; align-items: center; gap: 12px; } .page header div { display: flex; gap: 8px; } h2 { font-size: 34px; line-height: 1.1; color: #ffcf6a; } h3 { margin-top: 8px; font-size: 21px; } h3 small { font-size: 15px; font-weight: 400; color: #d8c8a8; margin-left: 8px; }
.troupe { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; } .troupe li { display: flex; flex-direction: column; gap: 6px; } .troupe button:not(.voir) { flex: 1; width: 100%; display: grid; align-content: start; justify-items: start; gap: 2px; padding: 0 12px 12px; text-align: left; overflow: hidden; } .troupe img { width: calc(100% + 24px); margin: 0 -12px 6px; height: 190px; object-fit: cover; object-position: 50% 12%; background: radial-gradient(#31505e, #0d1a22 75%); } .troupe b { font-size: 20px; } .troupe em { font-style: normal; color: #ffcf6a; } .faible { color: #ffb29c; }
.rang { display: flex; flex-wrap: wrap; gap: 8px; } .rang button { text-align: left; } .depart { justify-self: start; min-height: 54px; padding: 8px 26px; font-size: 19px; } .note { font-size: 14px; color: #c9bfa9; } .charge { color: #ffcf6a; font-weight: 600; } .lien { min-height: 0; padding: 0; border: 0; background: none; color: #ffcf6a; text-decoration: underline; font-size: inherit; }
.cartes { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; } .cartes button { display: grid; grid-template-rows: 78px auto 1fr; justify-items: center; align-items: center; gap: 4px; padding: 10px 8px; text-align: center; } .mini { display: grid; gap: 2px; } .mini i { height: 22px; border: 1px solid #0a1319; border-radius: 2px; background: #bc9053; } [aria-pressed='true'] .mini i { background: #ffcf6a; } .mini.seul { width: 44px; } .mini.cour { width: 28px; } .seul.place i { height: 46px; }
.lance { position: sticky; bottom: 0; z-index: 2; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px 20px; margin-top: 8px; padding: 12px 16px; border: 1px solid #bc9053; border-radius: 6px; background: #101923; }
.retour { padding: 12px 16px; border: 1px solid #56574f; border-radius: 6px; background: #17242dcc; max-width: none; }
.colonnes { display: grid; grid-template-columns: 290px minmax(0, 1fr); gap: 16px; } .chemin { display: grid; gap: 5px; align-content: start; } .chemin button { width: 100%; min-height: 50px; display: grid; grid-template-columns: 34px 1fr; align-items: center; column-gap: 8px; text-align: left; padding: 4px 10px; } .chemin i { grid-row: span 2; font-style: normal; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; border: 1px solid #bc9053; } .faite i { background: #1f5a3c; } .ici i { background: #ffbc37; color: #101923; } .chemin small { margin: 0; }
.ordre { display: grid; grid-template-columns: 240px minmax(0, 1fr); border: 1px solid #bc9053; border-radius: 8px; overflow: hidden; background: #101923f2; } .ordre img { width: 100%; height: 100%; min-height: 360px; object-fit: cover; object-position: 50% 15%; } .ordre > div { padding: 18px 20px; display: grid; gap: 9px; align-content: start; } .ordre h3 { margin: 0; font-size: 28px; color: #ffcf6a; line-height: 1.1; } .ordre small { color: #d8c8a8; }
.fiches { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 10px; } .fiches > li { display: grid; grid-template-columns: 110px minmax(0, 1fr); border: 1px solid #3f4e5a; border-radius: 8px; background: #101923e6; overflow: hidden; } .fiches > li > img { width: 100%; height: 100%; min-height: 170px; object-fit: cover; object-position: 50% 10%; background: radial-gradient(#2b4653, #0d1a22 75%); filter: saturate(.55) brightness(.7); } .fiches > .pris { border-color: #ffbc37; } .fiches > .pris > img { filter: none; } .fiches li > div { padding: 9px 12px; display: grid; gap: 5px; align-content: start; font-size: 14px; } h4 { font-size: 19px; line-height: 1.1; } h4 em { font-style: normal; font-size: 14px; color: #ffcf6a; } .role { color: #d8c8a8; } .mal { color: #ffb29c; }
.xp span { display: block; height: 6px; margin-bottom: 3px; border-radius: 3px; background: #2a333c; overflow: hidden; } .xp i { display: block; height: 100%; background: #ffbc37; } .sacoche { display: flex; flex-wrap: wrap; gap: 3px; } .sacoche img { width: 32px; height: 32px; } .voies, .eclats, .gestes { display: flex; flex-wrap: wrap; gap: 5px; } .voies button, .eclats button, .gestes button { min-height: 40px; padding: 4px 9px; font-size: 14px; text-align: left; } .voies small, .eclats small { font-size: 12px; } .eclats b { width: 100%; color: #ffcf6a; }
details { border-top: 1px solid #37444e; padding-top: 8px; } summary { cursor: pointer; padding: 6px 0; } .journal li { padding: 2px 0; }
@media (max-width: 860px) { .colonnes { grid-template-columns: 1fr; } .chemin { grid-auto-flow: column; grid-auto-columns: 190px; overflow-x: auto; } .ordre { grid-template-columns: 1fr; } .ordre img { height: 180px; min-height: 0; } .fiches { grid-template-columns: 1fr; } .galerie { grid-template-columns: repeat(3, 1fr); } .page { padding: 14px 12px 40px; } .titre nav { width: 100%; } .titre nav button { width: 100%; } }
</style>
