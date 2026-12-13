const express = require('express');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const posRoutes = require('./routes/posRoutes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'Katha Coffee POS'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/pos', posRoutes);

module.exports = app;
