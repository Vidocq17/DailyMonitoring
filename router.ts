import { createRouter, createWebHistory } from 'vue-router'
import History from '@/History.vue'
import Charts from '@/Views/Charts.vue'
import Add from '@/Views/Add.vue'
import Workout from '@/Views/Workout.vue'
import Homepage from '@/Views/Homepage.vue'
import Bilan from '@/Views/Bilan.vue'
// import WinterArc from '@/Views/WinterArc.vue'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'Home', component: Homepage },
  { path: '/add', component: Add },
  { path: '/workout', component: Workout },
  { path: '/history', component: History },
  { path: '/stats', component: Charts },
  { path: '/bilan', component: Bilan },
  // { path: '/winter-arc', component: WinterArc },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})
