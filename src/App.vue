<template>
  <div id="app" class="min-h-screen bg-background pb-8 pl-16 font-sans text-on-background">
    <AppHeader />
    <SpeedInsights />
    <!-- Sans session, les RLS renvoient des listes vides qui écraseraient le cache : on ne monte
         les vues que connecté (ou hors ligne, où les fetchs échouent et gardent le cache). -->
    <div v-if="!userPref.unlocked && !offline" class="mx-auto max-w-2xl px-5 pt-4">
      <PasswordField v-if="userPref.ready" />
    </div>
    <RouterView v-else v-slot="slotProps">
      <div
        v-motion
        :initial="{ opacity: 0, x: 50 }"
        :enter="{ opacity: 1, x: 0 }"
        :leave="{ opacity: 0, x: -50 }"
        :transition="{ duration: 0.4 }"
      >
        <component
          v-if="slotProps && slotProps.Component"
          :is="slotProps.Component"
        />
      </div>
    </RouterView>
    <SideNav />
  </div>
</template>

<script setup>
import PasswordField from './components/PasswordField.vue'
import { useUserPrefStore } from '@/store/userPrefStore'
import AppHeader from './components/AppHeader.vue'
import SideNav from './components/SideNav.vue'
import { SpeedInsights } from "@vercel/speed-insights/vue"

const userPref = useUserPrefStore()
const offline = !navigator.onLine

// TODO : REfacto tout le style en tailwindcss - FAIT
// TODO : Darkode - FAIT
// TODO : Notifications - FAIT
// TODO : Passer en Typescript - FAIT
// TODO : Framer motion - FAIT
// TODO : Refaire le darkmodeButton avec le store en parenthèse et corriger les erreurs - FAIT
// TODO : Filtres sur l'historique - FAIT
// TODO : Améliorer le design
// TODO : Barre de progression vers l’objectif de poids => Knob primevue
// TODO : Passer en offline pour les charts
</script>
