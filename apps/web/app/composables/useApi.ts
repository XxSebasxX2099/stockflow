import { useAuthStore } from '~/stores/auth'

interface ApiResponse<T> {
  data: T
}

interface ApiErrorBody {
  error?: {
    message?: string
    details?: { path: string; message: string }[]
  }
}

type Method = 'GET' | 'POST' | 'PATCH'

export function useApi() {
  const config = useRuntimeConfig()
  const baseURL = `${String(config.public.apiBase).replace(/\/$/, '')}/api`

  async function request<T>(path: string, method: Method, options: { body?: object; query?: object } = {}) {
    const auth = useAuthStore()
    const headers: Record<string, string> = {}
    if (auth.token) headers.Authorization = `Bearer ${auth.token}`

    try {
      const response = await $fetch<ApiResponse<T>>(path, { baseURL, method, headers, ...options })
      return response.data
    } catch (error) {
      const status = (error as { status?: number }).status
      if (status === 401 && path !== '/auth/login' && auth.token) {
        auth.logout()
        await navigateTo({ path: '/login', query: { expired: '1' } })
      }
      throw error
    }
  }

  function get<T>(path: string, query?: Record<string, string | number | undefined>) {
    return request<T>(path, 'GET', { query })
  }

  function post<T>(path: string, body: object) {
    return request<T>(path, 'POST', { body })
  }

  function patch<T>(path: string, body: object) {
    return request<T>(path, 'PATCH', { body })
  }

  return { get, post, patch }
}

export function readableError(error: unknown) {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const body = (error as { data?: ApiErrorBody }).data
    const detail = body?.error?.details?.[0]?.message
    if (detail) return detail
    if (body?.error?.message) return body.error.message
  }
  return 'No se pudo conectar con la API. Revisa que esté encendida.'
}
