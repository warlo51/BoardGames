<template>
  <main class="mission">
    <div class="vue">
      <canvas ref="toile" aria-label="La cour du fournil en 3D" />
      <div ref="calque" class="calque" aria-hidden="true" />
      <p v-if="annonce" class="annonce" :class="{ phase: annonce.phase }" role="status">{{ annonce.texte }}</p>
    </div>

    <template v-if="V && ecran === 'jeu'">
      <header>
        <p v-if="pnj?.objectif==='principal'" class="but"><b>La dernière traversée</b> Conduisez {{ CIVILS[pnj.profil].nom }} au refuge.</p>
        <p v-else class="but"><b>{{ exercice ? 'Exercice · non sauvegardé' : 'Objectif' }}</b> {{ allumees(V) }} lampe{{ allumees(V) > 1 ? 's' : '' }} allumée{{ allumees(V) > 1 ? 's' : '' }} sur {{ plan(V.plateau).but }}, puis tenir {{ plan(V.plateau).tenir }} rondes. <span class="points" :title="`${V.tenu} ronde(s) tenue(s)`"><i v-for="n in plan(V.plateau).tenir" :key="n" :class="{ plein: n <= V.tenu }" /></span></p>
        <div class="suie" :title="`Suie : ${V.suie} sur ${SUIE_MAX}`"><span>Suie <b>{{ V.suie }}</b>/{{ SUIE_MAX }}</span><div><i :style="{ width: `${Math.min(100, 5 * V.suie)}%` }" /><em v-for="q in [25, 50, 75]" :key="q" :style="{ left: `${q}%` }" :class="{ passe: V.haut >= q / 5 }" /></div><small>{{ V.vague ? SUIE_DIT[Math.min(3, Math.floor(V.haut / 5))] : `Prochaine vague à ${(V.haut >> 1) * 2 + 2}` }}</small></div>
        <div v-if="V.vague" class="prochaine" :class="{ bientot: V.vague.quand <= V.ronde }" :title="VAGUES[V.vague.id].texte"><p><b>{{ VAGUES[V.vague.id].nom }}</b><small>{{ V.vague.quand <= V.ronde ? 'En fin de ronde' : 'À la ronde suivante' }}, {{ parOu }}</small></p><span v-for="q in troupe(V.vague)" :key="q.t" :title="`${q.n} × ${ENNEMIS[q.t].nom}`"><img :src="lien(`ennemis/${q.t}-visage`)" :alt="ENNEMIS[q.t].nom"><b>{{ q.n }}</b></span></div>
        <p class="ronde">Ronde <b>{{ V.ronde }}</b><small>{{ duree }}</small></p>
        <button class="menu" :aria-expanded="menu" aria-controls="outils" @click="menu = !menu">Menu</button><div v-show="menu" id="outils" class="outils" @click="menu = false"><button @click="scene?.recentre(h?.c ?? V.heros.find(debout)?.c)">Recentrer</button><button v-if="V.plateau !== 'cour'" @click="scene?.recentre(undefined, true)">Voir tout</button><button v-if="plan(V.plateau).etages?.length" @click="tourneCoupe">Étages : {{ COUPES[coupe] }}</button><button :aria-pressed="grille" @click="regleGrille(!grille)">Quadrillage</button><button :aria-pressed="rapide" @click="rapide = !rapide; scene?.vitesse(rapide ? 1.9 : 1)">Rapide</button><button @click="aide = true">Règles</button><button @click="quitte">Quitter</button></div>
      </header>

      <EvenementsVague v-show="!sac" :partie="V" :lien="lien" />
      <aside v-if="pnj && !sac && !cible && !V.jet && pnj.etat==='attente'" class="escorte">
        <small>SAUVETAGE  ·  {{ CIVILS[pnj.profil].role }}</small>
        <h2>{{ CIVILS[pnj.profil].nom }} <span>{{ '♥'.repeat(pnj.pv) }}</span></h2>
        <p v-if="!suivi">{{ CIVILS[pnj.profil].effet }}</p>
        <p class="ordre">{{ pnj.avec ? 'Suit '+HEROS[pnj.avec].nom+' · Rejoignez la croix verte.' : !h ? 'Choisissez un héros.' : !libre ? 'Terminez le tour de ce héros.' : !ordres.length ? 'Approchez un héros sur une case voisine.' : pnj.soigne ? 'Recrutez ce civil pour partir.' : 'Soignez Basile puis escortez-le.' }}</p>
        <p v-if="pnj.garde">À couvert jusqu’à la fin de la ronde.</p>
        <button v-for="o in ordres" :key="o" :class="{fort:o!=='Protéger'}" :disabled="occupe" @click="agir(x=>aiderCivil(x,o))">{{ o }} · 1 action</button>
        <button v-if="etape!==null" class="fort" :disabled="occupe" @click="clic(etape!)">{{ etape===pnj.sortie ? 'Atteindre le refuge' : 'Vers le refuge' }} · {{ contact?.cout ?? 1 }} action{{ contact?.cout===2?'s':'' }}</button>
        <p v-else-if="pnj.avec===h?.id && !occupe">{{ libre ? 'Choisissez une autre case ou dégagez le passage.' : 'Terminez le tour de ce héros.' }}</p>
        <section v-if="suivi && V.bonus" class="facultatif" aria-label="Objectif secondaire">
          <small>FACULTATIF · {{ suivi.fiche.lieu }}</small>
          <h3>{{ suivi.fiche.titre }} <span>{{ suivi.nombre }}/{{ suivi.total }}</span></h3>
          <div class="progression"><i v-for="i in suivi.total" :key="i" :class="{obtenu:i<=suivi.nombre}" /></div>
          <template v-if="!V.bonus.verse">
            <p>{{ suivi.fiche.texte }}<template v-if="suivi.sites.length"> Agissez sur le repère ou juste à côté.</template></p>
            <button v-for="s in suivi.sites" :key="s.i" :disabled="occupe||!!s.raison" @click="agir(x=>interagitBonus(x,s.i))">
              <b>{{ s.marque }}</b> {{ s.raison || s.verbe + ' · 1 action' }}
            </button>
          </template>
          <p class="prime" role="status">{{ V.bonus.verse ? '✓ Obtenu · '+V.bonus.bilan : 'Gain · '+suivi.recompense }}</p>
          <details><summary>Changer de défi</summary>
            <select v-model="choix50" aria-label="Défi à tester"><option v-for="(q,k) in SECONDAIRES" :key="k" :value="k">{{ q.lieu }} · {{ q.titre }}</option></select>
            <p>{{ SECONDAIRES[choix50].texte }}</p>
            <button :disabled="occupe" @click="lance50(choix50)">Recommencer avec ce défi</button>
          </details>
        </section>
        <div v-else-if="sante"><small>ESCORTE {{ sante.mission+1 }} / 3</small>
          <p>Un ennemi voisin en fin de ronde retire 1 PV au civil. Protéger annule cette perte pour la ronde.</p>
          <p v-for="(n,id) in sante.blessures" :key="id">{{ HEROS[id].nom }} · {{ sante.soin===id ? 'Soigné au refuge' : '−'+n+' PV au départ' }}</p>
        </div>
        <details v-else><summary>Règles et autres civils</summary>
          <p>Un ennemi voisin en fin de ronde retire 1 PV au civil. Protéger annule cette perte pour la ronde. Un héros voisin peut prendre le relais. Perdre le civil met fin à cet exercice.</p>
          <select aria-label="Civil du prochain essai" v-model="profil"><option v-for="(q,k) in CIVILS" :key="k" :value="k">{{ q.nom }} · {{ q.role }}</option></select>
          <button :disabled="occupe" @click="nouvelEssai(profil)">Recommencer avec {{ CIVILS[profil].nom }}</button>
        </details>
        <small>{{ sante ? note51 : sauvegarde49 }}</small>
      </aside>
      <aside v-if="cible" class="cible" :aria-label="ENNEMIS[cible.t].nom">
        <div class="tableau"><img :src="lien(`ennemis/${cible.t}`)" alt="" :style="{ objectPosition: `50% ${HAUT[cible.t] ?? 12}%` }"><h2>{{ ENNEMIS[cible.t].nom }}</h2></div>
        <dl class="medailles"><div class="coeur"><dd>{{ fr(cible.pv) }}<small>/{{ ENNEMIS[cible.t].pv }}</small></dd><dt>Vie</dt></div><div><dd>{{ cible.armure }}</dd><dt>Armure</dt></div><div><dd>{{ ENNEMIS[cible.t].pas }}</dd><dt>Pas</dt></div><div><dd>{{ ENNEMIS[cible.t].deg }}</dd><dt>Dégâts</dt></div></dl>
        <div class="corps">
          <p>{{ ENNEMIS[cible.t].texte }}</p><p class="parade"><b>Pour le battre :</b> {{ ENNEMIS[cible.t].parade }}</p><p v-if="annonceDe" class="prepare"><b>En fin de ronde :</b> {{ annonceDe }}</p>
          <dl class="res" aria-label="Résistance par élément, une faiblesse est en vert"><div v-for="(el, i) in ELEMENTS" :key="el" :class="[{ moi: A?.el === el, craint: cible.res[i] < 0 }]" :title="cible.res[i] < 0 ? `Il craint l'élément ${el}` : `Il résiste à l'élément ${el}`"><dt>{{ el }}</dt><dd>{{ cible.res[i] > 0 ? '-' : cible.res[i] < 0 ? '+' : '' }}{{ Math.abs(cible.res[i]) }} %</dd></div></dl>
          <p v-if="cible.rosace">Rosace : le prochain allié ignore {{ cible.rosace.n }} points de résistance. Meilleure arme : {{ meilleure }}.</p>
          <template v-if="h"><p v-if="coup" class="prevu">{{ LUM[lumiere(V, cible.c) + 1] }} : <b>{{ coup.nombre }}d6 · {{ coup.il }}+</b> · {{ coup.chance }} % de toucher au moins une fois. Une touche au seuil inflige <b>{{ fr(coup.simple) }}</b> PV. Maximum <b>{{ fr(coup.crit) }}</b> PV. Critique {{ A?.crit5 ? 'sur 5 ou 6 si le dé touche' : 'sur 6' }}.<template v-if="coup.autres"> {{ coup.autres }} autre{{ coup.autres > 1 ? 's' : '' }} dans la ligne.</template><template v-if="coup.plus"> Voie +{{ coup.plus }} avant défense.</template><template v-if="cible.marque?.n && cible.marque.h !== h.id"> Marque active, un dé relancé si tout rate.</template><template v-if="libre && !occupe"><br><span class="ouie">{{ phraseBruit(bruitPrevu(h, A!.bruit)) }}</span></template></p><p v-else class="prevu">Hors de portée de {{ HEROS[h.id].nom }}.</p>
            <p v-if="tir?.cases.length" class="alerte-tir" aria-live="polite">{{ tir.zone ? 'Zone en ligne' : 'Trajectoire' }} · {{ tir.cases.length }} cases<br>{{ avertissement || 'Aucun allié exposé' }}</p>
            <button v-if="coup" class="fort" :disabled="!libre || occupe" @click="frappe">Attaquer<small>{{ A!.nom }}, {{ bruitDe(A!.bruit) }}</small></button></template>
        </div>
        <i class="cadre suie-cadre" :style="SUIE" /><button class="ferme" aria-label="Fermer" @click="cibleN = null">×</button>
      </aside>

      <dialog ref="confirmationTir" class="sortie" aria-labelledby="titre-tir">
        <h2 id="titre-tir">Tir allié possible</h2>
        <p>{{ attente?.texte }}</p><p>Les protections peuvent absorber le dégât. Un héros à 1 PV risque de tomber.</p>
        <div><button autofocus @click="confirmationTir?.close()">Annuler</button><button class="fort" @click="executeTir">Tirer quand même</button></div>
      </dialog>
      <dialog ref="sortie" class="sortie" aria-labelledby="titre-sortie" @close="destination = null">
        <template v-if="contact && h && destination !== null">
          <small>{{ HEROS[h.id].nom }} · {{ contact.proches }} Éteints au contact</small>
          <h2 id="titre-sortie">{{ contact.seuil ? 'Tenter une percée ?' : 'Se désengager ?' }}</h2>
          <p v-if="contact.couvert">Rempart neutralise une menace.</p>
          <p v-if="contact.seuil">Sur {{ contact.seuil }} ou plus, avance pour 2 actions. En cas d’échec, reste sur place et perds 1 action.</p>
          <p v-else>Le déplacement coûte 2 actions. Il t’en restera {{ restantes(V, h) - contact.cout }}.</p>
          <div><button autofocus @click="sortie?.close()">Annuler</button>
            <button class="fort" @click="confirmeSortie">{{ contact.seuil ? 'Lancer le dé · 4+' : 'Avancer · 2 actions' }}</button></div>
        </template>
      </dialog>
      <section v-if="V.jet && !occupe" class="jet" role="alertdialog" aria-label="Attaque ratée">
        <p v-if="V.jet.allie">Sans réussite à la relance, {{ HEROS[V.jet.allie].nom }} subira 1 dégât avant protection.</p>
        <h2>Raté · {{ (V.jet.faces ?? [V.jet.de]).join(' · ') }}</h2><p>Forcer l’arme relance tous les dés une fois. Elle prend une marque d'usure et l'attaque fait 1 bruit de plus.</p>
        <div><button class="fort" @click="agir((E) => force(E, true))">Forcer<small>{{ chanceJet }} % de toucher</small></button><button @click="agir((E) => force(E, false))">Laisser</button></div>
      </section>

      <section v-if="trouve && !occupe" class="trouve" role="dialog" aria-label="Trouvaille">
        <h2>{{ HEROS[trouve.h].nom }} fouille la cachette</h2>
        <div class="cartes">
          <article v-if="trouve.perso" class="carte" :class="`r${trouve.perso.rang}`"><img :src="lien(`${imageDe(trouve.perso.id)}-mini`)" alt="" width="96" height="96"><h3>{{ nomDe(trouve.perso.id) }}</h3><p class="rang">{{ RANGS[trouve.perso.rang] }}, réservé à {{ HEROS[trouve.h].nom }}<template v-if="trouve.perso.el !== 'neutre'"> · {{ trouve.perso.el }}</template></p><p v-for="t in effetsDe(trouve.perso)" :key="t">{{ t }}</p></article>
          <article v-for="p in trouve.pieces" :key="p.n" class="carte"><img :src="lien(`${imageDe(p.id)}-mini`)" alt="" width="96" height="96"><h3>{{ nomDe(p.id) }}</h3><p class="rang">{{ genreDe(p) }}<template v-if="p.el !== 'neutre'"> · {{ p.el }}</template></p><p>{{ COMMUNS[p.id].texte }}</p><p v-for="t in sertA(p)" :key="t" class="combi">{{ t }}</p></article>
        </div>
        <p v-if="trouve.reste">Le sac est plein : {{ trouve.reste }} objet{{ trouve.reste > 1 ? 's restent' : ' reste' }} dans la cachette. Fais de la place, puis fouille à nouveau.</p>
        <button class="fort" @click="trouve = null">Continuer</button>
      </section>

      <section v-if="aVoie && !occupe && !V.jet && !trouve" class="trouve voies" role="dialog" aria-label="Choix de la voie">
        <h2>{{ HEROS[aVoie.id].nom }}, niveau {{ niveau(aVoie) }} : choisis sa voie</h2><p>Elle reste la même jusqu'à la fin de la partie.</p>
        <div class="cartes"><article v-for="v in VOIES[aVoie.id]" :key="v.id" class="carte"><h3>{{ v.nom }}</h3><p class="rang">{{ v.role }}</p><p v-for="(d, i) in v.dons" :key="d[0]" :class="{ futur: niveau(aVoie) < i + 2 }"><b>Niveau {{ i + 2 }}, {{ d[0] }}.</b> {{ d[1] }}</p><button class="fort" @click="choisitVoie(aVoie.id, v.id)">Choisir {{ v.nom }}</button></article></div>
      </section>

      <aside v-if="sac && h && !trouve" class="sac" aria-label="Sac et armes">
        <button class="ferme" aria-label="Fermer" @click="sac = false">×</button><h2>{{ HEROS[h.id].nom }}</h2><h3>Niveau {{ niveau(h) }}<template v-if="voieDe(h)">, voie {{ voieDe(h)!.nom }}</template></h3><p class="legende">{{ PALIERS[niveau(h)] ? `${h.xp} points sur ${PALIERS[niveau(h)]} pour le niveau suivant.` : `${h.xp} points, niveau le plus haut.` }}</p><p v-for="d in donsDe(h)" :key="d[0]" class="don"><b>{{ d[0] }}.</b> {{ d[1] }}</p><p class="legende">Changer ce qu'il tient ou porte est gratuit, une fois par tour. Donner à un voisin est gratuit aussi. Combiner prend une action.</p>
        <ul class="places"><li v-for="e in places" :key="e.ou" :class="{ vide: !e.p }"><small>{{ e.nom }}</small><img v-if="e.p" :src="lien(`${imageDe(e.p.id)}-mini`)" alt="" width="48" height="48"><b>{{ e.p ? nomDe(e.p.id) : e.vide }}</b></li></ul>
        <p v-if="h.change" class="legende"><b>Déjà changé ce tour.</b> Il pourra de nouveau changer à la prochaine ronde.</p>
        <button v-for="q in aFaire" :key="q.fait" class="fort combiner" :disabled="occupe || !libre" @click="agir((E) => combine(E, E.actif!, q.fait))">Fabriquer : {{ nomDe(q.fait) }}<small>{{ nomDe(q.a.id) }} + {{ nomDe(q.b.id) }}. {{ COMMUNS[q.fait].texte }}</small></button>
        <template v-for="(l, i) in [h.perso, h.sac]" :key="i"><h3>{{ i ? `Sac, ${auSac(h)} place${auSac(h) > 1 ? 's' : ''} sur ${HEROS[h.id].sac}, sans compter ce qu'il tient ou porte` : 'Réservé à ce héros' }}</h3><p v-if="i && !l.length" class="legende">Vide. Fouille les cachettes marquées « ? ».</p>
          <article v-for="p in l" :key="p.n" class="ligne" :class="[`r${p.rang}`, { tenue: equipee(h, p.n) }]"><img :src="lien(`${imageDe(p.id)}-mini`)" alt="" width="56" height="56">
            <div><b>{{ nomDe(p.id) }}</b> <em>{{ [ouEst(h, p), ...estArme(p.id) ? [mainsDe(p)] : [], RANGS[p.rang], p.el === 'neutre' ? '' : p.el].filter(Boolean).join(', ') }}</em><small v-if="estArme(p.id)">{{ stats(h, p) }}<template v-if="p.usure"> · usure {{ p.usure }}/3</template></small><small v-for="t in effetsDe(p)" :key="t">{{ t }}</small><small v-if="p.reste">{{ p.id === 'planches-clous' ? `Encore ${p.reste} pose${p.reste > 1 ? 's' : ''}.` : `Encore ${p.reste} dégâts à absorber.` }}</small><small v-if="charges(p)">{{ charges(p) }}</small><small v-for="t in i ? sertA(p) : []" :key="t" class="combi">{{ t }}</small>
              <span class="gestes"><button v-for="g in gestesDe(h, p)" :key="g.ou" :disabled="occupe || !!g.non" :title="g.non" @click="agir((E) => garnit(E, E.actif!, p.n, g.ou))">{{ g.nom }}<small v-if="g.non && !h.change">{{ g.non }}</small></button><button v-if="p.id === 'fouet-meches' && rangDe(h, p.id) > 1" @click="agir((E) => inverse(E, E.actif!))">{{ h.sens > 0 ? 'Il repousse' : 'Il attire' }}, changer</button><template v-if="i"><button v-for="a in voisins" :key="a.id" :disabled="occupe" @click="agir((E) => donne(E, E.actif!, p.n, a.id))">Donner à {{ HEROS[a.id].nom }}</button><button :disabled="occupe" @click="agir((E) => laisse(E, E.actif!, p.n))">Laisser</button></template></span></div></article></template>
      </aside>

      <div v-if="arrivee" class="arrivee" role="status"><div class="foule"><img v-for="(t, i) in arrivee.liste" :key="i" :src="lien(`ennemis/${t}-pied`)" alt="" :class="{ petit: t === 'nuee' }"></div><p>{{ arrivee.nom }}</p><img class="bord" :src="lien('cadres/vague')" alt=""></div>

      <nav class="portraits" aria-label="Les héros">
        <button v-for="q in V.heros" :key="q.id" :aria-pressed="V.actif === q.id" :disabled="occupe || q.joue || !!q.terre || q.sorti" :class="{ joue: q.joue, terre: q.terre || q.sorti }" :aria-label="`${HEROS[q.id].nom}, ${q.pv} cœurs sur ${HEROS[q.id].pv}`" @click="prend(q.id)">
          <img :src="lien(`heros/${q.id}-visage`)" alt=""><i class="cadre" :style="CUIVRE" /><span class="niveau" :title="`Niveau ${niveau(q)}`">{{ niveau(q) }}</span><span v-if="menaces[q.id]" class="danger" :title="`Visé en fin de ronde : ${menaces[q.id]} dégâts s'ils touchent`">-{{ menaces[q.id] }}</span>
          <span class="nom">{{ HEROS[q.id].nom }}</span><span class="coeurs"><i :style="{ width: `${100 * q.pv / HEROS[q.id].pv}%` }" /><b>{{ q.pv }}/{{ HEROS[q.id].pv }}</b></span>
          <span v-if="q.sorti || q.terre || q.joue" class="mention">{{ q.sorti ? 'Hors jeu' : q.terre ? `À terre, ${q.terre} ronde${q.terre > 1 ? 's' : ''}` : 'A joué' }}</span>
        </button>
      </nav>

      <footer>
        <div class="banc-tir" v-if="banc && !V.jet && !sac">
          <button :disabled="occupe" @click="essaiTir(false)">Rejouer le tir direct</button>
          <button :disabled="occupe" @click="essaiTir(true)">Rejouer la zone</button>
        </div>
        <p v-if="conseil && !V.jet && !cible && !sac" class="conseil"><span>{{ conseil }}</span><button @click="ferme">Compris</button></p>
        <div v-if="h" class="plaque">
          <p class="etat"><b>{{ HEROS[h.id].nom }}</b> <span class="jetons" role="img" :aria-label="`${restantes(V, h)} actions`"><i v-for="n in ACTIONS" :key="n" :class="{ plein: n <= restantes(V, h) }" /></span><span class="puce" :class="`l${lumiere(V, h.c) + 1}`" :title="`Avec cette arme, ${viseDes(h, lumiere(V, h.c)).chance} % de toucher avant bonus sur une case pareille, on te touche à ${chance(-lumiere(V, h.c))} %`">{{ LUM[(caseVue ?? 0) + 1] }} : arme {{ viseDes(h, caseVue ?? 0).chance }} %, on te touche à {{ chance(-(caseVue ?? 0)) }} %</span><span class="puce" :class="{ ouie: ecoute.n }">{{ occupe ? (h.bruit ? `Bruit ${h.bruit}` : 'Aucun bruit') : phraseBruit(ecoute.n) }}</span><span v-if="h.charge" class="puce bon">Prochaine touche +2</span><span v-if="h.bouclier" class="puce bon">Bouclier {{ h.bouclier }}</span><span v-if="h.sourdine" class="puce bon">Fumée : -{{ h.sourdine }} bruit</span><span v-if="h.regen" class="puce bon">+1 cœur, encore {{ h.regen }} ronde{{ h.regen > 1 ? 's' : '' }}</span><span v-if="h.englue" class="puce mal">Englué</span><span v-if="h.aveugle" class="puce mal">Aveuglé</span><span v-if="h.fele" class="puce mal">Bras fêlé</span><span v-if="essaimPerdu(V, h)" class="puce mal">Essaim dispersé</span></p>
          <p v-if="contact?.proches && !occupe && !vise && !V.jet" class="pression" role="status">
            <b>{{ contact.seuil ? 'Encerclé' : contact.pression ? 'Engagé' : 'Protégé' }}</b>
            · {{ contact.proches }} au contact{{ contact.couvert ? ' − 1 (Rempart)' : '' }}
            · {{ contact.pas }} pas · {{ contact.cout }} action{{ contact.cout > 1 ? 's' : '' }}{{ contact.seuil ? ' · jet 4+' : '' }}
            <span v-if="restantes(V, h) < contact.cout"> · Actions insuffisantes</span>
            <span v-else-if="!contact.issue"> · Aucun passage libre</span>
          </p>
          <p v-if="vise !== null || h.pas || !restantes(V, h)" class="consigne">{{ consigne }}</p>
          <div class="gestes-ici">
            <button v-if="lampe" class="fort" :disabled="occupe || !libre || restantes(V, h) < lampe.actions" @click="agir((E) => allume(E, E.actif!))" @pointerenter="survolBruit = lampe.bruit" @pointerleave="survolBruit = 0">{{ lampe.actions > 1 ? 'Réparer' : 'Rallumer' }}<small>{{ lampe.actions > 1 ? '2 actions, bruit 1' : bruitDe(0) }}</small></button>
            <button v-if="aRelever(V, h.id).length" class="fort" :disabled="occupe || !libre" @click="agir((E) => releve(E, E.actif!))">Relever {{ HEROS[aRelever(V, h.id)[0].id].nom }}<small>{{ bruitDe(0) }}</small></button>
            <button v-if="cachesProches(V, h.id).length" :disabled="occupe || !libre || (V.caches[cachesProches(V, h.id)[0]].vu && !prenable(h, V.caches[cachesProches(V, h.id)[0]].p))" @click="agir((E) => fouille(E, E.actif!))">{{ V.caches[cachesProches(V, h.id)[0]].vu ? 'Reprendre' : 'Fouiller' }}<small>{{ V.caches[cachesProches(V, h.id)[0]].vu ? bruitDe(0) : 'suie -1, sans bruit' }}</small></button>
            <button v-for="t in chantiers" :key="t.quoi" :disabled="occupe || !libre || restantes(V, h) < COUTS[t.quoi].actions" :aria-pressed="vise === t.quoi" @click="bricole(t.quoi)" @pointerenter="survolBruit = COUTS[t.quoi].bruit" @pointerleave="survolBruit = 0">{{ COUTS[t.quoi].nom }}<small>{{ COUTS[t.quoi].actions > 1 ? '2 actions, ' : '' }}{{ bruitDe(COUTS[t.quoi].bruit) }}</small></button>
            <button v-if="aFaire.length" class="fort" :disabled="occupe || !libre" @click="sac = true; cibleN = null">Fabriquer<small>{{ nomDe(aFaire[0].fait) }}</small></button>
          </div>
        </div>
        <p v-else class="invite">{{ occupe ? 'La ville bouge…' : 'Choisis à gauche le héros qui joue maintenant.' }}</p>
        <div v-if="h" class="cartes-main" role="group" aria-label="Cartes en main">
          <div v-for="(k, i) in cartes" :key="k.cle" class="place" :style="{ '--i': i - (cartes.length - 1) / 2 }">
            <button class="jeu" :class="[`r${k.rang}`, { tenue: k.tenue || k.gauche, gris: k.gris && !k.passif && !k.gauche, passif: k.passif, vif: k.plein, prenable: !occupe && !!k.vers, partie: glisse?.k.cle === k.cle }]" :aria-pressed="k.presse" :aria-disabled="k.gris || occupe" :aria-label="`${k.titre}. ${k.pied}`" @click="presseCarte(k)" @pointerdown="saisit(k, $event)" @pointermove="deplace" @pointerup="depose" @pointercancel="relache" @dragstart.prevent @pointerenter="montreCarte(k, $event)" @pointerleave="cacheCarte" @focus="montreCarte(k, $event)" @blur="cacheCarte">
              <img :src="lien(k.img)" alt=""><span class="titre">{{ k.titre }}</span><span class="chiffres"><em v-for="c in k.chiffres" :key="c[0]" :class="c[0]" :title="c[2]">{{ c[1] }}</em></span><span class="pied">{{ k.pied }}</span><i class="cadre" :style="CUIVRE" />
            </button>
          </div>
        </div>
      </footer>
      <div class="coin"><button v-if="h" class="ouvre-sac" :aria-pressed="sac" @click="sac = !sac; cibleN = null">Fiche et sac<small>{{ auSac(h) }} sur {{ HEROS[h.id].sac }}</small></button><button v-if="h" class="fin" :disabled="occupe || !!V.jet" @click="agir(termine)">Finir le tour</button></div>
      <CarteGlissee v-if="glisse" :geste="glisse" :image="lien(glisse.k.img)" />
      <aside v-if="loupe && h && !glisse" class="loupe" :style="{ left: `${loupe.x}px`, bottom: `${loupe.y}px` }"><h3>{{ loupe.k.titre }}</h3><p class="rang">{{ loupe.k.genre }}</p><p v-for="t in loupe.k.textes" :key="t">{{ t }}</p><p class="prevu">{{ loupe.k.aide }}</p></aside>
    </template>

    <Infirmerie v-if="camp51 && sante" :s="sante" :lien="lien" :charge="charge51" :message="note51" @soin="choixSoin51" @partir="depart51()" @simulation="simulation51" @rejouer="rejoue51" @fermer="ferme51"/>
    <section v-else-if="ecran !== 'jeu'" class="accueil">
      <div>
        <template v-if="ecran === 'fin' && V">
          <h1 v-if="V.escorte?.etat==='sauve'">{{ CIVILS[V.escorte.profil].nom }} est au refuge !</h1>
          <h1 v-else-if="V.fin==='civil'">Le civil est perdu</h1>
          <h1 v-else>{{ V.fin === 'gagne' ? 'La cour est rallumée' : V.fin === 'suie' ? 'La suie a tout recouvert' : "Plus personne n'est debout" }}</h1>
          <p>{{ plan(V.plateau).nom }} : {{ V.ronde }} ronde{{ V.ronde > 1 ? 's' : '' }}, {{ duree }}, {{ V.compte.tues }} Éteint{{ V.compte.tues > 1 ? 's' : '' }} vaincu{{ V.compte.tues > 1 ? 's' : '' }}.</p>
          <template v-if="suivi && V.bonus">
            <p><b>{{ suivi.fiche.titre }} · {{ suivi.nombre }}/{{ suivi.total }}</b> — {{ V.bonus.verse ? 'Gain reçu · '+V.bonus.bilan : 'Défi facultatif non accompli. Aucune pénalité.' }}</p>
            <button class="fort" @click="lance50(V.bonus.mission)">Rejouer ce défi</button>
            <div class="versions"><button v-for="(q,k) in SECONDAIRES" :key="k" @click="lance50(k)">{{ q.lieu }}<small>{{ q.titre }}</small></button></div>
          </template>
          <div v-else-if="V.escorte" class="versions"><button v-for="(c,k) in CIVILS" :key="k" @click="nouvelEssai(k)">{{ c.nom }} · {{ c.role }}</button></div>
          <button v-else class="fort grand" @click="commence(V!.plateau, V!.graine)">Rejouer la même partie</button>
        </template>
        <template v-else><h1>Mission d'essai des Éteints</h1><p>Trois actions par héros. La lumière aide à toucher et protège. Le bruit fait venir les Éteints.</p></template>
        <p v-if="chargement" class="charge" role="status">{{ chargement }}</p>
        <template v-else>
          <button class="fort" @click="ouvre51">Infirmerie · Trois escortes</button>
          <button class="fort" @click="ouvre50">Jouer ou reprendre les défis facultatifs</button>
          <button class="fort" @click="ouvre49">Jouer ou reprendre l’escorte</button>
          <button v-if="reprise && ecran === 'debut'" class="fort grand" @click="reprend">Reprendre ma partie, ronde {{ reprise.E.ronde }}</button>
          <fieldset><legend>L'équipe, de deux à quatre héros</legend><div class="choix"><label v-for="(q, id) in HEROS" :key="id" :class="{ pris: equipe.includes(id) }"><input v-model="equipe" type="checkbox" :value="id" :disabled="!equipe.includes(id) && equipe.length > 3"><img :src="lien(`heros/${id}-visage`)" alt="" width="60" height="60"><span><b>{{ q.nom }}</b><em>{{ q.role }}</em><small>{{ q.effet }}</small><small class="faible">{{ q.faiblesse }}</small></span></label></div></fieldset>
          <fieldset><legend>Niveau de départ</legend><div class="niveaux"><button v-for="n in 4" :key="n" :aria-pressed="depart === n" @click="depart = n">Niveau {{ n }}<small>{{ ['Sans voie au début', 'Voie et premier don', 'Deuxième don', 'Tous les dons'][n - 1] }}</small></button></div></fieldset>
          <fieldset><legend>Difficulté</legend><div class="niveaux"><button v-for="(q, id) in DIFFICULTES" :key="id" :aria-pressed="difficulte === id" @click="difficulte = id">{{ q.nom }}<small>{{ q.texte }}</small></button></div></fieldset>
          <div class="versions"><button v-for="id in ['cour', 'place']" :key="id" class="fort grand" :disabled="equipe.length < 2" @click="commence(id)">{{ PLATEAUX[id].nom }}<small>{{ PLATEAUX[id].intro }}</small></button><button class="fort grand" :disabled="equipe.length < 2" @click="commence(auHasard(Math.floor(Math.random() * 1e9)))">Quatre quartiers<small>La place et trois quartiers tirés au hasard, avec des étages à explorer.</small></button></div>
          <button @click="aide = true">Lire les règles en deux minutes</button>
          <table v-if="bilans.length"><caption>Tes parties</caption><thead><tr><th>Plateau</th><th>Héros</th><th>Résultat</th><th>Rondes</th><th>Durée</th></tr></thead><tbody><tr v-for="(b, i) in bilans" :key="i"><td>{{ /^(cour|place|quartiers:)/.test(b.mode) ? plan(b.mode).nom : 'Ancien essai' }}</td><td>{{ b.n }}</td><td>{{ b.gagne ? 'Gagné' : 'Perdu' }}</td><td>{{ b.rondes }}</td><td>{{ temps(b.s) }}</td></tr></tbody></table>
        </template>
      </div>
    </section>

    <section v-if="aide" class="regles" role="dialog" aria-label="Règles de la mission" @click.self="aide = false">
      <div><button class="ferme" aria-label="Fermer" @click="aide = false">×</button><h2>Les règles en bref</h2>
        <ul><li><b>But :</b> rallume le nombre de lampes demandé, puis finis trois rondes sans qu'il redescende. Tu perds si la suie arrive à 20 ou si plus aucun héros n'est debout.</li>
          <li><b>Un tour :</b> choisis un héros à gauche, puis touche une case turquoise pour avancer, un ennemi pour l'attaquer, ou une carte de sa main. Tu peux aussi glisser une carte jusqu'à sa cible : ennemi, allié, lampe, porte ou case. Lâchée ailleurs, elle revient en main. Passe la souris sur une carte pour lire ce qu'elle fait. Termine avec « Finir le tour ».</li>
          <li><b>Engagement :</b> compte les Éteints sur les quatre cases voisines au départ, hors murs et barricades. Un ou plusieurs retirent un pas (minimum un). Dès deux, avancer coûte deux actions. Dès trois, il faut aussi réussir un 4+ au dé. Un échec coûte une action sans bouger. Sans passage libre, repousse ou élimine un ennemi.</li>
          <li><b>Couverture :</b> le Rempart de Fournaud retire une menace à chaque allié voisin. Les cheminées et les pas gratuits de Grimaud gardent leur coût habituel.</li>
          <li><b>Alliés :</b> un héros passe par-dessus ses alliés, et leur case ne lui coûte aucun pas. Il ne peut pas s'arrêter sur eux. Un Éteint, lui, bloque le passage.</li>
          <li><b>Bâtiments :</b> un intérieur inexploré cache peut-être des Éteints. À 3 pas, tes héros entendent : silence, ça remue ou ça grouille. Le premier qui entre, ou qui perce un mur, le découvre et gagne 1 point d'expérience. Les Éteints cachés surgissent alors, jamais à côté d'un héros, et n'agissent qu'en fin de ronde. Un intérieur se découvre une seule fois.</li>
          <li><b>Événements :</b> chaque vague annoncée apporte une carte, bonne ou mauvaise, affichée en haut à gauche avec son effet. Elle commence la ronde après l'arrivée de la vague et s'arrête toute seule. Les douze cartes passent toutes avant qu'une revienne.</li>
          <li><b>Tirs alliés :</b> avec une arme qui porte à 3 cases ou plus, un tir entièrement raté inflige 1 dégât au premier allié sur sa trajectoire. Une arme en ligne inflige 1 dégât à chaque allié sur toute la ligne, même derrière la cible. Le jeu te prévient et te demande avant de tirer. Les pouvoirs ne blessent jamais un allié.</li>
          <li><b>Bruit :</b> chaque point s'entend à 3 cases. Dès que le héros finit son tour, les Éteints qui ont entendu avancent et frappent. La zone bleue et les « ! » les montrent avant que tu agisses. Une boîte à grelots les envoie ailleurs.</li>
          <li><b>Intentions :</b> chaque Éteint affiche ce qu'il fera en fin de ronde : le héros qu'il vise et ses dégâts, ou la lampe en danger. Déplace-toi, bloque-le ou vaincs-le pour changer la suite. Clique sur lui pour voir son chemin en rouge et la façon de le battre. Un bruit peut le faire agir plus tôt.</li>
          <li><b>Lumière :</b> une cible éclairée est plus facile à toucher pour les héros (seuil −1), une cible dans le noir est plus difficile à toucher (+1). Pour les Éteints, c’est l’inverse.</li>
          <li><b>Lampes :</b> rallumer une lampe éteinte prend une action. Réparer une lampe cassée en prend deux et fait 1 bruit. L'Éteigneur éteint les lampes, le Conduit les casse.</li>
          <li><b>Suie :</b> elle monte de 1 par ronde. Rallumer une lampe la fait baisser de 1. À 10, les rues sans lampe deviennent noires.</li>
          <li><b>Vagues :</b> une vague se prépare à chaque nouveau nombre pair de suie. Le haut de l'écran montre qui vient et par où, une ronde entière à l'avance. Les entrées sont marquées sur le plateau. Les vagues grossissent à 5, 10 et 15 de suie, et la même ne vient jamais deux fois de suite.</li>
          <li><b>Chaque vague a sa manière :</b> <template v-for="q in VAGUES" :key="q.nom">{{ q.nom }} : {{ q.texte }} </template></li>
          <li><b>Dés :</b> 2d6 signifie deux dés à six faces. Chaque dé qui atteint le seuil indiqué touche. Un critique double sa touche. Les bonus fixes vont sur la meilleure touche, puis l’armure et la résistance s’appliquent au total. Les pouvoirs gardent un dé par cible. Les dés noirs sont ceux des Éteints.</li>
          <li><b>Fouille :</b> une cachette « ? » prend une action. Elle donne deux objets au hasard et retire 1 de suie. Une fois sur quatre, elle cache aussi un objet réservé au héros qui fouille : ouvragé, rare ou légendaire.</li>
          <li><b>Sac :</b> quatre places, deux pour Grimaud. Les objets réservés n'en prennent pas. On donne librement à un voisin, sauf les objets réservés.</li>
          <li><b>Usure :</b> forcer un raté use l'arme. À trois marques, elle fait 1 dégât de moins et ne se force plus. Change d'arme, ou utilise un pain de cire.</li>
          <li><b>Deux mains, une protection :</b> une arme à deux mains occupe tout. Avec une arme à une main, la main gauche peut tenir un bouclier, une lanterne ou une seconde arme de même portée. Cette paire ajoute un dé, qui fait 2 dégâts s'il touche, et 1 de bruit. L'arme de droite garde son élément et son effet. Une protection et un accessoire à la fois. Ce qui est tenu ou porté ne prend pas de place dans le sac, et rien n'agit depuis le sac.</li>
          <li><b>Combiner :</b> six paires d'objets en donnent un plus fort. Le sac prévient quand c'est possible.</li>
          <li><b>Barricader :</b> avec des planches, une action ferme une porte et fait 1 bruit. Elle tient 6 dégâts. Les Éteints font le tour s'il est court, sinon ils la frappent. Le bruit la traverse, mais porte 3 cases de moins. Une planche bouche aussi une cheminée.</li>
          <li><b>Percer un mur :</b> avec la barre à brèche, deux actions et 3 bruits. Le passage reste ouvert pour tout le monde, Conduits compris.</li>
          <li><b>Renverser un réverbère :</b> deux actions et 3 bruits, sans objet. Il fait 4 dégâts sur trois cases et en bloque deux. La lampe est perdue et la suie monte de 1. Il faut garder assez de lampes pour gagner.</li>
          <li><b>Expérience :</b> vaincre un Éteint rapporte de 1 à 4 points, et 1 point aux alliés qui l'ont blessé. Rallumer une lampe, relever un allié ou rendre 3 cœurs d'un coup rapporte 1 point. Fournaud gagne aussi 1 point à chaque coup reçu à la place d'un allié.</li>
          <li><b>Niveaux :</b> à 8 points, le héros choisit une voie et reçoit son premier don. Il en reçoit d'autres à 22 et 42 points. Ses dons se lisent dans « Fiche et sac ».</li>
          <li><b>Pas dans cet essai :</b> l'expérience ne passe pas encore d'une partie à l'autre.</li></ul>
        <h2>Les sept Éteints</h2><div class="betes"><article v-for="(q, id) in ENNEMIS" :key="id"><img :src="lien(`ennemis/${id}-visage`)" alt="" width="64" height="64"><div><h3>{{ q.nom }}</h3><p>{{ q.texte }}</p><p class="parade"><b>Pour le battre :</b> {{ q.parade }}</p></div></article></div></div>
    </section>
  </main>
