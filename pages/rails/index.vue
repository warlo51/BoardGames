<template>
  <main class="rail">
    <div class="wrap page">
      <NuxtLink class="back" to="/">Tous les jeux</NuxtLink>
      <p v-if="info" class="bloc" role="status">{{ info }}</p>

      <!-- Partie : joueurs -->
      <form v-if="onglet === 'partie' && !joueurs.length" class="stack" @submit.prevent="commencer">
        <h1 class="title">Les Aventuriers du Rail</h1>
        <div class="choix" role="group" aria-label="Plateau"><button v-for="(c, id) in CARTES" :key="id" type="button" class="btn" :aria-pressed="carte === id" @click="carte = id">{{ c.nom }}</button></div>
        <p>Jouez comme d’habitude, puis venez compter les points ici. Écris un prénom à côté de chaque couleur en jeu.</p>
        <label v-for="t in TRAINS" :key="t.id" class="ligne"><span class="pion" :style="peint(t.id)">{{ t.id }}</span><input v-model="noms[t.id]" class="input" maxlength="16" autocomplete="off" placeholder="Prénom" :aria-label="`Joueur ${t.id}`"></label>
        <p v-if="erreur" class="err" role="alert">{{ erreur }}</p>
        <button class="btn main">Compter les points</button>
      </form>

      <!-- Partie : saisie -->
      <template v-else-if="onglet === 'partie' && etape < 0">
        <div class="onglets" role="group" aria-label="Joueurs"><button v-for="(p, i) in joueurs" :key="p.couleur" class="btn" :aria-pressed="i === qui" :style="i === qui ? peint(p.couleur) : { borderColor: train(p.couleur).fond }" @click="qui = i; erreur = ''">{{ p.nom }}</button></div>
        <section class="stack">
          <div class="haut"><h1 class="sub">Routes de {{ j.nom }}</h1><b>{{ pointsRoutes(j) }} pts</b></div>
          <div v-for="l in plateau.longueurs" :key="l" class="route">
            <span class="wagons" :aria-label="`Routes de ${l}`"><i v-for="n in l" :key="n" :style="{ background: train(j.couleur).fond }" /></span>
            <small>{{ POINTS[l] }} pt{{ POINTS[l] > 1 ? 's' : '' }}</small>
            <button class="btn rond" :disabled="!j.routes[l]" :aria-label="`Retirer une route de ${l}`" @click="j.routes[l]--">−</button>
            <b class="nb">{{ j.routes[l] }}</b>
            <button class="btn rond" :disabled="wagons(j) + l > plateau.wagons" :aria-label="`Ajouter une route de ${l}`" @click="j.routes[l]++">+</button>
          </div>
          <p>{{ wagons(j) }} wagons posés sur {{ plateau.wagons }}. Il doit en rester {{ plateau.wagons - wagons(j) }} à {{ j.nom }}.</p>
        </section>
        <section class="stack">
          <div class="haut"><h2 class="sub">Billets</h2><b>{{ j.billets.reduce((a, b) => a + b, 0) }} pts</b></div>
          <div class="ajout">
            <input v-model.number="valeur" class="input" type="number" inputmode="numeric" min="1" max="40" placeholder="Points" aria-label="Points du billet">
            <button class="btn" :disabled="!billetOk" @click="billet(1)">Réussi</button><button class="btn" :disabled="!billetOk" @click="billet(-1)">Raté</button>
          </div>
          <div v-if="j.billets.length" class="billets"><button v-for="(b, i) in j.billets" :key="i" :class="{ rate: b < 0 }" :aria-label="`Retirer le billet ${signe(b)}`" @click="j.billets.splice(i, 1)">{{ signe(b) }}</button></div>
          <p v-if="j.billets.length">Touche un billet pour le retirer.</p>
        </section>
        <section v-if="plateau.gares" class="stack"><h2 class="sub">Gares non construites</h2><div class="choix"><button v-for="n in [0, 1, 2, 3]" :key="n" class="btn" :aria-pressed="j.gares === n" @click="j.gares = n">{{ n }}</button></div></section>
        <label class="field"><span class="sub">Plus long chemin continu</span><input v-model.number="j.chemin" class="input" type="number" inputmode="numeric" min="1" :max="plateau.wagons" placeholder="Nombre de wagons"><span class="aide">Une ville peut être traversée plusieurs fois, mais chaque wagon ne compte qu’une fois.<template v-if="plateau.gares"> Les routes empruntées grâce aux gares ne comptent pas.</template></span></label>
        <p v-if="erreur" class="err" role="alert">{{ erreur }}</p>
        <button v-if="qui < joueurs.length - 1" class="btn main" @click="suivant">Joueur suivant</button>
        <button class="btn" :class="{ main: qui === joueurs.length - 1 }" @click="podium">Révéler les scores</button>
        <template v-if="demande === 'quitter'"><p>Effacer cette saisie ?</p><div class="deux"><button class="btn main" @click="vider">Effacer</button><button class="btn" @click="demande = ''">Retour</button></div></template>
        <button v-else class="back" @click="demande = 'quitter'">Abandonner la saisie</button>
      </template>

      <!-- Partie : dévoilement -->
      <template v-else-if="onglet === 'partie'">
        <div><h1 class="title" role="status">{{ finie ? gagnants : plan[etape].titre }}</h1><p v-if="finie">{{ resultat.filter((r) => r.gagne).length > 1 ? 'Égalité parfaite, victoire partagée.' : 'Arrivée en gare, tous les points sont comptés.' }}</p></div>
        <ol class="course">
          <li v-for="v in voies" :key="v.couleur">
            <div class="haut"><b>{{ v.nom }}</b><span><em v-if="!finie && v.gain" :class="{ rate: v.gain < 0 }">{{ signe(v.gain) }}</em> <b class="score">{{ v.points }}</b></span></div>
            <div class="voie"><div class="train" :style="{ width: v.part + '%', background: train(v.couleur).fond }" /></div>
          </li>
        </ol>
        <button v-if="!finie" class="btn main" @click="etape++">{{ etape === plan.length - 1 ? 'Voir le vainqueur' : 'Suite' }}</button>
        <button v-else class="btn main" @click="enregistrer">Enregistrer dans le carnet</button>
        <button class="btn" @click="etape = -1">Corriger la saisie</button>
      </template>

      <!-- Carnet -->
      <template v-else-if="onglet === 'carnet'">
        <h1 class="title">Carnet de voyage</h1>
        <p v-if="!parties.length">Aucune partie pour l’instant. Les victoires et les records apparaîtront ici.</p>
        <template v-else>
          <div v-if="new Set(parties.map((p) => p.carte)).size > 1" class="choix" role="group" aria-label="Plateau"><button v-for="[id, t] in FILTRES" :key="id" class="btn" :aria-pressed="filtre === id" @click="filtre = id">{{ t }}</button></div>
          <table><thead><tr><th scope="col">Joueur</th><th scope="col">Parties</th><th scope="col">Victoires</th><th scope="col">Record</th></tr></thead><tbody><tr v-for="s in stats" :key="s.nom"><td>{{ s.nom }}</td><td>{{ s.jouees }}</td><td>{{ s.victoires }}</td><td>{{ s.record }}</td></tr></tbody></table>
          <section class="bloc"><p v-if="records.billet">Plus gros billet réussi : <b>{{ records.billet.meilleur }} points, {{ records.billet.nom }}</b></p><p v-if="records.rates">Le plus de billets ratés en une partie : <b>{{ records.rates.rates }}, {{ records.rates.nom }}</b></p><p>Meilleur score : <b>{{ records.score.total }} points, {{ records.score.nom }}</b></p></section>
          <section class="stack"><h2 class="sub">Parties</h2>
            <article v-for="p in liste" :key="p.id" class="partie"><b>{{ new Date(p.date + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) }}, {{ CARTES[p.carte].nom }}</b><p>{{ p.joueurs.map((x) => `${x.nom} ${x.total}`).join(', ') }}</p>
              <div v-if="demande === p.id" class="deux"><button class="btn main" @click="supprimer(p.id)">Supprimer</button><button class="btn" @click="demande = ''">Retour</button></div><button v-else class="back" @click="demande = p.id">Supprimer</button></article>
          </section>
        </template>
        <section class="stack"><h2 class="sub">Garder le carnet</h2><p>Les parties restent sur ce téléphone. Sur iPhone, Safari peut les effacer après une longue absence : fais une sauvegarde de temps en temps.</p><div class="deux"><button class="btn" :disabled="!parties.length" @click="exporter">Sauvegarder</button><button class="btn" @click="fichier?.click()">Restaurer</button></div><input ref="fichier" type="file" accept=".json,application/json" hidden @change="importer"></section>
      </template>

      <!-- Aide -->
      <template v-else>
        <h1 class="title">Aide-mémoire</h1>
        <div class="choix" role="group" aria-label="Plateau"><button v-for="(c, id) in CARTES" :key="id" class="btn" :aria-pressed="carteAide === id" @click="carteAide = id">{{ c.nom }}</button></div>
        <section v-for="a in AIDE[carteAide]" :key="a.titre" class="stack regle"><h2 class="sub">{{ a.titre }}</h2><ul><li v-for="t in a.points" :key="t">{{ t }}</li></ul></section>
      </template>
    </div>
    <nav aria-label="Rubriques"><button v-for="[id, t] in [['partie', 'Partie'], ['carnet', 'Carnet'], ['aide', 'Aide']]" :key="id" :aria-current="onglet === id ? 'page' : undefined" @click="aller(id)">{{ t }}</button></nav>
  </main>
