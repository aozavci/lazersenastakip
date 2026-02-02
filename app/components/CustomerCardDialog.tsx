'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

interface CustomerCardDialogProps {
  customer: any
  onClose: () => void
  onUpdate?: () => void
}

export default function CustomerCardDialog({ customer, onClose, onUpdate }: CustomerCardDialogProps) {
  const [activeTab, setActiveTab] = useState('info')
  const [appointments, setAppointments] = useState<any[]>([])
  const [installments, setInstallments] = useState<any[]>([])
  const [sessions, setSessions] = useState<any[]>([])
  const [payments, setPayments] = useState<any[]>([])
  const [notes, setNotes] = useState('')
  const [showAddAppointment, setShowAddAppointment] = useState(false)
  const [showAddSession, setShowAddSession] = useState(false)
  const [newAppointment, setNewAppointment] = useState({
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    service: '',
    staff: 'Personel',
    duration: 60,
    notes: ''
  })

  useEffect(() => {
    loadCustomerData()
  }, [customer])

  const loadCustomerData = () => {
    // Randevuları yükle
    const allAppointments = JSON.parse(localStorage.getItem('appointments') || '[]')
    const customerAppointments = allAppointments.filter((a: any) => a.customerId === customer.id)
    setAppointments(customerAppointments)

    // Taksitleri yükle - customer.taksitler'den al
    if (customer.taksitler && customer.taksitler.length > 0) {
      const installmentList = customer.taksitler.map((t: any) => ({
        no: t.taksit_no,
        dueDate: t.vade_tarihi,
        amount: t.tutar,
        status: t.durum,
        paymentDate: t.odeme_tarihi || ''
      }))
      setInstallments(installmentList)
    } else {
      setInstallments([])
    }

    // Seansları yükle
    setSessions(customer.session_records || [])

    // Notları yükle
    setNotes(customer.notes || '')
  }

  const handleSendInstallmentToApproval = (installmentNo: number) => {
    const installment = installments.find(i => i.no === installmentNo)
    if (!installment) return

    // Ödemeyi randevulara ekle (onay için)
    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]')
    const paymentAppointment = {
      id: Date.now(),
      customerId: customer.id,
      customerName: customer.name,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().split(' ')[0].substring(0, 5),
      service: `${customer.package_info?.package_type || 'Paket'} - ${installmentNo}. Taksit`,
      staff: 'Patron',
      duration: 0,
      price: installment.amount,
      status: 'Tamamlandı',
      notes: `${installmentNo}. taksit ödemesi`,
      sessionUsed: false,
      paymentStatus: 'Bekliyor'
    }
    appointments.push(paymentAppointment)
    localStorage.setItem('appointments', JSON.stringify(appointments))

    // Müşteri verisindeki taksitleri güncelle
    const customers = JSON.parse(localStorage.getItem('customers') || '[]')
    const updatedCustomers = customers.map((c: any) => {
      if (c.id === customer.id && c.taksitler) {
        const updatedTaksitler = c.taksitler.map((t: any) => 
          t.taksit_no === installmentNo 
            ? {...t, durum: 'Onay Bekliyor', odeme_tarihi: new Date().toLocaleString('tr-TR')} 
            : t
        )
        return {...c, taksitler: updatedTaksitler}
      }
      return c
    })
    localStorage.setItem('customers', JSON.stringify(updatedCustomers))

    // UI'daki taksit durumunu güncelle
    const updatedInstallments = installments.map(i => 
      i.no === installmentNo ? {...i, status: 'Onay Bekliyor', paymentDate: new Date().toLocaleString('tr-TR')} : i
    )
    setInstallments(updatedInstallments)

    alert('Taksit ödemesi onaya gönderildi!')
    if (onUpdate) onUpdate()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Beklemede': return 'bg-yellow-100 text-yellow-700'
      case 'Onay Bekliyor': return 'bg-orange-100 text-orange-700'
      case 'Ödendi': return 'bg-green-100 text-green-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 p-6 text-white">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-3xl font-bold">👤 {customer.name}</h2>
              <p className="text-purple-100 mt-1">📞 {customer.phone}</p>
              <p className="text-purple-100 text-sm mt-1">ID: #{customer.id}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          </div>
          
          {/* Quick Action Buttons */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setShowAddAppointment(true)}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-colors"
            >
              📅 Randevu Ekle
            </button>
            <button
              onClick={() => setShowAddSession(true)}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-colors"
            >
              🧾 Seans Ekle
            </button>
            <button
              onClick={() => setActiveTab('installments')}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-colors"
            >
              📊 Taksitler
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-colors"
            >
              📝 Notlar
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 bg-gray-50">
          <div className="flex overflow-x-auto">
            {[
              { id: 'info', label: '👤 Bilgiler' },
              { id: 'appointments', label: '📅 Randevular' },
              { id: 'installments', label: '📊 Taksitler' },
              { id: 'sessions', label: '🧾 Seanslar' },
              { id: 'payments', label: '💰 Ödemeler' },
              { id: 'notes', label: '📝 Notlar' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-purple-600 border-b-2 border-purple-600'
                    : 'text-gray-600 hover:text-purple-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Müşteri Bilgileri Tab */}
          {activeTab === 'info' && (
            <div className="space-y-6">
              {/* Kişisel Bilgiler */}
              <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">🆔 Kişisel Bilgiler</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Doğum Tarihi</p>
                    <p className="font-semibold">{customer.birthDate || 'Belirtilmemiş'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Cinsiyet</p>
                    <p className="font-semibold">{customer.gender || 'Belirtilmemiş'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Telefon</p>
                    <p className="font-semibold text-green-600">{customer.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">E-posta</p>
                    <p className="font-semibold">{customer.email || 'Belirtilmemiş'}</p>
                  </div>
                </div>
              </div>

              {/* Sağlık Bilgileri */}
              {(customer.skin_type || customer.allergies || customer.health_conditions) && (
                <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">🏥 Sağlık Bilgileri</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {customer.skin_type && (
                      <div>
                        <p className="text-sm text-gray-600">Cilt Tipi</p>
                        <p className="font-semibold">{customer.skin_type}</p>
                      </div>
                    )}
                    {customer.allergies && (
                      <div>
                        <p className="text-sm text-gray-600">Alerjiler</p>
                        <p className="font-semibold">{customer.allergies}</p>
                      </div>
                    )}
                    {customer.health_conditions && (
                      <div>
                        <p className="text-sm text-gray-600">Sağlık Durumu</p>
                        <p className="font-semibold">{customer.health_conditions}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Paket Bilgileri */}
              {customer.package_info && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">📦 Paket Bilgileri</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Paket Türü</p>
                      <p className="font-bold text-green-700">{customer.package_info.package_type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Paket Fiyatı</p>
                      <p className="font-bold">{customer.package_info.price.toLocaleString('tr-TR')} TL</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">İlk Ödeme</p>
                      <p className="font-bold">{customer.package_info.first_payment.toLocaleString('tr-TR')} TL</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Seans Sayısı</p>
                      <p className="font-bold">{customer.package_info.sessions}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Kullanılan Seans</p>
                      <p className="font-bold text-orange-600">{customer.package_info.sessions_used}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Kalan Seans</p>
                      <p className="font-bold text-green-600">{customer.package_info.sessions - customer.package_info.sessions_used}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Randevular Tab */}
          {activeTab === 'appointments' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">📅 Randevular</h3>
                <button
                  onClick={() => setShowAddAppointment(true)}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600"
                >
                  ➕ Randevu Ekle
                </button>
              </div>
              {appointments.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">Henüz randevu bulunmuyor</p>
                  <button
                    onClick={() => setShowAddAppointment(true)}
                    className="px-6 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600"
                  >
                    ➕ İlk Randevuyu Ekle
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold">Tarih</th>
                        <th className="text-left py-3 px-4 font-semibold">Saat</th>
                        <th className="text-left py-3 px-4 font-semibold">Hizmet</th>
                        <th className="text-left py-3 px-4 font-semibold">Personel</th>
                        <th className="text-left py-3 px-4 font-semibold">Durum</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map(apt => (
                        <tr key={apt.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">{new Date(apt.date).toLocaleDateString('tr-TR')}</td>
                          <td className="py-3 px-4">{apt.time}</td>
                          <td className="py-3 px-4">{apt.service}</td>
                          <td className="py-3 px-4">{apt.staff}</td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              apt.status === 'Tamamlandı' ? 'bg-green-100 text-green-700' :
                              apt.status === 'Planlandı' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {apt.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Taksitler Tab */}
          {activeTab === 'installments' && (
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">📊 Taksitler</h3>
              {installments.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Taksit bulunmuyor</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold">Taksit No</th>
                        <th className="text-left py-3 px-4 font-semibold">Vade Tarihi</th>
                        <th className="text-left py-3 px-4 font-semibold">Tutar</th>
                        <th className="text-left py-3 px-4 font-semibold">Durum</th>
                        <th className="text-left py-3 px-4 font-semibold">İşlem</th>
                      </tr>
                    </thead>
                    <tbody>
                      {installments.map(inst => (
                        <tr key={inst.no} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">{inst.no}</td>
                          <td className="py-3 px-4">{inst.dueDate}</td>
                          <td className="py-3 px-4 font-semibold">{inst.amount.toLocaleString('tr-TR', {minimumFractionDigits: 2})} TL</td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(inst.status)}`}>
                              {inst.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {inst.status === 'Beklemede' && (
                              <button
                                onClick={() => handleSendInstallmentToApproval(inst.no)}
                                className="px-3 py-1 bg-green-500 text-white rounded-lg text-sm font-semibold hover:bg-green-600"
                              >
                                ⏳ Onaya Gönder
                              </button>
                            )}
                            {inst.status === 'Onay Bekliyor' && (
                              <span className="text-orange-600 font-semibold text-sm">⏳ Onay Bekliyor</span>
                            )}
                            {inst.status === 'Ödendi' && (
                              <span className="text-green-600 font-semibold text-sm">✅ Ödendi</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Seanslar Tab */}
          {activeTab === 'sessions' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg p-4 flex-1">
                  <p className="font-bold text-gray-800">
                    📦 Toplam Seans: {customer.package_info?.sessions || 0} | 
                    ✅ Kullanılan: {customer.package_info?.sessions_used || 0} | 
                    ⏳ Kalan: {(customer.package_info?.sessions || 0) - (customer.package_info?.sessions_used || 0)}
                  </p>
                </div>
                <button
                  onClick={() => setShowAddSession(true)}
                  className="ml-4 px-4 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 whitespace-nowrap"
                >
                  ➕ Seans Ekle
                </button>
              </div>
              {sessions.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">Henüz seans kaydı bulunmuyor</p>
                  <button
                    onClick={() => setShowAddSession(true)}
                    className="px-6 py-3 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600"
                  >
                    ➕ İlk Seansı Ekle
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold">Tarih</th>
                        <th className="text-left py-3 px-4 font-semibold">Hizmet</th>
                        <th className="text-left py-3 px-4 font-semibold">Personel</th>
                        <th className="text-left py-3 px-4 font-semibold">Notlar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((session, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">{session.date}</td>
                          <td className="py-3 px-4">{session.service}</td>
                          <td className="py-3 px-4">{session.staff}</td>
                          <td className="py-3 px-4">{session.notes || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Ödemeler Tab */}
          {activeTab === 'payments' && (
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">💰 Ödemeler</h3>
              <p className="text-center text-gray-500 py-8">Ödeme geçmişi yakında eklenecek</p>
            </div>
          )}

          {/* Notlar Tab */}
          {activeTab === 'notes' && (
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">📝 Notlar</h3>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full h-64 p-4 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                placeholder="Müşteri hakkında özel notlar, görüşmeler, istekler..."
              />
              <button
                onClick={() => {
                  const customers = JSON.parse(localStorage.getItem('customers') || '[]')
                  const updatedCustomers = customers.map((c: any) => 
                    c.id === customer.id ? {...c, notes} : c
                  )
                  localStorage.setItem('customers', JSON.stringify(updatedCustomers))
                  alert('Notlar kaydedildi!')
                }}
                className="mt-4 px-6 py-3 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600"
              >
                💾 Notları Kaydet
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            ❌ Kapat
          </button>
        </div>
      </div>

      {/* Add Appointment Modal */}
      {showAddAppointment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">📅 Randevu Ekle</h3>
            <p className="text-gray-600 mb-4">Müşteri: <strong>{customer.name}</strong></p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Tarih</label>
                <input
                  type="date"
                  value={newAppointment.date}
                  onChange={(e) => setNewAppointment({...newAppointment, date: e.target.value})}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Saat</label>
                <input
                  type="time"
                  value={newAppointment.time}
                  onChange={(e) => setNewAppointment({...newAppointment, time: e.target.value})}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Hizmet</label>
                <input
                  type="text"
                  value={newAppointment.service}
                  onChange={(e) => setNewAppointment({...newAppointment, service: e.target.value})}
                  placeholder={customer.package_info?.package_type || "Hizmet adı..."}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Personel</label>
                <input
                  type="text"
                  value={newAppointment.staff}
                  onChange={(e) => setNewAppointment({...newAppointment, staff: e.target.value})}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Süre (dakika)</label>
                <input
                  type="number"
                  value={newAppointment.duration}
                  onChange={(e) => setNewAppointment({...newAppointment, duration: parseInt(e.target.value) || 60})}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  min="15"
                  step="15"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Notlar</label>
                <textarea
                  value={newAppointment.notes}
                  onChange={(e) => setNewAppointment({...newAppointment, notes: e.target.value})}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  rows={3}
                  placeholder="Randevu notları..."
                />
              </div>
            </div>
            
            <div className="flex gap-2 mt-6">
              <button
                onClick={() => {
                  if (!newAppointment.service.trim()) {
                    alert('Hizmet adı zorunludur!')
                    return
                  }
                  
                  const allAppointments = JSON.parse(localStorage.getItem('appointments') || '[]')
                  const appointment = {
                    id: Date.now(),
                    customerId: customer.id,
                    customerName: customer.name,
                    date: newAppointment.date,
                    time: newAppointment.time,
                    service: newAppointment.service,
                    staff: newAppointment.staff,
                    duration: newAppointment.duration,
                    status: 'Planlandı',
                    notes: newAppointment.notes,
                    sessionUsed: false,
                    paymentStatus: 'Bekliyor' as 'Ödendi' | 'Bekliyor' | 'Onaylandı'
                  }
                  
                  allAppointments.push(appointment)
                  localStorage.setItem('appointments', JSON.stringify(allAppointments))
                  
                  setAppointments([...appointments, appointment])
                  setShowAddAppointment(false)
                  setNewAppointment({
                    date: new Date().toISOString().split('T')[0],
                    time: '10:00',
                    service: '',
                    staff: 'Personel',
                    duration: 60,
                    notes: ''
                  })
                  
                  alert('Randevu başarıyla eklendi!')
                  if (onUpdate) onUpdate()
                }}
                className="flex-1 px-4 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600"
              >
                ✅ Randevuyu Kaydet
              </button>
              <button
                onClick={() => {
                  setShowAddAppointment(false)
                  setNewAppointment({
                    date: new Date().toISOString().split('T')[0],
                    time: '10:00',
                    service: '',
                    staff: 'Personel',
                    duration: 60,
                    notes: ''
                  })
                }}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300"
              >
                İptal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Session Modal */}
      {showAddSession && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">🧾 Seans Ekle</h3>
            <p className="text-gray-600 mb-4">Müşteri: <strong>{customer.name}</strong></p>
            
            {customer.package_info && (customer.package_info.sessions - customer.package_info.sessions_used) > 0 ? (
              <div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-green-800">
                    Kalan Seans: <strong>{customer.package_info.sessions - customer.package_info.sessions_used}</strong>
                  </p>
                </div>
                <button
                  onClick={() => {
                    const newSession = {
                      date: new Date().toLocaleDateString('tr-TR'),
                      service: customer.package_info?.package_type || 'Hizmet',
                      staff: 'Personel',
                      notes: 'Seans tamamlandı'
                    }
                    const updatedSessions = [...(customer.session_records || []), newSession]
                    const updatedSessionsUsed = customer.package_info.sessions_used + 1
                    
                    const customers = JSON.parse(localStorage.getItem('customers') || '[]')
                    const updatedCustomers = customers.map((c: any) => {
                      if (c.id === customer.id) {
                        return {
                          ...c,
                          session_records: updatedSessions,
                          package_info: {
                            ...c.package_info,
                            sessions_used: updatedSessionsUsed
                          }
                        }
                      }
                      return c
                    })
                    localStorage.setItem('customers', JSON.stringify(updatedCustomers))
                    
                    setSessions(updatedSessions)
                    customer.session_records = updatedSessions
                    customer.package_info.sessions_used = updatedSessionsUsed
                    
                    setShowAddSession(false)
                    alert('Seans başarıyla eklendi!')
                    if (onUpdate) onUpdate()
                  }}
                  className="w-full px-4 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 mb-2"
                >
                  ✅ Seansı Kaydet
                </button>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-red-800">Kalan seans bulunmuyor!</p>
              </div>
            )}
            
            <button
              onClick={() => setShowAddSession(false)}
              className="w-full px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300"
            >
              İptal
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
