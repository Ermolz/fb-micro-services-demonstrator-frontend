import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../context/ApiContext.jsx'

export default function OrdersPage() {
  const { api } = useApi()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const list = await api.order.list()
        if (active) setOrders(list || [])
      } catch (err) {
        if (active) setError(err?.data?.message || err.message)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [api])

  if (loading) return <div className="text-sm text-neutral-500">Loading...</div>
  if (error) return <div className="text-sm text-red-600">{error}</div>

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Orders</h2>
      <ul className="divide-y divide-neutral-200 border border-neutral-200 rounded">
        {(orders || []).map(o => (
          <li key={o.id} className="px-3 py-2 flex items-center justify-between">
            <span className="font-mono">#{o.id} — {o.status}</span>
            <Link className="text-blue-600 hover:underline" to={`/payment/${o.id}`}>Pay</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}