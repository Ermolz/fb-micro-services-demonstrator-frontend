import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useApi } from '../context/ApiContext.jsx'

export default function PaymentPage() {
  const { orderId } = useParams()
  const { api } = useApi()
  const [status, setStatus] = useState('INIT')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function pay() {
    setLoading(true)
    setError('')
    try {
      await api.payment.charge({ orderId })
      setStatus('PAID')
    } catch (err) {
      setError(err?.data?.message || err.message)
      setStatus('FAILED')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { setStatus('INIT') }, [orderId])

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Payment for order #{orderId}</h2>
      <div className="text-sm mb-2">Status: <span className="font-mono">{status}</span></div>
      {error ? <div className="text-sm text-red-600 mb-2">{error}</div> : null}
      <button className="bg-emerald-600 text-white rounded px-3 py-2 disabled:opacity-60" disabled={loading} onClick={pay}>{loading ? 'Processing...' : 'Pay now'}</button>
    </div>
  )
}