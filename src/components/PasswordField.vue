<script setup lang="ts">
import { ref } from 'vue'
import { useUserPrefStore } from '@/store/userPrefStore'
import { supabase } from '../../supabaseClient'

defineProps<{ showError?: boolean }>()
const userPref = useUserPrefStore()

const email = ref('')
const password = ref('')
const error = ref('')

const signIn = async () => {
  const { error: e } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  })
  error.value = e ? e.message : ''
  password.value = ''
}
</script>

<template>
  <button
    v-if="userPref.unlocked"
    type="button"
    class="ml-auto flex min-h-11 items-center gap-1 text-xs font-semibold text-on-surface-variant"
    @click="supabase.auth.signOut({ scope: 'local' })"
  >
    <span class="material-symbols-outlined text-[16px]">logout</span>
    Se déconnecter
  </button>
  <!-- pas de <form> : ce composant est aussi placé dans les formulaires de saisie -->
  <section
    v-else
    class="space-y-3 rounded-xl bg-surface-container-lowest p-4 ambient-shadow"
    @keydown.enter.prevent="signIn"
  >
    <label class="block text-sm font-semibold text-on-surface-variant">
      Email
      <input v-model="email" type="email" autocomplete="username" class="field mt-1" />
    </label>
    <label class="block text-sm font-semibold text-on-surface-variant">
      Mot de passe
      <input
        v-model="password"
        type="password"
        autocomplete="current-password"
        class="field mt-1"
        :class="{ '!border-error': showError || error }"
      />
    </label>
    <p v-if="error" class="text-xs text-error">{{ error }}</p>
    <button type="button" class="chip chip-on" @click="signIn">Se connecter</button>
  </section>
</template>
