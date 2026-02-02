'use client'

import { useState, useEffect } from 'react'
import { DollarSign, Clock, Calendar, User, AlertCircle, Search, Filter } from 'lucide-react'

export default function InstallmentsPage() {
  const [dueInstallments, setDueInstallments] = useState<any[]>([])
  const [overdueInstallments, setOverdueInstallments] = useState<any[]>([])
  const [upcomingInstallments, setUpcomingInstallments] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')

  useEffect(() => {
    loadInstallments()
  }, [])

  const handlePayInstallment = (customerId: number, installmentNo: number, amount: number, customerName: string) => {
    if (!confirm(`${customerName} - ${installmentNo}. taksit ödemesini (${amount.toLocaleString('tr-TR')} TL) almak istediğinize emin misiniz?`)) {
      return
    }

    try {
      // Müşteri taksit durumunu güncelle
      const customers = JSON.parse(localStorage.getItem('customers') || '[]')
      const customerIndex = customers.findIndex((c: any) => c.id === customerId)
      
      if (customerIndex !== -1 && customers[customerIndex].taksitler) {
        const taksitIndex = customers[customerIndex].taksitler.findIndex(
          (t: any) => t.taksit_no === installmentNo
        )
        
        if (taksitIndex !== -1) {
          customers[customerIndex].taksitler[taksitIndex].durum = 'Onay Bekliyor'
          customers[customerIndex].taksitler[taksitIndex].odeme_tarihi = new Date().toLocaleDateString('tr-TR')
          localStorage.setItem('customers', JSON.stringify(customers))
          
          // Finans modülüne onay bekleyen olarak kaydet
          const transactions = JSON.parse(localStorage.getItem('transactions') || '[]')
          const newTransaction = {
            id: Date.now(),
            date: new Date().toISOString().split('T')[0],
            type: 'Gelir',
            description: `${customerName} - ${installmentNo}. Taksit Ödemesi`,
            amount: amount,
            paymentMethod: 'Nakit',
            staff: JSON.parse(localStorage.getItem('user') || '{}').username || 'Admin',
            customerName: customerName,
            customerId: customerId,
            installmentNo: installmentNo,
            status: 'Bekliyor'
          }
          transactions.push(newTransaction)
          localStorage.setItem('transactions', JSON.stringify(transactions))
          
          alert('✅ Taksit ödemesi onaya gönderildi!')
          loadInstallments()
        }
      }
    } catch (error) {
      console.error('Payment error:', error)
      alert('❌ Ödeme işlemi sırasında bir hata oluştu!')
    }
  }

  const loadInstallments = () => {
    const customers = JSON.parse(localStorage.getItem('customers') || '[]')
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const due: any[] = []
    const overdue: any[] = []
    const upcoming: any[] = []
    
    customers.forEach((customer: any) => {
      if (customer.taksitler && customer.taksitler.length > 0) {
        customer.taksitler.forEach((taksit: any) => {
          if (taksit.durum === 'Beklemede') {
            const vadeParts = taksit.vade_tarihi.split('.')
            if (vadeParts.length === 3) {
              const vadeDay = parseInt(vadeParts[0])
              const vadeMonth = parseInt(vadeParts[1]) - 1
              const vadeYear = parseInt(vadeParts[2])
              
              const vadeDate = new Date(vadeYear, vadeMonth, vadeDay)
              vadeDate.setHours(0, 0, 0, 0)
              
              const daysUntilDue = Math.floor((vadeDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
              
              const installmentData = {
                customerName: customer.name,
                customerId: customer.id,
                customerPhone: customer.phone,
                installmentNo: taksit.taksit_no,
                amount: taksit.tutar,
                dueDate: taksit.vade_tarihi,
                daysUntilDue: daysUntilDue
              }
              
              if (vadeDate.getTime() === today.getTime()) {
                due.push(installmentData)
              } else if (vadeDate < today) {
                overdue.push(installmentData)
              } else if (daysUntilDue <= 7) {
                upcoming.push(installmentData)
              }
            }
          }
        })
      }
    })
    
    overdue.sort((a, b) => b.daysUntilDue - a.daysUntilDue)
    upcoming.sort((a, b) => a.daysUntilDue - b.daysUntilDue)
    
    setDueInstallments(due)
    setOverdueInstallments(overdue)
    setUpcomingInstallments(upcoming)
  }

  const filterInstallments = (installments: any[]) => {
    return installments.filter(item => {
      const matchesSearch = item.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.customerPhone.includes(searchTerm)
      return matchesSearch
    })
  }

  const filteredOverdue = filterCategory === 'all' || filterCategory === 'overdue' ? filterInstallments(overdueInstallments) : []
  const filteredDue = filterCategory === 'all' || filterCategory === 'today' ? filterInstallments(dueInstallments) : []
  const filteredUpcoming = filterCategory === 'all' || filterCategory === 'upcoming' ? filterInstallments(upcomingInstallments) : []

  const totalOverdue = filteredOverdue.reduce((sum, d) => sum + d.amount, 0)
  const totalDue = filteredDue.reduce((sum, d) => sum + d.amount, 0)
  const totalUpcoming = filteredUpcoming.reduce((sum, d) => sum + d.amount, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 rounded-2xl shadow-2xl p-6 text-white">
        <h1 className="text-4xl font-bold drop-shadow-lg">🔔 Taksit Hatırlatma</h1>
        <p className="text-purple-100 mt-2 text-lg">Taksit ödemelerini takip edin ve yönetin</p>
      </div>

      {/* Filters */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-purple-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Müşteri adı veya telefon ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:outline-none transition-colors appearance-none bg-white"
            >
              <option value="all">Tüm Taksitler</option>
              <option value="overdue">Sadece Gecikmiş</option>
              <option value="today">Sadece Bugün Vadesi Gelenler</option>
              <option value="upcoming">Sadece Yaklaşan (7 Gün)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <AlertCircle size={32} />
            <span className="text-3xl font-bold">{filteredOverdue.length}</span>
          </div>
          <h3 className="text-lg font-semibold">Gecikmiş Ödemeler</h3>
          <p className="text-2xl font-bold mt-2">{totalOverdue.toLocaleString('tr-TR')} TL</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <Calendar size={32} />
            <span className="text-3xl font-bold">{filteredDue.length}</span>
          </div>
          <h3 className="text-lg font-semibold">Bugün Vadesi Gelenler</h3>
          <p className="text-2xl font-bold mt-2">{totalDue.toLocaleString('tr-TR')} TL</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-xl p-6 text-white">
          <div className="flex items-center justify-between mb-2">
            <Clock size={32} />
            <span className="text-3xl font-bold">{filteredUpcoming.length}</span>
          </div>
          <h3 className="text-lg font-semibold">Yaklaşan Ödemeler (7 gün)</h3>
          <p className="text-2xl font-bold mt-2">{totalUpcoming.toLocaleString('tr-TR')} TL</p>
        </div>
      </div>

      {/* Overdue Installments */}
      {filteredOverdue.length > 0 && (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border-2 border-red-200">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-red-100 p-3 rounded-full">
              <AlertCircle size={24} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-red-600">🚨 Gecikmiş Taksit Ödemeleri</h2>
              <p className="text-gray-600">Toplam {filteredOverdue.length} gecikmiş ödeme</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-red-200 bg-red-50">
                  <th className="text-left py-3 px-4 font-semibold text-red-700">Müşteri</th>
                  <th className="text-left py-3 px-4 font-semibold text-red-700">Telefon</th>
                  <th className="text-left py-3 px-4 font-semibold text-red-700">Taksit No</th>
                  <th className="text-left py-3 px-4 font-semibold text-red-700">Vade Tarihi</th>
                  <th className="text-left py-3 px-4 font-semibold text-red-700">Tutar</th>
                  <th className="text-left py-3 px-4 font-semibold text-red-700">Gecikme</th>
                  <th className="text-left py-3 px-4 font-semibold text-red-700">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {filteredOverdue.map((item, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-red-50 transition-colors">
                    <td className="py-3 px-4 font-medium text-gray-800">👤 {item.customerName}</td>
                    <td className="py-3 px-4 text-gray-600">📞 {item.customerPhone}</td>
                    <td className="py-3 px-4">
                      <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
                        #{item.installmentNo}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">📅 {item.dueDate}</td>
                    <td className="py-3 px-4 font-bold text-red-600">{item.amount.toLocaleString('tr-TR')} TL</td>
                    <td className="py-3 px-4">
                      <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                        ⚠️ {Math.abs(item.daysUntilDue)} gün
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handlePayInstallment(item.customerId, item.installmentNo, item.amount, item.customerName)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors text-sm"
                      >
                        💰 Ödeme Al
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Today's Due Installments */}
      {filteredDue.length > 0 && (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border-2 border-orange-200">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-orange-100 p-3 rounded-full">
              <Calendar size={24} className="text-orange-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-orange-600">⏰ Bugün Vadesi Gelen Taksitler</h2>
              <p className="text-gray-600">Toplam {filteredDue.length} ödeme bekleniyor</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-orange-200 bg-orange-50">
                  <th className="text-left py-3 px-4 font-semibold text-orange-700">Müşteri</th>
                  <th className="text-left py-3 px-4 font-semibold text-orange-700">Telefon</th>
                  <th className="text-left py-3 px-4 font-semibold text-orange-700">Taksit No</th>
                  <th className="text-left py-3 px-4 font-semibold text-orange-700">Vade Tarihi</th>
                  <th className="text-left py-3 px-4 font-semibold text-orange-700">Tutar</th>
                  <th className="text-left py-3 px-4 font-semibold text-orange-700">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {filteredDue.map((item, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-orange-50 transition-colors">
                    <td className="py-3 px-4 font-medium text-gray-800">👤 {item.customerName}</td>
                    <td className="py-3 px-4 text-gray-600">📞 {item.customerPhone}</td>
                    <td className="py-3 px-4">
                      <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">
                        #{item.installmentNo}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">📅 {item.dueDate}</td>
                    <td className="py-3 px-4 font-bold text-orange-600">{item.amount.toLocaleString('tr-TR')} TL</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handlePayInstallment(item.customerId, item.installmentNo, item.amount, item.customerName)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors text-sm"
                      >
                        💰 Ödeme Al
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upcoming Installments */}
      {filteredUpcoming.length > 0 && (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border-2 border-blue-200">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-blue-100 p-3 rounded-full">
              <Clock size={24} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-blue-600">📅 Yaklaşan Taksit Ödemeleri (7 Gün İçinde)</h2>
              <p className="text-gray-600">Toplam {filteredUpcoming.length} yaklaşan ödeme</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-blue-200 bg-blue-50">
                  <th className="text-left py-3 px-4 font-semibold text-blue-700">Müşteri</th>
                  <th className="text-left py-3 px-4 font-semibold text-blue-700">Telefon</th>
                  <th className="text-left py-3 px-4 font-semibold text-blue-700">Taksit No</th>
                  <th className="text-left py-3 px-4 font-semibold text-blue-700">Vade Tarihi</th>
                  <th className="text-left py-3 px-4 font-semibold text-blue-700">Tutar</th>
                  <th className="text-left py-3 px-4 font-semibold text-blue-700">Kalan Gün</th>
                  <th className="text-left py-3 px-4 font-semibold text-blue-700">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {filteredUpcoming.map((item, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                    <td className="py-3 px-4 font-medium text-gray-800">👤 {item.customerName}</td>
                    <td className="py-3 px-4 text-gray-600">📞 {item.customerPhone}</td>
                    <td className="py-3 px-4">
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                        #{item.installmentNo}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-600">📅 {item.dueDate}</td>
                    <td className="py-3 px-4 font-bold text-blue-600">{item.amount.toLocaleString('tr-TR')} TL</td>
                    <td className="py-3 px-4">
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                        {item.daysUntilDue} gün
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handlePayInstallment(item.customerId, item.installmentNo, item.amount, item.customerName)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors text-sm"
                      >
                        💰 Ödeme Al
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredOverdue.length === 0 && filteredDue.length === 0 && filteredUpcoming.length === 0 && (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-12 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Harika! Tüm Ödemeler Güncel</h3>
          <p className="text-gray-600">Şu anda bekleyen taksit ödemesi bulunmuyor.</p>
        </div>
      )}
    </div>
  )
}
