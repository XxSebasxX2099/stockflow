<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useUsersStore } from '~/stores/users'
import { roleLabels, type ManagedUser } from '~/types/auth'

definePageMeta({ middleware: 'admin' })

const auth = useAuthStore()
const store = useUsersStore()

const showForm = ref(false)
const editing = ref<ManagedUser | null>(null)
const notice = ref('')
const actionError = ref('')
const busyId = ref<number | null>(null)

onMounted(() => store.load())

function openNew() {
  notice.value = ''
  actionError.value = ''
  editing.value = null
  showForm.value = true
}

function openEdit(user: ManagedUser) {
  notice.value = ''
  actionError.value = ''
  editing.value = user
  showForm.value = true
  window.scrollTo({ top: 0 })
}

function closeForm() {
  showForm.value = false
  editing.value = null
}

function onSaved(user: ManagedUser, created: boolean) {
  closeForm()
  notice.value = created ? `Se creó el usuario ${user.name}.` : `Se guardaron los cambios de ${user.name}.`
}

async function toggleActive(user: ManagedUser) {
  notice.value = ''
  actionError.value = ''
  busyId.value = user.id
  try {
    const updated = await store.update(user.id, { active: !user.active })
    notice.value = updated.active ? `${updated.name} puede volver a entrar.` : `${updated.name} ya no puede entrar.`
  } catch (err) {
    actionError.value = readableError(err)
  } finally {
    busyId.value = null
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="Usuarios"
      description="Da de alta a las personas que usan el almacén y decide qué pueden hacer."
    >
      <template #actions>
        <button v-if="!showForm" type="button" class="btn-primario" @click="openNew">
          Nuevo usuario
        </button>
      </template>
    </PageHeader>

    <UserForm
      v-if="showForm"
      :key="editing?.id ?? 'nuevo'"
      :user="editing"
      :is-self="editing?.id === auth.user?.id"
      @saved="onSaved"
      @cancel="closeForm"
    />

    <p v-if="notice" class="panel mb-6 border-l-4 border-l-montacargas px-5 py-3" role="status">
      {{ notice }}
    </p>
    <p v-if="actionError" class="panel mb-6 px-5 py-3 font-semibold text-alerta" role="alert">
      {{ actionError }}
    </p>

    <div v-if="store.error" class="panel p-6" role="alert">
      <p class="font-display text-2xl font-semibold">No se pudieron cargar los usuarios</p>
      <p class="mt-2 text-acero">{{ store.error }}</p>
      <button type="button" class="btn-secundario mt-4" @click="store.load()">Intentar de nuevo</button>
    </div>

    <p v-else-if="store.loading && store.items.length === 0" class="text-acero">Cargando usuarios…</p>

    <div v-else class="panel relative overflow-x-auto">
      <table class="w-full min-w-[640px] text-left">
        <thead class="border-b border-linea text-sm text-acero">
          <tr>
            <th class="px-5 py-3 font-semibold">Usuario</th>
            <th class="px-5 py-3 font-semibold">Rol</th>
            <th class="px-5 py-3 font-semibold">Estado</th>
            <th class="px-5 py-3"><span class="sr-only">Acciones</span></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-linea">
          <tr v-for="user in store.items" :key="user.id" :class="{ 'text-acero': !user.active }">
            <td class="px-5 py-3">
              <span class="font-semibold">{{ user.name }}</span>
              <span v-if="user.id === auth.user?.id" class="text-sm text-acero"> (tú)</span>
              <span class="block text-sm text-acero">{{ user.email }}</span>
            </td>
            <td class="px-5 py-3">{{ roleLabels[user.role] }}</td>
            <td class="px-5 py-3">
              <span
                class="whitespace-nowrap rounded-sm px-2 py-0.5 text-sm font-semibold"
                :class="user.active ? 'bg-concreto text-tinta' : 'bg-alerta text-white'"
              >
                {{ user.active ? 'Activo' : 'Desactivado' }}
              </span>
            </td>
            <td class="whitespace-nowrap px-5 py-3 text-right">
              <button type="button" class="font-semibold underline" @click="openEdit(user)">
                Editar<span class="sr-only"> {{ user.name }}</span>
              </button>
              <button
                v-if="user.id !== auth.user?.id"
                type="button"
                class="ml-4 font-semibold underline"
                :disabled="busyId === user.id"
                @click="toggleActive(user)"
              >
                {{ user.active ? 'Desactivar' : 'Activar' }}<span class="sr-only"> {{ user.name }}</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
