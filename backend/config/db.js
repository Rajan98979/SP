const mongoose = require('mongoose');

async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sp_industries';

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: process.env.NODE_ENV === 'production' ? 10000 : 2500,
      socketTimeoutMS: 45000,
    });
    console.log(`[DB] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
    return { connected: true, mode: 'mongodb', conn };
  } catch (err) {
    const allowFallback =
      process.env.NODE_ENV !== 'production' && !process.env.MONGODB_URI;

    if (!allowFallback) {
      throw err;
    }

    console.warn(
      `[DB] MongoDB unavailable (${err.message}). Running in local persistent JSON store mode for development.`
    );
    return { connected: false, mode: 'local-store', error: err.message };
  }
}

module.exports = { connectDB };
