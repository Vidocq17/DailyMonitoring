<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { localDate } from '@/utils/date'
import { useDailyStore } from '@/store/useDailyStore'
import { useWorkoutStore } from '@/store/useWorkoutStore'
import { useYazioStore } from '@/store/useYazioStore'
import { KEY_TO_LABEL } from '@/data/sessionsWorkoutData'
import {
  EXERCISE_VISUALS,
  MUSCLE_LABELS_FR,
  exerciseImageUrl,
  type Muscle,
} from '@/data/exerciseVisuals'
import MuscleMap from '@/components/MuscleMap.vue'
import ProgressRing from '@/components/ProgressRing.vue'

const dailyStore = useDailyStore()
const workoutStore = useWorkoutStore()
const yazioStore = useYazioStore()

onMounted(() => {
  dailyStore.fetchDaily()
  workoutStore.fetchWeights()
  yazioStore.fetchYazio()
})

// ---- navigation par jour ----
const todayISO = localDate()
const selectedDate = ref(todayISO)

function shiftDay(delta: number) {
  navigated.value = true
  const d = new Date(selectedDate.value + 'T12:00:00')
  d.setDate(d.getDate() + delta)
  const iso = localDate(d)
  if (iso <= todayISO) selectedDate.value = iso
}

// Tant qu'on n'a pas navigué : aujourd'hui, ou à défaut le dernier jour renseigné
const navigated = ref(false)
watch(
  () => [dailyStore.entries, yazioStore.entries],
  () => {
    if (navigated.value) return
    const days = [
      ...dailyStore.entries.map((e) => e.date_du_jour),
      ...yazioStore.entries.map((e) => e.date),
    ].filter((d) => d <= todayISO)
    selectedDate.value = days.includes(todayISO) ? todayISO : (days.sort().at(-1) ?? todayISO)
  },
  { immediate: true },
)

// ---- objectif de poids (dernière pesée connue) ----
const OBJECTIF = 75
const pesees = computed(() =>
  [...dailyStore.entries]
    .filter((e) => e.poids > 0)
    .sort((a, b) => a.date_du_jour.localeCompare(b.date_du_jour)),
)
const lastWeight = computed(() => pesees.value.at(-1)?.poids ?? null)
const trend = computed(() => {
  const [prev, last] = pesees.value.slice(-2)
  return last ? +(last.poids - prev.poids).toFixed(1) : null
})

const formattedDate = computed(() =>
  new Date(selectedDate.value + 'T12:00:00').toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }),
)

// ---- données du jour : Yazio prioritaire, fallback saisie manuelle ----
const yazioDay = computed(() => yazioStore.byDate[selectedDate.value] ?? null)
const manualDay = computed(
  () => dailyStore.entries.find((e) => e.date_du_jour === selectedDate.value) ?? null,
)

const kcal = computed(() => yazioDay.value?.kcal ?? manualDay.value?.kcal ?? null)
const glucides = computed(() => yazioDay.value?.glucides ?? manualDay.value?.glucides ?? null)
const lipides = computed(() => yazioDay.value?.lipides ?? manualDay.value?.lipides ?? null)
const proteines = computed(() => yazioDay.value?.proteines ?? manualDay.value?.proteines ?? null)
const eauL = computed(() => {
  if (yazioDay.value?.eau_ml != null) return Math.round(yazioDay.value.eau_ml / 100) / 10
  return manualDay.value?.eau ?? null
})
const pas = computed(() => yazioDay.value?.pas ?? manualDay.value?.pas ?? null)
const poids = computed(() => yazioDay.value?.poids ?? manualDay.value?.poids ?? null)
const jeune = computed(() => yazioDay.value?.jeune_heures ?? null)

// les classes restent écrites en entier pour que Tailwind les détecte
const rings = computed(() => [
  {
    title: 'Calories',
    icon: 'local_fire_department',
    iconClass: 'text-tertiary',
    ringClass: 'stroke-tertiary',
    value: kcal.value,
    shown: kcal.value != null ? Math.round(kcal.value) : null,
    target: 2000,
    unit: ' kcal',
  },
  {
    title: 'Hydratation',
    icon: 'water_drop',
    iconClass: 'text-water',
    ringClass: 'stroke-water',
    value: eauL.value,
    shown: eauL.value,
    target: 2.5,
    unit: ' L',
  },
  {
    title: 'Pas',
    icon: 'directions_walk',
    iconClass: 'text-secondary',
    ringClass: 'stroke-secondary',
    value: pas.value,
    shown: pas.value,
    target: 10000,
    unit: '',
  },
])

const stats = computed(() => [
  { title: 'Poids', icon: 'monitor_weight', value: poids.value, unit: 'kg' },
  { title: 'Jeûne', icon: 'timer', value: jeune.value, unit: 'h' },
])

