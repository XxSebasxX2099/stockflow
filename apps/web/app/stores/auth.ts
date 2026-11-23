import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { LoginResponse, SessionUser } from '~/types/auth'

const STORAGE_KEY = 'stockflow_session'

interface SavedSession {
  token: string
  user: SessionUser
}

function readSession(): SavedSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SavedSession) : null
  } catch {
    return null
  }
}

function writeSession(session: SavedSession | null) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {}
}

export const useAuthStore = defineStore('auth', () => {
  const saved = readSession()
  const token = ref<string | null>(saved?.token ?? null)
  const user = ref<SessionUser | null>(saved?.user ?? null)
  const verified = ref(false)

  const isLoggedIn = computed(() => Boolean(token.value && user.value))
  const isAdmin = computed(() => user.value?.role === 'admin')

  async function login(email: string, password: string) {
    const api = useApi()
    const session = await api.post<LoginResponse>('/auth/login', { email, password })
    token.value = session.token
    user.value = session.user
    verified.value = true
    writeSession(session)
  }

  async function verify() {
    if (!token.value || verified.value) return
    verified.value = true
    try {
      const api = useApi()
      user.value = await api.get<SessionUser>('/auth/me')
      writeSession({ token: token.value, user: user.value })
    } catch {
      verified.value = false
    }
  }

  function logout() {
    token.value = null
    user.value = null
    verified.value = false
    writeSession(null)
  }

  return { token, user, isLoggedIn, isAdmin, login, verify, logout }
})
