# 🍽️ Yemek Siparişi Uygulaması

> **Tokat Gaziosmanpaşa Üniversitesi — Yapay Zeka ve Dijital Dönüşüm Koordinatörlüğü**  
> Aday Mühendis Başvurusu — Full Stack Web Projesi

---

## 📖 Proje Hakkında

Bu proje, kullanıcıların restoranları görüntüleyip menülerden ürün seçebildiği, sepet oluşturup sipariş verebildiği tam kapsamlı bir **yemek siparişi platformudur**.

### ✨ Özellikler

| Özellik | Açıklama |
|---------|----------|
| 🔐 JWT Kimlik Doğrulama | Kullanıcı kayıt, giriş ve token tabanlı oturum yönetimi |
| 👥 3 Farklı Rol | `admin`, `restaurant_owner`, `customer` |
| 🍽️ Restoran Yönetimi | CRUD işlemleri (oluştur, listele, güncelle, sil) |
| 🛒 Menü & Sepet | Ürün ekleme/çıkarma, sepet yönetimi |
| 📦 Sipariş Takibi | `hazırlanıyor → yolda → teslim edildi` |
| 💳 Ödeme Simülasyonu | Sahte kart ödeme API'si |
| ⭐ Yorum & Puanlama | Restoran bazlı değerlendirme sistemi |
| 🔍 Arama & Filtreleme | İsim, açıklama ve kategori filtresi |

---

## 🚀 Kurulum ve Çalıştırma

### Gereksinimler
- [Node.js](https://nodejs.org) (v18 veya üzeri)

### Adımlar

```bash
# 1. Proje klasörüne girin
cd "yemek siparişi uygulaması"

# 2. Bağımlılıkları yükleyin
npm install

# 3. Sunucuyu başlatın
node server.js
```

### Tarayıcıda açın
```
http://localhost:3000
```

---

## 👤 Test Hesapları

| Rol | E-posta | Şifre |
|-----|---------|-------|
| Admin | admin@yemek.com | password |
| Restoran Sahibi | owner@yemek.com | password |
| Müşteri | musteri@yemek.com | password |

---

## 🏗️ Proje Yapısı

```
yemek siparişi uygulaması/
├── server.js              ← Express.js backend (API)
├── package.json
├── data/                  ← JSON tabanlı veritabanı
│   ├── users.json
│   ├── restaurants.json
│   ├── products.json
│   ├── orders.json
│   └── reviews.json
└── public/                ← Frontend (HTML/CSS/JS)
    ├── index.html         ← Giriş & Kayıt
    ├── restaurants.html   ← Restoran Listesi
    ├── menu.html          ← Menü & Sepet
    ├── order.html         ← Sipariş & Ödeme
    ├── profile.html       ← Profil & Sipariş Geçmişi
    ├── admin.html         ← Yönetim Paneli
    └── css/style.css      ← Stil dosyası
```

---

## 🔌 API Endpoint'leri

### Auth
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/auth/register` | Kayıt ol |
| POST | `/api/auth/login` | Giriş yap |
| GET | `/api/auth/me` | Mevcut kullanıcı |

### Restoranlar
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/restaurants` | Tüm restoranlar (arama/filtre destekli) |
| GET | `/api/restaurants/:id` | Restoran detayı |
| POST | `/api/restaurants` | Restoran ekle (admin/owner) |
| PUT | `/api/restaurants/:id` | Restoran güncelle |
| DELETE | `/api/restaurants/:id` | Restoran sil |

### Menü & Ürünler
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/restaurants/:id/menu` | Restoran menüsü |
| POST | `/api/products` | Ürün ekle |
| PUT | `/api/products/:id` | Ürün güncelle |
| DELETE | `/api/products/:id` | Ürün sil |

### Siparişler
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/orders` | Sipariş oluştur |
| GET | `/api/orders/my` | Kendi siparişlerim |
| GET | `/api/orders` | Tüm siparişler (admin/owner) |
| PUT | `/api/orders/:id/status` | Sipariş durumu güncelle |

### Ödeme & Yorumlar
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/api/payment` | Ödeme simülasyonu |
| POST | `/api/reviews` | Yorum ekle |
| GET | `/api/reviews/:restaurantId` | Restoran yorumları |

---

## 🖼️ Ekran Görüntüleri

### 🔐 Giriş / Kayıt Sayfası
![Giriş Sayfası](screenshots/login.png)

### 🍽️ Restoran Listesi
![Restoran Listesi](screenshots/restaurants.png)

### 🛒 Menü & Sepet
![Menü ve Sepet](screenshots/menu.png)

### 💳 Sipariş & Ödeme
![Sipariş Sayfası](screenshots/order.png)

### 👤 Profil & Sipariş Geçmişi
![Profil Sayfası](screenshots/profile.png)

### ⚙️ Admin Yönetim Paneli
![Admin Paneli](screenshots/admin.png)

---

## 🛠️ Kullanılan Teknolojiler

- **Backend:** Node.js, Express.js
- **Kimlik Doğrulama:** JWT (jsonwebtoken), bcryptjs
- **Veritabanı:** JSON dosyaları (fs modülü)
- **Frontend:** Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Font:** Google Fonts — Inter

---

## 👨‍💻 Geliştirici

**Tokat Gaziosmanpaşa Üniversitesi**  
Yapay Zeka ve Dijital Dönüşüm Koordinatörlüğü — Aday Mühendis Başvurusu
