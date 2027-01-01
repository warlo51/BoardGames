<template>
  <section class="salon">
    <div class="page">
      <header><h2>Jouer en ligne</h2><button @click="$emit('quitte')">{{ s ? 'Quitter le salon' : 'Retour' }}</button></header>
      <p v-if="l.probleme.value" class="alerte" role="alert">{{ l.probleme.value }}</p>

      <!-- entrer ou créer -->
      <template v-if="!l.actif.value">
        <label class="champ">Ton pseudo<input v-model="nom" maxlength="16" autocomplete="nickname" placeholder="Ton pseudo"></label>
        <div v-if="hoteGarde || inviteGarde" class="bloc"><h3>Partie en cours</h3><div class="rang">
          <button v-if="hoteGarde" class="fort" @click="$emit('revientHote')">Rouvrir mon salon {{ hoteGarde.code }}<small>{{ hoteGarde.salle.phase === 'jeu' && hoteGarde.coup ? `Partie gardée, ronde ${hoteGarde.coup.E.ronde}` : 'Le même code marche toujours' }}</small></button>
          <button v-if="inviteGarde" class="fort" @click="$emit('revientInvite')">Revenir dans la partie {{ inviteGarde.code }}<small>En tant que {{ inviteGarde.nom }}</small></button></div></div>
        <div class="deux">
          <form class="bloc" @submit.prevent="codeValide(saisi) && nom.trim() && $emit('rejoint', saisi, nom)"><h3>Rejoindre une partie</h3><p>L'hôte t'a donné un code à six caractères.</p><label class="champ">Code<input :value="saisi" class="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC234" @input="saisi = ($event.target as HTMLInputElement).value.toUpperCase().replace(/[^A-Z2-9]/g, '')"></label><button class="fort" :disabled="!codeValide(saisi) || !nom.trim()">Rejoindre</button></form>
          <div v-if="!code" class="bloc"><h3>Créer une partie</h3><p>Tu reçois un code et un lien à envoyer. Garde ta page ouverte : c'est elle qui tient la partie.</p><button class="fort" :disabled="!nom.trim()" @click="$emit('cree', nom)">Créer un salon</button></div>
        </div>
        <p v-if="!nom.trim()" class="note">Écris d'abord ton pseudo.</p>
      </template>

      <!-- recherche -->
      <div v-else-if="!s" class="bloc" role="status"><h3>Recherche de la partie {{ l.code.value }}…</h3><p v-if="long">Personne ne répond. Vérifie le code, et que l'hôte a toujours sa page ouverte. La recherche continue.</p></div>

      <!-- le salon -->
      <template v-else>
        <p v-if="!l.branche.value" class="alerte" role="status">Connexion perdue, nouvel essai en cours…</p><p v-else-if="!l.hoteLa.value" class="alerte" role="status">L'hôte n'est plus là. Le salon reprendra à son retour.</p>
        <div class="deux">
          <div class="bloc invite"><div><h3>Code du salon</h3><p class="grandcode">{{ s && l.code.value }}</p><button class="fort" @click="copie">{{ copiee ? 'Lien copié' : 'Copier le lien' }}</button><p v-if="echec" class="lien">{{ adresse }}</p></div><div v-if="qr" class="qr" aria-label="QR code du salon" v-html="qr" /></div>
          <div class="bloc"><h3>Joueurs <small>{{ s.joueurs.length }} sur {{ MAX_JOUEURS }}</small></h3><ul class="gens"><li v-for="j in s.joueurs" :key="j.id" :class="{ parti: !j.la }"><i :style="{ background: TEINTES_JOUEURS[j.coul] }" /><b>{{ j.nom }}</b><span>{{ [j.id === l.moi.value && 'toi', j.id === s.hote && 'hôte', !j.la && 'absent', heros(j.id) || 'sans héros'].filter(Boolean).join(', ') }}</span></li></ul></div>
        </div>

        <h3>Choisis tes héros <small>{{ pris }} choisi{{ pris > 1 ? 's' : '' }}, de deux à quatre en tout</small></h3><p role="status">{{ part }}</p>
        <ul class="troupe"><li v-for="[id, q] in permis" :key="id"><button :aria-pressed="s.qui[id] === l.moi.value" :disabled="!ouvert(id)" :style="de(id) ? { '--j': TEINTES_JOUEURS[de(id)!.coul] } : {}" :class="{ pris: de(id) }" @click="l.prendHeros(id, l.moi.value)"><img :src="lien(`heros/${id}-buste`)" alt=""><em v-if="de(id)" class="qui">{{ de(id)!.id === l.moi.value ? 'Toi' : de(id)!.nom }}</em><b>{{ q.nom }}</b><span>{{ q.role }}{{ s.choix.mode !== 'libre' && hote && camp ? `, niveau ${niveauDe(id)}` : '' }}</span><small>{{ q.effet }}</small></button><button class="voir" :aria-label="`Voir la fiche de ${q.nom}`" @click="fiche = id">Voir sa fiche</button></li></ul>
        <FicheHeros v-if="fiche" :id="fiche" :pris="s.qui[fiche] === l.moi.value" :permis="ouvert(fiche)" :note="pourquoi(fiche)" @va="fiche = $event" @ferme="fiche = ''" @choisit="l.prendHeros($event, l.moi.value)" />

        <div class="bloc"><h3>La partie</h3>
          <template v-if="hote">
            <div class="rang"><button :aria-pressed="c.mode === 'libre'" @click="regle({ mode: 'libre' })">Partie libre<small>Carte au choix</small></button><button :aria-pressed="c.mode === 'mission'" @click="regle({ mode: 'mission', mission: Math.min(c.mission, etape) })">{{ camp ? 'Ma campagne' : 'Nouvelle campagne' }}<small>{{ camp ? 'Ta sauvegarde avance pour l’équipe' : 'Commence à la mission 1' }}</small></button><button v-if="camp?.partie" :aria-pressed="c.mode === 'reprise'" @click="regle({ mode: 'reprise' })">Reprendre la mission {{ camp.partie.E.mission!.id }}<small>Ronde {{ camp.partie.E.ronde }}, même équipe</small></button></div>
            <div v-if="c.mode === 'libre'" class="reglages">
              <label>Carte<select :value="c.carte" @change="regle({ carte: val($event) })"><option v-for="(t, id) in TAILLES" :key="id" :value="id">{{ t.nom }}, {{ t.cols * t.rangs }} quartiers</option><option v-for="p in PLATEAUX_LIBRES" :key="p.id" :value="p.id">{{ p.nom }}</option></select></label>
              <template v-if="c.carte in TAILLES"><label>Paysage<select :value="c.decor" @change="regle({ decor: val($event) as Decor })"><option v-for="(d, id) in DECORS" :key="id" :value="id">{{ d.nom }}</option></select></label>
                <label>Durée<select :value="c.duree" @change="regle({ duree: val($event) as Duree })"><option v-for="(d, id) in DUREES" :key="id" :value="id">{{ d.nom }}</option></select></label>
                <label>Horde<select :value="c.foule" @change="regle({ foule: val($event) as Foule })"><option v-for="(d, id) in HORDES" :key="id" :value="id">{{ d.nom }}</option></select></label></template>
              <label>Niveau des héros<select :value="c.niveau" @change="regle({ niveau: +val($event) })"><option v-for="n in 4" :key="n" :value="n">{{ n }}, {{ NIVEAUX[n - 1].toLowerCase() }}</option></select></label>
              <label>Difficulté<select :value="c.difficulte" @change="regle({ difficulte: val($event) as Difficulte })"><option v-for="(d, id) in DIFFICULTES" :key="id" :value="id">{{ d.nom }}</option></select></label>
            </div>
            <div v-else-if="c.mode === 'mission'" class="reglages">
              <label>Mission<select :value="c.mission" @change="regle({ mission: +val($event) })"><option v-for="m in MISSIONS.slice(0, etape)" :key="m.id" :value="m.id">{{ m.id }}, {{ m.titre }}</option></select></label>
              <label v-if="!camp">Difficulté<select :value="c.difficulte" @change="regle({ difficulte: val($event) as Difficulte })"><option v-for="(d, id) in DIFFICULTES" :key="id" :value="id">{{ d.nom }}</option></select></label>
              <button v-if="camp" @click="$emit('refuge')">Ouvrir le refuge<small>Soins, voies, éclats</small></button>
            </div>
            <p v-if="c.mode === 'mission' && camp?.partie" class="alerte">Ta mission {{ camp.partie.E.mission!.id }} en cours sera abandonnée si tu lances celle-ci.</p>
          </template>
          <template v-else><p><b>{{ resume }}</b></p><p v-if="c.mode !== 'libre'">La campagne est celle de l'hôte : c'est sa sauvegarde qui avance.</p></template>
          <p v-if="c.mode !== 'libre'">{{ MISSIONS[c.mission - 1].but }}</p>
        </div>
        <div class="lance"><p role="status">{{ etat }}</p><button v-if="hote" class="fort" :disabled="!!charge || manque || s.phase === 'jeu'" @click="$emit('lance')">Lancer la partie</button></div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
