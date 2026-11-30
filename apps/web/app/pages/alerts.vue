<script setup lang="ts">
import { useAlertsStore } from '~/stores/alerts'

const store = useAlertsStore()

const soldOut = computed(() => store.items.filter((alert) => alert.level === 'agotado').length)
const low = computed(() => store.items.length - soldOut.value)

onMounted(() => store.load())
</script>

<template>
  <div>
    <PageHeader
      title="Alertas"
      description="Productos agotados o en su nivel mínimo de existencia."
    >
      <template #actions>
        <button type="button" class="btn-secundario" :disabled="store.loading" @click="store.load()">
          {{ store.loading ? 'Actualizando…' : 'Actualizar' }}
        </button>
      </template>
    </PageHeader>

    <div v-if="store.error" class="panel p-6" role="alert">
      <p class="font-display text-2xl font-semibold">No se pudieron cargar las alertas</p>
      <p class="mt-2 text-acero">{{ store.error }}</p>
      <button type="button" class="btn-secundario mt-4" @click="store.load()">
        Intentar de nuevo
      </button>
    </div>

    <p v-else-if="store.loading && store.items.length === 0" class="text-acero">
      Cargando alertas…
    </p>

    <div v-else-if="store.items.length === 0" class="panel max-w-xl p-6">
      <p class="font-display text-2xl font-semibold">Todo en orden</p>
      <p class="mt-2 text-acero">
        Ningún producto está agotado ni en su nivel mínimo.
      </p>
    </div>

    <template v-else>
      <p class="mb-5 text-acero">
        Agotados: <strong class="text-tinta">{{ soldOut }}</strong>.
        Con existencia baja: <strong class="text-tinta">{{ low }}</strong>.
      </p>

      <div class="panel relative overflow-x-auto">
        <table class="w-full min-w-[720px] text-left">
          <thead class="border-b border-linea text-sm text-acero">
            <tr>
              <th class="px-5 py-3 font-semibold">Producto</th>
              <th class="px-5 py-3 font-semibold">Categoría</th>
              <th class="px-5 py-3 text-right font-semibold">Existencia</th>
              <th class="px-5 py-3 text-right font-semibold">Mínimo</th>
              <th class="px-5 py-3 text-right font-semibold">Faltan</th>
              <th class="px-5 py-3 font-semibold">Estado</th>
              <th class="px-5 py-3"><span class="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-linea">
            <tr v-for="alert in store.items" :key="alert.id">
              <td class="px-5 py-3">
                <span class="font-semibold">{{ alert.sku }}</span>
                <span class="block text-sm text-acero">{{ alert.name }}</span>
              </td>
              <td class="px-5 py-3">{{ alert.category_name }}</td>
              <td class="px-5 py-3 text-right font-display text-xl font-semibold">{{ alert.stock }}</td>
              <td class="px-5 py-3 text-right text-acero">{{ alert.min_stock }}</td>
              <td class="px-5 py-3 text-right font-semibold">{{ alert.missing }}</td>
              <td class="px-5 py-3">
                <span
                  v-if="alert.level === 'agotado'"
                  class="inline-block rounded-sm border-2 border-alerta px-2 py-0.5 text-sm font-semibold text-alerta"
                >
                  Agotado
                </span>
                <span
                  v-else
                  class="inline-block rounded-sm bg-montacargas px-2 py-0.5 text-sm font-semibold"
                >
                  Stock bajo
                </span>
              </td>
              <td class="px-5 py-3 text-right">
                <NuxtLink
                  :to="{ path: '/kardex', query: { product: alert.id } }"
                  class="font-semibold underline"
                >
                  Ver kardex<span class="sr-only"> de {{ alert.name }}</span>
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="mt-3 text-sm text-acero">
        Faltan: unidades que hacen falta para llegar al mínimo.
      </p>
    </template>
  </div>
</template>