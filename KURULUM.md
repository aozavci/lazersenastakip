# 🚀 Kurulum Kılavuzu

## Windows Kurulumu

### 1. Node.js Kurulumu

1. [Node.js İndirme Sayfası](https://nodejs.org/) adresine gidin
2. **LTS (Long Term Support)** versiyonunu indirin
3. İndirilen dosyayı çalıştırın ve kurulum sihirbazını takip edin
4. Kurulum tamamlandıktan sonra PowerShell veya Command Prompt açın
5. Kurulumu kontrol edin:
   ```bash
   node --version
   npm --version
   ```

### 2. Proje Kurulumu

1. **PowerShell veya Command Prompt** açın

2. Proje klasörüne gidin:
   ```bash
   cd "C:\Users\user\Desktop\randevu takip setup\guzellik-merkezi-web"
   ```

3. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
   
   Bu işlem birkaç dakika sürebilir. İnternet bağlantınızın aktif olduğundan emin olun.

4. Kurulum tamamlandıktan sonra geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```

5. Tarayıcınızda şu adresi açın:
   ```
   http://localhost:3000
   ```

## Hızlı Başlatma (Sonraki Kullanımlar)

Kurulum tamamlandıktan sonra, her kullanımda sadece şu adımları izleyin:

1. PowerShell veya Command Prompt açın
2. Proje klasörüne gidin:
   ```bash
   cd "C:\Users\user\Desktop\randevu takip setup\guzellik-merkezi-web"
   ```
3. Sunucuyu başlatın:
   ```bash
   npm run dev
   ```
4. Tarayıcınızda `http://localhost:3000` adresini açın

## Masaüstü Kısayolu Oluşturma

### Windows için BAT Dosyası

1. Masaüstünde sağ tıklayın → Yeni → Metin Belgesi
2. Aşağıdaki kodu yapıştırın:
   ```batch
   @echo off
   cd "C:\Users\user\Desktop\randevu takip setup\guzellik-merkezi-web"
   start http://localhost:3000
   npm run dev
   pause
   ```
3. Dosyayı `GuzellikMerkezi-Baslat.bat` olarak kaydedin
4. Dosya uzantısını `.txt` den `.bat` e değiştirin
5. Çift tıklayarak çalıştırın

## Production Build (Canlı Kullanım)

Gerçek kullanım için production build alın:

```bash
npm run build
npm start
```

Production sunucusu `http://localhost:3000` adresinde çalışacaktır.

## Sorun Giderme

### "npm komutu tanınmıyor" hatası
- Node.js'i doğru kurduğunuzdan emin olun
- Bilgisayarı yeniden başlatın
- PowerShell'i yönetici olarak çalıştırın

### Port 3000 kullanımda hatası
```bash
# Farklı port kullanın
$env:PORT=3001
npm run dev
```

### Modül bulunamadı hatası
```bash
# node_modules klasörünü silin ve yeniden yükleyin
Remove-Item -Recurse -Force node_modules
npm install
```

### Yavaş çalışma sorunu
- Antivirüs yazılımınızın node_modules klasörünü taramasını engelleyin
- Windows Defender'da klasörü istisna listesine ekleyin

## Sistem Gereksinimleri

- **İşletim Sistemi:** Windows 10/11
- **RAM:** Minimum 4GB (8GB önerilir)
- **Disk Alanı:** 500MB boş alan
- **Tarayıcı:** Chrome, Firefox, Edge (güncel versiyonlar)
- **İnternet:** Kurulum için gerekli (çalıştırma için değil)

## Veri Yedekleme

Veriler tarayıcının LocalStorage'ında saklanır. Yedek almak için:

1. Tarayıcıda F12 tuşuna basın
2. **Application** sekmesine gidin
3. **Local Storage** → `http://localhost:3000` seçin
4. Verileri kopyalayın ve bir dosyaya kaydedin

## Güncelleme

Proje güncellemelerini almak için:

```bash
cd "C:\Users\user\Desktop\randevu takip setup\guzellik-merkezi-web"
npm install
```

## Kaldırma

Projeyi kaldırmak için:

1. Proje klasörünü silin
2. Node.js'i kaldırmak isterseniz:
   - Ayarlar → Uygulamalar → Node.js → Kaldır

---

**İpucu:** İlk kurulumda sorun yaşarsanız, bilgisayarı yeniden başlatıp tekrar deneyin.
