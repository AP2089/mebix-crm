import { acceptHMRUpdate, defineStore } from 'pinia'
import type { AuthTokens, AuthUser } from '~/types/crm'

const ACCESS_KEY = 'mebix_crm_access'
const REFRESH_KEY = 'mebix_crm_refresh'
const USER_KEY = 'mebix_crm_user'

function readStorage<T>(key: string): T | null {
  if (!import.meta.client) return null
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function writeStorage(key: string, value: unknown) {
  if (!import.meta.client) return
  localStorage.setItem(key, JSON.stringify(value))
}

function removeStorage(...keys: string[]) {
  if (!import.meta.client) return
  for (const key of keys) localStorage.removeItem(key)
}

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)
  const user = ref<AuthUser | null>(null)
  const ready = ref(false)
  const loading = ref(false)
  let refreshPromise: Promise<boolean> | null = null

  const isAuthenticated = computed(() => Boolean(accessToken.value && user.value))
  const isStaff = computed(() => {
    const role = user.value?.role
    return role === 'ADMIN' || role === 'EDITOR' || role === 'GUEST'
  })
  const canWrite = computed(() => {
    const role = user.value?.role
    return role === 'ADMIN' || role === 'EDITOR'
  })
  const isReadOnly = computed(() => user.value?.role === 'GUEST')

  function hydrate() {
    if (!import.meta.client) return
    accessToken.value = readStorage<string>(ACCESS_KEY)
    refreshToken.value = readStorage<string>(REFRESH_KEY)
    user.value = readStorage<AuthUser>(USER_KEY)
    ready.value = true
  }

  function persist(tokens: AuthTokens) {
    accessToken.value = tokens.accessToken
    refreshToken.value = tokens.refreshToken
    user.value = tokens.user
    writeStorage(ACCESS_KEY, tokens.accessToken)
    writeStorage(REFRESH_KEY, tokens.refreshToken)
    writeStorage(USER_KEY, tokens.user)
  }

  function clear() {
    accessToken.value = null
    refreshToken.value = null
    user.value = null
    removeStorage(ACCESS_KEY, REFRESH_KEY, USER_KEY)
  }

  async function login(email: string, password: string) {
    loading.value = true
    try {
      const config = useRuntimeConfig()
      const data = await $fetch<AuthTokens>('/auth/login', {
        baseURL: config.public.baseURL as string,
        method: 'POST',
        body: { email, password },
      })

      if (
        data.user.role !== 'ADMIN' &&
        data.user.role !== 'EDITOR' &&
        data.user.role !== 'GUEST'
      ) {
        throw createError({ statusCode: 403, statusMessage: 'Доступ только для staff' })
      }

      persist(data)
      return data.user
    } finally {
      loading.value = false
    }
  }

  async function refreshSession(): Promise<boolean> {
    if (!refreshToken.value) return false
    if (refreshPromise) return refreshPromise

    refreshPromise = (async () => {
      try {
        const config = useRuntimeConfig()
        const data = await $fetch<AuthTokens>('/auth/refresh', {
          baseURL: config.public.baseURL as string,
          method: 'POST',
          body: { refreshToken: refreshToken.value },
        })
        persist(data)
        return true
      } catch {
        clear()
        return false
      } finally {
        refreshPromise = null
      }
    })()

    return refreshPromise
  }

  async function fetchMe() {
    if (!accessToken.value) return null
    const { apiClient } = useApi()
    try {
      const me = await apiClient<AuthUser>('/auth/me')
      user.value = me
      writeStorage(USER_KEY, me)
      return me
    } catch {
      return null
    }
  }

  async function logout(callApi = true) {
    const token = refreshToken.value
    clear()
    if (callApi && token) {
      try {
        const config = useRuntimeConfig()
        await $fetch('/auth/logout', {
          baseURL: config.public.baseURL as string,
          method: 'POST',
          body: { refreshToken: token },
        })
      } catch {
        // ignore logout errors
      }
    }
  }

  async function ensureSession() {
    if (!ready.value) hydrate()
    if (!accessToken.value && refreshToken.value) {
      await refreshSession()
    }
    if (accessToken.value && !user.value) {
      await fetchMe()
    }
    return isAuthenticated.value && isStaff.value
  }

  return {
    accessToken,
    refreshToken,
    user,
    ready,
    loading,
    isAuthenticated,
    isStaff,
    canWrite,
    isReadOnly,
    hydrate,
    login,
    logout,
    refreshSession,
    fetchMe,
    ensureSession,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
