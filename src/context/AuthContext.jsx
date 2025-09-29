import React, { createContext, useContext, useMemo, useState } from 'react'
import { useApi } from './ApiContext.jsx'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { api } = useApi()
  const [accessToken, setAccessToken] = useState('')
  const [user, setUser] = useState(null)

  function setTokens({ access }) {
    setAccessToken(access || '')
    window.__auth_token = access || ''
  }

  async function login({ email, password }) {
    const res = await api.auth.login({ email, password })
    setTokens({ access: res.accessToken })
    try {
      const me = await api.user.getMe()
      setUser(me)
    } catch {}
    return res
  }

  function logout() {
    setTokens({ access: '' })
    setUser(null)
  }

  const value = useMemo(() => ({ accessToken, user, setUser, setTokens, login, logout }), [accessToken, user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}


