<script setup lang="ts">
import {computed} from 'vue';
import {CIVILS,HEROS} from '~/utils/horde/essai-mission/regles';
import {departPV,parcours,type SuiviSante} from '~/utils/horde/essai-mission/infirmerie';
const props=defineProps<{s:SuiviSante;lien:(p:string)=>string;message:string;charge:string}>();
defineEmits<{soin:[id:string];partir:[];simulation:[];rejouer:[];fermer:[]}>();
const fin=computed(()=>props.s.mission>=parcours.length);
const blesses=computed(()=>Object.keys(props.s.blessures).length);
</script>
<template>
  <section class="camp" aria-label="Infirmerie">
    <article>
      <header><span>✦ &nbsp; LES ÉTEINTS &nbsp; / &nbsp; AU REFUGE</span><button :disabled="!!charge" @click="$emit('fermer')">Menu</button></header>
      <h1>{{ fin ? 'Le refuge est en sécurité' : 'L’infirmerie' }}</h1>
      <p class="recit" role="status">
        <template v-if="fin">Les trois escortes sont terminées en {{ s.tentatives }} tentatives.</template>
        <template v-else-if="s.bilan==='exemple'">Exemple de retour de mission. Isaure a été relevée. Fournaud est resté à terre.</template>
        <template v-else-if="s.bilan==='victoire'">{{ CIVILS[parcours[s.mission-1]].nom }} est au refuge. Préparez la prochaine sortie.</template>
        <template v-else>{{ s.bilan==='simulation'?'Défaite simulée':'Échec de la mission' }} · {{ s.defaites }} de suite. {{ s.defaites>=2 ? 'Repos complet pour toute l’équipe jusqu’à la prochaine victoire.' : 'Vous pouvez retenter la même escorte.' }}</template>
      </p>
      <ol><li v-for="(id,i) in parcours" :key="id" :class="{actif:s.mission===i,fait:i<s.mission}">{{ i<s.mission?'✓':'0'+(i+1) }} &nbsp; {{ CIVILS[id].nom }}</li></ol>
      <template v-if="!fin">
        <div class="reserve"><b>{{ blesses ? (s.soin?'Soin attribué':'1 soin disponible') : 'Équipe rétablie' }}</b><span>{{ blesses ? 'Choix modifiable avant le départ' : 'Tous les héros partent à pleine vie' }}</span></div>
        <div class="equipe">
          <div class="perso" v-for="id in ['isaure','fournaud']" :key="id" :class="{traite:s.soin===id}">
            <img :src="lien('heros/'+id+'-buste')" alt="">
            <div class="infos">
              <small>{{ HEROS[id].role }}</small>
              <h2>{{ HEROS[id].nom }}</h2>
              <p>{{ s.soin===id?'Soins reçus':s.blessures[id]===2?'Blessure · −2 PV':s.blessures[id]===1?'Contusion · −1 PV':'En forme' }}</p>
              <strong>♥ {{ departPV(s,id) }} / {{ HEROS[id].pv }} PV au départ</strong>
              <button v-if="s.blessures[id]" :aria-pressed="s.soin===id" :disabled="!!charge" @click="$emit('soin',id)">{{ s.soin===id?'Annuler le soin':'Soigner '+HEROS[id].nom }}</button>
            </div>
          </div>
        </div>
        <p>Un héros relevé perd 1 PV au prochain départ. À terre ou hors jeu, il en perd 2. La blessure disparaît après une tentative. Les soins en jeu peuvent toujours rendre tous les PV.</p>
        <div class="actions">
          <button :disabled="!!charge" @click="$emit('simulation')">Simuler une défaite</button>
          <button class="depart" :disabled="!!charge" @click="$emit('partir')">{{ charge || ('Secourir '+CIVILS[parcours[s.mission]].nom+' →') }}</button>
        </div>
        <p class="note">La simulation ajoute une défaite à cet essai. Après deux défaites de suite, tout le groupe récupère.</p>
      </template>
      <button v-else class="depart" @click="$emit('rejouer')">Rejouer les trois escortes</button>
      <p class="note">{{ message }} · Essai de trois escortes dans la cour</p>
    </article>
  </section>
</template>
<style scoped>
.camp{position:fixed;inset:0;z-index:12;display:grid;overflow:auto;background:radial-gradient(ellipse at 24% 30%,#213944,#060e14 74%);color:#ede6d9;padding:18px;font:16px/1.35 Saira,system-ui,sans-serif}
article{width:min(820px,100%);box-sizing:border-box;margin:auto;padding:clamp(16px,3vw,34px);border:1px solid #876b41;border-radius:12px;background:linear-gradient(130deg,#142731,#0b161f);box-shadow:0 20px 70px #0008}
.camp header,.actions,.reserve{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.camp header{position:static;background:none;padding:0;pointer-events:auto;color:#ecc78b;letter-spacing:2px;font-weight:bold;font-size:13px}
h1,h2,p{margin:0}h1{font-size:clamp(30px,5vw,46px);line-height:1.15;color:#ffefcf}.recit{font-size:18px;margin:6px 0}
ol{display:flex;list-style:none;padding:0;gap:6px;margin:18px 0}li{flex:1;padding:7px;border-top:3px solid #38505d;color:#aac0ca}.actif{border-color:#f7b84f;color:#ffd082}.fait{border-color:#4bcaa3;color:#8ce5c9}
.reserve span,.note{color:#a7bdc7;font-size:14px}.note{margin-top:8px}.reserve b{color:#93e5c4}
.equipe{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:9px 0 15px}
.perso{position:relative;overflow:hidden;border:1px solid #5b5751;background:#0a121b;border-radius:9px;min-height:180px;display:flex;align-items:center}
.perso img{position:absolute;height:100%;width:56%;object-fit:cover;object-position:center 25%;mask-image:linear-gradient(to right,#000 64%,transparent)}
.infos{position:relative;margin-left:46%;padding:12px 4px;line-height:1.3}
.infos h2{font-size:26px}.infos p{color:#ffa88d}.infos small{color:#e5be80}.infos strong{display:block;margin:7px 0 12px}.traite{border-color:#7edabb}.traite p{color:#90edc6}
.camp button{cursor:pointer;background:#213746;border:1px solid #607c84;border-radius:6px;padding:8px 13px;color:#fff4db;font:700 15px Saira,system-ui}.camp button:hover{border-color:#ffcf79}.camp button:disabled{opacity:.6;cursor:wait}.camp .depart{background:#ffbf58;color:#281a0d;font-size:18px;padding:11px 22px}.actions{margin-top:20px}
@media(max-width:720px){.equipe{grid-template-columns:1fr}.perso{min-height:145px}.camp{padding:7px}.infos{margin-left:42%}.camp header{letter-spacing:1px}}
</style>
