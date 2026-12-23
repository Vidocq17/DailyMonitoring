<script setup>
import { computed, onMounted, ref } from 'vue'
import { useDailyStore } from '@/store/useDailyStore'
import { shortDate } from '@/utils/date'
import { Line } from 'vue-chartjs'

const store = useDailyStore()
const isLoading = ref(true)

const chartConfig = [
  { key: 'poids', label: 'Poids (kg)', rgb: '255, 99, 132', min: 86, max: 91 },
  { key: 'kcal', label: 'Kcal', rgb: '75, 192, 192', min: 1500, max: 2600 },
  { key: 'glucides', label: 'Glucides (g)', rgb: '255, 159, 64', min: 100, max: 300 },
  { key: 'proteines', label: 'Protéines (g)', rgb: '153, 102, 255', min: 100, max: 200 },
  { key: 'lipides', label: 'Lipides (g)', rgb: '54, 162, 235', min: 40, max: 160 },
  { key: 'eau', label: 'Eau (L)', rgb: '0, 200, 83', min: 1, max: 4 },
  { key: 'pas', label: 'Pas', rgb: '255, 205, 86', min: 3000, max: 21000 },
]

const charts = computed(() => {
  const entries = [...store.entries].sort((a, b) => a.date_du_jour.localeCompare(b.date_du_jour))
  const labels = entries.map((e) => shortDate(e.date_du_jour))

  return chartConfig.map(({ key, label, rgb, min, max }) => ({
    key,
    label,
    data: {
      labels,
      datasets: [
        {
          label,
          data: entries.map((e) => Number(e[key] ?? 0)),
          borderColor: `rgb(${rgb})`,
          backgroundColor: `rgba(${rgb}, 0.2)`,
          tension: 0.25,
          pointRadius: 3,
          pointHoverRadius: 5,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { maxRotation: 45, minRotation: 0 } },
        y: { suggestedMin: min, suggestedMax: max },
      },
    },
  }))
})

onMounted(async () => {
  await store.fetchDaily()
  isLoading.value = false
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-6">
      <div>
        <h2 class="text-3xl font-bold text-center md:text-left">Évolution quotidienne</h2>
        <p class="text-sm text-on-surface-variant text-center md:text-left">
          Visualise la progression de ton poids, de tes calories et de tes macros jour après jour.
        </p>
      </div>

      <div class="flex flex-wrap gap-2 justify-center md:justify-end w-full">
        <button type="button" class="chip">Derniers {{ store.entries.length }} jours</button>
      </div>
    </div>

    <!-- État loading -->
    <div v-if="isLoading" class="text-center py-10 text-sm text-on-surface-variant">
      Chargement des données…
    </div>

    <!-- État vide -->
    <div
      v-else-if="!store.entries.length"
      class="text-center py-10 text-sm text-on-surface-variant"
    >
      Aucune donnée disponible pour le moment. Ajoute une première entrée quotidienne pour voir tes
      graphiques ici.
    </div>

    <!-- Grille des charts -->
    <div v-else class="charts-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="chart in charts"
        :key="chart.key"
        class="rounded-xl bg-surface-container-lowest p-4 ambient-shadow flex flex-col gap-2"
      >
        <div class="flex items-center justify-between mb-1">
          <h3 class="text-sm font-semibold">{{ chart.label }}</h3>
        </div>

        <Line :data="chart.data" :options="chart.options" />
      </div>
    </div>
  </div>
</template>