</template>

<script setup lang="ts">
const CLE = 'aventuriers-du-rail';
const FILTRES = [['', 'Toutes'], ...Object.entries(CARTES).map(([id, c]) => [id, c.nom])];
type Regle = { titre: string; points: string[] };
const TOUR: Regle[] = [
  { titre: 'Ton tour : une seule action', points: ['Prendre 2 cartes Wagon. Une locomotive visible compte pour les deux.', 'Prendre une route, avec autant de cartes de sa couleur que de cases. Sur une route grise, choisis une seule couleur.', 'Piocher des billets.'] },
  { titre: 'Locomotives et ferries', points: ['La locomotive remplace n’importe quelle couleur.', 'Un ferry demande une locomotive par symbole locomotive de la route.', 'Si 3 des 5 cartes visibles sont des locomotives, on remplace les 5.'] },
];
const FIN = ['Quand un joueur a 2 wagons ou moins à la fin de son tour, chacun joue encore un tour, lui compris.', 'Billets réussis : tu gagnes leurs points. Billets ratés : tu les perds.', 'Le plus long chemin rapporte 10 points, à chacun en cas d’égalité.'];
const AIDE: Record<Carte, Regle[]> = {
  europe: [
    { titre: 'Mise en place', points: ['Chacun prend 45 wagons, 3 gares et 4 cartes Wagon. Cinq cartes Wagon sont posées face visible.', 'Chacun reçoit 1 billet long (fond bleu) et 3 billets normaux, et en garde au moins 2. Les billets écartés retournent dans la boîte.'] },
    ...TOUR,
    { titre: 'Billets et gares', points: ['En cours de partie, pioche 3 billets et gardes-en au moins 1.', 'Construire une gare est aussi une action : 1 carte pour la première, 2 de même couleur pour la deuxième, 3 pour la troisième.', 'Une gare permet d’utiliser une route d’un adversaire qui arrive dans cette ville, la même pour tous tes billets.'] },
    { titre: 'Tunnels', points: ['Pose tes cartes, puis retourne les 3 premières de la pioche.', 'Pour chaque carte de la couleur jouée et chaque locomotive retournée, ajoute une carte de cette couleur ou une locomotive.', 'Si tu ne peux pas ou ne veux pas, reprends tes cartes : ton tour est fini.'] },
    { titre: 'Routes doubles', points: ['Un joueur ne prend jamais les deux voies.', 'À 2 ou 3 joueurs, une seule des deux voies est utilisable.'] },
    { titre: 'Fin de partie', points: [...FIN, 'Chaque gare non construite rapporte 4 points.', 'À égalité de points : le plus de billets réussis, puis le moins de gares construites, puis le plus long chemin.'] },
  ],
  france: [
    { titre: 'Mise en place', points: ['Chacun prend 40 wagons, au lieu de 45, et 8 cartes Wagon. Les gares ne servent pas.', 'Chacun reçoit 5 billets et en garde au moins 3. Les billets écartés vont sous la pioche.', 'Trie les réglettes de voie ferrée par longueur à côté du plateau.'] },
    ...TOUR,
    { titre: 'Construire une voie', points: ['Quand tu prends des cartes Wagon, pose ensuite une réglette sur un projet de même longueur. Sa couleur devient celle de la route.', 'Une route se prend seulement si elle est construite. Les routes d’une case et les routes grises sont déjà prêtes.', 'Une voie construite bloque toutes celles qui la croisent.', 'Une fois la route prise, la réglette retourne dans la réserve.'] },
    { titre: 'Billets', points: ['En cours de partie, pioche 4 billets et gardes-en au moins 1.', 'Un pays voisin ou la Corse est un cul-de-sac : deux routes qui y mènent ne se rejoignent pas.'] },
    { titre: 'Routes doubles et triples', points: ['Un joueur ne prend jamais plus d’une de ces voies.', 'À 2 ou 3 joueurs, une seule est utilisable.'] },
    { titre: 'Fin de partie', points: [...FIN, 'Globetrotter : 15 points au joueur qui a réussi le plus de billets, et à ses ex æquo.'] },
  ],
};

