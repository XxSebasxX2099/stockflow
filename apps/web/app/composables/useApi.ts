interface ApiResponse<T> {
  data: T
}

interface ApiErrorBody {
  error?: {
    message?: string
  }
}

export function useApi() {
  const config = useRuntimeConfig()
  const baseURL = `${String(config.public.apiBase).replace(/\/$/, '')}/api`

  async function get<T>(path: string, query?: Record<string, string | number | undefined>) {
    const response = await $fetch<ApiResponse<T>>(path, { baseURL, query })
    return response.data
  }

  async function post<T>(path: string, body: object) {
    const response = await $fetch<ApiResponse<T>>(path, { baseURL, method: 'POST', body })
    return response.data
  }

  async function patch<T>(path: string, body: object) {
    const response = await $fetch<ApiResponse<T>>(path, { baseURL, method: 'PATCH', body })
    return response.data
  }

  return { get, post, patch }
}

export function readableError(error: unknown) {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const body = (error as { data?: ApiErrorBody }).data
    if (body?.error?.message) return body.error.message
  }
  return 'No se pudo conectar con la API. Revisa que esté encendida.'
}
