<template>
  <div class="wrap maitre">
    <button class="btn son" @click="son = !son">{{ son ? 'Couper la musique' : 'Mettre la musique' }}</button>
    <p v-if="!lien" class="bandeau" role="status">Connexion en cours…</p>

    <template v-if="p.phase === 'salle'">
      <h1 class="title">Scannez pour jouer</h1>
      <div class="invite"><div class="qr" v-html="qr" /><div class="stack"><p>Ou entrez ce code sur la page du jeu</p><p class="code">{{ code }}</p><button class="btn" @click="copier">{{ copie }}</button></div></div>
      <section class="stack">
        <h2 class="sub">{{ p.candidats.length ? `Dans la salle : ${p.candidats.length}` : 'En attente des candidats' }}</h2>
        <ul class="stack"><li v-for="c in p.candidats" :key="c.id" class="joueur"><b>{{ c.nom }}</b><button class="retirer" @click="retirer(c.id)">Retirer</button></li></ul>
      </section>
      <button class="btn main" :disabled="!p.candidats.length" @click="suivante">Lancer la première question</button>
      <p v-if="p.regle === 'tele'">Une erreur élimine : le candidat repart avec le dernier palier, {{ euros(5) }} ou {{ euros(10) }}. Il peut aussi s’arrêter avant de répondre.</p>
      <p v-else>Une bonne réponse fait monter d’un échelon. Une erreur ne fait rien perdre, et personne n’est éliminé.</p>
    </template>

    <template v-else-if="p.phase === 'fin'">
      <h1 class="title">{{ gagnants }}</h1>
      <Classement :candidats="p.candidats" bilan />
      <button class="btn main" @click="rejouer">Rejouer avec les mêmes candidats</button>
      <button class="btn" @click="terminer">Terminer la partie</button>
    </template>

    <template v-else>
      <div class="tete">
        <Sablier v-if="p.fin" :secondes="secondes" :duree="p.duree" />
        <div><h1 class="sub">Question {{ p.n }} sur 15</h1><p role="status">{{ etat }}</p></div>
      </div>
      <template v-if="p.q">
        <p class="question">{{ p.q.t }}</p>
        <div class="propositions"><div v-for="(r, i) in p.q.r" :key="i" class="reponse" :class="{ juste: p.phase === 'reponse' && i === p.juste }"><b>{{ LETTRES[i] }}</b><span>{{ r }}</span></div></div>
      </template>
      <p v-else-if="p.phase === 'question'" class="question">{{ p.attente ? 'Lis la question et les quatre réponses de ta carte.' : 'Les candidats répondent.' }}</p>

      <template v-if="p.phase === 'question'">
        <button v-if="p.attente" class="btn main" @click="laisserRepondre">{{ p.duree ? 'J’ai fini de lire, lancer le chrono' : 'J’ai fini de lire, laisser répondre' }}</button>
        <button v-else-if="p.q" class="btn main" @click="revele(p.juste!)">Révéler la bonne réponse</button>
        <section v-else class="stack"><h2 class="sub">Quelle est la bonne réponse sur ta carte ?</h2><div class="quatre"><button v-for="(l, i) in LETTRES" :key="l" class="btn" @click="revele(i)">{{ l }}</button></div></section>
        <ul class="stack">
          <li v-for="c in actifs(p)" :key="c.id" class="joueur"><b>{{ c.nom }}</b><span v-if="jokerDe(c)">{{ jokerDe(c) }}</span><span class="gain">{{ p.attente ? 'Écoute' : c.rep === null ? 'Réfléchit' : 'A répondu' }}</span></li>
        </ul>
        <button v-if="p.q" class="btn" @click="poserQuestion(p.n)">Changer de question</button>
      </template>
      <template v-else>
        <button class="btn main" @click="suivante">{{ !derniere(p) ? 'Question suivante' : 'Voir le classement final' }}</button>
        <Classement :candidats="p.candidats" :juste="p.juste" />
        <section v-if="!p.q" class="stack"><p>Tu t’es trompé de lettre ? Corrige-la :</p><div class="quatre"><button v-for="(l, i) in LETTRES" :key="l" class="btn" :class="{ main: i === p.juste }" @click="revele(i)">{{ l }}</button></div></section>
      </template>

      <button class="btn" @click="invite = !invite">{{ invite ? 'Cacher le QR code' : 'Inviter un retardataire' }}</button>
      <div v-if="invite" class="invite"><div class="qr" v-html="qr" /><p class="code">{{ code }}</p></div>
      <div v-if="demande" class="stack"><p>Arrêter ici et voir les gains de chacun ?</p><div class="deux"><button class="btn main" @click="finir">Voir les gains</button><button class="btn" @click="demande = false">Retour</button></div></div>
      <button v-else class="btn" @click="demande = true">Fin de partie</button>
    </template>
  </div>
