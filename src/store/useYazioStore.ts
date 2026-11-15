import { defineStore } from 'pinia'
import { supabase } from '../../supabaseClient'
import type { YazioDaily } from '@/types'

const YAZIO_STORAGE_KEY = 'yazio_daily_v1'

function loadInitial(): YazioDaily[] {
  if (typeof window === 'undefined') return []
  const raw = localStorage.getItem(YAZIO_STORAGE_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as YazioDaily[]
  } catch {
    return []
  }
}

export const useYazioStore = defineStore('yazio', {
  state: () => ({
    entries: loadInitial() as YazioDaily[],
  }),

  getters: {
    byDate: (state): Record<string, YazioDaily> =>
      Object.fromEntries(state.entries.map((e) => [e.date, e])),
  },

  actions: {
    async fetchYazio(): Promise<void> {
      const { data, error } = await supabase
        .from('yazio_daily')
        .select('*')
        .order('date', { ascending: false })
        .limit(365)

      if (error) {
        console.error('Erreur fetchYazio:', error)
        return // offline : on garde le cache local
      }

      this.entries = (data as YazioDaily[]) || []
      try {
        localStorage.setItem(YAZIO_STORAGE_KEY, JSON.stringify(this.entries))
      } catch {
        /* quota plein : tant pis pour le cache */
      }
    },
  },
})
