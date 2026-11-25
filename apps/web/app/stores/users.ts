import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { ManagedUser, NewUserInput, UserChanges } from '~/types/auth'

export const useUsersStore = defineStore('users', () => {
  const api = useApi()

  const items = ref<ManagedUser[]>([])
  const loading = ref(false)
  const error = ref('')

  function byStatusAndName(a: ManagedUser, b: ManagedUser) {
    if (a.active !== b.active) return a.active ? -1 : 1
    return a.name.localeCompare(b.name)
  }

  async function load() {
    loading.value = true
    error.value = ''
    try {
      items.value = await api.get<ManagedUser[]>('/users')
    } catch (err) {
      error.value = readableError(err)
    } finally {
      loading.value = false
    }
  }

  async function create(input: NewUserInput) {
    const user = await api.post<ManagedUser>('/users', input)
    items.value = [...items.value, user].sort(byStatusAndName)
    return user
  }

  async function update(id: number, changes: UserChanges) {
    const user = await api.patch<ManagedUser>(`/users/${id}`, changes)
    items.value = items.value.map((item) => (item.id === id ? user : item)).sort(byStatusAndName)
    return user
  }

  return { items, loading, error, load, create, update }
})
