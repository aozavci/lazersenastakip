'use client'

import { useState, useEffect } from 'react'
import { CalendarPlus, Search, Clock, User, Trash2, Edit } from 'lucide-react'

interface Appointment {
  id: number
  customerId?: number
  customerName: string
  date: string
  time: string
  service: string
  staff: string
  duration: number
  price: number
  status: string
  notes: string
  sessionUsed: boolean
  paymentStatus: 'Ödendi' | 'Bekliyor' | 'Onaylandı'
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [customers, setCustomers] = useState<any[]>([])
  const [filterDate, setFilterDate] = useState('')
  const [filterStatus, setFilterStatus] = useState('Tümü')
  const [lastAction, setLastAction] = useState<{type: string, data: any} | null>(null)
  const [newAppointment, setNewAppointment] = useState({
    customerId: 0,
    customerName: '',
    date: '',
    time: '09:00',
    service: '',
    staff: '',
    duration: 60,
    price: 0,
    notes: '',
    usePackageSession: false,
    paymentStatus: 'Bekliyor' as 'Ödendi' | 'Bekliyor' | 'Onaylandı'
  })

  useEffect(() => {
    loadAppointments()
    loadCustomers()
  }, [])

  useEffect(() => {
    filterAppointments()
  }, [appointments, filterDate, filterStatus])

  const filterAppointments = () => {
    let filtered = [...appointments]
    
    if (filterDate) {
      filtered = filtered.filter(a => a.date === filterDate)
    }
    
    if (filterStatus !== 'Tümü') {
      filtered = filtered.filter(a => a.status === filterStatus)
    }
    
    setFilteredAppointments(filtered)
  }

  const loadCustomers = () => {
    const stored = localStorage.getItem('customers')
    if (stored) {
      setCustomers(JSON.parse(stored))
    }
  }

  const loadAppointments = () => {
    const stored = localStorage.getItem('appointments')
    if (stored) {
      setAppointments(JSON.parse(stored))
    }
  }

  const handleAddAppointment = () => {
    if (!newAppointment.customerName.trim()) {
      alert('Müşteri adı zorunludur!')
      return
    }
    if (!newAppointment.date) {
      alert('Randevu tarihi zorunludur!')
      return
    }
    if (!newAppointment.service) {
      alert('Hizmet seçimi zorunludur!')
      return
    }

    const appointment: Appointment = {
      id: Date.now(),
      customerId: newAppointment.customerId || undefined,
      customerName: newAppointment.customerName,
      date: newAppointment.date,
      time: newAppointment.time,
      service: newAppointment.service,
      staff: newAppointment.staff || 'Belirtilmemiş',
      duration: newAppointment.duration,
      price: newAppointment.price,
      status: 'Planlandı',
      notes: newAppointment.notes,
      sessionUsed: false,
      paymentStatus: newAppointment.paymentStatus
    }

    const updatedAppointments = [...appointments, appointment]
    setAppointments(updatedAppointments)
    localStorage.setItem('appointments', JSON.stringify(updatedAppointments))
    
    setShowAddModal(false)
    setNewAppointment({
      customerId: 0,
      customerName: '',
      date: '',
      time: '09:00',
      service: '',
      staff: '',
      duration: 60,
      price: 0,
      notes: '',
      usePackageSession: false,
      paymentStatus: 'Bekliyor'
    })
  }

