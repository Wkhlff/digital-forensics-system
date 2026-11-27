import mongoose from 'mongoose';

/** Membuka koneksi MongoDB dan memastikan seluruh index sudah dibuat. */
export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  const databaseName = process.env.DB_NAME;

  if (!uri) {
    throw new Error('MONGODB_URI belum diatur. Salin .env.example menjadi .env dan isi konfigurasinya.');
  }

  if (!databaseName) {
    throw new Error('DB_NAME belum diatur pada file .env.');
  }

  try {
    await mongoose.connect(uri, {
      dbName: databaseName,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
      // Saat database terputus, request langsung diteruskan ke driver agar menghasilkan 503
      bufferCommands: false,
      autoCreate: false,
      autoIndex: false
    });

    // Collection dan index (termasuk unique) disiapkan sebelum server menerima request
    for (const model of Object.values(mongoose.models)) {
      await model.createCollection();
      await model.createIndexes();
    }
  } catch (error) {
    await mongoose.disconnect().catch(() => {});
    throw error;
  }

  console.log(`✅ MongoDB terhubung: ${databaseName}`);
}

/** Menutup koneksi MongoDB saat aplikasi dihentikan. */
export async function closeDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
  }
}
