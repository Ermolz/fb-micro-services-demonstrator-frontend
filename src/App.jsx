import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import { ApiProvider } from './context/ApiContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import AuthPage from './pages/AuthPage.jsx'
import UserProfile from './pages/UserProfile.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import PaymentPage from './pages/PaymentPage.jsx'
import HealthPage from './pages/HealthPage.jsx'
// Test Pages
import UserTestPage from './pages/UserTestPage.jsx'
import OrderTestPage from './pages/OrderTestPage.jsx'
import PaymentTestPage from './pages/PaymentTestPage.jsx'
import NotificationTestPage from './pages/NotificationTestPage.jsx' // <--- ІМПОРТ
import RequestLogger from './components/RequestLogger.jsx'

export default function App() {
    return (
        <ApiProvider>
            <AuthProvider>
                <div className="flex min-h-screen bg-neutral-50 text-neutral-900 font-sans">
                    <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">

                        <nav className="flex items-center gap-4 mb-8 p-4 bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                            <div className="font-bold text-xl text-gray-800 mr-2">MicroDemo</div>

                            <Link to="/orders" className="text-gray-600 hover:text-blue-600 font-medium whitespace-nowrap">Orders</Link>
                            <Link to="/profile" className="text-gray-600 hover:text-blue-600 font-medium whitespace-nowrap">Profile</Link>

                            {/* DEV TOOLS SECTION */}
                            <div className="flex items-center gap-2 border-l pl-4 ml-2">
                                <Link to="/users-test" className="text-gray-600 hover:text-purple-600 font-medium whitespace-nowrap flex items-center gap-1 text-sm">
                                    <span className="bg-purple-100 text-purple-700 px-1 rounded text-[10px]">DEV</span> User
                                </Link>
                                <Link to="/orders-test" className="text-gray-600 hover:text-orange-600 font-medium whitespace-nowrap flex items-center gap-1 text-sm">
                                    <span className="bg-orange-100 text-orange-700 px-1 rounded text-[10px]">DEV</span> Order
                                </Link>
                                <Link to="/payments-test" className="text-gray-600 hover:text-indigo-600 font-medium whitespace-nowrap flex items-center gap-1 text-sm">
                                    <span className="bg-indigo-100 text-indigo-700 px-1 rounded text-[10px]">DEV</span> Payment
                                </Link>
                                {/* Новий лінк */}
                                <Link to="/notifications-test" className="text-gray-600 hover:text-pink-600 font-medium whitespace-nowrap flex items-center gap-1 text-sm">
                                    <span className="bg-pink-100 text-pink-700 px-1 rounded text-[10px]">DEV</span> Notif
                                </Link>
                            </div>

                            <Link to="/health" className="ml-4 text-gray-600 hover:text-green-600 font-medium whitespace-nowrap flex items-center gap-1">
                                <span>Status</span>
                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                            </Link>

                            <div className="ml-auto pl-4">
                                <Link to="/auth" className="text-blue-600 hover:text-blue-700 font-medium whitespace-nowrap">Login / Register</Link>
                            </div>
                        </nav>

                        <Routes>
                            <Route path="/auth" element={<AuthPage />} />
                            <Route path="/profile" element={<UserProfile />} />
                            <Route path="/orders" element={<OrdersPage />} />
                            <Route path="/payment/:orderId" element={<PaymentPage />} />
                            <Route path="/health" element={<HealthPage />} />

                            {/* Dev Routes */}
                            <Route path="/users-test" element={<UserTestPage />} />
                            <Route path="/orders-test" element={<OrderTestPage />} />
                            <Route path="/payments-test" element={<PaymentTestPage />} />
                            <Route path="/notifications-test" element={<NotificationTestPage />} /> {/* <--- РОУТ */}

                            <Route path="*" element={<AuthPage />} />
                        </Routes>
                    </main>
                    <RequestLogger />
                </div>
            </AuthProvider>
        </ApiProvider>
    )
}