</template>

<script setup lang="ts">
// Mission d'essai (tâche 05) : la même partie avec trois actions fixes ou des dés d'équipe. Page séparée, le jeu en ligne ne change pas.
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import Infirmerie from '~/components/Horde/Infirmerie.vue';
import { exemple, choisirSoin, lancerEtape, bilanSante, simulerDefaite, relireSante, type SuiviSante } from '~/utils/horde/essai-mission/infirmerie';
import CarteGlissee from '~/components/Horde/CarteGlissee.vue';
import EvenementsVague from '~/components/Horde/EvenementsVague.vue';
import { PALIERS, VOIES } from '~/utils/horde/essai-mission/voies';
import { COMMUNS, DEGATS_GAUCHE, DEUX_MAINS, estArme, imageDe, nomDe, ouVa, PERSOS, RANGS, RECETTES, type Piece, type Place } from '~/utils/horde/essai-mission/equipement';
import { auHasard, PLATEAUX, plan, type NomPlateau } from '~/utils/horde/essai-mission/plateaux';
import { SECONDAIRES, type MissionBonus, essaiBonus, suiviBonus, interagitBonus, CIVILS, type ProfilCivil, missionEscorte, distanceRefuge, actionsCivil, aiderCivil, exposition, auSac, complete, empeche, engagement, equipe as garnit, equipee, prenable, viseDes, probabilite, salve, DIFFICULTES, type Difficulte, type Vague, intentions, type Intention, aChoisir, bonus, bruitPrevu, geleePrete, niveau, prendVoie, COUTS, installe, travaille, travaux, type Travail, arme, casesHuile, combinaisons, combine, donne, enLigne, enMain, inverse, laisse, pasLibres, rangDe, recule, receveurs, tient, ACTIONS, allume, allumees, aRelever, attaque, atteignables, avance, BOUCHES, cachesProches, chance, charge, choisit, ciblesPouvoir, coutLampe, degats, debout, ELEMENTS, ENNEMIS, entendent, essaimPerdu, force, fouille, HEROS, LAMPES, lampesProches, libreDecor, lumiere, modifie, nouvelle, objet, peut, pouvoir, releve, restantes, SUIE_MAX, termine, VAGUES, visables, voisines, ecart, type Etat, type Fait, type Heros } from '~/utils/horde/essai-mission/regles';
useHead({ title: "Horde, mission d'essai", meta: [{ name: 'robots', content: 'noindex' }] });
type Scene = Awaited<ReturnType<typeof import('~/utils/horde/essai-mission/scene').creerScene>>; interface Bilan { mode: string; n: number; gagne: boolean; rondes: number; s: number }
const lien = (p: string) => `/horde/eteints/${p}.webp`, fr = (n: number) => String(Math.round(n * 100) / 100).replace('.', ','), temps = (s: number) => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')}`;
const LUM = ['Dans le noir', 'En pénombre', 'En pleine lumière'], BRUIT_POUVOIR: Record<string, number> = { isaure: 1, grimaud: 1, ambroise: 2 }, CLE = 'horde-essai-partie', CLE_BILAN = 'horde-essai-bilans';
const toile = ref<HTMLCanvasElement>(), calque = ref<HTMLElement>(), chargement = ref('Chargement de la cour…'), ecran = ref<'debut' | 'jeu' | 'fin'>('debut'), aide = ref(false), grille = ref(false), rapide = ref(false), occupe = ref(false), equipe = ref(['odalie', 'fournaud', 'isaure', 'aubeline']), annonce = ref<{ texte: string; phase: boolean } | null>(null), bilans = ref<Bilan[]>([]), reprise = shallowRef<{ E: Etat; s: number } | null>(null), secondes = ref(0), duree = computed(() => temps(secondes.value));
/** V : la partie telle qu'elle est montrée. E avance d'abord, V suit quand l'animation est finie. */
const V = shallowRef<Etat | null>(null), scene = shallowRef<Scene>(), vise = ref<null | 'pouvoir' | 'gelee' | Travail['quoi'] | number>(null), sac = ref(false), trouve = shallowRef<Extract<Fait, { t: 'trouve' }> | null>(null), cibleN = ref<number | null>(null); let E: Etat | null = null, parti = false, horloge: ReturnType<typeof setInterval> | undefined, efface: ReturnType<typeof setTimeout> | undefined;
const h = computed(() => V.value?.actif ? V.value.heros.find((q) => q.id === V.value!.actif)! : null), cible = computed(() => V.value?.ennemis.find((e) => e.n === cibleN.value) ?? null), P = computed(() => h.value ? ciblesPouvoir(V.value!, h.value.id) : null);
const sortie = ref<HTMLDialogElement>(), destination = ref<number | null>(null);
const contact = computed(() => {
  const s = V.value, q = h.value;
  if (!s || !q) return null;
  const etat = engagement(s, q);
  return { ...etat, issue: !etat.proches || atteignables(s, q.id).size > 0 };
});
function confirmeSortie() {
  const k = destination.value;
  sortie.value?.close();
  destination.value = null;
  if (k !== null) agir(s => avance(s, s.actif!, k));
}
const libre = computed(() => !!h.value && peut(V.value!, h.value.id)), bruitDe = (n: number) => (n ? `bruit ${n}` : 'sans bruit');
/** L'objet du sac que le joueur est en train de viser. */
const objetVise = computed(() => typeof vise.value === 'number' ? h.value?.sac.find((p) => p.n === vise.value)?.id ?? null : null), A = computed(() => h.value ? arme(h.value) : null), aFaire = computed(() => h.value ? combinaisons(h.value) : []), voisins = computed(() => h.value ? receveurs(V.value!, h.value.id) : []);
const effetsDe = (p: Piece) => PERSOS[p.id] ? PERSOS[p.id].effets.slice(0, p.rang) : [COMMUNS[p.id].texte], stats = (q: Heros, p: Piece) => { const a = arme({ ...q, main: p.n, gauche: p.n === q.main ? q.gauche : 0, feutre: false }); return `${a.des}d6 à ${a.seuilBase}+ · ${a.parDe} par touche${a.duo ? ` · +1 dé de la main gauche, ${DEGATS_GAUCHE} dégâts` : ''}${a.deg - a.des * a.parDe ? ' · +' + (a.deg - a.des * a.parDe) + ' une fois' : ''}${a.usure >= 3 ? ' · −1 usure' : ''} · ${a.ligne ? `${a.por} cases en ligne` : `portée ${a.por}`} · ${a.bruit ? `bruit ${a.bruit}` : 'silencieuse'}`; };
const genreDe = (p: Piece) => PERSOS[p.id] ? (PERSOS[p.id].genre === 'accessoire' ? 'Accessoire' : 'Arme') : { arme: 'Arme', porte: ouVa(p.id) === 'corps' ? 'Protection' : 'Main gauche', objet: 'Se consomme', outil: 'Outil' }[COMMUNS[p.id].genre];
/** Emplacements : où est l'objet, où il peut aller, et pourquoi il ne peut pas. */
const ouEst = (q: Heros, p: Piece) => q.main === p.n ? 'main droite' : q.gauche === p.n ? 'main gauche' : q.corps === p.n ? 'sur le corps' : PERSOS[p.id]?.genre === 'accessoire' && !ouVa(p.id) ? 'toujours porté' : '', mainsDe = (p: Piece) => DEUX_MAINS.has(p.id) ? 'à deux mains' : 'à une main';
const places = computed(() => { const q = h.value; if (!q) return []; const l = [...q.perso, ...q.sac], de = (n: number) => l.find((p) => p.n === n), m = enMain(q); return [{ ou: 'main', nom: 'Main droite', p: m, vide: '' }, { ou: 'gauche', nom: 'Main gauche', p: de(q.gauche), vide: DEUX_MAINS.has(m.id) ? 'Prise par son arme' : 'Libre' }, { ou: 'corps', nom: 'Protection', p: de(q.corps), vide: 'Aucune' }, { ou: 'accessoire', nom: 'Accessoire', p: q.perso.find((p) => PERSOS[p.id].genre === 'accessoire' && !ouVa(p.id)), vide: 'Aucun' }]; });
function gestesDe(q: Heros, p: Piece) { const ou = ouVa(p.id), r: { ou: Place | 'sac'; nom: string; non: string }[] = []; if (!ou) return r; const ajoute = (o: Place | 'sac', nom: string) => r.push({ ou: o, nom, non: empeche(q, p.n, o) }); if (q[ou] !== p.n) ajoute(ou, ou === 'main' ? 'Main droite' : ou === 'gauche' ? 'Main gauche' : 'Mettre'); if (ou === 'main' && !DEUX_MAINS.has(p.id) && q.gauche !== p.n && q.main !== p.n) ajoute('gauche', 'Main gauche'); if (q.gauche === p.n || q.corps === p.n) ajoute('sac', p.n in Object.fromEntries(q.perso.map((x) => [x.n, 1])) ? 'Retirer' : 'Ranger'); return r; }
const charges = (p: Piece) => { const c = PERSOS[p.id]?.charges?.[p.rang - 1]; return c ? `${Math.max(0, c - p.usure)} utilisation${c - p.usure > 1 ? 's' : ''} sur ${c}` : ''; }, sertA = (p: Piece) => RECETTES.filter((q) => q[0] === p.id || q[1] === p.id).map((q) => `Avec ${nomDe(q[0] === p.id ? q[1] : q[0]).toLowerCase()} : ${nomDe(q[2]).toLowerCase()}`);
function apercuDes(s: Etat, q: Heros, e: Etat['ennemis'][number], d: number) {
  const { nombre, il } = viseDes(q, modifie(s, q, e.c));
  const marque = e.marque?.n && e.marque.h !== q.id ? 1 : 0;
  return { nombre, il, chance: probabilite(nombre + marque, il),
    simple: Math.min(salve(q, e, d, [il], il), arme(q).duo ? salve(q, e, d, [...Array<number>(nombre - 1).fill(0), il], il) : 1e9), crit: salve(q, e, d, Array<number>(nombre).fill(6), il) };
}
const coup = computed(() => { const q = h.value, e = cible.value; if (!q || !e || !visables(V.value!, q.id).some((x) => x.n === e.n)) return null; const plus = bonus(V.value!, q, e), d = arme(q).deg + plus; return { plus, autres: enLigne(V.value!, q.id, e).length, ...apercuDes(V.value!, q, e, d) }; });
/** Ce que les Éteints préparent, recalculé après chaque geste. */
const prevues = shallowRef(new Map<number, Intention>()), annonceDe = computed(() => { const I = cible.value && !occupe.value ? prevues.value.get(cible.value.n) : null; if (!I) return ''; const il = ['escarbille', 'filandiere', 'nuee'].includes(cible.value!.t) ? 'elle' : 'il', t = { frappe: `${il} s'en prend à ${I.h ? HEROS[I.h].nom : ''}, ${I.n} dégât${I.n! > 1 ? 's' : ''} si le coup porte`, eteint: `${il} éteint la lampe`, casse: `${il} casse la lampe`, cogne: `${il} frappe la barricade, ${I.n} dégât${I.n! > 1 ? 's' : ''}`, brule: `${il} tombe dans les flammes`, avance: `${il} avance sans frapper`, attend: `${il} reste sur place` }[I.quoi]; return `${t}${I.reforme ? ', et reforme un Mouché' : ''}.`; });
/** Dégâts que chaque héros peut recevoir en fin de ronde, sans compter les 6. */
const menaces = computed(() => { const r: Record<string, number> = {}; if (!occupe.value) for (const I of prevues.value.values()) if (I.quoi === 'frappe') r[I.h!] = (r[I.h!] ?? 0) + I.n!; return r; });
watch([cible, prevues, occupe], () => scene.value?.chemine(occupe.value || !cible.value ? [] : prevues.value.get(cible.value.n)?.chemin ?? []));
/** Niveaux et voies. Le choix se fait dès qu'un héros atteint le niveau 2, entre deux actions. */
const menu = ref(false), difficulte = ref<Difficulte>('nuit'), depart = ref(2), aVoie = computed(() => V.value ? aChoisir(V.value)[0] ?? null : null), voieDe = (q: Heros) => VOIES[q.id].find((v) => v.id === q.voie), donsDe = (q: Heros) => voieDe(q)?.dons.slice(0, niveau(q) - 1) ?? [];
const choisitVoie = (id: string, v: string) => { if (E && !occupe.value && prendVoie(E, id, v)) { garde(); montre(); } };
const blesses = computed(() => V.value && P.value ? V.value.heros.filter((a) => debout(a) && a.pv < HEROS[a.id].pv && P.value!.cases.includes(a.c)) : []);
const meilleure = computed(() => { const e = cible.value, S = V.value; if (!e || !S) return ''; const l = S.heros.filter((q) => debout(q) && q.id !== e.rosace?.h).map((q) => ({ q, n: degats(q, e, arme(q).deg + bonus(S, q, e), false) })).sort((a, b) => b.n - a.n)[0]; return l ? `${arme(l.q).nom} de ${HEROS[l.q.id].nom}, ${fr(l.n)} dégâts` : 'aucune'; });
/** Ce que le héros peut faire au décor à côté de lui, un bouton par sorte de travail. */
const chantier = computed(() => h.value ? travaux(V.value!, h.value.id) : []), chantiers = computed(() => chantier.value.filter((t, i, l) => l.findIndex((q) => q.quoi === t.quoi) === i)), vises = computed(() => chantier.value.filter((t) => t.quoi === vise.value));
function bricole(quoi: Travail['quoi']) { const l = chantier.value.filter((t) => t.quoi === quoi); if (l.length === 1 && quoi !== 'perce' && quoi !== 'chute') return void agir((S) => travaille(S, S.actif!, quoi, l[0].c)); vise.value = vise.value === quoi ? null : quoi; cibleN.value = null; propose(); }
const lampe = computed(() => { const i = h.value ? lampesProches(V.value!, h.value.id)[0] : undefined; return i === undefined ? null : coutLampe(V.value!, i); });
/** Le bruit montré au joueur : celui déjà fait, plus celui de l'action visée. Les grelots font le leur, là où ils tombent. */
const survolBruit = ref(0), caseSous = ref(-1), ecoute = computed(() => {
  const S = V.value, q = h.value; if (!S || !q || occupe.value) return { c: 0, n: 0, qui: [] as number[] }; const g = glisse.value, jette = g?.k.titre === COMMUNS['boite-grelots'].nom, sous = jette ? g!.c : caseSous.value, appat = (jette || objetVise.value === 'boite-grelots') && sous >= 0 && libreDecor(sous) && ecart(sous, q.c) <= 5;
  const c = appat ? sous : q.c, n = appat ? 4 : bruitPrevu(q, Math.max(survolBruit.value, vise.value === 'pouvoir' ? BRUIT_POUVOIR[q.id] ?? 0 : vises.value.length ? COUTS[vises.value[0].quoi].bruit : coup.value && peut(S, q.id) ? arme(q).bruit : 0)); return { c, n, qui: entendent(S, c, n).map((e) => e.n) };
});
/** La vague annoncée : qui vient, et par où. */
const SUIE_DIT = ['Vagues légères', 'Les vagues grossissent à 10', 'Rues noires, vagues fortes', 'Vagues au plus fort, perdu à 20'], troupe = (v: Vague) => [...new Set(v.liste.map((q) => q.t))].map((t) => ({ t, n: v.liste.filter((q) => q.t === t).length }));
const parOu = computed(() => { const v = V.value?.vague; if (!v) return ''; return [...new Set(v.liste.map((q) => q.par))].map((b) => (b < 0 ? 'par les cheminées' : `par ${BOUCHES[b].nom}`)).join(' et '); });
watch(() => V.value?.vague?.id, () => { const v = V.value?.vague; if (v) for (const q of troupe(v)) new Image().src = lien(`ennemis/${q.t}-pied`); });
const arrivee = shallowRef<{ nom: string; liste: string[] } | null>(null); let range: ReturnType<typeof setTimeout> | undefined;
function defile(texte: string) { const v = V.value?.vague; if (!v || texte !== `${VAGUES[v.id].nom} arrive`) return false; arrivee.value = { nom: texte, liste: v.liste.map((q) => q.t).slice(0, 9) }; clearTimeout(range); range = setTimeout(() => { arrivee.value = null; }, rapide.value ? 1500 : 2400); return true; }
/** La main du héros actif : ses armes, son pouvoir, puis ses objets. */
interface Carte { cle: string; titre: string; genre: string; img: string; plein?: boolean; rang: number; tenue?: boolean; gris?: boolean; gauche?: boolean; passif?: boolean; presse?: boolean; chiffres: [string, string, string][]; textes: string[]; pied: string; aide: string; bruit?: number; fait: () => void; vers?: Vers }
/** Où une carte glissée peut tomber : la couleur de chaque case, ce que l'écran annonce, et le geste. Une carte sans `vers` ne se glisse pas. */
interface Vers { cases: () => Map<number, number>; tir?: (c: number) => ReturnType<typeof exposition> | null; dit: (c: number) => string; fait: (c: number) => void }
const CUIVRE = { borderImageSource: `url(${lien('cadres/dos-carte')})` }, SUIE = { borderImageSource: `url(${lien('cadres/ennemi')})` }, HAUT: Record<string, number> = { escarbille: 32, nuee: 22 };
const cartes = computed<Carte[]>(() => {
  const S = V.value, q = h.value; if (!S || !q) return []; const main0 = enMain(q).n, tout = [...q.perso, ...q.sac], n = visables(S, q.id).length, l: Carte[] = [];
  for (const p of tout.filter((x) => estArme(x.id)).sort((a, b) => +(b.n === main0) - +(a.n === main0))) {
    const tenue = p.n === main0, a = arme({ ...q, main: p.n, gauche: tenue ? q.gauche : 0, feutre: tenue && q.feutre }), aGauche = q.gauche === p.n;
    l.push({ cle: `p${p.n}`, titre: nomDe(p.id), genre: [tenue ? 'Arme, main droite' : aGauche ? 'Arme, main gauche' : 'Arme', mainsDe(p), RANGS[p.rang], p.el === 'neutre' ? '' : p.el].filter(Boolean).join(', '), img: `${imageDe(p.id)}-mini`, rang: p.rang, tenue, gris: tenue ? !libre.value || !n : !!empeche(q, p.n, 'main'), gauche: aGauche, chiffres: [['deg', `${a.des + a.duo}d6`, `${a.seuilBase}+ · ${a.parDe} dégâts par touche`], ['por', String(a.por), 'Portée'], ['bru', String(a.bruit), 'Bruit']],
      textes: [stats(q, p), ...(p.usure ? [`Usure ${p.usure} sur 3.`] : []), ...effetsDe(p), ...(p.n in Object.fromEntries(q.sac.map((x) => [x.n, 1])) ? sertA(p) : [])], pied: tenue ? (n ? `Attaquer, ${n} cible${n > 1 ? 's' : ''}` : 'Aucune cible') : aGauche ? 'En main gauche' : empeche(q, p.n, 'main') || 'Prendre en main',
      aide: tenue ? 'Glisse-la sur un ennemi pour l’attaquer, ou clique pour viser le plus proche.' : 'Glisse-la sur un ennemi pour la prendre en main et attaquer, ou clique pour la prendre. Sur ton héros, elle va en main gauche si elle fait la paire. Changer est gratuit, une fois par tour.', bruit: tenue ? a.bruit : 0, vers: tenue ? (libre.value ? versArme(p) : undefined) : !empeche(q, p.n, 'main') || !empeche(q, p.n, 'gauche') ? versArme(p) : undefined, fait: tenue ? attaqueCarte : () => agir((E) => tient(E, E.actif!, p.n)) });
  }
  const ok = !!P.value?.cases.length, bp = BRUIT_POUVOIR[q.id] ?? 0;
  l.push({ cle: 'pouvoir', titre: HEROS[q.id].pouvoir, genre: 'Pouvoir', img: `heros/${q.id}`, plein: true, rang: 0, gris: !libre.value || !ok, presse: vise.value === 'pouvoir', chiffres: [['bru', String(bp), 'Bruit']], textes: [HEROS[q.id].effet, HEROS[q.id].faiblesse], pied: ok ? 'Utiliser' : 'Indisponible', aide: ok ? (q.pouvoir > 1 ? `Encore ${q.pouvoir} fois cette ronde.` : 'Une fois cette ronde.') : P.value?.motif ?? '', bruit: bp, vers: libre.value && ok ? versPouvoir(false) : undefined, fait: lancePouvoir });
  if (geleePrete(q)) l.push({ cle: 'gelee', titre: 'Gelée royale', genre: 'Pouvoir, une fois par mission', img: 'armes/enfumoir-mini', rang: 3, gris: !libre.value || !ok || !blesses.value.length, presse: vise.value === 'gelee', chiffres: [], textes: ['Rend 8 cœurs, et guérit la cire et l’aveuglement.'], pied: blesses.value.length ? 'Utiliser' : 'Personne à soigner', aide: 'Glisse-la sur qui la reçoit.', vers: libre.value && ok && blesses.value.length ? versPouvoir(true) : undefined, fait: () => { vise.value = vise.value === 'gelee' ? null : 'gelee'; propose(); } });
  for (const p of tout.filter((x) => !estArme(x.id) && ouVa(x.id))) {
    const ou = ouVa(p.id)!, mis = q[ou] === p.n, non = empeche(q, p.n, mis ? 'sac' : ou);
    l.push({ cle: `p${p.n}`, titre: nomDe(p.id), genre: [ou === 'corps' ? 'Protection' : 'Main gauche', RANGS[p.rang]].filter(Boolean).join(', '), img: `${imageDe(p.id)}-mini`, rang: p.rang, tenue: mis, gris: mis || !!non, passif: mis, chiffres: p.reste ? [['nb', String(p.reste), 'Dégâts à absorber']] : [], textes: [...effetsDe(p), ...(charges(p) ? [charges(p)] : []), ...(PERSOS[p.id] ? [] : sertA(p))],
      pied: mis ? (ou === 'corps' ? 'Porté' : 'En main gauche') : non || (ou === 'corps' ? 'Mettre' : 'Prendre à gauche'), aide: mis ? 'Il agit. Pour le ranger, ouvre « Fiche et sac ».' : 'Il n’agit pas dans le sac. Clique, ou glisse-le sur ton héros. Gratuit, une fois par tour.', vers: mis || non ? undefined : { cases: () => new Map([[q.c, 4]]), dit: () => ou === 'corps' ? 'Mettre cette protection' : 'Prendre en main gauche', fait: () => void agir((x) => garnit(x, x.actif!, p.n, ou)) }, fait: () => void agir((x) => garnit(x, x.actif!, p.n, ou)) });
  }
  for (const p of tout.filter((x) => !estArme(x.id) && !ouVa(x.id))) {
    const g = COMMUNS[p.id]?.genre, t = g === 'outil' ? chantiers.value.find((x) => p.id === 'planches-clous' ? x.quoi === 'barre' || x.quoi === 'bouche' : x.quoi === 'perce') : undefined, sert = g === 'objet' ? libre.value && !(p.id === 'pain-cire' && !A.value!.usure) : !!t && libre.value && restantes(S, q) >= COUTS[t.quoi].actions;
    l.push({ cle: `p${p.n}`, titre: nomDe(p.id), genre: [genreDe(p), RANGS[p.rang]].filter(Boolean).join(', '), img: `${imageDe(p.id)}-mini`, rang: p.rang, gris: !sert, passif: g !== 'objet' && g !== 'outil', presse: vise.value === p.n || (!!t && vise.value === t.quoi), chiffres: p.reste ? [['nb', String(p.reste), p.id === 'planches-clous' ? 'Poses restantes' : 'Dégâts à absorber']] : [], textes: [...effetsDe(p), ...(charges(p) ? [charges(p)] : []), ...(PERSOS[p.id] ? [] : sertA(p))],
      pied: g === 'objet' ? 'Utiliser' : t ? COUTS[t.quoi].nom : g === 'outil' ? 'Rien à côté' : 'Actif, porté', aide: g === 'objet' ? 'Se consomme, prend une action.' : g === 'outil' ? (p.id === 'planches-clous' ? 'Place le héros à côté d’une porte ou d’une cheminée.' : 'Place le héros à côté d’un mur mince.') : 'Son effet marche sans rien faire.', bruit: t ? COUTS[t.quoi].bruit : p.id === 'boite-grelots' ? 4 : 0, vers: !sert ? undefined : g === 'objet' ? versObjet(p) : versOutil(p), fait: () => t ? bricole(t.quoi) : sort(p) });
  }
  return l;
});
/** Ce que donnerait un geste sans hasard, joué sur une copie : cœurs rendus à ce héros. */
const soigneraDe = (f: (S: Etat) => unknown, id: string) => { const C: Etat = JSON.parse(JSON.stringify(V.value)), de = (S: Etat) => S.heros.find((a) => a.id === id)!, avant = de(C).pv, fele = de(C).fele; f(C); const n = de(C).pv - avant; return `Soigner ${HEROS[id].nom} : ${[n ? `+${n} cœur${n > 1 ? 's' : ''}` : '', fele && !de(C).fele ? 'fêlure réparée' : ''].filter(Boolean).join(', ')}`; };
function versArme(p: Piece): Vers {
  const S = (): Etat => { const C: Etat = JSON.parse(JSON.stringify(V.value)); const q = C.heros.find((x) => x.id === C.actif)!; if (q.main !== p.n) { C.jet = null; garnit(C, q.id, p.n, 'main'); } return C; }, sur = (C: Etat, c: number) => C.ennemis.find((e) => e.c === c)!;
  const moi = h.value!, tenue = moi.main === p.n, attaquable = libre.value && (tenue || !empeche(moi, p.n, 'main')), soi: Place | null = tenue ? null : !empeche(moi, p.n, 'gauche') ? 'gauche' : !empeche(moi, p.n, 'main') ? 'main' : null;
  const risque = (c: number) => { if (c === moi.c) return null; const C = S(); return exposition(C, C.actif!, sur(C, c).n); };
  return { tir: risque, cases: () => { const C = S(), m = new Map<number, number>(attaquable ? visables(C, C.actif!).map((e) => [e.c, 2]) : []); if (soi) m.set(moi.c, 4); return m; },
    dit: (c) => { if (c === moi.c) return soi === 'gauche' ? `Tenir en main gauche : +1 dé, ${DEGATS_GAUCHE} dégâts s’il touche, +1 bruit` : 'Prendre en main droite'; const C = S(), q = C.heros.find((x) => x.id === C.actif)!, e = sur(C, c), d = apercuDes(C, q, e, arme(q).deg + bonus(C, q, e)); return `${ENNEMIS[e.t].nom} : ${d.chance} % de toucher, ${fr(d.simple)} à ${fr(d.crit)} dégâts, ${bruitDe(arme(q).bruit)}${risqueDe(risque(c)) ? `. Attention, ${risqueDe(risque(c))}` : ''}`; },
    fait: (c) => { if (c === moi.c) return void agir((x) => garnit(x, x.actif!, p.n, soi!)); const n = sur(V.value!, c).n; demande(risqueDe(risque(c)), () => void agir((x) => [...(enMain(x.heros.find((q) => q.id === x.actif)!).n === p.n ? [] : tient(x, x.actif!, p.n)), ...attaque(x, x.actif!, n)])); } };
}
function versPouvoir(gelee: boolean): Vers {
  const allie = (c: number) => blesses.value.find((a) => a.c === c), T = P.value!, id = h.value!.id;
  return { cases: () => new Map(gelee ? blesses.value.map((a) => [a.c, 4]) : T.cases.map((c) => [c, T.type === 'ennemi' ? 2 : 4])),
    dit: (c) => { const a = allie(c), e = V.value!.ennemis.find((q) => q.c === c); if ((gelee || T.type === 'soin') && a) return soigneraDe((S) => pouvoir(S, S.actif!, c, gelee), a.id); return id === 'odalie' ? 'Rallumer cette lampe' : id === 'isaure' ? `Trois rayons sur ${e ? ENNEMIS[e.t].nom : 'cette cible'}` : id === 'grimaud' ? 'Sortir ici' : id === 'aubeline' ? 'Éclairer cette case' : id === 'ambroise' ? 'Appeler les Éteints ici' : 'Dresser le rempart'; },
    fait: (c) => void agir((S) => T.type === 'direct' ? pouvoir(S, S.actif!) : pouvoir(S, S.actif!, c, gelee)) };
}
function versObjet(p: Piece): Vers {
  const S = V.value!, q = h.value!, qui = (c: number) => S.heros.find((a) => a.c === c && debout(a))!;
  return { cases: () => { if (p.id === 'pain-cire') return new Map([[q.c, 4]]); if (p.id === 'fiole-huile') return new Map(casesHuile(S, q.id).map((c) => [c, 2])); if (p.id === 'boite-grelots') return new Map(Array.from({ length: PLATEAUX[S.plateau].l * PLATEAUX[S.plateau].h }, (_, c) => c).filter((c) => libreDecor(c) && ecart(c, q.c) <= 5).map((c) => [c, 4])); return new Map(S.heros.filter((a) => debout(a) && (a === q || voisines(q.c).includes(a.c)) && (a.pv < HEROS[a.id].pv || a.fele)).map((a) => [a.c, 4])); },
    dit: (c) => p.id === 'pain-cire' ? "Réparer l'arme tenue" : p.id === 'fiole-huile' ? 'Enflammer cette case' : p.id === 'boite-grelots' ? phraseGrelots(c) : soigneraDe((x) => objet(x, x.actif!, p.n, qui(c).id), qui(c).id),
    fait: (c) => { const but = p.id === 'pain-cire' ? undefined : p.id === 'bocal-lueur' ? qui(c).id : c; void agir((x) => objet(x, x.actif!, p.n, but)); } };
}
const phraseGrelots = (c: number) => { const n = entendent(V.value!, c, 4).length; return `Attirer ${n ? `${n} Éteint${n > 1 ? 's' : ''}` : 'personne'} ici`; };
function versOutil(p: Piece): Vers {
  const l = () => chantier.value.filter((t) => (p.id === 'planches-clous' ? ['barre', 'bouche'] : ['perce']).includes(t.quoi) && restantes(V.value!, h.value!) >= COUTS[t.quoi].actions), de = (c: number) => l().find((t) => t.cases.includes(c))!;
  return { cases: () => new Map(l().flatMap((t) => t.cases.map((c) => [c, 4] as [number, number]))), dit: (c) => { const q = COUTS[de(c).quoi]; return `${q.nom} : ${q.actions} action${q.actions > 1 ? 's' : ''}, ${bruitDe(q.bruit)}`; }, fait: (c) => { const t = de(c); void agir((x) => travaille(x, x.actif!, t.quoi, t.c)); } };
}
/** Glisser une carte : on la saisit, les cibles s'allument, on la dépose. Lâchée ailleurs, elle revient en main sans rien coûter. */
interface Geste { k: Carte; x: number; y: number; de: [number, number]; c: number; dit: string; cibles: number }
const glisse = shallowRef<Geste | null>(null); let prise: { k: Carte; id: number; x: number; y: number; el: HTMLElement } | null = null, avale = false;
function saisit(k: Carte, ev: PointerEvent) { avale = false; if (ev.button || !k.vers || occupe.value || V.value?.jet) return; const el = ev.currentTarget as HTMLElement; el.setPointerCapture(ev.pointerId); prise = { k, id: ev.pointerId, x: ev.clientX, y: ev.clientY, el }; }
function deplace(ev: PointerEvent) {
  if (!prise || ev.pointerId !== prise.id) return; if (occupe.value) return relache();
  if (!glisse.value) { if (Math.hypot(ev.clientX - prise.x, ev.clientY - prise.y) < 9) return; const b = prise.el.getBoundingClientRect(), m = prise.k.vers!.cases(); vise.value = null; cibleN.value = null; sac.value = false; loupe.value = null; survolBruit.value = prise.k.bruit ?? 0; glisse.value = { k: prise.k, x: 0, y: 0, de: [b.left + b.width / 2, b.top + 30], c: -1, dit: '', cibles: m.size }; scene.value?.propose(m); }
  const surPlateau = document.elementFromPoint(ev.clientX, ev.clientY) === toile.value, c = surPlateau ? scene.value!.vise(ev.clientX, ev.clientY) : scene.value!.vise(), g = glisse.value!; glisse.value = { ...g, x: ev.clientX, y: ev.clientY, c, dit: c < 0 ? '' : c === g.c ? g.dit : g.k.vers!.dit(c) }; if (c !== g.c) scene.value?.propose(g.k.vers!.cases(), c < 0 ? undefined : ligneDe(g.k.vers!.tir?.(c)));
}
function relache() { const g = glisse.value; if (prise?.el.hasPointerCapture(prise.id)) prise.el.releasePointerCapture(prise.id); prise = null; glisse.value = null; if (!g) return; avale = true; survolBruit.value = 0; scene.value?.vise(); propose(); }
function depose(ev: PointerEvent) { if (!prise || ev.pointerId !== prise.id) return; if (glisse.value) deplace(ev); const g = glisse.value; relache(); if (g && g.c >= 0 && !occupe.value) g.k.vers!.fait(g.c); }
/** Un clic suit toujours le geste : il ne compte que si la carte n'a pas bougé. */
function presseCarte(k: Carte) { if (avale) { avale = false; return; } if (!k.gris && !occupe.value) k.fait(); }
const echappe = (ev: KeyboardEvent) => { if (ev.key === 'Escape' && glisse.value) relache(); };
onMounted(() => addEventListener('keydown', echappe)); onBeforeUnmount(() => removeEventListener('keydown', echappe));
/** Première pression : viser l'ennemi le plus proche. Seconde : frapper. */
function attaqueCarte() { const S = V.value!, q = h.value!; if (coup.value) return frappe(); const e = [...visables(S, q.id)].sort((a, b) => ecart(a.c, q.c) - ecart(b.c, q.c) || a.pv - b.pv)[0]; if (e) { sac.value = false; cibleN.value = e.n; } }
const loupe = shallowRef<{ k: Carte; x: number; y: number } | null>(null);
function montreCarte(k: Carte, ev: Event) { const b = (ev.currentTarget as HTMLElement).getBoundingClientRect(); loupe.value = { k, x: Math.max(innerWidth > 720 ? 272 : 150, Math.min(innerWidth - 150, b.left + b.width / 2)), y: innerHeight - b.top + 12 }; survolBruit.value = k.gris || k.cle === 'p' + objetVise.value ? 0 : k.bruit ?? 0; }
const cacheCarte = () => { loupe.value = null; survolBruit.value = 0; };
const phraseBruit = (n: number) => { if (!n) return 'Aucun bruit'; const q = n === ecoute.value.n ? ecoute.value.qui.length : entendent(V.value!, h.value!.c, n).length; return `Bruit ${n} : ${q ? `${q} Éteint${q > 1 ? 's' : ''} ${q > 1 ? 'vont' : 'va'} répondre` : 'personne ne répond'}`; };
const caseVue = computed(() => { const S = V.value; if (!S) return null; const c = caseSous.value >= 0 ? caseSous.value : cible.value?.c ?? h.value?.c; return c === undefined ? null : lumiere(S, c); });
/** Conseils montrés une seule fois, au moment où ils servent. */
const CONSEILS: Record<string, string> = { intention: 'Chaque Éteint affiche ce qu’il fera en fin de ronde. Clique sur lui pour voir son chemin et la façon de le battre.', porte: 'Une porte est tout près, et ce héros a des planches. Une barricade arrête les Éteints pendant quelques coups.', chute: "Ce réverbère peut tomber sur les Éteints. Il fait 4 dégâts sur trois cases et bloque la rue, mais la lampe est perdue.", sac: 'Une arme trouvée ? Clique sur sa carte pour la prendre en main. Changer est gratuit, une fois par tour.', paire: 'Deux armes à une main de même portée vont ensemble. Glisse la seconde sur ton héros : un dé de plus, un bruit de plus.', cache: 'Une cachette est tout près. La fouiller donne deux objets, retire 1 de suie, et parfois une arme réservée à ce héros.', combi: 'Deux objets de ce sac se combinent. Cela prend une action et donne un objet plus fort.', lampe: "Une lampe éteinte est tout près. Mets ce héros à côté d'elle, puis appuie sur Rallumer.", cassee: 'Cette lampe est cassée. La réparer prend deux actions et fait 1 bruit.', bruit: "La zone bleue montre qui entend ce bruit. Les Éteints marqués « ! » viendront à la fin du tour de ce héros.", lieu: 'Un bâtiment inexploré est tout près. Écoute ce qui s’y passe avant d’entrer : ceux qui s’y cachent surgiront à la première visite.', noir: 'Ce héros est dans le noir : on le touche à 67 %. Finis plutôt son tour dans la lumière.', appat: "La boîte à grelots attire les Éteints à l'endroit où tu la lances. Elle éloigne la horde d'un allié." };
const vus = ref<string[]>([]), cleConseil = computed(() => { const S = V.value, q = h.value; if (!S || !q || occupe.value) return null; const pres = (i: number) => ecart(LAMPES[i].c, q.c) <= 5; const l = [[...prevues.value.values()].some((I) => I.quoi === 'frappe' || I.quoi === 'eteint') && 'intention', lampe.value && lampe.value.actions > 1 && 'cassee', aFaire.value.length && 'combi', chantier.value.some((t) => t.quoi === 'barre') && 'porte', chantier.value.some((t) => t.quoi === 'chute') && 'chute', S.lieux.some((z) => z.connu && !z.vu) && 'lieu', [...q.sac, ...q.perso].some((p) => estArme(p.id) && !empeche(q, p.n, 'gauche')) && 'paire', !q.change && [...q.sac, ...q.perso].some((p) => estArme(p.id) && p.n !== q.main) && 'sac', cachesProches(S, q.id).some((i) => !S.caches[i].vu) && 'cache', q.sac.some((p) => p.id === 'boite-grelots') && 'appat', ecoute.value.qui.length && 'bruit', lumiere(S, q.c) < 0 && 'noir', LAMPES.some((_, i) => !S.lampes[i] && !S.cassees[i] && pres(i)) && 'lampe'].filter((x): x is string => !!x && !vus.value.includes(x)); return l[0] ?? null; }), conseil = computed(() => !exercice.value && cleConseil.value && CONSEILS[cleConseil.value]);
const ferme = () => { if (cleConseil.value) vus.value = [...vus.value, cleConseil.value]; try { localStorage.setItem('horde-essai-conseils', JSON.stringify(vus.value)); } catch { /* stockage refusé */ } };
watch(ecoute, (e) => scene.value?.ecoute(e.c, e.n, new Set(e.qui)));
const chanceJet = computed(() => { const j = V.value?.jet, e = j && V.value!.ennemis.find((q) => q.n === j.e); if (!e || !j) return 0;
  const q = V.value!.heros.find(q => q.id === j.h)!;
  return viseDes(q, modifie(V.value!, q, e.c), j.arme).chance; });
