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

const form = ref({
  run_at: localDateTime(),
  duration: '',
  distance_km: '',
  comment: '',
})

// Clavier numérique sans « : » : 4530 devient 45:30, 10215 devient 1:02:15
function onDurationInput() {
  const digits = form.value.duration.replace(/\D/g, '').slice(0, 6)
  form.value.duration = digits.replace(/\B(?=(\d{2})+$)/g, ':')
}

function parseDurationToSeconds(input: string): number | null {
  const parts = input
    .trim()
    .split(':')
    .map((p) => p.trim())
  if (parts.length === 1 && parts[0] !== '') parts.push('0') // « 45 » = 45 minutes
  if (parts.length < 2 || parts.length > 3) return null

  const nums = parts.map((p) => Number(p))
  if (nums.some((n) => Number.isNaN(n) || n < 0)) return null

  let h = 0,
    m = 0,
    s = 0
  if (nums.length === 2) [m, s] = nums
  if (nums.length === 3) [h, m, s] = nums

  if (m >= 60 || s >= 60) return null
  return h * 3600 + m * 60 + s
}

const isFormValid = computed(() => {
  const sec = parseDurationToSeconds(form.value.duration)
  return userPref.unlocked && form.value.run_at !== '' && sec !== null && sec > 0
})

const resetForm = () => {
  form.value = {
    run_at: localDateTime(),
    duration: '',
    distance_km: '',
    comment: '',
  }
  hasSubmitted.value = false
}

const saveRun = async () => {
  hasSubmitted.value = true
  if (!isFormValid.value) {
    toast.error('Remplis au minimum la date + durée et le mot de passe.')
    return
  }

  const duration_sec = parseDurationToSeconds(form.value.duration)
  if (!duration_sec) {
    toast.error('Durée invalide. Format attendu : mm:ss ou hh:mm:ss')
    return
  }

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
            :class="
              hasSubmitted && (!form.duration || !parseDurationToSeconds(form.duration))
                ? '!border-error'
                : ''
            "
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
