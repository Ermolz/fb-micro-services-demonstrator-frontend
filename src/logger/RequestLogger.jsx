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

  return (
    <aside className={`h-screen w-80 shrink-0 border-r border-neutral-200 bg-white/80 backdrop-blur-sm sticky top-0 left-0 ${open ? '' : 'w-12'}`}>
      <div className="flex items-center justify-between px-3 py-2 border-b border-neutral-200">
        <button className="text-sm text-neutral-600 hover:text-neutral-900" onClick={() => setOpen(!open)}>
          {open ? '⟨' : '⟩'}
        </button>
        {open && <strong className="text-sm">RequestLogger</strong>}
        {open && <span className="text-xs text-neutral-400">{grouped.length}</span>}
      </div>
      {open && (
        <div className="overflow-auto h-[calc(100vh-40px)] divide-y divide-neutral-200">
          {grouped.map((g, idx) => (
            <div key={idx} className="px-3 py-2">
              <div className="flex items-center justify-between text-xs">
                <div className="truncate">
                  <span className="font-mono font-semibold mr-2">{g.req?.method}</span>
                  <span className="text-neutral-600 truncate inline-block max-w-[12rem] align-bottom">{g.req?.url}</span>
                </div>
                <div className="font-mono text-neutral-500">{g.res?.status} · {g.res?.durationMs}ms</div>
              </div>
              <details className="mt-1">
                <summary className="cursor-pointer text-xs text-blue-600">Details</summary>
                <pre className="text-[10px] whitespace-pre-wrap bg-neutral-50 border border-neutral-200 rounded p-2 mt-1 overflow-auto max-h-48">{JSON.stringify({ request: g.req, response: g.res }, null, 2)}</pre>
              </details>
            </div>
          ))}
        </div>
      )}
    </aside>
  )
}


