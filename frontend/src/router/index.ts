/**
 * router/index.ts
 *
 * Automatic routes for `./src/pages/*.vue`
 */

// import { setupLayouts } from 'virtual:generated-layouts'
// import { routes } from 'vue-router/auto-routes'
// Composables
import { createRouter, createWebHistory } from 'vue-router'
import DefaultPage from '@/layouts/DefaultPage.vue'
import ChatPage from '@/pages/ChatPage.vue'
import Dashboard from '@/pages/Dashboard.vue'
import LoginPage from '@/pages/LoginPage.vue'
import RegisterPage from '@/pages/RegisterPage.vue'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', component: LoginPage },
    { path: '/register', component: RegisterPage },
    {
      path: '/',
      component: DefaultPage,
      children: [
        { path: '', component: Dashboard },
        { path: 'chat/:id', component: ChatPage, props: true },
      ],
    },
    { path: '/', redirect: '/login' },
  ],
})

router.beforeEach(to => {
  const auth = useAuthStore()
  console.log(auth.isAuthenticated)
  if (!auth.isAuthenticated && to.path === '/chat') {
    return '/login'
  }
  if (auth.isAuthenticated && ['/login', '/register'].includes(to.path)) {
    return '/chat'
  }
})

// Workaround for https://github.com/vitejs/vite/issues/11804
router.onError((err, to) => {
  if (err?.message?.includes?.('Failed to fetch dynamically imported module')) {
    if (localStorage.getItem('vuetify:dynamic-reload')) {
      console.error('Dynamic import error, reloading page did not fix it', err)
    } else {
      console.log('Reloading page to fix dynamic import error')
      localStorage.setItem('vuetify:dynamic-reload', 'true')
      location.assign(to.fullPath)
    }
  } else {
    console.error(err)
  }
})

router.isReady().then(() => {
  localStorage.removeItem('vuetify:dynamic-reload')
})

export default router
