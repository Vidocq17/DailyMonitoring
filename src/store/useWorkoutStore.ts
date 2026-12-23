import { defineStore } from 'pinia'
import { supabase } from '../../supabaseClient'
import type { WorkoutEntry } from '@/types'
import { load, save } from '@/utils/storage'

const KEY = 'workout_entries_v1'

type RunRow = {
  id: string
  duration_sec: number
  distance_km: number
  comment: string | null
  created_at: string
}

export const weightsFor = (entries: WorkoutEntry[], exerciseKey: string) =>
  entries
    .filter((e) => e.exercise_name === exerciseKey)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

// les exercices assistés progressent quand la charge baisse
export const bestOf = (entries: WorkoutEntry[], exerciseKey: string): number | null => {
  const weights = entries.filter((e) => e.exercise_name === exerciseKey).map((e) => e.weight)

  if (!weights.length) return null

  if (exerciseKey !== 'dips_assistes' && exerciseKey !== 'tractions_assistees') {
    return Math.max(...weights)
  }
  return Math.min(...weights)
}

export const useWorkoutStore = defineStore('workout', {
  state: () => ({
    entries: load<WorkoutEntry[]>(KEY, []),
    runs: [] as RunRow[],
  }),

  actions: {
    async fetchWeights(): Promise<void> {
      const PAGE_SIZE = 1000
      const allEntries: WorkoutEntry[] = []
      let from = 0

      while (true) {
        const { data, error } = await supabase
          .from('workout_weights')
          .select('*')
          .order('created_at', { ascending: true })
          .range(from, from + PAGE_SIZE - 1)

        if (error) {
          console.error('Erreur fetchWeights:', error)
          // OFFLINE : on garde les données locales existantes
          return
        }

        const page = (data as WorkoutEntry[]) || []
        allEntries.push(...page)
        if (page.length === 0) break
        from += page.length
      }

      this.entries = allEntries
      save(KEY, this.entries)
    },

    getExerciseWeights(exerciseKey: string): WorkoutEntry[] {
      return weightsFor(this.entries, exerciseKey)
    },

    async addWeights(rows: { exercise_name: string; weight: number }[]): Promise<void> {
      const { error } = await supabase.from('workout_weights').insert(rows)

      if (error) {
        console.error('Erreur addWeights:', error)
        throw new Error(`Erreur lors de l'enregistrement de la séance : ${error.message}`)
      }

      await this.fetchWeights()
    },

    getBestWeight(exerciseKey: string): number | null {
      return bestOf(this.entries, exerciseKey)
    },

    async fetchRuns(): Promise<void> {
      const { data, error } = await supabase
        .from('runs')
        .select('id, duration_sec, distance_km, comment, created_at')
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Erreur fetchRuns:', error)
        // même stratégie que fetchWeights : ne pas throw pour éviter crash UI
        return
      }

      this.runs = (data ?? []) as RunRow[]
    },

    async addRun(payload: {
      run_at: string
      duration_sec: number
      distance_km: number | null
      comment?: string
    }): Promise<void> {
      const { error } = await supabase.from('runs').insert({
        duration_sec: payload.duration_sec,
        distance_km: payload.distance_km,
        comment: payload.comment ?? null,
        created_at: payload.run_at,
      })

      if (error) {
        console.error('Erreur addRun:', error)
        throw new Error(`Erreur lors de l'enregistrement de la course : ${error.message}`)
      }

      await this.fetchRuns()
    },
  },
})