const onglet = ref('partie');
const noms = ref<Record<string, string>>({});
const carte = ref<Carte>('europe');
const carteAide = ref<Carte>('europe');
const filtre = ref('');
const joueurs = ref<Joueur[]>([]);
const qui = ref(0);
const etape = ref(-1);
const parties = ref<Partie[]>([]);
const valeur = ref<number | ''>('');
const erreur = ref('');
const info = ref('');
const demande = ref('');
const fichier = ref<HTMLInputElement>();
let charge = false;

const train = (id: string) => TRAINS.find((t) => t.id === id)!;
const peint = (id: string) => ({ background: train(id).fond, color: train(id).texte, borderColor: train(id).fond });
const signe = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
const haut = () => nextTick(() => window.scrollTo(0, 0));
const aller = (id: string) => { onglet.value = id; carteAide.value = carte.value; filtre.value = ''; info.value = demande.value = erreur.value = ''; haut(); };

const plateau = computed(() => CARTES[carte.value]);
const j = computed(() => joueurs.value[qui.value]);
const billetOk = computed(() => Number.isInteger(valeur.value) && Number(valeur.value) > 0 && Number(valeur.value) <= 40);
const commencer = () => {
  const l = TRAINS.map((t) => nouveau((noms.value[t.id] ?? '').trim(), t.id)).filter((x) => x.nom);
  if (l.length < 2) erreur.value = 'Il faut au moins 2 joueurs.';
  else if (new Set(l.map((x) => x.nom.toLowerCase())).size < l.length) erreur.value = 'Chaque joueur doit avoir un prénom différent.';
  else { joueurs.value = l; qui.value = 0; erreur.value = info.value = ''; haut(); }
};
const billet = (s: number) => { j.value.billets.push(s * Number(valeur.value)); valeur.value = ''; };
const suivant = () => { erreur.value = manque(j.value, carte.value); if (!erreur.value) { qui.value++; valeur.value = ''; haut(); } };
const vider = () => { joueurs.value = []; etape.value = -1; qui.value = 0; demande.value = erreur.value = ''; valeur.value = ''; haut(); };
const podium = () => {
  const i = joueurs.value.findIndex((x) => manque(x, carte.value));
  if (i >= 0) { qui.value = i; erreur.value = manque(joueurs.value[i], carte.value); return; }
  erreur.value = ''; etape.value = 0; haut();
};