</template>

<script setup lang="ts">
import Classement from '@/components/QVGDM/Classement.vue';
import Sablier from '@/components/QVGDM/Sablier.vue';
import { JOKERS, LETTRES, actifs, arreter, candidat, classement, derniere, euros, jouerJoker, nouvellePartie, ouvrir, poser, reveler, tirer, vue, type Candidat, type Joker, type Partie } from '@/utils/millions';
import { creerMusique, type Ambiance } from '@/utils/musique';
import { ouvrirSalon, qrSvg, type Salon } from '@/utils/salon';

const props = defineProps<{ code: string; depart: Partie }>();
const emit = defineEmits<{ termine: [] }>();
const p = ref<Partie>(props.depart);
const lien = ref(false);
const qr = ref('');
const copie = ref('Copier le lien');
const invite = ref(false);
const demande = ref(false);
const maintenant = ref(Date.now());
let salon: Salon | undefined;
let niveaux: string[][][] = [];
let horloge: ReturnType<typeof setInterval>;

const musique = creerMusique();
const son = ref(true);
try { son.value = localStorage.getItem('millions-son') !== 'non'; } catch { /* réglage par défaut */ }
const ambiance = computed<Ambiance>(() => {
  if (p.value.phase === 'salle') return 'salle';
  if (p.value.phase === 'fin') return 'victoire';
  if (p.value.phase === 'reponse') return p.value.candidats.some((c) => c.rep === p.value.juste) ? 'juste' : 'faux';
  return p.value.attente ? 'lecture' : 'suspense';
});
watch([ambiance, son], () => {
  if (son.value) musique.jouer(ambiance.value);
  else musique.arreter();
  try { localStorage.setItem('millions-son', son.value ? 'oui' : 'non'); } catch { /* stockage bloqué */ }
}, { immediate: true });

const adresse = () => `${location.origin}/QVGDM#${props.code}`;
const secondes = computed(() => Math.max(0, Math.ceil(((p.value.fin ?? 0) - maintenant.value) / 1000)));
const repondu = computed(() => actifs(p.value).filter((c) => c.rep !== null).length);
const etat = computed(() => {
  if (p.value.phase === 'reponse') return `La bonne réponse était ${LETTRES[p.value.juste!]}.`;
  if (p.value.attente) return 'Les téléphones attendent la fin de ta lecture.';
  if (repondu.value === actifs(p.value).length) return repondu.value ? 'Tout le monde a répondu.' : 'Plus personne ne joue cette question.';
  return `${p.value.clos ? 'Temps écoulé. ' : ''}${repondu.value} ${repondu.value > 1 ? 'réponses' : 'réponse'} sur ${actifs(p.value).length}`;
});
const gagnants = computed(() => {
  const g = classement(p.value.candidats).filter((c) => c.rang === 1);
  return g.length === 1 ? `${g[0].nom} gagne avec ${euros(g[0].niv)}` : `Égalité à ${euros(g[0]?.niv ?? 0)}`;
});
const jokerDe = (c: Candidat) => (Object.keys(c.jokers) as Joker[]).filter((j) => c.jokers[j] === p.value.n).map((j) => JOKERS[j]).join(', ');

