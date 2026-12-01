<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useCategoriesStore } from '~/stores/categories'
import type { Category } from '~/types/inventory'

const auth = useAuthStore()
const store = useCategoriesStore()

const showForm = ref(false)
const editing = ref<Category | null>(null)
const search = ref('')
const notice = ref('')

let searchTimer: ReturnType<typeof setTimeout> | undefined

onMounted(() => store.load())

onBeforeUnmount(() => clearTimeout(searchTimer))

watch(search, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => store.load(value.trim()), 300)
})

function openNew() {
  notice.value = ''
  editing.value = null
  showForm.value = true
}

function openEdit(category: Category) {
  notice.value = ''
  editing.value = category
  showForm.value = true
  window.scrollTo({ top: 0 })
}

function closeForm() {
  showForm.value = false
  editing.value = null
}

function onSaved(category: Category, created: boolean) {
  closeForm()
  notice.value = created
    ? `Se dio de alta la categoría ${category.name}.`
    : `Se guardaron los cambios de ${category.name}.`
}
</script>

<template>
  <div>
    <PageHeader
      title="Categorías"
      description="Organiza los productos por tipo."
    >
      <template #actions>
        <button v-if="auth.isAdmin && !showForm" type="button" class="btn-primario" @click="openNew">
          Nueva categoría
        </button>
      </template>
    </PageHeader>

    <CategoryForm
      v-if="showForm"
      :key="editing?.id ?? 'nueva'"
      :category="editing"
      @saved="onSaved"
      @cancel="closeForm"
    />

    <p v-if="notice" class="panel mb-6 border-l-4 border-l-montacargas px-5 py-3" role="status">
      {{ notice }}
    </p>

    <div class="mb-5 max-w-sm">
      <label class="etiqueta" for="category-search">Buscar por nombre</label>
      <input id="category-search" v-model="search" class="campo" type="search" autocomplete="off">
      <p class="mt-1 h-5 text-sm text-acero" role="status">
        {{ store.loading && store.items.length > 0 ? 'Buscando…' : '' }}
      </p>
    </div>

    <div v-if="store.error" class="panel p-6" role="alert">
      <p class="font-display text-2xl font-semibold">No se pudieron cargar las categorías</p>
      <p class="mt-2 text-acero">{{ store.error }}</p>
      <button type="button" class="btn-secundario mt-4" @click="store.load(search.trim())">
        Intentar de nuevo
      </button>
    </div>

    <p v-else-if="store.loading && store.items.length === 0" class="text-acero">
      Cargando categorías…
    </p>

    <div v-else-if="store.items.length === 0" class="panel max-w-xl p-6">
      <p class="font-display text-2xl font-semibold">
        {{ search ? 'Ninguna categoría coincide' : 'Todavía no hay categorías' }}
      </p>
      <p class="mt-2 text-acero">
        {{ search ? 'Prueba con otro nombre.' : auth.isAdmin ? 'Usa el botón Nueva categoría para crear la primera.' : 'El administrador todavía no crea categorías.' }}
      </p>
    </div>

    <div v-else class="panel relative overflow-x-auto">
      <table class="w-full min-w-[520px] text-left">
        <thead class="border-b border-linea text-sm text-acero">
          <tr>
            <th class="px-5 py-3 font-semibold">Categoría</th>
            <th class="px-5 py-3 text-right font-semibold">Productos</th>
            <th class="px-5 py-3"><span class="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-linea">
          <tr v-for="category in store.items" :key="category.id">
            <td class="px-5 py-3">
              <span class="font-semibold">{{ category.name }}</span>
              <span v-if="category.description" class="block text-sm text-acero">
                {{ category.description }}
              </span>
            </td>
            <td class="px-5 py-3 text-right font-display text-xl font-semibold">
              {{ category.product_count }}
            </td>
            <td class="px-5 py-3 text-right">
              <button v-if="auth.isAdmin" type="button" class="font-semibold underline" @click="openEdit(category)">
                Editar<span class="sr-only"> {{ category.name }}</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>