const macros = computed(() => [
  { label: 'Glucides', value: glucides.value },
  { label: 'Lipides', value: lipides.value },
  { label: 'Protéines', value: proteines.value },
])

// ---- entraînement du jour ----
interface DayExercise {
  key: string
  label: string
  maxWeight: number
  sets: number
  visual: (typeof EXERCISE_VISUALS)[string] | null
}

const dayExercises = computed<DayExercise[]>(() => {
  const entries = workoutStore.entries.filter(
    (e) => localDate(new Date(e.created_at)) === selectedDate.value,
  )
  const byKey = new Map<string, { weights: number[] }>()
  for (const e of entries) {
    const agg = byKey.get(e.exercise_name) ?? { weights: [] }
    agg.weights.push(Number(e.weight))
    byKey.set(e.exercise_name, agg)
  }
  return [...byKey.entries()].map(([key, agg]) => ({
    key,
    label: KEY_TO_LABEL[key] ?? key,
    maxWeight: Math.max(...agg.weights),
    sets: agg.weights.length,
    visual: EXERCISE_VISUALS[key] ?? null,
  }))
})

const dayMuscles = computed(() => {
  const primary = new Set<Muscle>()
  const secondary = new Set<Muscle>()
  for (const ex of dayExercises.value) {
    if (!ex.visual) continue
    ex.visual.primary.forEach((m) => primary.add(m))
    ex.visual.secondary.forEach((m) => secondary.add(m))
  }
  for (const m of primary) secondary.delete(m)
  return { primary: [...primary], secondary: [...secondary] }
})

function muscleChips(ex: DayExercise): { label: string; primary: boolean }[] {
  if (!ex.visual) return []
  return [
    ...ex.visual.primary.map((m) => ({ label: MUSCLE_LABELS_FR[m], primary: true })),
    ...ex.visual.secondary.map((m) => ({ label: MUSCLE_LABELS_FR[m], primary: false })),
  ]
}
</script>

