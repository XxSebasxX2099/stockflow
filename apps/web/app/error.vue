<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const notFound = computed(() => props.error.statusCode === 404)

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <NuxtLayout>
    <div class="panel max-w-xl p-8">
      <p class="font-display text-6xl font-bold">{{ error.statusCode }}</p>
      <h1 class="mt-2 font-display text-3xl font-semibold">
        {{ notFound ? 'No encontramos esa página' : 'Algo salió mal' }}
      </h1>
      <p class="mt-3 text-acero">
        {{
          notFound
            ? 'La dirección no existe o ya no está disponible. Usa el menú para llegar a donde querías.'
            : 'Ocurrió un error inesperado. Intenta de nuevo o vuelve al inicio.'
        }}
      </p>
      <button type="button" class="btn-primario mt-6" @click="goHome">Volver al inicio</button>
    </div>
  </NuxtLayout>
</template>