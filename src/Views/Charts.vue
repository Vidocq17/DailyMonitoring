<script setup lang="ts">
import { shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import History from '@/History.vue'
import DietCharts from './Charts/DietCharts.vue'
import WorkoutChartsSessions from './Charts/WorkoutChartsSessions.vue'
import RunCharts from './Charts/RunCharts.vue'

const tabs = [
  { key: 'daily', label: 'Régime', view: DietCharts },
  { key: 'sport', label: 'Muscu', view: WorkoutChartsSessions },
  { key: 'run', label: 'Course', view: RunCharts },
  { key: 'history', label: 'Historique', view: History },
]

const selected = shallowRef(tabs[useRoute().query.tab === 'history' ? 3 : 0])
</script>

<template>
  <main class="mx-auto max-w-6xl space-y-4 px-5 pt-4">
    <div class="flex flex-wrap justify-center gap-2">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        class="chip active-scale"
        :class="{ 'chip-on': selected.key === tab.key }"
        @click="selected = tab"
      >
        {{ tab.label }}
      </button>
    </div>

    <component :is="selected.view" :key="selected.key" />
  </main>
</template>
