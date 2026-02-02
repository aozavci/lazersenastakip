'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const authenticate = (user: string, pass: string): string | null => {
    // Hardcoded demo credentials
    const credentials: Record<string, { password: string; role: string }> = {
      'admin': { password: 'admin', role: 'patron' },
      'patron': { password: 'patron', role: 'patron' },
      'calisan': { password: 'calisan', role: 'calisan' },
      'ahmet': { password: '123', role: 'patron' },
      'ayse': { password: '123', role: 'calisan' },
      'mehmet': { password: '123', role: 'calisan' },
      'fatma': { password: '123', role: 'calisan' }
    }

    // Check hardcoded credentials first
    const userCred = credentials[user]
    if (userCred && userCred.password === pass) {
      return userCred.role
    }

    // Check users from localStorage (added via settings)
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]')
      const foundUser = users.find((u: any) => u.username === user && u.password === pass)
      if (foundUser) {
        return foundUser.role
      }
    } catch (error) {
      console.error('Error reading users from localStorage:', error)
    }

    return null
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!username.trim() || !password.trim()) {
      setError('Lütfen kullanıcı adı ve şifreyi girin!')
      setLoading(false)
      return
    }

    const role = authenticate(username.trim(), password.trim())

    if (role) {
      localStorage.setItem('user', JSON.stringify({ username: username.trim(), role }))
      setTimeout(() => {
        router.push('/dashboard')
      }, 500)
    } else {
      setError('Kullanıcı adı veya şifre hatalı!')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-purple-800 p-8 text-white text-center">
            <div className="text-5xl mb-4">💎</div>
            <h1 className="text-2xl font-bold mb-2">Güzellik Merkezi</h1>
            <p className="text-purple-200">Yönetim Sistemi</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="p-8 space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Kullanıcı Adı
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-600 focus:outline-none transition-colors bg-gray-50 focus:bg-white"
                placeholder="Kullanıcı adınızı girin..."
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Şifre
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-600 focus:outline-none transition-colors bg-gray-50 focus:bg-white"
                placeholder="Şifrenizi girin..."
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-purple-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
            </button>

            <div className="text-center text-sm text-gray-500 mt-4">
              <p>Demo Hesaplar:</p>
              <p className="text-xs mt-1">admin/admin, patron/patron, calisan/calisan</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
