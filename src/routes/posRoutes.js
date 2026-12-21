const express = require('express');
const fs = require('fs');
const path = require('path');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

const DATA_DIR = path.join(__dirname, '../../data');
const DB_FILE = process.env.NODE_ENV === 'test'
  ? path.join(DATA_DIR, 'db.test.json')
  : path.join(DATA_DIR, 'db.json');

const DEFAULT_MENU = [
  // Signature Coffee
  { id: 1, name: 'Katha Klasik', description: 'Es kopi susu gula aren', category: 'Signature Coffee', badge: 'Bab Pembuka', price: 22000, available: true },
  { id: 2, name: 'Kalih Latte', description: 'Butterscotch sea salt latte', category: 'Signature Coffee', badge: '', price: 28000, available: true },
  { id: 3, name: 'Cerito Tuo', description: 'Aged cold brew', category: 'Signature Coffee', badge: '', price: 30000, available: false },
  { id: 4, name: 'Mbaturi', description: 'Pandan coconut espresso', category: 'Signature Coffee', badge: '', price: 28000, available: true },
  { id: 5, name: 'Prolog Pagi', description: 'Vanilla brown sugar oat latte', category: 'Signature Coffee', badge: '', price: 32000, available: true },
  { id: 6, name: 'Ngrumat', description: 'Roasted almond caramel macchiato', category: 'Signature Coffee', badge: '', price: 30000, available: true },
  { id: 7, name: 'Tulus', description: 'Classic vanilla affogato', category: 'Signature Coffee', badge: '', price: 30000, available: true },

  // Mocktail & Manual Brew
  { id: 8, name: 'Epilog Senja', description: 'Yuzu espresso tonic', category: 'Mocktail & Manual Brew', badge: '', price: 28000, available: true },
  { id: 9, name: 'Jejak Kisah', description: 'Berry & cinnamon cold brew', category: 'Mocktail & Manual Brew', badge: '', price: 30000, available: true },
  { id: 10, name: 'Bait Pertama', description: 'V60 filter coffee', category: 'Mocktail & Manual Brew', badge: '', price: 28000, available: true },
  { id: 11, name: 'Jeda Hujan', description: 'Japanese iced coffee', category: 'Mocktail & Manual Brew', badge: '', price: 28000, available: true },
  { id: 12, name: 'Nostalgia', description: 'Cascara & peach fizz', category: 'Mocktail & Manual Brew', badge: '', price: 30000, available: true },
  { id: 13, name: 'Rintik Sore', description: 'Apple spice espresso', category: 'Mocktail & Manual Brew', badge: '', price: 28000, available: true },
  { id: 14, name: 'Lembar Baru', description: 'Pineapple & mint cold brew', category: 'Mocktail & Manual Brew', badge: '', price: 30000, available: true },

  // Non-Coffee Creamy
  { id: 15, name: 'Welasku', description: 'Belgian dark chocolate & hazelnut', category: 'Non-Coffee Creamy', badge: '', price: 28000, available: true },
  { id: 16, name: 'Teduh Katha', description: 'Roasted hojicha oat latte', category: 'Non-Coffee Creamy', badge: '', price: 28000, available: true },
  { id: 17, name: 'Kisah Manis', description: 'Strawberry velvet milk', category: 'Non-Coffee Creamy', badge: '', price: 28000, available: true },
  { id: 18, name: 'Peluk Hangat', description: 'Salted caramel Biscoff latte', category: 'Non-Coffee Creamy', badge: '', price: 32000, available: true },
  { id: 19, name: 'Jeda Sore', description: 'Matcha strawberry cloud', category: 'Non-Coffee Creamy', badge: '', price: 32000, available: true },
  { id: 20, name: 'Lembayung', description: 'Taro & vanilla cream', category: 'Non-Coffee Creamy', badge: '', price: 26000, available: true },
  { id: 21, name: 'Tutur Lembut', description: 'White chocolate & matcha', category: 'Non-Coffee Creamy', badge: '', price: 30000, available: true },

  // Tea & Botanical
  { id: 22, name: 'Bisik Rempah', description: 'Spiced apple & cinnamon tea', category: 'Tea & Botanical', badge: '', price: 22000, available: true },
  { id: 23, name: 'Senja Kalih', description: 'Lychee rose & hibiscus tea', category: 'Tea & Botanical', badge: '', price: 28000, available: true },
  { id: 24, name: 'Rembulan', description: 'Chamomile, honey & lemon', category: 'Tea & Botanical', badge: '', price: 24000, available: true },
  { id: 25, name: 'Semilir', description: 'Jasmine green tea & peach', category: 'Tea & Botanical', badge: '', price: 26000, available: true },
  { id: 26, name: 'Gembira', description: 'Passion fruit & mint earl grey', category: 'Tea & Botanical', badge: '', price: 26000, available: true },
  { id: 27, name: 'Syahdu', description: 'Lemongrass, ginger & honey tea', category: 'Tea & Botanical', badge: '', price: 22000, available: true },
  { id: 28, name: 'Embuh', description: 'Butterfly pea & yuzu lemonade', category: 'Tea & Botanical', badge: '', price: 26000, available: true },

  // Teman Cerita
  { id: 29, name: 'Roti Kisah Lama', description: 'Kaya toast & cold butter', category: 'Teman Cerita', badge: '', price: 22000, available: true },
  { id: 30, name: 'Kudapan Kalih', description: 'Pisang goreng gula aren', category: 'Teman Cerita', badge: '', price: 20000, available: true },
  { id: 31, name: 'Lembaran Croissant', description: 'Almond / pain au chocolat', category: 'Teman Cerita', badge: '', price: 28000, available: true },
  { id: 32, name: 'Piring Bersama', description: 'Truffle fries & mix platter', category: 'Teman Cerita', badge: 'Pas Berdua', price: 45000, available: true },
  { id: 33, name: 'Manis Kenangan', description: 'Burnt basque cheesecake', category: 'Teman Cerita', badge: '', price: 32000, available: true },
  { id: 34, name: 'Sajian Sore', description: 'Tahu cabe garam & aioli', category: 'Teman Cerita', badge: '', price: 22000, available: true },
  { id: 35, name: 'Gulungan Cerita', description: 'Cinnamon roll cream cheese', category: 'Teman Cerita', badge: '', price: 28000, available: true }
];

