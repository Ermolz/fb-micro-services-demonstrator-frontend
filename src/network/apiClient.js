class ApiEventBus {
    constructor() { this.listeners = new Set() }
    subscribe(listener) { this.listeners.add(listener); return () => this.listeners.delete(listener) }
    emit(event) { this.listeners.forEach(l => { try { l(event) } catch {} }) }
}

function maskSensitive(obj) {
    if (!obj || typeof obj !== 'object') return obj
    const clone = Array.isArray(obj) ? [...obj] : { ...obj }
    const keys = ['password', 'token', 'accessToken', 'authorization']
    Object.keys(clone).forEach(k => {
        if (keys.includes(k.toLowerCase())) clone[k] = '***'
        else if (typeof clone[k] === 'object') clone[k] = maskSensitive(clone[k])
    })
    return clone
}

export function createApiClient({ mode = 'gateway', gatewayUrl = 'http://localhost:8080', serviceUrls = {} }) {
    let getAuthToken = () => ''
    const events = new ApiEventBus()

    function setAuthTokenGetter(fn) { getAuthToken = fn }

    // Визначаємо базовий URL залежно від режиму
    // Для mode='direct' ми очікуємо serviceUrls: { auth: 'http://localhost:3001', user: '...', etc }
    function baseFor(kind) {
        if (mode === 'direct') {
            return serviceUrls[kind] || ''
        }
        return gatewayUrl || '' // Для Gateway всі запити йдуть на один порт
    }

    async function request(kind, path, { method = 'GET', headers = {}, body } = {}) {
        const baseUrl = baseFor(kind)
        const url = `${baseUrl}${path}`

        const startedAt = Date.now()
        const correlationId = crypto.randomUUID ? crypto.randomUUID() : `${startedAt}-${Math.random()}`

        const reqInit = {
            method,
            headers: {
                'Content-Type': 'application/json',
                'X-Request-Id': correlationId,
                ...(getAuthToken() ? { 'Authorization': `Bearer ${getAuthToken()}` } : {}),
                ...headers
            },
            ...(body !== undefined ? { body: JSON.stringify(body) } : {})
        }

        events.emit({ type: 'request', correlationId, method, url, headers: maskSensitive(reqInit.headers), body: maskSensitive(body), startedAt })

        let ok = false
        let status = 0
        let data
        try {
            const res = await fetch(url, reqInit)
            status = res.status
            const text = await res.text()
            try { data = text ? JSON.parse(text) : null } catch { data = text }
            ok = res.ok

            if (!ok) {
                const error = new Error(`HTTP ${status}`)
                error.status = status
                error.data = data
                throw error
            }
            return data
        } finally {
            const endedAt = Date.now()
            events.emit({ type: 'response', correlationId, method, url, status, ok, data: maskSensitive(data), durationMs: endedAt - startedAt, endedAt })
        }
    }

    // --- Auth Service (Port 3001) ---
    const auth = {
        login: (payload) => request('auth', '/api/login', { method: 'POST', body: payload }),
        register: (payload) => request('auth', '/api/register', { method: 'POST', body: payload }),
        health: () => request('auth', '/health') // <-- Перевір, чи є цей рядок
    }

    // --- User Service (Port 3002) ---
    const user = {
        create: (payload) => request('user', '/api/users', { method: 'POST', body: payload }),
        getAll: () => request('user', '/api/users'),
        getById: (id) => request('user', `/api/users/${id}`),
        update: (id, payload) => request('user', `/api/users/${id}`, { method: 'PUT', body: payload }),
        delete: (id) => request('user', `/api/users/${id}`, { method: 'DELETE' }),
        health: () => request('user', '/health') // <-- ДОДАНО
    }

    // --- Order Service (Port 3003) ---
    const order = {
        create: (payload) => request('order', '/api/orders', { method: 'POST', body: payload }),
        getAll: () => request('order', '/api/orders'),
        getById: (id) => request('order', `/api/orders/${id}`),
        delete: (id) => request('order', `/api/orders/${id}`, { method: 'DELETE' }),
        health: () => request('order', '/health') // <-- ДОДАНО
    }

    // --- Payment Service (Port 3004) ---
    const payment = {
        create: (payload) => request('payment', '/api/payments', { method: 'POST', body: payload }),
        getById: (id) => request('payment', `/api/payments/${id}`),
        getByUserId: (userId) => request('payment', `/api/payments/user/${userId}`),
        updateStatus: (id, status) => request('payment', `/api/payments/${id}/status`, { method: 'PUT', body: { status } }),
        health: () => request('payment', '/health') // <-- ДОДАНО
    }

    // --- Notification Service (Port 3005) ---
    const notification = {
        getByUserId: (userId) => request('notification', `/api/notifications/user/${userId}`),
        getById: (id) => request('notification', `/api/notifications/${id}`), // <--- ДОДАЙ ЦЕЙ РЯДОК
        getUnreadCount: (userId) => request('notification', `/api/notifications/user/${userId}/unread-count`),
        markAsRead: (id) => request('notification', `/api/notifications/${id}/read`, { method: 'PUT' }),
        markAllRead: (userId) => request('notification', `/api/notifications/user/${userId}/read-all`, { method: 'PUT' }),
        delete: (id) => request('notification', `/api/notifications/${id}`, { method: 'DELETE' }),
        health: () => request('notification', '/health')
    }

    return { setAuthTokenGetter, events, request, auth, user, order, payment, notification }
}