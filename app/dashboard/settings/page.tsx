'use client'

import { useState, useEffect } from 'react'
import { Settings, User, Lock, Bell, X, Trash2, Download, Upload, Database } from 'lucide-react'

export default function SettingsPage() {
  const [user, setUser] = useState<{ username: string; role: string } | null>(null)
  const [showAddStaffModal, setShowAddStaffModal] = useState(false)
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false)
  const [newStaff, setNewStaff] = useState({ username: '', password: '', role: 'calisan' })
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [staffList, setStaffList] = useState<any[]>([])

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      
      if (parsedUser.role !== 'patron') {
        window.location.href = '/dashboard'
      }
    }
    loadStaff()
  }, [])

  const loadStaff = () => {
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    setStaffList(users)
  }

  const handleAddStaff = () => {
    if (!newStaff.username || !newStaff.password) {
      alert('Lütfen tüm alanları doldurun!')
      return
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]')
    
    if (users.find((u: any) => u.username === newStaff.username)) {
      alert('Bu kullanıcı adı zaten mevcut!')
      return
    }

    users.push({
      username: newStaff.username,
      password: newStaff.password,
      role: newStaff.role
    })

    localStorage.setItem('users', JSON.stringify(users))
    alert('Çalışan başarıyla eklendi!')
    setShowAddStaffModal(false)
    setNewStaff({ username: '', password: '', role: 'calisan' })
    loadStaff()
  }

  const handleChangePassword = () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      alert('Lütfen tüm alanları doldurun!')
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Yeni şifreler eşleşmiyor!')
      return
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const currentUser = users.find((u: any) => u.username === user?.username)

    if (!currentUser || currentUser.password !== passwordData.currentPassword) {
      alert('Mevcut şifre yanlış!')
      return
    }

    currentUser.password = passwordData.newPassword
    localStorage.setItem('users', JSON.stringify(users))
    
    const updatedUser = { ...user, password: passwordData.newPassword }
    localStorage.setItem('user', JSON.stringify(updatedUser))

    alert('Şifre başarıyla değiştirildi!')
    setShowChangePasswordModal(false)
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
  }

  const handleDeleteStaff = (username: string) => {
    if (username === user?.username) {
      alert('Kendi hesabınızı silemezsiniz!')
      return
    }

    if (!confirm(`${username} kullanıcısını silmek istediğinize emin misiniz?`)) {
      return
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const updatedUsers = users.filter((u: any) => u.username !== username)
    localStorage.setItem('users', JSON.stringify(updatedUsers))
    
    alert('Kullanıcı başarıyla silindi!')
    loadStaff()
  }

  const handleBackup = () => {
    try {
      // Get ALL localStorage data dynamically
      const allData: any = {}
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key) {
          allData[key] = localStorage.getItem(key)
        }
      }

      const backup = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        itemCount: localStorage.length,
        data: allData
      }

      const dataStr = JSON.stringify(backup, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `guzellik-merkezi-yedek-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      alert(`✅ Yedekleme başarıyla tamamlandı!\n\n📦 Yedeklenen veri sayısı: ${localStorage.length}\n📁 Dosya indirildi.`)
    } catch (error) {
      console.error('Backup error:', error)
      alert('❌ Yedekleme sırasında bir hata oluştu!')
    }
  }

  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!confirm('⚠️ UYARI: Geri yükleme işlemi mevcut tüm verilerin üzerine yazacak!\n\nDevam etmek istediğinize emin misiniz?')) {
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const backup = JSON.parse(e.target?.result as string)
        
        if (!backup.data) {
          throw new Error('Geçersiz yedek dosyası formatı')
        }

        // Restore all data
        Object.keys(backup.data).forEach(key => {
          if (backup.data[key]) {
            localStorage.setItem(key, backup.data[key])
          }
        })

        alert('✅ Geri yükleme başarıyla tamamlandı!\n\nSayfa yenilenecek...')
        setTimeout(() => {
          window.location.reload()
        }, 1000)
      } catch (error) {
        console.error('Restore error:', error)
        alert('❌ Geri yükleme sırasında bir hata oluştu!\nLütfen geçerli bir yedek dosyası seçin.')
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  if (!user || user.role !== 'patron') {
    return null
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">⚙️ Ayarlar</h1>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center space-x-2">
              <User size={24} />
              <span>Kullanıcı Yönetimi</span>
            </h2>
            <p className="text-gray-600 mt-2">
              Personel kullanıcıları ekleyin ve yönetin
            </p>
            <button 
              onClick={() => setShowAddStaffModal(true)}
              className="mt-4 px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
            >
              👥 Çalışan Ekle
            </button>

            {/* Staff List */}
            {staffList.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">📋 Kayıtlı Kullanıcılar</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border border-gray-200 rounded-lg">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Kullanıcı Adı</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Rol</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">İşlemler</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staffList.map((staff, index) => (
                        <tr key={index} className="border-t border-gray-200 hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-800">👤 {staff.username}</td>
                          <td className="py-3 px-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              staff.role === 'patron' 
                                ? 'bg-purple-100 text-purple-700' 
                                : 'bg-blue-100 text-blue-700'
                            }`}>
                              {staff.role === 'patron' ? '👑 Patron' : '👨‍💼 Çalışan'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleDeleteStaff(staff.username)}
                              className="flex items-center space-x-2 px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                              disabled={staff.username === user?.username}
                            >
                              <Trash2 size={16} />
                              <span>Sil</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center space-x-2">
              <Lock size={24} />
              <span>Güvenlik</span>
            </h2>
            <p className="text-gray-600 mt-2">
              Şifre değiştirin ve güvenlik ayarlarını yapılandırın
            </p>
            <button 
              onClick={() => setShowChangePasswordModal(true)}
              className="mt-4 px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors"
            >
              🔒 Şifre Değiştir
            </button>
          </div>

          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center space-x-2">
              <Bell size={24} />
              <span>Bildirimler</span>
            </h2>
            <p className="text-gray-600 mt-2">
              Bildirim tercihlerinizi yönetin
            </p>
            <div className="mt-4 space-y-3">
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="w-5 h-5 text-purple-600" defaultChecked />
                <span className="text-gray-700">Randevu hatırlatıcıları</span>
              </label>
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="w-5 h-5 text-purple-600" defaultChecked />
                <span className="text-gray-700">Ödeme bildirimleri</span>
              </label>
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="w-5 h-5 text-purple-600" />
                <span className="text-gray-700">Günlük raporlar</span>
              </label>
            </div>
          </div>

          <div className="border-b border-gray-200 pb-4">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center space-x-2">
              <Database size={24} />
              <span>Yedekleme ve Geri Yükleme</span>
            </h2>
            <p className="text-gray-600 mt-2">
              Tüm verilerinizi yedekleyin veya geri yükleyin
            </p>
            <div className="mt-4 flex flex-wrap gap-4">
              <button 
                onClick={handleBackup}
                className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                <Download size={20} />
                <span>💾 Yedek Al</span>
              </button>
              <label className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors cursor-pointer">
                <Upload size={20} />
                <span>📂 Geri Yükle</span>
                <input 
                  type="file" 
                  accept=".json"
                  onChange={handleRestore}
                  className="hidden"
                />
              </label>
            </div>
            <div className="mt-4 p-4 bg-yellow-50 border-l-4 border-yellow-500 rounded">
              <p className="text-sm text-yellow-800">
                <strong>⚠️ Önemli:</strong> Yedekleme işlemi tüm müşteri, randevu, finansal ve ayar verilerinizi kaydeder. 
                Geri yükleme işlemi mevcut verilerin üzerine yazar.
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-800 flex items-center space-x-2">
              <Settings size={24} />
              <span>Genel Ayarlar</span>
            </h2>
            <p className="text-gray-600 mt-2">
              Uygulama genel ayarları
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Dil
                </label>
                <select className="w-full md:w-64 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none">
                  <option>Türkçe</option>
                  <option>English</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Para Birimi
                </label>
                <select className="w-full md:w-64 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none">
                  <option>TL (₺)</option>
                  <option>USD ($)</option>
                  <option>EUR (€)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Staff Modal */}
      {showAddStaffModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">👥 Yeni Çalışan Ekle</h2>
              <button onClick={() => setShowAddStaffModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Kullanıcı Adı</label>
                <input
                  type="text"
                  value={newStaff.username}
                  onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="Kullanıcı adı girin"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Şifre</label>
                <input
                  type="password"
                  value={newStaff.password}
                  onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="Şifre girin"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Rol</label>
                <select
                  value={newStaff.role}
                  onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                >
                  <option value="calisan">Çalışan</option>
                  <option value="patron">Patron</option>
                </select>
              </div>
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={handleAddStaff}
                  className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
                >
                  ✅ Kaydet
                </button>
                <button
                  onClick={() => setShowAddStaffModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  ❌ İptal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">🔒 Şifre Değiştir</h2>
              <button onClick={() => setShowChangePasswordModal(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Mevcut Şifre</label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="Mevcut şifrenizi girin"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Yeni Şifre</label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="Yeni şifrenizi girin"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Yeni Şifre (Tekrar)</label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="Yeni şifrenizi tekrar girin"
                />
              </div>
              <div className="flex space-x-3 mt-6">
                <button
                  onClick={handleChangePassword}
                  className="flex-1 px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition-colors"
                >
                  ✅ Değiştir
                </button>
                <button
                  onClick={() => setShowChangePasswordModal(false)}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  ❌ İptal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
