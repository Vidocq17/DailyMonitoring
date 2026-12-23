<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import History from '@/History.vue'
import DietCharts from './Charts/DietCharts.vue'
import WorkoutChartsPPL from './Charts/WorkoutChartsPPL.vue'
import WorkoutChartsSplit from './Charts/WorkoutChartsSplit.vue'
import WorkoutChartsSessions from './Charts/WorkoutChartsSessions.vue'
import RunCharts from './Charts/RunCharts.vue'

const selectedTab = ref(useRoute().query.tab === 'history' ? 'history' : 'daily')
</script>

<template>
  <main class="mx-auto max-w-6xl space-y-4 px-5 pt-4">
    <div class="flex flex-wrap justify-center gap-2">
      <button
        v-for="[key, label] in [
          ['daily', 'Régime'],
          ['sportSessions', 'Muscu'],
          ['run', 'Course'],
          ['history', 'Historique'],
        ]"
        :key="key"
        type="button"
        class="chip active-scale"
        :class="{ 'chip-on': selectedTab === key }"
        @click="selectedTab = key"
      >
        {{ label }}
      </button>
    </div>

    <DietCharts v-if="selectedTab === 'daily'" />
    <WorkoutChartsPPL v-if="selectedTab === 'sport'" />
    <WorkoutChartsSplit v-if="selectedTab === 'sportSplit'" />
    <WorkoutChartsSessions v-if="selectedTab === 'sportSessions'" />
    <RunCharts v-if="selectedTab === 'run'" />
    <History v-if="selectedTab === 'history'" />
  </main>
</template>
