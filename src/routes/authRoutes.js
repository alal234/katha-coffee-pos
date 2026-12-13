const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

const ADMIN_PASSWORD = process.env.KATHA_ADMIN_PASSWORD || 'KathaAdmin#2026';
const KASIR_PASSWORD = process.env.KATHA_KASIR_PASSWORD || 'KathaKasir#2026';

const users = [
  {
    id: 1,
    username: 'admin',
    passwordHash: bcrypt.hashSync(ADMIN_PASSWORD, 10),
    role: 'admin'
  },
  {
    id: 2,
    username: 'kasir',
    passwordHash: bcrypt.hashSync(KASIR_PASSWORD, 10),
    role: 'kasir'
  }
];

// Pembatas percobaan login gagal di memori
const loginAttempts = new Map();
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 10 * 60 * 1000; // 10 menit

function getAttemptKey(req, username) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown-ip';
  return `${ip}:${String(username || '').toLowerCase()}`;
}

function checkLoginLock(req, username) {
  const key = getAttemptKey(req, username);
  const record = loginAttempts.get(key);
  if (!record) return { locked: false, key };

  if (record.lockedUntil && Date.now() < record.lockedUntil) {
    const remainingSec = Math.ceil((record.lockedUntil - Date.now()) / 1000);
    return { locked: true, remainingSec, key };
  }

  if (record.lockedUntil && Date.now() >= record.lockedUntil) {
    loginAttempts.delete(key);
    return { locked: false, key };
  }

  return { locked: false, key };
}

function recordFailedLogin(key) {
  const current = loginAttempts.get(key) || { count: 0, lockedUntil: null };
  current.count += 1;
  if (current.count >= MAX_FAILED_ATTEMPTS) {
    current.lockedUntil = Date.now() + LOCK_DURATION_MS;
  }
  loginAttempts.set(key, current);
}

function clearLoginAttempts(key) {
  loginAttempts.delete(key);
}

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username dan password wajib diisi' });
  }

  const lockStatus = checkLoginLock(req, username);
  if (lockStatus.locked) {
    return res.status(429).json({
      message: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${lockStatus.remainingSec} detik.`
    });
  }

  const user = users.find((u) => u.username === username);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    recordFailedLogin(lockStatus.key);
    return res.status(401).json({ message: 'Username atau password salah' });
  }

  clearLoginAttempts(lockStatus.key);

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '8h' }
  );

  return res.json({
    message: 'Login berhasil',
    token,
    user: { id: user.id, username: user.username, role: user.role }
  });
});

router.get('/kasir-area', authenticateToken, authorizeRoles('kasir', 'admin'), (req, res) => {
  return res.json({ message: `Akses area kasir diterima untuk ${req.user.username} (${req.user.role})` });
});

router.get('/admin-area', authenticateToken, authorizeRoles('admin'), (req, res) => {
  return res.json({ message: `Akses area admin diterima untuk ${req.user.username}` });
});

module.exports = router;