<script setup lang="ts">
import { useCategoriesStore } from '~/stores/categories'
import type { Category } from '~/types/inventory'

const props = defineProps<{
  category?: Category | null
}>()

const emit = defineEmits<{
  saved: [category: Category, created: boolean]
  cancel: []
}>()

const store = useCategoriesStore()

const saving = ref(false)
const error = ref('')

const form = reactive({
  name: props.category?.name ?? '',
  description: props.category?.description ?? '',
})

watch(form, () => {
  error.value = ''
})

function validate() {
  if (form.name.trim().length < 2) return 'El nombre debe tener al menos 2 caracteres.'
  return ''
}

async function submit() {
  error.value = validate()
  if (error.value) return

  saving.value = true
  const input = { name: form.name.trim(), description: form.description.trim() }
  try {
    if (props.category) {
      const updated = await store.update(props.category.id, input)
      emit('saved', updated, false)
    } else {
      const created = await store.create(input)
      emit('saved', created, true)
    }
  } catch (err) {
    error.value = readableError(err)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="panel mb-8 p-6" novalidate @submit.prevent="submit">
    <h2 class="font-display text-2xl font-semibold">
      {{ category ? 'Editar categoría' : 'Nueva categoría' }}
    </h2>
    <p class="mt-1 text-acero">
      El nombre no se puede repetir, aunque cambien las mayúsculas o los acentos.
    </p>

    <div class="mt-5 grid gap-5 md:grid-cols-2">
      <div>
        <label class="etiqueta" for="category-name">Nombre</label>
        <input id="category-name" v-model="form.name" class="campo" maxlength="80" autocomplete="off">
      </div>
      <div>
        <label class="etiqueta" for="category-description">Descripción (opcional)</label>
        <input id="category-description" v-model="form.description" class="campo" maxlength="255" autocomplete="off">
      </div>
    </div>

    <p v-if="error" class="mt-5 font-semibold text-alerta" role="alert">{{ error }}</p>

    <div class="mt-6 flex flex-wrap gap-3">
      <button type="submit" class="btn-primario" :disabled="saving">
        {{ saving ? 'Guardando…' : category ? 'Guardar cambios' : 'Guardar categoría' }}
      </button>
      <button type="button" class="btn-secundario" @click="emit('cancel')">Cancelar</button>
    </div>
  </form>
</template>