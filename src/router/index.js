import { createRouter, createWebHashHistory } from 'vue-router'

import DashboardView from '@/views/DashboardView.vue'
import AddFoodView from '@/views/AddFoodView.vue'
import ExerciseView from '@/views/ExerciseView.vue'
import FoodHistoryView from '@/views/FoodHistoryView.vue'
import ReportsView from '@/views/ReportsView.vue'
import ProfileView from '@/views/ProfileView.vue'
import SettingsView from '@/views/SettingsView.vue'

const routes = [
  {
    path: '/',
    name: 'dashboard',
    component: DashboardView,
    meta: { title: 'Dashboard' }
  },
  {
    path: '/add-food',
    name: 'add-food',
    component: AddFoodView,
    meta: { title: 'Add Food' }
  },
  {
    path: '/exercise',
    name: 'exercise',
    component: ExerciseView,
    meta: { title: 'Exercise & Activity' }
  },
  {
    path: '/history',
    name: 'history',
    component: FoodHistoryView,
    meta: { title: 'Food History' }
  },
  {
    path: '/reports',
    name: 'reports',
    component: ReportsView,
    meta: { title: 'Nutrition Reports' }
  },
  {
    path: '/profile',
    name: 'profile',
    component: ProfileView,
    meta: { title: 'User Profile' }
  },
  {
    path: '/settings',
    name: 'settings',
    component: SettingsView,
    meta: { title: 'Settings' }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

// Hash history ensures zero 404s on GitHub Pages without server rewrite rules
const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes
})

router.afterEach((to) => {
  const pageTitle = to.meta?.title ? `${to.meta.title} — NutriSattva` : 'NutriSattva'
  document.title = pageTitle
})

export default router
