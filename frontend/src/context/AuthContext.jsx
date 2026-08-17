import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import * as authApi from '../api/auth'
import axiosClient from '../api/axiosClient'

const AuthContext = createContext(null)

const STORAGE_KEY = 'conge_auth_user'
const INACTIVITY_MS = 15 * 60 * 1000 // 15 minutes

function readStoredUser() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const inactivityTimer = useRef(null)

  // ── Persist session in sessionStorage (cleared on tab close) ──────────────
  useEffect(() => {
    if (user) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user))
      // Attach JWT to every outgoing request
      axiosClient.defaults.headers.common['Authorization'] = `Bearer ${user.token}`
    } else {
      sessionStorage.removeItem(STORAGE_KEY)
      delete axiosClient.defaults.headers.common['Authorization']
    }
  }, [user])

  // ── Auto-logout on inactivity ──────────────────────────────────────────────
  const resetTimer = useCallback(() => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current)
    if (user) {
      inactivityTimer.current = setTimeout(() => {
        setUser(null)
      }, INACTIVITY_MS)
    }
  }, [user])

  useEffect(() => {
    if (!user) return
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach((e) => window.addEventListener(e, resetTimer, { passive: true }))
    resetTimer()
    return () => {
      events.forEach((e) => window.removeEventListener(e, resetTimer))
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current)
    }
  }, [user, resetTimer])

  // ── Intercept 401 to auto-logout ──────────────────────────────────────────
  useEffect(() => {
    const id = axiosClient.interceptors.response.use(
      (r) => r,
      (error) => {
        if (error.response?.status === 401) {
          setUser(null)
        }
        const message =
          error.response?.data?.message ||
          (error.response ? `Erreur serveur (${error.response.status})` : 'Impossible de contacter le serveur.')
        error.message = message
        return Promise.reject(error)
      }
    )
    return () => axiosClient.interceptors.response.eject(id)
  }, [])

  const login = async (email, password) => {
    const data = await authApi.login(email, password)
    setUser(data)
    return data
  }

  const logout = useCallback(() => {
    setUser(null)
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current)
  }, [])

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, logout }),
    [user, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth doit être utilisé dans un <AuthProvider>.')
  return context
}
