const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { connectDB } = require('./config/db');
const { createApp } = require('./app');
const { seedDatabaseIfEmpty } = require('./utils/seedData');

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    const dbStatus = await connectDB();

    if (dbStatus.connected && String(process.env.AUTO_SEED || 'true').toLowerCase() === 'true') {
      await seedDatabaseIfEmpty();
    }

    const app = createApp({ useLocalStore: dbStatus.mode === 'local-store' });
    app.listen(PORT, () => {
      console.log(
        `[SERVER] SP INDUSTRIES API running on http://localhost:${PORT} (storage: ${dbStatus.mode})`
      );
    });
  } catch (err) {
    console.error('[STARTUP ERROR]', err.message);
    process.exit(1);
  }
}

startServer();
