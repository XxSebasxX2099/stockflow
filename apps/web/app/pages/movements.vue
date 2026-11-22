<script setup lang="ts">
import type { Movement } from '~/types/inventory'

const notice = ref('')
const lastProductId = ref<number | null>(null)

function onSaved(movement: Movement) {
  lastProductId.value = movement.product_id
  const kind = movement.type === 'entrada' ? 'Entrada' : 'Salida'
  notice.value = `${kind} registrada: ${movement.quantity} de ${movement.product_name} (${movement.product_sku}). Existencia actual: ${movement.balance}.`
}
</script>

<template>
  <div>
    <PageHeader
      title="Entradas y salidas"
      description="Registra la mercancía que entra y la que sale."
    />

    <p v-if="notice" class="panel mb-6 border-l-4 border-l-montacargas px-5 py-3" role="status">
      {{ notice }}
      <NuxtLink
        :to="{ path: '/kardex', query: { product: lastProductId ?? undefined } }"
        class="ml-1 font-semibold underline"
      >
        Ver kardex
      </NuxtLink>
    </p>

    <MovementForm @saved="onSaved" />
  </div>
</template>