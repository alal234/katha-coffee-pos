const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'katha-coffee-secret-dev';

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token autentikasi tidak ditemukan' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token tidak valid atau kadaluarsa' });
    }
    req.user = user;
    next();
  });
}

function authorizeRoles(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map((role) =>
    String(role).toLowerCase().trim()
  );

  return (req, res, next) => {
    const userRole =
      req.user && req.user.role
        ? String(req.user.role).toLowerCase().trim()
        : '';

    if (!userRole || !normalizedAllowed.includes(userRole)) {
      return res.status(403).json({ message: 'Akses ditolak untuk role ini' });
    }
    next();
  };
}

module.exports = {
  JWT_SECRET,
  authenticateToken,
  authorizeRoles
};