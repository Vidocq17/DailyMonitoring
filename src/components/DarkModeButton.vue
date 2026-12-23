<script setup lang="ts">
import { nextTick, watch } from 'vue'
import { useUserPrefStore } from '@/store/userPrefStore'

const userPref = useUserPrefStore()

watch(
  () => userPref.darkmode,
  (dark) => document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light'),
  { immediate: true },
)

const toggle = () => {
  const run = () => {
    userPref.darkmode = !userPref.darkmode
    return nextTick() // le watch a appliqué le thème quand la transition capture l'écran
  }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) run()
  else document.startViewTransition(run)
}
</script>

<template>
  <button
    type="button"
    :aria-label="userPref.darkmode ? 'Passer en clair' : 'Passer en sombre'"
    @click="toggle"
  >
    <span class="material-symbols-outlined">{{
      userPref.darkmode ? 'light_mode' : 'dark_mode'
    }}</span>
  </button>
</template>
