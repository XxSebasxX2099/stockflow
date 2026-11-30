<script setup lang="ts">
import { useMovementsStore } from '~/stores/movements'
import { useProductsStore } from '~/stores/products'
import type { MovementType } from '~/types/inventory'

const route = useRoute()
const products = useProductsStore()
const store = useMovementsStore()

const productId = ref(0)
const type = ref<'' | MovementType>('')
const starting = ref(true)

const selected = computed(() => products.items.find((product) => product.id === productId.value))

function reload() {
  store.load(productId.value || undefined, type.value || undefined)
}

onMounted(async () => {
  await products.load()
  const fromLink = Number(route.query.product)
  if (Number.isInteger(fromLink) && products.items.some((product) => product.id === fromLink)) {
    productId.value = fromLink
  }
  reload()
  starting.value = false
})

onBeforeUnmount(() => store.clear())

watch([productId, type], reload)

function formatDate(value: string) {
  return new Date(value).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })
}
</script>

<template>
  <div>
    <PageHeader
      title="Kardex"
      description="Historial de entradas y salidas, del movimiento más reciente al más antiguo."
    />

    <div class="mb-6 grid max-w-3xl gap-5 md:grid-cols-3">
      <div class="md:col-span-2">
        <label class="etiqueta" for="kardex-product">Producto</label>
        <select id="kardex-product" v-model.number="productId" class="campo">
          <option :value="0">Todos los productos</option>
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

    <div v-if="store.error" class="panel p-6" role="alert">
      <p class="font-display text-2xl font-semibold">No se pudo cargar el kardex</p>
      <p class="mt-2 text-acero">{{ store.error }}</p>
      <button type="button" class="btn-secundario mt-4" @click="reload">Intentar de nuevo</button>
    </div>

    <p v-else-if="(starting || store.loading) && store.items.length === 0" class="text-acero">
      Cargando movimientos…
    </p>

    <div v-else-if="store.items.length === 0" class="panel max-w-xl p-6">
      <p class="font-display text-2xl font-semibold">Sin movimientos</p>
      <p class="mt-2 text-acero">
        {{ type ? 'No hay movimientos de ese tipo.' : 'Todavía no hay movimientos.' }}
      </p>
    </div>

    <template v-else>
      <div class="panel relative overflow-x-auto">
        <table class="w-full min-w-[720px] text-left">
          <thead class="border-b border-linea text-sm text-acero">
            <tr>
              <th class="px-5 py-3 font-semibold">Fecha</th>
              <th v-if="!productId" class="px-5 py-3 font-semibold">Producto</th>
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
              <td v-if="!productId" class="px-5 py-3">
                <span class="font-semibold">{{ movement.product_sku }}</span>
                <span class="block text-sm text-acero">{{ movement.product_name }}</span>
              </td>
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
      <p class="mt-3 text-sm text-acero">
        El saldo es la existencia de ese producto justo después del movimiento.
        <template v-if="store.items.length >= store.limit">
          Se muestran los últimos {{ store.limit }} movimientos.
        </template>
      </p>
    </template>
  </div>
</template>