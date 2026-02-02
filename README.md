# 💎 Güzellik Merkezi Yönetim Sistemi - Web Tabanlı

Modern, responsive ve kullanıcı dostu güzellik merkezi yönetim sistemi. Next.js, TypeScript ve Tailwind CSS ile geliştirilmiştir.

## ✨ Özellikler

- 🔐 **Güvenli Giriş Sistemi** - Patron ve çalışan rolleri
- 👥 **Müşteri Yönetimi** - Detaylı müşteri kayıtları ve takibi
- 📅 **Randevu Yönetimi** - Kolay randevu oluşturma ve takip
- 💰 **Finansal Yönetim** - Gelir-gider takibi (Sadece Patron)
- 📊 **Dashboard** - Özet istatistikler ve hızlı erişim
- 📱 **Responsive Tasarım** - Tüm cihazlarda mükemmel görünüm
- 💾 **LocalStorage Desteği** - Veriler tarayıcıda saklanır

## 🚀 Kurulum

### Gereksinimler

- Node.js 18.0 veya üzeri
- npm veya yarn

### Adımlar

1. **Projeyi indirin**
   ```bash
   cd guzellik-merkezi-web
   ```

2. **Bağımlılıkları yükleyin**
   ```bash
   npm install
   ```

3. **Geliştirme sunucusunu başlatın**
   ```bash
   npm run dev
   ```

4. **Tarayıcınızda açın**
   ```
   http://localhost:3000
   ```

## 🔑 Giriş Bilgileri

### Patron Hesapları
- **Kullanıcı:** `admin` | **Şifre:** `admin`
- **Kullanıcı:** `patron` | **Şifre:** `patron`
- **Kullanıcı:** `ahmet` | **Şifre:** `123`

### Çalışan Hesapları
- **Kullanıcı:** `calisan` | **Şifre:** `calisan`
- **Kullanıcı:** `ayse` | **Şifre:** `123`
- **Kullanıcı:** `mehmet` | **Şifre:** `123`
- **Kullanıcı:** `fatma` | **Şifre:** `123`

## 📁 Proje Yapısı

```
guzellik-merkezi-web/
├── app/
│   ├── dashboard/
│   │   ├── appointments/     # Randevu yönetimi
│   │   ├── customers/        # Müşteri yönetimi
│   │   ├── financial/        # Finansal yönetim (Patron)
│   │   ├── settings/         # Ayarlar (Patron)
│   │   ├── layout.tsx        # Dashboard layout
│   │   └── page.tsx          # Ana panel
│   ├── login/
│   │   └── page.tsx          # Giriş sayfası
│   ├── globals.css           # Global stiller
│   ├── layout.tsx            # Ana layout
│   └── page.tsx              # Ana sayfa (login'e yönlendirir)
├── public/                   # Statik dosyalar
├── package.json              # Proje bağımlılıkları
├── tailwind.config.ts        # Tailwind yapılandırması
└── tsconfig.json             # TypeScript yapılandırması
```

## 🎨 Teknolojiler

- **Framework:** Next.js 14 (App Router)
- **Dil:** TypeScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **State Management:** React Hooks
- **Data Storage:** LocalStorage

## 📱 Responsive Tasarım

Uygulama tüm ekran boyutlarında mükemmel çalışır:
- 📱 Mobil (320px+)
- 📱 Tablet (768px+)
- 💻 Desktop (1024px+)
- 🖥️ Büyük Ekranlar (1440px+)

## 🔧 Geliştirme

### Build Alma
```bash
npm run build
```

### Production Sunucusu
```bash
npm start
```

### Lint Kontrolü
```bash
npm run lint
```

## 📊 Modüller

### 1. Ana Panel (Dashboard)
- Günlük özet istatistikler
- Hızlı erişim butonları
- Son işlemler listesi

### 2. Müşteri Yönetimi
- Yeni müşteri ekleme
- Müşteri arama ve filtreleme
- Detaylı müşteri bilgileri
- Sağlık bilgileri ve notlar

### 3. Randevu Yönetimi
- Randevu oluşturma
- Tarih ve saat seçimi
- Hizmet ve personel atama
- Randevu durumu takibi

### 4. Finansal Yönetim (Patron)
- Nakit ve POS takibi
- Gelir-gider analizi
- Kâr hesaplama
- Onay bekleyen ödemeler

### 5. Ayarlar (Patron)
- Kullanıcı yönetimi
- Güvenlik ayarları
- Bildirim tercihleri
- Genel ayarlar

## 🔒 Güvenlik

- Rol tabanlı erişim kontrolü
- LocalStorage ile veri saklama
- Client-side doğrulama
- Güvenli şifre yönetimi

## 🌐 Tarayıcı Desteği

- ✅ Chrome (son 2 versiyon)
- ✅ Firefox (son 2 versiyon)
- ✅ Safari (son 2 versiyon)
- ✅ Edge (son 2 versiyon)

## 📝 Notlar

- Veriler tarayıcının LocalStorage'ında saklanır
- Tarayıcı önbelleği temizlenirse veriler silinir
- Production ortamında backend API entegrasyonu önerilir
- Gerçek kullanım için veritabanı entegrasyonu gereklidir

## 🆘 Sorun Giderme

### Port 3000 kullanımda hatası
```bash
# Farklı port kullanın
PORT=3001 npm run dev
```

### Node modülleri hatası
```bash
# node_modules'ü silin ve yeniden yükleyin
rm -rf node_modules
npm install
```

### Build hatası
```bash
# Cache'i temizleyin
rm -rf .next
npm run build
```

## 📞 Destek

Herhangi bir sorun veya öneriniz için lütfen iletişime geçin.

## 📄 Lisans

Bu proje özel kullanım içindir.

---

**Geliştirici Notu:** Bu web uygulaması, PyQt6 masaüstü uygulamasının ekran boyutu sorunlarını çözmek için geliştirilmiştir. Responsive tasarım sayesinde tüm cihazlarda sorunsuz çalışır.
