<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useDailyStore } from '@/store/useDailyStore'
import { useYazioStore } from '@/store/useYazioStore'
import { useToast } from 'vue-toastification'
import { useUserPrefStore } from '@/store/userPrefStore'
import PasswordField from '@/components/PasswordField.vue'
import { localDate } from '@/utils/date'

const store = useDailyStore()
const sportOptions = ['UPPER', 'LOWER', 'FULL BODY', 'CARDIO']
const cardioOptions = ['Course', 'Marche inclinée', 'Marche']
const toast = useToast()
const userPref = useUserPrefStore()
const isSubmitting = ref(false)

const getDefaultForm = () => ({
  date_du_jour: localDate(),
  kcal: '',
  glucides: '',
  lipides: '',
  proteines: '',
  pas: '',
  eau: '',
  poids: '',
  sport: false,
  seance: '',
  cardio: false,
  km: '',
  typeof_cardio: '',
  abdos: false,
})

const form = ref(getDefaultForm())
const hasSubmitted = ref(false)

// Saisie assistée : Yazio pré-remplit le jour, la dernière entrée se reprend en un tap
const yazioStore = useYazioStore()
const metrics = [
  { key: 'poids', label: 'Poids', unit: 'kg', icon: 'scale', mode: 'decimal', step: '0.01' },
  {
    key: 'kcal',
    label: 'Calories',
    unit: 'kcal',
    icon: 'local_fire_department',
    mode: 'numeric',
    step: '1',
  },
  { key: 'eau', label: 'Eau', unit: 'L', icon: 'water_drop', mode: 'decimal', step: '0.1' },
  { key: 'pas', label: 'Pas', unit: '', icon: 'directions_walk', mode: 'numeric', step: '1' },
  {
    key: 'proteines',
    label: 'Protéines',
    unit: 'g',
    icon: 'egg_alt',
    mode: 'numeric',
    step: 'any',
  },
  {
    key: 'glucides',
    label: 'Glucides',
    unit: 'g',
    icon: 'bakery_dining',
    mode: 'numeric',
    step: 'any',
  },
  { key: 'lipides', label: 'Lipides', unit: 'g', icon: 'water_full', mode: 'numeric', step: 'any' },
]
const lastEntry = computed(() => store.getLastEntry())
const fromYazio = ref(false)

const prefillFromYazio = () => {
  const day = yazioStore.byDate[form.value.date_du_jour]
  if (!day) return
  const values = { ...day, eau: day.eau_ml == null ? null : Math.round(day.eau_ml / 100) / 10 }
  for (const { key } of metrics) {
    // on ne remplace jamais une valeur déjà saisie
    if (form.value[key] === '' && values[key] != null) {
      form.value[key] = Math.round(values[key] * 100) / 100
      fromYazio.value = true
    }
  }
}

watch(() => yazioStore.entries, prefillFromYazio)
onMounted(() => {
  prefillFromYazio()
  yazioStore.fetchYazio()
  store.fetchDaily()
})

const resetForm = () => {
  fromYazio.value = false
  form.value = getDefaultForm()
  hasSubmitted.value = false
}

const isFormValid = computed(() => {
  const requiredFieldsFilled =
    userPref.unlocked &&
    form.value.kcal !== '' &&
    form.value.glucides !== '' &&
    form.value.lipides !== '' &&
    form.value.proteines !== '' &&
    form.value.pas !== '' &&
    form.value.eau !== '' &&
    form.value.poids !== ''

  const cardioValid =
    !form.value.cardio ||
    (form.value.cardio && form.value.km !== '' && form.value.typeof_cardio !== '')

  return requiredFieldsFilled && cardioValid
})

