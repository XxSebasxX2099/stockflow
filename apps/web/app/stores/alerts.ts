import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { StockAlert } from '~/types/inventory'

export const useAlertsStore = defineStore('alerts', () => {
  const api = useApi()

  const items = ref<StockAlert[]>([])
  const loading = ref(false)
  const error = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    try {
      items.value = await api.get<StockAlert[]>('/alerts')
    } catch (err) {
      error.value = readableError(err)
    } finally {
      loading.value = false
    }
  }

  return { items, loading, error, load }
})