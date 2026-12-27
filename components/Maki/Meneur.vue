<template>
  <div class="wrap">
    <p v-if="!lien" class="bandeau" role="status">Connexion en cours…</p>

    <template v-if="p.phase === 'salle'">
      <h1 class="title">Scannez pour jouer</h1>
      <div class="invite"><div class="qr" v-html="qr" /><div class="stack"><p>Ou entrez ce code sur la page du jeu</p><p class="code">{{ code }}</p><button class="btn" @click="copier">{{ copie }}</button></div></div>
      <section class="stack">
        <h2 class="sub">{{ p.joueurs.length > 1 ? `Autour de la table : ${p.joueurs.length}` : 'En attente des autres joueurs' }}</h2>
        <ul class="stack"><li v-for="j in p.joueurs" :key="j.id" class="joueur"><b>{{ j.nom }}</b><button v-if="j.id !== moi" class="retirer" @click="retirer(j.id)">Retirer</button><span v-else>Toi</span></li></ul>
      </section>
      <label v-if="p.source === 'boite'" class="field">Lettre de la manche<select v-model="lettre" class="input"><option value="">Le dé de l’app</option><option v-for="l in ALPHABET" :key="l">{{ l }}</option></select></label>
      <button class="btn main" :disabled="p.joueurs.length < 2" @click="jouer(1)">Lancer le dé</button>
      <Regles />
    </template>

    <template v-else>
      <Table :p="copieVue" :moi="moi" :code="code" :echeance="p.fin" :maintenant="maintenant" @msg="(m) => recevoir({ ...m, id: moi })" />

      <template v-if="p.phase === 'votes'">
        <section v-if="fusionnables.length > 1" class="stack">
          <button v-if="!choix" class="contester" @click="choix = []">Deux réponses veulent dire la même chose ?</button>
          <template v-else>
            <p>Coche les réponses identiques : elles vaudront 1 point chacune.</p>
            <label v-for="g in fusionnables" :key="g.cle" class="option"><input v-model="choix" type="checkbox" :value="g.cle"><b>{{ g.texte }}</b></label>
            <div class="deux"><button class="btn main" :disabled="choix.length < 2" @click="fusionner">Regrouper</button><button class="btn" @click="choix = null">Annuler</button></div>
          </template>
        </section>
        <button v-if="p.fusions[p.cat]?.length" class="contester" @click="separer">Séparer les réponses regroupées</button>
        <button class="btn main" @click="avancer">{{ p.cat < NB - 1 ? 'Catégorie suivante' : 'Compter les points' }}</button>
        <button v-if="p.cat" class="btn" @click="aller(p.cat - 1)">Catégorie précédente</button>
      </template>
      <template v-else-if="p.phase === 'manche'">
        <label v-if="p.source === 'boite' && encore" class="field">Lettre de la prochaine manche<select v-model="lettre" class="input"><option value="">Le dé de l’app</option><option v-for="l in ALPHABET" :key="l">{{ l }}</option></select></label>
        <button class="btn main" @click="continuer">{{ encore ? (p.n >= p.manches ? 'Lancer la manche finale' : 'Manche suivante') : 'Voir le résultat' }}</button>
        <button class="btn" @click="p.phase = 'votes'; publier()">Revoir les réponses</button>
      </template>
      <button v-else-if="p.phase === 'creatif'" class="btn main" @click="depouiller(p); publier()">Voir le résultat</button>
      <template v-else-if="p.phase === 'fin'">
        <button class="btn main" @click="rejouer">Rejouer ensemble</button>
        <button class="btn" @click="quitter">Quitter la partie</button>
      </template>

      <details v-if="p.phase !== 'fin'" class="outils">
        <summary class="btn">Gérer la partie</summary>
        <div class="stack mes">
          <template v-if="p.phase === 'ecriture'"><button class="btn" @click="arreter">Arrêter le chrono maintenant</button><button class="btn" @click="jouer(p.n)">Relancer le dé pour cette manche</button></template>
          <div class="invite"><div class="qr" v-html="qr" /><p class="code">{{ code }}</p></div>
          <ul class="stack"><li v-for="j in p.joueurs.filter((x) => x.id !== moi)" :key="j.id" class="joueur"><b>{{ j.nom }}</b><button class="retirer" @click="retirer(j.id)">Retirer</button></li></ul>
          <div v-if="demande" class="stack"><p>Arrêter la partie ici ?</p><div class="deux"><button class="btn main" @click="finir">Arrêter</button><button class="btn" @click="demande = false">Continuer</button></div></div>
          <button v-else class="btn" @click="demande = true">Fin de partie</button>
        </div>
      </details>
    </template>
  </div>
