<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useCategoriesStore } from '~/stores/categories'
import { useReportsStore } from '~/stores/reports'
import { statusLabels, type InventoryReport, type InventoryReportRow } from '~/types/reports'

const store = useReportsStore()
const categories = useCategoriesStore()

const categoryId = ref<number | ''>('')

const report = computed(() => store.inventory)

const generatedAt = computed(() => {
  if (!report.value) return ''
  return new Date(report.value.generated_at).toLocaleString('es-MX', {
    dateStyle: 'long',
    timeStyle: 'short',
  })
})

const tarjetas = computed(() => {
  if (!report.value) return []
  const { summary } = report.value
  return [
    { titulo: 'Productos activos', valor: summary.products, aviso: false },
    { titulo: 'Unidades en almacén', valor: summary.units, aviso: false },
    { titulo: 'Con stock bajo', valor: summary.low_stock, aviso: summary.low_stock > 0 },
    { titulo: 'Agotados', valor: summary.out_of_stock, aviso: summary.out_of_stock > 0 },
  ]
})

function reload() {
  store.loadInventory(categoryId.value || undefined)
}

function statusText(row: InventoryReportRow) {
  if (row.status === 'ok' && row.stock === 0) return 'Sin existencia'
  return statusLabels[row.status]
}

function csvCell(value: string | number) {
  let text = String(value)
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function downloadCsv(data: InventoryReport) {
  const header = ['SKU', 'Producto', 'Categoría', 'Existencia', 'Mínimo', 'Estado']
  const rows = data.products.map((row) => [
    row.sku,
    row.name,
    row.category_name,
    row.stock,
    row.min_stock,
    statusText(row),
  ])
  const content = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')

  const blob = new Blob(['﻿' + content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  const fecha = new Date(data.generated_at)
  const dia = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
  link.download = `reporte-inventario-${dia}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

watch(categoryId, reload)

onMounted(() => {
  reload()
  if (categories.items.length === 0) categories.load()
})
</script>

<template>
  <div>
    <PageHeader title="Reporte de inventario" description="Existencias actuales de todo el almacén.">
      <template #actions>
        <button
          type="button"
          class="btn-primario"
          :disabled="!report || report.products.length === 0"
          @click="report && downloadCsv(report)"
        >
          Descargar CSV
        </button>
      </template>
    </PageHeader>

    <div class="mb-6 max-w-xs">
      <label class="etiqueta" for="report-category">Categoría</label>
      <select id="report-category" v-model="categoryId" class="campo">
        <option value="">Todas las categorías</option>
        <option v-for="category in categories.items" :key="category.id" :value="category.id">
          {{ category.name }}
        </option>
      </select>
    </div>

    <div v-if="store.error" class="panel p-6" role="alert">
      <p class="font-display text-2xl font-semibold">No se pudo generar el reporte</p>
      <p class="mt-2 text-acero">{{ store.error }}</p>
      <button type="button" class="btn-secundario mt-4" @click="reload">Intentar de nuevo</button>
    </div>

    <p v-else-if="!report" class="text-acero">Generando reporte…</p>

    <div v-else :class="{ 'opacity-60': store.loading }">
      <p class="mb-4 text-sm text-acero">Generado el {{ generatedAt }}</p>

      <ul class="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <li
          v-for="tarjeta in tarjetas"
          :key="tarjeta.titulo"
          class="panel p-5"
          :class="{ 'border-l-4 border-l-montacargas': tarjeta.aviso }"
        >
          <span class="block text-sm text-acero">{{ tarjeta.titulo }}</span>
          <span class="mt-1 block font-display text-4xl font-bold">{{ tarjeta.valor }}</span>
        </li>
      </ul>

      <div v-if="report.products.length === 0" class="panel max-w-xl p-6">
        <p class="font-display text-2xl font-semibold">No hay productos para mostrar</p>
        <p class="mt-2 text-acero">
          {{ categoryId ? 'Esta categoría todavía no tiene productos activos.' : 'Todavía no hay productos activos en el almacén.' }}
        </p>
      </div>

      <template v-else>
        <h2 v-if="!categoryId" class="mb-3 font-display text-2xl font-semibold">Por categoría</h2>
        <div v-if="!categoryId" class="panel relative mb-8 overflow-x-auto">
          <table class="w-full min-w-[560px] text-left">
            <thead class="border-b border-linea text-sm text-acero">
              <tr>
                <th class="px-5 py-3 font-semibold">Categoría</th>
                <th class="px-5 py-3 text-right font-semibold">Productos</th>
                <th class="px-5 py-3 text-right font-semibold">Unidades</th>
                <th class="px-5 py-3 text-right font-semibold">Stock bajo</th>
                <th class="px-5 py-3 text-right font-semibold">Agotados</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-linea">
              <tr v-for="category in report.categories" :key="category.category_id">
                <td class="px-5 py-3 font-semibold">{{ category.category_name }}</td>
                <td class="px-5 py-3 text-right">{{ category.products }}</td>
                <td class="px-5 py-3 text-right font-display text-xl font-semibold">{{ category.units }}</td>
                <td class="px-5 py-3 text-right" :class="{ 'font-semibold': category.low_stock > 0 }">
                  {{ category.low_stock }}
                </td>
                <td class="px-5 py-3 text-right" :class="{ 'font-semibold text-alerta': category.out_of_stock > 0 }">
                  {{ category.out_of_stock }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 class="mb-3 font-display text-2xl font-semibold">Existencias por producto</h2>
        <div class="panel relative overflow-x-auto">
          <table class="w-full min-w-[640px] text-left">
            <thead class="border-b border-linea text-sm text-acero">
              <tr>
                <th class="px-5 py-3 font-semibold">SKU</th>
                <th class="px-5 py-3 font-semibold">Producto</th>
                <th class="px-5 py-3 font-semibold">Categoría</th>
                <th class="px-5 py-3 text-right font-semibold">Existencia</th>
                <th class="px-5 py-3 text-right font-semibold">Mínimo</th>
                <th class="px-5 py-3 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-linea">
              <tr v-for="row in report.products" :key="row.id">
                <td class="whitespace-nowrap px-5 py-3 font-semibold">{{ row.sku }}</td>
                <td class="px-5 py-3">{{ row.name }}</td>
                <td class="px-5 py-3">{{ row.category_name }}</td>
                <td class="px-5 py-3 text-right font-display text-xl font-semibold">{{ row.stock }}</td>
                <td class="px-5 py-3 text-right text-acero">{{ row.min_stock }}</td>
                <td class="px-5 py-3">
                  <span
                    v-if="row.status === 'agotado'"
                    class="inline-block rounded-sm bg-alerta px-2 py-0.5 text-sm font-semibold text-white"
                  >
                    {{ statusLabels[row.status] }}
                  </span>
                  <span
                    v-else-if="row.status === 'bajo'"
                    class="inline-block rounded-sm bg-montacargas px-2 py-0.5 text-sm font-semibold"
                  >
                    {{ statusLabels[row.status] }}
                  </span>
                  <span v-else :class="{ 'text-acero': row.stock === 0 }">{{ statusText(row) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>
  </div>
</template>
