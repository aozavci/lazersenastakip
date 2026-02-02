# 💎 Güzellik Merkezi Web Uygulaması - Kullanım Kılavuzu

## 🚀 HIZLI BAŞLANGIÇ

### 1️⃣ Uygulamayı Başlatma

```bash
# Klasöre git
cd C:\Users\user\Desktop\guzellikmerkeziweb

# İlk seferde bağımlılıkları yükle
npm install

# Uygulamayı başlat
npm run dev
```

### 2️⃣ Tarayıcıda Aç
- Otomatik olarak açılacak veya şu adresi aç: **http://localhost:3000**

### 3️⃣ Giriş Yap
- **Kullanıcı Adı:** admin
- **Şifre:** admin123

---

## ✨ ÖZELLİKLER

### 📋 1. MÜŞTERİ YÖNETİMİ
- Yeni müşteri ekleme
- Müşteri bilgilerini düzenleme
- Detaylı müşteri profili görüntüleme
- Paket ve taksit takibi
- Seans geçmişi
- Ödeme geçmişi

### 📅 2. RANDEVU SİSTEMİ
- Randevu oluşturma
- Randevu takvimi (aylık görünüm)
- Randevu durumu güncelleme
- Ödeme onay sistemi

### 💰 3. FİNANSAL YÖNETİM
- Gelir/Gider takibi
- Nakit ve POS ayrımı
- Ödeme onayları
- Detaylı raporlar

### ⚠️ 4. BİLDİRİM SİSTEMİ
- Gecikmiş taksitler
- Bugünkü randevular
- Onay bekleyen ödemeler
- Seans bitiş uyarıları

### 📊 5. RAPORLAMA
- Günlük kasa raporu
- Haftalık gelir raporu
- Aylık özet raporu
- Personel performans raporu
- PDF ve yazdırma desteği

---

## 💾 VERİ YÖNETİMİ

### Veriler Nerede Saklanır?
- **localStorage** (tarayıcıda)
- Bilgisayarı kapatsan bile veriler korunur
- Manuel olarak temizlemediğin sürece kaybolmaz

### Veri Yedekleme (F12 Console)
```javascript
const backup = {
  customers: localStorage.getItem('customers'),
  transactions: localStorage.getItem('transactions'),
  appointments: localStorage.getItem('appointments')
}
console.log(JSON.stringify(backup))
// Çıktıyı kopyala ve dosyaya kaydet
```

### Veri Geri Yükleme
```javascript
const backup = { /* buraya kopyaladığın veriyi yapıştır */ }
Object.keys(backup).forEach(key => {
  if (backup[key]) localStorage.setItem(key, backup[key])
})
location.reload()
```

---

## 🎯 ÖNEMLİ NOTLAR

1. **Port Değişirse:** Uygulama 3000, 3001, 3002 veya 3003 portunda açılabilir
2. **Veri Güvenliği:** Düzenli yedek almayı unutma
3. **Tarayıcı:** Chrome veya Edge önerilir
4. **İnternet:** Sadece ilk kurulumda gerekli, sonra offline çalışır

---

## 🔧 SORUN GİDERME

### Uygulama Açılmıyor
```bash
# Uygulamayı durdur (Ctrl+C)
# Tekrar başlat
npm run dev
```

### Veriler Görünmüyor
- F12 → Console → `localStorage.getItem('customers')` yaz
- Null dönerse veriler silinmiş, yedekten geri yükle

### Onay Bekleyen Sayısı Yanlış
F12 Console'da:
```javascript
const transactions = JSON.parse(localStorage.getItem('transactions') || '[]')
const fixed = transactions.filter((t, index, self) => 
  index === self.findIndex(x => x.id === t.id)
)
localStorage.setItem('transactions', JSON.stringify(fixed))
location.reload()
```

---

## 📞 DESTEK

Sorun yaşarsan:
1. Tarayıcı console'unu kontrol et (F12)
2. Uygulamayı yeniden başlat
3. LocalStorage'ı kontrol et

---

**Başarılar! 🎉**
