import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Primevue from 'primevue/config'
import App from './App.vue'
import { router } from '../router'
import { MotionPlugin } from '@vueuse/motion'
import { registerSW } from 'virtual:pwa-register'
import Toast from 'vue-toastification'
import { Chart as ChartJS } from 'chart.js'

import '@/assets/styles/main.css'
import '@/assets/styles/tailwind.css'
import 'vue-toastification/dist/index.css'

// gris neutres lisibles en clair comme en sombre
ChartJS.defaults.color = '#7d8890'
ChartJS.defaults.borderColor = 'rgba(125, 136, 144, 0.2)'
ChartJS.defaults.font.family = 'Barlow'

const app = createApp(App)

app.use(createPinia()).use(Primevue).use(router).use(MotionPlugin).use(Toast).mount('#app')

// 🔥 PWA : gestion des mises à jour
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    // Ici tu peux :
    // - soit recharger automatiquement :
    updateSW(true)

    // - soit plus tard remplacer par un toast "Nouvelle version dispo – Recharger ?"
  },
  onOfflineReady() {
    // Optionnel : tu peux mettre un toast "L’app est prête à fonctionner hors ligne"
    console.log('L’app est prête à fonctionner hors ligne')
  },
})
