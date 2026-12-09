const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const { seedDatabaseIfEmpty } = require('./seedData');

async function run() {
  await connectDB();
  await seedDatabaseIfEmpty();
  await mongoose.disconnect();
  console.log('[SEED] Seeding completed successfully.');
  process.exit(0);
}

run().catch((err) => {
  console.error('[SEED ERROR]', err);
  process.exit(1);
});
