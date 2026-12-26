<template>
  <p v-if="!connecte" class="wrap">Connexion en cours…</p>
  <WaitingRoom v-else-if="!lancee" :game-id="gameId" :is-game-master="isGameMaster" :players="joueurs" @start="envoyer({ type: 'startGame' })" />

  <!-- Maître du jeu -->
  <div v-else-if="isGameMaster" class="wrap">
    <div class="tete"><div class="sablier" :style="{ '--p': (temps / DUREE) * 100 + '%' }"><b>{{ temps }}</b></div><h1 class="sub">Partie {{ gameId }}</h1></div>
    <div class="deux">
      <button class="btn" :class="{ main: !tourne }" @click="envoyer({ type: tourne ? 'stopTimer' : 'startTimer' })">{{ tourne ? 'Arrêter le sablier' : 'Lancer le sablier' }}</button>
      <button class="btn" @click="envoyer({ type: 'nextQuestion' })">Question suivante</button>
    </div>
    <section class="stack">
      <h2 class="sub">Réponses des candidats</h2>
      <p v-if="!candidats.length">Personne n’a encore répondu.</p>
      <ul class="stack">
        <li v-for="c in candidats" :key="c.nom" class="joueur"><b>{{ c.nom }}</b><span class="lettre" :class="juste && c.rep ? (c.rep === juste ? 'ok' : 'ko') : ''">{{ c.rep || 'Réfléchit' }}</span></li>
      </ul>
    </section>
    <section class="stack">
      <h2 class="sub">Révéler la bonne réponse</h2>
      <div class="quatre"><button v-for="l in LETTRES" :key="l" class="btn" :class="{ main: l === juste }" @click="envoyer({ type: 'reponse', reponse: l })">{{ l }}</button></div>
    </section>
    <div v-if="fin" class="stack"><p>Terminer la partie pour tout le monde ?</p><div class="deux"><button class="btn main" @click="envoyer({ type: 'close' })">Terminer</button><button class="btn" @click="fin = false">Retour</button></div></div>
    <button v-else class="btn" @click="fin = true">Fin de partie</button>
  </div>

  <!-- Candidat -->
  <div v-else class="wrap jeu">
    <div class="sablier grand" :style="{ '--p': (temps / DUREE) * 100 + '%' }"><b>{{ temps }}</b></div>
    <h1 class="title" role="status">{{ message }}</h1>
    <div class="reponses">
      <button v-for="l in LETTRES" :key="l" class="reponse grosse" :class="classe(l)" :disabled="!peutRepondre" @click="choix = l"><b>{{ l }}</b></button>
    </div>
    <div v-if="choix && peutRepondre" class="stack dernier">
      <p class="sub">Réponse {{ choix }}. C’est ton dernier mot&nbsp;?</p>
      <div class="deux"><button class="btn main" @click="confirmer">Oui</button><button class="btn" @click="choix = ''">Non</button></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Socket } from 'socket.io-client';
import WaitingRoom from '@/components/QVGDM/WaitingRoom.vue';

const props = defineProps<{ gameId: string; playerName: string; isGameMaster: boolean }>();
const LETTRES = ['A', 'B', 'C', 'D'];
const DUREE = 60;

const connecte = ref(false);
const lancee = ref(false);
const joueurs = ref<{ name: string; isGameMaster: boolean }[]>([]);
const reponses = ref<Record<string, string>>({});
const posee = ref(false);
const tourne = ref(false);
const temps = ref(DUREE);
const juste = ref('');
const choix = ref('');
const envoyee = ref(false);
const fin = ref(false);
let socket: Socket | undefined;
let horloge: ReturnType<typeof setInterval> | undefined;

