<script setup lang="ts">
import { ref, computed } from 'vue'
import { useWorkoutStore } from '@/store/useWorkoutStore'
import { useToast } from 'vue-toastification'
import { useUserPrefStore } from '@/store/userPrefStore'
import PasswordField from '@/components/PasswordField.vue'
import { localDateTime } from '@/utils/date'

const store = useWorkoutStore()
const toast = useToast()

const userPref = useUserPrefStore()
const hasSubmitted = ref(false)

const emptyForm = () => ({
  run_at: localDateTime(),
  duration: '',
  distance_km: '',
  comment: '',
})
const form = ref(emptyForm())

// Clavier numérique sans « : » : 4530 devient 45:30, 10215 devient 1:02:15
function onDurationInput() {
  const digits = form.value.duration.replace(/\D/g, '').slice(0, 6)
  form.value.duration = digits.replace(/\B(?=(\d{2})+$)/g, ':')
}

// « 45 » = 45 minutes, puis mm:ss ou h:mm:ss
function parseDurationToSeconds(input: string): number | null {
  const parts = input.split(':').map(Number)
  if (parts.length === 1) parts.push(0)
  const [s, m, h = 0] = parts.reverse()
  return parts.length > 3 || m >= 60 || s >= 60 ? null : h * 3600 + m * 60 + s
}

const isFormValid = computed(
  () =>
    userPref.unlocked && form.value.run_at !== '' && !!parseDurationToSeconds(form.value.duration),
)

const resetForm = () => {
  form.value = emptyForm()
  hasSubmitted.value = false
}

const saveRun = async () => {
  hasSubmitted.value = true
  if (!isFormValid.value) {
    toast.error('Remplis au minimum la date + durée et le mot de passe.')
    return
  }

  const duration_sec = parseDurationToSeconds(form.value.duration)!

  const distance = form.value.distance_km === '' ? null : Number(form.value.distance_km)
  if (distance !== null && (Number.isNaN(distance) || distance < 0)) {
    toast.error('Distance invalide.')
    return
  }

  try {
    await store.addRun({
      run_at: new Date(form.value.run_at).toISOString(),
      duration_sec,
      distance_km: distance,
      comment: form.value.comment,
    })
    toast.success('Course enregistrée ✅')
    resetForm()
  } catch (e) {
    console.error(e)
    toast.error(e instanceof Error ? e.message : "Erreur lors de l'enregistrement.")
  }
}
</script>

<template>
  <main class="mx-auto max-w-2xl space-y-6 px-1">
    <PasswordField :show-error="hasSubmitted && !userPref.unlocked" />

    <form
      @submit.prevent="saveRun"
      class="space-y-4 rounded-xl bg-surface-container-lowest p-5 ambient-shadow"
    >
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label
          class="flex flex-col text-xs font-bold uppercase tracking-wide text-on-surface-variant"
        >
          Date / heure
          <input
            type="datetime-local"
            v-model="form.run_at"
            class="field mt-1"
            :class="hasSubmitted && form.run_at === '' ? '!border-error' : ''"
          />
        </label>

        <label
          class="flex flex-col text-xs font-bold uppercase tracking-wide text-on-surface-variant"
        >
          Durée (tape 4530 pour 45:30)
          <input
            type="text"
            v-model="form.duration"
            inputmode="numeric"
            @input="onDurationInput"
            placeholder="45:30"
            class="field mt-1"
            :class="hasSubmitted && !parseDurationToSeconds(form.duration) ? '!border-error' : ''"
          />
        </label>

        <label
          class="flex flex-col text-xs font-bold uppercase tracking-wide text-on-surface-variant"
        >
          Distance (km) (optionnel)
          <input
            type="number"
            v-model="form.distance_km"
            inputmode="decimal"
            step="any"
            min="0"
            placeholder="10"
            class="field mt-1"
          />
        </label>

        <label
          class="flex flex-col text-xs font-bold uppercase tracking-wide text-on-surface-variant md:col-span-2"
        >
          Commentaire (optionnel)
          <input
            type="text"
            v-model="form.comment"
            placeholder="EF, fractionné, sensations..."
            class="field mt-1"
          />
        </label>
      </div>

      <button
        type="submit"
        class="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 font-bold text-on-primary shadow-lg shadow-primary/20 transition-all active-scale hover:opacity-90"
      >
        Enregistrer
      </button>
    </form>
  </main>
</template>
