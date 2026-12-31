<template>
  <main class="horde">
    <canvas ref="toile" class="plateau" aria-label="Plateau de jeu en 3D" />
    <section v-if="ecran === 'accueil'" class="accueil" :class="{ recrutement }">
      <img class="rue" :src="I.ACCUEIL_LARGE" alt="" fetchpriority="high">
      <div v-if="!recrutement" class="affiche">
        <NuxtLink to="/" class="retour">← &nbsp; Tous les jeux</NuxtLink>
        <div class="billet" aria-hidden="true"><b>TRANSPORTS DE SAINT-LOUP</b><span>Service de nuit &nbsp; • &nbsp; Aller simple</span><strong>10</strong></div>
        <h1>HORDE<small>Quartier Saint-Loup</small></h1>
        <button v-if="sauvegarde" class="email or" :disabled="!pret" @click="reprendre">Reprendre · Tour {{ sauvegarde.tour }} <span>→</span></button>
        <button class="email" :class="{ or: !sauvegarde }" @click="recruter(true)">Nouvelle partie <span>→</span></button>
        <button class="email" @click="regles = true">Comment jouer</button>
        <button class="email" @click="options = !options" :aria-expanded="options">Réglages <span>{{ options ? '−' : '+' }}</span></button>
        <button v-if="options" class="vitesse" :aria-pressed="cameraCombat" @click="changerCamera">Caméra · {{ cameraCombat ? 'Duel' : 'Plateau fixe' }}</button>
        <button v-if="options" class="vitesse" :aria-pressed="vite" @click="vite = !vite">Vitesse des zombies · {{ vite ? 'Rapide' : 'Normale' }}</button>
        <p v-if="panne" role="alert">{{ panne }}</p>
      </div>
      <div v-else class="casting">
        <header>
          <button class="email" @click="recruter(false)">← &nbsp; Retour</button>
          <h2 tabindex="-1">Choisis ton équipe</h2>
          <strong aria-live="polite">{{ nbPris }} / 4 <small>héros</small></strong>
        </header>
        <ul class="equipe">
          <li v-for="id in ORDRE" :key="id" :class="{ pris: choix[id].pris, observe: consulte === id }" :style="{ '--c': HEROS[id].couleur }">
            <button class="portrait" :aria-pressed="choix[id].pris" @focus="consulter(id)" @mouseenter="consulter(id)" @click="basculer(id)">
              <img :src="I.imgHeros(id)" alt="">
              <i aria-hidden="true">{{ choix[id].pris ? '✓' : '+' }}</i>
              <b>{{ HEROS[id].nom }}</b><span>{{ HEROS[id].arme }}</span>
            </button>
            <input v-if="choix[id].pris" v-model="choix[id].joueur" maxlength="12" :aria-label="`Qui joue ${HEROS[id].nom} ?`" placeholder="Qui joue ?" @focus="consulter(id)">
            <button v-else class="info" @click="consulter(id)">Voir le don</button>
          </li>
        </ul>
        <div class="talent" aria-live="polite">
          <p v-if="limite" class="limite">{{ limite }}</p>
          <b>{{ HEROS[consulte].nom }} · {{ HEROS[consulte].metier }}</b>
          <p>{{ HEROS[consulte].don }}</p>
          <small>À débloquer · {{ [...R.sortsDe(consulte).map(k => R.SORTS[k].nom), HEROS[consulte].eclat.nom].join(', ') }}</small>
        </div>
        <footer>
          <div class="niveaux" role="group" aria-label="Difficulté">
            <button v-for="(n, k) in NIVEAUX" :key="k" :aria-pressed="niveau === k" @click="niveau = k as Niveau"><b>{{ n.nom }}</b><span>{{ n.texte }}</span></button>
          </div>
          <button class="email or" :disabled="!pret" @click="commencer">{{ pret ? 'Lancer la mission' : panne ? '3D indisponible' : 'Chargement…' }} <span>→</span></button>
        </footer>
        <p v-if="panne" role="alert">{{ panne }}</p>
      </div>
    </section>

    <!-- Partie -->
    <template v-if="ecran === 'jeu' && etat">
      <header class="haut">
        <button class="rond" aria-label="Menu" @click="menu = true"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" /></svg></button>
        <button class="mission" @click="voirBut"><b>{{ but.titre }}</b><span>{{ but.detail }}</span></button>
        <div class="tour"><b>Tour {{ etat.tour }}</b><span>{{ horde ? 'Phase des zombies' : 'Phase des héros' }}</span></div>
        <div class="heure" :class="{ tard: reste <= 3 }"><b>{{ heure }}</b><span>{{ reste > 1 ? `bus : ${reste} tours` : 'dernier tour !' }}</span></div>
      </header>

      <p v-if="!annonce && !jet" class="vague" :class="{ proche: etat.vague === 1 }">{{ etat.vague === 1 ? 'Vague à la fin de ce tour' : `Vague dans ${etat.vague} tours` }}</p>
      <div v-if="annonce?.nom" :key="annonce.nom" class="annonce" :class="{ pouvoir: annonce.pouvoir }" role="status"><HordePouvoir v-if="annonce.k" class="fond" :k="annonce.k" :couleur="couleurDe(annonce.k)" /><img v-else-if="annonce.image" :src="annonce.image" alt=""><small v-if="annonce.des[0]">{{ annonce.des[0] }} + {{ annonce.des[1] }}<template v-if="bonusNuit"> + {{ bonusNuit }} (la nuit avance)</template></small><b>{{ annonce.nom }}</b><span>{{ annonce.texte }}</span></div>
      <p v-if="message" class="message" :class="{ illustre: vignette }" role="status"><img v-if="vignette" :src="vignette" alt="">{{ message }}</p>

      <div v-if="jet" :key="jet.cle" class="jet" :class="{ duel: !jet.ennemi, rate: jet.rate, ennemi: jet.ennemi }" role="status">
        <small>{{ jet.titre }}</small>
        <div class="faces"><span v-for="(d, i) in jet.des" :key="i" class="face" :class="d.c" :style="{ '--i': i }"><span class="cube" role="img" :aria-label="`Dé ${d.n}`">
            <HordeDe :n="d.n" /><HordeDe :n="7 - d.n" />
            <HordeDe :n="axeDe(d.n)" /><HordeDe :n="7 - axeDe(d.n)" />
            <HordeDe :n="axeDe(axeDe(d.n))" /><HordeDe :n="7 - axeDe(axeDe(d.n))" />
          </span></span></div>
        <b>{{ jet.verdict }}</b><span>{{ jet.detail }}</span>
        <div v-if="jet.malus" class="second"><span class="face" :class="jet.malus.ok ? 'crit' : 'non'"><HordeDe :n="jet.malus.de" /></span><p><b>{{ R.MALUS[jet.malus.m].nom }} {{ jet.malus.ok ? 'subi' + (jet.malus.m === 'entrave' ? 'e' : '') : 'évité' + (jet.malus.m === 'entrave' ? 'e' : '') }}</b>{{ jet.malus.ok ? R.MALUS[jet.malus.m].texte : `il fallait ${jet.malus.seuil} ou plus` }}</p></div>
      </div>

      <!-- L'ennemi sélectionné : une bulle accrochée à lui -->
      <div v-if="vu && heros" ref="bulle" class="bulle" role="dialog" :aria-label="vu.z.nom">
        <div class="qui"><img :src="I.visageZombie(vu.b.sorte)" alt=""><p><b>{{ vu.z.nom }}</b>{{ vu.etat }}</p><button aria-label="Fermer" @click="lacher"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
        <dl class="carac"><div><dt>Vie</dt><dd>{{ vu.vie }}<small v-if="vu.vie < vu.z.vie">/{{ vu.z.vie }}</small></dd></div><div><dt>Résistance</dt><dd>{{ vu.z.dur }}</dd></div><div><dt>Puissance</dt><dd>{{ vu.z.mal }}<small v-if="vu.z.critique > vu.z.mal">crit. {{ vu.z.critique }}</small></dd></div><div><dt>Mouvement</dt><dd>{{ vu.pas }}</dd></div></dl>
        <p class="menace">Touche à {{ vu.z.toucher }}+. <template v-if="vu.z.malus"><b>{{ R.MALUS[vu.z.malus.m].nom }}</b> à {{ vu.z.malus.de }}+ : {{ R.MALUS[vu.z.malus.m].texte }}.</template><template v-else>Aucun malus.</template></p>
        <template v-if="prevision">
          <div class="arme-duel"><strong>{{ prevision.a.nom }}</strong><span>{{ prevision.a.jets }} dé{{ prevision.a.jets > 1 ? 's' : '' }} · touche à {{ prevision.a.toucher }}+ · critique à {{ prevision.a.des }}+</span></div>
          <ul><li><b>{{ pour(prevision.c.toucher) }}</b>toucher</li><li><b>{{ pour(prevision.c.critique) }}</b>critique</li><li><b>{{ pour(prevision.c.tuer) }}</b>éliminer</li></ul>
          <button class="gros attaquer" @click="attaquer">Attaquer<small>{{ HEROS[heros.id].nom }}, {{ prevision.gratuit ? 'gratuit' : '1 action' }}</small></button>
        </template>
        <p v-else-if="R.actif(heros)" class="loin">{{ heros.actions ? `Trop loin pour ${HEROS[heros.id].nom}` : `Plus d’action pour ${HEROS[heros.id].nom}` }}</p>
      </div>

      <!-- Le héros touché sur le plateau : la même bulle -->
      <div v-else-if="fait" ref="bulle" class="bulle ami" :style="{ '--b': HEROS[fait.id].couleur }" role="dialog" :aria-label="HEROS[fait.id].nom">
        <div class="qui"><img :src="I.visageHeros(fait.id)" alt=""><p><b>{{ HEROS[fait.id].nom }}</b>{{ fait.joueur ? `Joué par ${fait.joueur}` : HEROS[fait.id].metier }}</p><button aria-label="Fermer" @click="ouverte = false"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
        <dl class="carac"><div><dt>Vie</dt><dd>{{ fait.pv }}<small v-if="fait.pv < pvMax(etat, fait)">/{{ pvMax(etat, fait) }}</small></dd></div><div><dt>Actions</dt><dd>{{ fait.actions }}</dd></div><div><dt>Mouvement</dt><dd>{{ R.allonge(fait) }}</dd></div><div><dt>Niveau</dt><dd>{{ R.niveauHeros(fait) }}</dd></div></dl>
        <p v-if="fait.sol" class="menace">À terre : un ami a {{ fait.sol - 1 }} tour{{ fait.sol > 2 ? 's' : '' }} pour venir le relever.</p>
        <template v-else>
          <p v-for="m in fait.maux" :key="m" class="mal"><b>{{ R.MALUS[m].nom }}</b> : {{ R.MALUS[m].texte.replace(' au prochain tour', '').replace('du prochain tour', 'de ce tour') }}</p>
          <p v-for="a in mainsDe(fait)" :key="a.nom" class="menace"><b>{{ a.nom }}</b> : {{ a.s.jets }} dé{{ a.s.jets > 1 ? 's' : '' }} à {{ a.s.toucher }}+, {{ a.s.degats }} dégâts, critique {{ a.s.critique }}, portée {{ a.s.loin }}</p>
          <p v-if="prochain" class="loin">Encore {{ prochain.manque }} d’expérience pour : {{ prochain.nom }}</p>
        </template>
        <button class="gros" @click="fiche = true">Voir sa fiche</button>
      </div>

      <footer ref="bas" class="bas">
        <p v-if="alerte && !vu" class="alerte">{{ alerte }}</p>
        <ul class="equipiers">
          <li v-for="h in etat.heros" :key="h.id" :class="{ actif: h.id === choisi }"><button :class="{ sol: h.sol, monte: h.monte }" :style="{ '--c': HEROS[h.id].couleur }" :disabled="occupe" :aria-label="h.id === choisi ? `Fiche de ${HEROS[h.id].nom}` : undefined" @click="h.id === choisi ? (fiche = true) : choisir(h.id)">
            <span class="visage"><img :src="I.visageHeros(h.id)" alt=""><u v-if="h.id === choisi" aria-hidden="true">i</u><i v-if="h.id === choisi" class="niv" :aria-label="`niveau ${R.niveauHeros(h)}`">niv. {{ R.niveauHeros(h) }}</i><em v-else-if="etat.phase === 'jouer' && h.actions">{{ h.actions }}</em><span v-if="h.maux.length && R.actif(h)" class="maux"><svg v-for="m in h.maux" :key="m" viewBox="0 0 24 24" role="img" :aria-label="R.MALUS[m].nom"><path :d="MAUX[m]" /></svg></span><em v-if="h.sol && !h.monte && h.id !== choisi" class="delai">{{ h.sol - 1 }}</em></span>
            <span class="qui"><b>{{ h.joueur || HEROS[h.id].nom }}</b>
              <i v-if="h.monte">à bord</i><i v-else-if="h.sol" :aria-label="`à terre, encore ${h.sol - 1} tours pour le relever`">à terre</i><i v-else class="coeurs" :aria-label="`${h.pv} cœurs`"><s v-for="n in pvMax(etat, h)" :key="n" :class="{ vide: n > h.pv }" /></i>
              <template v-if="h.id === choisi && R.actif(h)">
                <i class="points" :aria-label="`${h.actions} actions`"><s v-for="n in Math.max(R.nbActions(h), h.actions)" :key="n" :class="{ vide: n > h.actions }" /><span>{{ h.actions > 1 ? 'actions' : 'action' }}</span></i>
                <i v-if="R.mage(h.id) && R.connus(h).length" class="charge" :class="h.id" :aria-label="`${h.charge} ${h.id === 'soline' ? 'braises' : 'ombres'}`"><s v-for="n in R.chargeMax(h)" :key="n" :class="{ vide: n > h.charge }" /></i>
              </template>
            </span>
            <span v-if="h.id === choisi && R.suivant(h)" class="xp" role="img" :aria-label="`Niveau suivant : encore ${R.suivant(h)!.manque} d’expérience`"><s :style="{ width: `${R.suivant(h)!.part * 100}%` }" /></span>
          </button></li>
        </ul>

        <div v-if="heros" class="tiroir">
          <p v-if="!R.actif(heros)" class="absent">{{ heros.monte ? 'À l’abri dans le bus.' : `À terre : un ami a ${heros.sol - 1} tour${heros.sol > 2 ? 's' : ''} pour venir le relever.` }}</p>
          <div v-else class="cases">
            <button v-for="g in actions" :key="g.genre + g.index" class="case geste" :disabled="occupe || !peut(g)" @click="faire(g)"><span class="vue"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONES[g.genre]" /></svg></span><b>{{ NOMS[g.genre] }}</b><i v-if="!g.cout">gratuit</i></button>
            <button v-for="k in R.connus(heros)" :key="k" class="case" :class="[heros.id, { vise: visee === k }]" :title="R.SORTS[k].texte" :disabled="occupe || !R.peutLancer(etat, heros, k)" @click="sort(k)"><span class="vue"><HordePouvoir :k="k" :couleur="HEROS[heros.id].couleur" mini /></span><b>{{ R.SORTS[k].nom }}</b><i v-if="heros.repos[k]">{{ heros.repos[k] }} tour{{ heros.repos[k]! > 1 ? 's' : '' }}</i><i v-else-if="R.SORTS[k].cout" class="cout" :aria-label="`${R.SORTS[k].cout} ${heros.id === 'soline' ? 'braises' : 'ombres'}`"><s v-for="n in R.SORTS[k].cout" :key="n" /></i></button>
            <button v-if="R.aEclat(heros)" class="case eclat" :class="{ vise: visee === 'eclat' }" :title="HEROS[heros.id].eclat.texte" :disabled="occupe || !eclatPret" @click="faireEclat()"><span class="vue"><img :src="I.imgPouvoir(heros.id, true)" alt=""></span><b>{{ HEROS[heros.id].eclat.nom }}</b><i>2 actions</i></button>
            <button v-if="prochain" class="case verrou" :aria-label="`${prochain.nom}, au niveau ${prochain.niveau}`" @click="dire(`Niveau ${prochain.niveau}, encore ${prochain.manque} d’expérience. ${prochain.nom} : ${prochain.texte}`, 6000)"><span class="vue"><HordePouvoir :k="prochain.k" :couleur="HEROS[heros.id].couleur" mini /></span><b>{{ prochain.nom }}</b><i>niv. {{ prochain.niveau }}</i></button>
            <button v-for="a in armesDe(heros)" :key="R.nomArme(a)" class="case arme" :class="`rang${a.rang}`" :title="decrire(a)" @click="dire(decrire(a), 5000, I.imgArme(a.base, true))"><span class="vue"><img :src="I.imgArme(a.base, true)" alt=""></span><b>{{ R.ARMES[a.base].nom }}</b><i>{{ R.statsArme(a).jets }}×{{ R.statsArme(a).degats }}</i></button>
            <button v-for="[o, n] in sacDe(heros)" :key="o" class="case objet" :class="{ vise: visee === 'petard' && o === 'petard' }" :title="OBJETS[o].texte" :disabled="occupe" @click="prendreObjet(o)"><span class="vue"><img :src="I.imgObjet(o, true)" alt=""></span><b>{{ OBJETS[o].nom }}</b><i v-if="n > 1">×{{ n }}</i></button>
          </div>
          <div class="valider">
            <button v-if="visee" class="gros" @click="renoncer">Renoncer</button>
            <template v-else><button class="rond" aria-label="Annuler la dernière action" title="Annuler la dernière action" :disabled="!passe.length || occupe" @click="annuler"><svg viewBox="0 0 24 24"><path d="M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3" /></svg></button>
              <button class="gros jaune" :disabled="occupe" @click="finirTour">{{ horde ? 'Les zombies avancent…' : 'Finir le tour' }}<small v-if="actionsRestantes && !occupe">{{ actionsRestantes }} action{{ actionsRestantes > 1 ? 's' : '' }} restante{{ actionsRestantes > 1 ? 's' : '' }}</small></button></template>
          </div>
        </div>
      </footer>

      <div v-if="trouvaille" class="voile" @click="trouvaille = null">
        <div class="carte" role="dialog" aria-modal="true"><img class="grande" :src="I.imgObjet(trouvaille)" alt=""><b>{{ OBJETS[trouvaille].nom }}</b><p>{{ OBJETS[trouvaille].texte }}</p><button class="gros jaune">Dans le sac</button></div>
      </div>

      <div v-if="arme && !occupe && !trouvaille" class="voile">
        <div class="carte butin" role="dialog" aria-modal="true" aria-label="Arme trouvée">
          <small>{{ HEROS[arme.h.id].nom }} trouve</small>
          <div class="fiche" :class="`rang${arme.a.rang}`"><img :src="I.imgArme(arme.a.base)" alt=""><b>{{ R.nomArme(arme.a) }}</b><HordeStats :s="R.statsArme(arme.a)" :contre="arme.actuelle?.s" /><p>{{ genreArme(arme.a) }}{{ particularite(arme.a) }}</p></div>
          <template v-if="arme.actuelle"><small>à la place de</small><div class="fiche ancienne" :class="{ sans: !arme.ancienne }"><img v-if="arme.ancienne" :src="I.imgArme(arme.ancienne.base, true)" alt=""><div><b>{{ arme.actuelle.nom }}</b><HordeStats :s="arme.actuelle.s" /><p v-if="arme.ancienne?.trait">{{ particularite(arme.ancienne) }}</p></div></div></template>
          <button class="gros jaune" @click="trancher(true)">Prendre</button><button class="gros discret" @click="trancher(false)">Laisser au sol</button>
        </div>
      </div>
      <div v-else-if="talent && !(nouveaute && nouveaute.niveau < R.NIVEAU_TALENT) && !occupe && !trouvaille" class="voile">
        <div class="carte butin" role="dialog" aria-modal="true" aria-label="Nouveau talent">
          <img class="portrait" :src="I.imgHeros(talent.id)" alt=""><small>Niveau {{ R.NIVEAU_TALENT }}</small><b>{{ HEROS[talent.id].nom }} s’endurcit</b><p>Choisis un talent, pour toute la partie.</p>
          <button v-for="t in HEROS[talent.id].talents" :key="t" class="fiche" @click="apprendre(t)"><b>{{ R.TALENTS[t].nom }}</b><p>{{ R.TALENTS[t].texte }}</p></button>
        </div>
      </div>

      <div v-else-if="nouveaute && !occupe && !trouvaille && etat.phase !== 'fin'" class="voile" @click="nouveautes.shift()">
        <div class="carte butin" role="dialog" aria-modal="true" aria-label="Niveau gagné">
          <small>{{ HEROS[nouveaute.qui].nom }} passe au niveau {{ nouveaute.niveau }}</small>
          <div class="gain"><HordePouvoir :k="nouveaute.k" :couleur="HEROS[nouveaute.qui].couleur" /></div>
          <b>{{ nouveaute.nom }}</b><p>{{ nouveaute.texte }}</p><p v-if="nouveaute.prix" class="prix">{{ nouveaute.prix }}</p>
          <button class="gros jaune">Continuer</button>
        </div>
      </div>

      <div v-if="etat.phase === 'fin' && !occupe" class="fin" role="dialog" aria-modal="true" aria-label="Fin de partie">
        <img class="tableau" :src="etat.gagne ? I.VICTOIRE : I.DEFAITE" alt="">
        <div class="texte">
          <h2 class="plaque"><small>{{ NIVEAUX[etat.niveau].nom }}</small>{{ etat.gagne ? 'Sauvés !' : 'Perdu dans le noir' }}</h2>
          <div class="bilan">
          <p class="raison">{{ etat.raison }}</p>
          <p>{{ etat.tour }} tour{{ etat.tour > 1 ? 's' : '' }}, {{ etat.tues }} zombie{{ etat.tues > 1 ? 's' : '' }} éliminé{{ etat.tues > 1 ? 's' : '' }}, {{ etat.fusibles }} fusible{{ etat.fusibles > 1 ? 's' : '' }} posé{{ etat.fusibles > 1 ? 's' : '' }}.</p>
          <ul><li v-for="h in etat.heros" :key="h.id"><img :src="I.visageHeros(h.id)" alt=""><b>{{ h.joueur || HEROS[h.id].nom }}</b><span>niveau {{ R.niveauHeros(h) }}</span></li></ul>
          <button class="gros jaune" @click="commencer">Rejouer</button><button class="gros discret" @click="quitter">Changer d’équipe</button>
          </div>
        </div>
      </div>
    </template>

    <div v-if="menu" class="voile" @click.self="menu = false">
      <div class="carte" role="dialog" aria-modal="true" aria-label="Menu">
        <button class="gros jaune" @click="menu = false">Continuer</button>
        <button class="gros" @click="regles = true">Comment jouer</button>
        <button class="gros" :aria-pressed="cameraCombat" @click="changerCamera">Caméra · {{ cameraCombat ? 'Duel' : 'Plateau fixe' }}</button>
        <button class="gros" @click="vite = !vite">{{ vite ? 'Zombies : vitesse rapide' : 'Zombies : vitesse normale' }}</button>
        <button class="gros discret" @click="menu = false; quitter()">Quitter, la partie est gardée</button>
      </div>
    </div>
    <div v-if="fiche && heros" class="voile" @click.self="fiche = false"><div class="carte longue" role="dialog" aria-modal="true" :aria-label="`Fiche de ${HEROS[heros.id].nom}`"><HordeFiche :h="heros" /><button class="gros jaune colle" @click="fiche = false">Fermer</button></div></div>
    <div v-if="regles" class="voile" @click.self="regles = false"><div class="carte longue" role="dialog" aria-modal="true" aria-label="Règles"><HordeRegles /><button class="gros jaune colle" @click="regles = false">J’ai compris</button></div></div>
  </main>
