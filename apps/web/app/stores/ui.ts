import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', () => {
    const menuOpen = ref(false)
    const toggleMenu = () => {
        menuOpen.value = !menuOpen.value
    }
    return { menuOpen, toggleMenu }
})