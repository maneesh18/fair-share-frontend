import { useCallback, useState } from 'react'
import { api } from '../api/client'

const TOKEN_KEY = 'fairshare_token'

export function useAuth() {
  const [token, setTokenState] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_KEY)
  )

  const login = useCallback(async (email: string, password: string) => {
    const t = await api.login(email, password)
    localStorage.setItem(TOKEN_KEY, t)
    setTokenState(t)
    return t
  }, [])

  const register = useCallback(async (email: string, name: string, password: string) => {
    await api.register(email, name, password)
    return login(email, password)
  }, [login])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setTokenState(null)
  }, [])

  return { token, login, register, logout, isAuthenticated: !!token }
}