  const handleCompleteAppointment = (id: number) => {
    const appointment = appointments.find(a => a.id === id)
    if (!appointment) return

    if (!confirm(`"${appointment.customerName}" müşterisinin randevusunu tamamlamak istediğinize emin misiniz?`)) {
      return
    }

    // Save state for undo
    setLastAction({
      type: 'complete',
      data: { ...appointment }
    })

    if (appointment.customerId && !appointment.sessionUsed) {
      const customersData = JSON.parse(localStorage.getItem('customers') || '[]')
      const customerIndex = customersData.findIndex((c: any) => c.id === appointment.customerId)
      
      if (customerIndex !== -1 && customersData[customerIndex].package_info) {
        const customer = customersData[customerIndex]
        if (customer.package_info.sessions_used < customer.package_info.sessions) {
          customer.package_info.sessions_used += 1
          
          if (!customer.session_records) customer.session_records = []
          customer.session_records.push({
            date: new Date().toLocaleDateString('tr-TR'),
            service: appointment.service,
            staff: appointment.staff,
            notes: appointment.notes
          })
          
          localStorage.setItem('customers', JSON.stringify(customersData))
          
          const updatedAppointments = appointments.map(a => 
            a.id === id ? {...a, status: 'Tamamlandı', sessionUsed: true} : a
          )
          setAppointments(updatedAppointments)
          localStorage.setItem('appointments', JSON.stringify(updatedAppointments))
          
          alert(`Seans kullanıldı! Kalan seans: ${customer.package_info.sessions - customer.package_info.sessions_used}`)
          return
        } else {
          alert('Müşterinin paket seansı kalmamış!')
          return
        }
      }
    }
    
    const updatedAppointments = appointments.map(a => 
      a.id === id ? {...a, status: 'Tamamlandı'} : a
    )
    setAppointments(updatedAppointments)
    localStorage.setItem('appointments', JSON.stringify(updatedAppointments))
  }

  const handleEditAppointment = () => {
    if (!selectedAppointment) return

    if (!selectedAppointment.customerName.trim()) {
      alert('Müşteri adı zorunludur!')
      return
    }
    if (!selectedAppointment.date) {
      alert('Randevu tarihi zorunludur!')
      return
    }
    if (!selectedAppointment.service) {
      alert('Hizmet seçimi zorunludur!')
      return
    }

    // Find the original appointment to check if status changed
    const originalAppointment = appointments.find(a => a.id === selectedAppointment.id)
    
    // If status changed from "Tamamlandı" to "Planlandı" or "İptal Edildi" and session was used, restore the session
    if (originalAppointment && 
        originalAppointment.status === 'Tamamlandı' && 
        (selectedAppointment.status === 'Planlandı' || selectedAppointment.status === 'İptal Edildi') &&
        originalAppointment.sessionUsed &&
        selectedAppointment.customerId) {
      
      const customersData = JSON.parse(localStorage.getItem('customers') || '[]')
      const customerIndex = customersData.findIndex((c: any) => c.id === selectedAppointment.customerId)
      
      if (customerIndex !== -1 && customersData[customerIndex].package_info) {
        // Restore the session
        customersData[customerIndex].package_info.sessions_used -= 1
        
        // Remove the last session record if it exists
        if (customersData[customerIndex].session_records?.length > 0) {
          customersData[customerIndex].session_records.pop()
        }
        
        localStorage.setItem('customers', JSON.stringify(customersData))
        
        // Update appointment with sessionUsed = false
        selectedAppointment.sessionUsed = false
      }
    }

    const updatedAppointments = appointments.map(a =>
      a.id === selectedAppointment.id ? selectedAppointment : a
    )
    setAppointments(updatedAppointments)
    localStorage.setItem('appointments', JSON.stringify(updatedAppointments))
    setShowEditModal(false)
    setSelectedAppointment(null)
    alert('✅ Randevu başarıyla güncellendi!')
  }

  const handleUndoAction = () => {
    if (!lastAction) return

    if (lastAction.type === 'complete') {
      const updatedAppointments = appointments.map(a => 
        a.id === lastAction.data.id ? lastAction.data : a
      )
      setAppointments(updatedAppointments)
      localStorage.setItem('appointments', JSON.stringify(updatedAppointments))
      
      // If session was used, revert it
      if (lastAction.data.customerId && lastAction.data.sessionUsed) {
        const customersData = JSON.parse(localStorage.getItem('customers') || '[]')
        const customerIndex = customersData.findIndex((c: any) => c.id === lastAction.data.customerId)
        if (customerIndex !== -1 && customersData[customerIndex].package_info) {
          customersData[customerIndex].package_info.sessions_used -= 1
          if (customersData[customerIndex].session_records?.length > 0) {
            customersData[customerIndex].session_records.pop()
          }
          localStorage.setItem('customers', JSON.stringify(customersData))
        }
      }
      
      alert('✅ İşlem geri alındı!')
      setLastAction(null)
    } else if (lastAction.type === 'delete') {
      const updatedAppointments = [...appointments, lastAction.data]
      setAppointments(updatedAppointments)
      localStorage.setItem('appointments', JSON.stringify(updatedAppointments))
      alert('✅ Silme işlemi geri alındı!')
      setLastAction(null)
    }
  }