// Le salon d'une partie en ligne : se retrouver avec un code, choisir ses héros, régler la partie. Le réseau est dans utils/horde/ligne.ts.
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import FicheHeros from '~/components/Horde/FicheHeros.vue';
import type { Campagne } from '~/utils/horde/essai-mission/campagne';
import type { Decor } from '~/utils/horde/essai-mission/biomes';
import { DECORS, NIVEAUX, PLATEAUX_LIBRES } from '~/utils/horde/essai-mission/choix';
import { MISSIONS } from '~/utils/horde/essai-mission/missions';
import { DUREES, HORDES, TAILLES, type Duree, type Foule, type Taille } from '~/utils/horde/essai-mission/plateaux';
import { DIFFICULTES, HEROS, type Difficulte } from '~/utils/horde/essai-mission/regles';
import { PALIERS } from '~/utils/horde/essai-mission/voies';
import { TEINTES_JOUEURS, gardeHote, gardeInvite, MAX_JOUEURS, pseudo, type Choix, type Ligne } from '~/utils/horde/ligne';
import { limite, MAX_HEROS, peutPrendre, siens } from '~/utils/horde/partage';
import { codeValide, qrSvg } from '~/utils/salon';
const props = defineProps<{ l: Ligne; camp: Campagne | null; code: string; charge: string; lien: (p: string) => string }>();
const emit = defineEmits<{ cree: [nom: string]; rejoint: [code: string, nom: string]; revientHote: []; revientInvite: []; regle: [c: Partial<Choix>]; lance: []; refuge: []; quitte: [] }>();
const nom = ref(pseudo()), saisi = ref(props.code), hoteGarde = ref(gardeHote()), inviteGarde = ref(gardeInvite()), s = computed(() => props.l.salle.value), c = computed(() => s.value!.choix), hote = computed(() => props.l.hote.value), regle = (x: Partial<Choix>) => emit('regle', x), val = (e: Event) => (e.target as HTMLSelectElement).value;
watch(() => props.l.actif.value, () => { hoteGarde.value = gardeHote(); inviteGarde.value = gardeInvite(); }); watch(() => props.code, (x) => { if (x) saisi.value = x; });
const etape = computed(() => Math.min(MISSIONS.length, props.camp?.etape ?? 1)), niveauDe = (id: string) => PALIERS.filter((p) => (props.camp?.heros[id].xp ?? 0) >= p).length;
const de = (id: string) => props.l.de(id), permis = computed(() => Object.entries(HEROS).filter(([id]) => !s.value?.equipe || s.value.equipe.includes(id))), pris = computed(() => Object.keys(s.value?.qui ?? {}).length), heros = (j: string) => Object.entries(s.value!.qui).filter(([, q]) => q === j).map(([id]) => HEROS[id].nom).join(' et ');
const ouvert = (id: string) => { return s.value!.qui[id] === props.l.moi.value || peutPrendre(s.value!, id, props.l.moi.value); };
/** La règle de partage du moment, en une phrase, et pourquoi un héros ne se prend pas. */
const part = computed(() => { const q = s.value!, n = q.joueurs.filter((j) => j.la).length, N = q.equipe?.length ?? MAX_HEROS, max = limite(q); return n < 2 ? `Seul pour l’instant, tu peux en prendre ${N}. Il faudra en rendre si d’autres arrivent.` : n > N ? `À ${n} joueurs, un héros chacun pour les ${N} premiers. Les autres regardent.` : max < 2 ? `À ${n} joueurs, un héros chacun.` : N % n ? `À ${n} joueurs, ${max} héros au plus par joueur, et chacun garde sa place.` : `À ${n} joueurs, ${max} héros chacun au plus.`; });
const pourquoi = (id: string) => { const q = de(id), moi = props.l.moi.value; if (q?.id === moi) return 'Tu joues ce héros.'; if (q?.la) return `Déjà choisi par ${q.nom}.`; if (ouvert(id)) return ''; return siens(s.value!, moi).length ? `${part.value} Rends un héros pour changer.` : 'L’équipe est complète.'; };
const fiche = ref('');
const manque = computed(() => !s.value?.equipe && pris.value < 2), etat = computed(() => { const q = s.value!; if (props.charge) return props.charge; if (q.phase === 'jeu') return 'La partie commence…'; if (manque.value) return `Il faut au moins deux héros, ${pris.value} pour l’instant.`; const sans = q.joueurs.filter((j) => j.la && !Object.values(q.qui).includes(j.id)).map((j) => j.nom); if (sans.length) return `${sans.join(', ')} n’a pas encore de héros${hote.value ? ', mais tu peux lancer.' : '.'}`; if (q.equipe && pris.value < q.equipe.length) return hote.value ? 'Les héros sans joueur seront pour toi.' : 'L’hôte jouera les héros sans joueur.'; return hote.value ? 'Tout est prêt.' : 'Tout est prêt, l’hôte peut lancer.'; });
const resume = computed(() => { const q = c.value; if (q.mode !== 'libre') return `${q.mode === 'reprise' ? 'Suite de la mission' : 'Mission'} ${q.mission}, ${MISSIONS[q.mission - 1].titre}`; const t = TAILLES[q.carte as Taille]; return [t ? `Partie libre : ${t.nom}, ${DECORS[q.decor].nom.toLowerCase()}, durée ${DUREES[q.duree].nom.toLowerCase()}, horde ${HORDES[q.foule].nom.toLowerCase()}` : `Partie libre : ${PLATEAUX_LIBRES.find((p) => p.id === q.carte)?.nom}`, `niveau ${q.niveau}`, DIFFICULTES[q.difficulte].nom.toLowerCase()].join(', '); });
/** Le lien et son QR code. */
const adresse = computed(() => `${location.origin}/horde#${props.l.code.value}`), qr = ref(''), copiee = ref(false), echec = ref(false), long = ref(false); let attente: ReturnType<typeof setTimeout> | undefined;
async function copie() { try { await navigator.clipboard.writeText(adresse.value); copiee.value = true; setTimeout(() => { copiee.value = false; }, 2500); } catch { echec.value = true; } }
watch(() => props.l.code.value, (k) => { qr.value = ''; long.value = false; clearTimeout(attente); if (!k) return; qrSvg(adresse.value).then((x) => { qr.value = x; }).catch(() => {}); attente = setTimeout(() => { long.value = true; }, 9000); }, { immediate: true }); onBeforeUnmount(() => clearTimeout(attente));
</script>

