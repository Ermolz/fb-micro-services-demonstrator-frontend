import React, { useEffect, useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { useApi } from '../context/ApiContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function PaymentPage() {
    const { orderId } = useParams()
    const [searchParams] = useSearchParams()
    const amount = searchParams.get('amount') || '99.99'

    const { api } = useApi()
    const { user } = useAuth()
    const navigate = useNavigate()

    const [status, setStatus] = useState('INIT')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [paymentId, setPaymentId] = useState(null)

    // Крок 1: Створення платежу
    async function createPayment() {
        if (!user?.id) {
            setError('User ID not found. Please relogin.')
            return
        }

        setLoading(true)
        setError('')
        try {
            const res = await api.payment.create({
                userId: user.id,
                orderId: parseInt(orderId),
                amount: parseFloat(amount)
            })
            // Postman Integration Test повертає { payment: { paymentId: ... } }
            const newPaymentId = res.payment ? res.payment.paymentId : res.id
            setPaymentId(newPaymentId)
            setStatus('CREATED')
        } catch (err) {
            setError(err?.data?.message || err.message)
            setStatus('FAILED')
        } finally {
            setLoading(false)
        }
    }

    // Крок 2: Підтвердження (Зміна статусу на success)
    async function confirmPayment() {
        if (!paymentId) return

        setLoading(true)
        try {
            await api.payment.updateStatus(paymentId, 'success')
            setStatus('SUCCESS')
            setTimeout(() => navigate('/orders'), 2000)
        } catch (err) {
            setError(err?.data?.message || err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-lg mx-auto bg-white p-6 rounded-xl shadow-md mt-10">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Payment for Order #{orderId}</h2>

            <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-bold text-xl">${amount}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className={`font-mono font-medium ${status === 'SUCCESS' ? 'text-green-600' : 'text-blue-600'}`}>
            {status}
          </span>
                </div>
            </div>

            {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded text-sm">{error}</div>}

            <div className="space-y-3">
                {status === 'INIT' && (
                    <button
                        className="w-full bg-blue-600 text-white rounded-lg px-4 py-3 font-medium hover:bg-blue-700 disabled:opacity-50 transition-all"
                        disabled={loading}
                        onClick={createPayment}
                    >
                        {loading ? 'Processing...' : 'Create Payment Transaction'}
                    </button>
                )}

                {status === 'CREATED' && (
                    <button
                        className="w-full bg-emerald-600 text-white rounded-lg px-4 py-3 font-medium hover:bg-emerald-700 disabled:opacity-50 transition-all"
                        disabled={loading}
                        onClick={confirmPayment}
                    >
                        {loading ? 'Confirming...' : 'Confirm Payment (Simulate Success)'}
                    </button>
                )}

                {status === 'SUCCESS' && (
                    <div className="text-center text-emerald-600 font-medium py-2">
                        Payment Successful! Redirecting...
                    </div>
                )}
            </div>
        </div>
    )
}