const consigne = computed(() => { if (!h.value) return ''; if (vise.value === 'pouvoir') return `${HEROS[h.value.id].effet} Choisis une case en couleur.`; if (vise.value === 'gelee') return 'Choisis qui reçoit la gelée royale.'; if (vise.value === 'chute') return 'Choisis de quel côté il tombe.'; if (vise.value === 'perce') return 'Choisis la case de l’autre côté du mur.'; if (vises.value.length) return 'Choisis le passage.'; if (objetVise.value === 'boite-grelots') return 'Choisis où lancer les grelots.'; if (objetVise.value === 'fiole-huile') return 'Choisis la case à enflammer.'; if (objetVise.value === 'bocal-lueur') return 'Choisis qui soigner.'; if (h.value.pas) return 'Une case verte est offerte : Grimaud peut y reculer sans action.'; if (!restantes(V.value!, h.value)) return 'Plus aucune action : finis le tour.'; return 'Touche une case turquoise pour avancer, un ennemi pour le viser.'; });
const exercice = ref(false), banc = ref(false);
async function essaiTir(zone:boolean){
  if(occupe.value) return;
  exercice.value=banc.value=true;
  const e=nouvelle('cour',['isaure','fournaud','grimaud'],48);
  e.heros.forEach((a,i)=>a.c=[88,89,91][i]);
  e.ennemis=e.ennemis.slice(0,1);
  e.ennemis[0].c=90;
  const h=e.heros[0];
  h.main=e.pieces++;
  h.sac.push({id:zone?'souffle-brasier':'lance-tuiles', n:h.main, rang:0, el:zone?'feu':'neutre', usure:0});
  e.hasard=5; // Le tir direct rate puis réussit si on le force.
  choisit(e,'isaure');
  await lance(e,0);
  cibleN.value=e.ennemis[0].n;
}
function retourExercice() {
  banc.value = exercice.value = false;
  history.replaceState(history.state, '', location.pathname + location.search);
}
const cle51='horde-infirmerie-v1';
const sante=ref<SuiviSante|null>(null),camp51=ref(false),charge51=ref(''),note51=ref('');
function sauver51(partie:Etat|null=null){
  if(!sante.value)return;
  try{
    localStorage.setItem(cle51,JSON.stringify({version:1,suivi:sante.value,partie,secondes:partie?secondes.value:0}));
    note51.value='Sauvegarde locale';
  }catch{note51.value='Stockage indisponible';}
}
async function ouvre51(){
  let r=null;
  try{r=relireSante(localStorage.getItem(cle51)??'null');}catch{}
  exercice.value=true;camp51.value=true;
  sante.value=r?.suivi??exemple();
  if(r?.partie)await depart51(r.partie,r.secondes);
  else sauver51();
}
async function depart51(reprise?:Etat,t=0){
  if(!sante.value||charge51.value)return;
  charge51.value='Chargement…';
  if(!await dresse('cour')){
    note51.value='Erreur de chargement 3D. Réessayez.';
    charge51.value='';return;
  }
  const partie=reprise??lancerEtape(sante.value);
  if(partie){
    menu.value=aide.value=false;annonce.value=arrivee.value=null;
    await lance(partie,t);camp51.value=false;
  }
  charge51.value='';
}
function choixSoin51(id:string){if(sante.value){choisirSoin(sante.value,id);sauver51();}}
function simulation51(){if(sante.value){simulerDefaite(sante.value);sauver51();}}
function rejoue51(){sante.value=exemple();sauver51();}
function ferme51(){
  camp51.value=false;sante.value=null;exercice.value=false;
  ecran.value='debut';E=null;V.value=null;chargement.value='';
  if(location.hash==='#infirmerie')history.replaceState(history.state,'',location.href.split('#')[0]);
}
const cle50='horde-defis-v1', choix50=ref<MissionBonus>('fournil');
const suivi=computed(()=>V.value?.bonus ? suiviBonus(V.value):null);
async function lance50(id:MissionBonus){
  if(occupe.value)return;
  exercice.value=true;choix50.value=id;
  menu.value=false;annonce.value=null;arrivee.value=null;
  await lance(essaiBonus(id),0);
}
async function ouvre50(){
  let r;
  try { r=JSON.parse(localStorage.getItem(cle50)??'null'); } catch {}
  if(r?.E?.plateau==='cour' && r.E.escorte?.etat==='attente' && r.E.bonus && Object.hasOwn(SECONDAIRES,r.E.bonus.mission) && !r.E.fin){
    exercice.value=true;choix50.value=r.E.bonus.mission;
    return lance(r.E,r.s);
  }
  return lance50('fournil');
}
const cle49='horde-escorte-v1', sauvegarde49=ref(''), profil=ref<ProfilCivil>('enfant');
const pnj=computed(()=>V.value?.escorte);
const ordres=computed(()=>V.value && pnj.value ? actionsCivil(V.value):[]);
const etape=computed(()=>{
  const p=pnj.value,S=V.value,q=h.value;
  if(!p||!S||!q||p.avec!==q.id||occupe.value||vise.value!==null||p.etat!=='attente')return null;
  const d=distanceRefuge(S);
  return [...atteignables(S,q.id).keys()].filter(c=>d[c]<d[q.c]).sort((a,b)=>d[a]-d[b])[0]??null;
});
async function nouvelEssai(id:ProfilCivil){
  if(occupe.value)return;
  exercice.value=true;profil.value=id;
  menu.value=false;annonce.value=null;arrivee.value=null;
  await lance(missionEscorte(id),0);
}
function memorise49(S:Etat){
  try{
    const cle=S.bonus?cle50:cle49;
    if(S.fin)localStorage.removeItem(cle);
    else localStorage.setItem(cle,JSON.stringify({E:S,s:secondes.value}));
    sauvegarde49.value='Sauvegarde locale · exercice';
  }catch{sauvegarde49.value='Sauvegarde indisponible';}
}
async function ouvre49(){
  let r;
  try { r=JSON.parse(localStorage.getItem(cle49)??'null'); } catch {}
  if(r?.E?.plateau==='cour' && r.E.escorte?.etat==='attente' && Object.hasOwn(CIVILS,r.E.escorte.profil) && !r.E.fin){
    exercice.value=true;profil.value=r.E.escorte.profil;
    return lance(r.E,r.s);
  }
  return nouvelEssai('enfant');
}
const garde = () => { if (sante.value && E) return sauver51(E); if (exercice.value && E?.escorte) return memorise49(E); if (exercice.value) return; try { if (E && !E.fin) localStorage.setItem(CLE, JSON.stringify({ E, s: secondes.value })); else localStorage.removeItem(CLE); } catch { /* stockage refusé */ } };
/** Cases en couleur : avancer, attaquer, aider, selon ce que le joueur vise. */
function propose() {
  const m = glisse.value ? glisse.value.k.vers!.cases() : new Map<number, number>(), S = V.value, q = h.value; if (!glisse.value && S && q && !occupe.value && !S.jet) {
    if (vise.value === 'pouvoir') for (const k of P.value!.cases) m.set(k, P.value!.type === 'ennemi' ? 2 : 4); else if (vise.value === 'gelee') for (const a of blesses.value) m.set(a.c, 4); else if (vises.value.length) for (const t of vises.value) for (const k of t.cases) m.set(k, t.quoi === 'chute' ? 3 : 4); else if (objetVise.value === 'fiole-huile') for (const k of casesHuile(S, q.id)) m.set(k, 2); else if (objetVise.value === 'boite-grelots') { for (let k = 0; k < PLATEAUX[S.plateau].l * PLATEAUX[S.plateau].h; k++) if (libreDecor(k) && ecart(k, q.c) <= 5) m.set(k, 4); } else if (objetVise.value === 'bocal-lueur') { for (const a of S.heros) if (debout(a) && (a === q || voisines(q.c).includes(a.c)) && (a.pv < HEROS[a.id].pv || a.fele)) m.set(a.c, 4); }
    else { for (const k of atteignables(S, q.id).keys()) m.set(k, 1); if (libre.value) for (const e of visables(S, q.id)) m.set(e.c, 2); for (const k of pasLibres(S, q.id)) m.set(k, 4); } }
  scene.value?.propose(m, glisse.value ? undefined : ligneDe(tir.value)); return m;
}
/** La trajectoire d'un tir : ses cases en orange, les alliés exposés en rouge. */
const ligneDe = (t: ReturnType<typeof exposition> | null | undefined) => new Map<number, number>([...(t?.cases ?? []).map((c): [number, number] => [c, 2]), ...V.value!.heros.filter((a) => t?.allies.includes(a.id)).map((a): [number, number] => [a.c, 3])]);
const montre = () => { V.value = JSON.parse(JSON.stringify(E)); scene.value!.synchro(V.value!); prevues.value = V.value!.fin || V.value!.jet ? new Map() : intentions(V.value!); scene.value!.previens(prevues.value); propose(); };
async function agir(f: (E: Etat) => Fait[]) {
  if (!E || occupe.value) return; occupe.value = true; loupe.value = null; vise.value = null; survolBruit.value = 0; const avant = E.heros.map(niveau), F = f(E), monte = E.heros.filter((q, i) => niveau(q) > avant[i]); garde(); if (V.value!.jet) V.value = { ...V.value!, jet: null }; scene.value!.propose(new Map()); scene.value!.previens(null);
  try { await scene.value!.joue(F, E); } catch (e) { console.error(e); } if (parti || !E) return; occupe.value = false; montre(); const t = F.find((x): x is Extract<Fait, { t: 'trouve' }> => x.t === 'trouve'); if (t) trouve.value = t; const g = monte.filter((q) => q.voie).map((q) => `${HEROS[q.id].nom}, niveau ${niveau(q)} : ${donsDe(q)[niveau(q) - 2][0]}`); if (g.length) { annonce.value = { texte: g.join('. '), phase: false }; clearTimeout(efface); efface = setTimeout(() => { annonce.value = null; }, 4500); } if (cibleN.value !== null && !cible.value) cibleN.value = null; if (E.fin) finit(); else if (!E.actif) { const l = E.heros.filter((q) => !q.joue && debout(q)); if (l.length === 1) prend(l[0].id); }
}
function finit() { clearInterval(horloge);
  if(sante.value && E){
    bilanSante(sante.value,E);sauver51();
    ecran.value='fin';camp51.value=true;return;
  }
  if (exercice.value) { retourExercice(); ecran.value = 'fin'; return; } bilans.value = [{ mode: E!.plateau, n: E!.heros.length, gagne: E!.fin === 'gagne', rondes: E!.ronde, s: Math.round(secondes.value) }, ...bilans.value].slice(0, 12); try { localStorage.setItem(CLE_BILAN, JSON.stringify(bilans.value)); } catch { /* stockage refusé */ } garde(); reprise.value = null; setTimeout(() => { if (!parti) ecran.value = 'fin'; }, 1200); }