const plan = computed(() => (joueurs.value.length ? etapes(joueurs.value, carte.value) : []));
const finie = computed(() => etape.value >= plan.value.length);
const resultat = computed(() => classement(joueurs.value, carte.value));
const gagnants = computed(() => { const g = resultat.value.filter((r) => r.gagne).map((r) => r.nom); return `${g.join(' et ')} ${g.length > 1 ? 'gagnent' : 'gagne'} !`; });
const voies = computed(() => {
  const max = Math.max(1, ...resultat.value.map((r) => r.total), ...joueurs.value.map(pointsRoutes));
  const l = joueurs.value.map((x, i) => {
    const points = plan.value.slice(0, etape.value + 1).reduce((a, e) => a + e.gains[i], 0);
    return { nom: x.nom, couleur: x.couleur, points, gain: plan.value[etape.value]?.gains[i] ?? 0, part: Math.min(100, Math.max(3, (points / max) * 100)) };
  });
  return finie.value ? resultat.value.map((r) => l.find((v) => v.nom === r.nom)!) : l;
});
const enregistrer = () => {
  const d = new Date();
  parties.value.push({ id: d.getTime().toString(36) + Math.random().toString(36).slice(2, 6), date: new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), carte: carte.value, joueurs: resultat.value });
  vider(); aller('carnet'); info.value = 'Partie enregistrée.';
};

