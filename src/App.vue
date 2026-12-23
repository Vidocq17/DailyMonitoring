<template>
  <div id="app" class="min-h-screen bg-background pb-8 pl-16 font-sans text-on-background">
    <!-- page publique : elle gère son header et sa navbar, sans session -->
    <RouterView v-if="route.meta.public" />
    <!-- rien avant la résolution de la route, sinon les liens clignotent sur la page publique -->
    <template v-else-if="route.matched.length">
      <AppHeader />
      <!-- Sans session, les RLS renvoient des listes vides qui écraseraient le cache : on ne monte
         les vues que connecté (ou hors ligne, où les fetchs échouent et gardent le cache). -->
      <div v-if="!userPref.unlocked && !offline" class="mx-auto max-w-2xl px-5 pt-4">
        <PasswordField v-if="userPref.ready" />
      </div>
      <div v-else class="page-enter">
        <RouterView />
      </div>
      <SideNav />
    </template>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import PasswordField from './components/PasswordField.vue'
import { useUserPrefStore } from '@/store/userPrefStore'
import AppHeader from './components/AppHeader.vue'
import SideNav from './components/SideNav.vue'

const userPref = useUserPrefStore()
const offline = !navigator.onLine
const route = useRoute()
</script>
