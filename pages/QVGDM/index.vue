<template>
  <main class="qv">
    <div class="wrap">
      <NuxtLink class="back" to="/">Tous les jeux</NuxtLink>
      <img class="logo" src="/covers/millions.jpg" alt="Qui veut gagner des millions">
      <p>Le maître du jeu lit les questions. Chaque candidat répond depuis son téléphone.</p>
      <div class="stack">
        <NuxtLink class="reponse seul" to="/QVGDM/jeu/start"><span>Créer une partie</span></NuxtLink>
        <NuxtLink class="reponse seul" to="/QVGDM/jeu/join"><span>Rejoindre une partie</span></NuxtLink>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
useHead({ title: 'Qui veut gagner des millions' });
</script>

<style>
.logo { width: 100%; border-radius: 12px; }
/* Le losange étiré du plateau télé : un contour (le lien) et un fond (::before) découpés pareil. */
.reponse { --fond: var(--soft); --trait: var(--line); --coupe: polygon(18px 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 18px 100%, 0 50%); position: relative; isolation: isolate; display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 10px 32px; background: var(--trait); clip-path: var(--coupe); font-weight: 700; font-size: 20px; text-align: left; overflow-wrap: anywhere; touch-action: manipulation; }
.reponse::before { content: ""; position: absolute; inset: 2px 3px; z-index: -1; background: var(--fond); clip-path: var(--coupe); }
.reponse b { color: var(--accent); }
.reponse.seul { justify-content: center; text-align: center; }
.qv .reponse:focus-visible { outline: none; --trait: #ffffff; }
.reponse.choisie { --fond: var(--accent); color: var(--on); }
.reponse.juste { --fond: #1f8f4e; --trait: #8df0b3; }
.reponse.fausse { --fond: #b3261e; --trait: #ffb4ab; }
.reponse.choisie b, .reponse.juste b, .reponse.fausse b { color: inherit; }
.reponse:disabled:not(.choisie, .juste, .fausse) { opacity: .5; }
</style>