const prend = (id: string) => { if (!E || occupe.value || !choisit(E, id)) return; vise.value = null; sac.value = false; survolBruit.value = 0; montre(); scene.value!.suis(h.value!.c); };
const confirmationTir = ref<HTMLDialogElement>();
const tir = computed(()=> !occupe.value && !sac.value && !V.value?.jet && vise.value === null && h.value && cible.value && coup.value
  ? exposition(V.value!,h.value.id,cible.value.n) : null);
/** Qui risque d'être blessé par ce tir, en une phrase. Vide si personne. */
const risqueDe = (t: ReturnType<typeof exposition> | null) => (t?.allies.length ? `${t.allies.map((id) => HEROS[id].nom).join(', ')} : 1 dégât${t.zone ? `${t.allies.length > 1 ? ' chacun' : ''}, même si le tir touche` : ' si tous les dés ratent'}.` : '');
const avertissement = computed(() => risqueDe(tir.value));
watch(tir, () => propose());
/** Un tir risqué attend l'accord du joueur, qu'il vienne d'un clic ou d'une carte glissée. */
const attente = shallowRef<{ texte: string; fait: () => void } | null>(null);
function demande(texte: string, fait: () => void) { if (!texte) return fait(); attente.value = { texte, fait }; confirmationTir.value?.showModal(); }
function executeTir() { confirmationTir.value?.close(); if (!occupe.value) attente.value?.fait(); attente.value = null; }
function frappe() { const n = cibleN.value; if (n !== null && libre.value && !occupe.value && coup.value) demande(avertissement.value, () => void agir((S) => attaque(S, S.actif!, n))); }
const lancePouvoir = () => { if (P.value!.type === 'direct') return void agir((S) => pouvoir(S, S.actif!)); vise.value = vise.value === 'pouvoir' ? null : 'pouvoir'; propose(); };
const sort = (p: Piece) => { if (p.id === 'pain-cire') return void agir((S) => objet(S, S.actif!, p.n)); vise.value = vise.value === p.n ? null : p.n; propose(); };
function clic(k: number) {
  const S = V.value; if (!S || !E || occupe.value || S.jet || ecran.value !== 'jeu') return; const m = propose(), e = S.ennemis.find((q) => q.c === k), a = S.heros.find((q) => q.c === k && !q.sorti);
  if (vise.value !== null) { const v = vise.value, soin = objetVise.value === 'bocal-lueur'; if (!m.has(k)) { vise.value = null; propose(); return; } const t = vises.value.find((q) => q.cases.includes(k)); if (t) return void agir((x) => travaille(x, x.actif!, t.quoi, t.c)); if (v === 'gelee') return void agir((x) => pouvoir(x, x.actif!, k, true)); if (typeof v === 'string' && v !== 'pouvoir') return; return void agir((x) => v === 'pouvoir' ? pouvoir(x, x.actif!, k) : objet(x, x.actif!, v, soin ? a!.id : k)); }
  if (e) { if (cibleN.value === e.n && coup.value && libre.value) return frappe(); cibleN.value = e.n; return; } if (a) return prend(a.id); if (m.get(k) === 4) { cibleN.value = null; return void agir((x) => recule(x, x.actif!, k)); } if (m.get(k) === 1) { cibleN.value = null;
    if (contact.value?.cout === 2) {
      destination.value = k;
      sortie.value!.showModal();
      return;
    }
    return void agir((x) => avance(x, x.actif!, k)); } cibleN.value = null;
}
/** Le plateau se cadre entre les portraits, la barre du haut et la main. */
const cadre = () => scene.value?.marges(innerWidth > 720 ? { g: 120, d: 120, h: 66, b: 160 } : { g: 0, d: 0, h: 90, b: 150 });
/** Charge le décor d'un plateau. Il est gardé tant qu'on ne change pas de plateau. */
let monte: NomPlateau | null = null;
async function dresse(nom: NomPlateau) {
  if (monte === nom && scene.value) return true; scene.value?.detruire(); scene.value = undefined; monte = null; charge(nom); chargement.value = 'Chargement du plateau…';
  try { const { creerScene } = await import('~/utils/horde/essai-mission/scene'), S = await creerScene(toile.value!, calque.value!, (n, sur) => { chargement.value = `Chargement du plateau… ${Math.round(100 * n / sur)} %`; }); if (parti) { S.detruire(); return false; } scene.value = S; monte = nom; chargement.value = ''; S.vitesse(rapide.value ? 1.9 : 1); cadre(); S.quadrille(grille.value); S.coupe(coupe.value); S.surClic(clic); S.surSurvol((k) => { caseSous.value = k; });
    S.surDit((texte, fort, phase) => { if (phase && defile(texte)) return; annonce.value = { texte, phase }; clearTimeout(efface); efface = setTimeout(() => { annonce.value = null; }, phase ? 1300 : 3200); }); return true;
  } catch (e) { console.error(e); chargement.value = 'La 3D ne démarre pas sur cet appareil. Recharge la page, ou essaie un autre navigateur.'; return false; }
}
/** Coupe des bâtiments : suit le héros, montre tout, ou seulement les rez-de-chaussée. */
const COUPES = { auto: 'suivre le héros', tout: 'tous', bas: 'aucun' }, coupe = ref<keyof typeof COUPES>('auto'); function tourneCoupe() { coupe.value = coupe.value === 'auto' ? 'tout' : coupe.value === 'tout' ? 'bas' : 'auto'; scene.value?.coupe(coupe.value); }
/** Le choix du quadrillage reste d'une partie à l'autre. */
function regleGrille(oui: boolean) { grille.value = oui; scene.value?.quadrille(oui); try { localStorage.setItem('horde-quadrillage', oui ? '1' : ''); } catch { /* stockage refusé */ } }
async function lance(e: Etat, s: number) { if (!await dresse(e.plateau)) return; installe(e); E = e; secondes.value = s; scene.value!.vide(); occupe.value = false; vise.value = null; cibleN.value = null; sac.value = false; trouve.value = null; ecran.value = 'jeu'; montre(); setTimeout(() => { if (!parti) scene.value?.recentre(E?.heros.find(debout)?.c); }, 80); /* une fois les panneaux en place */ garde(); clearInterval(horloge); horloge = setInterval(() => { if (!document.hidden && !aide.value) secondes.value++; }, 1000); }
const commence = async (nom: NomPlateau, graine?: number) => { const ids = E && graine !== undefined ? E.heros.map((q) => q.id) : Object.keys(HEROS).filter((id) => equipe.value.includes(id)); if (await dresse(nom)) await lance(nouvelle(nom, ids, graine ?? Math.floor(Math.random() * 1e9), PALIERS[depart.value - 1], graine !== undefined && E ? E.difficulte : difficulte.value), 0); };
const reprend = () => { const r = reprise.value!; reprise.value = null; lance(r.E, r.s); };
const quitte = () => { if(sante.value && occupe.value)return;clearInterval(horloge);
  if(sante.value){sauver51(E);ferme51();return;}
  if (exercice.value) retourExercice(); else if (E && !E.fin) reprise.value = { E: JSON.parse(JSON.stringify(E)), s: secondes.value }; E = null; occupe.value = false; annonce.value = null; arrivee.value = null; ecran.value = 'debut'; };