</template>

<script setup lang="ts">
import * as R from '@/utils/horde/regles';
import type { Arme, Zombie, Case, Etat, Fait, Geste, Heros, HerosId, Niveau, Objet, SortId, Talent } from '@/utils/horde/regles';
import type { Scene, Tape } from '@/utils/horde/scene';
import { DESSINS, MAUX } from '@/utils/horde/icones';
import * as I from '@/utils/horde/images';
import HordeFiche from '@/components/Horde/Fiche.vue';
import HordePouvoir from '@/components/Horde/Pouvoir.vue';
import HordeStats from '@/components/Horde/Stats.vue';
import HordeDe from '@/components/Horde/De.vue';
import HordeRegles from '@/components/Horde/Regles.vue';

const { HEROS, NIVEAUX, OBJETS, ORDRE, pvMax } = R;
useHead({
  title: 'Horde',
  meta: [{ name: 'theme-color', content: '#0b0d0f' }],
  link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Saira+Extra+Condensed:wght@600;700&family=Saira+Semi+Condensed:wght@400;600&display=swap' }],
});

const CLE = 'horde-partie', CLE_EQUIPE = 'horde-equipe';
const NOMS: Record<Geste['genre'], string> = { fouiller: 'Fouiller', allumer: 'Rallumer', poser: 'Poser les fusibles', relever: 'Relever' };
const ICONES: Record<Geste['genre'], string> = { fouiller: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5 20.5 20.5', allumer: 'M9 17h6M10 20.5h4M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6V17h5.4v-1.5c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3', poser: 'M13 2.5 5.5 13.5H11L10 21.5 18.5 10H13z', relever: 'M12 20V5M5.5 11.5 12 5l6.5 6.5' };
const toile = ref<HTMLCanvasElement>(), bas = ref<HTMLElement>();
const ecran = ref<'accueil' | 'jeu'>('accueil'), pret = ref(false), panne = ref('');
const etat = ref<Etat | null>(null), sauvegarde = ref<Etat | null>(null);
const choix = reactive(Object.fromEntries(ORDRE.map((id) => [id, { pris: ['nadia', 'tiago', 'soline', 'anselme'].includes(id), joueur: '' }])) as Record<HerosId, { pris: boolean; joueur: string }>);
const niveau = ref<Niveau>('balade'), choisi = ref<HerosId>('nadia'), passe = ref<string[]>([]);
const occupe = ref(false), horde = ref(false), visee = ref<null | 'petard' | 'eclat' | SortId>(null), annonce = ref<{ des: [number, number]; nom: string; texte: string; image?: string; k?: HerosId | SortId; pouvoir?: boolean } | null>(null), fiche = ref(false), vignette = ref(''), menu = ref(false), regles = ref(false), vite = ref(false), message = ref(''), trouvaille = ref<Objet | null>(null);
const cameraCombat = ref(true);
function changerCamera() {
  cameraCombat.value = !cameraCombat.value;
  if (scene) scene.reglage.combat = cameraCombat.value;
  try { localStorage.setItem('horde-camera', cameraCombat.value ? 'duel' : 'fixe'); } catch { /* session seule */ }
}
let scene: Scene | undefined, minuterie: ReturnType<typeof setTimeout> | undefined;

const heros = computed(() => etat.value?.heros.find((h) => h.id === choisi.value));
const actions = computed(() => (etat.value && heros.value ? R.gestes(etat.value, heros.value) : []));
const nbPris = computed(() => ORDRE.filter((id) => choix[id].pris).length);
const bonusNuit = computed(() => (etat.value ? R.elan(etat.value) : 0));
const armesDe = (h: Heros) => [h.armes.coup, h.armes.tir].filter((a): a is Arme => !!a);
const sacDe = (h: Heros) => [...h.sac.reduce((m, o) => m.set(o, (m.get(o) ?? 0) + 1), new Map<Objet, number>())]; // les objets identiques partagent une case
const genreArme = (a: Arme) => (R.ARMES[a.base].genre === 'tir' ? 'Arme de tir.' : 'Arme de contact.');
const particularite = (a: Arme) => (a.trait ? ` ${R.TRAITS[a.trait].nom} : ${R.TRAITS[a.trait].texte}` : '');
const decrire = (a: Arme) => { const s = R.statsArme(a); return `${s.jets} dé${s.jets > 1 ? 's' : ''}, touche à ${s.toucher}+. ${s.degats} dégâts, critique ${s.critique}. Portée ${s.loin}.${particularite(a)}`; };
const pour = (p: number) => `${Math.round(p * 100)} %`;
// Le zombie visé : on montre les chances avant de dépenser l'action.
const proie = ref<number | null>(null), jet = ref<Lancer | null>(null);
// Une carte de dés, la même pour un héros et pour un zombie.
interface Lancer { cle: number; titre: string; des: { n: number; c: 'crit' | 'ok' | 'non' }[]; verdict: string; detail: string; rate?: boolean; ennemi?: boolean; malus?: Extract<Fait, { t: 'mord' }>['malus'] }
// Les faces opposées totalisent sept. La face de devant est le résultat du moteur.
const axeDe = (n: number) => Math.min(n, 7 - n) % 3 + 1;
let cleJet = 0, gainCombat = 0;
function montrer(f: Extract<Fait, { t: 'jet' | 'mord' | 'malus' }>) {
  clearTimeout(finJet); message.value = ''; const cle = ++cleJet, face = (n: number, toucher: number, critique = 6) => ({ n, c: n >= critique ? 'crit' as const : n >= toucher ? 'ok' as const : 'non' as const });
  if (f.t === 'jet') { jet.value = { cle, titre: `${f.arme}, touche à ${f.toucher}+`, des: f.des.map((d) => face(d, f.toucher, f.critique)), rate: !f.degats, verdict: !f.degats ? 'Raté' : f.des.some((d) => d >= f.critique) ? 'Coup critique' : 'Touché', detail: (f.degats ? `${f.degats} dégât${f.degats > 1 ? 's' : ''}, ${f.reste ? `encore ${f.reste} de vie` : 'éliminé'}` : 'Aucun dé n’a atteint la cible.') + (gainCombat ? ` · +${gainCombat} XP` : '') }; return; }
  const z = R.ZOMBIES[etat.value!.zombies.find((b) => b.id === f.id)!.sorte], nom = HEROS[f.qui!].nom;
  if (f.t === 'malus') { const { nom: quoi, texte } = R.MALUS[f.m]; jet.value = { cle, ennemi: true, titre: `${z.nom} maudit ${nom}, réussit à ${f.seuil}+`, des: [face(f.de, f.seuil, 7)], rate: !f.ok, verdict: f.ok ? quoi : 'Évité', detail: f.ok ? texte : 'La malédiction échoue.' }; return; }
  const rate = f.de! < z.toucher;
  jet.value = { cle, ennemi: true, titre: `${z.nom} attaque ${nom}, touche à ${z.toucher}+`, des: [face(f.de!, z.toucher)], rate, verdict: rate ? 'Raté' : f.de === 6 ? 'Coup critique' : 'Touché', detail: rate ? `${nom} esquive.` : f.mal ? `${f.mal} cœur${f.mal > 1 ? 's' : ''} perdu${f.mal > 1 ? 's' : ''}` : 'Le cuir encaisse tout.', malus: f.malus };
}
let finJet: ReturnType<typeof setTimeout> | undefined;
const prevision = computed(() => {
  const e = etat.value, h = heros.value, b = e?.zombies.find((x) => x.id === proie.value);
  if (!e || !h || !b || e.phase !== 'jouer' || occupe.value) return null;
  const a = h.actions && R.actif(h) ? R.attaque(e, h, b) : null, vie = R.tient(e, b);
  if (!a) return null;
  return { b, a, vie, gratuit: a.arme?.trait === 'rapide' && h.vif, c: R.chances(a, vie) };
});
// L'ennemi sélectionné, à portée ou non : ses caractéristiques, et sa zone de déplacement en rouge sur la rue.
const vu = computed(() => {
  const e = etat.value, h = heros.value, b = e?.zombies.find((x) => x.id === proie.value);
  if (!e || !h || !b || e.phase !== 'jouer' || occupe.value) return null;
  const colle = e.heros.some((x) => R.actif(x) && R.touche(x, b)), z = R.ZOMBIES[b.sorte];
  const etatB = b.sonne ? 'Sonné : ne fera rien au prochain tour.' : colle ? 'Au contact : attaque au prochain tour.' : 'En rouge : sa zone au prochain tour.';
  return { b, z, vie: R.vieDe(b), pas: R.pasDe(e, b), etat: etatB };
});
// La bulle d'un héros s'ouvre quand on touche sa figurine ; elle suit le héros choisi tant qu'on ne joue pas.
const ouverte = ref(false);
const fait = computed(() => { const e = etat.value, h = heros.value; return ouverte.value && e?.phase === 'jouer' && h && !h.monte && !occupe.value && !visee.value && !vu.value ? h : null; });
const mainsDe = (h: Heros) => { const { coup, tir } = h.armes, l = [coup, tir].filter((a): a is Arme => !!a).map((a) => ({ nom: R.nomArme(a), s: R.statsArme(a) })); return coup ? l : [{ nom: HEROS[h.id].arme, s: R.MAINS[h.id] }, ...l]; };
const accroche = computed<{ cle: string; c: Case; cases: () => Case[] } | null>(() => {
  const e = etat.value, z = vu.value, h = fait.value; if (!e) return null;
  if (z) return { cle: `z${z.b.id}`, c: z.b, cases: () => R.zoneDe(e, z.b) };
  return h && { cle: h.id, c: h, cases: () => (R.actif(h) && h.actions >= R.coutMarche(e, h) ? [...R.portee(e, h).keys()].map((k) => ({ x: k % R.L, y: Math.floor(k / R.L) })) : []) };
});
// La bulle suit sa figurine image par image. Elle se met du côté où il y a la place ; s'il n'y en a nulle part, la vue glisse une fois.
const bulle = ref<HTMLElement>();
type Cote = 'droite' | 'gauche' | 'dessus' | 'dessous';
let suite = 0, cote: Cote | null = null, glisse = false, vole = false;
function accrocher() {
  suite = requestAnimationFrame(accrocher);
  const el = bulle.value, v = accroche.value, b = bas.value?.getBoundingClientRect(); if (!el || !v || !b || !scene) return;
  const couche = innerHeight <= 480 && innerWidth > innerHeight, l = el.offsetWidth, h = el.offsetHeight, zone = { g: 8, d: (couche ? b.left : innerWidth) - 8, h: couche ? 8 : 64, b: (couche ? innerHeight : b.top) - 8 };
  const pied = scene.projette(v.c.x - 7.5, 0, v.c.y - 5.5), tete = scene.projette(v.c.x - 7.5, 1.75, v.c.y - 5.5), demi = Math.max(26, (pied.y - tete.y) * 0.36), z = { g: pied.x - demi, d: pied.x + demi, h: tete.y - 8, b: pied.y + demi * 0.6 };
  const borne = (n: number, a: number, c: number) => Math.max(a, Math.min(n, c)), x = borne(pied.x - l / 2, zone.g, zone.d - l), y = borne((z.h + z.b) / 2 - h / 2, zone.h, zone.b - h);
  const places: Record<Cote, { x: number; y: number; ok: boolean }> = { droite: { x: z.d + 12, y, ok: z.d + 12 + l <= zone.d }, gauche: { x: z.g - 12 - l, y, ok: z.g - 12 - l >= zone.g }, dessus: { x, y: z.h - 12 - h, ok: z.h - 12 - h >= zone.h }, dessous: { x, y: z.b + 12, ok: z.b + 12 + h <= zone.b } };
  const ordre: Cote[] = ['droite', 'gauche', 'dessus', 'dessous'], libres = ordre.filter((c) => places[c].ok), tient = libres[0];
  if (!cote || !places[cote].ok) { // du côté qui cache le moins de cases marquées
    const points = libres.length > 1 ? v.cases().map((c) => scene!.projette(c.x - 7.5, 0, c.y - 5.5)) : [], caches = (c: Cote) => points.filter((q) => q.x > places[c].x && q.x < places[c].x + l && q.y > places[c].y && q.y < places[c].y + h).length;
    cote = libres.sort((a, b2) => caches(a) - caches(b2))[0] ?? null;
  }
  if (!tient && !glisse && !vole) { glisse = true; if (zone.b - zone.h > zone.d - zone.g) scene.glisser(v.c, 0, zone.b - 6 - z.b); else scene.glisser(v.c, zone.g + 6 - z.g, 0); }
  // faute de place : là où elle cache le moins le zombie
  const cache = (c: Cote) => { const p = places[c], px = borne(p.x, zone.g, zone.d - l), py = borne(p.y, zone.h, zone.b - h); return Math.max(0, Math.min(px + l, z.d) - Math.max(px, z.g)) * Math.max(0, Math.min(py + h, z.b) - Math.max(py, z.h)); };
  const c = cote ?? [...ordre].sort((p, q) => cache(p) - cache(q))[0], p = places[c], px = borne(p.x, zone.g, zone.d - l), py = borne(p.y, zone.h, zone.b - h);
  el.dataset.cote = cote ?? ''; el.style.transform = `translate(${Math.round(px)}px, ${Math.round(py)}px)`; el.style.visibility = 'visible';
  el.style.setProperty('--fl', `${Math.round(c === 'droite' || c === 'gauche' ? borne((z.h + z.b) / 2 - py, 16, h - 16) : borne(pied.x - px, 16, l - 16))}px`);
}
watch(() => accroche.value?.cle, (id) => { cancelAnimationFrame(suite); cote = null; glisse = false; if (id !== undefined) suite = requestAnimationFrame(accrocher); }, { flush: 'post' });
const arme = computed(() => { const h = etat.value?.heros.find((x) => x.trouvee); if (!h) return null;
  const a = h.trouvee!, genre = R.ARMES[a.base].genre, ancienne = h.armes[genre];
  const actuelle = ancienne ? { nom: R.nomArme(ancienne), s: R.statsArme(ancienne) } : genre === 'coup' || h.id === 'marcel' ? { nom: HEROS[h.id].arme, s: genre === 'coup' && h.id === 'marcel' ? { ...R.MAINS[h.id], loin: 1 } : R.MAINS[h.id] } : null;
  return { h, a, ancienne, actuelle };
});
const prochain = computed(() => (heros.value ? R.suivant(heros.value) : null));
const couleurDe = (k: HerosId | SortId) => HEROS[k in HEROS ? (k as HerosId) : R.SORTS[k as SortId].qui].couleur;
// Les niveaux gagnés pendant une action, montrés un par un ensuite. Le talent a sa propre fenêtre.
const nouveautes = ref<{ qui: HerosId; niveau: number }[]>([]);
const nouveaute = computed(() => { const n = nouveautes.value[0]; if (!n) return null; const g = R.gain(n.qui, n.niveau); return { ...n, ...g, prix: g.k in R.SORTS ? R.prix(g.k as SortId) : g.k in HEROS ? '2 actions, une fois par tour.' : '' }; });
const talent = computed(() => (etat.value?.phase === 'fin' ? undefined : etat.value?.heros.find((x) => x.choix)));
const eclatPret = computed(() => !!etat.value && !!heros.value && R.eclatPret(etat.value, heros.value));
const retenu = computed(() => (etat.value && heros.value ? R.retenu(etat.value, heros.value) : 0));
const alerte = computed(() => (heros.value?.maux.length && !vu.value && !visee.value && !occupe.value && !retenu.value && !fait.value ? (heros.value.maux.length > 1 ? heros.value.maux.map((m) => R.MALUS[m].nom).join(' et ') : '') || heros.value.maux.map((m) => `${R.MALUS[m].nom} : ${R.MALUS[m].texte.replace(' au prochain tour', '').replace('du prochain tour', 'de ce tour')}`).join('. ') : heros.value?.actions && retenu.value && !visee.value && !prevision.value && !fait.value && !occupe.value ? `Zombie au contact : partir coûte ${retenu.value + 1} actions` : ''));
const actionsRestantes = computed(() => etat.value?.heros.reduce((n, h) => n + h.actions, 0) ?? 0);
const reste = computed(() => (etat.value ? R.dernierTour(etat.value) - etat.value.tour + 1 : 0));
const heure = computed(() => { const m = 23 * 60 + 40 + (etat.value ? etat.value.tour - 1 : 0) * 10; return `${Math.floor(m / 60) % 24} h ${String(m % 60).padStart(2, '0')}`; });
const but = computed(() => {
  const e = etat.value!;
  if (e.courant) return { titre: 'Tous au bus !', detail: `${e.heros.filter((h) => h.monte).length} sur ${e.heros.length} à bord` };
  const enMain = e.heros.reduce((n, h) => n + h.sac.filter((o) => o === 'fusible').length, 0);
  if (enMain && e.fusibles + enMain >= 3) return { titre: 'Portez les fusibles', detail: `au transformateur, ${e.fusibles} sur 3 posés` };
  return { titre: 'Trouvez 3 fusibles', detail: `${e.fusibles + enMain} trouvé${e.fusibles + enMain > 1 ? 's' : ''}, ${e.fusibles} posé${e.fusibles > 1 ? 's' : ''}` };
});
const peut = (g: Geste) => !!heros.value && R.peutAgir(etat.value!, heros.value, g);

function dire(t: string, duree = 3200, image = '') { message.value = t; vignette.value = image; clearTimeout(minuterie); minuterie = setTimeout(() => { message.value = ''; }, duree); }
function garder() { try { if (etat.value && etat.value.phase !== 'fin') localStorage.setItem(CLE, JSON.stringify(etat.value)); else localStorage.removeItem(CLE); } catch { /* stockage refusé : on joue sans */ } }

// Montre ce que le héros choisi peut faire.
function reperer() {
  const e = etat.value, h = heros.value;
  if (!scene || !e) return;
  const m = { cases: [] as number[], cibles: new Map<number, boolean>(), gestes: [] as Case[], heros: h && !h.monte ? h.id : null, visee: !!visee.value, ennemi: undefined as number | undefined };
  if (vu.value) { m.cases = R.zoneDe(e, vu.value.b).map((c) => c.y * R.L + c.x); m.cibles.set(vu.value.b.id, !!prevision.value); m.ennemi = vu.value.b.id; }
  else if (e.phase === 'jouer' && h && R.actif(h)) {
    if (visee.value && visee.value !== 'petard') m.cases = (visee.value === 'eclat' ? R.ciblesEclat(e, h) : R.ciblesSort(e, h, visee.value)).map((c) => c.y * R.L + c.x);
    else if (visee.value) { for (let y = 0; y < R.H; y++) for (let x = 0; x < R.L; x++) if (Math.hypot(x - h.x, y - h.y) <= 5 && R.voit(h, { x, y })) m.cases.push(y * R.L + x); }
    else if (h.actions) {
      if (h.actions >= R.coutMarche(e, h)) m.cases = [...R.portee(e, h).keys()];
      for (const b of e.zombies) if (cible(b)) m.cibles.set(b.id, true);
      m.gestes = actions.value.filter(peut).map((g) => g.ou);
    }
  }
  scene.marquer(m);
}
function cible(b: Zombie) { const e = etat.value!, h = heros.value!, a = R.attaque(e, h, b); return !!a && h.actions > 0; }

async function executer(avant: string, faits: Fait[] | null, refus: string, irreversible = false, image = '') {
  if (!faits) { dire(refus, 3200, image); return; }
  passe.value = irreversible || faits.some((f) => f.t === 'revele') ? [] : [...passe.value, avant];
  visee.value = null; proie.value = null; ouverte.value = false; occupe.value = true;
  await scene!.jouer(faits, toRaw(etat.value!));
  clearTimeout(finJet); finJet = setTimeout(() => { jet.value = null; }, 900);
  occupe.value = false;
  for (const f of faits) {
    if (f.t === 'trouve') trouvaille.value = f.objet;
    if (f.t === 'niveau' && f.niveau !== R.NIVEAU_TALENT) nouveautes.value.push({ qui: f.qui, niveau: f.niveau });
    if (f.t === 'courant') dire('Le courant est revenu. Tout le monde au bus !', 5000);
  }
  garder();
  const h = heros.value;
  if (etat.value!.phase === 'jouer' && h && !h.actions && !gestesGratuits(h)) { const n = etat.value!.heros.find((x) => x.actions); if (n) await choisir(n.id); }
  else if (h && faits[0]?.t === 'marche' && !h.monte) suivre(h);
  reperer();
}
const gestesGratuits = (h: Heros) => R.gestes(etat.value!, h).some((g) => !g.cout);
// La caméra ne suit le héros que s'il s'approche du bord de la partie visible.
function suivre(h: Case) {
  const q = scene!.projette(h.x - 7.5, 0.4, h.y - 5.5), l = innerWidth, bord = bas.value!.getBoundingClientRect();
  const plancher = bord.width < l * 0.8 ? innerHeight : bord.top;
  if (q.x < l * 0.25 || q.x > l * 0.75 || q.y < 80 + plancher * 0.2 || q.y > plancher * 0.78) scene!.viser(h);
}
const photo = () => JSON.stringify(etat.value);

async function taper(t: Tape) {
  const e = etat.value, h = heros.value;
  if (!e || !h || occupe.value || ecran.value !== 'jeu') return;
  if (e.phase !== 'jouer') { if (t.quoi === 'heros') choisir(t.id); return; }
  if (visee.value) {
    if (t.quoi !== 'case') return;
    const a = photo(), v = visee.value, b = e.zombies.find((x) => x.x === t.ou.x && x.y === t.ou.y);
    if (v === 'petard') return executer(a, R.utiliser(e, h, 'petard', t.ou), 'Trop loin, ou caché derrière un mur.', true);
    if (v === 'eclat') return executer(a, R.eclat(e, h, b), 'Touche un zombie en vue.', true);
    return executer(a, R.lancerSort(e, h, v, t.ou), 'Touche une case orange.', v !== 'depart' && v !== 'derivation');
  }
  if (t.quoi === 'heros') { const g = actions.value.find((x) => x.genre === 'relever' && e.heros[x.index].id === t.id); if (g) return faire(g); const deja = t.id === choisi.value && !!fait.value; proie.value = null; ouverte.value = !deja; choisi.value = t.id; return reperer(); }
  if (t.quoi === 'geste') { const g = actions.value.find((x) => x.ou.x === t.ou.x && x.ou.y === t.ou.y); return g && faire(g); }
  if (t.quoi === 'zombie') {
    const b = e.zombies.find((x) => x.id === t.id)!;
    if (proie.value === b.id) return prevision.value ? attaquer() : lacher();
    message.value = ''; ouverte.value = false; proie.value = b.id; return reperer();
  }
  if (proie.value !== null) return lacher();
  // toucher une maison noire, c'est y entrer par la porte à portée
  if (R.cache(e, t.ou)) { const seuil = [...R.portee(e, h).keys()].map((k) => ({ x: k % R.L, y: Math.floor(k / R.L) })).find((c) => R.zone(c.x, c.y) === R.zone(t.ou.x, t.ou.y)); if (seuil) t = { quoi: 'case', ou: seuil }; }
  if (t.ou.x === h.x && t.ou.y === h.y) { ouverte.value = !fait.value; return; }
  if (!h.actions) return dire(h.monte || h.sol ? 'Choisis un autre héros.' : 'Plus d’action pour ce héros.');
  const cout = R.coutMarche(e, h);
  if (h.actions < cout) return dire(`Au contact d’un zombie, partir coûte ${cout} actions.`);
  const f = photo();
  await executer(f, R.marcher(e, h, t.ou), R.solide(t.ou.x, t.ou.y) ? 'Avance juste à côté pour t’en servir.' : R.cache(e, t.ou) ? 'Il fait noir là-dedans : entre par la porte pour voir.' : 'Trop loin pour une action.');
}
async function attaquer() {
  const p = prevision.value; if (!p || occupe.value) return;
  const h = heros.value!, avant = photo(), xp = h.xp;
  const faits = R.frapper(etat.value!, h, p.b);
  gainCombat = h.xp - xp;
  await executer(avant, faits, 'Ce zombie n’est plus à portée.', true);
}
function lacher() { proie.value = null; reperer(); }
function renoncer() { visee.value = null; message.value = ''; reperer(); }
async function sort(k: SortId) {
  const e = etat.value!, h = heros.value!;
  if (R.SORTS[k].cible) { proie.value = null; ouverte.value = false; visee.value = visee.value === k ? null : k; if (visee.value) dire(R.SORTS[k].texte, 6000, DESSINS[k] ? '' : I.imgPouvoir(k, true)); return reperer(); }
  await executer(photo(), R.lancerSort(e, h, k), 'Pas maintenant.', true);
}
async function faireEclat() {
  const e = etat.value!, h = heros.value!, { nom, texte, cible: vise } = HEROS[h.id].eclat;
  if (vise) { proie.value = null; ouverte.value = false; visee.value = visee.value === 'eclat' ? null : 'eclat'; if (visee.value) dire(`${nom} : ${texte}`, 6000, I.imgPouvoir(h.id, true)); return reperer(); }
  await executer(photo(), R.eclat(e, h), 'Pas maintenant.', true);
}
async function trancher(oui: boolean) { const { h } = arme.value!; await executer(photo(), R.prendreArme(etat.value!, h, oui), '', true); }
async function apprendre(t: Talent) { await executer(photo(), R.choisirTalent(etat.value!, talent.value!, t), '', true); }
async function faire(g: Geste) { const a = photo(); await executer(a, R.agir(etat.value!, heros.value!, g), g.genre !== 'fouiller' || !heros.value!.actions ? 'Plus d’action pour ce héros.' : heros.value!.fouille ? 'Une seule fouille par tour et par héros.' : 'Impossible de fouiller avec un zombie au contact.', g.genre === 'fouiller' || g.genre === 'poser'); }
async function prendreObjet(o: Objet) {
  const e = etat.value!;
  if (OBJETS[o].usage === 'garde') return dire(OBJETS[o].texte, 3200, I.imgObjet(o, true));
  if (OBJETS[o].usage === 'cible') { proie.value = null; ouverte.value = false; visee.value = visee.value ? null : 'petard'; if (visee.value) dire('Touche la case où lancer la bouteille.', 5000, I.imgObjet(o, true)); return reperer(); }
  const a = photo();
  await executer(a, R.utiliser(e, heros.value!, o), o === 'trousse' ? 'Personne n’est blessé ici.' : 'Pas maintenant.');
}
async function choisir(id: HerosId) {
  choisi.value = id; visee.value = null; reperer();
  if (vu.value) return; // un ennemi est sélectionné : on compare les héros sans le quitter des yeux
  proie.value = null;
  const h = heros.value; if (h && !h.monte) { vole = true; await scene?.viser(h); vole = false; }
}
function annuler() {
  const a = passe.value.at(-1); if (!a) return;
  passe.value = passe.value.slice(0, -1); etat.value = JSON.parse(a); visee.value = null; proie.value = null;
  scene!.accorder(toRaw(etat.value!)); garder(); reperer();
}
async function finirTour() {
  const e = etat.value!; ouverte.value = false; occupe.value = horde.value = true; passe.value = []; visee.value = null; proie.value = null; jet.value = null;
  const avant = e.tour, faits = R.tourDesZombies(e);
  const { reglage } = scene!, v = reglage.vitesse;
  reglage.vitesse = v * (vite.value ? 2.2 : 1);
  await scene!.jouer(faits, toRaw(e));
  reglage.vitesse = v; jet.value = null;
  occupe.value = horde.value = false; garder(); reperer();
  if (e.phase === 'fin') { sauvegarde.value = null; return; }
  if (avant === 1) dire('Les zombies arrivent par les entrées hachurées. Un panneau rouge annonce combien.', 6000);
  const h = heros.value; await choisir(h?.actions ? h.id : e.heros.find(R.actif)!.id);
}
function voirBut() {
  const e = etat.value!; if (occupe.value) return;
  if (e.courant) { scene!.viser(R.ARRET[0]); return dire('Rejoins l’arrêt de bus, une des deux cases jaunes.'); }
  if (e.heros.some((h) => h.sac.includes('fusible'))) { scene!.viser(R.TRANSFO); return dire('Le transformateur est ici, devant la pharmacie.'); }
  scene!.viser({ x: 7, y: 5 }, 25); dire('Les fusibles sont dans les caisses vertes. Entre dans les maisons pour les trouver.');
}

const recrutement = ref(false), options = ref(false), consulte = ref<HerosId>('nadia'), limite = ref('');
function consulter(id: HerosId) { consulte.value = id; limite.value = ''; }
async function recruter(ouvrir: boolean) {
  recrutement.value = ouvrir;
  options.value = false;
  limite.value = '';
  await nextTick();
  document.querySelector<HTMLElement>(ouvrir ? '.casting h2' : '.affiche .email')?.focus();
}
function basculer(id: HerosId) {
  consulter(id);
  if (choix[id].pris && nbPris.value <= 2) { limite.value = 'Garde au moins deux héros.'; return; }
  if (!choix[id].pris && nbPris.value >= 4) { limite.value = 'Retire un héros avant d’en choisir un autre.'; return; }
  choix[id].pris = !choix[id].pris;
}
function commencer() {
  const equipe = ORDRE.filter((id) => choix[id].pris).map((id) => ({ id, joueur: choix[id].joueur.trim() }));
  try { localStorage.setItem(CLE_EQUIPE, JSON.stringify({ choix, niveau: niveau.value })); } catch { /* sans gravité */ }
  entrer(R.nouvellePartie(equipe, niveau.value, (Math.random() * 2 ** 31) | 0)); garder();
}
function reprendre() { entrer(sauvegarde.value!); }
async function entrer(e: Etat) {
  etat.value = e; ecran.value = 'jeu'; choisi.value = (e.heros.find((h) => h.actions) ?? e.heros.find(R.actif) ?? e.heros[0]).id;
  passe.value = []; ouverte.value = false; nouveautes.value = []; visee.value = null; proie.value = null; jet.value = null; trouvaille.value = null; message.value = '';
  scene!.accorder(toRaw(e)); reperer(); await nextTick(); mesurer(); scene!.cadrer(heros.value!);
  if (e.tour === 1) dire('Trois actions par héros. Touche une case turquoise pour avancer.', 6000);
  void I.precharger(e.heros.map((h) => h.id));
}
function quitter() { garder(); sauvegarde.value = etat.value?.phase === 'fin' ? null : etat.value; recrutement.value = false; ecran.value = 'accueil'; scene!.vitrine(); }
function mesurer() { // place prise par le tiroir : en bas, ou à droite sur un téléphone couché
  const b = bas.value; if (!b) return;
  const couche = innerHeight <= 480 && innerWidth > innerHeight;
  scene?.marges(couche ? 0 : b.offsetHeight - 60, couche ? b.offsetWidth : 0);
}

let veilleur: ResizeObserver | undefined;
watch(bas, (b) => { veilleur?.disconnect(); if (b) veilleur?.observe(b); });
onMounted(async () => {
  cameraCombat.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    const choixCamera = localStorage.getItem('horde-camera');
    if (choixCamera) cameraCombat.value = choixCamera === 'duel';
  } catch { /* stockage indisponible */ }
  try {
    const s = JSON.parse(localStorage.getItem(CLE_EQUIPE) ?? localStorage.getItem('blemes-equipe-2') ?? 'null'); if (s) { for (const id of ORDRE) Object.assign(choix[id], s.choix[id]); if (s.niveau in NIVEAUX) niveau.value = s.niveau; }
    // Le jeu s'est d'abord appelé « Rue des Blêmes » : une partie commencée sous ce nom est reprise telle quelle.
    const vieille = JSON.parse(localStorage.getItem('blemes-partie-2') ?? 'null');
    if (vieille) { const { blemes, ...reste } = vieille; if (!localStorage.getItem(CLE)) localStorage.setItem(CLE, JSON.stringify({ ...reste, zombies: blemes })); localStorage.removeItem('blemes-partie-2'); }
    const gardee: Etat | null = JSON.parse(localStorage.getItem(CLE) ?? 'null'); sauvegarde.value = gardee && R.mettreAJour(gardee);
  } catch { /* sauvegarde illisible : on repart de zéro */ }
  await Promise.race([Promise.all([document.fonts.load('600 40px "Saira Extra Condensed"')]), new Promise((ok) => setTimeout(ok, 2500))]).catch(() => {});
  try {
    const { creerScene } = await import('@/utils/horde/scene');
    if (!toile.value) return;
    scene = creerScene(toile.value, { tape: taper, jet: montrer, annonce: (a) => { if (a) jet.value = null; annonce.value = a && { ...a, image: a.pouvoir ? '' : I.imgVague(a.nom), k: a.pouvoir, pouvoir: !!a.pouvoir }; } });
  } catch (e) { console.error(e); panne.value = 'Ce navigateur n’arrive pas à afficher la 3D. Essaie avec Chrome ou Safari à jour.'; return; }
  scene.reglage.combat = cameraCombat.value;
  scene.accorder(R.nouvellePartie((['nadia', 'marcel', 'soline', 'anselme'] as HerosId[]).map((id) => ({ id, joueur: '' })), 'nuit', 4));
  veilleur = new ResizeObserver(mesurer);
  pret.value = true;
  if (import.meta.dev) Object.assign(window, { horde: { scene, etat, choisi, occupe, trouvaille, R } });
});
onBeforeUnmount(() => { cancelAnimationFrame(suite); veilleur?.disconnect(); clearTimeout(minuterie); clearTimeout(finJet); scene?.detruire(); });
</script>

