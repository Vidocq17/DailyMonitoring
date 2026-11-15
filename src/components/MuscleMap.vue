<script setup lang="ts">
import { computed } from 'vue'
import type { Muscle } from '@/data/exerciseVisuals'

const props = defineProps<{
  primary: Muscle[]
  secondary: Muscle[]
}>()

const primarySet = computed(() => new Set(props.primary))
const secondarySet = computed(() => new Set(props.secondary))

const INACTIVE = 'rgba(148, 163, 184, 0.30)'
const PRIMARY = '#ef4444'
const SECONDARY = '#f97316'

function fillFor(muscle: Muscle): string {
  if (primarySet.value.has(muscle)) return PRIMARY
  if (secondarySet.value.has(muscle)) return SECONDARY
  return INACTIVE
}
</script>

<template>
  <svg viewBox="0 0 440 360" class="w-full" role="img" aria-label="Zones musculaires travaillées">
    <!-- ============ FACE AVANT ============ -->
    <g>
      <!-- silhouette -->
      <circle cx="100" cy="28" r="17" fill="rgba(148,163,184,0.18)" />
      <path
        d="M100 46 C75 48 62 58 58 74 C52 90 50 120 54 150 L60 160 L58 200 C56 240 60 280 66 318 L84 318 L88 240 L92 180 L108 180 L112 240 L116 318 L134 318 L140 280 C144 240 142 200 142 160 L146 150 C150 120 148 90 142 74 C138 58 125 48 100 46 Z"
        fill="rgba(148,163,184,0.18)"
      />
      <!-- bras -->
      <path d="M58 74 C48 90 44 120 42 155 L52 160 C56 130 58 100 62 84 Z" fill="rgba(148,163,184,0.18)" />
      <path d="M142 74 C152 90 156 120 158 155 L148 160 C144 130 142 100 138 84 Z" fill="rgba(148,163,184,0.18)" />

      <!-- muscles avant -->
      <rect x="92" y="42" width="16" height="12" rx="4" :fill="fillFor('neck')" />
      <path d="M74 60 L92 52 L92 64 L76 68 Z" :fill="fillFor('traps')" />
      <path d="M126 60 L108 52 L108 64 L124 68 Z" :fill="fillFor('traps')" />
      <circle cx="68" cy="72" r="11" :fill="fillFor('shoulders')" />
      <circle cx="132" cy="72" r="11" :fill="fillFor('shoulders')" />
      <ellipse cx="86" cy="88" rx="13" ry="11" :fill="fillFor('chest')" />
      <ellipse cx="114" cy="88" rx="13" ry="11" :fill="fillFor('chest')" />
      <ellipse cx="62" cy="106" rx="8" ry="14" :fill="fillFor('biceps')" />
      <ellipse cx="138" cy="106" rx="8" ry="14" :fill="fillFor('biceps')" />
      <ellipse cx="54" cy="140" rx="7" ry="16" :fill="fillFor('forearms')" />
      <ellipse cx="146" cy="140" rx="7" ry="16" :fill="fillFor('forearms')" />
      <rect x="88" y="102" width="24" height="42" rx="7" :fill="fillFor('abdominals')" />
      <ellipse cx="72" cy="166" rx="7" ry="13" :fill="fillFor('abductors')" />
      <ellipse cx="128" cy="166" rx="7" ry="13" :fill="fillFor('abductors')" />
      <ellipse cx="100" cy="176" rx="8" ry="16" :fill="fillFor('adductors')" />
      <ellipse cx="84" cy="212" rx="12" ry="30" :fill="fillFor('quadriceps')" />
      <ellipse cx="116" cy="212" rx="12" ry="30" :fill="fillFor('quadriceps')" />
      <ellipse cx="82" cy="286" rx="8" ry="22" :fill="fillFor('calves')" />
      <ellipse cx="118" cy="286" rx="8" ry="22" :fill="fillFor('calves')" />
      <text x="100" y="348" text-anchor="middle" class="fill-on-surface-variant" font-size="13" font-weight="600">Avant</text>
    </g>

    <!-- ============ FACE ARRIÈRE ============ -->
    <g transform="translate(220, 0)">
      <circle cx="100" cy="28" r="17" fill="rgba(148,163,184,0.18)" />
      <path
        d="M100 46 C75 48 62 58 58 74 C52 90 50 120 54 150 L60 160 L58 200 C56 240 60 280 66 318 L84 318 L88 240 L92 180 L108 180 L112 240 L116 318 L134 318 L140 280 C144 240 142 200 142 160 L146 150 C150 120 148 90 142 74 C138 58 125 48 100 46 Z"
        fill="rgba(148,163,184,0.18)"
      />
      <path d="M58 74 C48 90 44 120 42 155 L52 160 C56 130 58 100 62 84 Z" fill="rgba(148,163,184,0.18)" />
      <path d="M142 74 C152 90 156 120 158 155 L148 160 C144 130 142 100 138 84 Z" fill="rgba(148,163,184,0.18)" />

      <!-- muscles arrière -->
      <path d="M100 50 L78 62 L100 96 L122 62 Z" :fill="fillFor('traps')" />
      <circle cx="68" cy="72" r="11" :fill="fillFor('shoulders')" />
      <circle cx="132" cy="72" r="11" :fill="fillFor('shoulders')" />
      <ellipse cx="62" cy="106" rx="8" ry="14" :fill="fillFor('triceps')" />
      <ellipse cx="138" cy="106" rx="8" ry="14" :fill="fillFor('triceps')" />
      <ellipse cx="54" cy="140" rx="7" ry="16" :fill="fillFor('forearms')" />
      <ellipse cx="146" cy="140" rx="7" ry="16" :fill="fillFor('forearms')" />
      <path d="M80 92 C76 110 80 128 92 140 L96 102 Z" :fill="fillFor('lats')" />
      <path d="M120 92 C124 110 120 128 108 140 L104 102 Z" :fill="fillFor('lats')" />
      <rect x="92" y="98" width="16" height="26" rx="5" :fill="fillFor('middle back')" />
      <rect x="90" y="128" width="20" height="18" rx="5" :fill="fillFor('lower back')" />
      <ellipse cx="88" cy="166" rx="12" ry="14" :fill="fillFor('glutes')" />
      <ellipse cx="112" cy="166" rx="12" ry="14" :fill="fillFor('glutes')" />
      <ellipse cx="84" cy="218" rx="11" ry="28" :fill="fillFor('hamstrings')" />
      <ellipse cx="116" cy="218" rx="11" ry="28" :fill="fillFor('hamstrings')" />
      <ellipse cx="82" cy="286" rx="8" ry="22" :fill="fillFor('calves')" />
      <ellipse cx="118" cy="286" rx="8" ry="22" :fill="fillFor('calves')" />
      <text x="100" y="348" text-anchor="middle" class="fill-on-surface-variant" font-size="13" font-weight="600">Arrière</text>
    </g>
  </svg>
</template>