function createDefaultDb() {
  return {
    menuItems: DEFAULT_MENU,
    orders: [],
    nextMenuId: 36,
    nextOrderNumber: 19
  };
}

function loadDb() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial = createDefaultDb();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      menuItems: Array.isArray(parsed.menuItems) ? parsed.menuItems : DEFAULT_MENU,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      nextMenuId: Number(parsed.nextMenuId) || 36,
      nextOrderNumber: Number(parsed.nextOrderNumber) || 19
    };
  } catch (err) {
    console.error('Gagal membaca db.json, memakai data awal:', err.message);
    return createDefaultDb();
  }
}

let dbState = loadDb();

function saveDb() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf8');
  } catch (err) {
    console.error('Gagal menyimpan db.json:', err.message);
  }
}

router.get('/menu', authenticateToken, authorizeRoles('kasir', 'admin'), (req, res) => {
  return res.json({ menu: dbState.menuItems });
});

router.post('/menu', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const { name, description, category, badge, price, available } = req.body;
  const numericPrice = Number(price);

  if (!name || !category || Number.isNaN(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({ message: 'Nama menu, kategori, dan harga (> 0) wajib valid' });
  }

  const newItem = {
    id: dbState.nextMenuId++,
    name: String(name).trim(),
    description: String(description || 'Racikan khas Katha Coffee').trim(),
    category: String(category).trim(),
    badge: String(badge || '').trim(),
    price: numericPrice,
    available: available === undefined ? true : Boolean(available)
  };

  dbState.menuItems.push(newItem);
  saveDb();
  return res.status(201).json({ message: 'Menu berhasil ditambahkan', item: newItem });
});

