import { defineNuxtConfig } from "nuxt/config";
// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss'],
  css: ['~/assets/css/tailwind.css', '~/assets/css/app.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      title: 'On joue à quoi ?',
      viewport: 'width=device-width,initial-scale=1,viewport-fit=cover',
      link: [
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=EB+Garamond:wght@500;600&family=Figtree:wght@500;700&family=IM+Fell+English&family=Lilita+One&family=Yeseva+One&display=swap' },
      ],
    },
  },
  // adresse courte à taper avec la télécommande
  routeRules: { '/tv': { redirect: '/blindtest/tv.html' } },
  nitro: {
     experimental: {
         websocket: true
       },
     }
})
