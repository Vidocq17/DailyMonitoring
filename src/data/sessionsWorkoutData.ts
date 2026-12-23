export const SESSIONS = ['PUSH', 'PULL', 'LEGS', 'UPPER', 'LOWER', 'JAMBESFUSION'] as const

export type Session = (typeof SESSIONS)[number]

export interface ExerciseSession {
  label: string
  key: string
}

export const EXERCISES_BY_SESSION: Record<Session, ExerciseSession[]> = {
  PUSH: [
    { label: 'Presse pectorale', key: 'chest_press_machine' },
    { label: 'Crunch poulie', key: 'crunch_poulie' },
    { label: 'Développé incliné haltères', key: 'developpe_incline_halteres' },
    // { label: 'Développé incliné smith', key: 'developpe_incline_smith' },
    { label: 'Élévations latérales avec haltères', key: 'elevations_laterales_halteres' },
    { label: 'Écartés haut-bas poulie', key: 'ecarte_poulie' },
    { label: 'Dips', key: 'dips_assistes' },
    { label: 'Extension triceps poulie haute', key: 'pushdown_cable' },
    { label: 'Rotation à la poulie', key: 'poulie_rotation' },
    { label: 'Curl inversé à la barre', key: 'curl_inverse_barre' },
  ],
  PULL: [
    { label: 'Tractions supinations', key: 'tractions_supinations' },
    { label: 'Tirage assis poulie', key: 'tirage_poulie_basse' },
    { label: 'Tirage unilatéral', key: 'rowing_unilateral_poulie' },
    { label: 'Pull over poulie bras tendue', key: 'pullover_cable' },
    { label: 'Curl marteau poulie', key: 'curl_marteau_poulie' },
    { label: 'Curl barre EZ', key: 'curl_barre' },
    { label: 'Face pull', key: 'face_pull' },
    { label: 'Écartés bas-haut poulie', key: 'ecarte_bas_haut_poulie' },
    { label: 'Rotation à la poulie', key: 'poulie_rotation' },
    { label: 'Relevé de jambes bras tendus', key: 'releve_jambes' },
  ],
  LEGS: [
    { label: 'Squat', key: 'squat' },
    // { label: 'Fentes bulgares', key: 'bulgarian_split_squat' },
    { label: 'Extension jambes', key: 'leg_extension' },
    { label: 'Leg curl assis', key: 'leg_curl' },
    { label: 'Adduction', key: 'leg_adduction' },
    { label: 'Abduction', key: 'leg_abduction' },
    { label: 'Élévation mollets', key: 'mollets' },
    { label: 'Crunch poulie', key: 'crunch_poulie' },
  ],
  UPPER: [
    { label: 'Développé incliné haltères', key: 'developpe_incline_halteres' },
    { label: 'Tractions', key: 'tractions_assistees' },
    { label: 'Tirage assis poulie', key: 'tirage_poulie_basse' },
    { label: 'Presse pectorale', key: 'chest_press_machine' },
    { label: 'Curl barre EZ', key: 'curl_barre' },
    { label: 'Élévations latérales poulie', key: 'elevations_laterales_poulie' },
    { label: 'Dips', key: 'dips_assistes' },
    { label: 'Crunch poulie', key: 'crunch_poulie' },
    { label: 'Écartés haut-bas poulie', key: 'ecarte_poulie' },
  ],
  LOWER: [
    { label: 'RDL', key: 'souleve_de_terre' },
    { label: 'Fentes bulgares', key: 'bulgarian_split_squat' },
    { label: 'Leg curl assis', key: 'leg_curl' },
    { label: 'Extension jambes', key: 'leg_extension' },
    { label: 'Adduction', key: 'leg_adduction' },
    { label: 'Abduction', key: 'leg_abduction' },
    { label: 'Élévations mollets machine', key: 'mollets' },
    { label: 'Extension du dos', key: 'extension_dos' },
    { label: 'Relevé de jambes bras tendus', key: 'releve_jambes' },
  ],
  JAMBESFUSION: [
    { label: 'Leg curl', key: 'leg_curl' },
    { label: 'Extension jambes', key: 'leg_extension' },
    { label: 'Extension du dos', key: 'extension_dos' },
    { label: 'RDL', key: 'souleve_de_terre' },
    { label: 'Élévations mollets machine', key: 'mollets' },
    { label: 'Fentes bulgares', key: 'bulgarian_split_squat' },
    { label: 'Rotation à la poulie', key: 'poulie_rotation' },
    { label: 'Élévations des genoux', key: 'elevation_genoux' },
  ],
}

const ALL = Object.values(EXERCISES_BY_SESSION).flat()

export const SESSION_LABEL_TO_KEY: Record<string, string> = Object.fromEntries(
  ALL.map((e) => [e.label, e.key]),
)

// Noms des exercices sortis des programmes, pour l'historique
export const KEY_TO_LABEL: Record<string, string> = {
  developpe_couche_barre: 'Développé couché barre',
  ecartes_bas_haut_poulie: 'Écartés bas-haut à la poulie',
  tirage_vertical_poulie: 'Tirage vertical',
  rowing_barre: 'Rowing barre',
  rowing_unilateral_halteres: 'Rowing unilateral haltères',
  rowing_poitrine_appuyee: 'Rowing poitrine appuyée',
  reverse_cable: 'Reverse cable crossover',
  developpe_militaire_barre: 'Développé militaire barre',
  oiseau_halteres_cable: 'Oiseau haltères / câble',
  shrug_halteres: 'Shrug haltères',
  farmer_walk: 'Farmer Walk',
  squat_barre: 'Squat barre guidée',
  presse_incline: 'Presse inclinée',
  fentes_marchees: 'Fentes marchées',
  curl_halteres: 'Curl incliné haltères',
  curl_marteau_halteres: 'Curl marteau haltères',
  curl_baleysien: 'Curl Baleysien',
  grip_halteres: 'Avant-bras / Grip',
  skullcrusher: 'Skullcrusher barre EZ',
  extension_overhead: 'extension overhead',
  dips: 'Dips',
  hip_thrust: 'Hip thrust',
  ...Object.fromEntries(ALL.map((e) => [e.key, e.label])),
}

const normalize = (s: string) => s.trim().toLowerCase()

// Un exercice saisi à la main est stocké sous son nom ; un nom connu retrouve sa clé (et son historique)
export function exerciseKey(label: string): string {
  const known = Object.entries(SESSION_LABEL_TO_KEY).find(
    ([l]) => normalize(l) === normalize(label),
  )
  return known ? known[1] : label.trim()
}
