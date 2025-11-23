import React, { useState } from 'react'
import { useApi } from '../context/ApiContext.jsx'

export default function NotificationTestPage() {
    const { api } = useApi()

    const [lastResponse, setLastResponse] = useState(null)
    const [loading, setLoading] = useState(false)

    // --- STATE FOR INPUTS ---
    const [userId, setUserId] = useState('')
    const [notificationId, setNotificationId] = useState('')

    // Helper for requests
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
            <h1 className="text-3xl font-bold text-gray-800 border-b pb-4">Notification Service Testing</h1>

            {/* GLOBAL CONTROLS - Щоб не вводити ID щоразу в кожну картку */}
            <div className="bg-gray-100 p-4 rounded-lg flex gap-4 items-end">
                <div className="flex-1">
                    <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Target User ID</label>
                    <input
                        value={userId} onChange={e => setUserId(e.target.value)}
                        placeholder="e.g. 1" className="w-full border p-2 rounded"
                    />
                </div>
                <div className="flex-1">
                    <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Target Notification ID</label>
                    <input
                        value={notificationId} onChange={e => setNotificationId(e.target.value)}
                        placeholder="e.g. 5" className="w-full border p-2 rounded"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* --- 1. GET Notifications by User ID --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-pink-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-pink-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                        <h3 className="font-bold text-lg">Get All by User</h3>
                    </div>
                    <button
                        onClick={() => userId ? runRequest(`Get Notifs for User ${userId}`, () => api.notification.getByUserId(userId)) : alert('Enter User ID above')}
                        disabled={loading}
                        className="w-full bg-pink-600 hover:bg-pink-700 text-white py-2 rounded font-medium transition"
                    >
                        Fetch User Notifications
                    </button>
                </div>

                {/* --- 2. GET Unread Count --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-pink-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-pink-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                        <h3 className="font-bold text-lg">Get Unread Count</h3>
                    </div>
                    <button
                        onClick={() => userId ? runRequest(`Get Unread Count ${userId}`, () => api.notification.getUnreadCount(userId)) : alert('Enter User ID above')}
                        disabled={loading}
                        className="w-full bg-pink-600 hover:bg-pink-700 text-white py-2 rounded font-medium transition"
                    >
                        Check Unread Count
                    </button>
                </div>

                {/* --- 3. GET Notification by ID --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-pink-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-pink-600 text-white text-xs font-bold px-2 py-1 rounded">GET</span>
                        <h3 className="font-bold text-lg">Get Single Notification</h3>
                    </div>
                    <button
                        onClick={() => notificationId ? runRequest(`Get Notification ${notificationId}`, () => api.notification.getById(notificationId)) : alert('Enter Notification ID above')}
                        disabled={loading}
                        className="w-full bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100 py-2 rounded font-medium transition"
                    >
                        Fetch by ID
                    </button>
                </div>

                {/* --- 4. DELETE Notification --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-red-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">DEL</span>
                        <h3 className="font-bold text-lg">Delete Notification</h3>
                    </div>
                    <button
                        onClick={() => notificationId ? runRequest(`Delete Notification ${notificationId}`, () => api.notification.delete(notificationId)) : alert('Enter Notification ID above')}
                        disabled={loading}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded font-medium transition"
                    >
                        Delete
                    </button>
                </div>

                {/* --- 5. PUT Mark As Read --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">PUT</span>
                        <h3 className="font-bold text-lg">Mark One as Read</h3>
                    </div>
                    <button
                        onClick={() => notificationId ? runRequest(`Mark Read ${notificationId}`, () => api.notification.markAsRead(notificationId)) : alert('Enter Notification ID above')}
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-medium transition"
                    >
                        Mark as Read
                    </button>
                </div>

                {/* --- 6. PUT Mark All Read --- */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-200">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">PUT</span>
                        <h3 className="font-bold text-lg">Mark ALL as Read</h3>
                    </div>
                    <button
                        onClick={() => userId ? runRequest(`Mark All Read for User ${userId}`, () => api.notification.markAllRead(userId)) : alert('Enter User ID above')}
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-medium transition"
                    >
                        Mark All Read
                    </button>
                </div>

            </div>

            {/* --- CONSOLE --- */}
            <div className="mt-8 bg-gray-900 rounded-xl p-6 text-gray-100 shadow-xl">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Response Console</h3>
                {loading ? (
                    <div className="animate-pulse text-pink-400 font-mono">Sending signal...</div>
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
                    <div className="text-gray-600 italic">Listening for notifications...</div>
                )}
            </div>
        </div>
    )
}