const saveEntry = async () => {
  hasSubmitted.value = true
  if (!isFormValid.value) {
    toast.error('Veuillez remplir tous les champs obligatoires.')
    return
  }

  isSubmitting.value = true
  try {
    const payload = {
      date_du_jour: form.value.date_du_jour,
      kcal: Number(form.value.kcal),
      glucides: Number(form.value.glucides),
      lipides: Number(form.value.lipides),
      proteines: Number(form.value.proteines),
      pas: Number(form.value.pas),
      eau: Number(form.value.eau),
      poids: Number(form.value.poids),
      sport: form.value.sport,
      seance: form.value.sport && form.value.seance !== '' ? form.value.seance : null,
      cardio: form.value.cardio,
      km: form.value.cardio && form.value.km !== '' ? Number(form.value.km) : null,
      typeof_cardio:
        form.value.cardio && form.value.typeof_cardio !== '' ? form.value.typeof_cardio : null,
      abdos: form.value.abdos,
    }

    await store.addDaily(payload)
    toast.success('Entrée enregistrée ✅')
    resetForm()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (err) {
    console.error(err)
    toast.error(err?.message || 'Une erreur est survenue lors de l’enregistrement.')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="mx-auto max-w-2xl space-y-8 px-5 pt-4">
    <section class="space-y-1">
      <h2 class="text-3xl font-bold text-on-surface">Mon suivi du jour</h2>
      <p class="text-sm text-on-surface-variant opacity-70">
        Enregistre tes métriques du jour pour rester sur la bonne voie.
      </p>
    </section>

    <PasswordField :show-error="hasSubmitted && !userPref.unlocked" />

    <form class="space-y-6" @submit.prevent="saveEntry">
      <p v-if="fromYazio" class="text-sm font-semibold text-secondary">
        Valeurs pré-remplies depuis Yazio, vérifie puis enregistre.
      </p>
      <div class="grid grid-cols-2 gap-3">
        <div
          v-for="m in metrics"
          :key="m.key"
          class="rounded-xl border bg-surface-container-lowest p-4 ambient-shadow transition-colors focus-within:border-primary"
          :class="[
            hasSubmitted && form[m.key] === '' ? 'border-error' : 'border-transparent',
            m.key === 'poids' && 'col-span-2',
          ]"
        >
          <label class="block">
            <span class="flex items-center gap-2 text-sm font-semibold text-on-surface-variant">
              <span class="material-symbols-outlined text-[20px] text-primary">{{ m.icon }}</span>
              {{ m.label }}
            </span>
            <span class="flex items-baseline gap-1">
              <input
                v-model="form[m.key]"
                type="number"
                :inputmode="m.mode"
                :step="m.step"
                min="0"
                placeholder="0"
                class="w-full min-w-0 bg-transparent font-display text-4xl font-bold text-on-surface outline-none placeholder:opacity-30"
                @focus="$event.target.select()"
              />
              <span class="text-sm font-semibold text-on-surface-variant">{{ m.unit }}</span>
            </span>
          </label>
          <button
            v-if="form[m.key] === '' && lastEntry?.[m.key] != null"
            type="button"
            class="min-h-9 text-xs font-bold text-primary"
            @click="form[m.key] = lastEntry[m.key]"
          >
            Reprendre {{ lastEntry[m.key] }} {{ m.unit }}
          </button>
        </div>
      </div>

      <!-- Activité physique -->
      <div class="space-y-3">
        <h3 class="px-1 text-xs font-bold uppercase tracking-widest text-on-surface-variant">
          Activité physique
        </h3>

        <label
          class="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-4 ambient-shadow"
        >
          <div class="flex cursor-pointer items-center justify-between">
            <span class="flex items-center gap-3 font-semibold text-on-surface">
              <span class="material-symbols-outlined text-secondary">fitness_center</span>
              Séance de sport effectuée
            </span>
            <input
              type="checkbox"
              v-model="form.sport"
              class="h-6 w-6 rounded-md accent-secondary"
            />
          </div>
          <select
            v-if="form.sport"
            v-model="form.seance"
            class="w-full rounded-lg border-none bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none"
          >
            <option value="">Type de séance (optionnel)</option>
            <option v-for="option in sportOptions" :key="option" :value="option">
              {{ option }}
            </option>
          </select>
        </label>

        <label
          class="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-4 ambient-shadow"
        >
          <div class="flex cursor-pointer items-center justify-between">
            <span class="flex items-center gap-3 font-semibold text-on-surface">
              <span class="material-symbols-outlined text-primary">directions_run</span>
              Cardio effectué
            </span>
            <input
              type="checkbox"
              v-model="form.cardio"
              class="h-6 w-6 rounded-md accent-primary"
            />
          </div>
          <div v-if="form.cardio" class="grid grid-cols-2 gap-3">
            <input
              v-model="form.km"
              type="number"
              step="0.01"
              placeholder="Km"
              class="rounded-lg border bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none"
              :class="hasSubmitted && form.km === '' ? 'border-error' : 'border-transparent'"
            />
            <select
              v-model="form.typeof_cardio"
              class="rounded-lg border bg-surface-container-low px-3 py-2 text-sm text-on-surface outline-none"
              :class="
                hasSubmitted && form.typeof_cardio === '' ? 'border-error' : 'border-transparent'
              "
            >
              <option value="">Type</option>
              <option v-for="option in cardioOptions" :key="option" :value="option">
                {{ option }}
              </option>
            </select>
          </div>
        </label>

        <label
          class="flex cursor-pointer items-center justify-between rounded-xl bg-surface-container-lowest p-4 ambient-shadow"
        >
          <span class="flex items-center gap-3 font-semibold text-on-surface">
            <span class="material-symbols-outlined text-tertiary">self_improvement</span>
            Abdos faits
          </span>
          <input type="checkbox" v-model="form.abdos" class="h-6 w-6 rounded-md accent-tertiary" />
        </label>
      </div>

      <button
        type="submit"
        :disabled="isSubmitting"
        class="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 font-bold text-on-primary shadow-lg shadow-primary/20 transition-all active-scale hover:opacity-90 disabled:opacity-60"
      >
        <span class="material-symbols-outlined filled">{{ isSubmitting ? 'sync' : 'save' }}</span>
        {{ isSubmitting ? 'Enregistrement...' : 'Enregistrer' }}
      </button>
    </form>
  </main>
</template>