<style scoped>
.salon { position: fixed; inset: 0; z-index: 10; overflow: auto; background: #0a1319; color: #f2e8d5; font: 16px/1.4 Saira, system-ui, sans-serif; } p, h2, h3, ul { margin: 0; padding: 0; } ul { list-style: none; } p { max-width: 76ch; }
button, select, input { box-sizing: border-box; min-height: 44px; padding: 7px 14px; border: 1px solid #bc9053; border-radius: 4px; background: #16222df2; color: inherit; font: 600 16px/1.2 Saira, system-ui, sans-serif; } button, select { cursor: pointer; } button small { display: block; margin-top: 2px; font-size: 13px; font-weight: 400; color: #d8c8a8; } button:hover:not(:disabled) { background: #24364a; } button:disabled { opacity: .5; cursor: default; } button[aria-pressed='true'] { background: #1d6d68; border-color: #56e3da; } button:focus-visible, select:focus-visible, input:focus-visible { outline: 3px solid #56e3da; outline-offset: 2px; }
.fort { background: #ffbc37; border-color: #ffbc37; color: #101923; } .fort small { color: #3c2c0c; } .fort:hover:not(:disabled) { background: #ffd06d; }
.page { width: min(1180px, 100%); box-sizing: border-box; margin: 0 auto; padding: 22px 20px 48px; display: grid; gap: 16px; } header { display: flex; justify-content: space-between; align-items: center; gap: 12px; } h2 { font-size: 34px; line-height: 1.1; color: #ffcf6a; } h3 { font-size: 21px; } h3 small { margin-left: 8px; font-size: 15px; font-weight: 400; color: #d8c8a8; }
.bloc { display: grid; align-content: start; justify-items: start; gap: 12px; padding: 16px 18px; border: 1px solid #56574f; border-radius: 6px; background: #17242d; } .deux { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; } .rang { display: flex; flex-wrap: wrap; gap: 8px; } .rang button { text-align: left; }
.champ { display: grid; gap: 5px; width: min(320px, 100%); } .champ input { width: 100%; font-size: 18px; } .code { letter-spacing: .25em; text-transform: uppercase; } .note { font-size: 14px; color: #c9bfa9; } .alerte { padding: 9px 14px; border-left: 3px solid #ff7d68; background: #33191f; }
.invite { grid-template-columns: minmax(0, 1fr) auto; align-items: center; } .invite > div:first-child { display: grid; gap: 8px; justify-items: start; } .grandcode { font-size: 44px; font-weight: 700; line-height: 1; letter-spacing: .12em; color: #ffcf6a; } .qr { width: 132px; height: 132px; padding: 4px; border-radius: 6px; background: #fff; } .qr :deep(svg) { display: block; width: 100%; height: 100%; } .lien { overflow-wrap: anywhere; user-select: all; }
.gens { display: grid; gap: 7px; width: 100%; } .gens li { display: flex; align-items: center; gap: 9px; } .gens i { flex: none; width: 13px; height: 13px; border-radius: 50%; } .gens span { color: #d8c8a8; font-size: 14px; } .parti { opacity: .55; }
.troupe { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; } .troupe li { display: flex; flex-direction: column; gap: 6px; } .troupe button:not(.voir) { position: relative; flex: 1; width: 100%; display: grid; align-content: start; justify-items: start; gap: 2px; padding: 0 12px 12px; text-align: left; overflow: hidden; } .troupe img { width: calc(100% + 24px); max-width: none; margin: 0 -12px 6px; height: 170px; object-fit: cover; object-position: 50% 12%; background: radial-gradient(#31505e, #0d1a22 75%); } .troupe b { font-size: 20px; } .troupe span { color: #ffcf6a; } .troupe .pris { border: 2px solid var(--j); opacity: 1; } .qui { position: absolute; left: 8px; top: 8px; max-width: calc(100% - 36px); padding: 2px 10px; overflow: hidden; border-radius: 11px; background: var(--j); color: #101923; font-style: normal; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
.reglages { display: flex; flex-wrap: wrap; align-items: end; gap: 10px 14px; } .reglages label { display: grid; gap: 4px; font-size: 14px; color: #d8c8a8; } .reglages select { color: #f2e8d5; }
.lance { position: sticky; bottom: 0; z-index: 2; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px 20px; padding: 12px 16px; border: 1px solid #bc9053; border-radius: 6px; background: #101923; } .lance .fort { min-height: 54px; padding: 8px 26px; font-size: 19px; }
@media (max-width: 860px) { .page { padding: 14px 12px 40px; gap: 14px; } .troupe { grid-template-columns: repeat(2, minmax(0, 1fr)); } .troupe img { height: 130px; } .troupe small { display: none; } .invite { grid-template-columns: 1fr; } }
</style>
