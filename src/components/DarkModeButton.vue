<script setup lang="ts">
import { computed, nextTick, watch } from 'vue'
import { useUserPrefStore } from '../store/userPrefStore'

const userPref = useUserPrefStore()

const isDark = computed({
  get: () => userPref.darkmode,
  set: (val: boolean) => {
    userPref.darkmode = val
  },
})

const applyTheme = (dark: boolean) => {
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
}

const toggle = () => {
  const next = !isDark.value
  const run = () => {
    isDark.value = next
    applyTheme(next)
    return nextTick()
  }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) run()
  else document.startViewTransition(run)
}

watch(
  isDark,
  (val: boolean) => {
    applyTheme(val)
  },
  { immediate: true },
)
</script>

<template>
  <button
    type="button"
    :aria-label="isDark ? 'Passer en clair' : 'Passer en sombre'"
    @click="toggle"
  >
    <span class="material-symbols-outlined">{{ isDark ? 'light_mode' : 'dark_mode' }}</span>
  </button>
</template>
