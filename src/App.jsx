import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import { ApiProvider } from './context/ApiContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import AuthPage from './pages/AuthPage.jsx'
import UserProfile from './pages/UserProfile.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import PaymentPage from './pages/PaymentPage.jsx'
import RequestLogger from './components/RequestLogger.jsx'

export default function App() {
  return (
    <ApiProvider>
      <AuthProvider>
        <div className="flex min-h-screen bg-neutral-100 text-neutral-900">
          <main className="flex-1 p-4 md:p-6 lg:p-8">
            {/* TAILWIND TEST - яркие цвета */}
            <div className="mb-4 p-4 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 text-white font-bold text-center rounded-lg shadow-lg">
              🎨 TAILWIND TEST: Если видишь радужный градиент - стили работают!
            </div>
            <nav className="flex gap-4 mb-4 text-blue-600">
              <Link to="/auth" className="hover:underline">Auth</Link>
              <Link to="/profile" className="hover:underline">Profile</Link>
              <Link to="/orders" className="hover:underline">Orders</Link>
            </nav>
            <Routes>
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/payment/:orderId" element={<PaymentPage />} />
              <Route path="*" element={<AuthPage />} />
            </Routes>
          </main>
          <RequestLogger />
        </div>
      </AuthProvider>
    </ApiProvider>
  )
}


