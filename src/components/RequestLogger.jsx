import React, { useEffect, useMemo, useState } from 'react'
// Увага: перевірте шлях до контексту.
// Якщо RequestLogger лежить в src/components/, то шлях правильний:
import { useApi } from '../context/ApiContext.jsx'

export default function RequestLogger() {
    const { api } = useApi()
    const [items, setItems] = useState([])
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (!api) return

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

    const getShortUrl = (url) => {
        try { return new URL(url).pathname } catch { return url || '' }
    }

    if (!api) return null

    return (
        <aside className={`h-screen border-r border-neutral-200 bg-white/90 backdrop-blur-sm fixed top-0 left-0 z-50 transition-all duration-300 shadow-xl ${open ? 'w-96' : 'w-12'}`}>
            <div className="flex items-center justify-between px-3 py-3 border-b border-neutral-200 bg-gray-50">
                <button
                    className="text-sm text-neutral-600 hover:text-blue-600 font-bold focus:outline-none w-full text-left"
                    onClick={() => setOpen(!open)}
                >
                    {open ? '⟨ Close Logs' : 'LOG'}
                </button>
                {open && <span className="text-xs font-mono text-neutral-400">{grouped.length}</span>}
            </div>

            {open && (
                <div className="overflow-auto h-[calc(100vh-50px)] divide-y divide-neutral-100 text-xs">
                    {grouped.map((g, idx) => {
                        const isError = g.res && !g.res.ok
                        const isPending = !g.res

                        return (
                            <div key={idx} className={`px-3 py-2 border-l-4 ${isError ? 'border-red-500' : (isPending ? 'border-yellow-400' : 'border-green-500')}`}>
                                <div className="flex justify-between mb-1">
                                    <span className={`font-bold ${g.req?.method === 'GET' ? 'text-blue-600' : 'text-purple-600'}`}>{g.req?.method}</span>
                                    <span className="text-neutral-500">{g.res?.status || '...'}</span>
                                </div>
                                <div className="truncate text-neutral-600 mb-1" title={g.req?.url}>
                                    {getShortUrl(g.req?.url)}
                                </div>

                                <details className="mt-1 group">
                                    <summary className="cursor-pointer text-[10px] text-blue-500 hover:underline">Show Data</summary>
                                    <pre className="mt-1 p-2 bg-gray-100 rounded overflow-x-auto text-[10px]">
                    {JSON.stringify(g.req?.body || (g.res?.data), null, 2) || 'No content'}
                  </pre>
                                </details>
                            </div>
                        )
                    })}
                </div>
            )}
        </aside>
    )
}