'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Search, UserPlus, Eye, Edit, Trash2 } from 'lucide-react'
import CustomerCardDialog from '@/app/components/CustomerCardDialog'

interface Customer {
  id: number
  name: string
  tc_no: string
  phone: string
  email: string
  address: string
  birth_date: string
  gender: string
  city: string
  district: string
  allergies: string
  skin_type: string
  special_conditions: string
  preferred_services: string[]
  notes: string
  package_info?: {
    package_type: string
    price: number
    sessions: number
    sessions_used: number
    payment_method: string
    payment_plan?: string
    first_payment: number
    installment_count: number
    installment_day: number
    monthly_installment: number
  }
  taksitler?: Array<{
    taksit_no: number
    vade_tarihi: string
    tutar: number
    durum: string
    odeme_tarihi: string
  }>
  session_records: Array<{
    date: string
    service: string
    staff: string
    notes: string
  }>
  created_at: string
}

export default function CustomersPage() {
  const router = useRouter()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showCardDialog, setShowCardDialog] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [paymentPlan, setPaymentPlan] = useState<'Nakit' | 'Taksitli'>('Taksitli')
  const [editPaymentPlan, setEditPaymentPlan] = useState<'Nakit' | 'Taksitli'>('Taksitli')
  const [user, setUser] = useState<{ username: string; role: string } | null>(null)
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    tc_no: '',
    phone: '',
    email: '',
    address: '',
    birthDate: '',
    gender: 'Belirtmek İstemiyorum',
    city: '',
    district: '',
    allergies: '',
    skinType: 'Belirtilmemiş',
    specialConditions: '',
    preferredServices: [] as string[],
    notes: '',
    packageType: '',
    packagePrice: 0,
    packageSessions: 1,
    paymentMethod: 'Nakit',
    firstPayment: 0,
    installmentCount: 1,
    installmentDay: 5
  })

  useEffect(() => {
    loadCustomers()
    const userData = localStorage.getItem('user')
    if (userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  const loadCustomers = () => {
    const stored = localStorage.getItem('customers')
    if (stored) {
      setCustomers(JSON.parse(stored))
    }
  }

  const generateInstallmentPlan = (packagePrice: number, firstPayment: number, installmentCount: number, installmentDay: number) => {
    const remainingAmount = packagePrice - firstPayment
    if (installmentCount <= 0 || remainingAmount <= 0) {
      return []
    }

    const baseAmount = remainingAmount / installmentCount
    const amounts = Array(installmentCount).fill(baseAmount)
    const diff = remainingAmount - (baseAmount * installmentCount)
    if (diff !== 0) {
      amounts[amounts.length - 1] += diff
    }

    const installments = []
    const today = new Date()
    
    for (let i = 0; i < installmentCount; i++) {
      const dueDate = new Date(today)
      dueDate.setMonth(dueDate.getMonth() + i)
      dueDate.setDate(Math.min(installmentDay, new Date(dueDate.getFullYear(), dueDate.getMonth() + 1, 0).getDate()))
      
      installments.push({
        taksit_no: i + 1,
        vade_tarihi: dueDate.toLocaleDateString('tr-TR'),
        tutar: Math.round(amounts[i] * 100) / 100,
        durum: 'Beklemede',
        odeme_tarihi: ''
      })
    }

    return installments
  }

  const handleAddCustomer = () => {
    if (!newCustomer.name.trim()) {
      alert('Ad Soyad zorunludur!')
      return
    }

    if (!newCustomer.tc_no.trim()) {
      alert('TC Kimlik No zorunludur!')
      return
    }

    // TC no validation - must be exactly 11 digits
    if (!/^\d{11}$/.test(newCustomer.tc_no)) {
      alert('TC Kimlik No 11 haneli rakam olmalıdır!')
      return
    }

    // Check if TC no already exists
    const existingCustomer = customers.find(c => c.tc_no === newCustomer.tc_no)
    if (existingCustomer) {
      alert(`Bu TC Kimlik No zaten kayıtlı!\n\nMüşteri: ${existingCustomer.name}\nTelefon: ${existingCustomer.phone}`)
      return
    }

    if (!newCustomer.packageType) {
      alert('Paket bilgileri zorunludur! Lütfen bir paket seçin.')
      return
    }

    const isTaksitli = paymentPlan === 'Taksitli'
    const actualFirstPayment = isTaksitli ? newCustomer.firstPayment : newCustomer.packagePrice
    const actualInstallmentCount = isTaksitli ? newCustomer.installmentCount : 0

    const monthlyInstallment = isTaksitli && actualInstallmentCount > 0
      ? (newCustomer.packagePrice - actualFirstPayment) / actualInstallmentCount
      : 0

    // Taksit planını oluştur (sadece Taksitli modunda)
    const installments = newCustomer.packageType && isTaksitli && actualInstallmentCount > 0
      ? generateInstallmentPlan(
          newCustomer.packagePrice,
          actualFirstPayment,
          actualInstallmentCount,
          newCustomer.installmentDay
        )
      : []

    const customer: Customer = {
      id: Date.now(),
      name: newCustomer.name,
      tc_no: newCustomer.tc_no,
      phone: newCustomer.phone,
      email: newCustomer.email,
      address: newCustomer.address,
      birth_date: newCustomer.birthDate,
      gender: newCustomer.gender,
      city: newCustomer.city,
      district: newCustomer.district,
      allergies: newCustomer.allergies,
      skin_type: newCustomer.skinType,
      special_conditions: newCustomer.specialConditions,
      preferred_services: newCustomer.preferredServices,
      notes: newCustomer.notes,
      package_info: newCustomer.packageType ? {
        package_type: newCustomer.packageType,
        price: newCustomer.packagePrice,
        sessions: newCustomer.packageSessions,
        sessions_used: 0,
        payment_method: newCustomer.paymentMethod,
        payment_plan: paymentPlan,
        first_payment: actualFirstPayment,
        installment_count: actualInstallmentCount,
        installment_day: newCustomer.installmentDay,
        monthly_installment: monthlyInstallment
      } : undefined,
      taksitler: installments,
      session_records: [],
      created_at: new Date().toISOString()
    }

    const updatedCustomers = [...customers, customer]
    setCustomers(updatedCustomers)
    localStorage.setItem('customers', JSON.stringify(updatedCustomers))
    
    // İlk ödeme varsa transaction oluştur
    if (newCustomer.packageType && actualFirstPayment > 0) {
      const transactions = JSON.parse(localStorage.getItem('transactions') || '[]')
      const newTransaction = {
        id: Date.now(),
        date: new Date().toISOString().split('T')[0],
        type: 'Gelir',
        description: `${newCustomer.packageType} - İlk Ödeme (${newCustomer.name})`,
        amount: actualFirstPayment,
        paymentMethod: newCustomer.paymentMethod,
        staff: user?.username || 'Sistem',
        customerName: newCustomer.name,
        status: 'Bekliyor'
      }
      transactions.push(newTransaction)
      localStorage.setItem('transactions', JSON.stringify(transactions))
    }
    
    setShowAddModal(false)
    resetForm()
    alert('Müşteri başarıyla kaydedildi!')
  }

  const handleEditCustomer = () => {
    if (!selectedCustomer) return
    
    // Find original customer data to compare
    const originalCustomer = customers.find(c => c.id === selectedCustomer.id)
    
    // Check if first payment amount changed
    if (originalCustomer?.package_info && selectedCustomer.package_info) {
      const oldFirstPayment = originalCustomer.package_info.first_payment || 0
      const newFirstPayment = selectedCustomer.package_info.first_payment || 0
      
      if (oldFirstPayment !== newFirstPayment) {
        // Check if there's a transaction for this first payment in financial module
        const transactions = JSON.parse(localStorage.getItem('transactions') || '[]')
        const firstPaymentTransaction = transactions.find((t: any) => 
          t.customer_name === selectedCustomer.name && 
          t.amount === oldFirstPayment &&
          t.description?.includes('İlk Ödeme')
        )
        
        if (firstPaymentTransaction) {
          const confirmMessage = `⚠️ ÖDEME TUTARI DEĞİŞİKLİĞİ UYARISI\n\n` +
            `Müşteri: ${selectedCustomer.name}\n` +
            `Eski İlk Ödeme: ${oldFirstPayment.toFixed(2)} TL\n` +
            `Yeni İlk Ödeme: ${newFirstPayment.toFixed(2)} TL\n` +
            `Fark: ${(newFirstPayment - oldFirstPayment).toFixed(2)} TL\n\n` +
            `Bu müşterinin finans modülünde onaylanmış/bekleyen bir ilk ödeme kaydı var.\n` +
            `Devam ederseniz, finans kaydı da güncellenecek.\n\n` +
            `Değişikliği kaydetmek istediğinize emin misiniz?`
          
          if (!confirm(confirmMessage)) {
            return // User cancelled
          }
          
          // Update the transaction amount
          const updatedTransactions = transactions.map((t: any) => {
            if (t.customer_name === selectedCustomer.name && 
                t.amount === oldFirstPayment &&
                t.description?.includes('İlk Ödeme')) {
              return {
                ...t,
                amount: newFirstPayment,
                description: `${t.description} (Güncellendi: ${oldFirstPayment} TL → ${newFirstPayment} TL)`
              }
            }
            return t
          })
          localStorage.setItem('transactions', JSON.stringify(updatedTransactions))
        } else {
          // No transaction found, just show info
          const infoMessage = `ℹ️ İlk Ödeme Değişikliği\n\n` +
            `Eski: ${oldFirstPayment.toFixed(2)} TL\n` +
            `Yeni: ${newFirstPayment.toFixed(2)} TL\n\n` +
            `Devam edilsin mi?`
          
          if (!confirm(infoMessage)) {
            return
          }
        }
      }
    }
    
    const updatedCustomers = customers.map(c => 
      c.id === selectedCustomer.id ? selectedCustomer : c
    )
    setCustomers(updatedCustomers)
    localStorage.setItem('customers', JSON.stringify(updatedCustomers))
    setShowEditModal(false)
    setSelectedCustomer(null)
    alert('✅ Müşteri başarıyla güncellendi!')
  }

  const resetForm = () => {
    setPaymentPlan('Taksitli')
    setNewCustomer({
      name: '',
      tc_no: '',
      phone: '',
      email: '',
      address: '',
      birthDate: '',
      gender: 'Belirtmek İstemiyorum',
      city: '',
      district: '',
      allergies: '',
      skinType: 'Belirtilmemiş',
      specialConditions: '',
      preferredServices: [],
      notes: '',
      packageType: '',
      packagePrice: 0,
      packageSessions: 1,
      paymentMethod: 'Nakit',
      firstPayment: 0,
      installmentCount: 1,
      installmentDay: 5
    })
  }

  const handleDeleteCustomer = (id: number) => {
    const customer = customers.find(c => c.id === id)
    if (!customer) return

    if (confirm(`Bu müşteriyi silmek istediğinizden emin misiniz?\n\nMüşteri: ${customer.name}\n\nBu işlem müşteriye ait tüm randevuları da silecektir.`)) {
      // Delete customer
      const updatedCustomers = customers.filter(c => c.id !== id)
      setCustomers(updatedCustomers)
      localStorage.setItem('customers', JSON.stringify(updatedCustomers))

      // Delete all appointments associated with this customer
      const appointments = JSON.parse(localStorage.getItem('appointments') || '[]')
      const updatedAppointments = appointments.filter((a: any) => a.customerId !== id)
      localStorage.setItem('appointments', JSON.stringify(updatedAppointments))

      // Delete all transactions associated with this customer
      const transactions = JSON.parse(localStorage.getItem('transactions') || '[]')
      const updatedTransactions = transactions.filter((t: any) => t.customerId !== id)
      localStorage.setItem('transactions', JSON.stringify(updatedTransactions))

      alert('✅ Müşteri ve ilgili tüm kayıtlar silindi!')
    }
  }

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 rounded-2xl shadow-2xl p-6 text-white">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold drop-shadow-lg">👥 Müşteriler</h1>
            <p className="text-purple-100 mt-2 text-lg">Müşteri yönetimi ve kayıtları</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all flex items-center space-x-2 shadow-lg"
          >
            <UserPlus size={20} />
            <span>Yeni Müşteri</span>
          </button>
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-purple-100">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Müşteri ara (ad, telefon, e-posta)..."
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">ID</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Ad Soyad</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Telefon</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Paket</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Seans</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Kayıt Tarihi</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    {searchTerm ? 'Arama sonucu bulunamadı' : 'Henüz müşteri bulunmuyor'}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr 
                    key={customer.id} 
                    className="border-b border-gray-100 hover:bg-purple-50 transition-colors"
                  >
                    <td className="py-3 px-4">{customer.id}</td>
                    <td className="py-3 px-4 font-medium">{customer.name}</td>
                    <td className="py-3 px-4">{customer.phone || '-'}</td>
                    <td className="py-3 px-4">
                      {customer.package_info ? (
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                          {customer.package_info.package_type}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="py-3 px-4">
                      {customer.package_info ? (
                        <span className="text-xs font-semibold">
                          {customer.package_info.sessions_used}/{customer.package_info.sessions}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="py-3 px-4">{new Date(customer.created_at).toLocaleDateString('tr-TR')}</td>
                    <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => router.push(`/dashboard/customers/${customer.id}`)}
                          className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                          title="Detay Görüntüle"
                        >
                          <Eye size={18} />
                        </button>
                        {user?.role === 'patron' && (
                          <>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation()
                                setSelectedCustomer(customer)
                                setShowEditModal(true)
                              }}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Düzenle"
                            >
                              <Edit size={18} />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteCustomer(customer.id)
                              }}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Sil"
                            >
                              <Trash2 size={18} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 text-white">
              <h2 className="text-2xl font-bold">👤 Yeni Müşteri Ekle</h2>
              <p className="text-green-100 mt-1">Güzellik merkezimize yeni müşteri kaydı</p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Ad Soyad *
                </label>
                <input
                  type="text"
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  placeholder="Müşterinin adı ve soyadı..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  TC Kimlik No *
                </label>
                <input
                  type="text"
                  value={newCustomer.tc_no}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 11)
                    setNewCustomer({...newCustomer, tc_no: value})
                  }}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  placeholder="11 haneli TC Kimlik No"
                  maxLength={11}
                  required
                />
                {newCustomer.tc_no && newCustomer.tc_no.length !== 11 && (
                  <p className="text-red-500 text-xs mt-1">TC Kimlik No 11 haneli olmalıdır</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Telefon
                  </label>
                  <input
                    type="tel"
                    value={newCustomer.phone}
                    onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                    placeholder="05XX XXX XX XX"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    E-posta
                  </label>
                  <input
                    type="email"
                    value={newCustomer.email}
                    onChange={(e) => setNewCustomer({...newCustomer, email: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                    placeholder="ornek@email.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Doğum Tarihi
                  </label>
                  <input
                    type="date"
                    value={newCustomer.birthDate}
                    onChange={(e) => setNewCustomer({...newCustomer, birthDate: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Cinsiyet
                  </label>
                  <select
                    value={newCustomer.gender}
                    onChange={(e) => setNewCustomer({...newCustomer, gender: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  >
                    <option>Belirtmek İstemiyorum</option>
                    <option>Kadın</option>
                    <option>Erkek</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Adres
                </label>
                <textarea
                  value={newCustomer.address}
                  onChange={(e) => setNewCustomer({...newCustomer, address: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  rows={2}
                  placeholder="Müşterinin adres bilgileri..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Alerji Notları
                </label>
                <textarea
                  value={newCustomer.allergies}
                  onChange={(e) => setNewCustomer({...newCustomer, allergies: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  rows={2}
                  placeholder="Varsa alerjiler ve hassasiyetler..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Cilt Tipi
                </label>
                <select
                  value={newCustomer.skinType}
                  onChange={(e) => setNewCustomer({...newCustomer, skinType: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                >
                  <option>Belirtilmemiş</option>
                  <option>Normal</option>
                  <option>Kuru</option>
                  <option>Yağlı</option>
                  <option>Karma</option>
                  <option>Hassas</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Genel Notlar
                </label>
                <textarea
                  value={newCustomer.notes}
                  onChange={(e) => setNewCustomer({...newCustomer, notes: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                  rows={3}
                  placeholder="Müşteri hakkında ek notlar..."
                />
              </div>

              {/* Paket Bilgileri */}
              <div className="border-t-2 border-gray-200 pt-4 mt-4">
                <h3 className="text-lg font-bold text-gray-800 mb-3">📦 Paket Bilgileri *</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Paket Türü *
                    </label>
                    <select
                      value={newCustomer.packageType}
                      onChange={(e) => setNewCustomer({...newCustomer, packageType: e.target.value})}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                      required
                    >
                      <option value="">Paket Seçin...</option>
                      <option>💎 Lazer Epilasyon Paketi</option>
                      <option>🧴 Cilt Bakımı Paketi</option>
                      <option>💆 Masaj Paketi</option>
                      <option>🌿 Bölgesel İncelme Paketi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Paket Fiyatı (TL)
                    </label>
                    <input
                      type="number"
                      value={newCustomer.packagePrice}
                      onChange={(e) => setNewCustomer({...newCustomer, packagePrice: parseFloat(e.target.value) || 0})}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                      min="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Seans Sayısı
                    </label>
                    <input
                      type="number"
                      value={newCustomer.packageSessions}
                      onChange={(e) => setNewCustomer({...newCustomer, packageSessions: parseInt(e.target.value) || 1})}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Ödeme Planı
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="paymentPlan"
                          value="Nakit"
                          checked={paymentPlan === 'Nakit'}
                          onChange={(e) => setPaymentPlan(e.target.value as 'Nakit' | 'Taksitli')}
                          className="mr-2"
                        />
                        <span className="text-gray-700">Nakit</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="paymentPlan"
                          value="Taksitli"
                          checked={paymentPlan === 'Taksitli'}
                          onChange={(e) => setPaymentPlan(e.target.value as 'Nakit' | 'Taksitli')}
                          className="mr-2"
                        />
                        <span className="text-gray-700">Taksitli</span>
                      </label>
                    </div>
                  </div>

                  {paymentPlan === 'Taksitli' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        İlk Ödeme (TL)
                      </label>
                      <input
                        type="number"
                        value={newCustomer.firstPayment}
                        onChange={(e) => setNewCustomer({...newCustomer, firstPayment: parseFloat(e.target.value) || 0})}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                        min="0"
                      />
                    </div>
                  )}

                  {paymentPlan === 'Taksitli' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Taksit Sayısı
                      </label>
                      <input
                        type="number"
                        value={newCustomer.installmentCount}
                        onChange={(e) => setNewCustomer({...newCustomer, installmentCount: parseInt(e.target.value) || 1})}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                        min="1"
                        max="24"
                      />
                    </div>
                  )}

                  {paymentPlan === 'Taksitli' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Taksit Ödeme Günü (Her Ayın Kaçında)
                      </label>
                      <input
                        type="number"
                        value={newCustomer.installmentDay}
                        onChange={(e) => setNewCustomer({...newCustomer, installmentDay: parseInt(e.target.value) || 5})}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none"
                        min="1"
                        max="28"
                      />
                    </div>
                  )}
                </div>

                {paymentPlan === 'Taksitli' && newCustomer.installmentCount > 0 && (
                  <div className="col-span-2 bg-green-50 border-2 border-green-200 rounded-lg p-4">
                    <p className="text-sm text-gray-600">Aylık Taksit Tutarı:</p>
                    <p className="text-2xl font-bold text-green-600">
                      {((newCustomer.packagePrice - newCustomer.firstPayment) / newCustomer.installmentCount).toFixed(2)} TL
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleAddCustomer}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all"
              >
                💾 Müşteriyi Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Customer Modal */}
      {showEditModal && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
              <h2 className="text-2xl font-bold">✏️ Müşteri Düzenle</h2>
              <p className="text-blue-100 mt-1">Müşteri bilgilerini güncelleyin</p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Ad Soyad *</label>
                <input
                  type="text"
                  value={selectedCustomer.name}
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, name: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Müşterinin adı ve soyadı..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Telefon</label>
                  <input
                    type="tel"
                    value={selectedCustomer.phone}
                    onChange={(e) => setSelectedCustomer({...selectedCustomer, phone: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="05XX XXX XX XX"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">E-posta</label>
                  <input
                    type="email"
                    value={selectedCustomer.email}
                    onChange={(e) => setSelectedCustomer({...selectedCustomer, email: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="ornek@email.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Doğum Tarihi</label>
                  <input
                    type="date"
                    value={selectedCustomer.birth_date}
                    onChange={(e) => setSelectedCustomer({...selectedCustomer, birth_date: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Cinsiyet</label>
                  <select
                    value={selectedCustomer.gender}
                    onChange={(e) => setSelectedCustomer({...selectedCustomer, gender: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  >
                    <option>Belirtmek İstemiyorum</option>
                    <option>Kadın</option>
                    <option>Erkek</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Adres</label>
                <textarea
                  value={selectedCustomer.address}
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, address: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  rows={2}
                  placeholder="Müşterinin adres bilgileri..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Alerji Notları</label>
                <textarea
                  value={selectedCustomer.allergies}
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, allergies: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  rows={2}
                  placeholder="Varsa alerjiler ve hassasiyetler..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Cilt Tipi</label>
                <select
                  value={selectedCustomer.skin_type}
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, skin_type: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                >
                  <option>Belirtilmemiş</option>
                  <option>Normal</option>
                  <option>Kuru</option>
                  <option>Yağlı</option>
                  <option>Karma</option>
                  <option>Hassas</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Genel Notlar</label>
                <textarea
                  value={selectedCustomer.notes}
                  onChange={(e) => setSelectedCustomer({...selectedCustomer, notes: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  rows={3}
                  placeholder="Müşteri hakkında ek notlar..."
                />
              </div>

              {/* Paket Bilgileri */}
              {selectedCustomer.package_info && (
                <div className="border-t-2 border-gray-200 pt-4 mt-4">
                  <h3 className="text-lg font-bold text-gray-800 mb-3">📦 Paket Bilgileri</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Paket Türü</label>
                      <input
                        type="text"
                        value={selectedCustomer.package_info.package_type}
                        onChange={(e) => setSelectedCustomer({
                          ...selectedCustomer,
                          package_info: {...selectedCustomer.package_info!, package_type: e.target.value}
                        })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Paket Fiyatı (TL)</label>
                      <input
                        type="number"
                        value={selectedCustomer.package_info.price}
                        onChange={(e) => setSelectedCustomer({
                          ...selectedCustomer,
                          package_info: {...selectedCustomer.package_info!, price: parseFloat(e.target.value) || 0}
                        })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                        min="0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Toplam Seans</label>
                      <input
                        type="number"
                        value={selectedCustomer.package_info.sessions}
                        onChange={(e) => setSelectedCustomer({
                          ...selectedCustomer,
                          package_info: {...selectedCustomer.package_info!, sessions: parseInt(e.target.value) || 1}
                        })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                        min="1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Kullanılan Seans</label>
                      <input
                        type="number"
                        value={selectedCustomer.package_info.sessions_used}
                        onChange={(e) => setSelectedCustomer({
                          ...selectedCustomer,
                          package_info: {...selectedCustomer.package_info!, sessions_used: parseInt(e.target.value) || 0}
                        })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                        min="0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Ödeme Yöntemi</label>
                      <select
                        value={selectedCustomer.package_info.payment_method || 'Nakit'}
                        onChange={(e) => setSelectedCustomer({
                          ...selectedCustomer,
                          package_info: {...selectedCustomer.package_info!, payment_method: e.target.value}
                        })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                      >
                        <option>Nakit</option>
                        <option>Kredi Kartı</option>
                        <option>Havale/EFT</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Ödeme Planı</label>
                      <select
                        value={selectedCustomer.package_info.payment_plan || 'Nakit'}
                        onChange={(e) => setSelectedCustomer({
                          ...selectedCustomer,
                          package_info: {...selectedCustomer.package_info!, payment_plan: e.target.value as 'Nakit' | 'Taksitli'}
                        })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                      >
                        <option>Nakit</option>
                        <option>Taksitli</option>
                      </select>
                    </div>

                    {selectedCustomer.package_info.payment_plan === 'Taksitli' && (
                      <>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">İlk Ödeme (TL)</label>
                          <input
                            type="number"
                            value={selectedCustomer.package_info.first_payment || 0}
                            onChange={(e) => setSelectedCustomer({
                              ...selectedCustomer,
                              package_info: {...selectedCustomer.package_info!, first_payment: parseFloat(e.target.value) || 0}
                            })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                            min="0"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Taksit Sayısı</label>
                          <input
                            type="number"
                            value={selectedCustomer.package_info.installment_count || 0}
                            onChange={(e) => setSelectedCustomer({
                              ...selectedCustomer,
                              package_info: {...selectedCustomer.package_info!, installment_count: parseInt(e.target.value) || 0}
                            })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                            min="0"
                            max="24"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Taksit Ödeme Günü (Her Ayın)</label>
                          <input
                            type="number"
                            value={selectedCustomer.package_info.installment_day || 5}
                            onChange={(e) => setSelectedCustomer({
                              ...selectedCustomer,
                              package_info: {...selectedCustomer.package_info!, installment_day: parseInt(e.target.value) || 5}
                            })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                            min="1"
                            max="28"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Aylık Taksit Tutarı</label>
                          <input
                            type="number"
                            value={selectedCustomer.package_info.monthly_installment || 0}
                            onChange={(e) => setSelectedCustomer({
                              ...selectedCustomer,
                              package_info: {...selectedCustomer.package_info!, monthly_installment: parseFloat(e.target.value) || 0}
                            })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                            min="0"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {selectedCustomer.package_info.payment_plan === 'Taksitli' && selectedCustomer.package_info.installment_count > 0 && (
                    <div className="mt-4 bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-gray-600">Hesaplanan Aylık Taksit:</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {((selectedCustomer.package_info.price - (selectedCustomer.package_info.first_payment || 0)) / selectedCustomer.package_info.installment_count).toFixed(2)} TL
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setSelectedCustomer(null)
                }}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleEditCustomer}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                💾 Değişiklikleri Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Card Dialog */}
      {showCardDialog && selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
              <h2 className="text-2xl font-bold">👤 Müşteri Detayları</h2>
              <p className="text-blue-100 mt-1">{selectedCustomer.name}</p>
            </div>

            <div className="p-6">
              {/* Kişisel Bilgiler */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">🧑‍💼 Kişisel Bilgiler</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Telefon</p>
                    <p className="font-semibold">{selectedCustomer.phone || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">E-posta</p>
                    <p className="font-semibold">{selectedCustomer.email || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Doğum Tarihi</p>
                    <p className="font-semibold">{selectedCustomer.birth_date || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Cinsiyet</p>
                    <p className="font-semibold">{selectedCustomer.gender}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600">Adres</p>
                    <p className="font-semibold">{selectedCustomer.address || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Sağlık Bilgileri */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">🏥 Sağlık Bilgileri</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Cilt Tipi</p>
                    <p className="font-semibold">{selectedCustomer.skin_type}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600">Alerjiler</p>
                    <p className="font-semibold">{selectedCustomer.allergies || 'Yok'}</p>
                  </div>
                  {selectedCustomer.special_conditions && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600">Özel Durumlar</p>
                      <p className="font-semibold">{selectedCustomer.special_conditions}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Paket Bilgileri */}
              {selectedCustomer.package_info && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">📦 Paket Bilgileri</h3>
                  <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Paket Türü</p>
                        <p className="font-bold text-purple-700">{selectedCustomer.package_info.package_type}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Fiyat</p>
                        <p className="font-bold text-purple-700">{selectedCustomer.package_info.price.toLocaleString('tr-TR')} TL</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Seans Durumu</p>
                        <p className="font-bold text-purple-700">
                          {selectedCustomer.package_info.sessions_used} / {selectedCustomer.package_info.sessions}
                          <span className="text-sm ml-2">
                            (Kalan: {selectedCustomer.package_info.sessions - selectedCustomer.package_info.sessions_used})
                          </span>
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Ödeme Şekli</p>
                        <p className="font-bold text-purple-700">{selectedCustomer.package_info.payment_method}</p>
                      </div>
                      {selectedCustomer.package_info.installment_count > 0 && (
                        <>
                          <div>
                            <p className="text-sm text-gray-600">İlk Ödeme</p>
                            <p className="font-bold text-purple-700">{selectedCustomer.package_info.first_payment.toLocaleString('tr-TR')} TL</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Aylık Taksit</p>
                            <p className="font-bold text-purple-700">{selectedCustomer.package_info.monthly_installment.toFixed(2)} TL x {selectedCustomer.package_info.installment_count} ay</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Seans Kayıtları */}
              {selectedCustomer.session_records && selectedCustomer.session_records.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">🧾 Seans Kayıtları</h3>
                  <div className="space-y-2">
                    {selectedCustomer.session_records.map((record, index) => (
                      <div key={index} className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-semibold">{record.service}</p>
                            <p className="text-sm text-gray-600">{record.date} - {record.staff}</p>
                          </div>
                          {record.notes && <p className="text-sm text-gray-500">{record.notes}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notlar */}
              {selectedCustomer.notes && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-3 border-b pb-2">📝 Notlar</h3>
                  <p className="text-gray-700">{selectedCustomer.notes}</p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowCardDialog(false)}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Card Dialog */}
      {showCardDialog && selectedCustomer && (
        <CustomerCardDialog
          customer={selectedCustomer}
          onClose={() => {
            setShowCardDialog(false)
            setSelectedCustomer(null)
          }}
          onUpdate={() => {
            loadCustomers()
          }}
        />
      )}
    </div>
  )
}
