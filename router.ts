import { createRouter, createWebHistory } from 'vue-router'
import Charts from '@/Views/Charts.vue'
import Add from '@/Views/Add.vue'
import Workout from '@/Views/Workout.vue'
import Bilan from '@/Views/Bilan.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'Home', component: Bilan },
    { path: '/add', component: Add },
    { path: '/workout', component: Workout },
    { path: '/history', redirect: '/stats?tab=history' },
    { path: '/stats', component: Charts },
    {
      path: '/spectator',
      alias: '/portfolio',
      component: () => import('@/Views/Spectator.vue'),
      meta: { public: true },
    },
    { path: '/bilan', redirect: '/' },
    // URL inconnue : accueil plutôt qu'une page blanche
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