<template>
  <main class="mx-auto max-w-2xl space-y-6 px-5 pt-4">
    <!-- Titre + navigation jour -->
    <section class="space-y-1">
      <h2 class="text-3xl font-bold text-on-surface">Accueil</h2>
      <div class="flex items-center justify-between">
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant active-scale"
          @click="shiftDay(-1)"
        >
          <span class="material-symbols-outlined text-[20px]">chevron_left</span>
        </button>
        <p class="text-sm font-semibold uppercase tracking-wide text-on-surface-variant">
          {{ formattedDate }}
        </p>
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant active-scale disabled:opacity-30"
          :disabled="selectedDate >= todayISO"
          @click="shiftDay(1)"
        >
          <span class="material-symbols-outlined text-[20px]">chevron_right</span>
        </button>
      </div>
      <p class="text-center text-[11px] text-on-surface-variant">
        Source : {{ yazioDay ? 'Yazio (synchronisé)' : 'saisie manuelle' }}
      </p>
    </section>

    <!-- Objectif de poids -->
    <section
      v-if="lastWeight !== null"
      class="flex items-center gap-5 rounded-3xl bg-surface-container-lowest p-5 ambient-shadow"
    >
      <ProgressRing :value="OBJECTIF" :max="lastWeight" :size="128" :stroke-width="12">
        <template #default="{ pct }">
          <span class="font-display text-4xl font-bold text-on-surface">{{ lastWeight }}</span>
          <span class="text-xs font-semibold text-on-surface-variant">kg · {{ pct }}%</span>
        </template>
      </ProgressRing>
      <div class="space-y-1 text-sm">
        <p class="font-display text-xl font-bold text-on-surface">Objectif {{ OBJECTIF }} kg</p>
        <p class="text-on-surface-variant">
          Reste {{ Math.max(0, +(lastWeight - OBJECTIF).toFixed(1)) }} kg
        </p>
        <p
          v-if="trend !== null"
          class="font-semibold"
          :class="trend <= 0 ? 'text-secondary' : 'text-error'"
        >
          {{ trend > 0 ? '+' : '' }}{{ trend }} kg depuis la pesée précédente
        </p>
      </div>
    </section>

    <!-- Cartes journée -->
    <div class="grid grid-cols-2 gap-4">
      <div
        v-for="s in stats"
        :key="s.title"
        class="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-5 ambient-shadow"
      >
        <div class="flex items-start justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">{{
            s.title
          }}</span>
          <span class="material-symbols-outlined text-primary">{{ s.icon }}</span>
        </div>
        <span class="font-display text-4xl font-bold text-on-surface"
          >{{ s.value ?? '--' }}
          <span class="text-sm font-semibold text-on-surface-variant">{{ s.unit }}</span></span
        >
      </div>

      <div
        v-for="r in rings"
        :key="r.title"
        class="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-5 ambient-shadow"
      >
        <div class="flex items-start justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">{{
            r.title
          }}</span>
          <span class="material-symbols-outlined" :class="r.iconClass">{{ r.icon }}</span>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <ProgressRing
            :value="r.value ?? 0"
            :max="r.target"
            :size="56"
            :stroke-width="7"
            :progress-class="r.ringClass"
          >
            <template #default="{ pct, isOverflow }">
              <span
                class="text-[10px] font-bold"
                :class="isOverflow ? 'text-tertiary' : 'text-on-surface'"
                >{{ pct }}%</span
              >
            </template>
          </ProgressRing>
          <div class="flex flex-col">
            <span class="font-display text-3xl font-bold text-on-surface">{{
              r.shown ?? '--'
            }}</span>
            <span class="text-[11px] text-on-surface-variant">/ {{ r.target }}{{ r.unit }}</span>
          </div>
        </div>
      </div>

      <!-- Macros -->
      <div class="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-5 ambient-shadow">
        <span class="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant"
          >Macros (g)</span
        >
        <div class="flex flex-col gap-1 text-sm font-semibold text-on-surface">
          <div v-for="{ label, value } in macros" :key="label" class="flex justify-between">
            <span class="text-on-surface-variant">{{ label }}</span
            ><span>{{ value != null ? Math.round(value) : '--' }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Cardio / abdos du jour (saisie manuelle) -->
    <div v-if="manualDay" class="flex flex-wrap gap-2">
      <span v-if="manualDay.cardio" class="chip">
        Cardio · {{ manualDay.typeof_cardio }} {{ manualDay.km }} km
      </span>
      <span v-if="manualDay.abdos" class="chip">Abdos faits</span>
    </div>

    <!-- Entraînement du jour -->
    <section class="space-y-4">
      <h3 class="text-lg font-bold text-on-surface">
        Entraînement
        <span
          v-if="manualDay?.seance"
          class="ml-2 rounded-full bg-primary-fixed/50 px-3 py-0.5 text-xs font-bold text-primary"
          >{{ manualDay.seance }}</span
        >
      </h3>

      <p
        v-if="!dayExercises.length"
        class="rounded-xl bg-surface-container-lowest p-5 text-sm text-on-surface-variant ambient-shadow"
      >
        Aucun exercice enregistré ce jour-là.
      </p>

      <template v-else>
        <!-- Zones travaillées -->
        <div class="rounded-xl bg-surface-container-lowest p-5 ambient-shadow">
          <div class="mb-2 flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant"
              >Zones travaillées</span
            >
            <div class="flex items-center gap-3 text-[10px] font-semibold text-on-surface-variant">
              <span class="flex items-center gap-1"
                ><span class="h-2.5 w-2.5 rounded-full bg-[#ef4444]"></span>Principal</span
              >
              <span class="flex items-center gap-1"
                ><span class="h-2.5 w-2.5 rounded-full bg-[#f97316]"></span>Secondaire</span
              >
            </div>
          </div>
          <MuscleMap :primary="dayMuscles.primary" :secondary="dayMuscles.secondary" />
        </div>

        <!-- Exercices -->
        <div
          v-for="ex in dayExercises"
          :key="ex.key"
          class="flex gap-4 rounded-xl bg-surface-container-lowest p-4 ambient-shadow"
        >
          <img
            v-if="ex.visual"
            :src="exerciseImageUrl(ex.visual.images[0])"
            :alt="ex.label"
            loading="lazy"
            class="h-20 w-28 flex-shrink-0 rounded-lg object-cover"
          />
          <div
            v-else
            class="flex h-20 w-28 flex-shrink-0 items-center justify-center rounded-lg bg-surface-container-low"
          >
            <span class="material-symbols-outlined text-on-surface-variant">fitness_center</span>
          </div>
          <div class="flex min-w-0 flex-col gap-1">
            <span class="truncate text-sm font-bold text-on-surface">{{ ex.label }}</span>
            <span class="text-xs text-on-surface-variant"
              >{{ ex.maxWeight }} kg · {{ ex.sets }} entrée{{ ex.sets > 1 ? 's' : '' }}</span
            >
            <div class="mt-1 flex flex-wrap gap-1">
              <span
                v-for="chip in muscleChips(ex)"
                :key="chip.label"
                class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                :class="
                  chip.primary
                    ? 'bg-[#ef4444]/20 text-on-surface'
                    : 'bg-[#f97316]/15 text-on-surface-variant'
                "
              >
                {{ chip.label }}
              </span>
            </div>
          </div>
        </div>
      </template>
    </section>
  </main>
</template>
