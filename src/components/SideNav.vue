<script setup lang="ts">
import { useRoute } from 'vue-router'

const items = [
  { to: '/', icon: 'home', label: 'Accueil' },
  { to: '/workout', icon: 'fitness_center', label: 'Séance' },
  { to: '/add', icon: 'edit_note', label: 'Journal' },
  { to: '/stats', icon: 'monitoring', label: 'Progrès' },
]

// noLinks : sans aucun lien, « Progrès » affiché actif (page portfolio)
const props = defineProps<{ noLinks?: boolean }>()
const route = useRoute()
const activeClass = '!bg-plate !text-iron'
const isActive = (to: string) => (props.noLinks ? to === '/stats' : route.path === to)
</script>

<template>
  <nav
    aria-label="Navigation principale"
    class="fixed inset-y-0 left-3 z-50 flex w-16 flex-col items-center justify-evenly"
  >
    <component
      :is="noLinks ? 'span' : 'router-link'"
      v-for="item in items"
      :key="item.to"
      v-bind="noLinks ? {} : { to: item.to, exactActiveClass: activeClass }"
      :aria-label="item.label"
      class="item ambient-shadow relative flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-lowest text-on-surface-variant"
      :class="
        noLinks && (isActive(item.to) ? ['router-link-exact-active', activeClass] : 'off')
      "
      :aria-disabled="(noLinks && !isActive(item.to)) || undefined"
    >
      <span class="material-symbols-outlined" :class="{ filled: isActive(item.to) }">{{
        item.icon
      }}</span>
      <span
        aria-hidden="true"
        class="title pointer-events-none absolute left-full ml-4 whitespace-nowrap rounded-lg bg-iron px-3 py-1.5 font-display text-lg font-bold text-plate shadow-lg"
        >{{ item.label }}</span
      >
    </component>
  </nav>
</template>

<style scoped>
.item {
  transition:
    transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    background-color 0.2s ease,
    color 0.2s ease;
}
.item:not(.off):active {
  transform: scale(0.94);
}
.off {
  opacity: 0.4;
  cursor: not-allowed;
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
  .item:not(.off):hover {
    transform: scale(1.18);
    color: var(--color-primary);
  }
  .item.router-link-exact-active:hover {
    color: var(--color-iron);
  }
  .item:not(.off):hover .title {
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
