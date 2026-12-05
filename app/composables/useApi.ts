type QueryValue = string | number | boolean | undefined | null

function cleanQuery(query?: Record<string, QueryValue>) {
  const out: Record<string, string | number | boolean> = {}
  if (!query) return out
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === '') continue
    out[k] = v
  }
  return out
}

export function useApi() {
  const config = useRuntimeConfig()
  const baseURL = config.public.baseURL as string

  async function apiClient<T>(
    path: string,
    opts: {
      method?: string
      query?: Record<string, QueryValue>
      body?: unknown
      auth?: boolean
      headers?: Record<string, string>
      responseType?: 'json' | 'blob' | 'text'
    } = {},
  ): Promise<T> {
    const authStore = useAuthStore()
    const headers: Record<string, string> = {
      Accept: opts.responseType === 'blob' ? '*/*' : 'application/json',
      ...opts.headers,
    }

    if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json'
    }

    if (opts.auth !== false && authStore.accessToken) {
      headers.Authorization = `Bearer ${authStore.accessToken}`
    }

    const query = cleanQuery(opts.query)

    try {
      return await $fetch<T>(path, {
        baseURL,
        method: (opts.method as 'GET') || 'GET',
        query: Object.keys(query).length ? query : undefined,
        body: opts.body as BodyInit | Record<string, unknown> | null | undefined,
        headers,
        responseType: opts.responseType,
      })
    } catch (err: unknown) {
      const status = (err as { statusCode?: number; status?: number })?.statusCode
        ?? (err as { status?: number })?.status

      if (status === 401 && opts.auth !== false && authStore.refreshToken) {
        const ok = await authStore.refreshSession()
        if (ok && authStore.accessToken) {
          headers.Authorization = `Bearer ${authStore.accessToken}`
          return await $fetch<T>(path, {
            baseURL,
            method: (opts.method as 'GET') || 'GET',
            query: Object.keys(query).length ? query : undefined,
            body: opts.body as BodyInit | Record<string, unknown> | null | undefined,
            headers,
            responseType: opts.responseType,
          })
        }
        await authStore.logout(false)
        await navigateTo('/login')
      }
      throw err
    }
  }

  return { baseURL, apiClient }
}

export function formatPrice(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function formatShortDate(value: string | Date | null | undefined): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'short',
  }).format(new Date(value))
}
