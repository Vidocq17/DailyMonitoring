<script setup>
import { onMounted, ref, computed } from 'vue'
import { useWorkoutStore, weightsFor, bestOf } from '@/store/useWorkoutStore'
import { useUserPrefStore } from '@/store/userPrefStore'
import { shortDate } from '@/utils/date'
import { Line } from 'vue-chartjs'
import { SESSIONS, EXERCISES_BY_SESSION, exerciseKey } from '@/data/sessionsWorkoutData'

// snapshot : données figées (page portfolio), sans appel à Supabase
const props = defineProps({ snapshot: Array })
const store = useWorkoutStore()
const entries = computed(() => props.snapshot ?? store.entries)
const userPref = useUserPrefStore()
const selectedGroup = ref('PUSH')

const SESSION_COLORS = {
  PUSH: '239, 68, 68',
  PULL: '100, 116, 139',
  LEGS: '100, 200, 100',
  UPPER: '255, 150, 0',
  LOWER: '168, 85, 247',
}

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true, ticks: { stepSize: 10 } } },
}

const filteredCharts = computed(() => {
  const custom = (userPref.programs[selectedGroup.value] ?? []).map((label) => ({
    label,
    key: exerciseKey(label),
  }))
  const exercises = [...EXERCISES_BY_SESSION[selectedGroup.value], ...custom].filter(
    (ex, i, all) => all.findIndex((other) => other.key === ex.key) === i,
  )
  const rgb = SESSION_COLORS[selectedGroup.value] ?? '100, 100, 100'

  return exercises.map(({ key, label }) => {
    const history = weightsFor(entries.value, key)

    return {
      key,
      label,
      data: {
        labels: history.map((e) => shortDate(e.created_at)),
        datasets: [
          {
            label,
            data: history.map((e) => e.weight),
            borderColor: `rgb(${rgb})`,
            backgroundColor: `rgba(${rgb}, 0.2)`,
            tension: 0.25,
          },
        ],
      },
    }
  })
})

onMounted(() => {
  if (!props.snapshot) store.fetchWeights()
})
</script>

<template>
  <div class="space-y-4">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
      <div>
        <h2 class="text-3xl font-bold">Progression des exercices (Séances)</h2>
        <p class="text-sm text-on-surface-variant">
          Visualise l'évolution de tes charges pour ce programme.
        </p>
      </div>

      <!-- Onglets séance -->
      <div class="flex flex-wrap gap-2 justify-center md:justify-end">
        <button
          v-for="tab in SESSIONS"
          :key="tab"
          type="button"
          @click="selectedGroup = tab"
          class="chip active-scale cursor-pointer"
          :class="{ 'chip-on': selectedGroup === tab }"
        >
          {{ tab }}
        </button>
      </div>
    </div>

    <!-- Grille des charts -->
    <div class="charts-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="chart in filteredCharts"
        :key="chart.key"
        class="rounded-xl bg-surface-container-lowest p-4 ambient-shadow flex flex-col gap-2"
      >
        <h3 class="text-sm font-semibold mb-2 text-on-surface">
          {{ chart.label }}
        </h3>

        <div class="h-40">
          <Line :data="chart.data" :options="options" />
        </div>

        <div class="mt-4 text-center text-sm">
          <strong>Meilleure performance :</strong>
          <span v-if="bestOf(entries, chart.key) !== null">
            {{ bestOf(entries, chart.key) }} kg
          </span>
          <span v-else class="text-on-surface-variant">Aucune donnée</span>
        </div>
      </div>
    </div>
  </div>
</template>
