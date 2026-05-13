const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'gop-universitesi-yemek-siparisi-secret-key-2024';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Veri okuma/yazma yardımcı fonksiyonları ──────────────────────────────────
const dataPath = (file) => path.join(__dirname, 'data', file);
const readData = (file) => JSON.parse(fs.readFileSync(dataPath(file), 'utf8'));
const writeData = (file, data) => fs.writeFileSync(dataPath(file), JSON.stringify(data, null, 2));

// ── JWT doğrulama middleware ──────────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Token gerekli' });
  try {
    req.user = jwt.verify(auth.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Geçersiz token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Yetki yok' });
    next();
  };
}

// ── AUTH ──────────────────────────────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Tüm alanlar zorunlu' });
  const users = readData('users.json');
  if (users.find(u => u.email === email)) return res.status(400).json({ error: 'Bu e-posta zaten kayıtlı' });
  const hashed = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), name, email, password: hashed, role: role === 'restaurant_owner' ? 'restaurant_owner' : 'customer', createdAt: new Date().toISOString() };
  users.push(user);
  writeData('users.json', users);
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const users = readData('users.json');
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: 'E-posta veya şifre hatalı' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: 'E-posta veya şifre hatalı' });
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  res.json(req.user);
});

// ── RESTORANLAR ───────────────────────────────────────────────────────────────
app.get('/api/restaurants', (req, res) => {
  let restaurants = readData('restaurants.json').filter(r => r.isActive);
  const { search, category } = req.query;
  if (search) restaurants = restaurants.filter(r => r.name.toLowerCase().includes(search.toLowerCase()) || r.description.toLowerCase().includes(search.toLowerCase()));
  if (category && category !== 'Tümü') restaurants = restaurants.filter(r => r.category === category);
  res.json(restaurants);
});

app.get('/api/restaurants/:id', (req, res) => {
  const restaurants = readData('restaurants.json');
  const r = restaurants.find(r => r.id === req.params.id);
  if (!r) return res.status(404).json({ error: 'Restoran bulunamadı' });
  res.json(r);
});

app.post('/api/restaurants', authMiddleware, requireRole('admin', 'restaurant_owner'), (req, res) => {
  const { name, description, address, logo, category } = req.body;
  if (!name || !address) return res.status(400).json({ error: 'Ad ve adres zorunlu' });
  const restaurants = readData('restaurants.json');
  const newR = { id: uuidv4(), name, description: description || '', address, logo: logo || '🍽️', rating: 0, category: category || 'Diğer', ownerId: req.user.id, isActive: true, createdAt: new Date().toISOString() };
  restaurants.push(newR);
  writeData('restaurants.json', restaurants);
  res.json(newR);
});

app.put('/api/restaurants/:id', authMiddleware, requireRole('admin', 'restaurant_owner'), (req, res) => {
  const restaurants = readData('restaurants.json');
  const idx = restaurants.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Restoran bulunamadı' });
  if (req.user.role !== 'admin' && restaurants[idx].ownerId !== req.user.id) return res.status(403).json({ error: 'Yetki yok' });
  restaurants[idx] = { ...restaurants[idx], ...req.body };
  writeData('restaurants.json', restaurants);
  res.json(restaurants[idx]);
});

app.delete('/api/restaurants/:id', authMiddleware, requireRole('admin', 'restaurant_owner'), (req, res) => {
  const restaurants = readData('restaurants.json');
  const idx = restaurants.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Restoran bulunamadı' });
  restaurants[idx].isActive = false;
  writeData('restaurants.json', restaurants);
  res.json({ message: 'Restoran silindi' });
});

// ── ÜRÜNLER ───────────────────────────────────────────────────────────────────
app.get('/api/restaurants/:id/menu', (req, res) => {
  const products = readData('products.json').filter(p => p.restaurantId === req.params.id && p.isActive);
  res.json(products);
});

app.get('/api/products', (req, res) => {
  res.json(readData('products.json').filter(p => p.isActive));
});

app.post('/api/products', authMiddleware, requireRole('admin', 'restaurant_owner'), (req, res) => {
  const { restaurantId, name, description, price, stock, image } = req.body;
  if (!restaurantId || !name || !price) return res.status(400).json({ error: 'Zorunlu alanlar eksik' });
  const products = readData('products.json');
  const newP = { id: uuidv4(), restaurantId, name, description: description || '', price: Number(price), stock: Number(stock) || 999, image: image || '🍽️', isActive: true, createdAt: new Date().toISOString() };
  products.push(newP);
  writeData('products.json', products);
  res.json(newP);
});

app.put('/api/products/:id', authMiddleware, requireRole('admin', 'restaurant_owner'), (req, res) => {
  const products = readData('products.json');
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Ürün bulunamadı' });
  products[idx] = { ...products[idx], ...req.body };
  writeData('products.json', products);
  res.json(products[idx]);
});

app.delete('/api/products/:id', authMiddleware, requireRole('admin', 'restaurant_owner'), (req, res) => {
  const products = readData('products.json');
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Ürün bulunamadı' });
  products[idx].isActive = false;
  writeData('products.json', products);
  res.json({ message: 'Ürün silindi' });
});

