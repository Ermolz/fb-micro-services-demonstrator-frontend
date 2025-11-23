import React, { useState } from 'react'
import { useApi } from '../context/ApiContext.jsx'

export default function PaymentTestPage() {
    const { api } = useApi()

    // Стан для консолі
    const [lastResponse, setLastResponse] = useState(null)
    const [loading, setLoading] = useState(false)

    // --- 1. POST Create Payment ---
    const [createForm, setCreateForm] = useState({ userId: '', orderId: '', amount: '' })

    const handleCreate = async (e) => {
        e.preventDefault()
        const payload = {
            userId: parseInt(createForm.userId),
            orderId: parseInt(createForm.orderId),
            amount: parseFloat(createForm.amount)
        }
        runRequest('Create Payment', () => api.payment.create(payload))
    }

    // --- 2. GET Payment by ID ---
    const [getId, setGetId] = useState('')
    const handleGetById = () => {
        if (!getId) return alert('Enter Payment ID')
        runRequest(`Get Payment ${getId}`, () => api.payment.getById(getId))
    }

    // --- 3. GET Payments by User ID ---
    const [getUserId, setGetUserId] = useState('')
    const handleGetByUserId = () => {
        if (!getUserId) return alert('Enter User ID')
        runRequest(`Get Payments for User ${getUserId}`, () => api.payment.getByUserId(getUserId))
    }

    // --- 4. PUT Update Payment Status ---
    const [updateId, setUpdateId] = useState('')
    const [status, setStatus] = useState('success') // default value

    const handleUpdateStatus = (e) => {
        e.preventDefault()
        if (!updateId) return alert('Enter Payment ID')
        runRequest(`Update Payment ${updateId} Status`, () => api.payment.updateStatus(updateId, status))
    }

    // Універсальна функція запуску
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
            <h1 className="text-3xl font-bold text-gray-800 border-b pb-4">Payment Service Testing</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* --- CARD 1: CREATE PAYMENT --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded">POST</span>
                        <h3 className="font-bold text-lg">Create Payment</h3>
                    </div>
                    <form onSubmit={handleCreate} className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="number" placeholder="User ID" className="w-full border p-2 rounded text-sm" required
                                value={createForm.userId} onChange={e => setCreateForm({...createForm, userId: e.target.value})}
                            />
                            <input
                                type="number" placeholder="Order ID" className="w-full border p-2 rounded text-sm" required
                                value={createForm.orderId} onChange={e => setCreateForm({...createForm, orderId: e.target.value})}
                            />
                        </div>
                        <input
                            type="number" placeholder="Amount (e.g. 100.50)" step="0.01" className="w-full border p-2 rounded text-sm" required
                            value={createForm.amount} onChange={e => setCreateForm({...createForm, amount: e.target.value})}
                        />
                        <button disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded font-medium transition">
                            Process Payment
                        </button>
                    </form>
                </div>

                {/* --- CARD 2: GET BY ID --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-green-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                        <h3 className="font-bold text-lg">Get Payment by ID</h3>
                    </div>
                    <div className="flex gap-2">
                        <input
                            placeholder="Payment ID" className="flex-1 border p-2 rounded text-sm"
                            value={getId} onChange={e => setGetId(e.target.value)}
                        />
                        <button onClick={handleGetById} disabled={loading} className="bg-green-600 hover:bg-green-700 text-white px-4 rounded font-medium transition">
                            Fetch
                        </button>
                    </div>
                </div>

                {/* --- CARD 3: GET BY USER ID --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-green-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                        <h3 className="font-bold text-lg">Get Payments by User ID</h3>
                    </div>
                    <div className="flex gap-2">
                        <input
                            placeholder="User ID" className="flex-1 border p-2 rounded text-sm"
                            value={getUserId} onChange={e => setGetUserId(e.target.value)}
                        />
                        <button onClick={handleGetByUserId} disabled={loading} className="bg-green-600 hover:bg-green-700 text-white px-4 rounded font-medium transition">
                            Fetch All
                        </button>
                    </div>
                </div>

                {/* --- CARD 4: UPDATE STATUS --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">PUT</span>
                        <h3 className="font-bold text-lg">Update Payment Status</h3>
                    </div>
                    <form onSubmit={handleUpdateStatus} className="space-y-3">
                        <input
                            placeholder="Payment ID" className="w-full border p-2 rounded text-sm" required
                            value={updateId} onChange={e => setUpdateId(e.target.value)}
                        />
                        <select
                            className="w-full border p-2 rounded text-sm bg-white"
                            value={status} onChange={e => setStatus(e.target.value)}
                        >
                            <option value="success">success</option>
                            <option value="failed">failed</option>
                            <option value="pending">pending</option>
                            <option value="declined">declined</option>
                        </select>
                        <button disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-medium transition">
                            Update Status
                        </button>
                    </form>
                </div>

            </div>

            {/* --- CONSOLE --- */}
            <div className="mt-8 bg-gray-900 rounded-xl p-6 text-gray-100 shadow-xl">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Response Console</h3>
                {loading ? (
                    <div className="animate-pulse text-indigo-400 font-mono">Processing transaction...</div>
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
                    <div className="text-gray-600 italic">Ready for payments...</div>
                )}
            </div>
        </div>
    )
}