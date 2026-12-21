const fs = require('fs');
const path = require('path');

// Pakai database khusus tes, dan bersihkan SEBELUM aplikasi di-load
process.env.NODE_ENV = 'test';
const TEST_DB_FILE = path.join(__dirname, '../data/db.test.json');
if (fs.existsSync(TEST_DB_FILE)) {
  fs.unlinkSync(TEST_DB_FILE);
}

const request = require('supertest');
const app = require('../src/app');

describe('Katha Coffee POS API Test', () => {
  let kasirToken = '';
  let adminToken = '';

  afterAll(() => {
    if (fs.existsSync(TEST_DB_FILE)) {
      fs.unlinkSync(TEST_DB_FILE);
    }
  });

  test('1. Login gagal jika password salah', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'kasir', password: 'password-salah' });

    expect(res.statusCode).toBe(401);
  });

  test('2. Login kasir dan admin berhasil dan mengembalikan JWT', async () => {
    const kasirRes = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'kasir',
        password: process.env.KATHA_KASIR_PASSWORD || 'KathaKasir#2026'
      });

    expect(kasirRes.statusCode).toBe(200);
    expect(kasirRes.body.token).toBeDefined();
    kasirToken = kasirRes.body.token;

    const adminRes = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'admin',
        password: process.env.KATHA_ADMIN_PASSWORD || 'KathaAdmin#2026'
      });

    expect(adminRes.statusCode).toBe(200);
    expect(adminRes.body.token).toBeDefined();
    adminToken = adminRes.body.token;
  });

  test('3. Mengambil 35 menu awal sebagai kasir', async () => {
    const res = await request(app)
      .get('/api/pos/menu')
      .set('Authorization', `Bearer ${kasirToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.menu)).toBe(true);
    expect(res.body.menu.length).toBe(35);
  });

  test('4. Kasir ditolak (403) saat mencoba menambah menu', async () => {
    const res = await request(app)
      .post('/api/pos/menu')
      .set('Authorization', `Bearer ${kasirToken}`)
      .send({
        name: 'Menu Percobaan Kasir',
        category: 'Signature Coffee',
        price: 25000
      });

    expect(res.statusCode).toBe(403);
  });

  test('5. Admin bisa menambah menu baru dan membuat transaksi order dengan kembalian', async () => {
    const addRes = await request(app)
      .post('/api/pos/menu')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Kopi Susu Spesial',
        description: 'Racikan uji coba',
        category: 'Signature Coffee',
        price: 25000,
        available: true
      });

    expect(addRes.statusCode).toBe(201);
    const createdId = addRes.body.item.id;

    const orderRes = await request(app)
      .post('/api/pos/orders')
      .set('Authorization', `Bearer ${kasirToken}`)
      .send({
        customerName: 'Budi',
        note: 'less sugar',
        cashReceived: 50000,
        items: [{ menuId: createdId, qty: 1 }]
      });

    expect(orderRes.statusCode).toBe(201);
    expect(orderRes.body.order.total).toBe(25000);
    expect(orderRes.body.order.change).toBe(25000);
  });

  test('6. Ringkasan penjualan (/api/pos/summary) tercatat sesuai transaksi', async () => {
    const res = await request(app)
      .get('/api/pos/summary')
      .set('Authorization', `Bearer ${kasirToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.totalOrders).toBe(1);
    expect(res.body.totalRevenue).toBe(25000);
    expect(res.body.totalItemsSold).toBe(1);
  });
});