<script setup>
import { ref } from 'vue'
import WorkoutFormSessions from './Add/WorkoutFormSessions.vue'
import Run from './Add/Run.vue'

const selectedTab = ref('sport')
</script>

<template>
  <main class="mx-auto max-w-2xl space-y-6 px-5 pt-4">
    <section class="space-y-1">
      <h2 class="text-3xl font-bold text-on-surface">Nouvelle séance</h2>
      <p class="text-sm text-on-surface-variant opacity-70">
        Enregistre ta musculation ou ta course.
      </p>
    </section>

    <div class="flex gap-1 rounded-xl bg-surface-container-low p-1">
      <button
        v-for="[key, label] in [
          ['sport', 'Musculation'],
          ['run', 'Course'],
        ]"
        :key="key"
        type="button"
        class="flex-1 rounded-lg py-2 text-sm font-bold transition-colors"
        :class="
          selectedTab === key
            ? 'bg-surface-container-lowest text-primary shadow-sm'
            : 'text-on-surface-variant'
        "
        @click="selectedTab = key"
      >
        {{ label }}
      </button>
    </div>

    <WorkoutFormSessions v-if="selectedTab === 'sport'" />
    <Run v-if="selectedTab === 'run'" />
  </main>
</template>
