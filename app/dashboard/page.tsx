'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Users, DollarSign, Clock, RefreshCw } from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<{ username: string; role: string } | null>(null)
  const [stats, setStats] = useState({
    todayAppointments: 0,
    newCustomers: 0,
    todayRevenue: 0,
    pendingApprovals: 0
  })
  const [recentActivities, setRecentActivities] = useState<any[]>([])

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      setUser(JSON.parse(userData))
    }
    loadStats()
    loadRecentActivities()

    // Sayfa her görünür olduğunda istatistikleri yenile
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadStats()
        loadRecentActivities()
      }
    }

    // Storage değişikliklerini dinle (başka sekmeden güncelleme olursa)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'transactions' || e.key === 'appointments' || e.key === 'customers') {
        loadStats()
        loadRecentActivities()
      }
    }

    // Custom event listener - finansal sayfadan ödeme onaylandığında
    const handleTransactionsUpdate = () => {
      loadStats()
      loadRecentActivities()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('transactionsUpdated', handleTransactionsUpdate)
    window.addEventListener('focus', () => {
      loadStats()
      loadRecentActivities()
    })

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('transactionsUpdated', handleTransactionsUpdate)
      window.removeEventListener('focus', () => {
        loadStats()
        loadRecentActivities()
      })
    }
  }, [])

  const loadStats = () => {
    try {
      const today = new Date().toISOString().split('T')[0]
      
      // Bugünkü randevular
      const appointments = JSON.parse(localStorage.getItem('appointments') || '[]')
      const todayAppointments = appointments.filter((a: any) => a.date === today).length
      
      // Yeni müşteriler (bugün eklenenler)
      const customers = JSON.parse(localStorage.getItem('customers') || '[]')
      const newCustomers = customers.filter((c: any) => {
        const createdDate = c.created_at ? new Date(c.created_at).toISOString().split('T')[0] : ''
        return createdDate === today
      }).length
      
      // Bugünkü gelir (onaylanmış)
      const transactions = JSON.parse(localStorage.getItem('transactions') || '[]')
      const todayRevenue = transactions
        .filter((t: any) => t.date === today && t.status === 'Onaylandı' && t.type === 'Gelir')
        .reduce((sum: number, t: any) => sum + (t.amount || 0), 0)
      
      // Onay bekleyen ödemeler - randevulardan da kontrol et
      const pendingTransactions = transactions.filter((t: any) => t.status === 'Bekliyor')
      const pendingAppointments = appointments.filter((a: any) => a.paymentStatus === 'Bekliyor')
      const pendingApprovals = pendingTransactions.length + pendingAppointments.length
      
      console.log('Pending transactions:', pendingTransactions)
      console.log('Pending appointments:', pendingAppointments)
      console.log('Total pending:', pendingApprovals)
      
      setStats({
        todayAppointments,
        newCustomers,
        todayRevenue,
        pendingApprovals
      })
    } catch (error) {
      console.error('Stats loading error:', error)
    }
  }

  const loadRecentActivities = () => {
    try {
      const activities: any[] = []
      
      // Son randevular
      const appointments = JSON.parse(localStorage.getItem('appointments') || '[]')
      appointments.slice(-5).reverse().forEach((apt: any) => {
        activities.push({
          date: apt.date,
          type: 'Randevu',
          customer: apt.customerName,
          staff: apt.staff,
          icon: '📅'
        })
      })
      
      // Son müşteriler
      const customers = JSON.parse(localStorage.getItem('customers') || '[]')
      customers.slice(-3).reverse().forEach((cust: any) => {
        activities.push({
          date: cust.created_at || new Date().toISOString().split('T')[0],
          type: 'Yeni Müşteri',
          customer: cust.name,
          staff: '-',
          icon: '👤'
        })
      })
      
      // Son ödemeler (patron için)
      if (user?.role === 'patron') {
        const transactions = JSON.parse(localStorage.getItem('transactions') || '[]')
        transactions.filter((t: any) => t.status === 'Onaylandı').slice(-2).reverse().forEach((trans: any) => {
          activities.push({
            date: trans.date,
            type: trans.type === 'Gelir' ? '💰 Gelir' : '📉 Gider',
            customer: trans.customerName || trans.description,
            staff: trans.staff,
            icon: '💵'
          })
        })
      }
      
      // Tarihe göre sırala ve ilk 10'u al
      activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      setRecentActivities(activities.slice(0, 10))
    } catch (error) {
      console.error('Activities loading error:', error)
    }
  }

  const statsCards = [
    {
      title: "📅 Bugünkü Randevular",
      value: stats.todayAppointments.toString(),
      color: "border-green-500 bg-green-50",
      textColor: "text-green-700"
    },
    {
      title: "👤 Yeni Müşteriler",
      value: stats.newCustomers.toString(),
      color: "border-blue-500 bg-blue-50",
      textColor: "text-blue-700"
    },
    {
      title: "💰 Bugünkü Gelir",
      value: `${stats.todayRevenue.toLocaleString('tr-TR')} TL`,
      color: "border-purple-500 bg-purple-50",
      textColor: "text-purple-700"
    },
    {
      title: "⏳ Onay Bekleyen",
      value: stats.pendingApprovals.toString(),
      color: "border-orange-500 bg-orange-50",
      textColor: "text-orange-700",
      patronOnly: true
    }
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 rounded-2xl shadow-2xl p-8 text-white">
        <h1 className="text-4xl font-bold drop-shadow-lg">
          👋 Hoş Geldin, {user?.username}!
        </h1>
        <p className="text-purple-100 mt-2 text-lg">
          Güzellik merkezi yönetim panelinize hoş geldiniz
        </p>
      </div>

      {/* Stats Cards */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">📊 Günlük İstatistikler</h2>
          <button
            onClick={loadStats}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
          >
            <RefreshCw size={18} />
            <span>Yenile</span>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsCards
            .filter(stat => !stat.patronOnly || user?.role === 'patron')
            .map((stat, index) => (
              <div
                key={index}
                className={`${stat.color} border-2 rounded-2xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-2xl backdrop-blur-sm bg-white/90`}
              >
                <h3 className={`${stat.textColor} font-semibold text-sm mb-2`}>
                  {stat.title}
                </h3>
                <p className={`${stat.textColor} text-3xl font-bold text-center mt-4`}>
                  {stat.value}
                </p>
              </div>
            ))}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-purple-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">📋 Son İşlemler</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Tarih</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">İşlem</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Müşteri</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Personel</th>
              </tr>
            </thead>
            <tbody>
              {recentActivities.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-gray-500">
                    Henüz işlem bulunmuyor
                  </td>
                </tr>
              ) : (
                recentActivities.map((activity, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{new Date(activity.date).toLocaleDateString('tr-TR')}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center space-x-2">
                        <span>{activity.icon}</span>
                        <span>{activity.type}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium">{activity.customer}</td>
                    <td className="py-3 px-4">{activity.staff}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notifications/Alerts */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">⚠️ Bildirimler ve Uyarılar</h2>
        <div className="space-y-3">
          {(() => {
            const alerts: any[] = []
            
            // Gecikmiş taksitler
            const customers = JSON.parse(localStorage.getItem('customers') || '[]')
            const today = new Date()
            today.setHours(0, 0, 0, 0)
            
            customers.forEach((customer: any) => {
              if (customer.taksitler) {
                customer.taksitler.forEach((taksit: any) => {
                  if (taksit.durum === 'Beklemede') {
                    const vadeParts = taksit.vade_tarihi.split('.')
                    const vadeDate = new Date(
                      parseInt(vadeParts[2]),
                      parseInt(vadeParts[1]) - 1,
                      parseInt(vadeParts[0])
                    )
                    vadeDate.setHours(0, 0, 0, 0)
                    
                    const diffDays = Math.floor((today.getTime() - vadeDate.getTime()) / (1000 * 60 * 60 * 24))
                    
                    if (diffDays > 0) {
                      alerts.push({
                        type: 'overdue',
                        priority: 'high',
                        message: `${customer.name} - ${taksit.taksit_no}. taksit ${diffDays} gün gecikmiş (${taksit.tutar.toLocaleString('tr-TR')} TL)`,
                        icon: '🔴',
                        color: 'red'
                      })
                    } else if (diffDays === 0) {
                      alerts.push({
                        type: 'due_today',
                        priority: 'medium',
                        message: `${customer.name} - ${taksit.taksit_no}. taksit bugün vadesi geliyor (${taksit.tutar.toLocaleString('tr-TR')} TL)`,
                        icon: '🟡',
                        color: 'orange'
                      })
                    }
                  }
                })
              }
            })
            
            // Bugünkü randevular
            const appointments = JSON.parse(localStorage.getItem('appointments') || '[]')
            const todayStr = new Date().toISOString().split('T')[0]
            const todayAppointments = appointments.filter((a: any) => a.date === todayStr && a.status === 'Planlandı')
            
            if (todayAppointments.length > 0) {
              alerts.push({
                type: 'appointments',
                priority: 'medium',
                message: `Bugün ${todayAppointments.length} randevunuz var`,
                icon: '📅',
                color: 'blue'
              })
            }
            
            // Onay bekleyen ödemeler
            const transactions = JSON.parse(localStorage.getItem('transactions') || '[]')
            const pendingCount = transactions.filter((t: any) => t.status === 'Bekliyor').length
            
            if (pendingCount > 0 && user?.role === 'patron') {
              alerts.push({
                type: 'pending',
                priority: 'medium',
                message: `${pendingCount} ödeme onay bekliyor`,
                icon: '⏳',
                color: 'purple'
              })
            }
            
            // Seans biten müşteriler
            customers.forEach((customer: any) => {
              if (customer.package_info) {
                const remaining = customer.package_info.sessions - customer.package_info.sessions_used
                if (remaining === 1) {
                  alerts.push({
                    type: 'session_ending',
                    priority: 'low',
                    message: `${customer.name} - Son 1 seans kaldı`,
                    icon: '⚡',
                    color: 'yellow'
                  })
                } else if (remaining === 0) {
                  alerts.push({
                    type: 'session_ended',
                    priority: 'medium',
                    message: `${customer.name} - Paket seansları tamamlandı`,
                    icon: '✅',
                    color: 'green'
                  })
                }
              }
            })
            
            // Önceliğe göre sırala
            const priorityOrder: any = { high: 0, medium: 1, low: 2 }
            alerts.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
            
            return alerts.length > 0 ? (
              alerts.slice(0, 10).map((alert, index) => (
                <div
                  key={index}
                  className={`flex items-start space-x-3 p-3 rounded-lg border-l-4 ${
                    alert.color === 'red' ? 'bg-red-50 border-red-500' :
                    alert.color === 'orange' ? 'bg-orange-50 border-orange-500' :
                    alert.color === 'blue' ? 'bg-blue-50 border-blue-500' :
                    alert.color === 'purple' ? 'bg-purple-50 border-purple-500' :
                    alert.color === 'yellow' ? 'bg-yellow-50 border-yellow-500' :
                    'bg-green-50 border-green-500'
                  }`}
                >
                  <span className="text-2xl">{alert.icon}</span>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${
                      alert.color === 'red' ? 'text-red-800' :
                      alert.color === 'orange' ? 'text-orange-800' :
                      alert.color === 'blue' ? 'text-blue-800' :
                      alert.color === 'purple' ? 'text-purple-800' :
                      alert.color === 'yellow' ? 'text-yellow-800' :
                      'text-green-800'
                    }`}>
                      {alert.message}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                ✅ Herhangi bir uyarı bulunmuyor
              </div>
            )
          })()}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <button 
          onClick={() => router.push('/dashboard/customers')}
          className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-4"
        >
          <Users size={32} />
          <div className="text-left">
            <p className="font-bold text-lg">Müşteri Ekle</p>
            <p className="text-sm text-green-100">Yeni müşteri kaydı oluştur</p>
          </div>
        </button>

        <button 
          onClick={() => router.push('/dashboard/appointments')}
          className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-4"
        >
          <Calendar size={32} />
          <div className="text-left">
            <p className="font-bold text-lg">Randevu Ekle</p>
            <p className="text-sm text-purple-100">Yeni randevu oluştur</p>
          </div>
        </button>

        {user?.role === 'patron' && (
          <button 
            onClick={() => router.push('/dashboard/financial')}
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-4"
          >
            <DollarSign size={32} />
            <div className="text-left">
              <p className="font-bold text-lg">Kasa Durumu</p>
              <p className="text-sm text-orange-100">Finansal özet görüntüle</p>
            </div>
          </button>
        )}
      </div>
    </div>
  )
}
