'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Appointment {
  id: number
  customerName: string
  date: string
  time: string
  service: string
  staff: string
  status: string
  price: number
}

export default function CalendarPage() {
  const router = useRouter()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month')

  useEffect(() => {
    loadAppointments()
  }, [])

  const loadAppointments = () => {
    const stored = localStorage.getItem('appointments')
    if (stored) {
      setAppointments(JSON.parse(stored))
    }
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days: (Date | null)[] = []
    
    // Önceki ayın günleri
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    
    // Bu ayın günleri
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }
    
    return days
  }

  const getAppointmentsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0]
    return appointments.filter(apt => apt.date === dateStr)
  }

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const monthNames = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ]

  const dayNames = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']

  const days = getDaysInMonth(currentDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-gray-800">📅 Randevu Takvimi</h1>
            <button
              onClick={() => router.push('/dashboard/appointments')}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Liste Görünümü
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={previousMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft size={24} />
              </button>
              
              <h2 className="text-2xl font-bold text-gray-800 min-w-[200px] text-center">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight size={24} />
              </button>
            </div>

            <button
              onClick={goToToday}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Bugün
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Day Headers */}
          <div className="grid grid-cols-7 bg-purple-600 text-white">
            {dayNames.map((day) => (
              <div key={day} className="p-4 text-center font-semibold">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 divide-x divide-y divide-gray-200">
            {days.map((day, index) => {
              if (!day) {
                return (
                  <div key={`empty-${index}`} className="min-h-[120px] bg-gray-50"></div>
                )
              }

              const dayAppointments = getAppointmentsForDate(day)
              const isToday = day.getTime() === today.getTime()
              const isPast = day < today

              return (
                <div
                  key={index}
                  className={`min-h-[120px] p-2 ${
                    isToday ? 'bg-blue-50 border-2 border-blue-500' :
                    isPast ? 'bg-gray-50' : 'bg-white hover:bg-purple-50'
                  } cursor-pointer transition-colors`}
                  onClick={() => setSelectedDate(day)}
                >
                  <div className={`text-right mb-2 ${
                    isToday ? 'text-blue-600 font-bold text-lg' :
                    isPast ? 'text-gray-400' : 'text-gray-700'
                  }`}>
                    {day.getDate()}
                  </div>

                  <div className="space-y-1">
                    {dayAppointments.slice(0, 3).map((apt) => (
                      <div
                        key={apt.id}
                        className={`text-xs p-1 rounded truncate ${
                          apt.status === 'Tamamlandı' ? 'bg-green-100 text-green-700' :
                          apt.status === 'İptal Edildi' ? 'bg-red-100 text-red-700' :
                          'bg-purple-100 text-purple-700'
                        }`}
                        title={`${apt.time} - ${apt.customerName} - ${apt.service}`}
                      >
                        {apt.time} {apt.customerName}
                      </div>
                    ))}
                    {dayAppointments.length > 3 && (
                      <div className="text-xs text-gray-500 font-semibold">
                        +{dayAppointments.length - 3} daha
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Selected Date Details */}
        {selectedDate && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 text-white">
                <h3 className="text-2xl font-bold">
                  {selectedDate.toLocaleDateString('tr-TR', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </h3>
                <p className="text-purple-100 mt-1">
                  {getAppointmentsForDate(selectedDate).length} randevu
                </p>
              </div>

              <div className="p-6 overflow-y-auto max-h-[60vh]">
                {getAppointmentsForDate(selectedDate).length > 0 ? (
                  <div className="space-y-4">
                    {getAppointmentsForDate(selectedDate)
                      .sort((a, b) => a.time.localeCompare(b.time))
                      .map((apt) => (
                        <div
                          key={apt.id}
                          className="border-2 border-gray-200 rounded-xl p-4 hover:border-purple-300 transition-colors"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="font-bold text-lg text-gray-800">
                                {apt.customerName}
                              </div>
                              <div className="text-sm text-gray-600">
                                🕐 {apt.time} • 💆 {apt.service}
                              </div>
                              <div className="text-sm text-gray-600">
                                👤 {apt.staff}
                              </div>
                            </div>
                            <div>
                              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                apt.status === 'Tamamlandı' ? 'bg-green-100 text-green-700' :
                                apt.status === 'İptal Edildi' ? 'bg-red-100 text-red-700' :
                                'bg-purple-100 text-purple-700'
                              }`}>
                                {apt.status}
                              </span>
                            </div>
                          </div>
                          <div className="text-sm font-semibold text-purple-600">
                            {apt.price.toLocaleString('tr-TR')} TL
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    Bu tarihte randevu bulunmuyor
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-between">
                <button
                  onClick={() => {
                    router.push('/dashboard/appointments')
                  }}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                >
                  <Plus size={20} className="inline mr-2" />
                  Yeni Randevu Ekle
                </button>
                <button
                  onClick={() => setSelectedDate(null)}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
