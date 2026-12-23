import { defineStore } from 'pinia'
import { supabase } from '../../supabaseClient'
import type { YazioDaily } from '@/types'
import { load, save } from '@/utils/storage'

const KEY = 'yazio_daily_v1'

export const useYazioStore = defineStore('yazio', {
  state: () => ({
    entries: load<YazioDaily[]>(KEY, []),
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
      save(KEY, this.entries)
    },
  },
})
