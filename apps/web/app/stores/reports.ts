import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { InventoryReport } from '~/types/reports'

export const useReportsStore = defineStore('reports', () => {
  const api = useApi()

  const inventory = ref<InventoryReport | null>(null)
  const loading = ref(false)
  const error = ref('')

  let lastRequest = 0

  async function loadInventory(categoryId?: number) {
    const request = ++lastRequest
    loading.value = true
    error.value = ''
    try {
      const data = await api.get<InventoryReport>('/reports/inventory', { category_id: categoryId })
      if (request === lastRequest) inventory.value = data
    } catch (err) {
      if (request === lastRequest) {
        inventory.value = null
        error.value = readableError(err)
      }
    } finally {
      if (request === lastRequest) loading.value = false
    }
  }

  return { inventory, loading, error, loadInventory }
})
