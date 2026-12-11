import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { getCookie } from '../utils/cookies'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
    },
      name: 'register',
    {
      // Ancienne route du scaffold, conservée pour ne pas casser les liens existants
      path: '/signin',
      redirect: '/login',
    },
    {
      path: '/servers',
      name: 'servers',
      component: () => import('../views/PublicServersView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/servers/private/add',
      name: 'private-server-add',
      component: () => import('../views/PrivateServerAddView.vue'),
      meta: { requiresAuth: true },
    },
  ],
})

// Guard de navigation : sans cookie « jwt », on renvoie vers /login
// (en mémorisant la page demandée pour y revenir après connexion).
router.beforeEach((to) => {
  const isAuthenticated = Boolean(getCookie('jwt'))

  if (to.meta.requiresAuth && !isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'login' && isAuthenticated) {
    return { name: 'servers' }
  }
})

export default router
