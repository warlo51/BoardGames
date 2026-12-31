<template>
  <main class="images">
    <header>
      <h1>Les images des Éteints</h1>
      <p>Tes 78 images, recadrées et découpées, montées dans leurs cadres. Clique sur une vignette pour changer la fiche. Les ronds et les cases vides recevront les valeurs quand les règles seront écrites.</p>
    </header>

    <section id="exclusifs" aria-labelledby="t-exclusifs">
      <h2 id="t-exclusifs">Équipements exclusifs</h2>
      <div class="collection">
        <article v-for="p in HEROS" :key="p.id">
          <h3><img :src="visage(p)" width="42" height="42" alt="">{{ p.nom }}</h3>
          <div class="duo">
            <a :href="arme(EXCLUSIFS[p.id]!.arme)"><img :src="arme(EXCLUSIFS[p.id]!.arme)" alt="">{{ EXCLUSIFS[p.id]!.nom }}</a>
            <a :href="equipement(EXCLUSIFS[p.id]!.accessoire)"><img :src="equipement(EXCLUSIFS[p.id]!.accessoire)" alt="">{{ EXCLUSIFS[p.id]!.libelle }}</a>
          </div>
        </article>
      </div>
    </section>
    <section aria-labelledby="t-heros">
      <h2 id="t-heros">Fiche de héros</h2>
      <div class="choix"><button v-for="p in HEROS" :key="p.id" :aria-pressed="heros.id === p.id" @click="heros = p"><img :src="visage(p)" alt="" width="64" height="64">{{ p.nom }}</button></div>
      <div class="choix" aria-label="Arme affichée sur la fiche">
        <button :aria-pressed="!alternative" @click="alternative = false">{{ ARMES_HEROS[heros.arme!] }}</button>
        <button :aria-pressed="alternative" @click="alternative = true">{{ personnel.nom }}</button>
      </div>
      <div class="scene">
        <HordeCadre id="heros" class="paysage">
          <template #z0><b class="nom">{{ heros.nom }}</b></template>
          <template #z1><img :src="illustration(heros)" :alt="heros.nom"></template>
          <template #z2><span>{{ heros.titre }}</span></template>
          <template #z3><span>Faiblesse : {{ heros.faiblesse }}</span></template>
          <template #z4><p><b>Pouvoir</b>{{ heros.pouvoir }}</p></template>
          <template #z5><p><b>Deux voies</b>{{ heros.voies!.join(' ou ') }}</p></template>
          <template #z6><img class="entier" :src="arme(alternative ? personnel.arme : heros.arme!, true)" :alt="alternative ? personnel.nom : ARMES_HEROS[heros.arme!]"></template>
          <template v-for="(o, i) in SAC" :key="o" #[`z${7+i}`]><img :src="equipement(o, true)" :alt="EQUIPEMENTS[o]"></template>
        </HordeCadre>
        <img class="pied" :src="enPied(heros)" :alt="`${heros.nom} en pied`">
      </div>
    </section>

    <section aria-labelledby="t-ennemis">
      <h2 id="t-ennemis">Fiches d'ennemis et de boss</h2>
      <div class="choix"><button v-for="p in ENNEMIS" :key="p.id" :aria-pressed="ennemi.id === p.id" @click="ennemi = p"><img :src="visage(p)" alt="" width="64" height="64">{{ p.nom }}</button></div>
      <div class="scene">
        <HordeCadre v-if="ennemi.genre === 'ennemi'" id="ennemi" class="portrait">
          <template #z0><img :src="illustration(ennemi)" :alt="ennemi.nom" :style="cadrage(ennemi)"></template>
          <template #z1><b class="nom">{{ ennemi.nom }}</b></template>
          <template #z6><p>{{ ennemi.pouvoir }}</p></template>
        </HordeCadre>
        <HordeCadre v-else id="boss" class="paysage">
          <template #z0><b class="nom">{{ ennemi.nom }}</b></template>
          <template #z1><img :src="illustration(ennemi)" :alt="ennemi.nom"></template>
          <template #z2><i class="vie" /></template>
        </HordeCadre>
        <img class="pied" :src="enPied(ennemi)" :alt="`${ennemi.nom} en pied`">
      </div>
    </section>

    <section aria-labelledby="t-objets">
      <h2 id="t-objets">Cartes d'équipement</h2>
      <div class="choix petites"><button v-for="o in OBJETS" :key="o.id" :aria-pressed="objet.id === o.id" :title="o.nom" :aria-label="o.nom" @click="objet = o"><img :src="equipement(o.id, true)" alt="" width="64" height="64"></button></div>
      <div class="scene">
        <HordeCadre id="equipement" class="portrait">
          <template #z0><img :src="equipement(objet.id)" :alt="objet.nom"></template>
          <template #z3><b class="nom">{{ objet.nom }}</b></template>
          <template #z9><p>{{ objet.combi ? 'Combinaison' : 'Équipement' }}</p></template>
        </HordeCadre>
        <img class="portrait dos" :src="DOS_DE_CARTE" alt="Dos de carte">
      </div>
    </section>

    <section aria-labelledby="t-vague">
      <h2 id="t-vague">Carte de vague</h2>
      <div class="scene"><HordeCadre id="vague" class="paysage"><template #z0><img :src="illustration(ENNEMIS[0]!)" alt="Des Mouchés" :style="cadrage(ENNEMIS[0]!)"></template><template #z1><b class="nom">Vague</b></template></HordeCadre></div>
      <p>Il n'y a pas encore d'image de vague dans cette série : celle du Mouché sert d'exemple.</p>
    </section>

    <section aria-labelledby="t-armes">
      <h2 id="t-armes">Armes des héros, découpées</h2>
      <ul><li v-for="(nom, id) in ARMES_HEROS" :key="id"><img :src="arme(id)" alt="" loading="lazy">{{ nom }}</li></ul>
    </section>
  </main>
