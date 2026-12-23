// Mapping exercice (clé interne) → illustration + muscles travaillés.
// Images et données musculaires : free-exercise-db (github.com/yuhonas/free-exercise-db, domaine public).
// Généré depuis dist/exercises.json — slugs muscles = ceux de la base.

export const MUSCLE_LABELS_FR = {
  abdominals: 'Abdominaux',
  abductors: 'Abducteurs',
  adductors: 'Adducteurs',
  biceps: 'Biceps',
  calves: 'Mollets',
  chest: 'Pectoraux',
  forearms: 'Avant-bras',
  glutes: 'Fessiers',
  hamstrings: 'Ischio-jambiers',
  lats: 'Dorsaux',
  'lower back': 'Lombaires',
  'middle back': 'Milieu du dos',
  neck: 'Cou',
  quadriceps: 'Quadriceps',
  shoulders: 'Épaules',
  traps: 'Trapèzes',
  triceps: 'Triceps',
}

export type Muscle = keyof typeof MUSCLE_LABELS_FR

export interface ExerciseVisual {
  images: string[]
  primary: Muscle[]
  secondary: Muscle[]
}

const IMG_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'

export function exerciseImageUrl(path: string): string {
  return IMG_BASE + path
}

export const EXERCISE_VISUALS: Record<string, ExerciseVisual> = {
  developpe_couche_barre: {
    images: ['Barbell_Bench_Press_-_Medium_Grip/0.jpg', 'Barbell_Bench_Press_-_Medium_Grip/1.jpg'],
    primary: ['chest'],
    secondary: ['shoulders', 'triceps'],
  },
  developpe_incline_halteres: {
    images: ['Incline_Dumbbell_Press/0.jpg', 'Incline_Dumbbell_Press/1.jpg'],
    primary: ['chest'],
    secondary: ['shoulders', 'triceps'],
  },
  developpe_incline_smith: {
    images: ['Smith_Machine_Incline_Bench_Press/0.jpg', 'Smith_Machine_Incline_Bench_Press/1.jpg'],
    primary: ['chest'],
    secondary: ['shoulders', 'triceps'],
  },
  ecarte_poulie: {
    images: ['Cable_Crossover/0.jpg', 'Cable_Crossover/1.jpg'],
    primary: ['chest'],
    secondary: ['shoulders'],
  },
  ecartes_bas_haut_poulie: {
    images: ['Low_Cable_Crossover/0.jpg', 'Low_Cable_Crossover/1.jpg'],
    primary: ['chest'],
    secondary: ['shoulders'],
  },
  ecarte_bas_haut_poulie: {
    images: ['Low_Cable_Crossover/0.jpg', 'Low_Cable_Crossover/1.jpg'],
    primary: ['chest'],
    secondary: ['shoulders'],
  },
  chest_press_machine: {
    images: ['Leverage_Chest_Press/0.jpg', 'Leverage_Chest_Press/1.jpg'],
    primary: ['chest'],
    secondary: ['shoulders', 'triceps'],
  },
  tractions_assistees: {
    images: ['Pullups/0.jpg', 'Pullups/1.jpg'],
    primary: ['lats'],
    secondary: ['biceps', 'middle back'],
  },
  tractions_supinations: {
    images: ['Chin-Up/0.jpg', 'Chin-Up/1.jpg'],
    primary: ['lats'],
    secondary: ['biceps', 'forearms', 'middle back'],
  },
  tirage_vertical_poulie: {
    images: ['Wide-Grip_Lat_Pulldown/0.jpg', 'Wide-Grip_Lat_Pulldown/1.jpg'],
    primary: ['lats'],
    secondary: ['biceps', 'middle back', 'shoulders'],
  },
  rowing_barre: {
    images: ['Bent_Over_Barbell_Row/0.jpg', 'Bent_Over_Barbell_Row/1.jpg'],
    primary: ['middle back'],
    secondary: ['biceps', 'lats', 'shoulders'],
  },
  rowing_unilateral_poulie: {
    images: ['Seated_One-arm_Cable_Pulley_Rows/0.jpg', 'Seated_One-arm_Cable_Pulley_Rows/1.jpg'],
    primary: ['middle back'],
    secondary: ['biceps', 'lats', 'traps'],
  },
  rowing_unilateral_halteres: {
    images: ['One-Arm_Dumbbell_Row/0.jpg', 'One-Arm_Dumbbell_Row/1.jpg'],
    primary: ['middle back'],
    secondary: ['biceps', 'lats', 'shoulders'],
  },
  rowing_poitrine_appuyee: {
    images: ['Lying_T-Bar_Row/0.jpg', 'Lying_T-Bar_Row/1.jpg'],
    primary: ['middle back'],
    secondary: ['biceps', 'lats'],
  },
  tirage_poulie_basse: {
    images: ['Seated_Cable_Rows/0.jpg', 'Seated_Cable_Rows/1.jpg'],
    primary: ['middle back'],
    secondary: ['biceps', 'lats', 'shoulders'],
  },
  pullover_cable: {
    images: ['Straight-Arm_Pulldown/0.jpg', 'Straight-Arm_Pulldown/1.jpg'],
    primary: ['lats'],
    secondary: [],
  },
  reverse_cable: {
    images: ['Cable_Rear_Delt_Fly/0.jpg', 'Cable_Rear_Delt_Fly/1.jpg'],
    primary: ['shoulders'],
    secondary: [],
  },
  developpe_militaire_barre: {
    images: ['Standing_Military_Press/0.jpg', 'Standing_Military_Press/1.jpg'],
    primary: ['shoulders'],
    secondary: ['triceps'],
  },
  elevations_laterales_halteres: {
    images: ['Side_Lateral_Raise/0.jpg', 'Side_Lateral_Raise/1.jpg'],
    primary: ['shoulders'],
    secondary: [],
  },
  elevations_laterales_poulie: {
    images: ['Cable_Seated_Lateral_Raise/0.jpg', 'Cable_Seated_Lateral_Raise/1.jpg'],
    primary: ['shoulders'],
    secondary: ['middle back', 'traps'],
  },
  oiseau_halteres_cable: {
    images: ['Seated_Bent-Over_Rear_Delt_Raise/0.jpg', 'Seated_Bent-Over_Rear_Delt_Raise/1.jpg'],
    primary: ['shoulders'],
    secondary: [],
  },
  shrug_halteres: {
    images: ['Dumbbell_Shrug/0.jpg', 'Dumbbell_Shrug/1.jpg'],
    primary: ['traps'],
    secondary: [],
  },
  farmer_walk: {
    images: ['Farmers_Walk/0.jpg', 'Farmers_Walk/1.jpg'],
    primary: ['forearms'],
    secondary: ['abdominals', 'glutes', 'hamstrings', 'lower back', 'quadriceps', 'traps'],
  },
  squat: {
    images: ['Barbell_Squat/0.jpg', 'Barbell_Squat/1.jpg'],
    primary: ['quadriceps'],
    secondary: ['calves', 'glutes', 'hamstrings', 'lower back'],
  },
  squat_barre: {
    images: ['Smith_Machine_Squat/0.jpg', 'Smith_Machine_Squat/1.jpg'],
    primary: ['quadriceps'],
    secondary: ['calves', 'glutes', 'hamstrings', 'lower back'],
  },
  presse_incline: {
    images: ['Leg_Press/0.jpg', 'Leg_Press/1.jpg'],
    primary: ['quadriceps'],
    secondary: ['calves', 'glutes', 'hamstrings'],
  },
  fentes_marchees: {
    images: ['Barbell_Walking_Lunge/0.jpg', 'Barbell_Walking_Lunge/1.jpg'],
    primary: ['quadriceps'],
    secondary: ['calves', 'glutes', 'hamstrings'],
  },
  bulgarian_split_squat: {
    images: ['Split_Squats/0.jpg', 'Split_Squats/1.jpg'],
    primary: ['hamstrings'],
    secondary: ['calves', 'glutes', 'quadriceps'],
  },
  leg_extension: {
    images: ['Leg_Extensions/0.jpg', 'Leg_Extensions/1.jpg'],
    primary: ['quadriceps'],
    secondary: [],
  },
  mollets: {
    images: ['Standing_Calf_Raises/0.jpg', 'Standing_Calf_Raises/1.jpg'],
    primary: ['calves'],
    secondary: [],
  },
  curl_halteres: {
    images: ['Incline_Dumbbell_Curl/0.jpg', 'Incline_Dumbbell_Curl/1.jpg'],
    primary: ['biceps'],
    secondary: [],
  },
  curl_marteau_halteres: {
    images: ['Hammer_Curls/0.jpg', 'Hammer_Curls/1.jpg'],
    primary: ['biceps'],
    secondary: [],
  },
  curl_baleysien: {
    images: ['Standing_One-Arm_Cable_Curl/0.jpg', 'Standing_One-Arm_Cable_Curl/1.jpg'],
    primary: ['biceps'],
    secondary: [],
  },
  curl_marteau_poulie: {
    images: [
      'Cable_Hammer_Curls_-_Rope_Attachment/0.jpg',
      'Cable_Hammer_Curls_-_Rope_Attachment/1.jpg',
    ],
    primary: ['biceps'],
    secondary: [],
  },
  curl_barre: {
    images: ['EZ-Bar_Curl/0.jpg', 'EZ-Bar_Curl/1.jpg'],
    primary: ['biceps'],
    secondary: [],
  },
  curl_inverse_barre: {
    images: ['Reverse_Barbell_Curl/0.jpg', 'Reverse_Barbell_Curl/1.jpg'],
    primary: ['biceps'],
    secondary: ['forearms'],
  },
  grip_halteres: {
    images: [
      'Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench/0.jpg',
      'Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench/1.jpg',
    ],
    primary: ['forearms'],
    secondary: [],
  },
  skullcrusher: {
    images: ['EZ-Bar_Skullcrusher/0.jpg', 'EZ-Bar_Skullcrusher/1.jpg'],
    primary: ['triceps'],
    secondary: ['forearms'],
  },
  pushdown_cable: {
    images: [
      'Triceps_Pushdown_-_Rope_Attachment/0.jpg',
      'Triceps_Pushdown_-_Rope_Attachment/1.jpg',
    ],
    primary: ['triceps'],
    secondary: [],
  },
  extension_overhead: {
    images: [
      'Cable_Rope_Overhead_Triceps_Extension/0.jpg',
      'Cable_Rope_Overhead_Triceps_Extension/1.jpg',
    ],
    primary: ['triceps'],
    secondary: [],
  },
  dips: {
    images: ['Dips_-_Triceps_Version/0.jpg', 'Dips_-_Triceps_Version/1.jpg'],
    primary: ['triceps'],
    secondary: ['chest', 'shoulders'],
  },
  dips_assistes: {
    images: ['Dips_-_Triceps_Version/0.jpg', 'Dips_-_Triceps_Version/1.jpg'],
    primary: ['triceps'],
    secondary: ['chest', 'shoulders'],
  },
  souleve_de_terre: {
    images: ['Romanian_Deadlift/0.jpg', 'Romanian_Deadlift/1.jpg'],
    primary: ['hamstrings'],
    secondary: ['calves', 'glutes', 'lower back'],
  },
  hip_thrust: {
    images: ['Barbell_Hip_Thrust/0.jpg', 'Barbell_Hip_Thrust/1.jpg'],
    primary: ['glutes'],
    secondary: ['calves', 'hamstrings'],
  },
  leg_curl: {
    images: ['Seated_Leg_Curl/0.jpg', 'Seated_Leg_Curl/1.jpg'],
    primary: ['hamstrings'],
    secondary: [],
  },
  leg_abduction: {
    images: ['Thigh_Abductor/0.jpg', 'Thigh_Abductor/1.jpg'],
    primary: ['abductors'],
    secondary: ['glutes'],
  },
  leg_adduction: {
    images: ['Thigh_Adductor/0.jpg', 'Thigh_Adductor/1.jpg'],
    primary: ['adductors'],
    secondary: ['glutes', 'hamstrings'],
  },
  face_pull: {
    images: ['Face_Pull/0.jpg', 'Face_Pull/1.jpg'],
    primary: ['shoulders'],
    secondary: ['middle back'],
  },
  poulie_rotation: {
    images: ['External_Rotation_with_Cable/0.jpg', 'External_Rotation_with_Cable/1.jpg'],
    primary: ['shoulders'],
    secondary: [],
  },
  crunch_poulie: {
    images: ['Cable_Crunch/0.jpg', 'Cable_Crunch/1.jpg'],
    primary: ['abdominals'],
    secondary: [],
  },
  releve_jambes: {
    images: ['Hanging_Leg_Raise/0.jpg', 'Hanging_Leg_Raise/1.jpg'],
    primary: ['abdominals'],
    secondary: [],
  },
}
