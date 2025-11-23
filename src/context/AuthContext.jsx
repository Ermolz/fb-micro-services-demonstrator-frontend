import React, { createContext, useContext, useState } from 'react'
import { useApi } from './ApiContext'

const AuthContext = createContext()

export function AuthProvider({ children }) {
    const { api, setToken } = useApi()
    const [user, setUser] = useState(null)
    const [isAuthenticated, setIsAuthenticated] = useState(false)

    const login = async (creds) => {
        const response = await api.auth.login(creds)
        if (response.token) {
            setToken(response.token)
            setIsAuthenticated(true)
            // Якщо сервер повертає юзера, зберігаємо його, якщо ні - імітуємо або беремо з creds
            setUser(response.user || { email: creds.email, id: response.user?.id || 1 })
        }
        return response
    }

    // Нова функція
    const register = async (creds) => {
        // Викликаємо POST /api/register
        return await api.auth.register(creds)
    }

    const logout = () => {
        setToken(null)
        setUser(null)
        setIsAuthenticated(false)
    }

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)