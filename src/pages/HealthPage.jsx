import React, { useEffect, useState } from 'react'
import { useApi } from '../context/ApiContext.jsx'

const ServiceCard = ({ name, port, status, latency, error }) => {
    const isUp = status === 'UP'
    const isLoading = status === 'LOADING'

    let statusColor = 'bg-gray-100 border-gray-200'
    if (isUp) statusColor = 'bg-green-50 border-green-200'
    if (status === 'DOWN') statusColor = 'bg-red-50 border-red-200'

    return (
        <div className={`p-4 rounded-xl border shadow-sm transition-all ${statusColor}`}>
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-gray-800">{name} Service</h3>
                <span className="text-xs font-mono text-gray-500">:{port}</span>
            </div>

            <div className="flex items-center gap-2">
                {isLoading ? (
                    <div className="w-3 h-3 rounded-full bg-yellow-400 animate-pulse" />
                ) : (
                    <div className={`w-3 h-3 rounded-full ${isUp ? 'bg-green-500' : 'bg-red-500'}`} />
                )}
                <span className="font-medium text-sm text-gray-700">
          {isLoading ? 'Checking...' : (isUp ? 'Operational' : 'Offline')}
        </span>
            </div>

            {!isLoading && (
                <div className="mt-2 text-xs text-gray-500">
                    {isUp ? `Latency: ${latency}ms` : `Error: ${error || 'Connection refused'}`}
                </div>
            )}
        </div>
    )
}

export default function HealthPage() {
    const { api } = useApi()
    const [results, setResults] = useState({
        auth: { status: 'LOADING' },
        user: { status: 'LOADING' },
        order: { status: 'LOADING' },
        payment: { status: 'LOADING' },
        notification: { status: 'LOADING' },
    })

    const services = [
        { key: 'auth', name: 'Auth', port: 3001 },
        { key: 'user', name: 'User', port: 3002 },
        { key: 'order', name: 'Order', port: 3003 },
        { key: 'payment', name: 'Payment', port: 3004 },
        { key: 'notification', name: 'Notification', port: 3005 },
    ]

    const checkHealth = async () => {
        // Скидаємо статус на "Завантаження"
        setResults(prev => {
            const next = { ...prev }
            services.forEach(s => next[s.key] = { status: 'LOADING' })
            return next
        })

        // Перевіряємо кожен сервіс окремо
        services.forEach(async (service) => {
            const start = Date.now()
            try {
                // Викликаємо api.auth.health(), api.user.health() і т.д.
                await api[service.key].health()
                const duration = Date.now() - start

                setResults(prev => ({
                    ...prev,
                    [service.key]: { status: 'UP', latency: duration }
                }))
            } catch (err) {
                setResults(prev => ({
                    ...prev,
                    [service.key]: { status: 'DOWN', error: err.message }
                }))
            }
        })
    }

    useEffect(() => {
        checkHealth()
    }, [api])

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">System Status</h2>
                <button
                    onClick={checkHealth}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm active:transform active:scale-95"
                >
                    ↻ Refresh Status
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map(s => (
                    <ServiceCard
                        key={s.key}
                        name={s.name}
                        port={s.port}
                        {...results[s.key]}
                    />
                ))}
            </div>
        </div>
    )
}