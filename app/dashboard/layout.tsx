'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Home, Users, Calendar, DollarSign, Settings, LogOut, 
  UserPlus, Search, CalendarPlus, TrendingUp, Menu, X, Bell 
} from 'lucide-react'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [user, setUser] = useState<{ username: string; role: string } | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState({ customers: 0, appointments: 0, revenue: 0 })

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
    } else {
      setUser(JSON.parse(userData))
    }
    loadStats()
  }, [router])

  const loadStats = () => {
    try {
      const customers = JSON.parse(localStorage.getItem('customers') || '[]')
      const appointments = JSON.parse(localStorage.getItem('appointments') || '[]')
      const transactions = JSON.parse(localStorage.getItem('transactions') || '[]')
      
      const approvedTransactions = transactions.filter((t: any) => t.status === 'Onaylandı' && t.type === 'Gelir')
      const revenue = approvedTransactions.reduce((sum: number, t: any) => sum + (t.amount || 0), 0)
      
      setStats({
        customers: customers.length,
        appointments: appointments.length,
        revenue: revenue
      })
    } catch (error) {
      console.error('Stats loading error:', error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    router.push('/login')
  }

  if (!user) {
    return null
  }

  const menuItems = [
    { icon: Home, label: 'Ana Panel', href: '/dashboard', roles: ['patron', 'calisan'] },
    { icon: Users, label: 'Müşteriler', href: '/dashboard/customers', roles: ['patron', 'calisan'] },
    { icon: Calendar, label: 'Randevular', href: '/dashboard/appointments', roles: ['patron', 'calisan'] },
    { icon: CalendarPlus, label: 'Randevu Takvimi', href: '/dashboard/calendar', roles: ['patron', 'calisan'] },
    { icon: Bell, label: 'Taksit Hatırlatma', href: '/dashboard/installments', roles: ['patron', 'calisan'] },
    { icon: DollarSign, label: 'Merkez Kasa', href: '/dashboard/financial', roles: ['patron'] },
    { icon: Settings, label: 'Ayarlar', href: '/dashboard/settings', roles: ['patron'] },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700 text-white shadow-2xl sticky top-0 z-40 backdrop-blur-sm bg-opacity-95">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-purple-700 transition-colors"
              >
                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <div className="flex items-center space-x-3">
                <span className="text-3xl">💎</span>
                <div>
                  <h1 className="text-xl font-bold">Güzellik Merkezi</h1>
                  <p className="text-xs text-purple-200">Yönetim Sistemi</p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden md:block text-right">
                <p className="font-semibold">👤 {user.username}</p>
                <p className="text-xs text-purple-200">🔑 {user.role.toUpperCase()}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Çıkış</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white/80 backdrop-blur-xl shadow-2xl transform transition-transform duration-300 ease-in-out border-r border-purple-100
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          mt-[73px] lg:mt-0
        `}>
          <div className="p-6 space-y-2">
            <h2 className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 uppercase tracking-wider mb-4">
              🚀 Hızlı İşlemler
            </h2>
            {menuItems
              .filter(item => item.roles.includes(user.role))
              .map((item) => (
                <button
                  key={item.href}
                  onClick={() => {
                    router.push(item.href)
                    setSidebarOpen(false)
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-gradient-to-r hover:from-purple-100 hover:to-pink-100 hover:text-purple-700 transition-all duration-200 text-left font-semibold text-gray-700 hover:shadow-md hover:scale-105 transform"
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </button>
              ))}
          </div>

          <div className="p-6 border-t border-purple-100">
            <h3 className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 uppercase tracking-wider mb-4">
              📈 Canlı İstatistikler
            </h3>
            <div className="space-y-3">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-xs font-semibold uppercase tracking-wide">Müşteriler</p>
                    <p className="text-white text-2xl font-bold mt-1">{stats.customers}</p>
                  </div>
                  <div className="bg-white/20 p-3 rounded-lg">
                    <Users size={24} className="text-white" />
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-xs font-semibold uppercase tracking-wide">Randevular</p>
                    <p className="text-white text-2xl font-bold mt-1">{stats.appointments}</p>
                  </div>
                  <div className="bg-white/20 p-3 rounded-lg">
                    <Calendar size={24} className="text-white" />
                  </div>
                </div>
              </div>
              
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-xs font-semibold uppercase tracking-wide">Toplam Gelir</p>
                    <p className="text-white text-xl font-bold mt-1">{stats.revenue.toLocaleString('tr-TR')} ₺</p>
                  </div>
                  <div className="bg-white/20 p-3 rounded-lg">
                    <DollarSign size={24} className="text-white" />
                  </div>
                </div>
              </div>
              
              <button
                onClick={loadStats}
                className="w-full mt-2 px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded-lg text-xs font-semibold hover:from-gray-200 hover:to-gray-300 transition-all flex items-center justify-center space-x-2"
              >
                <TrendingUp size={14} />
                <span>Yenile</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-8 min-h-screen">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