</template>

<script setup lang="ts">
import Regles from '@/components/Maki/Regles.vue';
import Table from '@/components/Maki/Table.vue';
import { NB, clore, compter, depouiller, enTete, groupes, joue, joueur, lancer, nouvellePartie, piocher, suite, terminer, voter, vue, type Partie } from '@/utils/maki';
import { ouvrirSalon, qrSvg, type Salon } from '@/utils/salon';

const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const props = defineProps<{ code: string; depart: Partie }>();
const emit = defineEmits<{ termine: [] }>();
const p = ref<Partie>(props.depart);
const moi = props.depart.joueurs[0].id; // le meneur joue aussi, toujours premier de la liste
const lien = ref(false);
const qr = ref('');
const copie = ref('Copier le lien');
const lettre = ref('');
const demande = ref(false);
const choix = ref<string[] | null>(null);
const maintenant = ref(Date.now());
let salon: Salon | undefined;
let parti = false;
let sale = false;
let horloge: ReturnType<typeof setInterval>;

const copieVue = computed(() => vue(p.value));
const adresse = () => `${location.origin}/maki#${props.code}`;
const fusionnables = computed(() => groupes(p.value, p.value.cat).filter((g) => !g.defaut));
const encore = computed(() => !p.value.finalistes && (p.value.n < p.value.manches || enTete(p.value).length > 1));

const publier = () => {
  sale = false;
  p.value.v = Math.max(Date.now(), p.value.v + 1);
  try { localStorage.setItem('maki-meneur', JSON.stringify({ code: props.code, partie: p.value })); } catch { /* stockage plein ou bloqué */ }
  salon?.envoyer(vue(p.value), true);
};
const nomLibre = (nom: string) => {
  let n = 1;
  let essai = nom;
  while (p.value.joueurs.some((j) => j.nom.toLowerCase() === essai.toLowerCase())) essai = `${nom} ${++n}`;
  return essai;
};
const recevoir = (m: any) => {
  const j = p.value.joueurs.find((x) => x.id === m.id);
  if (m.type === 'salut') return publier();
  if (m.type === 'join') {
    if (j || !/^[a-f0-9]{12}$/.test(m.id) || p.value.retires.includes(m.id) || p.value.joueurs.length >= 12) return;
    p.value.joueurs.push(joueur(m.id, nomLibre(String(m.nom ?? '').trim().slice(0, 20) || 'Joueur')));
    return publier();
  }
  if (!j || m.essai !== p.value.essai) return;
  if (m.type === 'reps') {
    if (p.value.phase !== 'ecriture' || !joue(p.value, j.id) || !(m.rev > j.rev) || !Array.isArray(m.reps)) return;
    j.reps = Array.from({ length: NB }, (_, i) => String(m.reps[i] ?? '').slice(0, 60));
    j.rev = m.rev;
    const change = j.fini !== !!m.fini;
    j.fini = !!m.fini;
    sale = true;
    if (p.value.joueurs.every((x) => x.fini || !joue(p.value, x.id))) clore(p.value);
    if (change) publier();
  } else if (m.type === 'vote') { if (voter(p.value, j.id, m.cat, String(m.cle), !!m.ok)) publier(); }
  else if (m.type === 'coup' && p.value.phase === 'creatif' && j.points[p.value.n - 1] == null && p.value.finalistes?.includes(m.pour)) { p.value.coups[j.id] = m.pour; publier(); }
};

