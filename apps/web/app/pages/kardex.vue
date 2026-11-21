<script setup lang="ts">
import { useMovementsStore } from '~/stores/movements'
import { useProductsStore } from '~/stores/products'
import type { MovementType } from '~/types/inventory'

const route = useRoute()
const products = useProductsStore()
const store = useMovementsStore()

const productId = ref(0)
const type = ref<'' | MovementType>('')

const selected = computed(() => products.items.find((product) => product.id === productId.value))

onMounted(async () => {
  await products.load()
  const fromLink = Number(route.query.product)
  if (Number.isInteger(fromLink) && products.items.some((product) => product.id === fromLink)) {
    productId.value = fromLink
  }
})

onBeforeUnmount(() => store.clear())

watch([productId, type], () => {
  if (productId.value) {
    store.load(productId.value, type.value || undefined)
  } else {
    store.clear()
  }
})

function formatDate(value: string) {
  return new Date(value).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })
}
</script>

<template>
  <div>
    <PageHeader
      title="Kardex"
      description="Historial de entradas y salidas de cada producto."
    />

    <div class="mb-6 grid max-w-3xl gap-5 md:grid-cols-3">
      <div class="md:col-span-2">
        <label class="etiqueta" for="kardex-product">Producto</label>
        <select id="kardex-product" v-model.number="productId" class="campo">
          <option :value="0" disabled>Elige un producto</option>
          <option v-for="product in products.items" :key="product.id" :value="product.id">
            {{ product.sku }} - {{ product.name }}
          </option>
        </select>
      </div>
      <div>
        <label class="etiqueta" for="kardex-type">Mostrar</label>
        <select id="kardex-type" v-model="type" class="campo">
          <option value="">Todos</option>
          <option value="entrada">Solo entradas</option>
          <option value="salida">Solo salidas</option>
        </select>
      </div>
    </div>

    <p v-if="selected" class="mb-5 text-acero">
      Existencia actual: <strong class="text-tinta">{{ selected.stock }}</strong>. Mínimo: {{ selected.min_stock }}.
    </p>

    <p v-if="products.error" class="panel mb-6 p-6 font-semibold text-alerta" role="alert">
      {{ products.error }}
    </p>

    <div v-if="!productId" class="panel max-w-xl p-6">
      <p class="font-display text-2xl font-semibold">Elige un producto</p>
      <p class="mt-2 text-acero">Aquí aparecerá su historial de entradas y salidas, del más reciente al más antiguo.</p>
    </div>

    <div v-else-if="store.error" class="panel p-6" role="alert">
      <p class="font-display text-2xl font-semibold">No se pudo cargar el kardex</p>
      <p class="mt-2 text-acero">{{ store.error }}</p>
      <button type="button" class="btn-secundario mt-4" @click="store.load(productId, type || undefined)">
        Intentar de nuevo
      </button>
    </div>

    <p v-else-if="store.loading && store.items.length === 0" class="text-acero">
      Cargando movimientos…
    </p>

    <div v-else-if="store.items.length === 0" class="panel max-w-xl p-6">
      <p class="font-display text-2xl font-semibold">Sin movimientos</p>
      <p class="mt-2 text-acero">
        {{ type ? 'Este producto no tiene movimientos de ese tipo.' : 'Este producto todavía no tiene movimientos.' }}
      </p>
    </div>

    <template v-else>
      <div class="panel overflow-x-auto">
        <table class="w-full min-w-[680px] text-left">
          <thead class="border-b border-linea text-sm text-acero">
            <tr>
              <th class="px-5 py-3 font-semibold">Fecha</th>
              <th class="px-5 py-3 font-semibold">Tipo</th>
              <th class="px-5 py-3 text-right font-semibold">Cantidad</th>
              <th class="px-5 py-3 text-right font-semibold">Saldo</th>
              <th class="px-5 py-3 font-semibold">Usuario</th>
              <th class="px-5 py-3 font-semibold">Nota</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-linea">
            <tr v-for="movement in store.items" :key="movement.id">
              <td class="whitespace-nowrap px-5 py-3">{{ formatDate(movement.created_at) }}</td>
              <td class="px-5 py-3">{{ movement.type === 'entrada' ? 'Entrada' : 'Salida' }}</td>
              <td class="px-5 py-3 text-right font-semibold">
                {{ movement.type === 'entrada' ? '+' : '-' }}{{ movement.quantity }}
              </td>
              <td class="px-5 py-3 text-right font-display text-xl font-semibold">{{ movement.balance }}</td>
              <td class="px-5 py-3">{{ movement.user_name }}</td>
              <td class="px-5 py-3 text-acero">{{ movement.note }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="store.items.length >= store.limit" class="mt-3 text-sm text-acero">
        Se muestran los últimos {{ store.limit }} movimientos.
      </p>
    </template>
  </div>
</template>