# 🏛️ Kentim Diyarbakır - Akıllı Şehir Yönetim & Vatandaş Bildirim Platformu

**Kentim Diyarbakır**, Diyarbakır Büyükşehir Belediyesi vatandaşları ile belediye yönetimi arasında köprü kuran; şehirdeki altyapı, çevre, ulaşım ve sosyal sorunların harita üzerinde fotoğraflı olarak bildirilmesini, yayınlanmasını ve süreç takibini sağlayan modern bir dijital şehir yönetim platformudur.

---

## 🌟 Öne Çıkan Özellikler

### 📱 Vatandaş Mobil Modülü (`CitizenMobileView`)
* **Yapay Zekâ Destekli Görüntü İşleme & Otomatik Sınıflandırma:** Vatandaş fotoğraf yüklediğinde tarayıcı içi hibrit görüntü işleme motoru devreye girer:
  * **Klasik Görüntü Ön İşleme (Canvas CV — `imagePreprocessing.js`):** BT.601 gri tonlama, 3×3 **Laplacian varyansı** ile bulanıklık/netlik tespiti, parlaklık/RMS kontrast analizi, **3×3 Sobel kenar haritası** ve 8×8 uzamsal dikkat (saliency) ızgarasıyla **ROI (İlgi Bölgesi)** tespiti.
  * **Derin Öğrenme Sınıflandırması (CLIP ViT-B/32 — `visionClassifierWorker.js`):** `@huggingface/transformers` (ONNX WebAssembly) ile Dedicated Web Worker üzerinde zero-shot görüntü sınıflandırma; çöp/konteyner, asfalt/yol hasarı (Karayolları/Fen İşleri), su patlağı (DİSKİ), elektrik/aydınlatma, yangın, park hasarı, sokak hayvanı, ulaşım ve zabıta sorunlarını tanıyıp ilgili belediye birimini, kategoriyi ve taslak başlığı otomatik önerir/seçer.
  * **Görsel Denetim & Çevrimdışı Dayanıklılık (`VisionAnalysisPreview` & `AiSuggestBadge`):** Orijinal + ROI çerçevesi ile Sobel kenar haritası arasında geçiş, en yüksek 3 sınıf olasılık dağılımı, alakasız fotoğraf uyarısı ve ağ yokken devreye giren HSV+Sobel yedek sınıflandırıcı.
* **Harita Tabanlı Şikayet Bildirimi:** Şehirdeki çukur, ışık arızası, su patlağı vb. durumları GPS koordinatları ile haritada işaretleme.
* **Fotoğraf Yükleme & EXIF Temizleme:** Yüklenen fotoğraflardan gizlilik ihlali önleme amacıyla EXIF/konum verilerinin otomatik temizlenmesi (`ExifSanitizerService`).
* **Acil Durum Uyarısı & Yönlendirme:** Acil durum bildirimlerinde vatandaşları 112 Acil Çağrı Merkezi'ne yönlendiren uyarı modalları (`Emergency112Modal`).
* **Durum Takibi:** Bildirilen şikayetlerin sürecini (*İncelemede*, *İşleme Alındı*, *Çözüldü*) canlı takip edebilme.

### 🏛️ Belediye Yönetim Modülü (`AdminDashboardView`)
* **Gelişmiş Admin Paneli:** Şikayetlerin kategorilerine göre filtrelenmesi, fotoğraflı incelenmesi ve durum güncellemeleri.
* **İçerik Moderasyon Servisi:** Otomatik ve manuel moderasyon mekanizması (`ModerationService`).
* **Resmi Duyuru Sistemi:** Belediyeden vatandaşlara yönelik resmi duyuruların oluşturulması ve yayınlanması (`OfficialNoticeController`).
* **İstatistik & Analiz:** Şehir genelindeki bildirim oranları, çözülen şikayet sayıları ve kategori bazlı analiz grafikleri.

---

## 🛠️ Teknoloji Yığını (Tech Stack)

### **Backend (Arka Yüz)**
* **Dil & Framework:** Java 21 LTS, Spring Boot 3
* **Veritabanı:** PostgreSQL 17, Spring Data JPA / Hibernate
* **Güvenlik & Yardımcı Araçlar:** Apache Commons Imaging (EXIF De-identification), Lombok, Jackson JSON
* **Veri Tohumlama:** Uygulama başladığında test verilerini otomatik yükleyen `DataSeeder`

### **Frontend (Ön Yüz & Görüntü İşleme)**
* **Framework:** React 18, Vite
* **Tarayıcı İçi Görüntü İşleme & Yapay Zekâ:** `@huggingface/transformers` (CLIP ViT-B/32 ONNX WASM Web Worker) + HTML5 Canvas CV (Laplacian / Sobel / HSV / ROI)
* **Harita Entegrasyonu:** Leaflet.js, React-Leaflet
* **İkon Servisi:** Lucide React
* **Tasarım & CSS:** Özel CSS (Modern Dark/Light UI, Glassmorphism, Micro-animations)

---

## 📁 Proje Yapısı

```
DBB/
├── backend/                  # Spring Boot Java Arka Yüz Projesi
│   ├── src/main/java/com/kentimdiyarbakir/
│   │   ├── config/           # DataSeeder ve Konfigürasyonlar
│   │   ├── controller/       # REST API Endpoints (Report, OfficialNotice)
│   │   ├── model/            # JPA Veri Modelleri (Report, ReportComment, OfficialNotice)
│   │   ├── repository/       # Data Repositories
│   │   └── service/          # ModerationService, ExifSanitizerService
│   └── src/main/resources/   # application.yml
├── frontend/                 # React + Vite Ön Yüz Projesi
│   ├── src/
│   │   ├── components/       # AiSuggestBadge, VisionAnalysisPreview, MapComponent, LoginModal, Header
│   │   ├── pages/            # CitizenMobileView, AdminDashboardView, LandingPage
│   │   ├── utils/            # civicVisionTaxonomy, imagePreprocessing, visionClassifierEngine
│   │   ├── workers/          # visionClassifierWorker (CLIP ONNX Web Worker)
│   │   └── App.jsx           # Ana Uygulama & Route Yönetimi
│   └── package.json
└── README.md
```

---

## 🚀 Kurulum ve Çalıştırma

### Gereksinimler
* **Java 21** veya üzeri
* **Node.js v18+** & npm
* **PostgreSQL 17** (Varsayılan Port: `5432`, Kullanıcı: `postgres`, Şifre: `123456`)

### 1. Veritabanı Hazırlığı
PostgreSQL sunucunuzda `postgres` veritabanının çalıştığından ve şifrenin `123456` olduğundan emin olun.

### 2. Backend'i Başlatma
```bash
cd backend
./mvnw spring-boot:run
```
*(Backend `http://localhost:8080` portunda çalışacaktır)*

### 3. Frontend'i Başlatma
```bash
cd frontend
npm install
npm run dev
```
*(Frontend `http://localhost:3000` portunda çalışacaktır)*

---

## 📜 Lisans & Telif
© 2026 Diyarbakır Büyükşehir Belediyesi - Tüm Hakları Saklıdır.
