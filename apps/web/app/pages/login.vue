<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({ layout: false })

const auth = useAuthStore()
const route = useRoute()

const form = reactive({ email: '', password: '' })
const loading = ref(false)
const slow = ref(false)
const error = ref(route.query.expired ? 'Tu sesión terminó, vuelve a entrar.' : '')

watch(form, () => {
  error.value = ''
})

function nextPath() {
  const next = route.query.next
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/'
}

async function submit() {
  if (!form.email.trim() || !form.password) {
    error.value = 'Escribe tu correo y tu contraseña.'
    return
  }

  loading.value = true
  const timer = setTimeout(() => {
    slow.value = true
  }, 4000)

  try {
    await auth.login(form.email.trim(), form.password)
    await navigateTo(nextPath())
  } catch (err) {
    error.value = readableError(err)
  } finally {
    clearTimeout(timer)
    loading.value = false
    slow.value = false
  }
}
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-tinta px-5 py-10">
    <div class="w-full max-w-sm">
      <div class="mb-8 flex items-center justify-center gap-3">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="#f2b705" aria-hidden="true">
          <rect x="2" y="14" width="9" height="8" />
          <rect x="13" y="14" width="9" height="8" />
          <rect x="7.5" y="4" width="9" height="8" />
        </svg>
        <span class="font-display text-4xl font-bold tracking-wide text-white">StockFlow</span>
      </div>

      <form class="panel p-7" novalidate @submit.prevent="submit">
        <h1 class="font-display text-3xl font-bold">Iniciar sesión</h1>
        <p class="mt-1 text-acero">Entra con la cuenta que te dio el administrador.</p>

        <div class="mt-6">
          <label class="etiqueta" for="login-email">Correo</label>
          <input
            id="login-email"
            v-model="form.email"
            class="campo"
            type="email"
            autocomplete="username"
            required
          >
        </div>

        <div class="mt-4">
          <label class="etiqueta" for="login-password">Contraseña</label>
          <input
            id="login-password"
            v-model="form.password"
            class="campo"
            type="password"
            autocomplete="current-password"
            required
          >
        </div>

        <p v-if="error" class="mt-5 font-semibold text-alerta" role="alert">{{ error }}</p>
        <p v-else-if="slow" class="mt-5 text-acero" role="status">
          El servidor se está despertando, puede tardar hasta un minuto.
        </p>

        <button type="submit" class="btn-primario mt-6 w-full justify-center" :disabled="loading">
          {{ loading ? 'Entrando…' : 'Entrar' }}
        </button>
      </form>
    </div>
  </main>
</template>
