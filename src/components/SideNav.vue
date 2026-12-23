<script setup lang="ts">
import { useRoute } from 'vue-router'

const items = [
  { to: '/', icon: 'home', label: 'Accueil' },
  { to: '/workout', icon: 'fitness_center', label: 'Séance' },
  { to: '/add', icon: 'edit_note', label: 'Journal' },
  { to: '/stats', icon: 'monitoring', label: 'Progrès' },
]

const route = useRoute()
</script>

<template>
  <nav
    aria-label="Navigation principale"
    class="fixed inset-y-0 left-0 z-50 flex w-16 flex-col items-center justify-evenly"
  >
    <router-link
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      :aria-label="item.label"
      class="item ambient-shadow relative flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-lowest text-on-surface-variant"
      exact-active-class="!bg-plate !text-iron"
    >
      <span class="material-symbols-outlined" :class="{ filled: route.path === item.to }">{{
        item.icon
      }}</span>
      <span
        aria-hidden="true"
        class="title pointer-events-none absolute left-full ml-4 whitespace-nowrap rounded-lg bg-iron px-3 py-1.5 font-display text-lg font-bold text-plate shadow-lg"
        >{{ item.label }}</span
      >
    </router-link>
  </nav>
</template>

<style scoped>
.item {
  transition:
    transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    background-color 0.2s ease,
    color 0.2s ease;
}
.item:active {
  transform: scale(0.94);
}
.title {
  opacity: 0;
  transform: translateX(-0.5rem);
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}
.item:focus-visible .title {
  opacity: 1;
  transform: none;
}
/* pas de survol au doigt : sinon l'étiquette resterait affichée après un tap */
@media (hover: hover) {
  .item:hover {
    transform: scale(1.18);
    color: var(--color-primary);
  }
  .item.router-link-exact-active:hover {
    color: var(--color-iron);
  }
  .item:hover .title {
    opacity: 1;
    transform: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .item,
  .title {
    transition: none;
  }
  .title {
    transform: none;
  }
}
</style>
