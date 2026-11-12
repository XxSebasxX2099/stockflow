<script setup lang="ts">
defineProps<{
  title: string
  description: string
  detail: string
}>()
</script>

<template>
  <div>
    <PageHeader :title="title" :description="description" />
    <div class="panel max-w-xl p-6">
      <p class="font-display text-2xl font-semibold">Sin datos todavía</p>
      <p class="mt-2 text-acero">{{ detail }}</p>
    </div>
  </div>
</template>