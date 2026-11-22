<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useProductsStore } from '~/stores/products'
import type { Product } from '~/types/inventory'

const auth = useAuthStore()
const store = useProductsStore()

const showForm = ref(false)
const search = ref('')
const notice = ref('')

let searchTimer: ReturnType<typeof setTimeout> | undefined

onMounted(() => store.load())

watch(search, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => store.load(value.trim()), 300)
})

function openForm() {
  notice.value = ''
  showForm.value = true
}

function onSaved(product: Product) {
  showForm.value = false
  notice.value = `Se dio de alta ${product.name} (${product.sku}).`
}

function isLow(product: Product) {
  return product.stock <= product.min_stock
}
</script>

<template>
  <div>
    <PageHeader
      title="Productos"
      description="Consulta el catálogo y da de alta productos nuevos."
    >
      <template #actions>
        <button v-if="auth.isAdmin && !showForm" type="button" class="btn-primario" @click="openForm">
          Nuevo producto
        </button>
      </template>
    </PageHeader>

    <ProductForm v-if="showForm" @saved="onSaved" @cancel="showForm = false" />

    <p v-if="notice" class="panel mb-6 border-l-4 border-l-montacargas px-5 py-3" role="status">
      {{ notice }}
    </p>

    <div class="mb-5 max-w-sm">
      <label class="etiqueta" for="product-search">Buscar por nombre o SKU</label>
      <input id="product-search" v-model="search" class="campo" type="search" autocomplete="off">
    </div>

    <div v-if="store.error" class="panel p-6" role="alert">
      <p class="font-display text-2xl font-semibold">No se pudieron cargar los productos</p>
      <p class="mt-2 text-acero">{{ store.error }}</p>
      <button type="button" class="btn-secundario mt-4" @click="store.load(search.trim())">
        Intentar de nuevo
      </button>
    </div>

    <p v-else-if="store.loading && store.items.length === 0" class="text-acero">
      Cargando productos…
    </p>

    <div v-else-if="store.items.length === 0" class="panel max-w-xl p-6">
      <p class="font-display text-2xl font-semibold">
        {{ search ? 'Ningún producto coincide' : 'Todavía no hay productos' }}
      </p>
      <p class="mt-2 text-acero">
        {{ search ? 'Prueba con otro nombre o SKU.' : auth.isAdmin ? 'Usa el botón Nuevo producto para dar de alta el primero.' : 'El administrador todavía no da de alta productos.' }}
      </p>
    </div>

    <div v-else class="panel overflow-x-auto">
      <table class="w-full min-w-[640px] text-left">
        <thead class="border-b border-linea text-sm text-acero">
          <tr>
            <th class="px-5 py-3 font-semibold">SKU</th>
            <th class="px-5 py-3 font-semibold">Producto</th>
            <th class="px-5 py-3 font-semibold">Categoría</th>
            <th class="px-5 py-3 text-right font-semibold">Stock</th>
            <th class="px-5 py-3 text-right font-semibold">Mínimo</th>
            <th class="px-5 py-3 font-semibold">Estado</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-linea">
          <tr v-for="product in store.items" :key="product.id">
            <td class="whitespace-nowrap px-5 py-3 font-semibold">{{ product.sku }}</td>
            <td class="px-5 py-3">
              {{ product.name }}
              <span v-if="product.description" class="block text-sm text-acero">
                {{ product.description }}
              </span>
            </td>
            <td class="px-5 py-3">{{ product.category_name }}</td>
            <td class="px-5 py-3 text-right font-display text-xl font-semibold">
              {{ product.stock }}
            </td>
            <td class="px-5 py-3 text-right text-acero">{{ product.min_stock }}</td>
            <td class="px-5 py-3">
              <span v-if="!product.active" class="text-acero">Inactivo</span>
              <span
                v-else-if="isLow(product)"
                class="inline-block rounded-sm bg-montacargas px-2 py-0.5 text-sm font-semibold"
              >
                Stock bajo
              </span>
              <span v-else>Disponible</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