<style scoped>
.horde { --plaque: "Saira Extra Condensed", "Arial Narrow", sans-serif; --jaune: #d98a34; --rouge: #a3261c; --bleu: #15273a; --nuit: #0b0d0f; --os: #ddd6c6; position: fixed; inset: 0; overflow: hidden; color: var(--os); background: radial-gradient(80% 55% at 50% 42%, #1d252c, #11161a 60%, var(--nuit)); font: 400 17px/1.4 "Saira Semi Condensed", system-ui, sans-serif; color-scheme: dark; user-select: none; -webkit-user-select: none; }
.horde::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(75% 60% at 50% 45%, #0000 55%, #000b); }
.accueil, .haut, .bas, .message, .vague, .annonce, .panne { z-index: 1; }
.plateau { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; outline: none; }
.panne { position: absolute; inset: auto 16px 40%; text-align: center; }
.panne a, .lien { text-decoration: underline; text-underline-offset: 3px; }
button { touch-action: manipulation; }
button:focus-visible, input:focus-visible, a:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
button:disabled { opacity: .5; }

/* plaque de rue émaillée */
.plaque { background: radial-gradient(9px 26px at 1% 12%, #5a2f18, #0000), radial-gradient(30px 7px at 99% 98%, #5a2f18, #0000), radial-gradient(4px 40px at 91% 0, #4a2814b0, #0000), radial-gradient(60px 60px at 100% 100%, #3a201399, #0000), radial-gradient(3px 30px at 14% 0, #4a281499, #0000), var(--bleu); border: 4px solid #2a4335; border-radius: 3px; box-shadow: inset 0 0 0 1px #8d9288, inset 0 0 40px #0009, 0 10px 30px #000a; padding: 12px 18px 14px; font: 600 clamp(44px, 13vw, 70px)/.92 var(--plaque); text-align: center; text-wrap: balance; }
.plaque small { display: block; font-size: 18px; line-height: 1.2; margin-bottom: 4px; }

.gros { width: 100%; min-height: 52px; padding: 8px 16px; border-radius: 5px; background: #252c31; font: 600 23px/1.1 var(--plaque); display: flex; gap: 12px; align-items: center; justify-content: center; }
.gros small { font: 500 15px "Saira Semi Condensed", sans-serif; }
.gros.jaune { background: var(--jaune); color: #120d08; }
.gros.discret { background: none; text-decoration: underline; text-underline-offset: 4px; }
.gros:active:not(:disabled), .rond:active:not(:disabled) { transform: translateY(1px); }

.haut { position: absolute; inset: 0 0 auto; padding: calc(8px + env(safe-area-inset-top)) 10px 0; display: flex; gap: 8px; align-items: stretch; pointer-events: none; }
.haut > * { pointer-events: auto; }
.rond { flex: none; width: 48px; height: 48px; border-radius: 5px; background: #14181b; display: grid; place-items: center; }
.rond svg { width: 26px; fill: none; stroke: #fff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.mission { flex: 1; max-width: 330px; margin: 0 auto; min-width: 0; background: var(--bleu); border-radius: 6px; border: 2px solid #2a4335; box-shadow: inset 0 0 0 1px #6f756f; padding: 2px 8px 4px; line-height: 1.15; }
.mission b { display: block; font: 600 21px/1.05 var(--plaque); }
.mission span, .heure span { font-size: 14px; display: block; line-height: 1.15; }
.heure { flex: none; width: 96px; background: #14181b; border-radius: 5px; padding: 4px 6px; text-align: center; }
.heure b { font: 600 21px/1.05 var(--plaque); font-variant-numeric: tabular-nums; white-space: nowrap; }
.heure.tard { background: var(--rouge); }
.message { position: absolute; top: calc(108px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); width: max-content; max-width: min(92vw, 460px); background: var(--os); color: #120d08; font-weight: 700; padding: 9px 14px; border-radius: 4px; text-align: center; line-height: 1.25; pointer-events: none; text-wrap: balance; }
.message.illustre { display: grid; grid-template-columns: 52px auto; gap: 11px; align-items: center; text-align: left; padding: 5px 12px 5px 5px; } .message img { width: 52px; height: 52px; border-radius: 3px; }

/* barre de jeu : l'équipe, les cases d'action, la fin du tour */
.bas { position: absolute; inset: auto 0 0; max-width: 560px; margin: 0 auto; padding: 8px 8px calc(8px + env(safe-area-inset-bottom)); display: grid; gap: 8px; background: #101417; border-top: 1px solid #39424a; }
.alerte { position: absolute; bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%); width: max-content; max-width: 94vw; text-align: center; background: var(--rouge); color: #fff; border-radius: 4px; padding: 2px 10px 3px; font: 600 18px/1.2 var(--plaque); pointer-events: none; }
.equipiers { display: flex; gap: 6px; }
.equipiers li { flex: 1; min-width: 0; } .equipiers li.actif { flex: 2.3; }
.equipiers button { width: 100%; height: 76px; display: grid; justify-items: center; align-content: start; gap: 3px; text-align: center; }
.visage { position: relative; display: block; } .visage img { display: block; width: 42px; height: 42px; object-fit: cover; border-radius: 4px; border-bottom: 3px solid var(--c); }
.visage em { position: absolute; top: -3px; right: -7px; min-width: 21px; height: 21px; border-radius: 5px; background: var(--os); color: #120d08; font: 600 17px/21px var(--plaque); }
.visage .delai { background: var(--rouge); color: #fff; left: -7px; right: auto; }
.equipiers .sol img { filter: grayscale(1) brightness(.7); } .equipiers .monte img { opacity: .4; }
.qui { min-width: 0; max-width: 100%; line-height: 1.1; display: grid; justify-items: center; gap: 4px; }
.qui b { max-width: 100%; font: 600 17px/1.15 var(--plaque); margin: -1px 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qui i { font-style: normal; font-size: 13px; line-height: 1; }
.coeurs { display: flex; gap: 1px; } .coeurs s { width: 12px; height: 11px; background: #c8402f; clip-path: path("M6 11 0.8 5.6A3 3 0 0 1 6 1.8a3 3 0 0 1 5.2 3.8Z"); } .coeurs s.vide { background: #3a4248; } li:not(.actif) .coeurs { zoom: .85; }
.actif button { grid-template-columns: 64px 1fr; gap: 9px; align-content: stretch; align-items: center; text-align: left; background: #1d2428; border-radius: 5px; padding: 6px; }
.actif .visage img { width: 64px; height: 64px; } .actif .visage u { position: absolute; top: 4px; left: 4px; width: 20px; height: 20px; border-radius: 50%; background: #0c0f11d9; border: 1px solid var(--os); font: 600 15px/18px var(--plaque); text-decoration: none; text-align: center; }
.actif .qui { justify-items: start; gap: 5px; } .actif .qui b { font-size: 22px; line-height: 1.1; margin: -2px 0; }
.points span { display: none; } .points { display: flex; gap: 4px; align-items: center; } .points s { width: 13px; height: 14px; border-radius: 3px; background: var(--os); } .points s.vide { background: #3a4248; } .points span { margin-left: 2px; }
.charge { display: flex; gap: 3px; } .charge s { width: 9px; height: 9px; transform: rotate(45deg) scale(.85); background: #ff8a35; } .charge.anselme s { background: #79c98a; } .charge s.vide { background: #3a4248; }

.actif button { position: relative; overflow: hidden; } .niv { position: absolute; inset: auto 0 3px; padding: 3px 0; background: #0b0d0fd0; color: var(--jaune); font: 600 15px/1 var(--plaque); text-align: center; }
.xp { position: absolute; inset: auto 0 0; height: 4px; background: #0b0d0f; } .xp s { display: block; height: 100%; background: var(--jaune); transition: width .4s; }
.verrou { background: #12171a; color: #a9b3ba; } .verrou .vue { filter: grayscale(1) brightness(.55); } .verrou i { color: var(--jaune); }
@media (max-width: 999px) { .case:has(> i:not(.cout)) :deep(.dessin) { justify-items: start; padding-left: 3px; } .case:has(> i:not(.cout)) :deep(svg) { width: 45%; } }
.gain { width: 170px; height: 170px; margin: 0 auto; border-radius: 6px; overflow: hidden; } .gain img { width: 100%; height: 100%; object-fit: cover; } .prix { color: var(--jaune); font-size: 16px; }
.tiroir { display: grid; gap: 8px; min-width: 0; }
.cases { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.case { position: relative; display: grid; grid-template-rows: 38px 1fr; height: 70px; background: #1d2428; border-radius: 4px; overflow: hidden; text-align: center; }
.case .vue { display: grid; place-items: center; overflow: hidden; } .case .vue img { width: 100%; height: 38px; object-fit: cover; display: block; }
.case b { align-self: center; font: 600 16px/.95 var(--plaque); padding: 0 3px; text-wrap: balance; }
.case i { position: absolute; top: 3px; right: 3px; font: 600 14px/1 var(--plaque); background: #0b0d0fe6; color: #fff; border-radius: 3px; padding: 3px 5px; }
.case .cout { display: flex; gap: 4px; padding: 5px; } .cout s { width: 7px; height: 7px; transform: rotate(45deg); background: #ff8a35; } .anselme .cout s { background: #79c98a; }
.geste { background: var(--os); color: #120d08; } .geste svg { width: 28px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.arme i { color: var(--jaune); } .rang1 { box-shadow: inset 0 0 0 1px #7d8b93; } .rang2 { box-shadow: inset 0 0 0 2px var(--jaune); }
.case.vise { background: var(--rouge); color: #fff; }
.case:active:not(:disabled) { transform: translateY(1px); } .case:disabled { opacity: .42; }
.absent { min-height: 70px; display: grid; place-items: center; text-align: center; background: #1d2428; border-radius: 4px; }
.valider { display: flex; gap: 8px; } .valider .rond { background: #1d2428; } .valider .gros { min-height: 48px; }
@media (hover: hover) { .case:hover:not(:disabled):not(.geste):not(.vise), .actif button:hover:not(:disabled) { background: #2a3338; } .geste:hover:not(:disabled) { background: #fff; } }
.vague { position: absolute; top: calc(72px + env(safe-area-inset-top)); right: 10px; background: #14181b; padding: 3px 9px; border-radius: 4px; font: 600 18px/1.2 var(--plaque); pointer-events: none; }
.vague.proche { background: var(--rouge); color: #fff; }
.annonce { position: absolute; top: calc(70px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); width: min(100%, 860px, 118vh); aspect-ratio: 16 / 9; padding: 16px; text-align: center; pointer-events: none; display: grid; align-content: end; gap: 2px; z-index: 3; animation: paraitre .25s ease-out; }
.annonce img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1; filter: brightness(1.25); mask: linear-gradient(#0000, #000 12% 80%, #0000), linear-gradient(90deg, #0000, #000 12% 88%, #0000); mask-composite: intersect; }
.annonce b { font: 600 clamp(44px, 13vw, 76px)/.95 var(--plaque); color: #ee6248; } .annonce small { font: 600 24px/1 var(--plaque); } .annonce span { font-size: 18px; }
.annonce b, .annonce small, .annonce span { text-shadow: 0 0 6px #000, 0 1px 14px #000, 0 0 30px #000; }
.annonce.pouvoir { width: min(68vw, 300px, 56vh); aspect-ratio: 1; padding: 12px; background: #0b0d0f; border-radius: 6px; box-shadow: 0 10px 40px #000; } .annonce.pouvoir img { z-index: 0; filter: none; border-radius: 6px; -webkit-mask: linear-gradient(#000 60%, #0003); mask: linear-gradient(#000 60%, #0003); } .annonce.pouvoir > :not(img, .fond) { position: relative; } .annonce.pouvoir > span.fond { position: absolute; inset: 0; border-radius: 6px; padding-bottom: 60px; }
.annonce.pouvoir b { font-size: 38px; color: var(--os); }
@keyframes paraitre { from { opacity: 0; } }
@media (max-width: 560px) { .annonce:not(.pouvoir) img { mask: linear-gradient(#0000, #000 12% 80%, #0000); } .annonce:not(.pouvoir) { aspect-ratio: auto; height: clamp(200px, 100dvh - 420px, 87vw); } }
@media (prefers-reduced-motion: reduce) { .annonce { animation: none; } }
.butin .portrait { width: 100%; height: 230px; object-fit: cover; object-position: 50% 8%; border-radius: 4px; } .butin > b { font-size: 34px; }
.fiche > img { width: 170px; height: 170px; margin: -4px auto 4px; display: block; } .butin div.fiche { background: #14181b; } .fiche.ancienne { display: grid; grid-template-columns: 72px 1fr; gap: 10px; align-items: center; } .fiche.ancienne > img { width: 72px; height: 72px; margin: 0; }
.fiche { background: #0c0f11; border: 1px solid #39424a; border-radius: 4px; padding: 12px; text-align: center; } .fiche b { font: 600 27px/1.05 var(--plaque); display: block; } .fiche p { font-size: 16px; line-height: 1.35; margin-top: 4px; } .fiche.ancienne { opacity: .8; } .fiche.ancienne.sans { grid-template-columns: 1fr; }

.voile { position: absolute; inset: 0; background: #050607d0; display: grid; place-items: center; padding: 16px; z-index: 5; overflow-y: auto; }
.carte { width: 100%; max-width: 400px; background: #15191c; border-radius: 6px; padding: 18px; display: grid; gap: 10px; text-align: center; }
.carte > b { font: 600 30px/1 var(--plaque); }
.carte > .grande { width: 240px; height: 240px; justify-self: center; mix-blend-mode: lighten; }
.carte.longue { max-width: 520px; text-align: left; max-height: calc(100dvh - 32px); overflow-y: auto; padding-bottom: 0; }
.colle { position: sticky; bottom: 12px; margin-bottom: 12px; }

/* fin de partie : l'illustration occupe tout l'écran, le texte se pose dans ses parties sombres */
.fin { position: absolute; inset: 0; z-index: 5; overflow-y: auto; background: #050607; text-align: center; }
.tableau { position: fixed; inset: -10% 0 auto; width: 100%; height: 100%; object-fit: cover; object-position: 50% 50%; }
.texte { position: relative; min-height: 100%; display: flex; flex-direction: column; justify-content: space-between; gap: 17vh; max-width: 560px; margin: 0 auto; }
.fin .plaque { font-size: 44px; margin: calc(20px + env(safe-area-inset-top)) 16px 0; }
.bilan { display: grid; gap: 8px; padding: 70px 16px calc(14px + env(safe-area-inset-bottom)); background: linear-gradient(#05060700, #050607d9 70px, #050607f2); }
.raison { font-size: 19px; text-wrap: balance; }
.fin ul { display: flex; justify-content: center; gap: 8px; } .fin li { display: grid; justify-items: center; line-height: 1.15; flex: 1; min-width: 0; } .fin li img { width: 56px; height: 56px; border-radius: 4px; } .fin li b { font: 600 19px var(--plaque); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .fin li span { font-size: 14px; }

/* viser : les chances avant de dépenser l'action */
.maux { position: absolute; top: -4px; left: -7px; display: grid; gap: 2px; z-index: 1; } .actif .maux { left: auto; right: 2px; top: 2px; } .maux svg { width: 21px; height: 21px; padding: 3px; border-radius: 5px; background: #6b2fa0; fill: none; stroke: #fff; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.bulle { position: absolute; top: 0; left: 0; width: 272px; visibility: hidden; display: grid; gap: 7px; padding: 9px; background: #0f1417f5; border: 1px solid var(--b, #ff6a4c); border-radius: 7px; box-shadow: 0 8px 26px #000b; pointer-events: none; z-index: 2; line-height: 1.2; font-size: 15px; } .bulle button { pointer-events: auto; }
.bulle::after { content: ''; position: absolute; width: 13px; height: 13px; background: #0f1417; border: solid var(--b, #ff6a4c); border-width: 0 0 1px 1px; } .bulle[data-cote=''] { &::after { display: none; } }
.bulle[data-cote='droite']::after { left: -7px; top: var(--fl); transform: translateY(-50%) rotate(45deg); } .bulle[data-cote='gauche']::after { right: -7px; top: var(--fl); transform: translateY(-50%) rotate(225deg); } .bulle[data-cote='dessus']::after { bottom: -7px; left: var(--fl); transform: translateX(-50%) rotate(-45deg); } .bulle[data-cote='dessous']::after { top: -7px; left: var(--fl); transform: translateX(-50%) rotate(135deg); }
.bulle .qui { display: grid; grid-template-columns: 42px 1fr 34px; gap: 9px; align-items: center; justify-items: stretch; text-align: left; font-size: 14px; line-height: 1.15; } .bulle .qui img { width: 42px; height: 42px; border-radius: 4px; } .bulle .qui b { display: block; font-size: 23px; line-height: 1; margin: 0 0 2px; } .bulle .qui button { width: 34px; height: 34px; align-self: start; display: grid; place-items: center; border-radius: 5px; background: #222a2f; } .bulle .qui svg { width: 20px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
.carac { display: grid; grid-template-columns: repeat(4, auto); gap: 4px; text-align: center; } .carac div { background: #1d2428; border-radius: 4px; padding: 4px 2px 3px; display: grid; } .carac dt { order: 2; font-size: 12.5px; line-height: 1.1; } .carac dd { font: 600 23px/1 var(--plaque); white-space: nowrap; } .carac small { font-size: 14px; margin-left: 2px; color: #ff8d78; }
.menace b { font-weight: 600; } .loin { color: #a9b3ba; border-top: 1px solid #39424a; padding-top: 6px; }
.bulle ul { display: grid; grid-template-columns: repeat(3, 1fr); text-align: center; font-size: 13px; line-height: 1.1; border-top: 1px solid #39424a; padding-top: 6px; } .bulle li b { display: block; font: 600 23px/1 var(--plaque); color: var(--jaune); }
.bulle .gros { min-height: 44px; font-size: 21px; } .mal { background: #4a2370; border-radius: 4px; padding: 4px 7px; } .mal b { font-weight: 600; }
.jet.ennemi { border-color: #a3261c; } .second { display: flex; align-items: center; gap: 10px; margin-top: 8px; padding-top: 8px; border-top: 1px solid #39424a; text-align: left; font-size: 15px; line-height: 1.2; max-width: 300px; animation: paraitre .2s .75s ease-out backwards; } .second b { display: block; font: 600 21px/1.05 var(--plaque); } .second .face { flex: none; width: 36px; height: 36px; }
.attaquer { background: var(--rouge); color: #fff; }
.jet { position: absolute; top: calc(66px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); width: max-content; max-width: 92vw; background: #0b0d0fe8; border: 1px solid #39424a; border-radius: 6px; padding: 9px 16px 10px; text-align: center; display: grid; justify-items: center; pointer-events: none; z-index: 2; }
.jet small { font-size: 15px; } .jet > b { font: 600 36px/1 var(--plaque); color: #f0e8d6; } .jet > span { font-size: 16px; } .jet.rate > b { color: #ee6248; }
.jet > b, .jet > span { animation: paraitre .2s .55s ease-out backwards; }
.faces { display: flex; gap: 8px; margin: 7px 0 6px; } .face { width: 46px; height: 46px; border-radius: 6px; animation: rouler .5s calc(var(--i) * 40ms) cubic-bezier(.2,.8,.3,1) backwards; }
.face.non { background: #22282c; color: #7d868b; } .face.ok { background: var(--os); color: #120d08; } .face.crit { background: var(--jaune); color: #120d08; box-shadow: 0 0 16px #d98a34b0; }
@keyframes rouler { from { transform: translateX(-90px) rotate(-420deg); opacity: 0; background: #22282c; } }
@media (prefers-reduced-motion: reduce) { .face, .jet > b, .jet > span { animation: none; } }

@media (min-width: 1000px) { /* ordinateur : une seule barre basse, la rue reste dégagée */
  .bas { max-width: min(1520px, 100vw - 32px); width: max-content; min-width: 940px; bottom: 14px; padding: 10px; border: 1px solid #39424a; border-radius: 6px; grid-template-columns: auto minmax(0, 1fr); gap: 16px; align-items: center; }
  .equipiers li { flex: none; width: 58px; } .equipiers li.actif { flex: none; width: 206px; } .equipiers button { height: 88px; } li:not(.actif) button { align-content: center; } .actif button { grid-template-columns: 76px 1fr; } .visage img { width: 46px; height: 46px; } .actif .visage img { width: 76px; height: 76px; } .actif .qui { gap: 7px; } .actif .qui b { font-size: 24px; } .points span { display: inline; }
  .tiroir { grid-template-columns: minmax(0, 1fr) 216px; gap: 16px; align-items: center; } .cases { display: flex; flex-wrap: wrap; } .case { width: 82px; height: 86px; grid-template-rows: 50px 1fr; } .case .vue img { height: 50px; }
  .valider .gros { min-height: 60px; flex-direction: column; gap: 1px; } .valider .rond { height: 60px; }
  
}
@media (min-width: 900px), (max-height: 480px) and (orientation: landscape) { /* la fin en deux colonnes : texte, image */
  .tableau { inset: 0 auto auto 50%; width: auto; aspect-ratio: 9 / 16; -webkit-mask: linear-gradient(90deg, #0000, #000 14% 86%, #0000); mask: linear-gradient(90deg, #0000, #000 14% 86%, #0000); }
  .texte { margin: 0 0 0 max(4vw, calc(50vw - 540px)); width: min(420px, 42vw); justify-content: center; gap: 18px; } .bilan { background: none; padding-top: 0; }
}
@media (max-height: 480px) and (orientation: landscape) { /* téléphone couché : tiroir sur le côté */
  .bas { inset: 0 0 0 auto; width: 300px; margin: 0; align-content: safe end; border: 0; border-left: 1px solid #39424a; gap: 6px; max-height: 100dvh; overflow-y: auto; } .equipiers button { height: 64px; } .visage img { width: 34px; height: 34px; } .actif button { grid-template-columns: 50px 1fr; gap: 7px; padding: 4px; } .actif .visage img { width: 50px; height: 50px; } .actif .qui { gap: 3px; } .actif .qui b { font-size: 20px; } .case { height: 66px; grid-template-rows: 36px 1fr; } .case .vue img { height: 36px; } .case b { font-size: 14px; } .cases { gap: 5px; } .alerte { position: static; transform: none; white-space: normal; text-align: center; font-size: 16px; } .valider .gros, .gros { min-height: 44px; } .valider .rond { height: 44px; } .valider .gros { flex-direction: column; gap: 0; padding: 4px; font-size: 20px; } .valider .gros small { font-size: 13px; } li:not(.actif) .coeurs { zoom: .72; } .valider { position: sticky; bottom: 0; background: #101417; padding-top: 4px; } .haut { right: 300px; }
  .message, .annonce, .jet { left: calc(50% - 150px); } .jet { top: 60px; } .message { max-width: calc(100vw - 340px); top: 66px; } .vague { inset: auto auto 10px 10px; } .annonce { top: 60px; } .annonce:not(.pouvoir) { width: calc(100vw - 310px); aspect-ratio: auto; height: 300px; }
  .carte > .grande { width: 130px; height: 130px; } .butin .portrait { height: 120px; object-position: 50% 21%; } .fiche > img { width: 90px; height: 90px; } .carte { max-width: 480px; }
  .fin .plaque { font-size: 32px; margin-top: 10px; padding: 6px 12px 8px; } .texte { gap: 8px; } .bilan { gap: 5px; } .fin li img { width: 40px; height: 40px; }
}
</style>
<style scoped src="./saint-loup.css"></style>
