const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');
const app = require('./app');

const HTTP_PORT = Number(process.env.PORT) || 3000;
const HTTPS_PORT = Number(process.env.HTTPS_PORT) || 3443;

const keyPath = path.join(__dirname, '../certs/key.pem');
const certPath = path.join(__dirname, '../certs/cert.pem');

http.createServer(app).listen(HTTP_PORT, '0.0.0.0', () => {
  console.log(`HTTP server berjalan di http://localhost:${HTTP_PORT}`);
});

if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
  const sslOptions = {
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath)
  };

  https.createServer(sslOptions, app).listen(HTTPS_PORT, '0.0.0.0', () => {
    console.log(`HTTPS server berjalan di https://localhost:${HTTPS_PORT}`);
  });
} else {
  console.log('Sertifikat certs/key.pem dan certs/cert.pem belum ditemukan; HTTPS dilewati.');
}
