import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Category, CategoryInput } from '~/types/inventory'

export const useCategoriesStore = defineStore('categories', () => {
  const api = useApi()

  const items = ref<Category[]>([])
  const loading = ref(false)
  const error = ref('')

  function byName(a: Category, b: Category) {
    return a.name.localeCompare(b.name)
  }

  async function load(search = '') {
    loading.value = true
    error.value = ''
    try {
      items.value = await api.get<Category[]>('/categories', { search: search || undefined })
    } catch (err) {
      error.value = readableError(err)
    } finally {
      loading.value = false
    }
  }

  async function create(input: CategoryInput) {
    const category = await api.post<Category>('/categories', input)
    items.value = [...items.value, category].sort(byName)
    return category
  }

  async function update(id: number, input: CategoryInput) {
    const category = await api.patch<Category>(`/categories/${id}`, input)
    items.value = items.value.map((item) => (item.id === id ? category : item)).sort(byName)
    return category
  }

  return { items, loading, error, load, create, update }
})