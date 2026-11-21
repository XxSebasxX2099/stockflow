import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Movement, MovementInput, MovementType } from '~/types/inventory'

const LIMIT = 50

export const useMovementsStore = defineStore('movements', () => {
  const api = useApi()

  const items = ref<Movement[]>([])
  const loading = ref(false)
  const error = ref('')

  let lastRequest = 0

    async function load(productId?: number, type?: MovementType) {
    const request = ++lastRequest
    loading.value = true
    error.value = ''
    try {
        const data = await api.get<Movement[]>('/movements', {
        product_id: productId,
        type,
        limit: LIMIT,
      })
      if (request === lastRequest) items.value = data
    } catch (err) {
      if (request === lastRequest) {
        items.value = []
        error.value = readableError(err)
      }
    } finally {
      if (request === lastRequest) loading.value = false
    }
  }

  function clear() {
    lastRequest += 1
    items.value = []
    error.value = ''
    loading.value = false
  }

  function register(input: MovementInput) {
    return api.post<Movement>('/movements', input)
  }

  return { items, loading, error, limit: LIMIT, load, clear, register }
})