const vues = computed(() => parties.value.filter((p) => !filtre.value || p.carte === filtre.value));
const liste = computed(() => vues.value.map((p, i) => ({ ...p, i })).sort((a, b) => b.date.localeCompare(a.date) || b.i - a.i));
const stats = computed(() => {
  const m = new Map<string, { nom: string; jouees: number; victoires: number; record: number }>();
  for (const p of vues.value) for (const x of p.joueurs) {
    const k = x.nom.toLowerCase(), s = m.get(k) ?? { nom: x.nom, jouees: 0, victoires: 0, record: x.total };
    s.jouees++; if (x.gagne) s.victoires++; s.record = Math.max(s.record, x.total); m.set(k, s);
  }
  return [...m.values()].sort((a, b) => b.victoires - a.victoires || b.record - a.record);
});
const records = computed(() => {
  const l = vues.value.flatMap((p) => p.joueurs), top = (k: 'total' | 'meilleur' | 'rates') => l.reduce((a, b) => (b[k] > a[k] ? b : a));
  return { score: top('total'), billet: top('meilleur').meilleur ? top('meilleur') : null, rates: top('rates').rates ? top('rates') : null };
});
const supprimer = (id: string) => { parties.value = parties.value.filter((p) => p.id !== id); demande.value = filtre.value = ''; info.value = 'Partie supprimée.'; haut(); };

