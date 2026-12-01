<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useProductsStore } from '~/stores/products'
import type { Product } from '~/types/inventory'

const auth = useAuthStore()
const store = useProductsStore()

const showForm = ref(false)
const editing = ref<Product | null>(null)
const search = ref('')
const notice = ref('')
const actionError = ref('')
const changingId = ref<number | null>(null)

let searchTimer: ReturnType<typeof setTimeout> | undefined

onMounted(() => store.load())

onBeforeUnmount(() => clearTimeout(searchTimer))

watch(search, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => store.load(value.trim()), 300)
})

function openNew() {
  notice.value = ''
  actionError.value = ''
  editing.value = null
  showForm.value = true
}

function openEdit(product: Product) {
  notice.value = ''
  actionError.value = ''
  editing.value = product
  showForm.value = true
  window.scrollTo({ top: 0 })
}

function closeForm() {
  showForm.value = false
  editing.value = null
}

function onSaved(product: Product, created: boolean) {
  closeForm()
  notice.value = created
    ? `Se dio de alta ${product.name} (${product.sku}).`
    : `Se guardaron los cambios de ${product.name} (${product.sku}).`
}

async function toggleActive(product: Product) {
  notice.value = ''
  actionError.value = ''
  changingId.value = product.id
  try {
    const updated = await store.update(product.id, { active: !product.active })
    notice.value = updated.active
      ? `${updated.name} quedó activo.`
      : `${updated.name} quedó inactivo. Ya no aparece en entradas y salidas ni en alertas.`
  } catch (err) {
    actionError.value = readableError(err)
  } finally {
    changingId.value = null
  }
}

function stateOf(product: Product) {
  if (!product.active) return 'inactivo'
  if (product.stock === 0) return 'agotado'
  if (product.min_stock > 0 && product.stock <= product.min_stock) return 'bajo'
  return 'disponible'
}
</script>

<template>
  <div>
    <PageHeader
      title="Productos"
      :description="auth.isAdmin ? 'Consulta el catálogo, da de alta productos y edita sus datos.' : 'Consulta el catálogo de productos.'"
    >
      <template #actions>
        <button v-if="auth.isAdmin && !showForm" type="button" class="btn-primario" @click="openNew">
          Nuevo producto
        </button>
      </template>
    </PageHeader>

    <ProductForm
      v-if="showForm"
      :key="editing?.id ?? 'nuevo'"
      :product="editing"
      @saved="onSaved"
      @cancel="closeForm"
    />

    <p v-if="notice" class="panel mb-6 border-l-4 border-l-montacargas px-5 py-3" role="status">
      {{ notice }}
    </p>

    <p v-if="actionError" class="panel mb-6 px-5 py-3 font-semibold text-alerta" role="alert">
      {{ actionError }}
    </p>

    <div class="mb-5 max-w-sm">
      <label class="etiqueta" for="product-search">Buscar por nombre o SKU</label>
      <input id="product-search" v-model="search" class="campo" type="search" autocomplete="off">
      <p class="mt-1 h-5 text-sm text-acero" role="status">
        {{ store.loading && store.items.length > 0 ? 'Buscando…' : '' }}
      </p>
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

    <div v-else class="panel relative overflow-x-auto">
      <table class="w-full min-w-[760px] text-left">
        <thead class="border-b border-linea text-sm text-acero">
          <tr>
            <th class="px-5 py-3 font-semibold">SKU</th>
            <th class="px-5 py-3 font-semibold">Producto</th>
            <th class="px-5 py-3 font-semibold">Categoría</th>
            <th class="px-5 py-3 text-right font-semibold">Stock</th>
            <th class="px-5 py-3 text-right font-semibold">Mínimo</th>
            <th class="px-5 py-3 font-semibold">Estado</th>
            <th v-if="auth.isAdmin" class="px-5 py-3"><span class="sr-only">Acciones</span></th>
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
              <span v-if="stateOf(product) === 'inactivo'" class="text-acero">Inactivo</span>
              <span
                v-else-if="stateOf(product) === 'agotado'"
                class="inline-block rounded-sm border-2 border-alerta px-2 py-0.5 text-sm font-semibold text-alerta"
              >
                Agotado
              </span>
              <span
                v-else-if="stateOf(product) === 'bajo'"
                class="inline-block rounded-sm bg-montacargas px-2 py-0.5 text-sm font-semibold"
              >
                Stock bajo
              </span>
              <span v-else>Disponible</span>
            </td>
            <td v-if="auth.isAdmin" class="whitespace-nowrap px-5 py-3 text-right">
              <button type="button" class="font-semibold underline" @click="openEdit(product)">
                Editar<span class="sr-only"> {{ product.name }}</span>
              </button>
              <button
                type="button"
                class="ml-4 font-semibold underline"
                :disabled="changingId === product.id"
                @click="toggleActive(product)"
              >
                {{ product.active ? 'Desactivar' : 'Activar' }}<span class="sr-only"> {{ product.name }}</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>