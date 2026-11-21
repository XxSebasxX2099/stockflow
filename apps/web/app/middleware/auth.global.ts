import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()

  if (to.name === 'login') {
    return auth.isLoggedIn ? navigateTo('/') : undefined
  }

  if (!auth.isLoggedIn) {
    return navigateTo({ path: '/login', query: { next: to.fullPath } })
  }

  void auth.verify()
})
