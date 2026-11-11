<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

const ui = useUiStore()

const grupos = [
  {
    titulo: 'Catálogo',
    links: [
      { to: '/productos', label: 'Productos' },
      { to: '/categorias', label: 'Categorías' },
    ],
  },
  {
    titulo: 'Movimientos',
    links: [
      { to: '/movimientos', label: 'Entradas y salidas' },
      { to: '/kardex', label: 'Kardex' },
    ],
  },
  {
    titulo: 'Control',
    links: [
      { to: '/reportes', label: 'Reporte de inventario' },
      { to: '/alertas', label: 'Alertas' },
    ],
  },
]

const linkClase =
  'relative block px-6 py-2.5 text-white/70 hover:bg-tinta-claro hover:text-white focus-visible:outline-montacargas before:absolute before:left-0 before:top-0 before:h-full before:w-1'
const activoClase = 'bg-tinta-claro text-white before:bg-montacargas'
</script>

<template>
  <div class="min-h-screen md:flex">
    <header class="flex items-center justify-between bg-tinta px-5 py-3 md:hidden">
      <NuxtLink to="/" class="flex items-center gap-2.5 focus-visible:outline-montacargas">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="#f2b705" aria-hidden="true">
          <rect x="2" y="14" width="9" height="8" />
          <rect x="13" y="14" width="9" height="8" />
          <rect x="7.5" y="4" width="9" height="8" />
        </svg>
        <span class="font-display text-2xl font-bold tracking-wide text-white">StockFlow</span>
      </NuxtLink>
      <button
        type="button"
        class="rounded-sm border border-white/30 px-3 py-1.5 text-sm text-white focus-visible:outline-montacargas"
        :aria-expanded="ui.menuOpen"
        aria-controls="menu-principal"
        @click="ui.toggleMenu()"
      >
        Menú
      </button>
    </header>

    <aside
      id="menu-principal"
      :class="ui.menuOpen ? 'block' : 'hidden'"
      class="bg-tinta md:sticky md:top-0 md:block md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto"
    >
      <NuxtLink
        to="/"
        class="hidden items-center gap-3 px-6 py-7 focus-visible:outline-montacargas md:flex"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#f2b705" aria-hidden="true">
          <rect x="2" y="14" width="9" height="8" />
          <rect x="13" y="14" width="9" height="8" />
          <rect x="7.5" y="4" width="9" height="8" />
        </svg>
        <span class="font-display text-3xl font-bold tracking-wide text-white">StockFlow</span>
      </NuxtLink>

      <nav aria-label="Principal" class="pb-6">
        <NuxtLink
          to="/"
          :class="linkClase"
          :exact-active-class="activoClase"
          @click="ui.menuOpen = false"
        >
          Inicio
        </NuxtLink>

        <div v-for="grupo in grupos" :key="grupo.titulo">
          <p class="px-6 pb-1 pt-6 text-sm text-white/50">{{ grupo.titulo }}</p>
          <NuxtLink
            v-for="link in grupo.links"
            :key="link.to"
            :to="link.to"
            :class="linkClase"
            :active-class="activoClase"
            @click="ui.menuOpen = false"
          >
            {{ link.label }}
          </NuxtLink>
        </div>
      </nav>
    </aside>

    <main class="min-w-0 flex-1 px-5 py-8 md:px-12 md:py-12">
      <div class="max-w-5xl">
        <slot />
      </div>
    </main>
  </div>
</template>