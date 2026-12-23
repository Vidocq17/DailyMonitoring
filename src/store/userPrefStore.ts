import { defineStore } from 'pinia'
import { ref, shallowRef, watch, type ShallowRef } from 'vue'
import { supabase } from '../../supabaseClient'

function usePersistentRef<T>(key: string, defaultValue: T): ShallowRef<T> {
  const storedValue = localStorage.getItem(key)
  let parsed: T

  try {
    parsed = storedValue ? (JSON.parse(storedValue) as T) : defaultValue
  } catch {
    parsed = defaultValue
  }

  const state = shallowRef<T>(parsed)

  watch(state, (newValue) => {
    localStorage.setItem(key, JSON.stringify(newValue))
  })

  return state
}

export const useUserPrefStore = defineStore('userPref', () => {
  const darkmode = usePersistentRef<boolean>('darkmode', false)

  // La session Supabase est persistée par supabase-js ; la sécurité est assurée par les RLS
  localStorage.removeItem('password') // ancien mot de passe côté client
  const unlocked = ref(false)
  const ready = ref(false)
  supabase.auth.onAuthStateChange((_event, session) => {
    unlocked.value = !!session
    ready.value = true
  })

  // Exercices remplacés à la main, par séance (sur cet appareil)
  const programs = usePersistentRef<Record<string, string[]>>('programs', {})

  return {
    programs,
    darkmode,
    ready,
    unlocked,
  }
})
