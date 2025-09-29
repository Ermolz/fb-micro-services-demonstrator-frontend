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

export function createApiClient({ mode = 'gateway', gatewayUrl = '', serviceUrls = {} }) {
  let getAuthToken = () => ''
  const events = new ApiEventBus()

  function setAuthTokenGetter(fn) { getAuthToken = fn }

  function baseFor(kind) {
    if (mode === 'direct') {
      return serviceUrls[kind] || ''
    }
    return gatewayUrl || ''
  }

  async function request(kind, path, { method = 'GET', headers = {}, body } = {}) {
    const url = `${baseFor(kind)}${path}`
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

  const auth = {
    login: (payload) => request('auth', '/auth/login', { method: 'POST', body: payload }),
    register: (payload) => request('auth', '/auth/register', { method: 'POST', body: payload }),
    refresh: (payload) => request('auth', '/auth/refresh', { method: 'POST', body: payload })
  }

  const user = {
    getMe: () => request('user', '/users/me'),
    updateMe: (payload) => request('user', '/users/me', { method: 'PUT', body: payload })
  }

  const order = {
    list: () => request('order', '/orders'),
    getById: (id) => request('order', `/orders/${id}`)
  }

  const payment = {
    charge: (payload) => request('payment', '/payments/charge', { method: 'POST', body: payload }),
    refund: (payload) => request('payment', '/payments/refund', { method: 'POST', body: payload })
  }

  return { setAuthTokenGetter, events, request, auth, user, order, payment }
}


