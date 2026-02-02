'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, User, Phone, Calendar, Package, CreditCard, Clock, FileText } from 'lucide-react'

interface Customer {
  id: number
  name: string
  phone: string
  email?: string
  address?: string
  birthdate?: string
  tc_kimlik?: string
  gender?: string
  allergies?: string
  skin_type?: string
  notes?: string
  package_info?: {
    package_type: string
    price?: number
    package_price?: number
    sessions: number
    sessions_used: number
    first_payment: number
  }
  payment_plan?: string
  installment_count?: number
  installment_day?: number
  payment_method?: string
  monthly_installment?: number
  taksitler?: any[]
  session_records?: any[]
  created_at?: string
  status?: string
}

export default function CustomerDetailPage() {
  const router = useRouter()
  const params = useParams()
  const customerId = params.id as string

  const [customer, setCustomer] = useState<Customer | null>(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCustomerDetails()
  }, [customerId])

  const loadCustomerDetails = () => {
    try {
      const customers = JSON.parse(localStorage.getItem('customers') || '[]')
      const found = customers.find((c: any) => c.id === parseInt(customerId))
      
      if (found) {
        setCustomer(found)
      }
      setLoading(false)
    } catch (error) {
      console.error('Error loading customer:', error)
      setLoading(false)
    }
  }

  const calculateRemainingDebt = () => {
    if (!customer?.package_info) return 0
    
    const totalPrice = customer.package_info.price || customer.package_info.package_price || 0
    const firstPayment = customer.package_info.first_payment || 0
    
    const paidInstallments = (customer.taksitler || [])
      .filter((t: any) => t.durum === 'Ödendi')
      .reduce((sum: number, t: any) => sum + (t.tutar || 0), 0)
    
    return totalPrice - firstPayment - paidInstallments
  }

  const calculateTotalPaid = () => {
    if (!customer?.package_info) return 0
    
    const firstPayment = customer.package_info.first_payment || 0
    const paidInstallments = (customer.taksitler || [])
      .filter((t: any) => t.durum === 'Ödendi')
      .reduce((sum: number, t: any) => sum + (t.tutar || 0), 0)
    
    return firstPayment + paidInstallments
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-xl font-semibold text-purple-600">Yükleniyor...</div>
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl font-semibold text-gray-700 mb-4">Müşteri bulunamadı</div>
          <button
            onClick={() => router.push('/dashboard/customers')}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Müşteri Listesine Dön
          </button>
        </div>
      </div>
    )
  }

  const remainingDebt = calculateRemainingDebt()
  const totalPaid = calculateTotalPaid()
  const remainingSessions = (customer.package_info?.sessions || 0) - (customer.package_info?.sessions_used || 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => router.push('/dashboard/customers')}
          className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 mb-4"
        >
          <ArrowLeft size={20} />
          <span>Müşteri Listesine Dön</span>
        </button>
        
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                {customer.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">{customer.name}</h1>
                <div className="flex items-center space-x-4 mt-2 text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Phone size={16} />
                    <span>{customer.phone}</span>
                  </div>
                  {customer.email && (
                    <div className="flex items-center space-x-1">
                      <span>📧</span>
                      <span>{customer.email}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${
                customer.status === 'Aktif' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
              }`}>
                {customer.status || 'Aktif'}
              </div>
              {customer.created_at && (
                <div className="text-sm text-gray-500 mt-2">
                  Kayıt: {new Date(customer.created_at).toLocaleDateString('tr-TR')}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {customer.package_info && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-blue-500">
            <div className="text-sm text-gray-600 mb-1">Toplam Paket Ücreti</div>
            <div className="text-2xl font-bold text-blue-600">
              {(customer.package_info?.price || customer.package_info?.package_price || 0).toLocaleString('tr-TR')} TL
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-green-500">
            <div className="text-sm text-gray-600 mb-1">Ödenen Tutar</div>
            <div className="text-2xl font-bold text-green-600">
              {totalPaid.toLocaleString('tr-TR')} TL
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-red-500">
            <div className="text-sm text-gray-600 mb-1">Kalan Borç</div>
            <div className="text-2xl font-bold text-red-600">
              {remainingDebt.toLocaleString('tr-TR')} TL
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6 border-l-4 border-purple-500">
            <div className="text-sm text-gray-600 mb-1">Kalan Seans</div>
            <div className="text-2xl font-bold text-purple-600">
              {remainingSessions} / {customer.package_info?.sessions || 0}
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="border-b border-gray-200">
          <div className="flex space-x-1 p-2">
            {[
              { id: 'overview', label: '📋 Genel Bilgiler', icon: User },
              { id: 'sessions', label: '💆 Seans Geçmişi', icon: Calendar },
              { id: 'payments', label: '💳 Ödeme Geçmişi', icon: CreditCard },
              { id: 'installments', label: '📊 Taksitler', icon: FileText },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 px-4 py-3 rounded-lg font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Personal Info */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">👤 Kişisel Bilgiler</h3>
                  <div className="space-y-3">
                    <div>
                      <div className="text-sm text-gray-600">Ad Soyad</div>
                      <div className="font-semibold">{customer.name}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Telefon</div>
                      <div className="font-semibold">{customer.phone}</div>
                    </div>
                    {customer.email && (
                      <div>
                        <div className="text-sm text-gray-600">E-posta</div>
                        <div className="font-semibold">{customer.email}</div>
                      </div>
                    )}
                    {customer.birthdate && (
                      <div>
                        <div className="text-sm text-gray-600">Doğum Tarihi</div>
                        <div className="font-semibold">{customer.birthdate}</div>
                      </div>
                    )}
                    {customer.gender && (
                      <div>
                        <div className="text-sm text-gray-600">Cinsiyet</div>
                        <div className="font-semibold">{customer.gender}</div>
                      </div>
                    )}
                    {customer.tc_kimlik && (
                      <div>
                        <div className="text-sm text-gray-600">TC Kimlik</div>
                        <div className="font-semibold">{customer.tc_kimlik}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Package Info */}
                {customer.package_info && (
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">📦 Paket Bilgileri</h3>
                    <div className="space-y-3">
                      <div>
                        <div className="text-sm text-gray-600">Paket Türü</div>
                        <div className="font-semibold">{customer.package_info.package_type}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Toplam Seans</div>
                        <div className="font-semibold">{customer.package_info.sessions}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Kullanılan Seans</div>
                        <div className="font-semibold">{customer.package_info.sessions_used}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Paket Fiyatı</div>
                        <div className="font-semibold">{(customer.package_info.price || customer.package_info.package_price || 0).toLocaleString('tr-TR')} TL</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">İlk Ödeme</div>
                        <div className="font-semibold">{customer.package_info.first_payment.toLocaleString('tr-TR')} TL</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {customer.allergies && (
                  <div className="bg-red-50 rounded-xl p-6 border-l-4 border-red-500">
                    <h3 className="text-lg font-bold text-red-800 mb-2">⚠️ Alerjiler</h3>
                    <p className="text-gray-700">{customer.allergies}</p>
                  </div>
                )}
                
                {customer.skin_type && (
                  <div className="bg-blue-50 rounded-xl p-6 border-l-4 border-blue-500">
                    <h3 className="text-lg font-bold text-blue-800 mb-2">🧴 Cilt Tipi</h3>
                    <p className="text-gray-700">{customer.skin_type}</p>
                  </div>
                )}
              </div>

              {customer.notes && (
                <div className="bg-yellow-50 rounded-xl p-6 border-l-4 border-yellow-500">
                  <h3 className="text-lg font-bold text-yellow-800 mb-2">📝 Notlar</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{customer.notes}</p>
                </div>
              )}

              {customer.address && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">📍 Adres</h3>
                  <p className="text-gray-700">{customer.address}</p>
                </div>
              )}
            </div>
          )}

          {/* Sessions Tab */}
          {activeTab === 'sessions' && (
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">💆 Seans Geçmişi</h3>
              {customer.session_records && customer.session_records.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Tarih</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Saat</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Hizmet</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Personel</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Kaynak</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Durum</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customer.session_records.map((session: any, index: number) => (
                        <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">{session.tarih || session.date}</td>
                          <td className="py-3 px-4">{session.saat || session.time || '-'}</td>
                          <td className="py-3 px-4">{session.hizmet || session.service}</td>
                          <td className="py-3 px-4">{session.personel || session.staff}</td>
                          <td className="py-3 px-4">{session.kaynak || session.source || 'Randevu'}</td>
                          <td className="py-3 px-4">
                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                              {session.durum || session.status || 'Kullanıldı'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  Henüz seans kaydı bulunmuyor
                </div>
              )}
            </div>
          )}

          {/* Payments Tab */}
          {activeTab === 'payments' && (
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">💳 Ödeme Geçmişi</h3>
              <div className="space-y-4">
                {/* First Payment */}
                {customer.package_info && (
                  <div className="bg-green-50 rounded-xl p-6 border-l-4 border-green-500">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-gray-800">İlk Ödeme (Peşinat)</div>
                        <div className="text-sm text-gray-600">
                          {customer.created_at ? new Date(customer.created_at).toLocaleDateString('tr-TR') : '-'}
                        </div>
                      </div>
                      <div className="text-2xl font-bold text-green-600">
                        {customer.package_info.first_payment.toLocaleString('tr-TR')} TL
                      </div>
                    </div>
                  </div>
                )}

                {/* Installments */}
                {customer.taksitler && customer.taksitler.filter((t: any) => t.durum === 'Ödendi').length > 0 ? (
                  customer.taksitler
                    .filter((t: any) => t.durum === 'Ödendi')
                    .map((taksit: any, index: number) => (
                      <div key={index} className="bg-blue-50 rounded-xl p-6 border-l-4 border-blue-500">
                        <div className="flex justify-between items-center">
                          <div>
                            <div className="font-semibold text-gray-800">
                              {taksit.taksit_no}. Taksit Ödemesi
                            </div>
                            <div className="text-sm text-gray-600">
                              Ödeme Tarihi: {taksit.odeme_tarihi || '-'}
                            </div>
                            <div className="text-sm text-gray-600">
                              Vade Tarihi: {taksit.vade_tarihi}
                            </div>
                          </div>
                          <div className="text-2xl font-bold text-blue-600">
                            {taksit.tutar.toLocaleString('tr-TR')} TL
                          </div>
                        </div>
                      </div>
                    ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Henüz taksit ödemesi yapılmamış
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Installments Tab */}
          {activeTab === 'installments' && (
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">📊 Taksit Planı</h3>
              {customer.taksitler && customer.taksitler.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Taksit No</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Vade Tarihi</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Tutar</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Durum</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Ödeme Tarihi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customer.taksitler.map((taksit: any, index: number) => (
                        <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 font-semibold">{taksit.taksit_no}</td>
                          <td className="py-3 px-4">{taksit.vade_tarihi}</td>
                          <td className="py-3 px-4 font-bold">{taksit.tutar.toLocaleString('tr-TR')} TL</td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              taksit.durum === 'Ödendi'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-orange-100 text-orange-700'
                            }`}>
                              {taksit.durum}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-600">
                            {taksit.odeme_tarihi || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  Taksit planı bulunmuyor
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
