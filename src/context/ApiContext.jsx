import React, { createContext, useContext, useMemo, useState, useEffect } from 'react'
import { createApiClient } from '../network/apiClient.js'

const ApiContext = createContext(null)

export function ApiProvider({ children }) {
  const [mode, setMode] = useState(import.meta.env.VITE_API_MODE || 'gateway')
  const [gatewayUrl, setGatewayUrl] = useState(import.meta.env.VITE_GATEWAY_URL || '')
  const [serviceUrls, setServiceUrls] = useState({
    auth: import.meta.env.VITE_AUTH_URL || '',
    user: import.meta.env.VITE_USER_URL || '',
    order: import.meta.env.VITE_ORDER_URL || '',
    payment: import.meta.env.VITE_PAYMENT_URL || ''
  })

  const api = useMemo(() => {
    return createApiClient({ mode, gatewayUrl, serviceUrls })
  }, [mode, gatewayUrl, serviceUrls])

  useEffect(() => {
    api.setAuthTokenGetter(() => window.__auth_token || '')
  }, [api])

  const value = useMemo(() => ({ mode, setMode, gatewayUrl, setGatewayUrl, serviceUrls, setServiceUrls, api }), [mode, gatewayUrl, serviceUrls, api])

  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>
}

export function useApi() {
  const ctx = useContext(ApiContext)
  if (!ctx) throw new Error('useApi must be used within ApiProvider')
  return ctx
}


