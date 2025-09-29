import React, { useEffect, useMemo, useState } from 'react'
import { useApi } from '../context/ApiContext.jsx'

export default function RequestLogger() {
  const { api } = useApi()
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(true)

  useEffect(() => {
    const unsub = api.events.subscribe((evt) => {
      setItems(prev => {
        const next = [evt, ...prev]
        return next.slice(0, 50)
      })
    })
    return () => unsub()
  }, [api])

  const grouped = useMemo(() => {
    const map = new Map()
    for (const evt of items) {
      const key = evt.correlationId
      if (!map.has(key)) map.set(key, { req: null, res: null })
      const pair = map.get(key)
      if (evt.type === 'request') pair.req = evt
      if (evt.type === 'response') pair.res = evt
    }
    return Array.from(map.values())
  }, [items])

  const formatJson = (obj) => {
    if (!obj) return 'null'
    try {
      return JSON.stringify(obj, null, 2)
    } catch {
      return String(obj)
    }
  }

  const formatContent = (content, contentType) => {
    if (!content) return 'No content'
    
    if (typeof content === 'string' && content.trim().startsWith('<!DOCTYPE') || content.includes('<html')) {
      return content
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>')
    }
    
    if (typeof content === 'string' && (content.startsWith('{') || content.startsWith('['))) {
      try {
        const parsed = JSON.parse(content)
        return JSON.stringify(parsed, null, 2)
      } catch {
        return content
      }
    }
    
    if (typeof content === 'object') {
      return formatJson(content)
    }
    
    return String(content)
  }

  const isHtml = (content) => {
    return typeof content === 'string' && (content.trim().startsWith('<!DOCTYPE') || content.includes('<html'))
  }

  const getStatusColor = (status) => {
    if (!status) return 'text-gray-500'
    if (status >= 200 && status < 300) return 'text-green-600'
    if (status >= 300 && status < 400) return 'text-yellow-600'
    if (status >= 400 && status < 500) return 'text-orange-600'
    return 'text-red-600'
  }

  const getMethodColor = (method) => {
    switch (method?.toUpperCase()) {
      case 'GET': return 'bg-green-100 text-green-800'
      case 'POST': return 'bg-blue-100 text-blue-800'
      case 'PUT': return 'bg-yellow-100 text-yellow-800'
      case 'DELETE': return 'bg-red-100 text-red-800'
      case 'PATCH': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <aside className={`h-screen w-96 shrink-0 border-l border-neutral-200 bg-white/95 backdrop-blur-sm sticky top-0 right-0 ${open ? '' : 'w-12'}`}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 bg-neutral-50">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <strong className="text-sm font-semibold text-gray-800">Request Logger</strong>
          <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded-full">{grouped.length}</span>
        </div>
        <button className="text-sm text-gray-600 hover:text-gray-900 p-1 hover:bg-gray-200 rounded" onClick={() => setOpen(!open)}>
          {open ? '⟩' : '⟨'}
        </button>
      </div>
      {open && (
        <div className="overflow-auto h-[calc(100vh-60px)]">
          {grouped.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              <div className="w-12 h-12 mx-auto mb-2 bg-gray-100 rounded-full flex items-center justify-center">
                📡
              </div>
              No requests yet
            </div>
          ) : (
            grouped.map((g, idx) => (
              <div key={idx} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs font-semibold rounded ${getMethodColor(g.req?.method)}`}>
                        {g.req?.method || 'UNKNOWN'}
                      </span>
                      <span className={`text-xs font-mono ${getStatusColor(g.res?.status)}`}>
                        {g.res?.status || 'pending'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="font-mono">{g.res?.durationMs || 0}ms</span>
                      <span className="text-gray-300">•</span>
                      <span>{new Date(g.req?.startedAt || Date.now()).toLocaleTimeString()}</span>
                    </div>
                  </div>
                  
                  <div className="mb-2">
                    <div className="text-sm font-mono text-gray-800 break-all bg-gray-50 px-2 py-1 rounded max-w-full overflow-hidden">
                      <div className="truncate" title={g.req?.url || 'No URL'}>
                        {g.req?.url || 'No URL'}
                      </div>
                    </div>
                  </div>

                  <details className="group">
                    <summary className="cursor-pointer text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
                      <span className="group-open:rotate-90 transition-transform">▶</span>
                      View Details
                    </summary>
                    
                    <div className="mt-3 space-y-3">
                      {/* Request Headers */}
                      {g.req?.headers && Object.keys(g.req.headers).length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold text-gray-700 mb-1">Request Headers</h4>
                          <pre className="text-xs bg-blue-50 border border-blue-200 rounded p-2 overflow-x-auto">
                            {formatJson(g.req.headers)}
                          </pre>
                        </div>
                      )}

                      {/* Request Body */}
                      {g.req?.body && (
                        <div>
                          <h4 className="text-xs font-semibold text-gray-700 mb-1">Request Body</h4>
                          <pre className="text-xs bg-blue-50 border border-blue-200 rounded p-2 overflow-x-auto max-h-32">
                            {formatJson(g.req.body)}
                          </pre>
                        </div>
                      )}

                      {/* Response Data */}
                      {g.res?.data && (
                        <div>
                          <h4 className="text-xs font-semibold text-gray-700 mb-1">
                            Response Data {isHtml(g.res.data) && <span className="text-orange-600">(HTML)</span>}
                          </h4>
                          {isHtml(g.res.data) ? (
                            <div 
                              className="text-xs bg-orange-50 border border-orange-200 rounded p-2 overflow-x-auto max-h-48 font-mono"
                              dangerouslySetInnerHTML={{ __html: formatContent(g.res.data) }}
                            />
                          ) : (
                            <pre className="text-xs bg-green-50 border border-green-200 rounded p-2 overflow-x-auto max-h-48">
                              {formatContent(g.res.data)}
                            </pre>
                          )}
                        </div>
                      )}

                      {/* Error Info */}
                      {g.res && !g.res.ok && g.res.data && (
                        <div>
                          <h4 className="text-xs font-semibold text-red-700 mb-1">
                            Error Details {isHtml(g.res.data) && <span className="text-orange-600">(HTML)</span>}
                          </h4>
                          {isHtml(g.res.data) ? (
                            <div 
                              className="text-xs bg-red-50 border border-red-200 rounded p-2 overflow-x-auto font-mono"
                              dangerouslySetInnerHTML={{ __html: formatContent(g.res.data) }}
                            />
                          ) : (
                            <pre className="text-xs bg-red-50 border border-red-200 rounded p-2 overflow-x-auto">
                              {formatContent(g.res.data)}
                            </pre>
                          )}
                        </div>
                      )}

                      {/* Raw Request/Response */}
                      <details className="mt-2">
                        <summary className="cursor-pointer text-xs text-gray-600 hover:text-gray-800">
                          Raw Data
                        </summary>
                        <pre className="text-xs bg-gray-100 border border-gray-300 rounded p-2 mt-1 overflow-x-auto max-h-32">
                          {formatJson({ request: g.req, response: g.res })}
                        </pre>
                      </details>
                    </div>
                  </details>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </aside>
  )
}


