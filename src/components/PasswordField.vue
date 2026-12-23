<script setup lang="ts">
import { useUserPrefStore } from '@/store/userPrefStore'

defineProps<{ showError?: boolean }>()
const userPref = useUserPrefStore()
</script>

<template>
  <button
    v-if="userPref.unlocked"
    type="button"
    class="ml-auto flex min-h-11 items-center gap-1 text-xs font-semibold text-on-surface-variant"
    @click="userPref.password = ''"
  >
    <span class="material-symbols-outlined text-[16px]">lock_open</span>
    Déverrouillé · verrouiller
  </button>
  <section v-else class="rounded-xl bg-surface-container-lowest p-4 ambient-shadow">
    <label class="block text-sm font-semibold text-on-surface-variant">
      Mot de passe (demandé une seule fois sur cet appareil)
      <input
        v-model="userPref.password"
        type="password"
        autocomplete="current-password"
        class="field mt-1"
        :class="{ '!border-error': showError }"
      />
    </label>
    <p v-if="showError || userPref.password" class="mt-1 text-xs text-error">
      Mot de passe manquant ou incorrect
    </p>
  </section>
</template>