onMounted(async () => {
  try { grille.value = localStorage.getItem('horde-quadrillage') === '1'; } catch { /* stockage refusé */ }
  try { bilans.value = JSON.parse(localStorage.getItem(CLE_BILAN) ?? '[]'); const r = JSON.parse(localStorage.getItem(CLE) ?? 'null'); if (r?.E?.heros && /^(cour|place|quartiers:)/.test(r.E.plateau) && r.E.feux && r.E.halos && r.E.difficulte && r.E.cours && r.E.lieux) { complete(r.E); reprise.value = r; } } catch { /* rien à reprendre */ }
  try { vus.value = JSON.parse(localStorage.getItem('horde-essai-conseils') ?? '[]'); } catch { /* aucun conseil lu */ }
  // Démonstration isolée, sans toucher à la partie en cours ni aux bilans.
  if (location.hash === '#tirs') return essaiTir(false);
  if (location.hash === '#infirmerie') return ouvre51();
  if (location.hash === '#defis') return ouvre50();
  if (location.hash === '#escorte') return ouvre49();
  if (location.hash === '#engagement') {
    exercice.value = true;
    const essai = nouvelle('cour', ['grimaud', 'fournaud'], 43);
    essai.hasard = Math.floor(Math.random() * 0x100000000);
    essai.heros[0].c = 90;
    essai.heros[1].c = 105;
    [89, 104, 76].forEach((caseEnnemi, i) => { essai.ennemis[i].c = caseEnnemi; });
    choisit(essai, 'grimaud');
    await lance(essai, 0);
    return;
  }
  await dresse(reprise.value?.E.plateau ?? 'cour'); if (location.hash === '#test') (window as any).essai = { get S() { return scene.value; }, get E() { return E; }, get occupe() { return occupe.value; }, clic, commence, lance };
});
onMounted(() => addEventListener('resize', cadre)); onBeforeUnmount(() => { parti = true; removeEventListener('resize', cadre); clearInterval(horloge); clearTimeout(efface); clearTimeout(range); scene.value?.detruire(); });
</script>

