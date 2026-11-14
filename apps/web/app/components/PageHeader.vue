<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <header class="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-tinta pb-4">
    <div>
      <h1 class="font-display text-4xl font-bold leading-none tracking-tight md:text-5xl">
        {{ title }}
      </h1>
      <p v-if="description" class="mt-3 max-w-xl text-acero">{{ description }}</p>
    </div>
    <div class="flex gap-3">
      <slot name="actions" />
    </div>
  </header>
</template>