const envoyer = (m: Record<string, unknown>) => socket?.emit('message', JSON.stringify({ gameId: props.gameId, ...m }));
const candidats = computed(() => [...new Set([...joueurs.value.filter((j) => !j.isGameMaster).map((j) => j.name), ...Object.keys(reponses.value)])].map((nom) => ({ nom, rep: reponses.value[nom] })));
const peutRepondre = computed(() => tourne.value && !envoyee.value && !juste.value);
const message = computed(() => {
  if (juste.value) return !envoyee.value ? `C’était la réponse ${juste.value}` : choix.value === juste.value ? 'Bonne réponse !' : 'Mauvaise réponse';
  if (envoyee.value) return 'Réponse enregistrée';
  if (tourne.value) return 'Quelle est ta réponse ?';
  if (!temps.value) return 'Temps écoulé';
  return posee.value ? 'Écoute bien la question' : 'La première question arrive';
});
const classe = (l: string) => (juste.value ? (l === juste.value ? 'juste' : envoyee.value && l === choix.value ? 'fausse' : '') : l === choix.value ? 'choisie' : '');
const confirmer = () => {
  envoyee.value = true;
  envoyer({ type: 'buttonPress', id: props.playerName, name: props.playerName, button: choix.value });
};
const arreter = () => { clearInterval(horloge); tourne.value = false; };
const demarrer = () => {
  arreter(); // le serveur envoie le message une fois par joueur : une seule horloge
  temps.value = DUREE;
  tourne.value = true;
  horloge = setInterval(() => { if (--temps.value <= 0) { temps.value = 0; arreter(); } }, 1000);
};
const remettre = () => {
  arreter();
  posee.value = true;
  temps.value = DUREE;
  juste.value = choix.value = '';
  envoyee.value = false;
  reponses.value = {};
};

onMounted(() => {
  if (!props.playerName) return navigateTo('/QVGDM/jeu/join', { replace: true });
  try { const g = JSON.parse(localStorage.getItem('gameStarted') ?? 'null'); lancee.value = g?.gameId === props.gameId && !!g?.started; } catch { /* rien à reprendre */ }
  socket = connecter();
  socket.on('connect', () => {
    connecte.value = true;
    envoyer({ type: 'register', id: props.playerName, name: props.playerName, isGameMaster: props.isGameMaster });
  });
  socket.on('disconnect', () => { connecte.value = false; });
  socket.on('close', () => { localStorage.removeItem('gameStarted'); navigateTo('/QVGDM'); });
  socket.on('btnClicked', (m: string) => { const d = JSON.parse(m); reponses.value[d.name] = d.button; });
  socket.on('message', (m: string) => {
    const d = JSON.parse(m);
    if (d.gameId && d.gameId !== props.gameId) return;
    if (d.type === 'playerList') {
      const nouveau = d.players.some((p: { name: string }) => !joueurs.value.some((j) => j.name === p.name));
      joueurs.value = d.players;
      if (nouveau && lancee.value && props.isGameMaster) envoyer({ type: 'startGame' }); // un retardataire entre dans la partie
    } else if (d.type === 'startGame') {
      localStorage.setItem('gameStarted', JSON.stringify({ gameId: props.gameId, started: true }));
      lancee.value = true;
    } else if (d.type === 'nextQuestion') remettre();
    else if (d.type === 'startTimer') demarrer();
    else if (d.type === 'stopTimer') arreter();
    else if (d.type === 'reponse') { arreter(); juste.value = d.reponse; }
  });
});
onBeforeUnmount(() => { clearInterval(horloge); socket?.disconnect(); });
</script>

<style scoped>
.tete { display: flex; align-items: center; gap: 16px; }
.sablier { width: 76px; aspect-ratio: 1; flex: none; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(closest-side, var(--bg) 80%, transparent 82%), conic-gradient(var(--accent) var(--p), var(--soft) 0); font-size: 28px; font-variant-numeric: tabular-nums; }
.sablier.grand { width: 132px; font-size: 52px; margin: 0 auto; }
.jeu { text-align: center; }
.reponses, .deux { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.quatre { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.quatre .btn { font-size: 22px; }
.reponse.grosse { min-height: 104px; justify-content: center; font-size: 44px; }
.lettre { font-weight: 700; padding: 2px 12px; border-radius: 8px; }
.lettre.ok { background: #1f8f4e; }
.lettre.ko { background: #b3261e; }
.dernier { position: sticky; bottom: 12px; background: var(--bg); border: 1px solid var(--line); border-radius: 14px; padding: 16px; }
</style>
