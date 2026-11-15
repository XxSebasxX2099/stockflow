<script setup lang="ts">
import { useProductsStore } from '~/stores/products'
import type { Category, Product } from '~/types/inventory'

const emit = defineEmits<{
  saved: [product: Product]
  cancel: []
}>()

const api = useApi()
const store = useProductsStore()

const categories = ref<Category[]>([])
const loadingCategories = ref(true)
const saving = ref(false)
const error = ref('')

const form = reactive({
  sku: '',
  name: '',
  description: '',
  category_id: 0,
  min_stock: 0,
})

onMounted(async () => {
  try {
    categories.value = await api.get<Category[]>('/categories')
  } catch (err) {
    error.value = readableError(err)
  } finally {
    loadingCategories.value = false
  }
})

watch(form, () => {
  error.value = ''
})

function validate() {
  if (form.sku.trim().length < 2) return 'El SKU debe tener al menos 2 caracteres.'
  if (form.name.trim().length < 2) return 'El nombre debe tener al menos 2 caracteres.'
  if (!form.category_id) return 'Elige una categoría.'
  if (!Number.isInteger(form.min_stock) || form.min_stock < 0) {
    return 'El stock mínimo debe ser un número entero de 0 en adelante.'
  }
  return ''
}

async function submit() {
  error.value = validate()
  if (error.value) return

  saving.value = true
  try {
    const product = await store.create({
      sku: form.sku.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      category_id: form.category_id,
      min_stock: form.min_stock,
    })
    emit('saved', product)
  } catch (err) {
    error.value = readableError(err)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="panel mb-8 p-6" novalidate @submit.prevent="submit">
    <h2 class="font-display text-2xl font-semibold">Nuevo producto</h2>
    <p class="mt-1 text-acero">
      El stock empieza en 0 y cambia cuando registres entradas y salidas.
    </p>

    <p v-if="loadingCategories" class="mt-5 text-acero">Cargando categorías…</p>

    <p v-else-if="categories.length === 0 && !error" class="mt-5">
      Todavía no hay categorías.
      <NuxtLink to="/categories" class="font-semibold underline">Crea una primero</NuxtLink>
      para poder dar de alta productos.
    </p>

    <div v-else class="mt-5 grid gap-5 md:grid-cols-2">
      <div>
        <label class="etiqueta" for="product-sku">SKU</label>
        <input id="product-sku" v-model="form.sku" class="campo uppercase" maxlength="40" autocomplete="off">
      </div>
      <div>
        <label class="etiqueta" for="product-name">Nombre</label>
        <input id="product-name" v-model="form.name" class="campo" maxlength="150" autocomplete="off">
      </div>
      <div>
        <label class="etiqueta" for="product-category">Categoría</label>
        <select id="product-category" v-model.number="form.category_id" class="campo">
          <option :value="0" disabled>Elige una categoría</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">
            {{ category.name }}
          </option>
        </select>
      </div>
      <div>
        <label class="etiqueta" for="product-min-stock">Stock mínimo</label>
        <input id="product-min-stock" v-model.number="form.min_stock" class="campo" type="number" min="0" step="1">
      </div>
      <div class="md:col-span-2">
        <label class="etiqueta" for="product-description">Descripción (opcional)</label>
        <input id="product-description" v-model="form.description" class="campo" maxlength="500" autocomplete="off">
      </div>
    </div>

    <p v-if="error" class="mt-5 font-semibold text-alerta" role="alert">{{ error }}</p>

    <div class="mt-6 flex flex-wrap gap-3">
      <button
        v-if="categories.length > 0"
        type="submit"
        class="btn-primario"
        :disabled="saving"
      >
        {{ saving ? 'Guardando…' : 'Guardar producto' }}
      </button>
      <button type="button" class="btn-secundario" @click="emit('cancel')">Cancelar</button>
    </div>
  </form>
</template>
