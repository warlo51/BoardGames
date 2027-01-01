<template>
  <main class="home">
    <div class="shelf">
      <h1>On joue à quoi ?</h1>
      <ul>
        <li><NuxtLink to="/IAV"><img class="cover" src="/covers/intrigues.jpg" alt=""><b>Intrigues à Venise</b><span>Ton carnet d’enquête</span></NuxtLink></li>
        <li><NuxtLink to="/QVGDM"><img class="cover" src="/covers/millions.jpg" alt=""><b>Qui veut gagner des millions</b><span>650 questions, chacun son téléphone</span></NuxtLink></li>
        <li><a href="/blindtest/index.html"><span class="cover blind" aria-hidden="true">Blind<br>test</span><b>Blind test</b><span>Un buzzer par équipe</span></a></li>
        <li><a href="/duel/index.html"><span class="cover duel" aria-hidden="true">Duel pour la Terre du Milieu</span><b>Duel pour la Terre du Milieu</b><span>Carnet et assistant de partie</span></a></li>
        <li><NuxtLink to="/rails"><span class="cover rails" aria-hidden="true">Les Aventuriers du Rail</span><b>Les Aventuriers du Rail</b><span>Scores, podium et carnet</span></NuxtLink></li>
        <li><NuxtLink to="/maki"><span class="cover maki-cover" aria-hidden="true"><Rouleau lettre="M" /><Rouleau lettre="M" /><Rouleau lettre="M" /></span><b>Mamie Moule Maki</b><span>Le petit bac farfelu, chacun son téléphone</span></NuxtLink></li>
        <li><NuxtLink to="/horde"><img class="cover" src="/covers/horde.jpg" alt=""><b>Horde</b><span>Des figurines en 3D, huit missions à jouer ensemble</span></NuxtLink></li>
      </ul>
    </div>
  </main>
</template>

<script setup lang="ts">
import Rouleau from '@/components/Maki/Rouleau.vue';

useHead({ link: [{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Bagel+Fat+One&display=swap' }] });
</script>

<style scoped>
.shelf { max-width: 860px; margin: 0 auto; }
h1 { font: 400 clamp(38px, 10vw, 60px)/1 "Lilita One", Figtree, sans-serif; margin: 12px 0 24px; }
ul { display: grid; grid-template-columns: 1fr 1fr; gap: 24px 14px; }
@media (min-width: 700px) { ul { gap: 36px 28px; } }
li { min-width: 0; }
a { display: grid; gap: 2px; border-radius: 12px; }
b { line-height: 1.2; margin-top: 8px; font-size: 18px; text-wrap: balance; }
a > span:last-child { font-size: 16px; line-height: 1.3; }
.cover { width: 100%; aspect-ratio: 5 / 3; object-fit: cover; border-radius: 12px; display: grid; place-items: center; text-align: center; box-shadow: 0 1px 2px #1b102240, 0 8px 18px #1b102226; transition: transform .18s; container-type: inline-size; }
a:active .cover { transform: scale(.98); }
@media (hover: hover) { a:hover .cover { transform: translateY(-4px); } }
.blind { background: radial-gradient(circle at 50% 50%, #ffc933 0 34%, #1b1022 34.5% 37%, #ff6b5e 37.5% 52%, #1b1022 52.5% 54%, #ff6b5e 54.5%); color: #1b1022; font: 400 clamp(22px, 6vw, 46px)/.9 "Lilita One", sans-serif; }
.duel { background: radial-gradient(circle at 50% 50%, #17241e 0 45%, #e2b62f 45.6% 49%, #17241e 49.6%); color: #f3e7b8; font: 400 clamp(14px, 3.7vw, 30px)/1.1 "IM Fell English", Georgia, serif; padding: 0 24%; }
.rails { background: repeating-linear-gradient(90deg, #1a2a38 0 5px, transparent 5px 20px) 0 82% / 100% 14px no-repeat, linear-gradient(#bf341d 0 0) 0 77% / 100% 4px no-repeat, linear-gradient(#bf341d 0 0) 0 87% / 100% 4px no-repeat, #b9d5e2; color: #1a2a38; font: 400 clamp(17px, 4.6vw, 36px)/1.05 "Yeseva One", Georgia, serif; padding: 0 8% 14%; }
.maki-cover { grid-template-columns: repeat(3, 1fr); gap: 3%; padding: 0 7%; background: #cbe08f; }
</style>
