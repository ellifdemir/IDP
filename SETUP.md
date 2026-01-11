# 🚀 Backend ve GitHub Entegrasyonu Kurulum Rehberi

## Adım 1: Backend Bağımlılıklarını Yükle

```bash
cd server
npm install
```

## Adım 2: GitHub Token Oluştur

1. GitHub'a giriş yap: https://github.com
2. Settings → Developer settings → Personal access tokens → Tokens (classic)
3. "Generate new token (classic)" butonuna tıkla
4. Token için bir isim ver (örn: "IDP Portal")
5. Aşağıdaki scope'ları seç:
   - ✅ `repo` (Full control of private repositories)
   - ✅ `workflow` (Update GitHub Action workflows)
6. "Generate token" butonuna tıkla
7. **Token'ı kopyala** (bir daha gösterilmeyecek!)

## Adım 3: Environment Variables Ayarla

```bash
cd server
cp .env.example .env
```

`.env` dosyasını düzenle:

```env
GITHUB_TOKEN=ghp_your_token_here
GITHUB_OWNER=your-github-username
PORT=3001
```

## Adım 4: Backend Sunucusunu Başlat

```bash
cd server
npm run dev
```

Sunucu `http://localhost:5000` adresinde çalışacak.

## Adım 5: Frontend'i Başlat

Yeni bir terminal aç:

```bash
npm run dev
```

Frontend `http://localhost:5173` adresinde çalışacak.

## ✅ Test Et

1. Frontend'de "Yazılım Şablonları" sayfasına git
2. Bir şablon seç (örn: "Go + Postgres")
3. "Servis Oluştur" butonuna tıkla
4. Formu doldur ve "Şimdi Oluştur" butonuna bas
5. Progress bar'ın gerçek zamanlı olarak ilerlediğini gör
6. GitHub'da yeni repository'nin oluşturulduğunu kontrol et

## 🔧 Sorun Giderme

### Backend başlamıyor
- Node.js versiyonunun 18+ olduğundan emin ol
- `server/node_modules` klasörünün var olduğunu kontrol et

### GitHub API hatası
- Token'ın doğru olduğundan emin ol
- Token'ın `repo` ve `workflow` scope'larına sahip olduğunu kontrol et
- `GITHUB_OWNER` değişkeninin GitHub kullanıcı adınla eşleştiğinden emin ol

### CORS hatası
- Backend'in `http://localhost:5000` adresinde çalıştığından emin ol
- Frontend'in `http://localhost:5173` adresinde çalıştığından emin ol
- Backend console'da "Server running on port 5000" mesajını görmelisin

### Repository zaten var hatası
- Farklı bir servis adı dene
- GitHub'da repository'nin gerçekten var olup olmadığını kontrol et

## 📝 Notlar

- Backend ve frontend aynı anda çalışmalı
- İlk çalıştırmada template dosyaları otomatik olarak repository'ye pushlanacak
- Progress bar gerçek API yanıtlarına göre güncellenir
