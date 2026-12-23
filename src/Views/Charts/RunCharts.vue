<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useWorkoutStore } from '@/store/useWorkoutStore'
import { shortDate } from '@/utils/date'
import { Line } from 'vue-chartjs'

const store = useWorkoutStore()

type Run = (typeof store.runs)[number]
const round2 = (n: number) => Math.round(n * 100) / 100

const modes = {
  distance: {
    button: 'Distance',
    label: 'Distance (km)',
    value: (r: Run) => (r.distance_km ? round2(r.distance_km) : null),
  },
  duration: {
    button: 'Durée',
    label: 'Durée (min)',
    value: (r: Run) => Math.round(r.duration_sec / 6) / 10,
  },
  pace: {
    button: 'Allure',
    label: 'Allure (min/km)',
    value: (r: Run) => (r.distance_km > 0 ? round2(r.duration_sec / r.distance_km / 60) : null),
  },
}
const mode = ref<keyof typeof modes>('distance')

const chartData = computed(() => ({
  labels: store.runs.map((r) => shortDate(r.created_at)),
  datasets: [
    {
      label: modes[mode.value].label,
      data: store.runs.map(modes[mode.value].value),
      borderColor: 'rgb(54, 162, 235)',
      backgroundColor: 'rgba(54, 162, 235, 0.2)',
      tension: 0.25,
      spanGaps: true,
    },
  ],
}))

const chartOptions = { responsive: true, maintainAspectRatio: false }

onMounted(() => store.fetchRuns())
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
      <div>
        <h2 class="text-3xl font-bold">Progression – Courses</h2>
        <p class="text-sm text-on-surface-variant">
          Durée et allure (calculée via durée / distance).
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          v-for="(m, key) in modes"
          :key="key"
          type="button"
          class="chip active-scale"
          :class="{ 'chip-on': mode === key }"
          @click="mode = key"
        >
          {{ m.button }}
        </button>
      </div>
    </div>

    <div class="rounded-xl bg-surface-container-lowest p-4 ambient-shadow">
      <div v-if="store.runs.length" class="h-72">
        <Line :data="chartData" :options="chartOptions" />
      </div>

      <div v-else class="h-72 flex items-center justify-center text-sm text-on-surface-variant">
        Aucune course enregistrée pour le moment.
      </div>

      <p v-if="mode === 'pace'" class="text-xs text-on-surface-variant mt-3">
        Astuce : l’allure est calculée automatiquement via durée / distance.
      </p>
    </div>
  </div>
</template>
