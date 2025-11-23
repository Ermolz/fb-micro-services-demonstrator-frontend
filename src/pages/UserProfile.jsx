import React, { useEffect, useState } from 'react'
import { useApi } from '../context/ApiContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function UserProfile() {
    const { user, logout } = useAuth()
    const { api } = useApi()

    const [profileData, setProfileData] = useState(null)
    const [notifications, setNotifications] = useState([])
    const [loading, setLoading] = useState(false)

    // Завантаження профілю та сповіщень
    useEffect(() => {
        if (!user?.id) return

        const loadData = async () => {
            setLoading(true)
            try {
                // 1. Отримуємо User Profile
                const userData = await api.user.getById(user.id)
                setProfileData(userData.user || userData)

                // 2. Отримуємо Notifications
                const notifData = await api.notification.getByUserId(user.id)
                setNotifications(notifData.notifications || [])
            } catch (e) {
                console.error("Failed to load profile data", e)
            } finally {
                setLoading(false)
            }
        }

        loadData()
    }, [user, api])

    if (!user) return <div>Please log in</div>

    return (
        <div className="space-y-6">
            {/* Profile Header */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{profileData?.name || 'Loading...'}</h1>
                        <p className="text-gray-500">{profileData?.email || user.email}</p>
                        <p className="text-gray-400 text-sm mt-1">{profileData?.phone}</p>
                        <p className="text-gray-400 text-sm">{profileData?.address}</p>
                    </div>
                    <button
                        onClick={logout}
                        className="text-sm text-red-600 hover:bg-red-50 px-3 py-1 rounded transition-colors"
                    >
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Notifications Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Notifications</h3>
                    <button
                        onClick={() => api.notification.markAllRead(user.id).then(() => setNotifications([]))}
                        className="text-xs text-blue-600 hover:underline"
                    >
                        Mark all read
                    </button>
                </div>

                {loading && <p className="text-gray-400 text-sm">Loading...</p>}

                <ul className="space-y-3">
                    {notifications.length === 0 && !loading ? (
                        <li className="text-gray-400 text-sm italic">No new notifications</li>
                    ) : (
                        notifications.map(n => (
                            <li key={n.id} className={`p-3 rounded border ${n.read ? 'bg-gray-50 border-gray-100' : 'bg-blue-50 border-blue-100'}`}>
                                <div className="font-medium text-sm text-gray-900">{n.title}</div>
                                <div className="text-sm text-gray-600">{n.message}</div>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </div>
    )
}