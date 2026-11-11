<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()

const links = [
  { to: '/', label: 'Inicio' },
  { to: '/productos', label: 'Productos' },
  { to: '/categorias', label: 'Categorías' },
  { to: '/movimientos', label: 'Entradas y salidas' },
  { to: '/kardex', label: 'Kardex' },
  { to: '/reportes', label: 'Reporte de inventario' },
  { to: '/alertas', label: 'Alertas' },
]
</script>

<template>
  <div class="min-h-screen bg-slate-50 text-slate-800">
    <header class="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
      <span class="text-lg font-semibold">StockFlow</span>
      <button
        class="rounded border border-slate-600 px-3 py-1 md:hidden"
        @click="ui.toggleMenu()"
      >
        Menú
      </button>
    </header>

    <div class="md:flex">
      <nav
        :class="ui.menuOpen ? 'block' : 'hidden'"
        class="w-full border-r border-slate-200 bg-white p-4 md:block md:min-h-[calc(100vh-52px)] md:w-60"
      >
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="block rounded px-3 py-2 hover:bg-slate-100"
          exact-active-class="bg-slate-200 font-semibold"
          @click="ui.menuOpen = false"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <main class="flex-1 p-6">
        <slot />
      </main>
    </div>
  </div>
</template>