import React, { useState } from 'react'
import { useApi } from '../context/ApiContext.jsx'

export default function OrderTestPage() {
    const { api } = useApi()

    // Стан для консолі результатів
    const [lastResponse, setLastResponse] = useState(null)
    const [loading, setLoading] = useState(false)

    // --- 1. POST Create Order ---
    const [createForm, setCreateForm] = useState({ product_name: '', quantity: 1, price: '' })

    const handleCreate = async (e) => {
        e.preventDefault()
        // Важливо: конвертуємо числа перед відправкою, бо input повертає стрічки
        const payload = {
            ...createForm,
            quantity: parseInt(createForm.quantity),
            price: parseFloat(createForm.price)
        }
        runRequest('Create Order', () => api.order.create(payload))
    }

    // --- 2. GET All Orders ---
    const handleGetAll = () => {
        runRequest('Get All Orders', () => api.order.getAll())
    }

    // --- 3. GET Order by ID ---
    const [getId, setGetId] = useState('')
    const handleGetById = () => {
        if (!getId) return alert('Enter ID')
        runRequest(`Get Order ${getId}`, () => api.order.getById(getId))
    }

    // --- 4. DELETE Order ---
    const [deleteId, setDeleteId] = useState('')
    const handleDelete = () => {
        if (!deleteId) return alert('Enter ID')
        runRequest(`Delete Order ${deleteId}`, () => api.order.delete(deleteId))
    }

    // Універсальна функція запиту
    const runRequest = async (name, apiCall) => {
        setLoading(true)
        setLastResponse(null)
        try {
            const res = await apiCall()
            setLastResponse({ action: name, success: true, data: res })
        } catch (err) {
            setLastResponse({ action: name, success: false, error: err.message, details: err.data })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-10">
            <h1 className="text-3xl font-bold text-gray-800 border-b pb-4">Order Service Testing</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* --- CARD 1: CREATE ORDER --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-orange-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded">POST</span>
                        <h3 className="font-bold text-lg">Create Order</h3>
                    </div>
                    <form onSubmit={handleCreate} className="space-y-3">
                        <input
                            placeholder="Product Name (e.g. MacBook Pro)"
                            className="w-full border p-2 rounded text-sm"
                            required
                            value={createForm.product_name}
                            onChange={e => setCreateForm({...createForm, product_name: e.target.value})}
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="number"
                                placeholder="Quantity"
                                className="w-full border p-2 rounded text-sm"
                                required
                                min="1"
                                value={createForm.quantity}
                                onChange={e => setCreateForm({...createForm, quantity: e.target.value})}
                            />
                            <input
                                type="number"
                                placeholder="Price (e.g. 999.99)"
                                className="w-full border p-2 rounded text-sm"
                                required
                                step="0.01"
                                value={createForm.price}
                                onChange={e => setCreateForm({...createForm, price: e.target.value})}
                            />
                        </div>
                        <button disabled={loading} className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded font-medium transition">
                            Place Order
                        </button>
                    </form>
                </div>

                {/* --- CARD 2: GET ALL ORDERS --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-teal-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                        <h3 className="font-bold text-lg">Get All Orders</h3>
                    </div>
                    <p className="text-gray-500 text-sm mb-4">Retrieves a list of all orders in the system.</p>
                    <button onClick={handleGetAll} disabled={loading} className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded font-medium transition">
                        Fetch Orders List
                    </button>
                </div>

                {/* --- CARD 3: GET BY ID --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-teal-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-teal-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                        <h3 className="font-bold text-lg">Get Order by ID</h3>
                    </div>
                    <div className="flex gap-2">
                        <input
                            placeholder="Order ID (e.g. 1)"
                            className="flex-1 border p-2 rounded text-sm"
                            value={getId}
                            onChange={e => setGetId(e.target.value)}
                        />
                        <button onClick={handleGetById} disabled={loading} className="bg-teal-600 hover:bg-teal-700 text-white px-4 rounded font-medium transition">
                            Get
                        </button>
                    </div>
                </div>

                {/* --- CARD 4: DELETE ORDER --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-red-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">DEL</span>
                        <h3 className="font-bold text-lg">Delete Order</h3>
                    </div>
                    <div className="flex gap-2">
                        <input
                            placeholder="Order ID to delete"
                            className="flex-1 border p-2 rounded text-sm"
                            value={deleteId}
                            onChange={e => setDeleteId(e.target.value)}
                        />
                        <button onClick={handleDelete} disabled={loading} className="bg-red-600 hover:bg-red-700 text-white px-4 rounded font-medium transition">
                            Delete
                        </button>
                    </div>
                </div>

            </div>

            {/* --- CONSOLE --- */}
            <div className="mt-8 bg-gray-900 rounded-xl p-6 text-gray-100 shadow-xl">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Response Console</h3>
                {loading ? (
                    <div className="animate-pulse text-orange-400 font-mono">Processing order request...</div>
                ) : lastResponse ? (
                    <div className="font-mono text-sm">
                        <div className="mb-2">
               <span className={lastResponse.success ? "text-green-400" : "text-red-400"}>
                 [{lastResponse.success ? "SUCCESS" : "ERROR"}]
               </span>
                            <span className="ml-2 text-blue-300">{lastResponse.action}</span>
                        </div>
                        {lastResponse.error && <div className="text-red-300 mb-2">Error: {lastResponse.error}</div>}
                        <pre className="bg-black/50 p-4 rounded overflow-x-auto text-xs text-green-300">
               {JSON.stringify(lastResponse.data || lastResponse.details, null, 2)}
             </pre>
                    </div>
                ) : (
                    <div className="text-gray-600 italic">Ready for operations...</div>
                )}
            </div>
        </div>
    )
}