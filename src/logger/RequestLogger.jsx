import React, { useEffect, useMemo, useState } from 'react'
import { useApi } from '../context/ApiContext.jsx'

export default function RequestLogger() {
    const { api } = useApi()
    const [items, setItems] = useState([])
    const [open, setOpen] = useState(true) // За замовчуванням закрито, щоб не заважало

    useEffect(() => {
        if (!api) return // Захист від крашу при старті

        const unsub = api.events.subscribe((evt) => {
            setItems(prev => {
                const next = [evt, ...prev]
                return next.slice(0, 50) // Зберігаємо останні 50 запитів
            })
        })
        return () => unsub()
    }, [api])

    const grouped = useMemo(() => {
        const map = new Map()
        // Проходимо масив, групуємо Request + Response по ID
        for (const evt of items) {
            const key = evt.correlationId
            if (!map.has(key)) map.set(key, { req: null, res: null })
            const pair = map.get(key)
            if (evt.type === 'request') pair.req = evt
            if (evt.type === 'response') pair.res = evt
        }
        return Array.from(map.values())
    }, [items])

    // Допоміжна функція для очищення URL (залишаємо тільки шлях /api/...)
    const getShortUrl = (url) => {
        try { return new URL(url).pathname } catch { return url || '' }
    }

    // Якщо API ще не готове, нічого не рендеримо
    if (!api) return null

    return (
        <aside className={`h-screen border-r border-neutral-200 bg-white/90 backdrop-blur-sm fixed top-0 left-0 z-50 transition-all duration-300 shadow-xl ${open ? 'w-96' : 'w-12'}`}>

            {/* Header / Toggle Button */}
            <div className="flex items-center justify-between px-3 py-3 border-b border-neutral-200 bg-gray-50">
                <button
                    className="text-sm text-neutral-600 hover:text-blue-600 font-bold focus:outline-none"
                    onClick={() => setOpen(!open)}
                >
                    {open ? '⟨ Close' : 'LOG'}
                </button>
                {open && <span className="text-xs font-mono text-neutral-400">{grouped.length} reqs</span>}
            </div>

            {/* List of Logs */}
            {open && (
                <div className="overflow-auto h-[calc(100vh-50px)] divide-y divide-neutral-100">
                    {grouped.length === 0 && <div className="p-4 text-center text-gray-400 text-sm">Waiting for requests...</div>}

                    {grouped.map((g, idx) => {
                        const isError = g.res && !g.res.ok
                        const isPending = !g.res

                        return (
                            <div key={idx} className={`px-3 py-2 hover:bg-gray-50 transition-colors border-l-4 ${isError ? 'border-red-500' : (isPending ? 'border-yellow-400' : 'border-green-500')}`}>

                                {/* Top Row: Method + URL + Status */}
                                <div className="flex items-center justify-between text-xs mb-1">
                                    <div className="flex items-center overflow-hidden gap-2">
                    <span className={`font-mono font-bold ${g.req?.method === 'GET' ? 'text-blue-600' : 'text-purple-600'}`}>
                      {g.req?.method}
                    </span>
                                        <span className="text-neutral-700 truncate font-mono" title={g.req?.url}>
                      {getShortUrl(g.req?.url)}
                    </span>
                                    </div>
                                    <div className={`font-mono whitespace-nowrap ml-2 ${isError ? 'text-red-600 font-bold' : 'text-neutral-500'}`}>
                                        {g.res?.status || '...'}
                                        {g.res?.durationMs ? ` (${g.res.durationMs}ms)` : ''}
                                    </div>
                                </div>

                                {/* Details Expander */}
                                <details className="group">
                                    <summary className="cursor-pointer text-[10px] text-blue-500 hover:underline select-none">
                                        Show Payload
                                    </summary>
                                    <div className="mt-2 p-2 bg-gray-900 rounded text-gray-100 overflow-x-auto text-[10px] font-mono leading-tight">
                                        <div className="mb-1 text-gray-400 border-b border-gray-700 pb-1">Request:</div>
                                        <pre>{JSON.stringify(g.req?.body, null, 2) || 'No Body'}</pre>

                                        {g.res && (
                                            <>
                                                <div className="mt-2 mb-1 text-gray-400 border-b border-gray-700 pb-1">Response:</div>
                                                <pre>{JSON.stringify(g.res?.data, null, 2)}</pre>
                                            </>
                                        )}
                                    </div>
                                </details>
                            </div>
                        )
                    })}
                </div>
            )}
        </aside>
    )
}