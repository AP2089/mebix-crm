export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()

  if (!auth.ready) {
    auth.hydrate()
  }

  const ok = await auth.ensureSession()

  if (!ok) {
    if (to.path !== '/login') {
      return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
    }
    return
  }

  if (to.path === '/login') {
    return navigateTo('/')
  }
})