  const handleDeleteAppointment = (id: number) => {
    const appointment = appointments.find(a => a.id === id)
    if (!appointment) return

    if (confirm(`"${appointment.customerName}" müşterisinin randevusunu silmek istediğinizden emin misiniz?`)) {
      // Save state for undo
      setLastAction({
        type: 'delete',
        data: { ...appointment }
      })

      const updatedAppointments = appointments.filter(a => a.id !== id)
      setAppointments(updatedAppointments)
      localStorage.setItem('appointments', JSON.stringify(updatedAppointments))
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Planlandı': return 'bg-blue-100 text-blue-700'
      case 'Tamamlandı': return 'bg-green-100 text-green-700'
      case 'İptal': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 rounded-2xl shadow-2xl p-6 text-white">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold drop-shadow-lg">📅 Randevular</h1>
            <p className="text-purple-100 mt-2 text-lg">Randevu yönetimi ve takibi</p>
          </div>
          <div className="flex space-x-3">
            {lastAction && (
              <button
                onClick={handleUndoAction}
                className="bg-yellow-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-all flex items-center space-x-2 shadow-lg"
                title="Son işlemi geri al"
              >
                <span>↶</span>
                <span>Geri Al</span>
              </button>
            )}
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-purple-700 transition-all flex items-center space-x-2 shadow-lg"
            >
              <CalendarPlus size={20} />
              <span>Yeni Randevu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 mb-6 border border-purple-100">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              📅 Tarih Filtrele
            </label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              🔍 Durum Filtrele
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
            >
              <option>Tümü</option>
              <option>Planlandı</option>
              <option>Tamamlandı</option>
              <option>İptal</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setFilterDate('')
                setFilterStatus('Tümü')
              }}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              🔄 Filtreleri Temizle
            </button>
          </div>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-purple-100">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Tarih</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Saat</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Müşteri</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Hizmet</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Personel</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Durum</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    {appointments.length === 0 ? 'Henüz randevu bulunmuyor' : 'Filtreye uygun randevu bulunamadı'}
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((appointment) => (
                  <tr key={appointment.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{new Date(appointment.date).toLocaleDateString('tr-TR')}</td>
                    <td className="py-3 px-4">{appointment.time}</td>
                    <td className="py-3 px-4 font-medium">{appointment.customerName}</td>
                    <td className="py-3 px-4">{appointment.service}</td>
                    <td className="py-3 px-4">{appointment.staff}</td>
                    <td className="py-3 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        {appointment.status === 'Planlandı' && (
                          <button 
                            onClick={() => handleCompleteAppointment(appointment.id)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Tamamla"
                          >
                            ✓
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            setSelectedAppointment(appointment)
                            setShowEditModal(true)
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Düzenle"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeleteAppointment(appointment.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Sil"
                        >
                          <Trash2 size={18} />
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

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 text-white">
              <h2 className="text-2xl font-bold">📅 Yeni Randevu Ekle</h2>
              <p className="text-purple-100 mt-1">Müşteri randevusu oluşturun</p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Müşteri Seçimi *
                </label>
                <select
                  value={newAppointment.customerId}
                  onChange={(e) => {
                    const customerId = parseInt(e.target.value)
                    const customer = customers.find(c => c.id === customerId)
                    setNewAppointment({
                      ...newAppointment,
                      customerId,
                      customerName: customer?.name || ''
                    })
                  }}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                >
                  <option value="0">Müşteri Seçin...</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} {customer.package_info ? `(Paket: ${customer.package_info.sessions - customer.package_info.sessions_used} seans kaldı)` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tarih *
                  </label>
                  <input
                    type="date"
                    value={newAppointment.date}
                    onChange={(e) => setNewAppointment({...newAppointment, date: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Saat *
                  </label>
                  <input
                    type="time"
                    value={newAppointment.time}
                    onChange={(e) => setNewAppointment({...newAppointment, time: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Hizmet *
                </label>
                <select
                  value={newAppointment.service}
                  onChange={(e) => setNewAppointment({...newAppointment, service: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                >
                  <option value="">Hizmet Seçin...</option>
                  <option>Lazer Epilasyon</option>
                  <option>Cilt Bakımı</option>
                  <option>Bölgesel İncelme</option>
                  <option>Masaj</option>
                  <option>Manikür/Pedikür</option>
                  <option>Kaş/Kirpik</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Personel
                </label>
                <select
                  value={newAppointment.staff}
                  onChange={(e) => setNewAppointment({...newAppointment, staff: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                >
                  <option value="">Personel Seçin...</option>
                  <option>Ahmet Veli</option>
                  <option>Ayşe Yılmaz</option>
                  <option>Fatma Demir</option>
                  <option>Mehmet Kaya</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Süre (Dakika)
                  </label>
                  <input
                    type="number"
                    value={newAppointment.duration}
                    onChange={(e) => setNewAppointment({...newAppointment, duration: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                    min="15"
                    max="240"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Fiyat (TL)
                  </label>
                  <input
                    type="number"
                    value={newAppointment.price}
                    onChange={(e) => setNewAppointment({...newAppointment, price: parseFloat(e.target.value) || 0})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                    min="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Notlar
                </label>
                <textarea
                  value={newAppointment.notes}
                  onChange={(e) => setNewAppointment({...newAppointment, notes: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  rows={3}
                  placeholder="Randevu ile ilgili özel notlar..."
                />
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
                onClick={handleAddAppointment}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-purple-700 transition-all"
              >
                💾 Randevuyu Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Appointment Modal */}
      {showEditModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
              <h2 className="text-2xl font-bold">✏️ Randevu Düzenle</h2>
              <p className="text-blue-100 mt-1">Randevu bilgilerini güncelleyin</p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Müşteri Adı *
                </label>
                <input
                  type="text"
                  value={selectedAppointment.customerName}
                  onChange={(e) => setSelectedAppointment({...selectedAppointment, customerName: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tarih *
                  </label>
                  <input
                    type="date"
                    value={selectedAppointment.date}
                    onChange={(e) => setSelectedAppointment({...selectedAppointment, date: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Saat *
                  </label>
                  <input
                    type="time"
                    value={selectedAppointment.time}
                    onChange={(e) => setSelectedAppointment({...selectedAppointment, time: e.target.value})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Hizmet *
                </label>
                <select
                  value={selectedAppointment.service}
                  onChange={(e) => setSelectedAppointment({...selectedAppointment, service: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Hizmet Seçin...</option>
                  <option>Lazer Epilasyon</option>
                  <option>Cilt Bakımı</option>
                  <option>Bölgesel İncelme</option>
                  <option>Masaj</option>
                  <option>Manikür/Pedikür</option>
                  <option>Kaş/Kirpik</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Personel
                </label>
                <select
                  value={selectedAppointment.staff}
                  onChange={(e) => setSelectedAppointment({...selectedAppointment, staff: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Personel Seçin...</option>
                  <option>Ahmet Veli</option>
                  <option>Ayşe Yılmaz</option>
                  <option>Fatma Demir</option>
                  <option>Mehmet Kaya</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Süre (Dakika)
                  </label>
                  <input
                    type="number"
                    value={selectedAppointment.duration}
                    onChange={(e) => setSelectedAppointment({...selectedAppointment, duration: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                    min="15"
                    max="240"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Fiyat (TL)
                  </label>
                  <input
                    type="number"
                    value={selectedAppointment.price}
                    onChange={(e) => setSelectedAppointment({...selectedAppointment, price: parseFloat(e.target.value) || 0})}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                    min="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Durum
                </label>
                <select
                  value={selectedAppointment.status}
                  onChange={(e) => setSelectedAppointment({...selectedAppointment, status: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                >
                  <option>Planlandı</option>
                  <option>Tamamlandı</option>
                  <option>İptal Edildi</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Notlar
                </label>
                <textarea
                  value={selectedAppointment.notes}
                  onChange={(e) => setSelectedAppointment({...selectedAppointment, notes: e.target.value})}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  rows={3}
                  placeholder="Randevu ile ilgili özel notlar..."
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowEditModal(false)
                  setSelectedAppointment(null)
                }}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleEditAppointment}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                💾 Değişiklikleri Kaydet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
