import { defineStore } from 'pinia'
import { computed, shallowRef, watch, type ShallowRef } from 'vue'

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

  // VITE_PASSWORD est déjà dans le bundle : le mémoriser n'expose rien de plus
  const password = usePersistentRef<string>('password', '')
  const unlocked = computed(() => password.value === import.meta.env.VITE_PASSWORD)

  // Exercices remplacés à la main, par séance (sur cet appareil)
  const programs = usePersistentRef<Record<string, string[]>>('programs', {})

  return {
    programs,
    darkmode,
    password,
    unlocked,
  }
})
