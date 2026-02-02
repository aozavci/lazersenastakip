'use client'

import { useState, useEffect } from 'react'
import { DollarSign, TrendingUp, TrendingDown, CreditCard } from 'lucide-react'

interface Transaction {
  id: number
  date: string
  type: 'Gelir' | 'Gider'
  description: string
  amount: number
  paymentMethod: string
  staff: string
  customerName?: string
  appointmentId?: number
  status: 'Bekliyor' | 'Onaylandı' | 'Reddedildi'
}

export default function FinancialPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [user, setUser] = useState<{ username: string; role: string } | null>(null)
  const [showExpenseModal, setShowExpenseModal] = useState(false)
  const [showReportsModal, setShowReportsModal] = useState(false)
  const [reportType, setReportType] = useState('Günlük Kasa Raporu')
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0])
  const [reportHtml, setReportHtml] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: 0,
    expenseType: 'Diğer'
  })

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      
      if (parsedUser.role !== 'patron') {
        window.location.href = '/dashboard'
      }
    }
    loadTransactions()
  }, [])

  const loadTransactions = () => {
    const storedTransactions = JSON.parse(localStorage.getItem('transactions') || '[]')
    
    // Randevulardan bekleyen ödemeleri yükle
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]')
    const pendingPayments = appointments
      .filter((a: any) => a.paymentStatus === 'Bekliyor' && a.price > 0)
      .map((a: any) => ({
        id: a.id,
        date: a.date,
        type: 'Gelir' as 'Gelir' | 'Gider',
        description: `${a.service} - Randevu Ödemesi`,
        amount: a.price,
        paymentMethod: 'Nakit',
        staff: a.staff,
        customerName: a.customerName,
        appointmentId: a.id,
        status: 'Bekliyor' as 'Bekliyor' | 'Onaylandı' | 'Reddedildi'
      }))
    
    // Tüm transaction'ları birleştir
    const allTransactions = [...storedTransactions, ...pendingPayments]
    setTransactions(allTransactions)
  }

  const handleApprovePayment = (id: number) => {
    const transaction = transactions.find(t => t.id === id)
    if (!transaction || !transaction.appointmentId) return

    // Randevunun ödeme durumunu güncelle
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]')
    const updatedAppointments = appointments.map((a: any) => 
      a.id === transaction.appointmentId ? {...a, paymentStatus: 'Onaylandı'} : a
    )
    localStorage.setItem('appointments', JSON.stringify(updatedAppointments))

    // Transaction'ı onayla ve kaydet
    const storedTransactions = JSON.parse(localStorage.getItem('transactions') || '[]')
    const approvedTransaction = {
      ...transaction,
      status: 'Onaylandı' as 'Bekliyor' | 'Onaylandı' | 'Reddedildi'
    }
    storedTransactions.push(approvedTransaction)
    localStorage.setItem('transactions', JSON.stringify(storedTransactions))
    
    alert('Ödeme onaylandı!')
    loadTransactions()
  }

  const handleRejectPayment = (id: number) => {
    const transaction = transactions.find(t => t.id === id)
    if (!transaction || !transaction.appointmentId) return

    if (!confirm('Bu ödemeyi reddetmek istediğinizden emin misiniz?')) return

    // Randevunun ödeme durumunu güncelle
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]')
    const updatedAppointments = appointments.map((a: any) => 
      a.id === transaction.appointmentId ? {...a, paymentStatus: 'Reddedildi'} : a
    )
    localStorage.setItem('appointments', JSON.stringify(updatedAppointments))

    // Transaction'ı kaldır
    const updatedTransactions = transactions.filter(t => t.id !== id)
    setTransactions(updatedTransactions)
    
    alert('Ödeme reddedildi!')
    loadTransactions()
  }

  const generateReport = () => {
    const selectedDate = new Date(reportDate)
    const storedTransactions = JSON.parse(localStorage.getItem('transactions') || '[]')
    
    if (reportType === 'Günlük Kasa Raporu') {
      generateDailyReport(selectedDate, storedTransactions)
    } else if (reportType === 'Haftalık Kasa Raporu') {
      generateWeeklyReport(selectedDate, storedTransactions)
    } else if (reportType === 'Aylık Kasa Raporu') {
      generateMonthlyReport(selectedDate, storedTransactions)
    } else if (reportType === 'Personel Performansı') {
      generateStaffReport(selectedDate, storedTransactions)
    }
  }

  const generateDailyReport = (date: Date, transactions: any[]) => {
    const dateStr = date.toLocaleDateString('tr-TR')
    const dailyTransactions = transactions.filter(t => 
      new Date(t.date).toLocaleDateString('tr-TR') === dateStr && t.status === 'Onaylandı'
    )
    
    const income = dailyTransactions.filter(t => t.type === 'Gelir').reduce((sum, t) => sum + t.amount, 0)
    const expenses = dailyTransactions.filter(t => t.type === 'Gider').reduce((sum, t) => sum + t.amount, 0)
    const profit = income - expenses
    
    const html = `
      <div style="font-family: Arial; padding: 20px; background: #f9fafb;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 12px; margin-bottom: 20px;">
          <h1 style="margin: 0; font-size: 28px;">📊 GÜNLÜK KASA RAPORU</h1>
          <p style="margin: 10px 0 0 0;">📅 Tarih: ${dateStr}</p>
          <p style="margin: 5px 0 0 0;">⏰ Oluşturulma: ${new Date().toLocaleString('tr-TR')}</p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 12px; margin-bottom: 15px; border-left: 5px solid #10B981;">
          <div style="color: #6B7280; font-size: 16px; font-weight: 600;">✅ Toplam Gelir</div>
          <div style="font-size: 32px; font-weight: bold; color: #1F2937; margin: 8px 0;">${income.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</div>
          <small style="color: #9CA3AF;">${dailyTransactions.filter(t => t.type === 'Gelir').length} işlem</small>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 12px; margin-bottom: 15px; border-left: 5px solid #EF4444;">
          <div style="color: #6B7280; font-size: 16px; font-weight: 600;">💸 Toplam Gider</div>
          <div style="font-size: 32px; font-weight: bold; color: #1F2937; margin: 8px 0;">${expenses.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</div>
          <small style="color: #9CA3AF;">${dailyTransactions.filter(t => t.type === 'Gider').length} gider</small>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 12px; border-left: 5px solid #8B5CF6;">
          <div style="color: #6B7280; font-size: 16px; font-weight: 600;">💰 Net Kâr/Zarar</div>
          <div style="font-size: 32px; font-weight: bold; color: ${profit >= 0 ? '#10B981' : '#EF4444'}; margin: 8px 0;">${profit.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</div>
        </div>
      </div>
    `
    setReportHtml(html)
  }

  const generateWeeklyReport = (endDate: Date, transactions: any[]) => {
    const startDate = new Date(endDate)
    startDate.setDate(startDate.getDate() - 6)
    
    const weeklyTransactions = transactions.filter(t => {
      const tDate = new Date(t.date)
      return tDate >= startDate && tDate <= endDate && t.status === 'Onaylandı'
    })
    
    const income = weeklyTransactions.filter(t => t.type === 'Gelir').reduce((sum, t) => sum + t.amount, 0)
    const expenses = weeklyTransactions.filter(t => t.type === 'Gider').reduce((sum, t) => sum + t.amount, 0)
    const profit = income - expenses
    
    const html = `
      <div style="font-family: Arial; padding: 20px; background: #f9fafb;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 12px; margin-bottom: 20px;">
          <h1 style="margin: 0; font-size: 28px;">📊 HAFTALIK KASA RAPORU</h1>
          <p style="margin: 10px 0 0 0;">📅 Tarih Aralığı: ${startDate.toLocaleDateString('tr-TR')} - ${endDate.toLocaleDateString('tr-TR')}</p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 12px; margin-bottom: 15px; border-left: 5px solid #10B981;">
          <div style="color: #6B7280; font-size: 16px; font-weight: 600;">✅ Toplam Gelir</div>
          <div style="font-size: 32px; font-weight: bold; color: #1F2937; margin: 8px 0;">${income.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</div>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 12px; margin-bottom: 15px; border-left: 5px solid #EF4444;">
          <div style="color: #6B7280; font-size: 16px; font-weight: 600;">💸 Toplam Gider</div>
          <div style="font-size: 32px; font-weight: bold; color: #1F2937; margin: 8px 0;">${expenses.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</div>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 12px; border-left: 5px solid #8B5CF6;">
          <div style="color: #6B7280; font-size: 16px; font-weight: 600;">💰 Net Kâr/Zarar</div>
          <div style="font-size: 32px; font-weight: bold; color: ${profit >= 0 ? '#10B981' : '#EF4444'}; margin: 8px 0;">${profit.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</div>
        </div>
      </div>
    `
    setReportHtml(html)
  }

  const generateMonthlyReport = (date: Date, transactions: any[]) => {
    const month = date.getMonth()
    const year = date.getFullYear()
    const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
    
    const monthlyTransactions = transactions.filter(t => {
      const tDate = new Date(t.date)
      return tDate.getMonth() === month && tDate.getFullYear() === year && t.status === 'Onaylandı'
    })
    
    const income = monthlyTransactions.filter(t => t.type === 'Gelir').reduce((sum, t) => sum + t.amount, 0)
    const expenses = monthlyTransactions.filter(t => t.type === 'Gider').reduce((sum, t) => sum + t.amount, 0)
    const profit = income - expenses
    
    const html = `
      <div style="font-family: Arial; padding: 20px; background: #f9fafb;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 12px; margin-bottom: 20px;">
          <h1 style="margin: 0; font-size: 28px;">📊 AYLIK KASA RAPORU</h1>
          <p style="margin: 10px 0 0 0;">📅 Dönem: ${monthNames[month]} ${year}</p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 12px; margin-bottom: 15px; border-left: 5px solid #10B981;">
          <div style="color: #6B7280; font-size: 16px; font-weight: 600;">✅ Toplam Gelir</div>
          <div style="font-size: 32px; font-weight: bold; color: #1F2937; margin: 8px 0;">${income.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</div>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 12px; margin-bottom: 15px; border-left: 5px solid #EF4444;">
          <div style="color: #6B7280; font-size: 16px; font-weight: 600;">💸 Toplam Gider</div>
          <div style="font-size: 32px; font-weight: bold; color: #1F2937; margin: 8px 0;">${expenses.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</div>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 12px; border-left: 5px solid #8B5CF6;">
          <div style="color: #6B7280; font-size: 16px; font-weight: 600;">💰 Net Kâr/Zarar</div>
          <div style="font-size: 32px; font-weight: bold; color: ${profit >= 0 ? '#10B981' : '#EF4444'}; margin: 8px 0;">${profit.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</div>
        </div>
      </div>
    `
    setReportHtml(html)
  }

  const generateStaffReport = (date: Date, transactions: any[]) => {
    const month = date.getMonth()
    const year = date.getFullYear()
    const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
    
    const monthlyTransactions = transactions.filter(t => {
      const tDate = new Date(t.date)
      return tDate.getMonth() === month && tDate.getFullYear() === year && t.status === 'Onaylandı' && t.type === 'Gelir'
    })
    
    const staffPerformance: any = {}
    monthlyTransactions.forEach(t => {
      if (!staffPerformance[t.staff]) {
        staffPerformance[t.staff] = { count: 0, total: 0 }
      }
      staffPerformance[t.staff].count++
      staffPerformance[t.staff].total += t.amount
    })
    
    const staffRows = Object.entries(staffPerformance).map(([staff, data]: [string, any]) => `
      <tr style="border-bottom: 1px solid #E5E7EB;">
        <td style="padding: 14px;">${staff}</td>
        <td style="padding: 14px;">${data.count}</td>
        <td style="padding: 14px; font-weight: bold;">${data.total.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</td>
      </tr>
    `).join('')
    
    const html = `
      <div style="font-family: Arial; padding: 20px; background: #f9fafb;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 12px; margin-bottom: 20px;">
          <h1 style="margin: 0; font-size: 28px;">👥 PERSONEL PERFORMANS RAPORU</h1>
          <p style="margin: 10px 0 0 0;">📅 Dönem: ${monthNames[month]} ${year}</p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 12px;">
          <h3 style="margin: 0 0 15px 0;">👥 Personel Performansı</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead style="background-color: #F3F4F6;">
              <tr>
                <th style="text-align: left; padding: 14px; font-weight: bold;">Personel</th>
                <th style="text-align: left; padding: 14px; font-weight: bold;">İşlem Sayısı</th>
                <th style="text-align: left; padding: 14px; font-weight: bold;">Toplam</th>
              </tr>
            </thead>
            <tbody>
              ${staffRows || '<tr><td colspan="3" style="text-align: center; padding: 20px; color: #9CA3AF;">Veri bulunamadı</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `
    setReportHtml(html)
  }

  const handleAddExpense = () => {
    if (!newExpense.description.trim()) {
      alert('Gider açıklaması zorunludur!')
      return
    }
    if (newExpense.amount <= 0) {
      alert('Tutar 0\'dan büyük olmalıdır!')
      return
    }

    const expense: Transaction = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      type: 'Gider',
      description: newExpense.description,
      amount: newExpense.amount,
      paymentMethod: newExpense.expenseType,
      staff: user?.username || 'Admin',
      status: 'Onaylandı'
    }

    const storedTransactions = JSON.parse(localStorage.getItem('transactions') || '[]')
    const updatedTransactions = [...storedTransactions, expense]
    localStorage.setItem('transactions', JSON.stringify(updatedTransactions))
    
    setShowExpenseModal(false)
    setNewExpense({ description: '', amount: 0, expenseType: 'Diğer' })
    loadTransactions()
    alert('Gider başarıyla eklendi!')
  }

  const calculateTotals = () => {
    const approvedTransactions = transactions.filter(t => t.status === 'Onaylandı')
    
    const cash = approvedTransactions
      .filter(t => t.type === 'Gelir' && t.paymentMethod === 'Nakit')
      .reduce((sum, t) => sum + t.amount, 0)
    
    const pos = approvedTransactions
      .filter(t => t.type === 'Gelir' && t.paymentMethod === 'POS')
      .reduce((sum, t) => sum + t.amount, 0)
    
    const expenses = approvedTransactions
      .filter(t => t.type === 'Gider')
      .reduce((sum, t) => sum + t.amount, 0)
    
    const revenue = cash + pos
    const profit = revenue - expenses
    
    const pending = transactions
      .filter(t => t.status === 'Bekliyor')
      .reduce((sum, t) => sum + t.amount, 0)

    return { cash, pos, expenses, profit, revenue, pending }
  }

  const totals = calculateTotals()

  if (!user || user.role !== 'patron') {
    return null
  }

  return (
    <>
    <div className="flex flex-col h-[calc(100vh-120px)]">
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 rounded-2xl shadow-2xl p-6 text-white mb-4">
        <h1 className="text-4xl font-bold drop-shadow-lg">💰 Finansal Yönetim</h1>
        <p className="text-purple-100 mt-2 text-lg">Gelir, gider ve kasa yönetimi</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
        <div className="bg-white/90 backdrop-blur-sm border-2 border-green-500 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
          <h3 className="text-green-700 font-semibold text-xs mb-1">💰 Nakit</h3>
          <p className="text-green-700 text-2xl font-bold text-center">
            {totals.cash.toLocaleString('tr-TR')} TL
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-sm border-2 border-blue-500 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
          <h3 className="text-blue-700 font-semibold text-xs mb-1">💳 POS</h3>
          <p className="text-blue-700 text-2xl font-bold text-center">
            {totals.pos.toLocaleString('tr-TR')} TL
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-sm border-2 border-red-500 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
          <h3 className="text-red-700 font-semibold text-xs mb-1">📊 Gider</h3>
          <p className="text-red-700 text-2xl font-bold text-center">
            {totals.expenses.toLocaleString('tr-TR')} TL
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-sm border-2 border-purple-500 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
          <h3 className="text-purple-700 font-semibold text-xs mb-1">📈 Kâr</h3>
          <p className="text-purple-700 text-2xl font-bold text-center">
            {totals.profit.toLocaleString('tr-TR')} TL
          </p>
        </div>

        <div className="bg-white/90 backdrop-blur-sm border-2 border-orange-500 rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300">
          <h3 className="text-orange-700 font-semibold text-xs mb-1">⏳ Bekleyen</h3>
          <p className="text-orange-700 text-2xl font-bold text-center">
            {totals.pending.toLocaleString('tr-TR')} TL
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-purple-100 flex-1 flex flex-col overflow-hidden">
        <div className="border-b border-gray-200 bg-gray-50">
          <div className="flex overflow-x-auto">
            {[
              { id: 'overview', label: '📊 Genel Bakış', icon: '📊' },
              { id: 'pending', label: '⏳ Onay Bekleyenler', icon: '⏳' },
              { id: 'transactions', label: '💵 İşlemler', icon: '💵' },
              { id: 'tools', label: '🛠️ Araçlar', icon: '🛠️' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 font-semibold text-sm whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'border-b-4 border-purple-600 text-purple-700 bg-white'
                    : 'text-gray-600 hover:text-purple-600 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">📊 Genel Bakış</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-green-50 to-emerald-100 p-6 rounded-xl border-2 border-green-200">
                  <h3 className="text-lg font-bold text-green-800 mb-2">💰 Toplam Gelir</h3>
                  <p className="text-4xl font-bold text-green-600">{totals.revenue.toLocaleString('tr-TR')} TL</p>
                  <div className="mt-4 space-y-2">
                    <p className="text-sm text-green-700">Nakit: {totals.cash.toLocaleString('tr-TR')} TL</p>
                    <p className="text-sm text-green-700">POS: {totals.pos.toLocaleString('tr-TR')} TL</p>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl border-2 border-red-200">
                  <h3 className="text-lg font-bold text-red-800 mb-2">📊 Toplam Gider</h3>
                  <p className="text-4xl font-bold text-red-600">{totals.expenses.toLocaleString('tr-TR')} TL</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border-2 border-purple-200">
                  <h3 className="text-lg font-bold text-purple-800 mb-2">📈 Net Kâr</h3>
                  <p className="text-4xl font-bold text-purple-600">{totals.profit.toLocaleString('tr-TR')} TL</p>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl border-2 border-orange-200">
                  <h3 className="text-lg font-bold text-orange-800 mb-2">⏳ Bekleyen Ödemeler</h3>
                  <p className="text-4xl font-bold text-orange-600">{totals.pending.toLocaleString('tr-TR')} TL</p>
                  <p className="text-sm text-orange-700 mt-2">{transactions.filter(t => t.status === 'Bekliyor').length} adet</p>
                </div>
              </div>
            </div>
          )}

          {/* Pending Payments Tab */}
          {activeTab === 'pending' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">⏳ Onay Bekleyen Ödemeler</h2>
              <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Tarih</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Müşteri</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Açıklama</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Tutar</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Personel</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {transactions.filter(t => t.status === 'Bekliyor').length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    Onay bekleyen ödeme bulunmuyor
                  </td>
                </tr>
              ) : (
                transactions.filter(t => t.status === 'Bekliyor').map((transaction) => (
                  <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{new Date(transaction.date).toLocaleDateString('tr-TR')}</td>
                    <td className="py-3 px-4 font-medium">{transaction.customerName || '-'}</td>
                    <td className="py-3 px-4">{transaction.description}</td>
                    <td className="py-3 px-4 font-semibold text-orange-600">
                      {transaction.amount.toLocaleString('tr-TR')} TL
                    </td>
                    <td className="py-3 px-4">{transaction.staff}</td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleApprovePayment(transaction.id)}
                          className="px-3 py-1 bg-green-500 text-white rounded-lg text-sm font-semibold hover:bg-green-600 transition-colors"
                        >
                          ✓ Onayla
                        </button>
                        <button
                          onClick={() => handleRejectPayment(transaction.id)}
                          className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition-colors"
                        >
                          ✗ Reddet
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
              </div>
            </div>
          )}

          {/* Transactions Tab */}
          {activeTab === 'transactions' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">💵 Onaylanmış İşlemler</h2>
              <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Tarih</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Tür</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Açıklama</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Tutar</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Ödeme Yöntemi</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Personel</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Durum</th>
              </tr>
            </thead>
            <tbody>
              {transactions.filter(t => t.status === 'Onaylandı').length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    Henüz onaylanmış işlem bulunmuyor
                  </td>
                </tr>
              ) : (
                transactions.filter(t => t.status === 'Onaylandı').map((transaction) => (
                  <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{new Date(transaction.date).toLocaleDateString('tr-TR')}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        transaction.type === 'Gelir' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {transaction.type === 'Gelir' ? '📈' : '📉'} {transaction.type}
                      </span>
                    </td>
                    <td className="py-3 px-4">{transaction.description}</td>
                    <td className="py-3 px-4 font-semibold">
                      {transaction.amount.toLocaleString('tr-TR')} TL
                    </td>
                    <td className="py-3 px-4">{transaction.paymentMethod}</td>
                    <td className="py-3 px-4">{transaction.staff}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        transaction.status === 'Onaylandı' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
              </div>
            </div>
          )}

          {/* Tools Tab */}
          {activeTab === 'tools' && (
            <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">🛠️ Yönetim Araçları</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-xl border-2 border-blue-200 hover:shadow-xl transition-all cursor-pointer" onClick={() => setShowReportsModal(true)}>
              <div className="text-center">
                <div className="text-6xl mb-4">📈</div>
                <h3 className="text-2xl font-bold text-blue-800 mb-2">Raporlar</h3>
                <p className="text-blue-600">Günlük, aylık ve personel raporları oluşturun</p>
              </div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-8 rounded-xl border-2 border-orange-200 hover:shadow-xl transition-all cursor-pointer" onClick={() => setShowExpenseModal(true)}>
              <div className="text-center">
                <div className="text-6xl mb-4">➕</div>
                <h3 className="text-2xl font-bold text-orange-800 mb-2">Yeni Gider Ekle</h3>
                <p className="text-orange-600">Gider kaydı oluşturun ve takip edin</p>
              </div>
            </div>
          </div>
            </div>
          )}
        </div>
      </div>

      {/* Gider Ekleme Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white rounded-t-2xl">
              <h2 className="text-2xl font-bold">📊 Yeni Gider Ekle</h2>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Açıklama *
                </label>
                <input
                  type="text"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none"
                  placeholder="Gider açıklaması..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Tutar (TL) *
                </label>
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({...newExpense, amount: parseFloat(e.target.value) || 0})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none"
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Gider Türü
                </label>
                <select
                  value={newExpense.expenseType}
                  onChange={(e) => setNewExpense({...newExpense, expenseType: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none"
                >
                  <option>Kira</option>
                  <option>Fatura</option>
                  <option>Yemek</option>
                  <option>Malzeme</option>
                  <option>Maaş</option>
                  <option>Diğer</option>
                </select>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowExpenseModal(false)
                  setNewExpense({ description: '', amount: 0, expenseType: 'Diğer' })
                }}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleAddExpense}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition-all"
              >
                💾 Gider Ekle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Raporlar Modal */}
      {showReportsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
              <h2 className="text-2xl font-bold">📈 Raporlar</h2>
              <p className="text-blue-100 mt-1">Detaylı kasa raporları oluşturun</p>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    📊 Rapor Türü
                  </label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  >
                    <option>Günlük Kasa Raporu</option>
                    <option>Haftalık Kasa Raporu</option>
                    <option>Aylık Kasa Raporu</option>
                    <option>Personel Performansı</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    📅 Tarih Seçin
                  </label>
                  <input
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                onClick={generateReport}
                className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all"
              >
                📊 RAPOR OLUŞTUR
              </button>

              {reportHtml && (
                <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 p-3 border-b border-gray-200 flex justify-between items-center">
                    <span className="font-semibold text-gray-700">📄 Rapor Sonuçları</span>
                    <button
                      onClick={() => {
                        const printWindow = window.open('', '', 'width=800,height=600')
                        if (printWindow) {
                          printWindow.document.write(reportHtml)
                          printWindow.document.close()
                          printWindow.print()
                        }
                      }}
                      className="px-3 py-1 bg-blue-500 text-white rounded text-sm font-semibold hover:bg-blue-600"
                    >
                      🖨️ Yazdır
                    </button>
                  </div>
                  <div 
                    className="p-4 max-h-96 overflow-y-auto"
                    dangerouslySetInnerHTML={{ __html: reportHtml }}
                  />
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 p-4 bg-gray-50 flex justify-end">
              <button
                onClick={() => {
                  setShowReportsModal(false)
                  setReportHtml('')
                }}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                ❌ Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
