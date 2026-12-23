import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from '../router'
import { registerSW } from 'virtual:pwa-register'
import Toast from 'vue-toastification'
import {
  Chart as ChartJS,
  Tooltip,
  Legend,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
} from 'chart.js'

import '@/assets/styles/main.css'
import 'vue-toastification/dist/index.css'

ChartJS.register(Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement)
// gris neutres lisibles en clair comme en sombre
ChartJS.defaults.color = '#7d8890'
ChartJS.defaults.borderColor = 'rgba(125, 136, 144, 0.2)'
ChartJS.defaults.font.family = 'Barlow'

createApp(App).use(createPinia()).use(router).use(Toast).mount('#app')

// autoUpdate : la nouvelle version s'active et recharge la page toute seule
registerSW({ immediate: true })
