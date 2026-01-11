Hazırladığın README.md dosyasını, tamamen senin projenin şu anki gerçek yeteneklerine (canlı Kubernetes bağlantısı, gerçek loglar ve metrikler) odaklanacak şekilde Türkçeye çevirdim.

Fazla olan (Tech Radar, FinOps gibi henüz yapmadığımız) kısımları ayıkladım ve projenin teknik gücünü (Kubernetes SDK entegrasyonu gibi) ön plana çıkardım.

IDP - İç Geliştirici Portalı
Cyberpunk/Enterprise estetiğine sahip, modern ve gerçek zamanlı verilerle çalışan İç Geliştirici Portalı (IDP).

🚀 Özellikler
Canlı Kubernetes Log Akışı: Podlardan gelen ham log verilerini (stdout) backend üzerinden gerçek zamanlı çeker ve terminal arayüzünde sunar.

Kubernetes Metrik Görselleştirme: Kubernetes API'si üzerinden çekilen gerçek bellek (Memory) kullanım verilerini canlı grafiklerle sergiler.

Dinamik Pod Arama: Seçilen servis adına göre küme (cluster) içindeki aktif podları otomatik olarak tespit eder.

Modern UI/UX: Glassmorphism, neon vurgular ve pürüzsüz animasyonlarla desteklenmiş koyu tema arayüzü.

Servis Kataloğu ve Detay Görünümü: Tüm servislerin durumlarını izleme ve detaylı Kubernetes bilgilerine erişim.

Gelişmiş Hata Yönetimi: Kümede bulunmayan podlar veya API yanıt yapısı değişiklikleri için geliştirilmiş dayanıklılık.

🛠️ Teknoloji Yığını
Frontend
React 18 - UI Çerçevesi

Vite - Derleme Aracı

Tailwind CSS - Stil Yönetimi

Framer Motion - Animasyonlar

Recharts - Veri Görselleştirme (Canlı Grafikler)

Backend
Node.js & Express.js - Sunucu Altyapısı

Kubernetes SDK (@kubernetes/client-node) - Gerçek küme entegrasyonu

📦 Kurulum
Frontend Kurulumu
Bağımlılıkları yükleyin:
npm install


Geliştirme sunucusunu başlatın:
npm run dev
Backend Kurulumu


Sunucu dizinine gidin:
cd server


Bağımlılıkları yükleyin:
npm install


Sunucuyu başlatın:
node server.js


📁 Proje Yapısı
.
├── src/               # Frontend React uygulaması
│   ├── components/    # LogModal, StatusIndicator gibi bileşenler
│   ├── pages/         # ServiceDetail, Catalog sayfaları
│   └── data/          # Mock ve yardımcı veriler
├── server/            # Backend Express sunucusu
│   └── server.js      # Kubernetes SDK ve API rotaları
└── package.json       # Bağımlılık yönetimi


![Kontrol Paneli](image.png)
![Katalog](image-1.png)
![Repo Oluştur](image-2.png)
![İzleme](image-3.png)
![Detay](image-4.png)
![Dökümanlar](image-6.png)
![Finops](image-5.png)