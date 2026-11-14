import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Product, ProductInput } from '~/types/inventory'

export const useProductsStore = defineStore('products', () => {
  const api = useApi()

  const items = ref<Product[]>([])
  const loading = ref(false)
  const error = ref('')

  async function load(search = '') {
    loading.value = true
    error.value = ''
    try {
      items.value = await api.get<Product[]>('/products', { search: search || undefined })
    } catch (err) {
      error.value = readableError(err)
    } finally {
      loading.value = false
    }
  }

  async function create(input: ProductInput) {
    const product = await api.post<Product>('/products', input)
    items.value = [...items.value, product].sort((a, b) => a.name.localeCompare(b.name))
    return product
  }

  return { items, loading, error, load, create }
})
