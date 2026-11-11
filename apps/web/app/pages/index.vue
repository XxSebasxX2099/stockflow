<script setup lang="ts">
const tareas = [
  {
    to: '/movimientos',
    titulo: 'Registrar una entrada o salida',
    texto: 'Suma la mercancía que llegó o descuenta la que salió.',
  },
  {
    to: '/kardex',
    titulo: 'Consultar el kardex',
    texto: 'Revisa el historial de movimientos de cada producto.',
  },
  {
    to: '/alertas',
    titulo: 'Ver alertas de stock',
    texto: 'Encuentra los productos que llegaron a su nivel mínimo.',
  },
  {
    to: '/productos',
    titulo: 'Revisar el catálogo',
    texto: 'Consulta los productos y categorías, o da de alta uno nuevo.',
  },
]
</script>

<template>
  <div>
    <PageHeader title="Inicio" description="Elige qué necesitas hacer en el almacén." />

    <ul class="panel divide-y divide-linea">
      <li v-for="tarea in tareas" :key="tarea.to">
        <NuxtLink :to="tarea.to" class="block px-6 py-5 hover:bg-concreto/60">
          <span class="block font-display text-2xl font-semibold">{{ tarea.titulo }}</span>
          <span class="mt-1 block text-acero">{{ tarea.texto }}</span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>