// Seul endroit qui diffuse l'état : enregistré ici, puis envoyé sans la bonne réponse.
const publier = () => {
  p.value.v = Math.max(Date.now(), p.value.v + 1);
  try { localStorage.setItem('millions-maitre', JSON.stringify({ code: props.code, partie: p.value })); } catch { /* stockage plein ou bloqué */ }
  salon?.envoyer(vue(p.value), true);
};
const nomLibre = (nom: string) => {
  const pris = (x: string) => p.value.candidats.some((c) => c.nom.toLowerCase() === x.toLowerCase());
  let n = 1;
  let essai = nom;
  while (pris(essai)) essai = `${nom} ${++n}`;
  return essai;
};
const recevoir = (m: any) => {
  const c = p.value.candidats.find((x) => x.id === m.id);
  if (m.type === 'join' && !c && /^[a-f0-9]{12}$/.test(m.id) && !p.value.retires.includes(m.id) && p.value.candidats.length < 30) p.value.candidats.push(candidat(m.id, nomLibre(String(m.nom ?? '').trim().slice(0, 20) || 'Candidat')));
  else if (m.type === 'arret' && c && m.essai === p.value.essai) { if (!arreter(p.value, c)) return; }
  else if (m.type === 'rep' && c && m.essai === p.value.essai && p.value.phase === 'question' && !p.value.clos && !p.value.attente && !c.sorti && c.rep === null && [0, 1, 2, 3].includes(m.rep) && !c.caches.includes(m.rep)) c.rep = m.rep;
  else if (m.type === 'joker' && c && m.essai === p.value.essai && Object.hasOwn(JOKERS, m.joker)) { if (!jouerJoker(p.value, c, m.joker)) return; }
  else if (m.type !== 'salut') return;
  publier();
};
const lireVues = (): string[] => { try { return JSON.parse(localStorage.getItem('millions-vues') ?? '[]'); } catch { return []; } };
const poserQuestion = (n: number) => {
  if (p.value.theme === 'cartes') poser(p.value, n, null);
  else {
    const t = tirer(niveaux, n, lireVues());
    try { localStorage.setItem('millions-vues', JSON.stringify(t.vues)); } catch { /* idem */ }
    poser(p.value, n, t);
  }
  maintenant.value = Date.now();
  publier();
};
const suivante = async () => {
  if (derniere(p.value)) return finir();
  if (!niveaux.length && p.value.theme !== 'cartes') niveaux = (await import('@/data/questions')).QUESTIONS[p.value.theme];
  invite.value = false;
  poserQuestion(p.value.n + 1);
};
const finir = () => { p.value.phase = 'fin'; p.value.fin = null; demande.value = false; publier(); };
const laisserRepondre = () => { ouvrir(p.value); maintenant.value = Date.now(); publier(); };
const revele = (i: number) => { reveler(p.value, i); publier(); };
const retirer = (id: string) => { p.value.retires.push(id); p.value.candidats = p.value.candidats.filter((c) => c.id !== id); publier(); };
const rejouer = () => { const { v, essai, theme, duree, lecture, regle, candidats, retires } = p.value; p.value = { ...nouvellePartie(theme, duree, lecture, regle, candidats, retires), v, essai }; publier(); };
const terminer = () => {
  p.value.phase = 'fin';
  p.value.ferme = true;
  publier();
  const s = salon;
  salon = undefined;
  setTimeout(() => s?.fermer(), 500);
  localStorage.removeItem('millions-maitre');
  emit('termine');
};
const copier = async () => {
  try { await navigator.clipboard.writeText(adresse()); copie.value = 'Lien copié'; } catch { copie.value = adresse(); }
  setTimeout(() => { copie.value = 'Copier le lien'; }, 2500);
};

onMounted(async () => {
  horloge = setInterval(() => {
    maintenant.value = Date.now();
    // Rappel régulier : un téléphone qui a raté un message se remet à jour, et sait que l'animateur est là.
    if (maintenant.value - p.value.v > 4000) publier();
    // Trois secondes de grâce pour les réponses parties au dernier moment.
    if (p.value.phase === 'question' && p.value.fin && !p.value.clos && maintenant.value > p.value.fin + 3000) { p.value.clos = true; publier(); }
  }, 250);
  if (p.value.theme !== 'cartes') niveaux = (await import('@/data/questions')).QUESTIONS[p.value.theme];
  qrSvg(adresse()).then((s) => { qr.value = s; }).catch(() => {});
  salon = await ouvrirSalon('millions', props.code, true, recevoir, (ok) => { lien.value = ok; if (ok) publier(); });
  if (salon.ouvert()) publier();
});
onBeforeUnmount(() => { clearInterval(horloge); musique.fermer(); salon?.fermer(); });
</script>

<style>
.bandeau { background: var(--accent); color: var(--on); border-radius: 10px; padding: 8px 14px; font-weight: 700; text-align: center; }
.code { font-weight: 700; font-size: 32px; line-height: 1; letter-spacing: .06em; color: var(--accent); }
.invite { display: grid; grid-template-columns: minmax(0, 190px) 1fr; gap: 16px; align-items: center; }
.qr { background: #fff; border-radius: 10px; aspect-ratio: 1; overflow: hidden; }
.qr svg { width: 100%; height: 100%; display: block; }
.tete { display: flex; align-items: center; gap: 16px; }
.question { font-weight: 700; font-size: 26px; line-height: 1.25; text-wrap: balance; }
.propositions { display: grid; gap: 10px; }
.deux { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.quatre { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.quatre .btn { font-size: 22px; }
.son { justify-self: end; min-height: 44px; font-size: 15px; }
.retirer { min-height: 44px; padding: 0 4px; text-decoration: underline; text-underline-offset: 3px; }
/* Sur une télé ou un ordinateur, la question se lit de loin. */
@media (min-width: 900px) {
  .wrap.maitre { max-width: 960px; }
  .maitre .invite { grid-template-columns: 320px 1fr; }
  .maitre .code { font-size: 64px; }
  .maitre .question { font-size: 40px; }
  .maitre .propositions { grid-template-columns: 1fr 1fr; gap: 16px; }
  .maitre .reponse { font-size: 26px; min-height: 84px; }
}
</style>
