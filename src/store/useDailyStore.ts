import { defineStore } from 'pinia'
import { supabase } from '../../supabaseClient'
import type { DailyEntry } from '@/types'
import { load, save } from '@/utils/storage'

const KEY = 'daily_entries_v1'

export const useDailyStore = defineStore('daily', {
  state: () => ({
    entries: load<DailyEntry[]>(KEY, []),
  }),

  actions: {
    async fetchDaily(): Promise<void> {
      const { data, error } = await supabase
        .from('daily_monitoring')
        .select('*')
        .order('date_du_jour', { ascending: false })

      if (error) {
        console.error(error)
        // ⚠️ très important : on NE vide PAS entries
        // -> si offline, on garde les données locales
        return
      }

      this.entries = (data as DailyEntry[]) || []
      save(KEY, this.entries)
    },

    async addDaily(newEntry: Omit<DailyEntry, 'id'>): Promise<void> {
      const { data, error } = await supabase.from('daily_monitoring').insert(newEntry).select()

      if (error) {
        console.error(error)
        throw new Error(`Erreur lors de l'ajout de l'entrée : ${error.message}`)
      }

      if (data && data.length > 0) {
        this.entries.push(data[0] as DailyEntry)
        save(KEY, this.entries)
      }
    },

    async deleteDaily(id: number): Promise<void> {
      const { error } = await supabase.from('daily_monitoring').delete().eq('id', id)

      if (error) {
        console.error('Erreur suppression :', error)
        throw new Error("Erreur lors de la suppression de l'entrée")
      }

      this.entries = this.entries.filter((entry) => entry.id !== id)
      save(KEY, this.entries)
    },

    getLastEntry(): DailyEntry | null {
      if (!this.entries.length) return null

      return [...this.entries].sort((a, b) => b.date_du_jour.localeCompare(a.date_du_jour))[0]
    },
  },
})
