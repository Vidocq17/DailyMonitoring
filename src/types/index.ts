// src/types/index.ts

export interface WorkoutEntry {
  id: number
  exercise_name: string
  weight: number
  created_at: string
}

export type ExerciseKey = string

export interface YazioDaily {
  date: string
  kcal: number | null
  glucides: number | null
  lipides: number | null
  proteines: number | null
  eau_ml: number | null
  pas: number | null
  poids: number | null
  jeune_heures: number | null
  synced_at: string
}

export interface DailyEntry {
  id: number
  date_du_jour: string
  kcal: number
  glucides: number
  lipides: number
  proteines: number
  pas: number
  eau: number
  poids: number

  sport: boolean
  seance: string | null

  cardio: boolean
  km: number | null
  typeof_cardio: string | null

  abdos: boolean
}
