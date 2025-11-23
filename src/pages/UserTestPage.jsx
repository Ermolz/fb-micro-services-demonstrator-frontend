import React, { useState } from 'react'
import { useApi } from '../context/ApiContext.jsx'

export default function UserTestPage() {
    const { api } = useApi()

    // Стан для виводу результатів
    const [lastResponse, setLastResponse] = useState(null)
    const [loading, setLoading] = useState(false)

    // --- 1. POST Create User ---
    const [createForm, setCreateForm] = useState({ name: '', email: '', phone: '', address: '' })

    const handleCreate = async (e) => {
        e.preventDefault()
        runRequest('Create User', () => api.user.create(createForm))
    }

    // --- 2. GET All Users ---
    const handleGetAll = () => {
        runRequest('Get All Users', () => api.user.getAll())
    }

    // --- 3. GET User by ID ---
    const [getId, setGetId] = useState('')
    const handleGetById = () => {
        if (!getId) return alert('Enter ID')
        runRequest(`Get User ${getId}`, () => api.user.getById(getId))
    }

    // --- 4. PUT Update User ---
    const [updateId, setUpdateId] = useState('')
    const [updateForm, setUpdateForm] = useState({ name: '', email: '', phone: '', address: '' })

    const handleUpdate = (e) => {
        e.preventDefault()
        if (!updateId) return alert('Enter ID')
        runRequest(`Update User ${updateId}`, () => api.user.update(updateId, updateForm))
    }

    // --- 5. DELETE User ---
    const [deleteId, setDeleteId] = useState('')
    const handleDelete = () => {
        if (!deleteId) return alert('Enter ID')
        runRequest(`Delete User ${deleteId}`, () => api.user.delete(deleteId))
    }

    // Загальна функція для виконання запитів
    const runRequest = async (name, apiCall) => {
        setLoading(true)
        setLastResponse(null)
        try {
            const res = await apiCall()
            setLastResponse({
                action: name,
                success: true,
                data: res
            })
        } catch (err) {
            setLastResponse({
                action: name,
                success: false,
                error: err.message,
                details: err.data
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-10">
            <h1 className="text-3xl font-bold text-gray-800 border-b pb-4">User Service Testing</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* --- CARD 1: CREATE USER --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-yellow-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded">POST</span>
                        <h3 className="font-bold text-lg">Create User Profile</h3>
                    </div>
                    <form onSubmit={handleCreate} className="space-y-3">
                        <input
                            placeholder="Name" className="w-full border p-2 rounded text-sm" required
                            value={createForm.name} onChange={e => setCreateForm({...createForm, name: e.target.value})}
                        />
                        <input
                            placeholder="Email" className="w-full border p-2 rounded text-sm" required type="email"
                            value={createForm.email} onChange={e => setCreateForm({...createForm, email: e.target.value})}
                        />
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                placeholder="Phone" className="w-full border p-2 rounded text-sm"
                                value={createForm.phone} onChange={e => setCreateForm({...createForm, phone: e.target.value})}
                            />
                            <input
                                placeholder="Address" className="w-full border p-2 rounded text-sm"
                                value={createForm.address} onChange={e => setCreateForm({...createForm, address: e.target.value})}
                            />
                        </div>
                        <button disabled={loading} className="w-full bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded font-medium transition">
                            Send Request
                        </button>
                    </form>
                </div>

                {/* --- CARD 2: GET ALL USERS --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-green-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                        <h3 className="font-bold text-lg">Get All Users</h3>
                    </div>
                    <p className="text-gray-500 text-sm mb-4">Fetches the list of all registered users.</p>
                    <button onClick={handleGetAll} disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded font-medium transition">
                        Fetch List
                    </button>
                </div>

                {/* --- CARD 3: GET BY ID --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-green-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-green-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                        <h3 className="font-bold text-lg">Get User by ID</h3>
                    </div>
                    <div className="flex gap-2">
                        <input
                            placeholder="User ID (e.g. 1)" className="flex-1 border p-2 rounded text-sm"
                            value={getId} onChange={e => setGetId(e.target.value)}
                        />
                        <button onClick={handleGetById} disabled={loading} className="bg-green-600 hover:bg-green-700 text-white px-4 rounded font-medium transition">
                            Get
                        </button>
                    </div>
                </div>

                {/* --- CARD 4: UPDATE USER --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">PUT</span>
                        <h3 className="font-bold text-lg">Update User</h3>
                    </div>
                    <form onSubmit={handleUpdate} className="space-y-3">
                        <input
                            placeholder="Target User ID" className="w-full border-2 border-blue-100 p-2 rounded text-sm font-mono" required
                            value={updateId} onChange={e => setUpdateId(e.target.value)}
                        />
                        <div className="border-t pt-2 space-y-2">
                            <input
                                placeholder="New Name" className="w-full border p-2 rounded text-sm"
                                value={updateForm.name} onChange={e => setUpdateForm({...updateForm, name: e.target.value})}
                            />
                            <input
                                placeholder="New Email" className="w-full border p-2 rounded text-sm"
                                value={updateForm.email} onChange={e => setUpdateForm({...updateForm, email: e.target.value})}
                            />
                        </div>
                        <button disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-medium transition">
                            Update User
                        </button>
                    </form>
                </div>

                {/* --- CARD 5: DELETE USER --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-red-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">DEL</span>
                        <h3 className="font-bold text-lg">Delete User</h3>
                    </div>
                    <div className="flex gap-2">
                        <input
                            placeholder="User ID to delete" className="flex-1 border p-2 rounded text-sm"
                            value={deleteId} onChange={e => setDeleteId(e.target.value)}
                        />
                        <button onClick={handleDelete} disabled={loading} className="bg-red-600 hover:bg-red-700 text-white px-4 rounded font-medium transition">
                            Delete
                        </button>
                    </div>
                </div>

            </div>

            {/* --- RESPONSE CONSOLE --- */}
            <div className="mt-8 bg-gray-900 rounded-xl p-6 text-gray-100 shadow-xl">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Server Response Console</h3>
                {loading ? (
                    <div className="animate-pulse text-yellow-400 font-mono">Sending request...</div>
                ) : lastResponse ? (
                    <div className="font-mono text-sm">
                        <div className="mb-2">
               <span className={lastResponse.success ? "text-green-400" : "text-red-400"}>
                 [{lastResponse.success ? "SUCCESS" : "ERROR"}]
               </span>
                            <span className="ml-2 text-blue-300">{lastResponse.action}</span>
                        </div>
                        {lastResponse.error && <div className="text-red-300 mb-2">Message: {lastResponse.error}</div>}
                        <pre className="bg-black/50 p-4 rounded overflow-x-auto text-xs text-green-300">
               {JSON.stringify(lastResponse.data || lastResponse.details, null, 2)}
             </pre>
                    </div>
                ) : (
                    <div className="text-gray-600 italic">Waiting for interaction...</div>
                )}
            </div>
        </div>
    )
}