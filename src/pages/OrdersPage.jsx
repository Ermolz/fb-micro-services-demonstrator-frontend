import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../context/ApiContext.jsx'

export default function OrdersPage() {
    const { api } = useApi()
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchOrders = async () => {
        try {
            const data = await api.order.getAll()
            // Postman може повертати { orders: [] } або просто []
            setOrders(Array.isArray(data) ? data : data.orders || [])
        } catch (err) {
            setError(err?.data?.message || err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchOrders()
    }, [api])

    const createTestOrder = async () => {
        try {
            setLoading(true)
            await api.order.create({
                product_name: "Test Product " + Math.floor(Math.random() * 100),
                quantity: 1,
                price: 199.99
            })
            await fetchOrders() // Refresh list
        } catch (err) {
            alert(err.message)
            setLoading(false)
        }
    }

    if (loading && orders.length === 0) return <div className="p-4">Loading...</div>

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-800">Orders</h2>
                <button
                    onClick={createTestOrder}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                >
                    + New Order
                </button>
            </div>

            {error && <div className="text-red-600 p-3 bg-red-50 rounded">{error}</div>}

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <ul className="divide-y divide-gray-200">
                    {orders.length === 0 ? (
                        <li className="p-4 text-gray-500 text-center">No orders found.</li>
                    ) : (
                        orders.map(o => (
                            <li key={o.id} className="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-gray-900">{o.product_name}</p>
                                    <p className="text-sm text-gray-500">Qty: {o.quantity} | ${o.price}</p>
                                </div>
                                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${o.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {o.status || 'PENDING'}
                  </span>
                                    <Link
                                        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                        to={`/payment/${o.id}?amount=${o.price}`}
                                    >
                                        Pay Now &rarr;
                                    </Link>
                                </div>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </div>
    )
}