const exporter = async () => {
  const f = new File([JSON.stringify({ app: CLE, parties: parties.value })], 'carnet-aventuriers-du-rail.json', { type: 'application/json' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (e) { if ((e as Error).name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
};
const importer = async (e: Event) => {
  const el = e.target as HTMLInputElement, f = el.files?.[0]; if (!f) return;
  let l: Partie[] | null = null;
  try { const d = JSON.parse(await f.text()); if (d.app === CLE) l = d.parties.filter(partieValide); } catch { /* fichier illisible */ }
  el.value = '';
  if (!l) info.value = 'Ce fichier n’est pas une sauvegarde de ce carnet.';
  else { const ids = new Set(parties.value.map((p) => p.id)), n = l.filter((p) => !ids.has(p.id)); parties.value.push(...n); info.value = n.length ? `Parties ajoutées : ${n.length}.` : 'Ces parties étaient déjà dans le carnet.'; }
  haut();
};

watch([joueurs, qui, etape, carte, noms, parties], () => {
  if (!charge) return;
  try { localStorage.setItem(CLE, JSON.stringify({ joueurs: joueurs.value, qui: qui.value, etape: etape.value, carte: carte.value, noms: noms.value, parties: parties.value })); } catch { info.value = 'Ce téléphone refuse d’enregistrer. Quitte la navigation privée ou libère de la place.'; }
}, { deep: true });
useHead({ title: 'Les Aventuriers du Rail' });
onMounted(() => {
  try {
    const d = JSON.parse(localStorage.getItem(CLE) ?? 'null');
    if (d) { parties.value = d.parties.filter(partieValide); noms.value = d.noms; carte.value = d.carte; joueurs.value = d.joueurs; qui.value = d.qui; etape.value = d.etape; }
  } catch { /* rien à reprendre */ }
  nextTick(() => { charge = true; });
});
</script>

<style scoped>
.page { padding-bottom: 76px; }
.ligne { display: grid; grid-template-columns: 84px 1fr; gap: 10px; }
.pion { display: grid; place-items: center; border-radius: 10px; font-weight: 700; }
.err { color: var(--accent); font-weight: 700; }
.bloc { background: var(--soft); border-radius: 10px; padding: 14px; display: grid; gap: 6px; }
.haut { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.haut > * { min-width: 0; overflow-wrap: anywhere; }
.onglets { display: flex; gap: 6px; position: sticky; top: 0; z-index: 2; background: var(--bg); padding: 8px 0; }
.onglets .btn { flex: 1 1 0; min-width: 0; padding-inline: 6px; border-width: 2px; }
.route { display: grid; grid-template-columns: 1fr 48px 48px 26px 48px; gap: 6px; align-items: center; }
.wagons { display: flex; gap: 2px; }
.wagons i { flex: 0 1 18px; height: 14px; border-radius: 3px; }
.rond { padding: 0; font-size: 24px; background: var(--soft); }
.nb { text-align: center; font-size: 20px; }
.ajout { display: grid; grid-template-columns: 1fr auto auto; gap: 8px; }
.billets { display: flex; flex-wrap: wrap; gap: 8px; }
.billets button { min-width: 60px; min-height: 44px; font-weight: 700; background: var(--soft); border: 2px solid #2c7f45; border-radius: 6px; }
.billets .rate { border: 2px dashed var(--accent); color: var(--accent); }
.choix { display: flex; gap: 8px; }
.choix .btn { flex: 1; font-size: 20px; }
.choix [aria-pressed="true"] { background: var(--ink); color: var(--bg); }
.aide { font-weight: 500; }
.deux { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.course { display: grid; gap: 20px; }
.score { font-size: 32px; line-height: 1; font-variant-numeric: tabular-nums; }
em { font-style: normal; font-weight: 700; margin-right: 8px; }
em.rate { color: var(--accent); }
.voie { height: 26px; margin-top: 6px; border-block: 2px solid var(--ink); background: repeating-linear-gradient(90deg, var(--line) 0 4px, transparent 4px 14px); }
.train { height: 100%; border-radius: 0 10px 10px 0; transition: width .9s cubic-bezier(.3, .8, .3, 1); box-shadow: inset 0 0 0 1px #ffffff40; }
table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
th, td { padding: 10px 4px; border-bottom: 1px solid var(--line); text-align: right; }
th:first-child, td:first-child { text-align: left; overflow-wrap: anywhere; }
.partie { border-bottom: 1px solid var(--line); padding-bottom: 6px; }
.regle ul { list-style: disc; padding-left: 20px; display: grid; gap: 6px; }
nav { position: fixed; inset: auto 0 0; display: grid; grid-template-columns: repeat(3, 1fr); background: var(--bg); border-top: 1px solid var(--line); padding-bottom: env(safe-area-inset-bottom); }
nav button { min-height: 60px; font-weight: 700; border-top: 4px solid transparent; }
nav [aria-current] { border-color: var(--accent); }
</style>