// ── SİPARİŞLER ────────────────────────────────────────────────────────────────
app.post('/api/orders', authMiddleware, (req, res) => {
  const { restaurantId, items, address, paymentMethod } = req.body;
  if (!restaurantId || !items || items.length === 0) return res.status(400).json({ error: 'Sipariş bilgileri eksik' });
  const products = readData('products.json');
  let total = 0;
  const orderItems = items.map(item => {
    const p = products.find(p => p.id === item.productId);
    if (!p) throw new Error('Ürün bulunamadı');
    total += p.price * item.quantity;
    return { productId: p.id, name: p.name, price: p.price, quantity: item.quantity, image: p.image };
  });
  const orders = readData('orders.json');
  const newOrder = {
    id: uuidv4(), customerId: req.user.id, customerName: req.user.name,
    restaurantId, items: orderItems, total, address: address || 'Belirtilmedi',
    paymentMethod: paymentMethod || 'nakit', status: 'hazırlanıyor',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };
  orders.push(newOrder);
  writeData('orders.json', orders);
  res.json(newOrder);
});

app.get('/api/orders/my', authMiddleware, (req, res) => {
  const orders = readData('orders.json').filter(o => o.customerId === req.user.id);
  res.json(orders.reverse());
});

app.get('/api/orders', authMiddleware, requireRole('admin', 'restaurant_owner'), (req, res) => {
  let orders = readData('orders.json');
  if (req.user.role === 'restaurant_owner') {
    const myRests = readData('restaurants.json').filter(r => r.ownerId === req.user.id).map(r => r.id);
    orders = orders.filter(o => myRests.includes(o.restaurantId));
  }
  res.json(orders.reverse());
});

app.put('/api/orders/:id/status', authMiddleware, requireRole('admin', 'restaurant_owner'), (req, res) => {
  const { status } = req.body;
  const validStatuses = ['hazırlanıyor', 'yolda', 'teslim edildi', 'iptal'];
  if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Geçersiz durum' });
  const orders = readData('orders.json');
  const idx = orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Sipariş bulunamadı' });
  orders[idx].status = status;
  orders[idx].updatedAt = new Date().toISOString();
  writeData('orders.json', orders);
  res.json(orders[idx]);
});

// ── ÖDEME SİMÜLASYONU ─────────────────────────────────────────────────────────
app.post('/api/payment', authMiddleware, (req, res) => {
  const { orderId, cardNumber, amount } = req.body;
  // %80 başarı oranı simülasyonu
  const success = Math.random() > 0.2;
  setTimeout(() => {
    if (success) {
      const orders = readData('orders.json');
      const idx = orders.findIndex(o => o.id === orderId);
      if (idx !== -1) { orders[idx].paymentStatus = 'ödendi'; writeData('orders.json', orders); }
      res.json({ success: true, message: 'Ödeme başarılı!', transactionId: uuidv4() });
    } else {
      res.status(400).json({ success: false, message: 'Ödeme başarısız. Kartınızı kontrol edin.' });
    }
  }, 1500);
});

// ── YORUMLAR ──────────────────────────────────────────────────────────────────
app.post('/api/reviews', authMiddleware, (req, res) => {
  const { restaurantId, rating, comment } = req.body;
  if (!restaurantId || !rating) return res.status(400).json({ error: 'Restoran ve puan zorunlu' });
  const reviews = readData('reviews.json');
  const newReview = { id: uuidv4(), restaurantId, customerId: req.user.id, customerName: req.user.name, rating: Number(rating), comment: comment || '', createdAt: new Date().toISOString() };
  reviews.push(newReview);
  writeData('reviews.json', reviews);
  // Restoran ortalamasını güncelle
  const restaurants = readData('restaurants.json');
  const restIdx = restaurants.findIndex(r => r.id === restaurantId);
  if (restIdx !== -1) {
    const restReviews = reviews.filter(r => r.restaurantId === restaurantId);
    restaurants[restIdx].rating = Math.round((restReviews.reduce((a, b) => a + b.rating, 0) / restReviews.length) * 10) / 10;
    writeData('restaurants.json', restaurants);
  }
  res.json(newReview);
});

app.get('/api/reviews/:restaurantId', (req, res) => {
  const reviews = readData('reviews.json').filter(r => r.restaurantId === req.params.restaurantId);
  res.json(reviews.reverse());
});

// ── KULLANICI YÖNETİMİ (Admin) ────────────────────────────────────────────────
app.get('/api/users', authMiddleware, requireRole('admin'), (req, res) => {
  const users = readData('users.json').map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt }));
  res.json(users);
});

// ── FRONTEND YÖNLENDIRME ──────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n✅ Yemek Siparişi Uygulaması çalışıyor!`);
  console.log(`🌐 Tarayıcıda açın: http://localhost:${PORT}`);
  console.log(`\n📋 Test Hesapları:`);
  console.log(`   Admin      : admin@yemek.com / password`);
  console.log(`   Restoran   : owner@yemek.com / password`);
  console.log(`   Müşteri    : musteri@yemek.com / password\n`);
});