</template>

<script setup lang="ts">
import { EXCLUSIFS, ARMES_HEROS, COMBINAISONS, DOS_DE_CARTE, ENNEMIS, EQUIPEMENTS, HEROS, arme, cadrage, enPied, equipement, illustration, visage } from '~/utils/horde/eteints';
useHead({ title: 'Horde, les images des Éteints', meta: [{ name: 'robots', content: 'noindex' }] });
const alternative = ref(false);
const personnel = computed(() => EXCLUSIFS[heros.value.id]!);
const SAC = ['lanterne-poing', 'fiole-huile', 'bocal-lueur', 'pain-cire', 'planches-clous'];
const OBJETS = [...Object.entries(EQUIPEMENTS).map(([id, nom]) => ({ id, nom, combi: false })), ...Object.entries(COMBINAISONS).map(([id, nom]) => ({ id, nom, combi: true }))];
const heros = ref(HEROS[0]!), ennemi = ref(ENNEMIS[0]!), objet = ref(OBJETS[0]!);
</script>

<style scoped>
.images { min-height: 100vh; box-sizing: border-box; padding: 32px max(24px, calc(50vw - 620px)) 64px; background: #0a1420; color: #f2e8d5; font: 17px/1.5 Saira, system-ui, sans-serif; }
h1 { margin: 0; font-size: 32px; line-height: 1.2; } h2 { margin: 56px 0 14px; font-size: 22px; color: #ffbc37; } header p { max-width: 68ch; margin: 10px 0 0; color: #d8cdb6; }
.choix { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
.choix button { display: flex; align-items: center; gap: 10px; padding: 4px 14px 4px 4px; border: 1px solid #bc905388; border-radius: 6px; background: #101923; color: inherit; font: 600 15px Saira, system-ui, sans-serif; cursor: pointer; }
.choix img { display: block; border-radius: 4px; } .petites button { padding: 3px; }
button:hover { border-color: #ffbc37; } button[aria-pressed='true'] { background: #ffbc37; color: #101923; } button:focus-visible { outline: 3px solid #56e3da; outline-offset: 2px; }
.scene { display: flex; align-items: center; justify-content: center; gap: 40px; }
.paysage { flex: 0 1 900px; } .portrait { flex: 0 1 430px; min-width: 0; } .pied { height: 560px; max-width: 300px; object-fit: contain; }
.cadre { font-size: 17px; line-height: 1.3; } .paysage.cadre :deep(.fenetre) { font-size: 1.95cqi; } .portrait.cadre :deep(.fenetre) { font-size: 4cqi; }
.nom { font-size: 1.7em; color: #ffd98a; } .cadre p { margin: 0; padding: 0 .6em; } .cadre p b { display: block; color: #ffbc37; }
.cadre img.entier { object-fit: contain; } .vie { position: absolute; inset: 0; background: #4a22c8; }
section > p { color: #c9bfa9; text-align: center; }
ul { display: grid; grid-template-columns: repeat(6, 1fr); gap: 16px; margin: 0; padding: 0; list-style: none; text-align: center; } ul img { display: block; width: 100%; height: 300px; margin-bottom: 10px; object-fit: contain; }
@media (max-width: 860px) { .scene { flex-direction: column; } .paysage, .portrait { flex: none; width: 100%; max-width: 900px; } .portrait { max-width: 430px; } .pied { height: 420px; } ul { grid-template-columns: repeat(2, 1fr); } }
.collection {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:16px}
.collection article {background:#121f30;border:1px solid #384756;padding:14px;border-radius:12px}
.collection h3 {margin:0 0 12px;display:flex;align-items:center;gap:12px}
.collection h3 img {border-radius:50%}
.duo {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.duo a {text-align:center;color:#f2e8d5;font-size:15px;text-decoration:none}
.duo a:hover,.duo a:focus-visible {color:#ffbc37}
.duo img {display:block;width:100%;height:174px;object-fit:contain;background:#06111e;border-radius:6px;margin-bottom:8px}
</style>