router.put('/menu/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const menuId = Number(req.params.id);
  const item = dbState.menuItems.find((m) => m.id === menuId);

  if (!item) {
    return res.status(404).json({ message: 'Menu tidak ditemukan' });
  }

  const name = req.body.name !== undefined ? String(req.body.name).trim() : item.name;
  const description = req.body.description !== undefined ? String(req.body.description).trim() : item.description;
  const category = req.body.category !== undefined ? String(req.body.category).trim() : item.category;
  const badge = req.body.badge !== undefined ? String(req.body.badge).trim() : item.badge;
  const numericPrice = req.body.price !== undefined ? Number(req.body.price) : item.price;
  const available = req.body.available !== undefined ? Boolean(req.body.available) : item.available;

  if (!name || !category || Number.isNaN(numericPrice) || numericPrice <= 0) {
    return res.status(400).json({ message: 'Data edit menu tidak valid' });
  }

  item.name = name;
  item.description = description;
  item.category = category;
  item.badge = badge;
  item.price = numericPrice;
  item.available = available;

  saveDb();
  return res.json({ message: 'Menu berhasil diperbarui', item });
});

router.delete('/menu/:id', authenticateToken, authorizeRoles('admin'), (req, res) => {
  const menuId = Number(req.params.id);
  const index = dbState.menuItems.findIndex((m) => m.id === menuId);

  if (index === -1) {
    return res.status(404).json({ message: 'Menu tidak ditemukan' });
  }

  const [deleted] = dbState.menuItems.splice(index, 1);
  saveDb();
  return res.json({ message: 'Menu berhasil dihapus', item: deleted });
});

router.post('/orders', authenticateToken, authorizeRoles('kasir', 'admin'), (req, res) => {
  const { items, customerName, note, cashReceived } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Pesanan masih kosong' });
  }

  let total = 0;
  let totalItems = 0;
  const detailedItems = [];

  for (const entry of items) {
    const menu = dbState.menuItems.find((m) => m.id === Number(entry.menuId));
    const qty = Number(entry.qty);

    if (!menu || !Number.isInteger(qty) || qty <= 0) {
      return res.status(400).json({ message: 'Item pesanan tidak valid' });
    }
    if (!menu.available) {
      return res.status(400).json({ message: `Menu "${menu.name}" sedang habis` });
    }

    const subtotal = menu.price * qty;
    total += subtotal;
    totalItems += qty;
    detailedItems.push({
      menuId: menu.id,
      name: menu.name,
      price: menu.price,
      qty,
      subtotal
    });
  }

  const paid = cashReceived === undefined || cashReceived === null || cashReceived === '' ? total : Number(cashReceived);
  if (Number.isNaN(paid) || paid < total) {
    return res.status(400).json({ message: 'Uang diterima kurang dari total pesanan' });
  }

  const now = new Date();
  const code = `TRX-${String(dbState.nextOrderNumber++).padStart(4, '0')}`;
  const timeStr = now.toTimeString().slice(0, 5).replace(':', '.');

  const newOrder = {
    id: code,
    time: timeStr,
    cashier: req.user.username,
    role: req.user.role,
    customerName: String(customerName || 'Teman Cerita').trim() || 'Teman Cerita',
    note: String(note || '').trim(),
    items: detailedItems,
    totalItems,
    total,
    cashReceived: paid,
    change: paid - total,
    createdAt: now.toISOString()
  };

  dbState.orders.push(newOrder);
  saveDb();
  return res.status(201).json({ message: 'Pesanan selesai', order: newOrder });
});

router.get('/orders', authenticateToken, authorizeRoles('kasir', 'admin'), (req, res) => {
  return res.json({ orders: dbState.orders });
});

router.get('/summary', authenticateToken, authorizeRoles('kasir', 'admin'), (req, res) => {
  const totalRevenue = dbState.orders.reduce((acc, ord) => acc + ord.total, 0);
  const totalItemsSold = dbState.orders.reduce((acc, ord) => acc + ord.totalItems, 0);
  const avgOrder = dbState.orders.length ? Math.round(totalRevenue / dbState.orders.length) : 0;

  return res.json({
    totalOrders: dbState.orders.length,
    totalRevenue,
    totalItemsSold,
    avgOrder
  });
});

module.exports = router;