<script setup lang="ts">
import { useMovementsStore } from '~/stores/movements'
import { useProductsStore } from '~/stores/products'
import type { Movement, MovementType } from '~/types/inventory'

const emit = defineEmits<{
  saved: [movement: Movement]
}>()

const products = useProductsStore()
const movements = useMovementsStore()

const saving = ref(false)
const error = ref('')

const MAX_QUANTITY = 10000
const users = [
  { id: 1, name: 'Administrador' },
  { id: 2, name: 'Almacenista' },
]

const form = reactive({
  product_id: 0,
  type: 'entrada' as MovementType,
  quantity: 1,
  note: '',
  user_id: 1,
})

const activeProducts = computed(() => products.items.filter((product) => product.active))
const selected = computed(() => products.items.find((product) => product.id === form.product_id))

onMounted(() => products.load())

watch(form, () => {
  error.value = ''
})

function validate() {
  if (!form.product_id) return 'Elige un producto.'
  if (!Number.isInteger(form.quantity) || form.quantity < 1) {
    return 'La cantidad debe ser un número entero de 1 en adelante.'
  }
  if (form.quantity > MAX_QUANTITY) {
    return `La cantidad no puede ser mayor a ${MAX_QUANTITY}.`
  }
  return ''
}

async function submit() {
  error.value = validate()
  if (error.value) return

  saving.value = true
  try {
    const movement = await movements.register({
      product_id: form.product_id,
      user_id: form.user_id,
      type: form.type,
      quantity: form.quantity,
      note: form.note.trim() || undefined,
    })
    await products.load()
    emit('saved', movement)
    form.quantity = 1
    form.note = ''
  } catch (err) {
    error.value = readableError(err)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="panel p-6" novalidate @submit.prevent="submit">
    <h2 class="font-display text-2xl font-semibold">Nuevo movimiento</h2>
    <p class="mt-1 text-acero">
      Una entrada suma a la existencia y una salida resta. Una salida no puede superar lo que hay.
    </p>

    <p v-if="products.error" class="mt-5 font-semibold text-alerta" role="alert">
      {{ products.error }}
    </p>

    <div class="mt-5 grid gap-5 md:grid-cols-2">
      <div class="md:col-span-2">
        <label class="etiqueta" for="movement-product">Producto</label>
        <select id="movement-product" v-model.number="form.product_id" class="campo">
          <option :value="0" disabled>Elige un producto</option>
          <option v-for="product in activeProducts" :key="product.id" :value="product.id">
            {{ product.sku }} - {{ product.name }} (existencia: {{ product.stock }})
          </option>
        </select>
        <p v-if="selected" class="mt-2 text-sm text-acero">
          Existencia actual: {{ selected.stock }}. Mínimo: {{ selected.min_stock }}.
        </p>
      </div>

      <div>
        <label class="etiqueta" for="movement-type">Tipo</label>
        <select id="movement-type" v-model="form.type" class="campo">
          <option value="entrada">Entrada</option>
          <option value="salida">Salida</option>
        </select>
      </div>

      <div>
        <label class="etiqueta" for="movement-quantity">Cantidad</label>
        <input
          id="movement-quantity"
          v-model.number="form.quantity"
          class="campo"
          type="number"
          min="1"
          :max="MAX_QUANTITY"
          step="1"
        >
      </div>

      <div>
        <label class="etiqueta" for="movement-user">Quién lo registra</label>
        <select id="movement-user" v-model.number="form.user_id" class="campo">
          <option v-for="user in users" :key="user.id" :value="user.id">{{ user.name }}</option>
        </select>
      </div>

      <div>
        <label class="etiqueta" for="movement-note">Nota (opcional)</label>
        <input
          id="movement-note"
          v-model="form.note"
          class="campo"
          maxlength="255"
          autocomplete="off"
          placeholder="Por ejemplo: compra a proveedor"
        >
      </div>
    </div>

    <p v-if="error" class="mt-5 font-semibold text-alerta" role="alert">{{ error }}</p>

    <div class="mt-6">
      <button type="submit" class="btn-primario" :disabled="saving">
        {{ saving ? 'Guardando…' : form.type === 'entrada' ? 'Registrar entrada' : 'Registrar salida' }}
      </button>
    </div>
  </form>
</template>