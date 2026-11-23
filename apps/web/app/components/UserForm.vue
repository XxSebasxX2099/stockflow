<script setup lang="ts">
import { useUsersStore } from '~/stores/users'
import { roleLabels, type ManagedUser, type Role, type UserChanges } from '~/types/auth'

const props = defineProps<{
  user?: ManagedUser | null
  isSelf?: boolean
}>()

const emit = defineEmits<{
  saved: [user: ManagedUser, created: boolean]
  cancel: []
}>()

const store = useUsersStore()

const saving = ref(false)
const error = ref('')

const form = reactive({
  name: props.user?.name ?? '',
  email: props.user?.email ?? '',
  password: '',
  role: (props.user?.role ?? 'almacenista') as Role,
})

watch(form, () => {
  error.value = ''
})

function validate() {
  if (form.name.trim().length < 2) return 'El nombre debe tener al menos 2 caracteres.'
  if (!props.user && !/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Escribe un correo válido.'
  if (!props.user && form.password.length < 8) return 'La contraseña debe tener al menos 8 caracteres.'
  if (props.user && form.password && form.password.length < 8) {
    return 'La contraseña nueva debe tener al menos 8 caracteres.'
  }
  return ''
}

async function submit() {
  error.value = validate()
  if (error.value) return

  saving.value = true
  try {
    if (props.user) {
      const changes: UserChanges = { name: form.name.trim(), role: form.role }
      if (form.password) changes.password = form.password
      const updated = await store.update(props.user.id, changes)
      emit('saved', updated, false)
    } else {
      const created = await store.create({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      })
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
      {{ user ? 'Editar usuario' : 'Nuevo usuario' }}
    </h2>
    <p class="mt-1 text-acero">
      {{ user ? 'Deja la contraseña vacía si no la quieres cambiar.' : 'Comparte la contraseña con la persona para que pueda entrar.' }}
    </p>

    <div class="mt-5 grid gap-5 md:grid-cols-2">
      <div>
        <label class="etiqueta" for="user-name">Nombre</label>
        <input id="user-name" v-model="form.name" class="campo" maxlength="120" autocomplete="off">
      </div>
      <div>
        <label class="etiqueta" for="user-email">Correo</label>
        <input
          id="user-email"
          v-model="form.email"
          class="campo"
          type="email"
          maxlength="180"
          autocomplete="off"
          :disabled="Boolean(user)"
        >
      </div>
      <div>
        <label class="etiqueta" for="user-password">{{ user ? 'Contraseña nueva (opcional)' : 'Contraseña' }}</label>
        <input
          id="user-password"
          v-model="form.password"
          class="campo"
          type="password"
          maxlength="100"
          autocomplete="new-password"
        >
      </div>
      <div>
        <label class="etiqueta" for="user-role">Rol</label>
        <select id="user-role" v-model="form.role" class="campo" :disabled="isSelf">
          <option v-for="(label, value) in roleLabels" :key="value" :value="value">{{ label }}</option>
        </select>
        <p v-if="isSelf" class="mt-1 text-sm text-acero">No puedes cambiar tu propio rol.</p>
      </div>
    </div>

    <p v-if="error" class="mt-5 font-semibold text-alerta" role="alert">{{ error }}</p>

    <div class="mt-6 flex flex-wrap gap-3">
      <button type="submit" class="btn-primario" :disabled="saving">
        {{ saving ? 'Guardando…' : user ? 'Guardar cambios' : 'Crear usuario' }}
      </button>
      <button type="button" class="btn-secundario" @click="emit('cancel')">Cancelar</button>
    </div>
  </form>
</template>
