import React, { createContext, useContext, useMemo, useState } from 'react'
import { createApiClient } from '../network/apiClient';

const ApiContext = createContext()

export function ApiProvider({ children }) {
    // 1. Ініціалізація стану токена
    const [token, setTokenState] = useState(() => localStorage.getItem('token') || '')

    // 2. Обгортка для збереження в localStorage
    const saveToken = (newToken) => {
        if (newToken) {
            localStorage.setItem('token', newToken)
        } else {
            localStorage.removeItem('token')
        }
        setTokenState(newToken)
    }

    // 3. Створення клієнта
    const api = useMemo(() => {
        return createApiClient({
            mode: 'direct',
            serviceUrls: {
                auth:         'http://localhost:3001',
                user:         'http://localhost:3002',
                order:        'http://localhost:3003',
                payment:      'http://localhost:3004',
                notification: 'http://localhost:3005'
            }
        })
    }, [])

    // 4. Оновлення токена в клієнті (важливо!)
    api.setAuthTokenGetter(() => localStorage.getItem('token') || '')

    return (
        // ВАЖЛИВО: переконайся, що тут є setToken: saveToken
        <ApiContext.Provider value={{ api, token, setToken: saveToken }}>
            {children}
        </ApiContext.Provider>
    )
}

export const useApi = () => useContext(ApiContext)