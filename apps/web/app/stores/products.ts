import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Product, ProductInput } from '~/types/inventory'

export const useProductsStore = defineStore('products', () => {
  const api = useApi()

  const items = ref<Product[]>([])
  const loading = ref(false)
  const error = ref('')

  let lastRequest = 0

  async function load(search = '') {
    const request = ++lastRequest
    loading.value = true
    error.value = ''
    try {
      const result = await api.get<Product[]>('/products', { search: search || undefined })
      if (request === lastRequest) items.value = result
    } catch (err) {
      if (request === lastRequest) error.value = readableError(err)
    } finally {
      if (request === lastRequest) loading.value = false
    }
  }

  async function create(input: ProductInput) {
    const product = await api.post<Product>('/products', input)
    items.value = [...items.value, product].sort((a, b) => a.name.localeCompare(b.name))
    return product
  }

  return { items, loading, error, load, create }
})