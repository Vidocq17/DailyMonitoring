<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useWorkoutStore } from '@/store/useWorkoutStore'
import { useToast } from 'vue-toastification'
import { useUserPrefStore } from '@/store/userPrefStore'
import PasswordField from '@/components/PasswordField.vue'
import {
  SESSIONS,
  EXERCISES_BY_SESSION,
  SESSION_LABEL_TO_KEY,
  exerciseKey,
} from '@/data/sessionsWorkoutData'

const store = useWorkoutStore()
const toast = useToast()
const hasSubmitted = ref(false)
const isSubmitting = ref(false)

const userPref = useUserPrefStore()

const session = ref('')
const rows = ref([{ exercise_name: '', weight: '' }])

const defaultLabels = computed(() => EXERCISES_BY_SESSION[session.value]?.map((e) => e.label) ?? [])
const suggestions = Object.keys(SESSION_LABEL_TO_KEY).sort()
const isModified = computed(() => session.value in userPref.programs)

const newRow = (label) => ({ exercise_name: label, weight: '', editing: label === '' })

const loadRows = () => {
  const labels = userPref.programs[session.value] ?? defaultLabels.value
  rows.value = labels.map(newRow)
}
watch(session, loadRows)

// Toute modification de la liste est retenue pour la prochaine séance
const saveProgram = () => {
  const labels = rows.value.map((r) => r.exercise_name.trim()).filter(Boolean)
  userPref.programs = { ...userPref.programs, [session.value]: labels }
}

const restoreProgram = () => {
  const { [session.value]: _removed, ...rest } = userPref.programs
  userPref.programs = rest
  loadRows()
}

const rename = (row) => {
  row.exercise_name = row.exercise_name.trim()
  if (!row.exercise_name) return
  row.editing = false
  row.weight = ''
  saveProgram()
}

const filledRows = computed(() =>
  rows.value.filter((r) => r.exercise_name !== '' && r.weight !== ''),
)

const isFormValid = computed(() => {
  return session.value !== '' && userPref.unlocked && filledRows.value.length > 0
})

const lastWeight = (label) => store.getExerciseWeights(exerciseKey(label)).at(-1)?.weight ?? null

// +/- part de la dernière charge connue
const bump = (row, delta) => {
  const base = row.weight === '' ? lastWeight(row.exercise_name) : Number(row.weight)
  row.weight = base === null ? Math.max(0, delta) : Math.max(0, base + delta)
}

onMounted(() => store.fetchWeights())

const addRow = () => {
  rows.value.push(newRow(''))
}

const removeRow = (index) => {
  rows.value.splice(index, 1)
  if (rows.value.length === 0) addRow()
  saveProgram()
}

const resetForm = () => {
  session.value = ''
  rows.value = [{ exercise_name: '', weight: '' }]
  hasSubmitted.value = false
}

const saveWeights = async () => {
  hasSubmitted.value = true
  if (!isFormValid.value) {
    toast.error('Veuillez remplir tous les champs et saisir le mot de passe.')
    return
  }

  isSubmitting.value = true
  try {
    for (const row of filledRows.value) {
      const key = exerciseKey(row.exercise_name)
      await store.addWeight(key, parseFloat(row.weight))
    }
    toast.success('Séance enregistrée ✅')
    resetForm()
  } catch (err) {
    console.error(err)
    toast.error(err?.message || "Une erreur est survenue lors de l'enregistrement.")
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="mx-auto max-w-2xl space-y-6 px-1">
    <PasswordField :show-error="hasSubmitted && !userPref.unlocked" />

    <!-- Séance -->
    <section class="space-y-3">
      <h3 class="px-1 text-xs font-bold uppercase tracking-widest text-on-surface-variant">
        Séance
      </h3>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="s in SESSIONS"
          :key="s"
          type="button"
          @click="session = s"
          class="chip transition-colors active-scale"
          :class="{ 'chip-on': session === s }"
        >
          {{ s }}
        </button>
      </div>
      <p v-if="hasSubmitted && session === ''" class="text-xs text-error">Sélectionne une séance</p>
    </section>

    <!-- Exercices (poids uniquement : la base ne stocke pas séries/reps) -->
    <section v-if="session" class="space-y-3">
      <p class="px-1 text-sm text-on-surface-variant">
        Seules les lignes remplies sont enregistrées.
      </p>
      <div
        v-for="(row, i) in rows"
        :key="i"
        class="space-y-2 rounded-xl border bg-surface-container-lowest p-4 ambient-shadow"
        :class="row.weight === '' ? 'border-transparent' : 'border-primary'"
      >
        <div class="flex items-center gap-2">
          <input
            v-if="row.editing"
            v-model="row.exercise_name"
            list="exercices"
            placeholder="Nom de l'exercice"
            aria-label="Nom de l'exercice"
            class="field font-semibold"
            enterkeyhint="done"
            @change="rename(row)"
          />
          <template v-else>
            <span class="flex-1 font-semibold text-on-surface">{{ row.exercise_name }}</span>
            <button
              type="button"
              aria-label="Changer d'exercice"
              class="flex h-10 w-10 shrink-0 items-center justify-center text-outline hover:text-primary"
              @click="row.editing = true"
            >
              <span class="material-symbols-outlined">swap_horiz</span>
            </button>
          </template>
          <button
            v-if="rows.length > 1"
            type="button"
            aria-label="Retirer l'exercice"
            class="flex h-10 w-10 shrink-0 items-center justify-center text-outline hover:text-error"
            @click="removeRow(i)"
          >
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="flex items-center gap-2">
          <button type="button" class="chip h-11 w-14 active-scale" @click="bump(row, -2.5)">
            −2,5
          </button>
          <input
            v-model="row.weight"
            type="number"
            inputmode="decimal"
            step="any"
            min="0"
            :placeholder="lastWeight(row.exercise_name) ?? '0'"
            :aria-label="`Poids en kg, ${row.exercise_name}`"
            class="field min-w-0 flex-1 text-center font-display !text-3xl font-bold"
            @focus="$event.target.select()"
          />
          <button type="button" class="chip h-11 w-14 active-scale" @click="bump(row, 2.5)">
            +2,5
          </button>
        </div>

        <button
          v-if="row.weight === '' && lastWeight(row.exercise_name) !== null"
          type="button"
          class="min-h-9 w-full text-xs font-bold text-primary"
          @click="row.weight = lastWeight(row.exercise_name)"
        >
          Comme la dernière fois : {{ lastWeight(row.exercise_name) }} kg
        </button>
      </div>

      <datalist id="exercices">
        <option v-for="ex in suggestions" :key="ex" :value="ex" />
      </datalist>

      <button
        v-if="isModified"
        type="button"
        class="min-h-10 w-full text-sm font-semibold text-on-surface-variant underline"
        @click="restoreProgram"
      >
        Revenir au programme d'origine
      </button>

      <button
        type="button"
        @click="addRow"
        class="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-outline-variant py-4 text-on-surface-variant transition-colors active-scale hover:bg-surface-container-low"
      >
        <span class="material-symbols-outlined">add_circle</span>
        <span class="text-sm font-bold">Ajouter un exercice</span>
      </button>
    </section>

    <button
      type="button"
      :disabled="isSubmitting"
      @click="saveWeights"
      class="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 font-bold text-on-primary shadow-lg shadow-primary/20 transition-all active-scale hover:opacity-90 disabled:opacity-60"
    >
      {{ isSubmitting ? 'Enregistrement...' : 'Enregistrer la séance' }}
    </button>
  </main>
</template>