<style scoped>
.mission { position: fixed; inset: 0;  background: #0a1319; color: #f2e8d5; font: 16px/1.35 Saira, system-ui, sans-serif; overflow: hidden; }
.vue { position: absolute; inset: 0 0 96px; overflow: hidden; } canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; touch-action: none; } .calque { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
p, h1, h2, dl, dd, ul { margin: 0; } button { min-height: 44px; padding: 5px 14px; border: 1px solid #bc9053; border-radius: 4px; background: #16222df2; color: inherit; font: 600 16px/1.15 Saira, system-ui, sans-serif; cursor: pointer; } button small { display: block; margin-top: 2px; font-size: 13px; font-weight: 400; color: #d8c8a8; } button:hover:not(:disabled) { background: #24364a; } button:disabled { opacity: .5; cursor: default; } button[aria-pressed='true'] { background: #1d6d68; border-color: #56e3da; } button:focus-visible, label:focus-within { outline: 3px solid #56e3da; outline-offset: 2px; } .fort { background: #ffbc37; border-color: #ffbc37; color: #101923; } .fort small { color: #3c2c0c; } .fort:hover:not(:disabled) { background: #ffd06d; }
header { position: absolute; z-index: 4; inset: 0 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; padding: 8px 14px 14px; background: linear-gradient(#0a1319f2 70%, #0a131900); } .but { flex: 1 1 200px; min-width: 0; } .but b { color: #ffbc37; } .points i, .jetons i { display: inline-block; width: 12px; height: 12px; margin-right: 4px; border: 1px solid #ffbc37; border-radius: 50%; } i.plein { background: #ffbc37; } .suie { flex: 0 1 300px; } .suie div { position: relative; height: 9px; margin: 3px 0; border-radius: 5px; background: #2a333c; overflow: hidden; } .suie i { display: block; height: 100%; background: linear-gradient(90deg, #5b45c9, #a78bff); transition: width .4s; } .suie em { position: absolute; top: 0; width: 2px; height: 100%; background: #f2e8d5; } .suie small, .ronde small { display: block; font-size: 14px; color: #d8c8a8; } .menu { min-height: 40px; } .outils { position: absolute; z-index: 5; right: 14px; top: 58px; display: grid; gap: 6px; padding: 8px; border: 1px solid #bc9053; border-radius: 6px; background: #101923fa; box-shadow: 0 8px 24px #000b; } .outils button { min-width: 170px; min-height: 40px; text-align: left; font-size: 15px; }
footer { position: absolute; z-index: 2; left: 132px; right: 300px; bottom: 0; display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 6px; pointer-events: none; } footer > * { pointer-events: auto; }
.mission::after { content: ''; position: absolute; inset: auto 0 0; height: 96px; background: linear-gradient(#3a2415, #1c110a 30%, #120b07); border-top: 3px solid #a8672f; box-shadow: 0 -14px 30px #0009; }
.plaque { display: grid; justify-items: center; gap: 6px; } .etat { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 5px 8px; padding: 4px 12px; border-radius: 16px; background: #101923d9; } .jetons { display: inline-flex; } .jetons i { width: 15px; height: 15px; } .puce { padding: 1px 9px; border-radius: 10px; background: #26343f; font-size: 14px; } .puce.mal { background: #7a2b22; } .puce.bon { background: #1f5a3c; } .puce.l2 { box-shadow: inset 3px 0 #ffbc37; } .puce.l0 { box-shadow: inset 3px 0 #6a53e0; } .consigne, .invite { padding: 4px 14px; border-radius: 14px; background: #101923e6; color: #ffe2a8; } .invite { margin-bottom: 116px; font-size: 18px; } .gestes-ici { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.cartes-main { display: flex; justify-content: center; width: 100%; height: 196px; padding: 0 20px; } .place { flex: 0 1 130px; min-width: 0; transform: translateY(calc(2px + var(--i) * var(--i) * .7px)) rotate(calc(var(--i) * 1.1deg)); } .place:last-child { flex-shrink: 0; } .place:hover, .place:focus-within { z-index: 2; }
.jeu { position: relative; display: block; width: 126px; height: 186px; padding: 0; overflow: hidden; border: 0; border-radius: 10px; background: #123041; box-shadow: 0 6px 16px #000a; text-align: center; transition: transform .14s; } .jeu:hover:not(:disabled) { background: #123041; transform: translateY(-16px); } .jeu[aria-pressed='true'] { background: #1d6d68; transform: translateY(-22px); } .jeu img { position: absolute; inset: 10px 10px auto; width: 106px; height: 96px; object-fit: contain; } .jeu.vif img { object-fit: cover; object-position: 50% 14%; } .jeu .titre { position: absolute; inset: 104px 10px auto; height: 34px; display: grid; place-items: center; background: #0c1c27; font-size: 14px; line-height: 1.05; } .jeu .pied { position: absolute; inset: auto 10px 11px; height: 32px; display: grid; place-items: center; font-size: 13px; font-weight: 500; line-height: 1.05; color: #ffdf9c; } .jeu .chiffres { position: absolute; left: 12px; top: 12px; display: grid; gap: 3px; } .chiffres em { display: grid; place-items: center; min-width: 25px; height: 25px; border-radius: 50%; border: 1px solid #0008; background: #a63a22; color: #fff; font: 700 14px/1 Saira, sans-serif; } .chiffres .por { background: #2d6c86; } .chiffres .bru { background: #4f3fa8; } .chiffres .nb { background: #4c6b3a; }
.jeu .chiffres em.deg { border-radius: 6px; padding: 0 4px; background: #80331e; }
.places { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; } .places li { display: grid; justify-items: center; align-content: start; gap: 4px; padding: 6px 4px; border: 1px solid #ffbc37; border-radius: 6px; background: #1b3a3c; text-align: center; } .places small { font-size: 13px; color: #d8c8a8; } .places b { font-size: 13px; line-height: 1.2; font-weight: 600; } .places img { object-fit: contain; } .places .vide { border: 1px dashed #6d7f8c; background: none; align-content: start; } .places .vide b { font-weight: 400; color: #b9c4cb; }
.jeu.prenable { cursor: grab; touch-action: none; user-select: none; } .jeu.partie { opacity: .3; } .jeu img { -webkit-user-drag: none; }
.jeu.tenue { box-shadow: 0 0 0 2px #ffbc37, 0 0 18px #ffbc3788; } .jeu.gris img, .jeu.gris .chiffres { filter: grayscale(.6) brightness(.78); } .jeu.gris, .jeu.passif { cursor: default; } .jeu.passif .pied { color: #a9e3a4; } .jeu.gris .titre { color: #a9b4ba; } .jeu.gris .pied { color: #93a0a8; } .jeu.r1 .titre { box-shadow: inset 0 2px #c17b46; } .jeu.r2 .titre { box-shadow: inset 0 2px #52e6ea; } .jeu.r3 .titre { box-shadow: inset 0 2px #ffbc28; }
.prochaine { display: flex; align-items: center; gap: 6px; padding: 3px 10px 3px 12px; border-left: 3px solid #7a5cf0; border-radius: 4px; background: #1d1830; } .prochaine.bientot { border-color: #ff7d68; background: #33191f; } .prochaine small { display: block; font-size: 13px; color: #d8c8a8; } .prochaine p { margin-right: 4px; line-height: 1.2; } .prochaine span { position: relative; } .prochaine img { display: block; width: 36px; height: 36px; border: 1px solid #6a5a8c; border-radius: 50%; object-fit: cover; } .prochaine span b { position: absolute; right: -4px; bottom: -3px; min-width: 18px; height: 18px; border-radius: 9px; background: #b3301c; font: 700 12px/18px Saira, sans-serif; text-align: center; } .suie em.passe { background: #ff7d68; }
.arrivee { position: absolute; z-index: 5; left: 50%; top: 84px; width: min(620px, 80%); aspect-ratio: 1.778; transform: translateX(-50%); pointer-events: none; animation: venue .35s ease-out; } .bord { position: absolute; inset: 0; width: 100%; height: 100%; } .foule { position: absolute; inset: 15% 11% 29%; display: flex; justify-content: center; align-items: flex-end; overflow: hidden; background: radial-gradient(ellipse at 50% 90%, #3a2780, #140f26 65%, #0a0a14); } .foule img { height: 94%; min-width: 0; margin: 0 -3%; filter: drop-shadow(0 0 7px #8b6cff88); } .foule .petit { height: 62%; margin-bottom: 12%; } .arrivee p { position: absolute; inset: 77.3% 28% 7%; display: grid; place-items: center; background: #140f26; font-size: 21px; font-weight: 600; } @keyframes venue { from { opacity: 0; transform: translate(-50%, -24px) scale(.96); } } @media (prefers-reduced-motion: reduce) { .arrivee { animation: none; } }
.cadre { position: absolute; inset: 0; border: 11px solid transparent; border-image: none 78 / 11px stretch; pointer-events: none; } .suie-cadre { border-width: 20px; border-image: none 92 / 20px stretch; }
.portraits { position: absolute; z-index: 2; left: 10px; top: 74px; display: grid; gap: 10px; } .portraits button { position: relative; display: block; width: 104px; height: 116px; padding: 0; border: 0; border-radius: 8px; background: #14232e; box-shadow: 0 4px 12px #000a; transition: transform .15s; } .portraits button:disabled { opacity: 1; } .portraits img { position: absolute; inset: 8px 8px auto; width: 88px; height: 68px; object-fit: cover; object-position: 50% 10%; } .portraits .nom { position: absolute; inset: 77px 8px auto; font-size: 14px; line-height: 15px; } .portraits .coeurs { position: absolute; inset: auto 11px 10px; height: 12px; border-radius: 5px; background: #3a1512; overflow: hidden; } .coeurs i { position: absolute; inset: 0 auto 0 0; background: #c8432b; transition: width .3s; } .coeurs b { position: absolute; inset: 0; font: 700 11px/11px Saira, sans-serif; text-shadow: 0 0 2px #000; } .portraits button[aria-pressed='true'] { background: #1d4a52; transform: translateX(12px); box-shadow: 0 0 0 2px #ffbc37, 0 0 20px #ffbc3799; } .portraits .joue img, .portraits .terre img { filter: grayscale(.9) brightness(.55); } .mention { position: absolute; inset: 34px 8px auto; padding: 2px 0; background: #0a1319cc; font-size: 13px; line-height: 1.1; } .niveau, .danger { position: absolute; z-index: 1; display: grid; place-items: center; min-width: 24px; height: 24px; border-radius: 50%; font-size: 14px; line-height: 1; } .niveau { left: -4px; top: -4px; background: #16222d; border: 2px solid #c98a3c; } .danger { right: -8px; top: 4px; border-radius: 12px; padding: 0 6px; background: #b3301c; color: #fff; }
.coin { position: absolute; z-index: 2; right: 14px; bottom: 14px; display: flex; gap: 8px; } .coin .fin { min-height: 62px; padding: 6px 20px; border: 2px solid #ffbc37; font-size: 18px; background: #5b2c14; } .coin .fin:hover:not(:disabled) { background: #7a3c1b; }
.loupe { position: absolute; z-index: 6; width: 268px; transform: translateX(-50%); display: grid; gap: 5px; padding: 12px 14px; border: 1px solid #c98a3c; border-radius: 8px; background: #101923fa; box-shadow: 0 8px 24px #000b; font-size: 15px; pointer-events: none; } .loupe h3 { margin: 0; font-size: 18px; color: #ffbc37; } .loupe .prevu { margin: 2px 0 0; color: #a9e3a4; font-size: 14px; }
.annonce { position: absolute; z-index: 1; top: 74px; left: 50%; transform: translateX(-50%); max-width: 90%; padding: 7px 18px; background: #101923e6; border-left: 3px solid #a78bff; font-size: 17px; text-align: center; } .annonce.phase { font-size: 23px; font-weight: 600; }
.cible { position: absolute; z-index: 3; top: 66px; right: 12px; width: 286px; max-height: calc(100% - 166px); display: flex; flex-direction: column; border-radius: 10px; background: #15131d; box-shadow: 0 10px 30px #000c; } .tableau { position: relative; flex: 1 1 190px; min-height: 84px; max-height: 190px; margin: 14px 14px 0; overflow: hidden; } .tableau img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } .tableau h2 { position: absolute; inset: auto 0 0; padding: 18px 10px 20px; background: linear-gradient(#15131d00, #15131dee 70%); font-size: 22px; line-height: 1; text-align: center; text-shadow: 0 1px 4px #000; } .medailles { position: relative; z-index: 1; display: flex; justify-content: center; gap: 12px; margin-top: -14px; } .medailles div { display: grid; justify-items: center; } .medailles dd { display: grid; grid-auto-flow: column; place-content: center; align-items: baseline; width: 42px; height: 42px; border: 2px solid #6a5a8c; border-radius: 50%; background: #241f33; font-size: 17px; line-height: 38px; } .medailles dd small { font-size: 11px; font-weight: 400; } .medailles .coeur dd { background: #6b1f1a; border-color: #c8584a; } .corps { display: grid; gap: 6px; padding: 6px 22px 22px; font-size: 14px; line-height: 1.3; overflow: auto; } .corps .fort { width: 100%; } .res { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; } .res div { padding: 2px; border-radius: 4px; background: #2a2538; text-align: center; } dt { font-size: 12px; color: #d8c8a8; } dt::first-letter { text-transform: uppercase; } dd { font-weight: 600; font-size: 14px; white-space: nowrap; } .res .moi { outline: 2px solid #ffbc37; } .res .craint dd { color: #8be08f; } .legende { margin-top: 4px; font-size: 13px; color: #d8c8a8; } .parade b { color: #8be08f; } .prepare b { color: #ff9d8a; } .betes { display: grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap: 12px; } .betes article { display: flex; gap: 12px; padding: 10px; border: 1px solid #3b4a57; border-radius: 6px; background: #17232d; font-size: 15px; } .betes img { flex: none; border-radius: 4px; object-fit: cover; } .betes h3 { margin: 0; font-size: 17px; } .cible .ferme { z-index: 2; top: 16px; right: 16px; border-radius: 50%; background: #0a1319b3; } .ferme { position: absolute; top: 4px; right: 4px; min-height: 36px; width: 36px; padding: 0; border: 0; background: none; font-size: 24px; }
.sac { position: absolute; z-index: 3; top: 66px; right: 12px; bottom: 214px; width: min(400px, 94%); overflow: auto; padding: 12px; display: grid; align-content: start; gap: 8px; background: #101923f7; border: 1px solid #bc9053; border-radius: 6px; } .sac h2 { font-size: 20px; } .sac h3 { margin: 6px 0 0; font-size: 15px; color: #ffbc37; } .ligne { display: flex; gap: 10px; padding: 8px; border: 1px solid #3b4a57; border-left: 4px solid #6d7f8c; border-radius: 5px; background: #17232d; } .ligne img, .carte img { flex: none; object-fit: contain; } .ligne div { min-width: 0; } .ligne small, .carte p { display: block; font-size: 14px; } .ligne em, .rang { font-style: normal; font-size: 14px; color: #d8c8a8; } .tenue { background: #1b3a3c; } .ligne.r1, .carte.r1 { border-color: #c17b46; } .ligne.r2, .carte.r2 { border-color: #52e6ea; } .ligne.r3, .carte.r3 { border-color: #ffbc28; } .combi { color: #a9e3a4; } .gestes { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; } .gestes button { min-height: 36px; padding: 2px 10px; font-size: 14px; } .combiner { height: max-content; padding: 9px 12px; text-align: left; }
.trouve { position: absolute; z-index: 5; left: 50%; top: 50%; transform: translate(-50%, -50%); display: grid; justify-items: center; gap: 14px; width: max-content; max-width: 94%; max-height: 92%; overflow: auto; padding: 20px; background: #101923f7; border: 2px solid #ffbc37; border-radius: 8px; text-align: center; } .cartes { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; } .carte { width: 210px; padding: 12px; border: 2px solid #6d7f8c; border-radius: 8px; background: #17232d; } .carte h3 { margin: 6px 0 2px; font-size: 18px; } .carte p { margin-top: 4px; } .carte .rang::first-letter { text-transform: uppercase; }
.voies.trouve { width: min(780px, 94%); } .voies .carte { width: min(340px, 100%); display: grid; align-content: start; gap: 4px; text-align: left; } .voies .carte button { margin-top: 10px; align-self: end; } .futur { opacity: .62; } .niveaux { display: flex; flex-wrap: wrap; gap: 8px; } .don { font-size: 14px; }
.pression { box-sizing: border-box; max-width: 94vw; margin: 0; border: 1px solid #ca9358; background: #281918ed; color: #ffe3b2; padding: 3px 10px; font-size: 15px; border-radius: 6px; }
.pression b { color: #ffba57; }
.sortie { box-sizing: border-box; position: fixed; inset: 0; margin: auto; width: min(390px, 90vw); padding: 22px; background: #101923; color: #fff3d4; border: 1px solid #dbab65; border-radius: 10px; font: inherit; text-align: center; }
.alerte-tir { color:#ffe0ac; border-left:3px solid #ff7951; background:#391d18; padding:6px; }
.banc-tir { display:flex; gap:6px; padding:4px; background:#0b1821; border-radius:8px; }
.banc-tir button { font-size:14px; color:#ffdaa4; }
.sortie::backdrop { background: #06091399; }
.sortie small { color: #ffc474; }
.sortie h2 { margin: 6px 0; }
.sortie p { margin: 10px 0; line-height: 1.35; }
.sortie div { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 16px; }
.jet { position: absolute; z-index: 5; left: 50%; bottom: 300px; transform: translateX(-50%); width: min(400px, 92%); padding: 18px; background: #101923f7; border: 2px solid #ffbc37; border-radius: 6px; text-align: center; } .jet div { display: flex; justify-content: center; gap: 10px; margin-top: 14px; } .jet p { margin-top: 6px; }
.accueil, .regles { position: absolute; inset: 0; z-index: 4; overflow: auto; display: grid; padding: 20px; background: #0a1319c9; } .accueil > div, .regles > div { position: relative; margin: auto; width: min(920px, 100%); display: grid; gap: 16px; padding: 24px; background: #101923f5; border: 1px solid #bc9053; border-radius: 8px; } .accueil > div > button { justify-self: start; } h1 { font-size: 32px; line-height: 1.1; } .grand { padding: 12px 20px; font-size: 18px; } fieldset { margin: 0; padding: 0; border: 0; min-width: 0; } legend { margin-bottom: 8px; font-weight: 600; } .choix { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 8px; } .choix label { display: flex; gap: 10px; padding: 8px; border: 2px solid #3b4a57; border-radius: 6px; cursor: pointer; } .choix .pris { border-color: #ffbc37; background: #2a2a20; } .choix input { position: absolute; opacity: 0; } .choix img { flex: none; border-radius: 4px; object-fit: cover; } .choix em { margin-left: 8px; font-style: normal; color: #ffbc37; font-size: 14px; } .choix small { display: block; font-size: 14px; } .faible { color: #d9a59b; } .versions { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; } table { border-collapse: collapse; } caption { text-align: left; font-weight: 600; padding-bottom: 6px; } th, td { padding: 5px 10px 5px 0; text-align: left; border-top: 1px solid #3b4a57; } .regles { z-index: 6; } .regles > div { width: min(680px, 100%); } .regles ul { display: grid; gap: 9px; padding-left: 20px; }
.conseil { display: flex; align-items: center; gap: 14px; max-width: min(600px, 94%); padding: 6px 6px 6px 16px; background: #101923f2; border: 1px solid #56e3da; border-radius: 6px; } .puce.ouie { background: #14507e; } span.ouie:not(.puce) { color: #8fd0ff; }
.calque :deep(div) { position: absolute; left: 0; top: 0; will-change: transform; white-space: nowrap; } .calque :deep(.vie) { width: 34px; height: 6px; border: 1px solid #05080a; border-radius: 3px; background: #2b1210; } .calque :deep(.vie i) { display: block; height: 100%; border-radius: 2px; background: #a78bff; } .calque :deep(.heros i) { background: #ffbc37; } .calque :deep(.heros) { width: 44px; height: 7px; } .calque :deep(.heros.fini) { opacity: .5; } .calque :deep(.intention) { padding: 0 6px; border-radius: 8px; background: #101923d9; color: #ff9d8a; font: 600 13px/1.35 Saira, sans-serif; } .calque :deep(.eteint), .calque :deep(.casse) { color: #ffd06d; } .calque :deep(.reforme) { color: #c3b0ff; } .calque :deep(.cogne) { color: #d8c8a8; } .calque :deep(.alerte)::after { content: '!'; position: absolute; right: 100%; top: 50%; transform: translate(-3px, -50%); color: #7fd8ff; font: 800 22px Saira, sans-serif; text-shadow: 0 0 4px #000, 0 0 4px #000; }
.calque :deep(.escalier) { padding: 4px 11px; border: 1px solid #ffbc37; border-radius: 12px; background: #2a1f10f0; color: #ffe2a8; font: 600 14px Saira, sans-serif; cursor: pointer; pointer-events: auto; } .calque :deep(.escalier:hover) { background: #4a3517; }
.calque :deep(.lieu) { border: 1px solid #8fa3b0; color: #d5dfe5; } .calque :deep(.danger0) { border-color: #5fb884; color: #b5e8b0; } .calque :deep(.danger1) { border-color: #ffbc37; color: #ffe0a0; } .calque :deep(.danger2) { border-color: #e0705a; color: #ffb09e; background: #33191fe6; }
.calque :deep(.flotte) { font: 700 21px Saira, sans-serif; text-shadow: 0 0 3px #000, 0 1px 5px #000; } .calque :deep(.bien) { color: #ffd06d; } .calque :deep(.mal) { color: #ff7d68; } .calque :deep(.rate) { color: #c9d2d8; } .calque :deep(.de) { color: #fff; font-size: 17px; } .calque :deep(.bruit) { color: #7fd8ff; } .calque :deep(.lampe-morte), .calque :deep(.vague-ici), .calque :deep(.lieu), .calque :deep(.cache) { padding: 1px 9px; border-radius: 10px; background: #101923d9; font-size: 14px; } .calque :deep(.lampe-morte) { color: #ffd06d; border: 1px dashed #ffbc37; } .calque :deep(.lampe-morte.cassee) { color: #ff9d8a; border-color: #ff7d68; } .calque :deep(.lampe-morte.menace) { color: #101923; background: #ffbc37; border-style: solid; font-weight: 600; } .calque :deep(.vague-ici) { color: #fff; background: #5b3fd0; font-weight: 600; } .calque :deep(.vague-ici.bientot) { background: #b3301c; } .calque :deep([hidden]) { display: none; }
@media (max-height: 760px) { .portraits { gap: 6px; } .portraits button { height: 104px; } .portraits img { height: 56px; } .portraits .nom { top: 65px; } .mention { top: 26px; } }
@media (max-width: 720px) { header { gap: 4px 12px; padding: 6px 10px; } .but { flex-basis: 100%; font-size: 14px; } .suie { flex: 1; } .portraits { top: 128px; } .portraits button { width: 72px; height: 84px; } .portraits img { width: 56px; height: 42px; } .portraits .nom { top: 51px; font-size: 12px; } footer { left: 0; right: 0; } .cartes-main { overflow-x: auto; justify-content: flex-start; } .place { flex-shrink: 0; } .coin { bottom: 290px; } .cible { left: 8px; right: 8px; width: auto; } .accueil, .regles { padding: 8px; } .accueil > div { padding: 14px; } }
.escorte{position:absolute;z-index:2;right:14px;top:82px;width:min(254px,26vw);max-height:calc(100% - 180px);overflow:auto;padding:14px;background:linear-gradient(150deg,#122d31f7,#0b131df7);border:1px solid #ac925c;border-radius:10px;box-shadow:0 6px 25px #0007;font-size:15px}
.escorte h2{font-size:26px;margin:2px 0}.escorte h2 span{float:right;color:#f47960}.escorte small{display:block;color:#ffcd83;font-size:13px}.escorte p{margin:6px 0}.escorte .ordre{color:#98f7dc}
.escorte button,.escorte select{width:100%;margin:4px 0}.escorte select{background:#172530;color:white;padding:6px}.escorte summary{cursor:pointer;padding:7px 0}
.calque :deep(.pnj),.calque :deep(.abri){background:#112725ed;border:1px solid #f1b966;border-radius:5px;padding:2px 7px;color:#ffe1a0;font-weight:bold}
.calque :deep(.abri){border-color:#47eec4;color:#8cffdb}
@media(max-width:720px){.escorte{top:155px;width:175px;font-size:13px;max-height:32vh;right:5px;padding:7px}}
.facultatif{border-top:1px solid #837354;margin:9px 0;padding-top:10px}
.facultatif h3{margin:4px 0;color:#ffe9bc;font-size:19px;line-height:1.15}.facultatif span{float:right;font-size:16px}
.facultatif button{background:#49351e;border:1px solid #d5a74e;color:#ffe7ba;min-height:33px;padding:4px}.facultatif button:disabled{opacity:.82;background:#19262d;border-color:#536161}
.facultatif b{color:#ffd473;margin-right:6px}.facultatif .prime{color:#90f2ce;font-weight:bold}
.progression{display:flex;gap:4px;margin:9px 0}.progression i{height:5px;flex:1;background:#525a5c;border-radius:4px}.progression .obtenu{background:#f9c261}
.calque :deep(.repere-bonus){background:#402307;color:#ffdf91;border:2px solid #ffc765;border-radius:50%;width:26px;height:26px;text-align:center;line-height:22px;font-weight:bold;box-shadow:0 3px 6px #000b}
</style>
