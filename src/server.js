import 'dotenv/config';
import app from './app.js';
import { closeDatabase, connectDatabase } from './config/database.js';

const PORT = Number(process.env.PORT) || 3000;
let server;
let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`\n${signal} diterima. Menutup aplikasi...`);

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await closeDatabase();
    process.exit(0);
  } catch (error) {
    console.error('Gagal menutup aplikasi dengan normal:', error);
    process.exit(1);
  }
}

async function startServer() {
  try {
    await connectDatabase();

    // Express 5 memanggil callback ini juga ketika listen gagal
    server = app.listen(PORT, async (error) => {
      if (error) {
        console.error('Server gagal dijalankan:', error.message);
        await closeDatabase();
        process.exit(1);
      }
      console.log('========================================');
      console.log('🔍 Digital Forensics Evidence Management API');
      console.log(`🚀 Server: http://localhost:${PORT}`);
      console.log(`❤️ Health: http://localhost:${PORT}/api/health`);
      console.log('========================================');
    });
  } catch (error) {
    console.error('❌ Aplikasi gagal dimulai:', error.message);
    console.error('Periksa MongoDB, MONGODB_URI, DB_NAME, dan file .env.');
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
