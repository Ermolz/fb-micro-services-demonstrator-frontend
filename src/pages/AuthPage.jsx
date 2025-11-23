import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function AuthPage() {
    const { login, register } = useAuth()
    const navigate = useNavigate()

    // Стан для перемикання між Входом та Реєстрацією
    const [isLogin, setIsLogin] = useState(true)

    const [email, setEmail] = useState('test@example.com')
    const [password, setPassword] = useState('password123')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    // Перемикач режимів, очищає помилки
    const toggleMode = () => {
        setIsLogin(!isLogin)
        setError('')
    }

    async function onSubmit(e) {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            if (isLogin) {
                // --- ЛОГІКА ВХОДУ ---
                await login({ email, password })
                navigate('/profile')
            } else {
                // --- ЛОГІКА РЕЄСТРАЦІЇ ---
                // 1. Реєструємо
                await register({ email, password })

                // 2. Якщо реєстрація успішна, пробуємо відразу увійти (UX)
                // Це зручно для користувача
                try {
                    await login({ email, password })
                    navigate('/profile')
                } catch (loginErr) {
                    // Якщо авто-логін не вдався, просто перемикаємо на форму входу
                    setIsLogin(true)
                    alert('Registration successful! Please log in.')
                }
            }
        } catch (err) {
            console.error(err)
            // Витягуємо повідомлення про помилку з відповіді API
            setError(err?.data?.message || err.message || 'Operation failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="max-w-md w-full mx-4">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            {isLogin ? 'Welcome Back' : 'Create Account'}
                        </h1>
                        <p className="text-gray-600">
                            {isLogin ? 'Sign in to your account' : 'Get started with our platform'}
                        </p>
                    </div>

                    <form onSubmit={onSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                            <input
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none"
                                placeholder="Enter your email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                type="email"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                            <input
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none"
                                placeholder="Enter your password"
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>

                        <button
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 focus:ring-4 focus:ring-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                            disabled={loading}
                            type="submit"
                        >
                            {loading ? (
                                <div className="flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                    {isLogin ? 'Signing in...' : 'Registering...'}
                                </div>
                            ) : (
                                isLogin ? 'Sign In' : 'Sign Up'
                            )}
                        </button>
                    </form>

                    {error && (
                        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 text-red-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                                <span className="text-red-700 text-sm font-medium break-words w-full">{error}</span>
                            </div>
                        </div>
                    )}

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600">
                            {isLogin ? "Don't have an account? " : "Already have an account? "}
                            <button
                                type="button"
                                onClick={toggleMode}
                                className="text-blue-600 hover:text-blue-500 font-medium ml-1 focus:outline-none hover:underline"
                            >
                                {isLogin ? 'Sign up' : 'Log in'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}