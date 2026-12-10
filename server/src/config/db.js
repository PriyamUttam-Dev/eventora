import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

/**
 * Connects Mongoose. If MONGO_URI is empty (local development only) we boot an
 * embedded MongoDB that stores its files in server/.data, so a reviewer can run
 * the project without installing MongoDB. Production always needs MONGO_URI.
 */
export async function connectDB() {
  let uri = env.MONGO_URI;

  if (!uri) {
    if (env.isProd) throw new Error('MONGO_URI is required in production');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.resolve('.data');
    fs.mkdirSync(dbPath, { recursive: true });
    memoryServer = await MongoMemoryServer.create({
      instance: { dbPath, storageEngine: 'wiredTiger', port: 27027 },
    });
    uri = memoryServer.getUri('eventora');
    console.log(`[db] No MONGO_URI set, using embedded MongoDB at ${uri}`);
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('[db] Connected to MongoDB');
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