const jouer = async (n: number) => {
  let carte: string[] = [];
  if (p.value.source !== 'boite') {
    const { CATEGORIES } = await import('@/data/categories');
    let vues: string[] = [];
    try { vues = JSON.parse(localStorage.getItem('maki-vues') ?? '[]'); } catch { /* aucune */ }
    const t = piocher(CATEGORIES[p.value.source], vues);
    carte = t.carte;
    try { localStorage.setItem('maki-vues', JSON.stringify(t.vues)); } catch { /* stockage bloqué */ }
  }
  lancer(p.value, n, carte, lettre.value);
  lettre.value = '';
  choix.value = null;
  maintenant.value = Date.now();
  publier();
  scrollTo(0, 0);
};
const arreter = () => { p.value.fin = Date.now(); publier(); };
const aller = (cat: number) => { p.value.cat = cat; choix.value = null; publier(); scrollTo(0, 0); };
const avancer = () => {
  if (p.value.cat < NB - 1) return aller(p.value.cat + 1);
  compter(p.value);
  publier();
  scrollTo(0, 0);
};
const continuer = () => { if (suite(p.value)) jouer(p.value.n + 1); else publier(); };
const fusionner = () => {
  const ids = fusionnables.value.filter((g) => choix.value!.includes(g.cle)).flatMap((g) => g.ids);
  const reste = (p.value.fusions[p.value.cat] ?? []).filter((f) => !f.some((id) => ids.includes(id)));
  p.value.fusions[p.value.cat] = [...reste, ids];
  choix.value = null;
  publier();
};
const separer = () => { delete p.value.fusions[p.value.cat]; publier(); };
const retirer = (id: string) => {
  p.value.retires.push(id);
  p.value.joueurs = p.value.joueurs.filter((j) => j.id !== id);
  if (p.value.phase === 'ecriture' && p.value.joueurs.every((j) => j.fini || !joue(p.value, j.id))) clore(p.value);
  publier();
};
const finir = () => { demande.value = false; terminer(p.value, p.value.joueurs.some((j) => j.points.some((x) => x)) ? enTete(p.value) : []); publier(); };
const rejouer = () => { const { v, essai, source, duree, manches, joueurs, retires } = p.value; p.value = { ...nouvellePartie(source, duree, manches, joueurs, retires), v, essai }; publier(); };
const quitter = () => {
  p.value.ferme = true;
  publier();
  const s = salon;
  salon = undefined;
  setTimeout(() => s?.fermer(), 500);
  localStorage.removeItem('maki-meneur');
  emit('termine');
};
const copier = async () => {
  try { await navigator.clipboard.writeText(adresse()); copie.value = 'Lien copié'; } catch { copie.value = adresse(); }
  setTimeout(() => { copie.value = 'Copier le lien'; }, 2500);
};

onMounted(async () => {
  horloge = setInterval(() => {
    maintenant.value = Date.now();
    // Trois secondes de grâce pour les réponses parties au dernier moment.
    if (p.value.phase === 'ecriture' && p.value.fin && maintenant.value > p.value.fin + 3000) { clore(p.value); publier(); }
    else if (maintenant.value - p.value.v > (sale ? 900 : 4000)) publier();
  }, 100);
  qrSvg(adresse()).then((s) => { qr.value = s; }).catch(() => {});
  const s = await ouvrirSalon('maki', props.code, true, recevoir, (ok) => { lien.value = ok; if (ok) publier(); });
  if (parti) return s.fermer();
  salon = s;
  if (salon.ouvert()) publier();
});
onBeforeUnmount(() => { parti = true; clearInterval(horloge); salon?.fermer(); });
</script>
