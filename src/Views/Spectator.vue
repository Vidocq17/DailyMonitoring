<!-- Copie figée de /stats (onglet Muscu) pour le portfolio : publique, sans lien ni lecture Supabase -->
<script setup lang="ts">
import AppHeader from '@/components/AppHeader.vue'
import SideNav from '@/components/SideNav.vue'
import snapshot from '@/data/spectatorWeights.json'
import WorkoutChartsSessions from './Charts/WorkoutChartsSessions.vue'
</script>

<template>
  <AppHeader no-links />
  <main class="page-enter mx-auto max-w-6xl space-y-4 px-5 pt-4">
    <div class="flex flex-wrap justify-center gap-2">
      <span class="chip">Régime</span>
      <span class="chip chip-on">Muscu</span>
      <span class="chip">Course</span>
      <span class="chip">Historique</span>
    </div>

    <WorkoutChartsSessions :snapshot="snapshot" />
  </main>
  <SideNav no-links />
</template>
