// npm run seed  → wipes the database and recreates the demo data.
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db.js';
import { ensureAdmin, seedDemoData } from '../services/seed.js';

await connectDB();
await mongoose.connection.dropDatabase();
await ensureAdmin();
await seedDemoData();
await disconnectDB();
console.log('[seed] Done');
